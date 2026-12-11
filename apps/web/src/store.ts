import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import { combineReducers } from 'redux';
import { cartSlice } from '@/features/cart/cartSlice.js';
import { checkoutSlice } from './slices/checkoutSlice.js';
import { transactionSlice } from './slices/transactionSlice';
import { uiSlice } from './slices/uiSlice';

const createNoopStorage = () => ({
  getItem: (_k: string) => Promise.resolve(null),
  setItem: (_k: string, v: string) => Promise.resolve(v),
  removeItem: (_k: string) => Promise.resolve(),
});

const storage =
  typeof window !== 'undefined' && window.localStorage
    ? {
        getItem: (k: string) => Promise.resolve(localStorage.getItem(k)),
        setItem: (k: string, v: string) => {
          localStorage.setItem(k, v);
          return Promise.resolve();
        },
        removeItem: (k: string) => {
          localStorage.removeItem(k);
          return Promise.resolve();
        },
      }
    : createNoopStorage();

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['cart', 'transaction', 'ui', 'checkout'],
};

const rootReducer = combineReducers({
  cart: cartSlice.reducer,
  checkout: checkoutSlice.reducer,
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
