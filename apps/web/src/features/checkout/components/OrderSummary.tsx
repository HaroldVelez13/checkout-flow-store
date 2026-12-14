/**
 * OrderSummary - resumen del pedido pegajoso (sticky) para el formulario de pago.
 * Muestra productos con thumbnails w-14 h-14, desglose de cargos y badges de confianza.
 * Pure presentational: same props => same output.
 */

import { formatPrice } from '@/shared/lib/format-price';
import { cn } from '@/shared/lib/utils';
import { Lock } from 'lucide-react';

interface OrderSummaryItem {
  productId: string;
  name: string;
  imageUrl: string;
  priceCents: number;
  quantity: number;
}

interface OrderSummaryProps {
  items: OrderSummaryItem[];
  subtotalCents: number;
  baseFeeCents: number;
  wompiFeeCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  onSubmit?: () => void;
  isFormValid?: boolean;
  isLoading?: boolean;
}

export function OrderSummary({
  items,
  subtotalCents,
  baseFeeCents,
  wompiFeeCents,
  deliveryFeeCents,
  totalCents,
  onSubmit,
  isFormValid,
  isLoading = false,
}: OrderSummaryProps) {
  return (
    <div className="bg-[#F8F9F8] rounded-2xl border border-[#E5E7EB] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-[#0F1F1A] flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Resumen
        </h3>
        <span className="text-xs bg-white border shadow-sm rounded-full px-3 py-1 font-medium text-[#0F1F1A]">
          {items.length} productos
        </span>
      </div>
      <p className="text-xs text-[#6B7280] mb-6">Revisa antes de pagar</p>

      {items.length > 0 ? (
        <div className="space-y-3 mb-6">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-3 items-start"
            >
              <img
                src={item.imageUrl || '/logo-w-bag-512.png'}
                alt={item.name}
                title={item.name}
                className="w-14 h-14 rounded-xl object-cover object-center bg-white border border-[#E5E7EB]"
                loading="lazy"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#0F1F1A] line-clamp-1 leading-tight">
                  {item.name}
                </p>
                <p className="text-[10px] text-[#6B7280] mt-0.5">
                  Qty {item.quantity}
                </p>
              </div>
              <span className="text-xs font-medium text-[#0F1F1A] shrink-0">
                {formatPrice(item.priceCents * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#9CA3AF] mb-6">
          Agrega productos al carrito para ver el resumen.
        </p>
      )}

      <div className="mt-5 border-t border-[#E5E7EB] pt-4 space-y-2">
        <div className="flex justify-between text-[11px]">
          <span className="text-[#6B7280]">Subtotal</span>
          <span className="font-medium text-[#0F1F1A]">
            {formatPrice(subtotalCents)}
          </span>
        </div>
        <div className="flex justify-between items-center gap-1 text-[11px]">
          <span className="text-[#6B7280]">Base 5%</span>
          <span className="font-medium text-[#0F1F1A]">
            {formatPrice(baseFeeCents)}
          </span>
        </div>
        <div className="flex justify-between items-center gap-1 text-[11px]">
          <span className="text-[#6B7280]">Tarifa Wompi (1.5%)</span>
          <span className="font-medium text-[#0F1F1A]">
            {formatPrice(wompiFeeCents)}
          </span>
        </div>
        <div className="flex justify-between items-center gap-1 text-[11px]">
          <span className="text-[#6B7280]">Envío Bogotá</span>
          <span className="font-medium text-[#0F1F1A]">
            {formatPrice(deliveryFeeCents)}
          </span>
        </div>
        <div className="flex justify-between items-baseline gap-1 mt-2 border-t-2 border-[#0F1F1A] pt-2">
          <span className="text-sm font-bold text-[#0F1F1A]">Total</span>
          <span className="text-base font-bold text-[#0F1F1A]">
            {formatPrice(totalCents)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 text-[10px] text-[#6B7280]">
        <Lock className="w-3 h-3 shrink-0" />
        <span>Pago seguro encriptado • 30 días devoluciones</span>
      </div>

      {onSubmit && (
        <button
          type="button"
          onClick={onSubmit}
          disabled={!isFormValid || isLoading}
          className={cn(
            'mt-6 w-full h-12 rounded-full bg-[#0F1F1A] text-white text-xs font-semibold flex items-center justify-center gap-2.5 shadow-[0_8px_20px_rgba(15,31,26,0.25)] hover:bg-black hover:shadow-[0_12px_28px_rgba(15,31,26,0.3)] hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200',
          )
        }
        >
          {isLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Procesando...
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Pagar con Wompi
            </>
          )}
        </button>
      )}
    </div>
  );
}

export default OrderSummary;
