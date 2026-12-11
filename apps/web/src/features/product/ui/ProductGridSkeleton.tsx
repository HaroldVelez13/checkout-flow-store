/**
 * ProductGridSkeleton - fade skeleton grid shown while products load.
 * Pure presentational: no data fetching, no slide animation.
 */
export function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="w-full max-w-[360px] h-[420px] rounded-xl bg-[#F5F5F5] animate-pulse"
        />
      ))}
    </div>
  );
}
