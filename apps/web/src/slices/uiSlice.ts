import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Screen = 'products' | 'cardDelivery' | 'summary' | 'status' | null;

export interface UiState {
  screen: Screen;
  loading: boolean;
  error: string | null;
  modalOpen: boolean;
}

const initialState: UiState = {
  screen: 'products',
  loading: false,
  error: null,
  modalOpen: false,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setScreen: (state, action: PayloadAction<Screen>) => {
      state.screen = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    openModal: (state) => {
      state.modalOpen = true;
    },
    closeModal: (state) => {
      state.modalOpen = false;
    },
  },
});

export const { setScreen, setLoading, setError, openModal, closeModal } =
  uiSlice.actions;
