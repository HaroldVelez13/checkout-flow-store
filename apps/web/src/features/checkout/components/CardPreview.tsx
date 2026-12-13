/**
 * CardPreview - live Apple/Stripe/Linear style card preview.
 * Shows card number, holder, expiry, brand badge with gradient background.
 * Pure presentational: same props => same output.
 */

import { detectCardBrand } from '@/shared/utils/card-brands';
import { cn } from '@/shared/lib/utils';

interface CardPreviewProps {
  cardNumber: string;
  cardHolder: string;
  expMonth: string;
  expYear: string;
}

export function CardPreview({
  cardNumber,
  cardHolder,
  expMonth,
  expYear,
}: CardPreviewProps) {
  const brand = detectCardBrand(cardNumber);
  const digits = cardNumber.replace(/\D/g, '');
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(digits.slice(i, i + 4));
  }
  const formatted = groups.join(' ') || '••••  ••••  ••••  ••••';

  const brandLabel =
    brand === 'visa'
      ? 'VISA'
      : brand === 'mastercard'
        ? 'MASTERCARD'
        : 'VISA';

  const expiry = expMonth && expYear ? `${expMonth}/${expYear}` : expMonth || '';

  return (
    <div className={cn(
      'relative rounded-2xl overflow-hidden',
      'sm:p-6 lg:p-8',
      'sm:h-[320px] lg:h-[360px]',
    )}>
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0F1F1A] via-[#143426] to-[#0F1F1A]" />
      {/* Subtle chip */}
      <div className="absolute top-6 right-6 sm:top-8 sm:right-8 w-16 h-9 bg-gradient-to-br from-[#FFD700] to-[#FFA500] rounded-xl shadow-inner opacity-90" />
      <div className="relative z-10 flex flex-col">
        <div className="flex justify-between items-start mb-8 sm:mb-10">
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-5 rounded-lg bg-white/20" />
            <span className="text-[10px] font-bold tracking-wider opacity-90">
              {brandLabel}
            </span>
          </div>
          <div className="w-9 h-6 rounded-lg bg-white/10" />
        </div>
        <div className="font-mono text-[14px] tracking-[0.18em] leading-none mb-8 sm:mb-10">
          {formatted}
        </div>
        <div className="flex justify-between text-[10px] uppercase tracking-widest opacity-70">
          <span className="truncate">
            {cardHolder.toUpperCase() || 'JUAN PEREZ'}
          </span>
          <span>{expiry || 'MM/YY'}</span>
        </div>
      </div>
    </div>
  );
}

export default CardPreview;
