"use client";
import { useEffect, useState, useCallback } from "react";

export function useDebounce(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

// Filter state for list pages: changing any filter returns to page 1
export function useFilters(initial) {
  const [f, setF] = useState(initial);
  const set = useCallback(
    (key, value) =>
      setF((p) => ({ ...p, [key]: value, ...(key !== "page" && { page: 1 }) })),
    [],
  );
  const reset = useCallback(() => setF(initial), [initial]);
  return [f, set, reset];
}

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
export const toInputDate = (d) =>
  d ? new Date(d).toISOString().slice(0, 10) : "";
