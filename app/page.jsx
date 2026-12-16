"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  HeartPulse,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { api } from "@/lib/api";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#doctors", label: "Doctors" },
  { href: "#appointments", label: "How it works" },
  { href: "#contact", label: "Contact" },
];

const services = [
  {
    icon: Stethoscope,
    title: "Specialist discovery",
    text: "Find trusted doctors by specialty and hospital, then send a request in moments.",
    tone: "bg-jade-50 text-jade-700",
  },
  {
    icon: CalendarCheck,
    title: "Effortless scheduling",
    text: "Request multiple doctors at once and keep every appointment moving without back-and-forth.",
    tone: "bg-amber2/15 text-pine-900",
  },
  {
    icon: HeartPulse,
    title: "Connected patient care",
    text: "Doctors manage records, conditions, and updates in one clear clinical workspace.",
    tone: "bg-pine-900 text-amber2",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    text: "Role-based dashboards keep admin, doctor, and patient data separated and secure.",
    tone: "bg-white text-jade-700 border border-pine-900/10",
  },
];

const highlights = [
  {
    icon: Users,
    title: "One shared workspace",
    text: "Admins, doctors, and patients each get a dedicated dashboard built for their role.",
  },
  {
    icon: Clock3,
    title: "Real-time status",
    text: "Patients see pending, approved, or rejected requests without refreshing the page.",
  },
  {
    icon: CheckCircle2,
    title: "Simple approvals",
    text: "Doctors approve appointments in a tap and contact details unlock instantly.",
  },
];

const steps = [
  {
    title: "Create your account",
    text: "Sign up as a patient or a doctor in seconds using email or Google.",
  },
  {
    title: "Pick your doctors",
    text: "Choose one or more specialists and send appointment requests together.",
  },
  {
    title: "Track every approval",
    text: "Follow each doctor's status separately and see approved details right away.",
  },
];

const stats = [
  { value: "24/7", label: "Care coordination" },
  { value: "100+", label: "Verified doctors" },
  { value: "1k+", label: "Patients served" },
];

const trustPoints = [
  "Role-based access",
  "Live appointment status",
  "Doctor approvals in one tap",
  "Secure clinical workspace",
];

const initialsOf = (name) =>
  (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "DR";

function dashboardFor(user) {
  if (!user) return "/login";
  if (user.role === "doctor" && user.status !== "approved") return "/pending";
  if (user.role === "patient") return "/patient";
  return "/dashboard";
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[620px]">
      <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-jade-500/20 via-white/0 to-amber2/20 blur-2xl" />
      <div className="relative overflow-hidden rounded-[1.75rem] border border-pine-900/10 bg-white/90 p-3 shadow-[0_30px_80px_-30px_rgba(23,35,31,0.32)] backdrop-blur">
        <div className="flex items-center justify-between border-b border-pine-900/10 px-3 pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#c58f86]" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber2" />
            <span className="h-2.5 w-2.5 rounded-full bg-jade-500" />
          </div>
          <span className="rounded-full bg-mist px-3 py-1 text-[11px] font-semibold text-pine-700">
            MedTrack workspace
          </span>
        </div>
        <div className="grid gap-3 p-3 sm:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            <div className="rounded-2xl bg-pine-900 p-5 text-white">
              <p className="text-xs font-medium tracking-[0.18em] text-white/60">TODAY&apos;S OVERVIEW</p>
              <p className="mt-3 font-display text-3xl font-semibold">Care, beautifully organized.</p>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  { n: "12", l: "Requests" },
                  { n: "08", l: "Approved" },
                  { n: "04", l: "Pending" },
                ].map((item) => (
                  <div key={item.l} className="rounded-xl bg-white/10 px-3 py-3">
                    <p className="font-display text-xl font-semibold text-amber2">{item.n}</p>
                    <p className="mt-1 text-[11px] text-white/70">{item.l}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-pine-900/10 bg-mist/60 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-pine-950">Incoming appointments</p>
                <span className="text-xs font-medium text-jade-700">Live</span>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  { name: "Dr. Amina Rahman", dept: "Cardiology", status: "Approved", color: "bg-jade-100 text-jade-700" },
                  { name: "Dr. James Lee", dept: "Neurology", status: "Pending", color: "bg-amber2/20 text-pine-800" },
                ].map((row) => (
                  <div key={row.name} className="flex items-center gap-3 rounded-xl bg-white p-3">
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-pine-900 text-xs font-semibold text-amber2">
                      {row.name.split(" ").slice(1, 3).map((p) => p[0]).join("")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-pine-950">{row.name}</p>
                      <p className="text-xs text-pine-700/70">{row.dept}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${row.color}`}>{row.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl border border-pine-900/10 bg-white p-4">
              <p className="text-sm font-semibold text-pine-950">Weekly activity</p>
              <div className="mt-4 flex h-36 items-end gap-2">
                {[35, 58, 42, 76, 54, 88, 64].map((h, i) => (
                  <div key={i} className="flex-1">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-jade-600 to-jade-400"
                      style={{ height: `${h}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-pine-700/50">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <span key={i} className="w-full text-center">{d}</span>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-jade-50 p-4">
              <div className="flex items-center gap-2 text-jade-700">
                <ShieldCheck size={16} />
                <p className="text-sm font-semibold">Secure & role-based</p>
              </div>
              <p className="mt-2 text-xs leading-5 text-pine-800/75">
                Every action is protected so teams can focus on care, not complexity.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default function Home() {
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "", message: "" });

  const me = useQuery({
    queryKey: ["public-me"],
    queryFn: () => api.getOptional("/auth/me"),
    retry: false,
    staleTime: 30_000,
  });
  const doctors = useQuery({
    queryKey: ["public-doctors"],
    queryFn: () => api.get("/public/doctors", { limit: 6 }),
    staleTime: 5 * 60_000,
    retry: 0,
  });

  const user = me.data?.user || null;
  const dash = dashboardFor(user);
  const doctorList = doctors.data?.data || [];
  const bookingHref =
    user?.role === "patient"
      ? "/patient#appointment"
      : user
        ? "/dashboard"
        : "/login";

  const logout = async () => {
    await api.post("/auth/logout").catch(() => {});
    me.refetch();
  };

  const sendMessage = (e) => {
    e.preventDefault();
    toast.success("Thanks for reaching out. We will reply shortly.");
    setContact({ name: "", email: "", message: "" });
  };

  return (
    <main className="min-h-screen bg-[#f6f7f3] text-pine-950">
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(88,120,107,0.1),transparent)]" />
      <header className="sticky top-0 z-40 border-b border-pine-900/10 bg-[#f6f7f3]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-pine-900 text-amber2 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <Activity size={20} />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-pine-950">
              med<span className="text-jade-700">track</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-pine-800/75 transition-colors hover:bg-white hover:text-pine-950"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {me.isLoading ? (
              <div className="skeleton h-10 w-44" />
            ) : user ? (
              <>
                <Link href={dash} className="btn-ghost">
                  My dashboard
                </Link>
                <button onClick={logout} className="btn-primary">
                  <LogOut size={16} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-ghost">
                  Login
                </Link>
                <Link href="/login?mode=register" className="btn-primary shadow-sm">
                  Create account <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>

          <button
            className="icon-btn h-10 w-10 rounded-xl border border-pine-900/10 bg-white lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-pine-950/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[min(20rem,calc(100vw-2rem))] flex-col bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-pine-950">
                med<span className="text-jade-700">track</span>
              </span>
              <button
                className="icon-btn h-10 w-10 rounded-xl border border-pine-900/10"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="mt-8 space-y-1">
              {navLinks.map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm font-medium text-pine-800 hover:bg-mist hover:text-pine-950"
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="mt-auto space-y-2 border-t border-pine-900/10 pt-5">
              {user ? (
                <>
                  <Link
                    href={dash}
                    className="btn-primary w-full"
                    onClick={() => setOpen(false)}
                  >
                    My dashboard
                  </Link>
                  <button onClick={logout} className="btn-ghost w-full">
                    <LogOut size={16} /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="btn-ghost w-full"
                    onClick={() => setOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    href="/login?mode=register"
                    className="btn-primary w-full"
                    onClick={() => setOpen(false)}
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute right-0 top-10 h-72 w-72 rounded-full bg-jade-500/10 blur-3xl" />
        <div className="pointer-events-none absolute left-10 top-40 h-56 w-56 rounded-full bg-amber2/20 blur-3xl" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:px-8 lg:pb-16 lg:pt-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-jade-700/15 bg-white/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-jade-700 shadow-sm">
              <Sparkles size={14} className="text-amber2" />
              The modern workspace for healthcare teams
            </span>
            <h1 className="mt-6 font-display text-[2.5rem] font-semibold leading-[1.04] tracking-tight text-pine-950 sm:text-5xl lg:text-[4.1rem]">
              Where great care
              <span className="block text-jade-700">meets clear coordination.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-pine-800/75 sm:text-lg">
              MedTrack brings appointments, doctor approvals, and patient care into one calm,
              secure platform built for clinics that value clarity.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={user ? dash : "/login?mode=register"}
                className="btn-primary px-7 py-3.5 text-[15px] shadow-[0_10px_30px_-12px_rgba(88,120,107,0.5)]"
              >
                {user ? "Go to dashboard" : "Create free account"}
                <ArrowRight size={17} />
              </Link>
              <a href="#doctors" className="btn-ghost px-7 py-3.5 text-[15px]">
                Explore doctors <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-pine-800/70">
              <div className="flex -space-x-2">
                {["A", "M", "S", "R"].map((l, i) => (
                  <span
                    key={i}
                    className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f6f7f3] bg-pine-900 text-[11px] font-semibold text-amber2"
                  >
                    {l}
                  </span>
                ))}
              </div>
              <p className="font-medium">
                Trusted by care teams for <span className="text-pine-950">smooth daily operations</span>
              </p>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-3 sm:max-w-lg sm:gap-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-pine-900/10 bg-white/80 p-4 shadow-sm backdrop-blur">
                  <p className="font-display text-2xl font-semibold text-jade-700 sm:text-3xl">
                    {s.value}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-pine-800/70 sm:text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative lg:pl-2">
            <ProductPreview />
          </div>
        </div>
      </section>

      <section className="border-y border-pine-900/10 bg-white/70">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-sm font-medium text-pine-800/70">
              Built for the people behind every great clinic
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {trustPoints.map((point) => (
                <span key={point} className="inline-flex items-center gap-2 text-sm text-pine-800/80">
                  <CheckCircle2 size={15} className="text-jade-600" />
                  {point}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.24em] text-jade-700">
              <span className="h-px w-8 bg-jade-600/40" />
              ABOUT MEDTRACK
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-pine-950 sm:text-4xl lg:text-5xl">
              A calmer way to run a modern clinic.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-pine-800/75">
              MedTrack brings doctors, patients, and administrators into a single trusted system.
              Every role gets exactly the tools they need, with clear status tracking, secure
              records, and a workspace that feels effortless.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login?mode=register" className="btn-primary px-6 py-3">
                Get started <ArrowRight size={16} />
              </Link>
              <a href="#services" className="btn-ghost px-6 py-3">
                See what we offer
              </a>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-pine-900/10 bg-pine-900 p-6 text-white">
                <p className="font-display text-3xl font-semibold text-amber2">One platform.</p>
                <p className="mt-2 text-sm leading-6 text-white/75">From appointment request to doctor approval, everything stays connected.</p>
              </div>
              <div className="rounded-2xl border border-pine-900/10 bg-white p-6">
                <p className="font-display text-3xl font-semibold text-jade-700">Zero clutter.</p>
                <p className="mt-2 text-sm leading-6 text-pine-800/75">Designed around real workflows so your team can focus on people, not paperwork.</p>
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className={`rounded-2xl border border-pine-900/10 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                  i === 0 ? "bg-jade-50/60 sm:col-span-2" : "bg-white"
                }`}
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-jade-700 shadow-sm ring-1 ring-pine-900/5">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold text-pine-950">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-pine-800/72">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="services" className="scroll-mt-24 border-y border-pine-900/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.24em] text-jade-700">
                <span className="h-px w-8 bg-jade-600/40" />
                OUR SERVICES
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-pine-950 sm:text-4xl lg:text-5xl">
                Everything your hospital needs, thoughtfully connected.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-8 text-pine-800/75">
                A simple, powerful system for admins, doctors, and patients to do their best work together.
              </p>
            </div>
            <Link href={bookingHref} className="btn-ghost w-fit px-5 py-3">
              Book an appointment <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {services.map(({ icon: Icon, title, text, tone }, index) => (
              <div
                key={title}
                className={`group relative overflow-hidden rounded-2xl border border-pine-900/10 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  index === 2 ? "bg-pine-900 text-white md:col-span-2 xl:col-span-1" : "bg-[#fafbf8]"
                }`}
              >
                <div className={`grid h-12 w-12 place-items-center rounded-xl ${index === 2 ? "bg-white/10 text-amber2" : tone}`}>
                  <Icon size={22} />
                </div>
                <h3 className={`mt-5 font-display text-xl font-semibold ${index === 2 ? "text-white" : "text-pine-950"}`}>
                  {title}
                </h3>
                <p className={`mt-3 text-sm leading-7 ${index === 2 ? "text-white/72" : "text-pine-800/75"}`}>
                  {text}
                </p>
                <div className={`mt-6 inline-flex items-center gap-2 text-sm font-medium ${index === 2 ? "text-amber2" : "text-jade-700"}`}>
                  Learn more <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="doctors" className="scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.24em] text-jade-700">
                <span className="h-px w-8 bg-jade-600/40" />
                OUR DOCTORS
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-pine-950 sm:text-4xl lg:text-5xl">
                Meet the specialists behind the care.
              </h2>
              <p className="mt-4 text-base leading-8 text-pine-800/75">
                Skilled doctors ready to review your request and support your care journey.
              </p>
            </div>
            <Link href={bookingHref} className="btn-primary w-fit px-5 py-3">
              Book an appointment <ArrowRight size={16} />
            </Link>
          </div>

          {doctors.isLoading ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-52 w-full rounded-2xl" />
              ))}
            </div>
          ) : doctorList.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-pine-900/15 bg-white px-6 py-14 text-center shadow-sm">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-jade-50 text-jade-700">
                <Stethoscope size={24} />
              </div>
              <p className="mt-4 font-display text-xl font-semibold text-pine-950">
                Doctor profiles are on the way
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-pine-700/75">
                Sign in to see doctors as they join the platform and start accepting appointments.
              </p>
              <Link href="/login" className="btn-ghost mt-6">
                Sign in to explore
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {doctorList.map((d) => (
                <article
                  key={d._id}
                  className="group flex flex-col rounded-2xl border border-pine-900/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-pine-900 to-jade-800 font-display text-base font-semibold text-amber2 shadow-sm">
                        {initialsOf(d.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-semibold text-pine-950">
                          {d.name}
                        </h3>
                        <p className="truncate text-sm font-medium text-jade-700">
                          {d.specialization}
                        </p>
                      </div>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mist text-pine-700 transition-colors group-hover:bg-jade-50 group-hover:text-jade-700">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <div className="mt-5 space-y-2.5 border-t border-pine-900/10 pt-4">
                    <p className="flex items-center gap-2.5 text-sm text-pine-700">
                      <MapPin size={15} className="shrink-0 text-jade-600" />
                      <span className="truncate">{d.hospital}</span>
                    </p>
                    <p className="flex items-center gap-2.5 text-sm text-pine-700/80">
                      <Stethoscope size={15} className="shrink-0 text-jade-600" />
                      <span className="truncate">Available for appointment requests</span>
                    </p>
                  </div>
                  <Link
                    href={bookingHref}
                    className="btn-ghost mt-5 justify-center bg-mist/60 hover:bg-jade-50"
                  >
                    Request appointment
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="appointments" className="scroll-mt-24 border-y border-pine-900/10 bg-pine-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.24em] text-jade-100/80">
              <span className="h-px w-8 bg-jade-100/30" />
              HOW IT WORKS
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Book, track, and get approved with confidence.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/72">
              Request one or many doctors at once. Each request moves through its own approval flow,
              and approved doctors reveal their contact details on your dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={user ? dash : "/login?mode=register"}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber2 px-6 py-3 text-sm font-semibold text-pine-950 transition-colors hover:bg-amber2/90"
              >
                {user ? "Open my dashboard" : "Start booking"}
                <ArrowRight size={16} />
              </Link>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Ask a question
              </a>
            </div>
            <div className="mt-10 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex -space-x-2">
                {["D", "P", "A"].map((l, i) => (
                  <span key={i} className="grid h-10 w-10 place-items-center rounded-full border-2 border-pine-900 bg-jade-600 text-xs font-semibold text-white">
                    {l}
                  </span>
                ))}
              </div>
              <p className="text-sm text-white/75">Built for <span className="font-medium text-white">doctors, patients, and admins</span> together.</p>
            </div>
          </div>
          <div className="space-y-4">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="flex items-start gap-5 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber2 font-display text-sm font-semibold text-pine-950">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-white/70">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.24em] text-jade-700">
              <span className="h-px w-8 bg-jade-600/40" />
              CONTACT US
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-pine-950 sm:text-4xl lg:text-5xl">
              Let&apos;s make care simpler, together.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-8 text-pine-800/75">
              Questions about booking, doctor accounts, or hospital onboarding? Reach out and our team
              will help you get started.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Mail, label: "Email", value: "support@medtrack.health" },
                { icon: Phone, label: "Phone", value: "+880 1700 000 000" },
                { icon: MapPin, label: "Address", value: "Dhanmondi, Dhaka 1209, Bangladesh" },
                { icon: Clock3, label: "Hours", value: "Saturday - Thursday, 9:00 AM - 8:00 PM" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-2xl border border-pine-900/10 bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-jade-50 text-jade-700">
                      <Icon size={18} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-pine-950">{label}</p>
                      <p className="mt-1 text-sm leading-6 text-pine-700/80">{value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={sendMessage}
            className="rounded-[1.75rem] border border-pine-900/10 bg-white p-6 shadow-[0_20px_60px_-25px_rgba(23,35,31,0.18)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-pine-950">Send a message</h3>
                <p className="mt-1 text-sm text-pine-800/70">We usually respond within one business day.</p>
              </div>
              <span className="hidden h-11 w-11 place-items-center rounded-xl bg-jade-50 text-jade-700 sm:grid">
                <Send size={18} />
              </span>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Full name</span>
                <input
                  className="input py-3"
                  required
                  value={contact.name}
                  onChange={(e) =>
                    setContact({ ...contact, name: e.target.value })
                  }
                  placeholder="Your name"
                />
              </label>
              <label className="block">
                <span className="label">Email</span>
                <input
                  className="input py-3"
                  type="email"
                  required
                  value={contact.email}
                  onChange={(e) =>
                    setContact({ ...contact, email: e.target.value })
                  }
                  placeholder="you@example.com"
                />
              </label>
            </div>
            <label className="mt-4 block">
              <span className="label">Message</span>
              <textarea
                className="input min-h-[140px] py-3"
                rows={5}
                required
                value={contact.message}
                onChange={(e) =>
                  setContact({ ...contact, message: e.target.value })
                }
                placeholder="How can we help?"
              />
            </label>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-pine-800/60">
                By sending, you agree to be contacted back about your inquiry.
              </p>
              <button className="btn-primary px-6 py-3">
                <Send size={16} /> Send message
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-pine-900 px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-jade-100/75">READY WHEN YOU ARE</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Give your clinic a workspace patients and doctors will love.
              </h2>
              <p className="mt-3 text-base leading-7 text-white/72">
                Start managing appointments, approvals, and care coordination in one beautiful place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={user ? dash : "/login?mode=register"} className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber2 px-6 py-3 text-sm font-semibold text-pine-950 transition-colors hover:bg-amber2/90">
                {user ? "Open dashboard" : "Create free account"} <ArrowRight size={16} />
              </Link>
              <a href="#contact" className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10">
                Contact us
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-pine-900/10 bg-white/60 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-semibold text-pine-950">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-pine-900 text-amber2">
                <Activity size={18} />
              </span>
              <span>med<span className="text-jade-700">track</span></span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-pine-800/70">
              Modern hospital management for teams who believe great care deserves great tools.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-pine-800/75">
              {navLinks.map(({ href, label }) => (
                <a key={href} href={href} className="transition-colors hover:text-jade-700">
                  {label}
                </a>
              ))}
            </nav>
            <p className="flex items-center gap-2 text-sm text-pine-800/55">
              <Users size={15} /> MedTrack Hospital Management
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
