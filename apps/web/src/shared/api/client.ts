import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { err, ok, Result } from 'neverthrow';

export class ApiError extends Error {
  readonly kind: string;
  constructor(kind: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
  }
}

function getApiBase(): string {
  const envBase = import.meta.env?.VITE_API_URL as string | undefined;
  const rawBase = envBase ?? 'http://localhost:3000';
  // Browser cannot resolve docker service names like `api:3000`; only the
  // host's mapped port `localhost:3000` works. In docker, the vite dev server
  // proxies `/api` to `http://api:3000` (internal docker network), so the
  // browser-facing baseURL must use localhost:3000.
  const base = rawBase.replace(/api:3000/g, 'localhost:3000');
  if (import.meta.env?.DEV) {
    console.debug('[apiClient] baseURL:', base);
  }
  const stripped = base.replace(/\/+$/, '');
  return stripped.endsWith('/api') ? stripped : `${stripped}/api`;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createApiClient() {
  const client = axios.create({
    baseURL: getApiBase(),
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const method = config.method?.toLowerCase();
      if (
        method === 'post' ||
        method === 'put' ||
        method === 'patch' ||
        method === 'delete'
      ) {
        if (!config.headers['Idempotency-Key']) {
          config.headers['Idempotency-Key'] = generateIdempotencyKey();
        }
      }
      return config;
    },
    (error: AxiosError) => Promise.reject(error),
  );

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      const status = error.response?.status;
      const kind =
        status === 400
          ? 'validation_error'
          : status === 401
            ? 'unauthorized'
            : status === 404
              ? 'not_found'
              : status === 500
                ? 'server_error'
                : 'network_error';
      const responseData = error.response?.data as
        | { error?: { message?: string }; message?: string }
        | undefined;
      const message =
        responseData?.error?.message ??
        responseData?.message ??
        error.message ??
        'Request failed';
      return Promise.reject(new ApiError(kind, message));
    },
  );

  return client;
}

let _apiClient: ReturnType<typeof createApiClient> | null = null;

export const apiClient = new Proxy({} as ReturnType<typeof createApiClient>, {
  get(_, prop: string) {
    if (!_apiClient) {
      _apiClient = createApiClient();
    }
    return (_apiClient as any)[prop];
  },
});

export async function request<T>(
  fn: () => Promise<unknown>,
): Promise<Result<T, ApiError>> {
  try {
    const response = await fn();
    // Backend wraps responses as { success: true, data: {...} }; unwrap to
    // the inner payload so callers receive { id, reference, ... } directly.
    const body = response as { data?: T; success?: boolean } | T;
    return ok((body as { data?: T }).data ?? (body as T));
  } catch (error) {
    if (error instanceof ApiError) {
      return err(error);
    }
    const message = error instanceof Error ? error.message : 'Network error';
    return err(new ApiError('network_error', message));
  }
}
