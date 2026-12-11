import { store, persistor, createStorage } from '@/store';

describe('store', () => {
  it('should create store and persistor without throwing', () => {
    expect(store).toBeDefined();
    expect(persistor).toBeDefined();
  });

  it('should expose createStorage factory', () => {
    expect(typeof createStorage).toBe('function');
  });

  it('createStorage should return storage with getItem/setItem/removeItem as functions', () => {
    const storage = createStorage();
    expect(typeof storage.getItem).toBe('function');
    expect(typeof storage.setItem).toBe('function');
    expect(typeof storage.removeItem).toBe('function');
  });

  it('createStorage methods should return Promises (async)', () => {
    const storage = createStorage();
    expect(storage.getItem('test-key')).toBeInstanceOf(Promise);
    expect(storage.setItem('test-key', 'value')).toBeInstanceOf(Promise);
    expect(storage.removeItem('test-key')).toBeInstanceOf(Promise);
  });

  it('createStorage getItem should resolve to null for missing keys', async () => {
    const storage = createStorage();
    const result = await storage.getItem('nonexistent-key');
    expect(result).toBeNull();
  });

  it('createStorage roundtrip should persist and retrieve values', async () => {
    const storage = createStorage();
    await storage.setItem('roundtrip-key', JSON.stringify({ foo: 'bar' }));
    const result = await storage.getItem('roundtrip-key');
    expect(result).toBe(JSON.stringify({ foo: 'bar' }));
    await storage.removeItem('roundtrip-key');
    const afterRemove = await storage.getItem('roundtrip-key');
    expect(afterRemove).toBeNull();
  });

  describe('SSR guard (window undefined)', () => {
    let originalWindow: Window | undefined;

    beforeEach(() => {
      originalWindow = (globalThis as unknown as { window?: Window }).window;
    });

    afterEach(() => {
      (globalThis as unknown as { window?: Window }).window = originalWindow;
    });

    it('should return noop storage with async methods when window is undefined', () => {
      (globalThis as unknown as { window?: Window }).window = undefined;
      const storage = createStorage();
      expect(typeof storage.getItem).toBe('function');
      expect(typeof storage.setItem).toBe('function');
      expect(typeof storage.removeItem).toBe('function');
      expect(storage.getItem('key')).toBeInstanceOf(Promise);
    });
  });
});
