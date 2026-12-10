/**
 * RollingDigit: animates a numeric value by rolling each digit slot
 * like a mechanical counter when the value changes.
 */
import * as React from 'react';

interface RollingDigitProps {
  value: number;
  duration?: number;
  className?: string;
}

function padNumber(value: number, width: number): string {
  return value.toString().padStart(width, '0');
}

export function RollingDigit({
  value,
  duration = 600,
  className,
}: RollingDigitProps) {
  const [digits, setDigits] = React.useState(padNumber(value, 3));
  const [animating, setAnimating] = React.useState<boolean[]>([]);
  const prevValue = React.useRef(value);

  React.useEffect(() => {
    if (prevValue.current === value) return;
    const oldStr = padNumber(prevValue.current, 3);
    const newStr = padNumber(value, 3);
    const next: string[] = [];
    const nextAnimating: boolean[] = [];

    for (let i = 0; i < 3; i++) {
      if (oldStr[i] === newStr[i]) {
        next.push(newStr[i]);
        nextAnimating.push(false);
      } else {
        next.push(newStr[i]);
        nextAnimating.push(true);
      }
    }

    setDigits(next.join(''));
    setAnimating(nextAnimating);
    prevValue.current = value;

    setTimeout(() => {
      setAnimating(next.map(() => false));
    }, duration);
  }, [value, duration]);

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {digits.split('').map((d, i) => (
        <span
          key={i}
          className={cn(
            'relative inline-block w-6 text-num',
            animating[i] ? 'animate-roll' : '',
          )}
        >
          <span className="absolute inset-0 flex flex-col justify-start transition-all duration-[600ms] ease-out">
            <span className="digit-current">{d}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

function cn(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(' ');
}
