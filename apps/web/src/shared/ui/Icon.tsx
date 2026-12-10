import { cn } from '@/shared/lib/utils';

export type IconVariant = 'outlined' | 'rounded' | 'sharp';

export interface IconProps {
  /** Material Symbols icon name (e.g. "shopping_cart", "credit_card") */
  name: string;
  /** Icon style variant */
  variant?: IconVariant;
  /** Icon size in px or CSS value */
  size?: number | string;
  /** Filled (FILL=1) or outline (FILL=0) */
  filled?: boolean;
  /** Font weight 100-700 */
  weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700;
  /** Grade 0-200 */
  grade?: 0 | 50 | 100 | 150 | 200;
  /** Optical size 20-48 */
  opticalSize?: 20 | 24 | 26 | 28 | 32 | 36 | 40 | 44 | 48;
  className?: string;
  title?: string;
  'aria-label'?: string;
}

export function Icon({
  name,
  variant = 'rounded',
  size = 24,
  filled = false,
  weight = 400,
  grade = 0,
  opticalSize = 24,
  className,
  title,
  'aria-label': ariaLabel,
}: IconProps) {
  const variationSettings = `"FILL" ${filled ? 1 : 0}, "wght" ${weight}, "GRAD" ${grade}, "opsz" ${opticalSize}`;

  return (
    <span
      className={cn(
        'material-symbols',
        `material-symbols-${variant}`,
        className,
      )}
      style={{
        fontSize: typeof size === 'number' ? `${size}px` : size,
        fontVariationSettings: variationSettings,
        fontFamily: '"Material Symbols Rounded"',
        fontFeatureSettings: 'liga',
        display: 'inline-block',
        verticalAlign: 'middle',
      }}
      title={title}
      aria-label={ariaLabel ?? title}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {name}
    </span>
  );
}
