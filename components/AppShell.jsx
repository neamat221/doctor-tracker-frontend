"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  LogOut,
  Menu,
  X,
  Clock,
  Shield,
} from "lucide-react";
import { api } from "@/lib/api";

const NAV = {
  admin: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/doctors", label: "Doctors", icon: Stethoscope },
    { href: "/patients", label: "Patients", icon: Users },
    { href: "/admin/doctors", label: "Doctor Requests", icon: Shield },
  ],
  doctor: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/patients", label: "My Patients", icon: Users },
    { href: "/doctor/profile", label: "My Profile", icon: Stethoscope },
  ],
  patient: [
    { href: "/patient", label: "My Dashboard", icon: LayoutDashboard },
    { href: "/patient#appointment", label: "My Appointment", icon: Clock },
  ],
};

const defaultPath = (user) => {
  if (user?.role === "doctor" && user?.status !== "approved") return "/pending";
  if (user?.role === "patient") return "/patient";
  return "/dashboard";
};

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get("/auth/me"),
    staleTime: 5 * 60_000,
  });
  const user = data?.user;
  const nav = NAV[user?.role] || NAV.admin;

  useEffect(() => {
    if (!user) return;
    if (
      user.role === "doctor" &&
      user.status !== "approved" &&
      !["/pending", "/doctor/profile"].includes(pathname)
    )
      router.replace("/pending");
    if (user.role === "patient" && !pathname.startsWith("/patient"))
      router.replace("/patient");
    if (
      user.role === "doctor" &&
      user.status === "approved" &&
      (pathname.startsWith("/admin") ||
        pathname === "/doctors" ||
        pathname.startsWith("/doctors/"))
    )
      router.replace("/dashboard");
  }, [user, pathname, router]);

  const logout = async () => {
    await api.post("/auth/logout").catch(() => {});
    qc.clear();
    router.replace("/login");
  };

  const pending = user?.role === "doctor" && user?.status !== "approved";

  const sidebar = (
    <div className="flex h-full flex-col bg-pine-900 text-white">
      <div className="flex items-center gap-2 px-6 py-6">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-amber2 text-pine-950">
          <Stethoscope size={20} />
        </div>
        <span className="font-display text-xl font-semibold">
          Doctor Tracker
        </span>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {pending ? (
          <div className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-medium text-white">
            <Clock size={18} /> Pending approval
          </div>
        ) : (
          nav.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-white text-pine-900" : "text-white/75 hover:bg-pine-800 hover:text-white"}`}
              >
                <Icon size={18} /> {label}
              </Link>
            );
          })
        )}
      </nav>
      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-medium text-white">
          {user?.name || " "}
        </p>
        <p className="truncate text-xs text-white/60">{user?.email || " "}</p>
        <p className="mt-1 text-xs capitalize text-amber2">
          {user?.role}
          {user?.status && user.role === "doctor" ? ` · ${user.status}` : ""}
        </p>
        <button
          onClick={logout}
          className="mt-3 flex items-center gap-2 text-sm font-medium text-white hover:text-amber2"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        {sidebar}
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-pine-900/10 bg-white px-4 py-3 lg:hidden">
        <span className="font-display text-lg font-semibold">
          Doctor Tracker
        </span>
        <button
          className="icon-btn"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-pine-950/50"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64">
            {sidebar}
            <button
              className="absolute right-3 top-5 text-white"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {children}
      </main>
    </div>
  );
}
