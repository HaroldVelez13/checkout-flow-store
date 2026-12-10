import { request, WompiError, apiClient } from '@/shared/lib/apiClient.js';

Object.defineProperty(import.meta, 'env', {
  value: { VITE_API_URL: 'http://localhost:3000' },
  configurable: true,
});

describe('WompiError', () => {
  it('should create error with kind and message', () => {
    const error = new WompiError('validation_error', 'Invalid input');
    expect(error.kind).toBe('validation_error');
    expect(error.message).toBe('Invalid input');
    expect(error.name).toBe('WompiError');
    expect(error instanceof Error).toBe(true);
  });

  it('should create network_error kind', () => {
    const error = new WompiError('network_error', 'Network error');
    expect(error.kind).toBe('network_error');
  });
});

describe('request wrapper', () => {
  it('should wrap successful response in ok Result', async () => {
    const mockData = { id: '1', name: 'Test' };
    const result = await request(() => Promise.resolve({ data: mockData }));

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value).toEqual(mockData);
    }
  });

  it('should wrap rejected promise in err Result', async () => {
    const error = new WompiError('network_error', 'Request failed');
    const result = await request(() => Promise.reject(error));

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error).toBe(error);
      expect(result.error.kind).toBe('network_error');
    }
  });

  it('should wrap thrown error in err Result', async () => {
    const error = new Error('Something went wrong');
    const result = await request(() => {
      throw error;
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('network_error');
    }
  });

  it('should pass through WompiError in err Result', async () => {
    const wompiError = new WompiError('validation_error', 'Invalid input');
    const result = await request(() => Promise.reject(wompiError));

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error).toBe(wompiError);
      expect(result.error.kind).toBe('validation_error');
    }
  });
});

describe('apiClient', () => {
  it('should be defined', () => {
    expect(apiClient).toBeDefined();
  });

  it('should have interceptors configured', () => {
    expect(apiClient.interceptors).toBeDefined();
    expect(apiClient.interceptors.request).toBeDefined();
    expect(apiClient.interceptors.response).toBeDefined();
  });
});
