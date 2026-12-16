"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Stethoscope,
  ClipboardList,
  ShieldCheck,
  CheckCircle2,
  UserRound,
  Mail,
  Building2,
  Phone,
  ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api";
import { PageHeader, ErrorState } from "@/components/ui";
import { DoctorForm } from "@/components/forms";

export default function DoctorProfilePage() {
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: () => api.get("/auth/me") });
  const profile = useQuery({
    queryKey: ["my-doctor-profile"],
    queryFn: () => api.get("/doctors/me/profile"),
  });

  const save = useMutation({
    mutationFn: (v) => api.put("/doctors/me/profile", v),
    onSuccess: () => {
      toast.success("Profile saved");
      qc.invalidateQueries({ queryKey: ["my-doctor-profile"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => toast.error(e.message),
  });

  if (profile.error)
    return (
      <div className="panel rounded-[28px] border border-pine-900/10">
        <ErrorState error={profile.error} onRetry={profile.refetch} />
      </div>
    );

  const initial = profile.data?.data || {
    name: me.data?.user?.name || "",
    email: me.data?.user?.email || "",
  };

  return (
    <div className="space-y-6">
      <section className="page-hero relative overflow-hidden rounded-[28px] border border-pine-900/10 bg-white/75 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(26,122,94,0.16),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgba(217,164,65,0.12),_transparent_28%)]" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
            <Stethoscope size={13} /> Doctor workspace
          </div>
          <PageHeader
            title="My doctor profile"
            subtitle="Complete your profile so the admin can approve your account and patients can be assigned to you."
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Identity</p>
                <span className="rounded-xl bg-jade-50 p-2 text-jade-700"><UserRound size={16} /></span>
              </div>
              <p className="mt-3 text-sm font-semibold text-pine-950">{initial.name || "Not set"}</p>
              <p className="mt-1 text-xs text-pine-700">as patients will see you</p>
            </div>
            <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Focus</p>
                <span className="rounded-xl bg-amber-50 p-2 text-amber-700"><ClipboardList size={16} /></span>
              </div>
              <p className="mt-3 text-sm font-semibold text-pine-950">{initial.specialization || "Not set"}</p>
              <p className="mt-1 text-xs text-pine-700">your primary specialization</p>
            </div>
            <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Practice</p>
                <span className="rounded-xl bg-sky-50 p-2 text-sky-700"><Building2 size={16} /></span>
              </div>
              <p className="mt-3 truncate text-sm font-semibold text-pine-950">{initial.hospital || "Not set"}</p>
              <p className="mt-1 text-xs text-pine-700">where you provide care</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-6">
          <section className="panel rounded-[28px] border border-pine-900/10 p-5 shadow-[0_16px_45px_-32px_rgba(18,53,42,0.35)]">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine-700">Onboarding guide</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-pine-950">Three simple steps</h2>
              </div>
              <span className="rounded-2xl bg-mist p-2 text-jade-700"><ClipboardList size={18} /></span>
            </div>
            <div className="space-y-4">
              {[
                [UserRound, "Add your details", "Use your full name, active phone number, and a short, clear specialization."],
                [Building2, "Set your practice", "Name your hospital so patients know where to reach you."],
                [ShieldCheck, "Await approval", "An admin reviews your profile before doctor features unlock."],
              ].map(([Icon, title, hint], i) => (
                <div key={title} className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-jade-700 shadow-sm ring-1 ring-pine-900/10">
                      <Icon size={16} />
                    </span>
                    <p className="text-sm font-semibold text-pine-950">{title}</p>
                    <span className="ml-auto text-xs font-semibold text-pine-700/70">0{i + 1}</span>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-pine-700">{hint}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel rounded-[28px] border border-pine-900/10 bg-gradient-to-br from-pine-950 to-jade-700 p-5 text-white shadow-[0_20px_50px_-30px_rgba(18,53,42,0.7)]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Why this matters</p>
              <CheckCircle2 size={18} className="text-jade-100" />
            </div>
            <p className="mt-4 font-display text-xl font-semibold">A complete profile builds trust.</p>
            <p className="mt-2 text-sm leading-6 text-white/75">
              Patients use your specialization and hospital details when choosing a doctor. Keep them accurate and up to date.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-xs text-white/70">
              <span className="inline-flex items-center gap-1.5"><Phone size={13} /> Reachability</span>
              <span className="inline-flex items-center gap-1.5"><Mail size={13} /> Verification</span>
            </div>
          </section>
        </aside>

        <section className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
          <div className="flex flex-col gap-4 border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine-700">Professional details</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-pine-950">Profile information</h2>
              <p className="mt-1 text-sm text-pine-700">Edit the fields below, then save to submit for review.</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-pine-700 shadow-sm ring-1 ring-pine-900/10">
              <ShieldCheck size={13} className="text-jade-700" /> Admin reviewed
            </span>
          </div>
          <div className="p-5 sm:p-6">
            {profile.isLoading ? (
              <div className="skeleton h-64 w-full rounded-2xl" />
            ) : (
              <div className="rounded-[24px] border border-pine-900/10 bg-white p-5 shadow-sm">
                <DoctorForm
                  doctor={initial}
                  lockEmail
                  hideCancel
                  onSubmit={(v) => save.mutateAsync(v)}
                />
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-pine-900/10 bg-mist/30 px-5 py-4 text-xs text-pine-700 sm:px-6">
            <span>Saved changes refresh your dashboard and approval status.</span>
            <ArrowRight size={14} className="shrink-0 text-jade-700" />
          </div>
        </section>
      </div>
    </div>
  );
}
