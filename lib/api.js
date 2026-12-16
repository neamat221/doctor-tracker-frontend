const BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "/api"
    : "https://doctor-backend-updetede.vercel.app/api")
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, errors, code) {
    super(message);
    this.status = status;
    this.errors = errors || [];
    this.code = code;
  }
}

function fallbackErrorMessage(status) {
  if (status === 404) return "API endpoint not found. Check NEXT_PUBLIC_API_URL.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status >= 500) return "Server is temporarily unavailable. Please try again shortly.";
  return "Request failed";
}

async function request(path, { method = "GET", body, params, allow401 = false } = {}) {
  const clean = params
    ? Object.entries(params).filter(([, v]) => v !== "" && v != null)
    : [];
  const qs = clean.length ? `?${new URLSearchParams(clean)}` : "";
  let res;
  try {
    res = await fetch(`${BASE}${path}${qs}`, {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(
      `Cannot reach API at ${BASE}. Make sure the backend is running.`,
      0,
    );
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (
      res.status === 401 &&
      !allow401 &&
      typeof window !== "undefined" &&
      !location.pathname.startsWith("/login")
    )
      location.href = "/login";
    throw new ApiError(
      data?.message || fallbackErrorMessage(res.status),
      res.status,
      data?.errors,
      data?.code,
    );
  }
  return data;
}

export const api = {
  get: (p, params) => request(p, { params }),
  getOptional: (p, params) => request(p, { params, allow401: true }),
  post: (p, body) => request(p, { method: "POST", body }),
  put: (p, body) => request(p, { method: "PUT", body }),
  patch: (p, body) => request(p, { method: "PATCH", body }),
  del: (p) => request(p, { method: "DELETE" }),
};
