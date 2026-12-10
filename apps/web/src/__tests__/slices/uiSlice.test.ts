import { uiSlice, setScreen, setLoading, setError, openModal, closeModal, setPaymentForm, clearPaymentForm } from '../../slices/uiSlice';
import type { UiState } from '../../slices/uiSlice';

describe('uiSlice', () => {
  const initialState: UiState = {
    screen: 'products',
    loading: false,
    error: null,
    modalOpen: false,
    paymentForm: null,
  };

  it('should set screen', () => {
    const state = uiSlice.reducer(initialState, setScreen('status'));
    expect(state.screen).toBe('status');
  });

  it('should set loading', () => {
    const state = uiSlice.reducer(initialState, setLoading(true));
    expect(state.loading).toBe(true);
  });

  it('should set error', () => {
    const state = uiSlice.reducer(initialState, setError('Something went wrong'));
    expect(state.error).toBe('Something went wrong');
  });

  it('should clear error', () => {
    let state = uiSlice.reducer(initialState, setError('Error'));
    state = uiSlice.reducer(state, setError(null));
    expect(state.error).toBeNull();
  });

  it('should open modal', () => {
    const state = uiSlice.reducer(initialState, openModal());
    expect(state.modalOpen).toBe(true);
  });

  it('should close modal', () => {
    let state = uiSlice.reducer(initialState, openModal());
    state = uiSlice.reducer(state, closeModal());
    expect(state.modalOpen).toBe(false);
  });

  it('should set screen to null', () => {
    const state = uiSlice.reducer(initialState, setScreen(null));
    expect(state.screen).toBeNull();
  });

  it('should set payment form', () => {
    const form = {
      cardNumber: '4111 1111 1111 1111',
      cardHolder: 'JOHN DOE',
      expMonth: '12',
      expYear: '30',
      cvc: '123',
      customerName: 'John Doe',
      addressLine1: 'Calle 123',
      city: 'bogota',
      phoneNumber: '3000000000',
      country: 'CO',
      acceptTerms: true,
    };
    const state = uiSlice.reducer(initialState, setPaymentForm(form));
    expect(state.paymentForm).toEqual(form);
  });

  it('should clear payment form', () => {
    let state = uiSlice.reducer(initialState, setPaymentForm({
      cardNumber: '',
      cardHolder: '',
      expMonth: '',
      expYear: '',
      cvc: '',
      customerName: '',
      addressLine1: '',
      city: '',
      phoneNumber: '',
      country: 'CO',
      acceptTerms: false,
    }));
    state = uiSlice.reducer(state, clearPaymentForm());
    expect(state.paymentForm).toBeNull();
  });
});
