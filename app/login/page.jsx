"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Stethoscope,
  UserRound,
} from "lucide-react";
import {
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import { api } from "../../lib/api";
import { getFirebaseAuth, googleProvider } from "../../lib/firebase";

const GoogleMark = () => (
  <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden="true">
    <path
      fill="#FFC107"
      d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
    />
    <path
      fill="#FF3D00"
      d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-7.6l-6.5 5C9.5 39.6 16.2 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.2 5.2C41 35.5 44 30.2 44 24c0-1.3-.1-2.4-.4-3.5z"
    />
  </svg>
);

function destination(user) {
  if (user?.role === "doctor" && user?.status !== "approved") return "/pending";
  if (user?.role === "patient") return "/patient";
  if (user?.role === "admin") return "/dashboard";
  return "/";
}

const GOOGLE_ROLE_KEY = "medtrack_google_role";

function googleMessage(err) {
  const code = err?.code || "";
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  )
    return "";
  if (code === "auth/popup-blocked")
    return "Popup was blocked. Allow popups for this site and try again.";
  if (code === "auth/unauthorized-domain") {
    const domain =
      typeof window !== "undefined" && window.location.hostname
        ? window.location.hostname
        : "this domain";
    return `This domain (${domain}) is not authorized in Firebase Auth. Add "${domain}" in Firebase Console > Authentication > Settings > Authorized domains.`;
  }
  if (code === "auth/operation-not-allowed")
    return "Google sign-in is not enabled. Enable Google in Firebase Console > Authentication > Sign-in method.";
  if (code === "auth/invalid-api-key" || code === "auth/app-not-authorized")
    return "Firebase configuration is invalid for this app. Check NEXT_PUBLIC_FIREBASE_* in .env.local or deployment environment variables.";
  if (code === "auth/network-request-failed")
    return "Network error while contacting Google sign-in. Check your connection and try again.";
  if (code === "auth/too-many-requests")
    return "Too many sign-in attempts. Please wait a moment and try again.";
  if (code === "auth/user-disabled")
    return "This Google account has been disabled.";
  if (code === "auth/internal-error")
    return "Google sign-in encountered an internal error. Verify your Firebase config and authorized domains, then try again.";
  if (
    code === "auth/invalid-credential" ||
    code === "auth/account-exists-with-different-credential"
  )
    return "Google sign-in could not be completed for this account. Try email sign-in or a different Google account.";
  if (
    typeof err?.message === "string" &&
    err.message.includes("NEXT_PUBLIC_FIREBASE_")
  )
    return err.message;
  return err?.message || "Google sign-in failed";
}

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("patient");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") setMode("register");

    let active = true;
    (async () => {
      try {
        const auth = getFirebaseAuth();
        const result = await getRedirectResult(auth);
        if (!active || !result?.user) return;
        setGoogleBusy(true);
        const savedRole = sessionStorage.getItem(GOOGLE_ROLE_KEY) || undefined;
        sessionStorage.removeItem(GOOGLE_ROLE_KEY);
        const idToken = await result.user.getIdToken();
        const data = await api.post("/auth/firebase", {
          idToken,
          role: savedRole,
        });
        if (active) finish(data?.user);
      } catch (err) {
        sessionStorage.removeItem(GOOGLE_ROLE_KEY);
        if (!active) return;
        const msg = googleMessage(err);
        if (msg) setError(msg);
      } finally {
        if (active) setGoogleBusy(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setBusy(false);
  };
  const finish = (user) => {
    router.replace(destination(user));
    router.refresh();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy || googleBusy) return;
    setBusy(true);
    setError("");
    try {
      const payload =
        mode === "login"
          ? { email: form.email.trim(), password: form.password }
          : {
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
              role,
            };
      const data = await api.post(`/auth/${mode}`, payload);
      finish(data?.user);
    } catch (err) {
      setError(err?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const googleSignIn = async () => {
    if (busy || googleBusy) return;
    setGoogleBusy(true);
    setError("");
    const requestedRole = mode === "register" ? role : undefined;
    try {
      const auth = getFirebaseAuth();
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const data = await api.post("/auth/firebase", {
        idToken,
        role: requestedRole,
      });
      finish(data?.user);
    } catch (err) {
      if (err?.code === "auth/popup-blocked") {
        try {
          if (requestedRole) sessionStorage.setItem(GOOGLE_ROLE_KEY, requestedRole);
          else sessionStorage.removeItem(GOOGLE_ROLE_KEY);
          const auth = getFirebaseAuth();
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          sessionStorage.removeItem(GOOGLE_ROLE_KEY);
          const msg = googleMessage(redirectErr);
          if (msg) setError(msg);
          return;
        }
      }
      const msg = googleMessage(err);
      if (msg) setError(msg);
    } finally {
      setGoogleBusy(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <main className="auth-page">
      <div className="auth-decoration">
        <div className="orb orb-one" />
        <div className="orb orb-two" />
        <div className="auth-brand">
          <span className="brand-mark">
            <Activity size={23} />
          </span>
          <span>
            med<span className="brand-light">track</span>
          </span>
        </div>
        <div className="auth-message">
          <p className="eyebrow">SMARTER CARE MANAGEMENT</p>
          <h1>
            Better care starts with <em>better clarity.</em>
          </h1>
          <p>
            One calm workspace to manage doctors, patients, and the details that
            matter.
          </p>
          <div className="auth-proof">
            <span>+</span> Built for modern healthcare teams
          </div>
        </div>
        <div className="auth-footer">
          Doctor Tracker - Secure administration
        </div>
      </div>

      <section className="auth-form-wrap">
        <div className="auth-form-card">
          <div className="mobile-brand">
            <span className="brand-mark">
              <Activity size={20} />
            </span>{" "}
            med<span className="brand-light">track</span>
          </div>
          <div className="form-heading">
            <p className="eyebrow">WELCOME {isLogin ? "BACK" : "ABOARD"}</p>
            <h2>
              {isLogin ? "Sign in to your workspace" : "Create your account"}
            </h2>
            <p>
              {isLogin
                ? "Enter your details to access your dashboard."
                : "Choose your role to get started."}
            </p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Auth mode">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={isLogin ? "active" : ""}
              onClick={() => switchMode("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={!isLogin ? "active" : ""}
              onClick={() => switchMode("register")}
            >
              Create account
            </button>
          </div>

          {!isLogin && (
            <div className="role-pick">
              <p className="role-pick-label">I am a</p>
              <div className="role-pick-grid">
                <button
                  type="button"
                  className={`role-card ${role === "patient" ? "active" : ""}`}
                  onClick={() => setRole("patient")}
                >
                  <span className="role-icon">
                    <UserRound size={18} />
                  </span>
                  <span className="role-name">Patient</span>
                  <span className="role-desc">
                    Register and access your patient dashboard right away.
                  </span>
                </button>
                <button
                  type="button"
                  className={`role-card ${role === "doctor" ? "active" : ""}`}
                  onClick={() => setRole("doctor")}
                >
                  <span className="role-icon">
                    <Stethoscope size={18} />
                  </span>
                  <span className="role-name">Doctor</span>
                  <span className="role-desc">
                    Register now. Admin approval is required before you can take
                    actions.
                  </span>
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            className="google-btn"
            onClick={googleSignIn}
            disabled={googleBusy || busy}
          >
            <GoogleMark />
            {googleBusy ? "Connecting..." : "Continue with Google"}
          </button>
          <div className="auth-divider">
            <span>or continue with email</span>
          </div>

          <form onSubmit={submit} className="auth-fields">
            {!isLogin && (
              <label>
                Full name
                <div className="input-icon">
                  <UserRound size={17} />
                  <input
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
              </label>
            )}
            <label>
              Email address
              <div className="input-icon">
                <Mail size={17} />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="you@clinic.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </label>
            <label>
              Password
              <div className="input-icon">
                <LockKeyhole size={17} />
                <input
                  required
                  minLength={isLogin ? 1 : 8}
                  type={show ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  placeholder={
                    isLogin ? "Enter your password" : "At least 8 characters"
                  }
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            {error && (
              <div className="error-box" role="alert">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={busy || googleBusy}
              className="primary-btn auth-submit"
            >
              {busy
                ? "Please wait..."
                : isLogin
                  ? "Sign in"
                  : role === "doctor"
                    ? "Create doctor account"
                    : "Create patient account"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="auth-note">
            <LockKeyhole size={13} />{" "}
            {!isLogin && role === "doctor"
              ? "Doctor accounts need admin approval before access."
              : "Your workspace is private and protected."}
          </p>
          <Link href="/" className="back-home">
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
