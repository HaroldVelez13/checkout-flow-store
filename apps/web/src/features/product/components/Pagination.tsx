/**
 * Pagination - best e-commerce minimal pattern (GitHub compact + Stripe minimal).
 * Pure presentational: same props => same output.
 * Shows Previous / Page numbers / Next with total context "Mostrando X-Y de Z".
 *
 * Colors: #0F1F1A (deep charcoal), #B8FF9F (mint accent), #F5F5F5 (surface).
 * Active page uses WARA mint accent #B8FF9F consistently.
 */

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  limit?: number;
  onPageChange: (page: number) => void;
}

const baseButton =
  'h-10 w-10 rounded-full border text-sm font-medium flex items-center justify-center transition-colors';

const baseNavButton =
  'h-10 px-5 rounded-full border border-[#E5E7EB] bg-white text-[#0F1F1A] text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

export function Pagination({
  page,
  pages,
  total,
  limit = 12,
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

  const start = Math.min((page - 1) * limit + 1, total);
  const end = Math.min(page * limit, total);

  return (
    <nav
      className="flex flex-col sm:flex-row justify-center items-center gap-4 py-12 px-6 bg-[#F5F5F5] border-t border-[#E5E7EB] mt-8"
      aria-label="Paginación de productos"
    >
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <button
          onClick={() => goTo(page - 1)}
          disabled={page === 1}
          aria-label="Página anterior"
          className={`${baseNavButton} ${page === 1 ? '' : 'hover:border-[#0F1F1A] hover:bg-white'}`}
        >
          Anterior
        </button>

        {showFirst && (
          <button
            onClick={() => goTo(1)}
            className={`${baseButton} border-[#E5E7EB] bg-white text-[#0F1F1A] hover:border-[#0F1F1A}`}
          >
            1
          </button>
        )}

        {showFirst && (
          <span className="text-[#9CA3AF] px-1 text-sm font-medium">
            …
          </span>
        )}

        {visiblePages.map((p) => {
          const isActive = p === page;
          return (
            <button
              key={p}
              onClick={() => goTo(p)}
              aria-current={isActive ? 'page' : undefined}
              className={`${baseButton} ${
                isActive
                  ? 'bg-[#B8FF9F] text-[#0F1F1A] border-[#B8FF9F] font-semibold'
                  : 'border-[#E5E7EB] bg-white text-[#0F1F1A] hover:border-[#0F1F1A]'
              }`}
            >
              {p}
            </button>
          );
        })}

        {showLast && (
          <span className="text-[#9CA3AF] px-1 text-sm font-medium">
            …
          </span>
        )}

        {showLast && (
          <button
            onClick={() => goTo(pages)}
            className={`${baseButton} border-[#E5E7EB] bg-white text-[#0F1F1A] hover:border-[#0F1F1A}`}
          >
            {pages}
          </button>
        )}

        <button
          onClick={() => goTo(page + 1)}
          disabled={page === pages}
          aria-label="Página siguiente"
          className={`${baseNavButton} ${page === pages ? '' : 'hover:border-[#0F1F1A] hover:bg-white'}`}
        >
          Siguiente
        </button>
      </div>

      <span className="ml-2 text-sm text-[#6B7280]">
        Mostrando {start}-{end} de {total} productos
      </span>
    </nav>
  );
}

export default Pagination;
