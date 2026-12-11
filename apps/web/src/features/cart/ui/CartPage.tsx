/**
 * CartPage - página del carrito de compras.
 * Lista de ítems con QuantitySelector, remover y resumen con FeeBreakdown.
 * Empty state con botón "Ver productos".
 * Data access via Redux cartSlice.
 */

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { removeItem, updateQuantity, clearCart } from '@/features/cart/cartSlice.js';
import { selectCartItems, selectCartCount, selectCartTotal } from '@/features/cart/cartSlice.js';
import { QuantitySelector } from './QuantitySelector.js';
import { StockBadge } from './StockBadge.tsx';
import { FeeBreakdown } from '@/features/checkout/ui/FeeBreakdown.js';
import { Button } from '@/shared/ui/Button.js';
import { formatPrice } from '@/shared/lib/format-price.js';

interface CartItemView {
  productId: string;
  name: string;
  priceCents: number;
  currency: string;
  imageUrl: string;
  stock: number;
  quantity: number;
}

export function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const totalCents = useSelector(selectCartTotal);

  const handleRemove = (productId: string) => {
    dispatch(removeItem(productId));
  };

  const handleQuantityChange = (productId: string, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }));
  };

  const handleCheckout = () => {
    navigate('/delivery');
  };

  const handleClear = () => {
    dispatch(clearCart());
    navigate('/');
  };

  const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const shippingCents = 0; // envío gratis Bogotá
  const feeCents = Math.round(subtotalCents * 0.015); // Wompi 1.5%

  if (items.length === 0) {
    return (
      <div className="app min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center mx-auto mb-4 text-[#0F1F1A]/20 text-2xl">
            🛍️
          </div>
          <h2 className="text-xl font-bold text-[#0F1F1A] mb-2">
            Tu carrito está vacío
          </h2>
          <p className="text-[#6B7280] mb-6">
            Agrega productos para continuar con tu compra.
          </p>
          <Button onClick={handleClear} className="w-full md:w-48">
            Ver productos
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="app min-h-screen bg-[#F9FAFB]">
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-[#0F1F1A] mb-6">
          Tu carrito ({count})
        </h2>
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: items list */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-4 bg-white border border-[#E5E7EB] rounded-xl p-3"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg bg-[#F5F5F5]"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-[#0F1F1A] line-clamp-1" title={item.name}>
                    {item.name}
                  </h3>
                  <span className="text-sm text-[#6B7280] block mt-0.5">
                    {formatPrice(item.priceCents)} c/u
                  </span>
                  <StockBadge stock={item.stock} />
                </div>
                <div className="flex items-center gap-3">
                  <QuantitySelector
                    value={item.quantity}
                    max={item.stock}
                    onChange={(q) => handleQuantityChange(item.productId, q)}
                    disabled={item.stock <= 0}
                  />
                  <span className="font-bold text-[#0F1F1A]">
                    {formatPrice(item.priceCents * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.productId)}
                    className="text-[#6B7280] hover:text-[#0F1F1A] text-sm underline underline-offset-2"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right: summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0F1F1A]">Resumen del pedido</h3>
              <FeeBreakdown
                subtotalCents={subtotalCents}
                shippingCents={shippingCents}
                feeCents={feeCents}
                totalCents={subtotalCents + shippingCents + feeCents}
              />
              <Button
                onClick={handleCheckout}
                disabled={items.some((item) => item.stock <= 0)}
                className="w-full h-12 bg-[#0F1F1A] text-white font-medium hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Pagar con Wompi
              </Button>
              <button
                type="button"
                onClick={handleClear}
                className="w-full h-10 border border-[#E5E7EB] rounded-lg text-sm text-[#6B7280] hover:bg-[#F5F5F5] transition-colors"
              >
                Vaciar carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
