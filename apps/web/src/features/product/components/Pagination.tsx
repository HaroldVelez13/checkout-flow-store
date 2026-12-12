/**
 * Pagination - clean minimal Apple/Linear style aligned to WARA colors.
 * Pure presentational: same props => same output.
 * Centered, airy, professional; never stuck to footer.
 *
 * Colors: #0F1F1A (deep charcoal), #B8FF9F (mint accent), #F5F5F5 (surface).
 */

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  limit?: number;
  onPageChange: (page: number) => void;
}

const baseButton =
  'h-10 w-10 rounded-full border border-[#E5E7EB] bg-white text-[#0F1F1A] text-sm font-medium flex items-center justify-center transition-colors hover:border-[#0F1F1A]';

const baseNavButton =
  'h-10 px-5 rounded-full border border-[#E5E7EB] bg-white text-[#0F1F1A] text-sm font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed';

export function Pagination({
  page,
  pages,
  total,
  onPageChange,
}: PaginationProps) {
  if (pages <= 1) return null;

  const goTo = (p: number) => {
    if (p < 1 || p > pages) return;
    onPageChange(p);
  };

  const showFirst = page > 2;
  const showLast = page < pages - 1;

  const visiblePages: number[] = [];
  for (
    let p = Math.max(1, page - 1);
    p <= Math.min(pages, page + 1);
    p++
  ) {
    visiblePages.push(p);
  }

  return (
    <nav
      className="flex flex-col items-center justify-center gap-2 py-10 px-6 bg-[#F5F5F5]"
      aria-label="Paginación de productos"
    >
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <button
          onClick={() => goTo(page - 1)}
          disabled={page === 1}
          className={`${baseNavButton} ${page === 1 ? '' : 'hover:bg-[#0F1F1A] hover:text-white'}`}
        >
          Anterior
        </button>

        {showFirst && (
          <button
            onClick={() => goTo(1)}
            className={`${baseButton} hover:bg-[#0F1F1A] hover:text-white`}
          >
            1
          </button>
        )}

        {showFirst && (
          <span className="text-[#9CA3AF] px-2 text-sm font-medium">
            …
          </span>
        )}

        {visiblePages.map((p) => (
          <button
            key={p}
            onClick={() => goTo(p)}
            className={`${baseButton} ${
              p === page
                ? 'bg-[#0F1F1A] text-white border-[#0F1F1A] font-semibold'
                : ''
            }`}
          >
            {p}
          </button>
        ))}

        {showLast && (
          <span className="text-[#9CA3AF] px-2 text-sm font-medium">
            …
          </span>
        )}

        {showLast && (
          <button
            onClick={() => goTo(pages)}
            className={`${baseButton} hover:bg-[#0F1F1A] hover:text-white`}
          >
            {pages}
          </button>
        )}

        <button
          onClick={() => goTo(page + 1)}
          disabled={page === pages}
          className={`${baseNavButton} ${page === pages ? '' : 'hover:bg-[#0F1F1A] hover:text-white'}`}
        >
          Siguiente
        </button>
      </div>

      <span className="mt-4 text-sm text-[#6B7280]">
        {total} productos
      </span>
    </nav>
  );
}

export default Pagination;
