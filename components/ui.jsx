import { SearchX } from "lucide-react";

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-pine-700">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function SkeletonRows({ rows = 6, cols = 5 }) {
  return Array.from({ length: rows }, (_, r) => (
    <tr key={r}>
      {Array.from({ length: cols }, (_, c) => (
        <td key={c} className="td">
          <div className="skeleton h-4 w-full max-w-[140px]" />
        </td>
      ))}
    </tr>
  ));
}

export function EmptyState({ title, hint, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <SearchX className="mb-3 text-pine-700/60" size={32} />
      <p className="font-medium">{title}</p>
      {hint && <p className="mt-1 text-sm text-pine-700">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="px-6 py-10 text-center">
      <p className="font-medium text-red-700">
        {error?.message || "Could not load data"}
      </p>
      <button className="btn-ghost mt-3" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export const Badge = ({ children }) => (
  <span className="inline-block rounded-full bg-jade-50 px-2.5 py-0.5 text-xs font-medium text-jade-700">
    {children}
  </span>
);
