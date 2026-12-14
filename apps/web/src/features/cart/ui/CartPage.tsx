/**
 * CartPage - página del carrito de compras.
 * Lista de ítems con QuantitySelector, remover y resumen con FeeBreakdown.
 * Empty state con botón "Ver productos".
 * Data access via Redux cartSlice.
 * UX: ConfirmModal on remove, undo toast, max stock feedback, vaciar carrito confirm.
 */

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { removeItem, updateQuantity, clearCart } from '@/features/cart/cartSlice';
import { selectCartItems, selectCartCount } from '@/features/cart/cartSlice';
import { QuantitySelector } from './QuantitySelector';
import { StockBadge } from './StockBadge.tsx';
import { FeeBreakdown } from '@/features/checkout/ui/FeeBreakdown';
import { calculateBaseFee, calculateDeliveryFee, calculateWompiFee, calculateTotal } from '@/features/checkout/domain/fees';
import { Button } from '@/shared/ui/Button';
import { formatPrice } from '@/shared/lib/format-price';
import { useToast } from '@/components/ui/Toast';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useState } from 'react';

type RemovedItem = {
  productId: string;
  name: string;
  priceCents: number;
  quantity: number;
};

export function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const [removedItem, setRemovedItem] = useState<RemovedItem | null>(null);

  const handleRemove = (productId: string) => {
    const item = items.find((i) => i.productId === productId);
    if (item) {
      setRemovedItem(item);
      dispatch(removeItem(productId));
      toast({
        type: 'info',
        title: 'Eliminado del carrito',
        description: `${item.name}`,
        duration: 4000,
        onUndo: () => {
          dispatch(updateQuantity({ productId, quantity: item.quantity }));
        },
        undoLabel: 'Deshacer',
      });
    }
  };

  const handleQuantityChange = (productId: string, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }));
  };

  const handleCheckout = () => {
    navigate('/delivery');
  };

  const subtotalCents = items.reduce((sum, item) => sum + (item.priceCents || 0) * item.quantity, 0);
  const baseFeeCents = calculateBaseFee(subtotalCents);
  const wompiFeeCents = calculateWompiFee(subtotalCents);
  const deliveryFeeCents = calculateDeliveryFee(subtotalCents, 'Bogotá');
  const totalCents = calculateTotal(
    subtotalCents,
    baseFeeCents,
    wompiFeeCents,
    deliveryFeeCents,
  );

  if (items.length === 0) {
    return (
      <div className="app min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6">
        <EmptyState
          type="cart"
          title="Tu carrito está vacío"
          description="Agrega productos para continuar con tu compra."
          ctaLabel="Ver productos"
          onCta={() => navigate('/')}
        />
      </div>
    );
  }

  return (
    <div className="app min-h-screen bg-[#F9FAFB]">
      <div className="max-w-7xl mx-auto px-6 pt-6 pb-8">
        <h2 className="text-2xl font-bold text-[#0F1F1A] mb-6">
          Tu carrito ({count})
        </h2>
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: items list */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-4 bg-white border border-[#E5E7EB] rounded-xl p-3"
              >
                <img
                  src={item.imageUrl || '/logo-w-bag-512.png'}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg bg-[#F5F5F5]"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/logo-w-bag-512.png';
                  }}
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
                    onChange={(q) => {
                      if (q > item.stock) {
                        toast({
                          type: 'error',
                          title: 'Stock máximo alcanzado',
                          description: `Solo hay ${item.stock} unidad${item.stock !== 1 ? 'es' : ''} disponible${item.stock !== 1 ? 's' : ''}`,
                        });
                        return;
                      }
                      handleQuantityChange(item.productId, q);
                    }}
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
                baseFeeCents={baseFeeCents}
                wompiFeeCents={wompiFeeCents}
                deliveryFeeCents={deliveryFeeCents}
                totalCents={totalCents}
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
                onClick={() => {
                  dispatch(clearCart());
                  navigate('/');
                  toast({
                    type: 'success',
                    title: 'Carrito vaciado',
                    description: `${items.length} producto${items.length !== 1 ? 's' : ''} eliminado${items.length !== 1 ? 's' : ''}`,
                    duration: 3000,
                  });
                }}
                className="w-full h-10 border border-[#E5E7EB] rounded-lg text-sm text-[#6B7280] hover:bg-[#F5F5F5] transition-colors"
              >
                Vaciar carrito
              </button>
            </div>
          </div>
        </div>
      </div>

      {removedItem && (
        <ConfirmModal
          isOpen={!!removedItem}
          onClose={() => setRemovedItem(null)}
          onConfirm={() => setRemovedItem(null)}
          title="¿Eliminar este producto?"
          description={`¿Estás seguro de que quieres eliminar "${removedItem.name}" del carrito?`}
          confirmLabel="Eliminar"
          cancelLabel="Mantener"
          variant="danger"
          showUndo
          undoLabel="Deshacer"
        />
      )}
    </div>
  );
}

export default CartPage;
