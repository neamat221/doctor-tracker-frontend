"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  XCircle,
  Shield,
  Inbox,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api";
import { PageHeader } from "@/components/ui";

export default function PendingPage() {
  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get("/auth/me"),
  });
  const profile = useQuery({
    queryKey: ["my-doctor-profile"],
    queryFn: () => api.get("/doctors/me/profile"),
    enabled: data?.user?.role === "doctor",
  });
  const status = data?.user?.status || "pending";
  const hasProfile = !!profile.data?.data;

  const map = {
    pending: {
      icon: Clock,
      tone: "text-amber2",
      title: "Your account is pending approval",
      text: "Complete your doctor profile, then an admin will review and approve your account before you can access doctor features.",
    },
    approved: {
      icon: CheckCircle2,
      tone: "text-jade-600",
      title: "Your account is approved",
      text: "Your doctor account is approved. Refresh or sign in again to access the doctor dashboard.",
    },
    rejected: {
      icon: XCircle,
      tone: "text-red-600",
      title: "Your account was not approved",
      text: "Please contact the administrator for more information.",
    },
  };
  const s = map[status] || map.pending;
  const Icon = s.icon;

  const accent =
    status === "approved"
      ? "from-jade-700 to-pine-950"
      : status === "rejected"
        ? "from-red-700 to-pine-950"
        : "from-pine-950 to-jade-700";

  return (
    <div className="space-y-6">
      <section className="page-hero relative overflow-hidden rounded-[28px] border border-pine-900/10 bg-white/75 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(26,122,94,0.16),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgba(217,164,65,0.12),_transparent_28%)]" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
            <Shield size={13} /> Doctor account status
          </div>
          <PageHeader
            title="Doctor account status"
            subtitle="Complete profile, then wait for admin approval"
          />
        </div>
      </section>

      <div className="mx-auto max-w-3xl">
        <section className="panel overflow-hidden rounded-[30px] border border-pine-900/10 shadow-[0_20px_60px_-32px_rgba(18,53,42,0.4)]">
          <div className={`relative overflow-hidden bg-gradient-to-br p-6 text-white sm:p-8 ${accent}`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.18),_transparent_32%)]" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur">
                  <Icon size={26} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Waiting room</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
                    {s.title}
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/80">{s.text}</p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium capitalize text-white ring-1 ring-white/20 backdrop-blur">
                <span className={`h-1.5 w-1.5 rounded-full bg-white`} />
                {status}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Approval status</p>
                  <span className={`rounded-xl bg-white p-2 shadow-sm ring-1 ring-pine-900/10 ${s.tone}`}>
                    <Shield size={15} />
                  </span>
                </div>
                <p className="mt-3 text-lg font-semibold capitalize text-pine-950">{status}</p>
                <p className="mt-1 text-xs text-pine-700">reviewed by an administrator</p>
              </div>
              <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Profile</p>
                  <span className="rounded-xl bg-white p-2 text-jade-700 shadow-sm ring-1 ring-pine-900/10">
                    <ClipboardList size={15} />
                  </span>
                </div>
                <p className="mt-3 text-lg font-semibold text-pine-950">{hasProfile ? "Completed" : "Not completed"}</p>
                <p className="mt-1 text-xs text-pine-700">required before approval</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-pine-900/10 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-jade-50 p-2.5 text-jade-700">
                  <Inbox size={17} />
                </span>
                <div>
                  <p className="font-semibold text-pine-950">What happens next</p>
                  <p className="mt-1 text-sm leading-6 text-pine-700">
                    {hasProfile
                      ? "Your profile is on file. We are waiting for an administrator decision; check back after approval."
                      : "Add your professional details first, then an administrator can review and approve your account."}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-pine-900/10 pt-6">
              <p className="text-xs text-pine-700">
                Need to make a change? Your profile stays editable until approval.
              </p>
              <Link href="/doctor/profile" className="btn-primary !rounded-xl !px-5 !py-3 inline-flex shadow-lg shadow-pine-900/10">
                {hasProfile ? "Update profile" : "Complete profile"}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
