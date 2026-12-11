/**
 * OrderSummary - resumen del pedido tras el pago.
 * Muestra productos, entrega, últimos 4 dígitos de la tarjeta y total.
 * Botón "Seguir comprando" a /.
 */

import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { formatPrice } from '@/shared/lib/format-price.js';
import { selectCartItems, selectCartTotal } from '@/features/cart/cartSlice.js';
import { Button } from '@/shared/ui/Button.js';
import { cn } from '@/shared/lib/utils.js';

interface OrderSummaryProps {
  lastFour: string;
  totalCents: number;
  onContinue: () => void;
}

export function OrderSummary({
  lastFour,
  totalCents,
  onContinue,
}: OrderSummaryProps) {
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);

  const handleContinue = () => {
    navigate('/');
    onContinue();
  };

  return (
    <div className="max-w-[600px] mx-auto px-6 py-8 text-center">
      <div className="w-12 h-12 rounded-full bg-[#D1FAE5] flex items-center justify-center mx-auto mb-4 text-[#15803D] text-2xl">
        ✅
      </div>
      <h2 className="text-2xl font-bold text-[#0F1F1A] mb-2">
        Pedido confirmado
      </h2>
      <p className="text-[#6B7280] mb-8">
        Gracias por comprar en WARA. Tu pedido está siendo procesado.
      </p>

      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 mb-8">
        <h3 className="text-sm font-semibold text-[#0F1F1A] uppercase tracking-wider mb-4">
          Resumen del pedido
        </h3>
        <div className="space-y-3 mb-6">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex justify-between items-center text-sm"
            >
              <span className="text-[#6B7280]">{item.name}</span>
              <span className="font-medium text-[#0F1F1A]">
                {formatPrice(item.priceCents * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
          <span className="font-bold text-[#0F1F1A]">Total</span>
          <span className="text-lg font-bold text-[#0F1F1A]">
            {formatPrice(totalCents)}
          </span>
        </div>
      </div>

      <div className="space-y-2 text-sm text-[#6B7280]">
        <div className="flex justify-between">
          <span>Entrega</span>
          <span>Bogotá, CO</span>
        </div>
        <div className="flex justify-between">
          <span>Pago</span>
          <span>Wompi • • • • {lastFour}</span>
        </div>
      </div>

      <Button
        onClick={handleContinue}
        variant="outlined"
        className="w-full mt-8 h-12 rounded-full border-[#E5E7EB] text-[#0F1F1A] font-medium hover:bg-[#F5F5F5]"
      >
        Seguir comprando
      </Button>
    </div>
  );
}

export default OrderSummary;
