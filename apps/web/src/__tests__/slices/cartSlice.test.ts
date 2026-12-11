import {
  cartSlice,
  addItem,
  removeItem,
  updateQuantity,
  clearCart,
  selectCartCount,
  selectCartTotal,
} from '../../features/cart/cartSlice';

describe('cartSlice', () => {
  it('should add an item to cart', () => {
    const state = cartSlice.reducer(
      { items: [] },
      addItem({
        productId: 'prod-1',
        name: 'Producto',
        priceCents: 8990000,
        currency: 'COP',
        imageUrl: 'https://example.com/img.jpg',
        stock: 25,
        quantity: 2,
      }),
    );
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual({
      productId: 'prod-1',
      name: 'Producto',
      priceCents: 8990000,
      currency: 'COP',
      imageUrl: 'https://example.com/img.jpg',
      stock: 25,
      quantity: 2,
    });
  });

  it('should increment quantity when adding same product', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addItem({
        productId: 'prod-1',
        name: 'Producto',
        priceCents: 8990000,
        currency: 'COP',
        imageUrl: 'https://example.com/img.jpg',
        stock: 25,
        quantity: 1,
      }),
    );
    state = cartSlice.reducer(state, addItem({
      productId: 'prod-1',
      name: 'Producto',
      priceCents: 8990000,
      currency: 'COP',
      imageUrl: 'https://example.com/img.jpg',
      stock: 25,
    }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
  });

  it('should not exceed stock when adding', () => {
    const state = cartSlice.reducer(
      { items: [] },
      addItem({
        productId: 'prod-1',
        name: 'Producto',
        priceCents: 8990000,
        currency: 'COP',
        imageUrl: 'https://example.com/img.jpg',
        stock: 2,
        quantity: 10,
      }),
    );
    expect(state.items[0].quantity).toBe(2);
  });

  it('should remove an item from cart', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addItem({
        productId: 'prod-1',
        name: 'Producto',
        priceCents: 8990000,
        currency: 'COP',
        imageUrl: 'https://example.com/img.jpg',
        stock: 25,
        quantity: 1,
      }),
    );
    state = cartSlice.reducer(state, removeItem('prod-1'));
    expect(state.items).toHaveLength(0);
  });

  it('should update quantity', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addItem({
        productId: 'prod-1',
        name: 'Producto',
        priceCents: 8990000,
        currency: 'COP',
        imageUrl: 'https://example.com/img.jpg',
        stock: 25,
        quantity: 1,
      }),
    );
    state = cartSlice.reducer(state, updateQuantity({ productId: 'prod-1', quantity: 5 }));
    expect(state.items[0].quantity).toBe(5);
  });

  it('should clear cart', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addItem({
        productId: 'prod-1',
        name: 'Producto',
        priceCents: 8990000,
        currency: 'COP',
        imageUrl: 'https://example.com/img.jpg',
        stock: 25,
        quantity: 1,
      }),
    );
    state = cartSlice.reducer(state, clearCart());
    expect(state.items).toHaveLength(0);
  });

  it('selectCartCount sums quantities', () => {
    let state = cartSlice.reducer(
      { items: [] },
      addItem({
        productId: 'prod-1',
        name: 'Producto',
        priceCents: 1000,
        currency: 'COP',
        imageUrl: 'https://example.com/img.jpg',
        stock: 25,
        quantity: 2,
      }),
    );
    state = cartSlice.reducer(state, addItem({
      productId: 'prod-2',
      name: 'Producto 2',
      priceCents: 2000,
      currency: 'COP',
      imageUrl: 'https://example.com/img.jpg',
      stock: 25,
      quantity: 3,
    }));
    expect(selectCartCount({ cart: state } as any)).toBe(5);
    expect(selectCartTotal({ cart: state } as any)).toBe(2 * 1000 + 3 * 2000);
  });
});
