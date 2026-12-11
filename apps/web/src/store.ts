import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import * as createWebStorageModule from 'redux-persist/lib/storage/createWebStorage';
import { combineReducers } from 'redux';
import { cartSlice } from './slices/cartSlice';
import { transactionSlice } from './slices/transactionSlice';
import { uiSlice } from './slices/uiSlice';

const createWebStorage = (createWebStorageModule as any).default || createWebStorageModule;

const createNoopStorage = () => ({
  getItem: () => Promise.resolve(null),
  setItem: (value: unknown) => Promise.resolve(value),
  removeItem: () => Promise.resolve(),
});

const storage =
  typeof window !== 'undefined' ? createWebStorage('local') : createNoopStorage();

const persistConfig = {
  key: 'root',
  storage,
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
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
