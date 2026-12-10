import { cn } from '@/shared/lib/utils.js';

/**
 * Reusable Material Design 3 skeleton placeholder.
 * Uses a shimmer gradient animation. Respects prefers-reduced-motion.
 *
 * @param className - additional Tailwind classes
 * @param children - optional inner content (e.g. text skeleton lines)
 */
export function Skeleton({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'skeleton-shimmer rounded-lg',
        className,
      )}
    >
      {children}
    </div>
  );
}

export default Skeleton;
