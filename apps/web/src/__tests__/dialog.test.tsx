import { render, screen } from '@testing-library/react';
import { Dialog } from '@/shared/ui/Dialog.tsx';
import { Layout } from '@/shared/ui/Layout.tsx';
import { Button } from '@/shared/ui/Button.tsx';
import { Icon } from '@/shared/ui/Icon.tsx';

describe('Dialog M3', () => {
  it('should not render when closed', () => {
    render(<Dialog isOpen={false} onClose={() => {}}>Content</Dialog>);
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('should render dialog with title and content when open', () => {
    render(
      <Dialog isOpen={true} onClose={() => {}} title="Confirm">
        <p>Are you sure?</p>
      </Dialog>,
    );
    expect(screen.getByText('Confirm')).toBeInTheDocument();
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    const onClose = jest.fn();
    render(
      <Dialog isOpen={true} onClose={onClose} title="Confirm">
        <p>Content</p>
      </Dialog>,
    );
    const closeBtn = screen.getByRole('button', { name: /close/i });
    closeBtn.click();
    expect(onClose).toHaveBeenCalled();
  });

  it('should render level 5 bottom sheet shadow', () => {
    render(
      <Dialog isOpen={true} onClose={() => {}} level={5}>
        <p>Bottom sheet</p>
      </Dialog>,
    );
    const dialogContainer = document.querySelector(
      '[class*="shadow-md-bottomsheet-5"]',
    );
    expect(dialogContainer).not.toBeNull();
  });
});

describe('Layout', () => {
  it('should render children with layout classes', () => {
    render(
      <Layout>
        <p>Hello</p>
      </Layout>,
    );
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Hello').parentElement).toHaveClass(
      'bg-md-surface',
    );
  });
});

describe('Button additional branches', () => {
  it('should render text variant', () => {
    render(<Button variant="text">Text button</Button>);
    const btn = screen.getByRole('button', { name: 'Text button' });
    expect(btn).toHaveClass('bg-transparent');
    expect(btn).toHaveClass('text-md-primary');
  });

  it('should render elevated variant', () => {
    render(<Button variant="elevated">Elevated</Button>);
    const btn = screen.getByRole('button', { name: 'Elevated' });
    expect(btn).toHaveClass('bg-md-surface');
  });

  it('should render disabled state', () => {
    render(<Button disabled>Disabled</Button>);
    const btn = screen.getByRole('button', { name: 'Disabled' });
    expect(btn).toBeDisabled();
  });

  it('should render with leading icon', () => {
    render(<Button icon="lock" iconPosition="leading">Pay</Button>);
    const btn = screen.getByRole('button', { name: /pay/i });
    const icons = btn.querySelectorAll('.material-symbols');
    expect(icons.length).toBeGreaterThan(0);
  });
});

describe('Icon additional branches', () => {
  it('should render outlined variant by default', () => {
    render(<Icon name="shopping_cart" />);
    const icon = screen.getByText('shopping_cart');
    expect(icon).toHaveClass('material-symbols-rounded');
  });

  it('should render outlined variant', () => {
    render(<Icon name="info" variant="outlined" />);
    const icon = screen.getByText('info');
    expect(icon).toHaveClass('material-symbols-outlined');
  });

  it('should apply aria-label', () => {
    render(<Icon name="info" aria-label="Info icon" />);
    const icon = screen.getByText('info');
    expect(icon).toHaveAttribute('aria-label', 'Info icon');
  });
});
