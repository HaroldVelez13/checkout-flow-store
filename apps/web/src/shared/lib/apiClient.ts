import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { err, ok, Result } from 'neverthrow';

export class WompiError extends Error {
  readonly kind: string;
  constructor(kind: string, message: string) {
    super(message);
    this.name = 'WompiError';
    this.kind = kind;
  }
}

function getApiBase(): string {
  return (import.meta.env?.VITE_API_URL as string | undefined) ?? 'http://localhost:3000';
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
    (config: InternalAxiosRequestConfig) => config,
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
      const message = error.message ?? 'Request failed';
      return Promise.reject(new WompiError(kind, message));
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
): Promise<Result<T, WompiError>> {
  try {
    const response = await fn();
    return ok((response as { data: T }).data);
  } catch (error) {
    if (error instanceof WompiError) {
      return err(error);
    }
    const axiosError = error as { response?: { status?: number; data?: { error?: { message?: string }; message?: string } }; message?: string };
    return err(new WompiError('network_error', axiosError.message ?? 'Network error'));
  }
}
