import { cartSlice, addToCart, removeFromCart, updateQuantity, clearCart } from '../../slices/cartSlice';

describe('cartSlice', () => {
  it('should add an item to cart', () => {
    const state = cartSlice.reducer(
      { items: [] },
      addToCart({ productId: 'prod-1', quantity: 2 }),
    );
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual({ productId: 'prod-1', quantity: 2 });
  });

  it('should increment quantity when adding same product', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addToCart({ productId: 'prod-1', quantity: 1 }),
    );
    state = cartSlice.reducer(state, addToCart({ productId: 'prod-1' }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
  });

  it('should remove an item from cart', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addToCart({ productId: 'prod-1', quantity: 1 }),
    );
    state = cartSlice.reducer(state, removeFromCart('prod-1'));
    expect(state.items).toHaveLength(0);
  });

  it('should update quantity', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addToCart({ productId: 'prod-1', quantity: 1 }),
    );
    state = cartSlice.reducer(state, updateQuantity({ productId: 'prod-1', quantity: 5 }));
    expect(state.items[0].quantity).toBe(5);
  });

  it('should clear cart', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addToCart({ productId: 'prod-1', quantity: 1 }),
    );
    state = cartSlice.reducer(state, clearCart());
    expect(state.items).toHaveLength(0);
  });
});
