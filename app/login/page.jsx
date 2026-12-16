"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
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
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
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

  const finish = useCallback((user) => {
    router.replace(destination(user));
    router.refresh();
  }, [router]);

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
  }, [finish]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setBusy(false);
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
    <main className="auth-page bg-[#f6f7f3]">
      <div className="auth-decoration relative overflow-hidden bg-pine-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_20%_10%,rgba(109,144,130,0.18),transparent),radial-gradient(ellipse_50%_40%_at_80%_80%,rgba(198,166,107,0.1),transparent)]" />
        <div className="pointer-events-none absolute -left-20 top-24 h-72 w-72 rounded-full bg-jade-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-0 h-80 w-80 rounded-full bg-amber2/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-white/10" />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="auth-brand !mb-0">
            <span className="brand-mark shadow-lg shadow-black/10">
              <Activity size={22} />
            </span>
            <span className="tracking-tight">
              med<span className="brand-light">track</span>
            </span>
          </Link>
          <span className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium tracking-wide text-white/75 backdrop-blur sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-jade-100" />
            Secure healthcare platform
          </span>
        </div>

        <div className="auth-message relative z-10 my-auto py-10">
          <p className="eyebrow inline-flex items-center gap-2">
            <Sparkles size={13} className="text-amber2" />
            SMARTER CARE MANAGEMENT
          </p>
          <h1 className="mt-5 max-w-lg font-display text-4xl font-semibold leading-[1.08] tracking-tight xl:text-[3.5rem]">
            Better care starts with <em>better clarity.</em>
          </h1>
          <p className="mt-6 max-w-md text-base leading-8 text-white/72">
            One calm workspace to manage doctors, patients, appointments, and the details that matter most.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: ShieldCheck, text: "Role-based access for admins, doctors, and patients" },
              { icon: HeartPulse, text: "Appointment requests and approvals in one place" },
              { icon: CheckCircle2, text: "A clean, secure experience on every device" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-amber2 ring-1 ring-white/10">
                  <Icon size={17} />
                </span>
                <p className="pt-1.5 text-sm leading-6 text-white/80">{text}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
            {[
              { value: "100+", label: "Doctors" },
              { value: "1k+", label: "Patients" },
              { value: "24/7", label: "Access" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur">
                <p className="font-display text-2xl font-semibold text-amber2">{item.value}</p>
                <p className="mt-1 text-xs text-white/60">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-footer relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
          <span className="flex items-center gap-2 text-sm text-white/55">
            <LockKeyhole size={14} />
            Doctor Tracker - Secure administration
          </span>
          <span className="hidden text-sm text-white/40 sm:block">medtrack.health</span>
        </div>
      </div>

      <section className="auth-form-wrap relative px-4 py-8 sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(88,120,107,0.08),transparent)] lg:hidden" />
        <div className="auth-form-card relative w-full max-w-[30rem] rounded-[1.75rem] border border-pine-900/10 bg-white/95 p-6 shadow-[0_20px_60px_-20px_rgba(23,35,31,0.18)] backdrop-blur sm:p-8">
          <div className="mobile-brand mb-8 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <span className="brand-mark !h-10 !w-10">
                <Activity size={20} />
              </span>
              <span className="font-display text-2xl font-semibold tracking-tight text-pine-900">
                med<span className="text-jade-700">track</span>
              </span>
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-jade-50 px-3 py-1 text-[11px] font-semibold text-jade-700">
              <ShieldCheck size={12} /> Secure
            </span>
          </div>

          <div className="form-heading">
            <p className="eyebrow !text-jade-700">WELCOME {isLogin ? "BACK" : "ABOARD"}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-pine-950 sm:text-[2rem]">
              {isLogin ? "Sign in to your workspace" : "Create your account"}
            </h2>
            <p className="mt-2 text-sm leading-7 text-pine-800/70">
              {isLogin
                ? "Enter your details to access your dashboard and continue where you left off."
                : "Choose your role and get started with MedTrack in just a minute."}
            </p>
          </div>

          <div className="auth-tabs mt-7 rounded-2xl bg-mist/80 p-1.5" role="tablist" aria-label="Auth mode">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${isLogin ? "active !shadow-sm" : ""}`}
              onClick={() => switchMode("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${!isLogin ? "active !shadow-sm" : ""}`}
              onClick={() => switchMode("register")}
            >
              Create account
            </button>
          </div>

          {!isLogin && (
            <div className="role-pick mt-6">
              <p className="role-pick-label text-pine-900">I am joining as</p>
              <div className="role-pick-grid mt-2.5 gap-3">
                <button
                  type="button"
                  className={`role-card group rounded-2xl p-4 transition-all ${role === "patient" ? "active shadow-sm" : "hover:-translate-y-0.5 hover:shadow-sm"}`}
                  onClick={() => setRole("patient")}
                >
                  <span className={`role-icon !mb-3 !h-10 !w-10 rounded-xl transition-colors ${role === "patient" ? "" : "group-hover:bg-jade-50 group-hover:text-jade-700"}`}>
                    <UserRound size={18} />
                  </span>
                  <span className="role-name text-[15px]">Patient</span>
                  <span className="role-desc mt-1.5 leading-5">
                    Book appointments and track your care.
                  </span>
                </button>
                <button
                  type="button"
                  className={`role-card group rounded-2xl p-4 transition-all ${role === "doctor" ? "active shadow-sm" : "hover:-translate-y-0.5 hover:shadow-sm"}`}
                  onClick={() => setRole("doctor")}
                >
                  <span className={`role-icon !mb-3 !h-10 !w-10 rounded-xl transition-colors ${role === "doctor" ? "" : "group-hover:bg-jade-50 group-hover:text-jade-700"}`}>
                    <Stethoscope size={18} />
                  </span>
                  <span className="role-name text-[15px]">Doctor</span>
                  <span className="role-desc mt-1.5 leading-5">
                    Manage patients after admin approval.
                  </span>
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            className="google-btn mt-6 rounded-xl py-3 text-[15px] shadow-sm hover:shadow"
            onClick={googleSignIn}
            disabled={googleBusy || busy}
          >
            <GoogleMark />
            {googleBusy ? "Connecting..." : "Continue with Google"}
          </button>
          <div className="auth-divider mt-6">
            <span className="bg-white px-4 text-[11px] font-medium tracking-wide text-pine-800/50">or continue with email</span>
          </div>

          <form onSubmit={submit} className="auth-fields mt-6 space-y-4">
            {!isLogin && (
              <label className="block">
                <span className="text-sm font-medium text-pine-800">Full name</span>
                <div className="input-icon mt-2">
                  <UserRound size={17} />
                  <input
                    className="!rounded-xl !py-3"
                    required
                    autoComplete="name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
              </label>
            )}
            <label className="block">
              <span className="text-sm font-medium text-pine-800">Email address</span>
              <div className="input-icon mt-2">
                <Mail size={17} />
                <input
                  className="!rounded-xl !py-3"
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="you@clinic.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </label>
            <label className="block">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-pine-800">Password</span>
                {!isLogin && <span className="text-[11px] text-pine-700/55">Minimum 8 characters</span>}
              </div>
              <div className="input-icon mt-2">
                <LockKeyhole size={17} />
                <input
                  className="!rounded-xl !py-3"
                  required
                  minLength={isLogin ? 1 : 8}
                  type={show ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  placeholder={
                    isLogin ? "Enter your password" : "Create a strong password"
                  }
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="eye-btn rounded-md p-1 transition-colors hover:bg-mist hover:text-pine-900"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            {error && (
              <div className="error-box flex items-start gap-2 rounded-xl px-3.5 py-3" role="alert">
                <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                <span>{error}</span>
              </div>
            )}
            <button
              type="submit"
              disabled={busy || googleBusy}
              className="primary-btn auth-submit mt-2 w-full rounded-xl py-3 text-[15px] shadow-[0_10px_24px_-12px_rgba(88,120,107,0.55)]"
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

          <div className="mt-6 rounded-2xl border border-pine-900/10 bg-mist/50 px-4 py-3.5">
            <p className="auth-note !mt-0 !justify-start !text-left text-[13px] leading-6 text-pine-800/70">
              <LockKeyhole size={14} className="mt-0.5 shrink-0 text-jade-700" />
              <span>
                {!isLogin && role === "doctor"
                  ? "Doctor accounts need admin approval before access. You can sign in after your account is reviewed."
                  : "Your workspace is private and protected. We never share your account details."}
              </span>
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-pine-800/65">
            {isLogin ? "New to MedTrack?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(isLogin ? "register" : "login")}
              className="font-semibold text-jade-700 underline decoration-jade-700/30 underline-offset-4 transition-colors hover:text-jade-600"
            >
              {isLogin ? "Create an account" : "Sign in"}
            </button>
          </p>

          <Link href="/" className="back-home mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-pine-700/70 hover:bg-mist hover:text-jade-700">
            <span aria-hidden="true">&larr;</span> Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
