import { render, screen } from '@testing-library/react';
import { Button } from '@/shared/ui/Button.tsx';
import { Icon } from '@/shared/ui/Icon.tsx';

describe('Button M3 variants', () => {
  it('should render filled variant with primary container', () => {
    render(<Button variant="filled">Pagar</Button>);
    const btn = screen.getByRole('button', { name: 'Pagar' });
    expect(btn).toHaveClass('bg-md-primary');
    expect(btn).toHaveClass('text-md-onPrimary');
  });

  it('should render outlined variant with transparent container', () => {
    render(<Button variant="outlined">Ver productos</Button>);
    const btn = screen.getByRole('button', { name: 'Ver productos' });
    expect(btn).toHaveClass('bg-transparent');
    expect(btn).toHaveClass('border-md-outline');
    expect(btn).toHaveClass('text-md-primary');
  });

  it('should render tonal variant with secondary container', () => {
    render(<Button variant="tonal">Cambiar método</Button>);
    const btn = screen.getByRole('button', { name: 'Cambiar método' });
    expect(btn).toHaveClass('bg-md-primaryContainer');
    expect(btn).toHaveClass('text-md-onPrimaryContainer');
  });

  it('should render loading state with spinner and disabled', () => {
    render(<Button loading>Processing</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('should render with trailing icon', () => {
    render(<Button icon="add" iconPosition="trailing">Add</Button>);
    const btn = screen.getByRole('button', { name: /add/i });
    const icons = btn.querySelectorAll('.material-symbols');
    expect(icons.length).toBeGreaterThan(0);
  });
});

describe('Icon wrapper', () => {
  it('should render Material Symbols icon with correct name', () => {
    render(<Icon name="shopping_cart" size={24} />);
    const icon = screen.getByText('shopping_cart');
    expect(icon).toHaveClass('material-symbols');
    expect(icon).toHaveStyle({ fontSize: '24px' });
  });

  it('should support filled variant', () => {
    render(<Icon name="check_circle" filled />);
    const icon = screen.getByText('check_circle');
    expect(icon).toHaveClass('material-symbols');
  });

  it('should apply custom size', () => {
    render(<Icon name="info" size={48} />);
    const icon = screen.getByText('info');
    expect(icon).toHaveStyle({ fontSize: '48px' });
  });

  it('should support sharp variant', () => {
    render(<Icon name="info" variant="sharp" />);
    const icon = screen.getByText('info');
    expect(icon).toHaveClass('material-symbols-sharp');
  });
});
