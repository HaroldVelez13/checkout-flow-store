/**
 * SummaryPage test - verifies products query invalidation after purchase.
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { BrowserRouter } from 'react-router-dom';
import { SummaryPage } from '@/features/checkout/pages/SummaryPage';
import { clearCart } from '@/features/cart/cartSlice';
import { resetCheckout } from '@/slices/checkoutSlice';

// Create a single shared mock query client object
const mockQueryClient = {
  invalidateQueries: jest.fn(),
  refetchQueries: jest.fn(),
};

const mockNavigateFn = jest.fn();

jest.mock('@tanstack/react-query', () => {
  const actual = jest.requireActual('@tanstack/react-query');
  return {
    ...actual,
    useQueryClient: jest.fn(() => mockQueryClient),
  };
});

// Mock redux hooks
jest.mock('react-redux', () => {
  const actual = jest.requireActual('react-redux');
  return {
    ...actual,
    useSelector: jest.fn(() => []),
    useDispatch: jest.fn(() => jest.fn()),
  };
});

// Mock react-router navigate
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: jest.fn(() => mockNavigateFn),
  };
});

import { useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const mockInvalidateQueries = useQueryClient as jest.MockedFunction<
  typeof useQueryClient
>;
const mockDispatch = useDispatch as jest.MockedFunction<typeof useDispatch>;
const mockNavigate = useNavigate as jest.MockedFunction<typeof useNavigate>;

describe('SummaryPage', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    jest.clearAllMocks();
    mockNavigateFn.mockClear();
    mockDispatch.mockReturnValue(jest.fn());
    mockNavigate.mockReturnValue(jest.fn());
  });

  it('should invalidate products query on mount', () => {
    const invalidateQueries = mockQueryClient.invalidateQueries;

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <SummaryPage />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['products'],
    });
  });

  it('should invalidate products query on Seguir comprando', () => {
    const invalidateQueries = mockQueryClient.invalidateQueries;
    const refetchQueries = mockQueryClient.refetchQueries;

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <SummaryPage />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    const continueButton = screen.getByRole('button', {
      name: /Seguir comprando/i,
    });
    fireEvent.click(continueButton);

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['products'],
    });
    expect(refetchQueries).toHaveBeenCalledWith({ queryKey: ['products'] });
  });

  it('should dispatch clearCart and resetCheckout on mount', () => {
    const dispatch = mockDispatch();

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <SummaryPage />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(dispatch).toHaveBeenCalledWith(clearCart());
    expect(dispatch).toHaveBeenCalledWith(resetCheckout());
  });

  it('should render confirmation content', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <SummaryPage />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText(/Pedido confirmado/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Gracias por comprar en WARA/i),
    ).toBeInTheDocument();
  });
});
