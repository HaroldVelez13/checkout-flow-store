/**
 * Pagination - paginador estilo Material Design 3.
 * Pill redondeada con prev/números/next. Pure presentational.
 */

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  limit?: number;
  onPageChange: (page: number) => void;
  cat?: string;
  search?: string;
}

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
  for (let p = Math.max(1, page - 1); p <= Math.min(pages, page + 1); p++) {
    visiblePages.push(p);
  }

  return (
    <nav
      className="flex items-center justify-center gap-2 mt-8"
      aria-label="Paginación de productos"
    >
      <button
        onClick={() => goTo(page - 1)}
        disabled={page === 1}
        className={`h-12 px-4 rounded-full text-sm font-medium transition-colors ${
          page === 1
            ? 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
            : 'bg-[#0F1F1A] text-white hover:bg-black'
        }`}
      >
        Anterior
      </button>

      {showFirst && (
        <button
          onClick={() => goTo(1)}
          className="h-12 px-4 rounded-full text-sm font-medium bg-[#0F1F1A] text-white hover:bg-black transition-colors"
        >
          1
        </button>
      )}

      {showFirst && (
        <span className="h-12 px-2 rounded-full text-sm font-medium bg-[#F5F5F5] text-[#0F1F1A] flex items-center justify-center">
          …
        </span>
      )}

      {visiblePages.map((p) => (
        <button
          key={p}
          onClick={() => goTo(p)}
          className={`h-12 w-12 rounded-full text-sm font-medium flex items-center justify-center transition-colors ${
            p === page
              ? 'bg-[#B8FF9F] text-[#0F1F1A]'
              : 'bg-[#0F1F1A] text-white hover:bg-black'
          }`}
        >
          {p}
        </button>
      ))}

      {showLast && (
        <span className="h-12 px-2 rounded-full text-sm font-medium bg-[#F5F5F5] text-[#0F1F1A] flex items-center justify-center">
          …
        </span>
      )}

      {showLast && (
        <button
          onClick={() => goTo(pages)}
          className="h-12 px-4 rounded-full text-sm font-medium bg-[#0F1F1A] text-white hover:bg-black transition-colors"
        >
          {pages}
        </button>
      )}

      <button
        onClick={() => goTo(page + 1)}
        disabled={page === pages}
        className={`h-12 px-4 rounded-full text-sm font-medium transition-colors ${
          page === pages
            ? 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
            : 'bg-[#0F1F1A] text-white hover:bg-black'
        }`}
      >
        Siguiente
      </button>

      <span className="ml-4 px-3 py-2 rounded-full bg-[#F5F5F5] text-[#0F1F1A] text-xs font-medium">
        {total} productos
      </span>
    </nav>
  );
}

export default Pagination;
