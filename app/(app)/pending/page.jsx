"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Clock, CheckCircle2, XCircle } from "lucide-react";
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

  return (
    <>
      <PageHeader
        title="Doctor account status"
        subtitle="Complete profile, then wait for admin approval"
      />
      <div className="panel max-w-2xl p-8">
        <div
          className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-mist ${s.tone}`}
        >
          <Icon size={24} />
        </div>
        <h2 className="font-display text-2xl font-semibold text-pine-950">
          {s.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-pine-800/75">{s.text}</p>
        <div className="mt-6 space-y-3 rounded-lg bg-mist px-4 py-3 text-sm text-pine-800">
          <div>
            <span className="font-medium">Approval status:</span>{" "}
            <span className="capitalize">{status}</span>
          </div>
          <div>
            <span className="font-medium">Profile:</span>{" "}
            {hasProfile ? "Completed" : "Not completed"}
          </div>
        </div>
        <div className="mt-6">
          <Link href="/doctor/profile" className="btn-primary inline-flex">
            {hasProfile ? "Update profile" : "Complete profile"}
          </Link>
        </div>
      </div>
    </>
  );
}
