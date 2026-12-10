import { Skeleton } from '@/shared/ui/Skeleton.js';

/**
 * Product grid skeleton shown while products are loading.
 * Mirrors the ProductPage layout: 3 columns desktop, 1 mobile.
 * Each card shows skeleton image rect + skeleton text lines for name/price/stock.
 */
export function ProductSkeleton() {
  return (
    <div className="min-h-screen bg-wompi-bg px-4 py-8">
      <h2 className="sr-only">Loading products</h2>

      {/* Desktop: 3-column grid skeleton */}
      <div className="hidden lg:grid lg:grid-cols-3 lg:gap-6 max-w-[1100px] mx-auto">
        {[1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            className="flex flex-col gap-4 p-6 border border-md-outline rounded-xl bg-white shadow-soft min-h-[420px]"
          >
            <Skeleton className="h-48 w-full aspect-square bg-surfaceContainer rounded-xl mb-4" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2 mt-2" />
            <Skeleton className="h-4 w-1/3 mt-2 text-xs" />
          </Skeleton>
        ))}
      </div>

      {/* Mobile: single column stack skeleton */}
      <div className="lg:hidden flex flex-col gap-4 max-w-[840px] mx-auto">
        {[1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            className="flex flex-col gap-3 p-5 border border-md-outline rounded-xl bg-white shadow-soft"
          >
            <Skeleton className="h-40 w-full aspect-square bg-surfaceContainer rounded-xl mb-3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2 mt-2" />
            <Skeleton className="h-4 w-1/3 mt-2 text-xs" />
          </Skeleton>
        ))}
      </div>
    </div>
  );
}

export default ProductSkeleton;
