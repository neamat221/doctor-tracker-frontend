"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity,
  ArrowRight,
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
  Star,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { api } from "@/lib/api";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#doctors", label: "Doctors" },
  { href: "#appointments", label: "Appointments" },
  { href: "#contact", label: "Contact" },
];

const services = [
  {
    icon: Stethoscope,
    title: "Expert doctors",
    text: "Browse trusted specialists and request appointments with the right doctor for your needs.",
  },
  {
    icon: CalendarCheck,
    title: "Easy appointments",
    text: "Send requests to multiple doctors and track every approval status in one place.",
  },
  {
    icon: HeartPulse,
    title: "Patient care",
    text: "Doctors manage patient records, conditions, and care details with complete clarity.",
  },
  {
    icon: ShieldCheck,
    title: "Secure access",
    text: "Role-based dashboards keep admin, doctor, and patient workspaces private and safe.",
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
  { value: "24/7", label: "Care support" },
  { value: "100+", label: "Doctors" },
  { value: "1k+", label: "Patients" },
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
    <main className="min-h-screen bg-mist text-pine-950">
      <header className="sticky top-0 z-40 border-b border-pine-900/10 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-pine-900 text-amber2">
              <Activity size={20} />
            </span>
            <span className="font-display text-xl font-semibold">
              med<span className="text-jade-700">track</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {navLinks.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="text-sm font-medium text-pine-800/80 transition-colors hover:text-jade-700"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {me.isLoading ? (
              <div className="skeleton h-9 w-40" />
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
                <Link href="/login?mode=register" className="btn-primary">
                  Create account
                </Link>
              </>
            )}
          </div>

          <button
            className="icon-btn lg:hidden"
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
            className="absolute inset-0 bg-pine-950/60"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 w-72 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-semibold">
                med<span className="text-jade-700">track</span>
              </span>
              <button
                className="icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="mt-6 space-y-1">
              {navLinks.map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-pine-800 hover:bg-mist"
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="mt-6 space-y-2 border-t border-pine-900/10 pt-4">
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
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-jade-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-amber2/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 sm:px-8 lg:grid-cols-2 lg:items-center lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-jade-600/20 bg-white px-3 py-1 text-xs font-semibold text-jade-700">
              <Star size={13} /> Trusted by modern care teams
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] text-pine-950 sm:text-5xl lg:text-6xl">
              Modern hospital care,{" "}
              <span className="text-jade-700">managed simply.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-pine-800/75">
              MedTrack helps hospitals and clinics manage doctors, patients, and
              appointments from one secure, beautiful workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={user ? dash : "/login?mode=register"}
                className="btn-primary px-6 py-3"
              >
                {user ? "Go to dashboard" : "Create free account"}
                <ArrowRight size={17} />
              </Link>
              <a href="#doctors" className="btn-ghost px-6 py-3">
                Explore doctors
              </a>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {stats.map((s) => (
                <div key={s.label} className="panel p-4">
                  <p className="font-display text-2xl font-semibold text-jade-700">
                    {s.value}
                  </p>
                  <p className="mt-1 text-sm text-pine-800/70">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="panel overflow-hidden bg-white p-3 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=80"
                alt="Doctors and medical team in a hospital"
                className="h-[360px] w-full rounded-xl object-cover sm:h-[440px]"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 border-y border-pine-900/10 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-jade-700">
              ABOUT MEDTRACK
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-pine-950 sm:text-4xl">
              A calmer way to run your clinic
            </h2>
            <p className="mt-5 text-base leading-8 text-pine-800/75">
              MedTrack brings doctors, patients, and administrators into a single
              trusted system. Every role gets exactly the tools they need, with
              clear status tracking, secure records, and zero clutter.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/login?mode=register" className="btn-primary">
                Get started <ArrowRight size={16} />
              </Link>
              <a href="#services" className="btn-ghost">
                See what we offer
              </a>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl border border-pine-900/10 bg-mist/40 p-5">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-jade-50 text-jade-700">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-pine-800/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-jade-700">
              OUR SERVICES
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-pine-950 sm:text-4xl">
              Everything your hospital needs
            </h2>
            <p className="mt-3 text-pine-800/75">
              A simple system for admins, doctors, and patients.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {services.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="panel group p-6 transition-all hover:-translate-y-1 hover:border-jade-500/30 hover:shadow-md"
              >
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-jade-50 text-jade-700 transition-colors group-hover:bg-jade-600 group-hover:text-white">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-pine-800/75">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="doctors" className="scroll-mt-24 border-y border-pine-900/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.22em] text-jade-700">
                OUR DOCTORS
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-pine-950 sm:text-4xl">
                Meet our specialists
              </h2>
              <p className="mt-3 text-pine-800/75">
                Skilled doctors ready to review your request and support your
                care.
              </p>
            </div>
            <Link href={bookingHref} className="btn-ghost w-fit">
              Book an appointment <ArrowRight size={16} />
            </Link>
          </div>

          {doctors.isLoading ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-40 w-full" />
              ))}
            </div>
          ) : doctorList.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-pine-900/15 bg-mist/40 px-6 py-12 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white text-pine-700">
                <Stethoscope size={22} />
              </div>
              <p className="mt-3 font-medium text-pine-950">
                Doctor profiles are on the way
              </p>
              <p className="mt-1 text-sm text-pine-700">
                Sign in to see doctors as they join the platform.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {doctorList.map((d) => (
                <article
                  key={d._id}
                  className="flex flex-col gap-4 rounded-xl border border-pine-900/10 bg-white p-5 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-pine-900 font-display text-base font-semibold text-amber2">
                      {initialsOf(d.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-semibold text-pine-950">
                        {d.name}
                      </h3>
                      <p className="truncate text-sm text-jade-700">
                        {d.specialization}
                      </p>
                    </div>
                  </div>
                  <p className="flex items-center gap-2 text-sm text-pine-700">
                    <MapPin size={15} className="shrink-0" />
                    <span className="truncate">{d.hospital}</span>
                  </p>
                  <Link
                    href={bookingHref}
                    className="btn-ghost mt-auto justify-center"
                  >
                    Request appointment
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="appointments" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-jade-700">
              APPOINTMENTS
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-pine-950 sm:text-4xl">
              Book, track, and get approved
            </h2>
            <p className="mt-5 text-base leading-8 text-pine-800/75">
              Request one or many doctors at once. Each request moves through its
              own approval flow, and approved doctors reveal their contact
              details on your dashboard.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={user ? dash : "/login?mode=register"}
                className="btn-primary"
              >
                {user ? "Open my dashboard" : "Start booking"}
                <ArrowRight size={16} />
              </Link>
              <a href="#contact" className="btn-ghost">
                Ask a question
              </a>
            </div>
          </div>
          <div className="space-y-3">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="flex items-start gap-4 rounded-xl border border-pine-900/10 bg-white p-5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-jade-600 font-display text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-pine-800/70">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 border-t border-pine-900/10 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-jade-700">
              CONTACT US
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-pine-950 sm:text-4xl">
              We would love to hear from you
            </h2>
            <p className="mt-4 max-w-lg text-base leading-8 text-pine-800/75">
              Questions about booking, doctor accounts, or hospital onboarding?
              Reach out and our team will help you get started.
            </p>
            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-jade-50 text-jade-700">
                  <Mail size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-pine-950">Email</p>
                  <p className="text-sm text-pine-700">
                    support@medtrack.health
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-jade-50 text-jade-700">
                  <Phone size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-pine-950">Phone</p>
                  <p className="text-sm text-pine-700">+880 1700 000 000</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-jade-50 text-jade-700">
                  <MapPin size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-pine-950">Address</p>
                  <p className="text-sm text-pine-700">
                    Dhanmondi, Dhaka 1209, Bangladesh
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-jade-50 text-jade-700">
                  <Clock3 size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-pine-950">Hours</p>
                  <p className="text-sm text-pine-700">
                    Saturday - Thursday, 9:00 AM - 8:00 PM
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={sendMessage}
            className="rounded-2xl border border-pine-900/10 bg-mist/40 p-5 sm:p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Full name</span>
                <input
                  className="input"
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
                  className="input"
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
                className="input"
                rows={5}
                required
                value={contact.message}
                onChange={(e) =>
                  setContact({ ...contact, message: e.target.value })
                }
                placeholder="How can we help?"
              />
            </label>
            <button className="btn-primary mt-4 w-full sm:w-auto">
              <Send size={16} /> Send message
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-pine-900/10 px-4 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-pine-900 text-amber2">
              <Activity size={16} />
            </span>
            med<span className="-ml-1 text-jade-700">track</span>
          </Link>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-pine-800/70">
            {navLinks.map(({ href, label }) => (
              <a key={href} href={href} className="hover:text-jade-700">
                {label}
              </a>
            ))}
          </nav>
          <p className="flex items-center gap-2 text-sm text-pine-800/60">
            <Users size={15} /> MedTrack Hospital Management
          </p>
        </div>
      </footer>
    </main>
  );
}
