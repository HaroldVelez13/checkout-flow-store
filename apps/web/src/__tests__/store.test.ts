import { store, persistor } from '@/store';

describe('store', () => {
  it('should create store and persistor without throwing', () => {
    expect(store).toBeDefined();
    expect(persistor).toBeDefined();
  });

  it('store should dispatch and getState without serializableCheck errors', () => {
    store.dispatch({ type: 'test/INIT' });
    expect(store.getState()).toBeDefined();
  });

  it('persistor should have pause, purge, and flush methods', () => {
    expect(typeof persistor.pause).toBe('function');
    expect(typeof persistor.purge).toBe('function');
    expect(typeof persistor.flush).toBe('function');
  });
});
