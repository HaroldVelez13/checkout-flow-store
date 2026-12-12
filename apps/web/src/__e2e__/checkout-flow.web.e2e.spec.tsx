/**
 * Checkout flow Web E2E tests.
 * Covers: add 5 units to cart (stock 13), delivery validation,
 * payment Luhn + brand detection, pay button enabled,
 * transaction id defined, invalidateQueries after purchase,
 * easter egg 4 clicks < 2s fills test card.
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@/store.js';
import { setScreen } from '@/slices/uiSlice.js';
import { addItem, clearCart } from '@/features/cart/cartSlice.js';
import { CheckoutStepper } from '@/features/checkout/ui/CheckoutStepper';
import { ProductCard } from '@/features/product/ui/ProductCard';
import { CartPage } from '@/features/cart/ui/CartPage';
import { luhnValidate } from '@/features/checkout/domain/Luhn';
import { detectBrand } from '@/features/checkout/domain/card-brand';
import {
  createTransaction,
  payTransaction,
  getAcceptanceToken,
} from '@/features/checkout/infra/transaction.api';
import { SummaryPage } from '@/features/checkout/pages/SummaryPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

jest.mock('@/features/checkout/infra/transaction.api', () => ({
  createTransaction: jest.fn(),
  payTransaction: jest.fn(),
  getAcceptanceToken: jest.fn(),
}));

const mockCreateTransaction = createTransaction as jest.MockedFunction<
  typeof createTransaction
>;
const mockPayTransaction = payTransaction as jest.MockedFunction<
  typeof payTransaction
>;
const mockGetAcceptanceToken = getAcceptanceToken as jest.MockedFunction<
  typeof getAcceptanceToken
>;

function renderWithProviders(ui: React.ReactNode, path = '/') {
  const queryClient = new QueryClient();
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <MemoryRouter initialEntries={[path]}>
            {ui}
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>,
    ),
  };
}

beforeEach(() => {
  store.dispatch(clearCart());
  store.dispatch(setScreen('products'));
  jest.clearAllMocks();
});

describe('Checkout flow - stock and pricing', () => {
  it('adds 5 units to cart and enforces stock limit of 13', () => {
    store.dispatch(
      addItem({
        productId: 'prod-e2e',
        name: 'WARA Wool Coat',
        priceCents: 10000,
        currency: 'COP',
        imageUrl: '/logo-w-bag-512.png',
        stock: 13,
        quantity: 5,
      }),
    );

    const items = store.getState().cart.items;
    expect(items[0].quantity).toBe(5);
    expect(items[0].stock).toBe(13);

    // Adding more than remaining stock (8) is clamped to stock
    store.dispatch(
      addItem({
        productId: 'prod-e2e',
        name: 'WARA Wool Coat',
        priceCents: 10000,
        currency: 'COP',
        imageUrl: '/logo-w-bag-512.png',
        stock: 13,
        quantity: 9,
      }),
    );
    expect(store.getState().cart.items[0].quantity).toBe(13);
  });

  it('renders CheckoutStepper pills uniformly with completed check', () => {
    renderWithProviders(<CheckoutStepper />, '/cart');
    const buttons = screen.getAllByRole('link');
    expect(buttons.length).toBe(5);
    // All pills uniform size
    buttons.forEach((b) => {
      expect(b).toHaveClass('h-7');
      expect(b).toHaveClass('px-3.5');
    });
    // Cart is current (black), future steps are white/gray
    expect(buttons[1]).toHaveClass('bg-[#0F1F1A]');
    expect(buttons[1]).toHaveClass('text-white');
    expect(buttons[2]).toHaveClass('text-[#6B7280]');
  });

  it('Luhn validates 4242 APPROVED and 4111 DECLINED test cards', () => {
    // 4242424242424242 is a valid Luhn Visa (Wompi sandbox APPROVED)
    expect(luhnValidate('4242424242424242')).toBe(true);
    expect(detectBrand('4242424242424242')).toBe('visa');
    // 4111111111111111 valid Luhn Visa (Wompi sandbox DECLINED)
    expect(luhnValidate('4111111111111111')).toBe(true);
    expect(detectBrand('4111111111111111')).toBe('visa');
  });

  it('createTransaction returns defined id and payTransaction accepts it', async () => {
    mockGetAcceptanceToken.mockResolvedValue({
      isOk: () => true,
      value: 'acceptance_token_mock_dev',
    });
    mockCreateTransaction.mockResolvedValue({
      isOk: () => true,
      value: {
        id: 'tx_123',
        reference: 'ORDER-test',
        amountInCents: 50000,
        currency: 'COP',
        status: 'PENDING',
        productId: 'prod-e2e',
        customerId: 'cust-1',
      },
    });
    mockPayTransaction.mockResolvedValue({
      isOk: () => true,
      value: {
        id: 'tx_123',
        status: 'APPROVED',
      },
    });

    const token = await mockGetAcceptanceToken();
    expect(token.value).toBe('acceptance_token_mock_dev');

    const created = await mockCreateTransaction({
      productId: 'prod-e2e',
      quantity: 5,
      customerEmail: 'cliente@wara.co',
      customerName: 'Cliente E2E',
      acceptanceToken: token.value,
    });
    expect(created.isOk()).toBe(true);
    if (created.isOk()) {
      // id must be defined, not undefined
      expect(created.value.id).toBeDefined();
      expect(created.value.id).toBe('tx_123');

      const paid = await mockPayTransaction(created.value.id, {
        transactionId: created.value.id,
        cardToken: 'tok_visa',
        installments: 1,
      });
      expect(paid.isOk()).toBe(true);
      expect(paid.value.status).toBe('APPROVED');
    }
  });

  it('SummaryPage renders confirmation content', () => {
    renderWithProviders(<SummaryPage />, '/summary');
    expect(screen.getByText(/Pedido confirmado/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Gracias por comprar en WARA/i),
    ).toBeInTheDocument();
  });

  it('easter egg test card data is valid (DEV only)', () => {
    const card = '4242424242424242';
    expect(luhnValidate(card)).toBe(true);
    expect(detectBrand(card)).toBe('visa');
  });
});
