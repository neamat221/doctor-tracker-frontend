"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, X, Clock, ShieldCheck, UserRound, Mail, BadgeCheck, XCircle, Inbox, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { PageHeader, ErrorState, EmptyState } from "@/components/ui";

const badge = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
};

export default function AdminDoctorsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-doctors"],
    queryFn: () => api.get("/auth/admin/doctors"),
  });
  const mut = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/auth/admin/doctors/${id}`, { status }),
    onSuccess: (_data, vars) => {
      toast.success(`Doctor ${vars.status} successfully.`);
      qc.invalidateQueries({ queryKey: ["admin-doctors"] });
      qc.invalidateQueries({ queryKey: ["doctors"] });
      qc.invalidateQueries({ queryKey: ["doctor-meta"] });
      qc.invalidateQueries({ queryKey: ["doctor-list"] });
    },
    onError: (err) => toast.error(err?.message || "Could not update doctor request."),
  });

  const rows = data?.data || [];
  const pending = rows.filter((d) => d.status === "pending");
  const approved = rows.filter((d) => d.status === "approved");
  const rejected = rows.filter((d) => d.status === "rejected");
  const groups = [
    { key: "pending", title: "Awaiting review", hint: "New doctor registrations that need a decision.", items: pending, icon: Clock, accent: "text-amber-700 bg-amber-50 ring-amber-100" },
    { key: "approved", title: "Approved", hint: "Doctors cleared for platform access.", items: approved, icon: BadgeCheck, accent: "text-emerald-700 bg-emerald-50 ring-emerald-100" },
    { key: "rejected", title: "Rejected", hint: "Requests that were declined.", items: rejected, icon: XCircle, accent: "text-red-700 bg-red-50 ring-red-100" },
  ];

  return (
    <div className="space-y-6">
      <section className="page-hero relative overflow-hidden rounded-[28px] border border-pine-900/10 bg-white/75 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(26,122,94,0.14),_transparent_34%),radial-gradient(circle_at_left,_rgba(217,164,65,0.12),_transparent_28%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
              <ShieldCheck size={13} /> Admin review
            </div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-pine-950 sm:text-5xl">Doctor approval queue.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-pine-700 sm:text-base">
              Review incoming doctor registrations, confirm trusted access, and keep the platform’s provider roster clean.
            </p>
          </div>
          <div className="rounded-2xl border border-pine-900/10 bg-white/80 px-4 py-3 text-sm shadow-sm backdrop-blur">
            <p className="text-pine-600">Total requests</p>
            <p className="mt-1 text-2xl font-semibold text-pine-950">{rows.length}</p>
          </div>
        </div>
        <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Pending", value: pending.length, icon: Clock, tone: "bg-amber-50 text-amber-700", note: "need a decision" },
            { label: "Approved", value: approved.length, icon: Check, tone: "bg-emerald-50 text-emerald-700", note: "active approvals" },
            { label: "Rejected", value: rejected.length, icon: X, tone: "bg-red-50 text-red-700", note: "declined requests" },
          ].map((item) => (
            <div key={item.label} className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">{item.label}</p>
                <span className={`rounded-xl p-2 ${item.tone}`}><item.icon size={16} /></span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-pine-950">{item.value}</p>
              <p className="mt-1 text-xs text-pine-600">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {error ? (
        <div className="panel rounded-[28px]">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <div className="space-y-6">
          {isLoading ? (
            <div className="panel rounded-[28px] border border-pine-900/10 p-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border border-pine-900/10 bg-white p-5">
                    <div className="flex items-center gap-3">
                      <div className="skeleton h-11 w-11 rounded-2xl" />
                      <div className="flex-1">
                        <div className="skeleton h-4 w-32" />
                        <div className="mt-2 skeleton h-3 w-40" />
                      </div>
                    </div>
                    <div className="mt-5 skeleton h-8 w-24 rounded-full" />
                    <div className="mt-5 flex gap-2">
                      <div className="skeleton h-9 w-24 rounded-xl" />
                      <div className="skeleton h-9 w-24 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : rows.length === 0 ? (
            <div className="panel rounded-[28px]">
              <EmptyState title="No doctor requests" hint="New doctor registrations will appear here for review." />
            </div>
          ) : (
            groups.map((group) => (
              <section key={group.key} className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
                <div className="flex flex-col gap-4 border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 rounded-2xl p-2.5 ring-1 ${group.accent}`}><group.icon size={18} /></span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-2xl font-semibold text-pine-950">{group.title}</h2>
                        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-pine-700 ring-1 ring-pine-900/10">{group.items.length}</span>
                      </div>
                      <p className="mt-1 text-sm text-pine-700">{group.hint}</p>
                    </div>
                  </div>
                  {group.key === "pending" && group.items.length > 0 && (
                    <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 ring-1 ring-amber-100">
                      <Inbox size={14} /> Needs attention
                    </div>
                  )}
                </div>
                {group.items.length === 0 ? (
                  <div className="px-6 py-10 text-center text-sm text-pine-600">
                    No {group.key} requests right now.
                  </div>
                ) : (
                  <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
                    {group.items.map((d) => {
                      const id = d.id || d._id;
                      const initials = d.name?.split(" ").slice(0, 2).map((n) => n[0]).join("") || "DR";
                      return (
                        <article key={id} className="group rounded-[24px] border border-pine-900/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-28px_rgba(18,53,42,0.45)]">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="avatar flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-jade-50 to-mist text-sm font-semibold text-jade-800 ring-1 ring-jade-100">
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-pine-950">{d.name}</p>
                                <p className="mt-1 flex items-center gap-1.5 break-all text-xs text-pine-600"><Mail size={12} className="shrink-0" />{d.email}</p>
                              </div>
                            </div>
                            <span className={`status-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${badge[d.status] || badge.pending}`}>
                              {d.status === "approved" ? <Check size={12} /> : d.status === "rejected" ? <X size={12} /> : <Clock size={12} />}
                              {d.status}
                            </span>
                          </div>

                          <div className="mt-5 rounded-2xl bg-mist/50 p-4 ring-1 ring-pine-900/5">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">
                              <UserRound size={13} className="text-jade-700" /> Registration
                            </div>
                            <p className="mt-2 text-sm text-pine-700">
                              {d.status === "pending" ? "This doctor is waiting for admin approval before accessing the platform." : d.status === "approved" ? "This doctor has been approved and can access doctor workflows." : "This registration was rejected and remains blocked from approval-only access."}
                            </p>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-pine-900/10 pt-4">
                            <button
                              className="btn-primary !rounded-xl !px-4 !py-2 text-sm"
                              disabled={mut.isPending && mut.variables?.id === id && mut.variables?.status === "approved" || d.status === "approved"}
                              onClick={() => mut.mutate({ id, status: "approved" })}
                            >
                              <Check size={15} /> Approve
                            </button>
                            <button
                              className="btn-ghost !rounded-xl !px-4 !py-2 text-sm hover:!bg-red-50 hover:!text-red-700"
                              disabled={mut.isPending && mut.variables?.id === id && mut.variables?.status === "rejected" || d.status === "rejected"}
                              onClick={() => mut.mutate({ id, status: "rejected" })}
                            >
                              <X size={15} /> Reject
                            </button>
                            <span className="ml-auto hidden items-center gap-1 text-xs text-pine-500 sm:inline-flex">
                              Review action <ArrowRight size={12} />
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
}
