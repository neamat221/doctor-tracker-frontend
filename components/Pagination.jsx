import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ meta, onChange }) {
  if (!meta || meta.total === 0) return null;
  const { page, pages, total, limit } = meta;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-pine-900/10 px-4 py-3 text-sm sm:flex-row">
      <p className="text-pine-700">
        Showing {start} – {end} of {total}
      </p>
      <div className="flex items-center gap-2">
        <button
          className="btn-ghost !px-2.5"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="min-w-[5rem] text-center text-pine-800">
          Page {page} of {pages}
        </span>
        <button
          className="btn-ghost !px-2.5"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
