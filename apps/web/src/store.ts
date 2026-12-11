import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from 'redux';
import { cartSlice } from './slices/cartSlice';
import { transactionSlice } from './slices/transactionSlice';
import { uiSlice } from './slices/uiSlice';

const createNoopStorage = () => ({
  getItem: () => Promise.resolve(null),
  setItem: () => Promise.resolve(),
  removeItem: () => Promise.resolve(),
});

export function createStorage() {
  if (typeof window !== 'undefined') {
    return storage;
  }
  return createNoopStorage();
}

const persistConfig = {
  key: 'root',
  storage: createStorage(),
  whitelist: ['cart', 'transaction', 'ui'],
};

const rootReducer = combineReducers({
  cart: cartSlice.reducer,
  transaction: transactionSlice.reducer,
  ui: uiSlice.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
