/**
 * SummaryPage - pantalla de confirmación de pedido (paso 5: Resumen).
 * Lee los ítems del carrito y calcula subtotal + tarifa Wompi 1.5% + total.
 * La referencia se deriva del transactionId si no hay reference en Redux.
 * Icono moderno WARA con gradiente y confeti sutil.
 */

import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';
import { formatPrice } from '@/shared/lib/format-price';
import { selectCartItems } from '@/features/cart/cartSlice';
import { Button } from '@/shared/ui/Button';
import type { RootState } from '@/store';

export function SummaryPage() {
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const transaction = useSelector((state: RootState) => state.transaction);

  const subtotalCents = items.reduce(
    (sum, item) => sum + (item.priceCents || 0) * item.quantity,
    0,
  );
  const feeCents = Math.round(subtotalCents * 0.015); // Wompi 1.5%
  const totalCents = subtotalCents + feeCents;

  const reference =
    transaction.reference ||
    `WARA-#${transaction.id?.slice(0, 8).toUpperCase() ?? '----'}`;

  const handleContinue = () => {
    navigate('/');
  };

  return (
    <div className="max-w-[600px] mx-auto px-6 py-8 text-center">
      {/* Modern WARA confirmation icon */}
      <div className="relative w-16 h-16 mx-auto mb-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0F1F1A] to-[#1a3328] flex items-center justify-center shadow-lg shadow-[#B8FF9F]/20 border border-[#B8FF9F]/30">
          <Check className="w-8 h-8 text-[#B8FF9F]" />
        </div>
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#B8FF9F] rounded-full animate-pulse" />
        <div className="absolute top-1 left-1 w-2 h-2 bg-[#B8FF9F] rounded-full animate-pulse" />
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-[#0F1F1A] mb-2">
        Pedido confirmado
      </h2>
      <p className="text-[#6B7280] mb-8">Gracias por comprar en WARA.</p>

      <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-sm p-6 mb-8">
        <h3 className="text-sm font-semibold text-[#0F1F1A] uppercase tracking-wider mb-4 flex items-center gap-2">
          Resumen del pedido
        </h3>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-[#6B7280]">Referencia</span>
          <span className="font-mono text-[#0F1F1A]">{reference}</span>
        </div>
        <div className="space-y-3 mb-6">
          {items.map((item) => (
            <div key={item.productId} className="flex justify-between items-center text-sm">
              <span className="text-[#6B7280]">{item.name}</span>
              <span className="font-medium text-[#0F1F1A]">
                {formatPrice((item.priceCents || 0) * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-[#6B7280]">Subtotal</span>
          <span className="font-medium text-[#0F1F1A]">
            {formatPrice(subtotalCents)}
          </span>
        </div>
        <div className="flex justify-between items-center gap-1 text-[11px]">
          <span className="text-[#6B7280]">Tarifa Wompi (1.5%)</span>
          <span className="font-medium text-[#0F1F1A]">
            {formatPrice(feeCents)}
          </span>
        </div>
        <div className="flex items-baseline justify-between pt-2 border-t-2 border-[#0F1F1A]">
          <span className="text-sm font-bold text-[#0F1F1A]">Total</span>
          <span className="text-lg font-bold text-[#0F1F1A]">
            {formatPrice(totalCents)}
          </span>
        </div>
      </div>

      <div className="space-y-2 text-sm text-[#6B7280] mb-6">
        <div className="flex justify-between">
          <span>Entrega</span>
          <span>Bogotá, CO</span>
        </div>
        <div className="flex justify-between">
          <span>Pago</span>
          <span>Wompi •••• 4242</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 text-[10px] text-[#6B7280]">
        <Lock className="w-3 h-3 shrink-0" />
        <span>Pago seguro encriptado • 30 días devoluciones • Soporte WARA</span>
      </div>

      <Button
        onClick={handleContinue}
        variant="outlined"
        className="w-full mt-8 h-12 rounded-full bg-[#0F1F1A] text-white font-medium hover:bg-[#1a3328]"
      >
        Seguir comprando
      </Button>
    </div>
  );
}

export default SummaryPage;
