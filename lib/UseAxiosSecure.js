import axios from "axios";
import { getFirebaseAuth } from "./firebase";

const axiosSecure = axios.create({
  baseURL: (
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "development"
      ? "/api"
      : "https://doctor-backend-updetede.vercel.app/api")
  ).replace(/\/+$/, ""),
  withCredentials: true,
});

async function getCurrentUser() {
  const auth = getFirebaseAuth();
  if (!auth.currentUser) await auth.authStateReady();
  return auth.currentUser;
}

axiosSecure.interceptors.request.use(async (config) => {
  const user = await getCurrentUser();
  if (user) {
    const token = await user.getIdToken();
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosSecure.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const original = error.config;

    const tokenProblem =
      status === 401 &&
      ["TOKEN_EXPIRED", "TOKEN_REVOKED", "INVALID_TOKEN", undefined].includes(
        code,
      );

    if (tokenProblem && original && !original._retry) {
      original._retry = true;
      try {
        const user = await getCurrentUser();
        if (user) {
          const fresh = await user.getIdToken(true);
          original.headers = original.headers || {};
          original.headers.Authorization = `Bearer ${fresh}`;
          return axiosSecure(original);
        }
      } catch {
        // fall through to redirect
      }
    }

    if (
      status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login")
    ) {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

const useAxiosSecure = () => axiosSecure;

export default useAxiosSecure;
export { axiosSecure };
