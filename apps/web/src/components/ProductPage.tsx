import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../slices/cartSlice';
import { setScreen } from '../slices/uiSlice';
import { api } from '../api';
import type { RootState } from '../store';

export interface Product {
  id: string;
  name: string;
  price: string;
  currency: string;
  stock: number;
}

interface ProductPageProps {
  onAddToCart: (productId: string, quantity: number, totalAmount: number, currency: string) => void;
}

export function ProductPage({ onAddToCart }: ProductPageProps) {
  const dispatch = useDispatch();
  const [items, setItems] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const cartCount = useSelector((state: RootState) =>
    state.cart.items.reduce((acc: number, item: { quantity: number }) => acc + item.quantity, 0),
  );

  useEffect(() => {
    api.getProducts().then((result) => {
      if (result.isOk()) {
        setItems(result.value);
      } else {
        setError(result.error.message);
      }
    });
  }, []);

  const handleAddToCart = (product: Product) => {
    const totalAmount = parseInt(product.price, 10);
    dispatch(addToCart({ productId: product.id, quantity: 1 }));
    dispatch(setScreen('cardDelivery'));
    onAddToCart(product.id, 1, totalAmount, product.currency);
  };

  if (error) {
    return (
      <div className="screen products">
        <h2>Products</h2>
        <p className="error">Error loading products: {error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="screen products">
      <div className="header">
        <h2>Products</h2>
        <span className="cart-badge">Cart: {cartCount}</span>
      </div>
      <div className="product-grid">
        {items.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-info">
              <h3>{product.name}</h3>
              <p className="price">
                {(parseInt(product.price, 10) / 100).toFixed(2)} {product.currency}
              </p>
              <p className="stock">Stock: {product.stock}</p>
            </div>
            <button
              className="add-to-cart"
              onClick={() => handleAddToCart(product)}
              disabled={product.stock <= 0}
            >
              {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        ))}
        {items.length === 0 && !error && <p>Loading products...</p>}
      </div>
    </div>
  );
}
