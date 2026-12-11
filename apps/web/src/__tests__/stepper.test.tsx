import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@/store.js';
import { setScreen } from '@/slices/uiSlice.js';
import { Stepper } from '@/components/ui/Stepper.tsx';

const renderStepper = (initialScreen = 'products') => {
  store.dispatch(setScreen(initialScreen));
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/']}>
        <Stepper />
      </MemoryRouter>
    </Provider>,
  );
};

describe('Stepper', () => {
  beforeEach(() => {
    store.dispatch(setScreen('products'));
  });

  it('renders 3 step circles connected by lines', () => {
    renderStepper('products');
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
  });

  it('renders step labels underneath circles', () => {
    renderStepper('products');
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Delivery')).toBeInTheDocument();
    expect(screen.getByText('Payment')).toBeInTheDocument();
  });

  it('highlights current step as purple with filled number', () => {
    renderStepper('products');
    const step1 = screen.getByRole('button', { name: /^1$/ });
    expect(step1).toHaveClass('bg-md-primary');
    expect(step1).toHaveClass('text-md-onPrimary');
  });

  it('shows upcoming steps as muted with border', () => {
    renderStepper('products');
    const allButtons = screen.getAllByRole('button');
    expect(allButtons[1]).toHaveClass('border-md-outline');
    expect(allButtons[1]).not.toHaveClass('bg-md-primary');
    expect(allButtons[2]).toHaveClass('border-md-outline');
    expect(allButtons[2]).not.toHaveClass('bg-md-primary');
  });

  it('marks completed steps with check icon', () => {
    renderStepper('summary');
    const allButtons = screen.getAllByRole('button');
    expect(allButtons[0]).toHaveClass('bg-md-primary');
    expect(allButtons[1]).toHaveClass('bg-md-primary');
    // Check icon renders "check" text inside
    expect(allButtons[0]).toHaveTextContent('check');
    expect(allButtons[1]).toHaveTextContent('check');
  });

  it('sets aria-current on current step', () => {
    renderStepper('cardDelivery');
    const allButtons = screen.getAllByRole('button');
    expect(allButtons[1]).toHaveAttribute('aria-current', 'step');
  });

  it('disables upcoming steps with aria-disabled', () => {
    renderStepper('products');
    const allButtons = screen.getAllByRole('button');
    expect(allButtons[1]).toHaveAttribute('aria-disabled', 'true');
  });

  it('dispatches setScreen when clicking a completed step', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    renderStepper('summary');
    const allButtons = screen.getAllByRole('button');
    fireEvent.click(allButtons[0]);
    expect(dispatchSpy).toHaveBeenCalledWith(setScreen('products'));
    dispatchSpy.mockRestore();
  });
});
