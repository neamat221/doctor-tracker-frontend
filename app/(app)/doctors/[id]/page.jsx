"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import {
  ArrowLeft,
  Plus,
  Search,
  Trash2,
  Phone,
  Mail,
  Building2,
  CalendarDays,
  Users,
  Stethoscope,
  Activity,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useDebounce, useFilters, fmtDate } from "@/lib/hooks";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";
import { PatientForm } from "@/components/forms";
import {
  PageHeader,
  SkeletonRows,
  EmptyState,
  ErrorState,
  Badge,
} from "@/components/ui";

export default function DoctorDetail() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [f, set] = useFilters({
    page: 1,
    limit: 8,
    search: "",
    from: "",
    to: "",
    sort: "newest",
  });
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const search = useDebounce(f.search);
  const params = { ...f, search };

  const doctor = useQuery({
    queryKey: ["doctor", id],
    queryFn: () => api.get(`/doctors/${id}`),
  });
  const list = useQuery({
    queryKey: ["doctor-patients", id, params],
    queryFn: () => api.get(`/doctors/${id}/patients`, params),
    placeholderData: keepPreviousData,
  });
  const refresh = () =>
    ["doctor-patients", "doctor", "doctors", "patients", "dashboard"].forEach(
      (k) => qc.invalidateQueries({ queryKey: [k] }),
    );

  const add = useMutation({
    mutationFn: (v) => api.post(`/doctors/${id}/patients`, v),
    onSuccess: () => {
      toast.success("Patient added");
      setAdding(false);
      refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (pid) => api.del(`/doctors/${id}/patients/${pid}`),
    onSuccess: () => {
      toast.success("Patient removed");
      setDeleting(null);
      refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  if (doctor.error)
    return (
      <div className="panel rounded-[28px]">
        <ErrorState error={doctor.error} onRetry={doctor.refetch} />
      </div>
    );
  const d = doctor.data?.data;
  const rows = list.data?.data || [];
  const initials = d?.name?.split(" ").slice(0, 2).map((n) => n[0]).join("") || "DR";

  return (
    <div className="space-y-6">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-2 rounded-full border border-pine-900/10 bg-white/70 px-3 py-2 text-sm font-medium text-pine-800 shadow-sm transition hover:border-jade-200 hover:text-jade-700"
      >
        <ArrowLeft size={16} /> Back to directory
      </Link>

      <section className="page-hero relative overflow-hidden rounded-[30px] border border-pine-900/10 bg-white/75 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(26,122,94,0.16),_transparent_32%),radial-gradient(circle_at_85%_20%,_rgba(217,164,65,0.14),_transparent_28%)]" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="avatar flex h-20 w-20 shrink-0 items-center justify-center rounded-[24px] bg-gradient-to-br from-jade-600 to-pine-900 text-2xl font-semibold text-white shadow-lg shadow-jade-900/20 ring-4 ring-white/80">
              {doctor.isLoading ? <span className="skeleton h-8 w-10 bg-white/20" /> : initials}
            </div>
            <div className="max-w-2xl">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
                  <Stethoscope size={13} /> Doctor profile
                </span>
                {d?.specialization && <Badge>{d.specialization}</Badge>}
              </div>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-pine-950 sm:text-5xl">
                {d?.name || <span className="inline-block skeleton h-10 w-56 align-middle" />}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-pine-700 sm:text-base">
                {d ? `Managing care at ${d.hospital} with a focused roster and patient history in one place.` : "Loading doctor profile details."}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-sm text-pine-700">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-pine-900/10"><Building2 size={15} className="text-jade-700" />{d?.hospital || "Hospital pending"}</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 ring-1 ring-pine-900/10"><Users size={15} className="text-jade-700" />{d ? `${d.patientCount} patient${d.patientCount === 1 ? "" : "s"}` : "Patients loading"}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary !rounded-xl !px-5 !py-3 shadow-lg shadow-jade-900/10" onClick={() => setAdding(true)} disabled={!d}>
              <Plus size={16} /> Add patient
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-6">
          <div className="panel rounded-[28px] border border-pine-900/10 p-5 shadow-[0_16px_45px_-32px_rgba(18,53,42,0.35)]">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine-600">Practice dossier</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-pine-950">At a glance</h2>
              </div>
              <span className="rounded-2xl bg-mist p-2 text-jade-700"><Activity size={18} /></span>
            </div>
            <div className="space-y-4">
              {[
                ["Specialization", d ? <Badge>{d.specialization}</Badge> : <div className="skeleton h-6 w-28" />, Stethoscope],
                ["Hospital", d?.hospital || <div className="skeleton h-4 w-36" />, Building2],
                ["Phone", d?.phone || <div className="skeleton h-4 w-32" />, Phone],
                ["Email", d?.email || <div className="skeleton h-4 w-40" />, Mail],
              ].map(([label, val, Icon]) => (
                <div key={label} className="rounded-2xl border border-pine-900/8 bg-mist/40 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">
                    <Icon size={14} className="text-jade-700" />
                    {label}
                  </div>
                  <div className="mt-2 break-words text-sm font-medium text-pine-950">{val}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-[28px] border border-pine-900/10 bg-gradient-to-br from-pine-950 to-jade-900 p-5 text-white shadow-[0_20px_50px_-30px_rgba(18,53,42,0.7)]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Roster snapshot</p>
            <div className="mt-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-semibold">{d?.patientCount ?? "—"}</p>
                <p className="mt-1 text-sm text-white/75">active patient records</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
                <Users size={22} />
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-white/10 p-4 text-sm text-white/80 ring-1 ring-white/10">
              <div className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-jade-100" />
                <p>Use this dossier to review assignments, add new patients, and keep this doctor’s panel organized.</p>
              </div>
            </div>
          </div>
        </aside>

        <section className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
          <div className="border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine-600">Patient roster</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-pine-950">Assigned patients</h2>
                <p className="mt-1 text-sm text-pine-700">Search and filter the patients currently under this doctor’s care.</p>
              </div>
              <div className="rounded-2xl border border-pine-900/10 bg-white px-4 py-3 text-sm shadow-sm">
                <span className="text-pine-600">Showing </span>
                <span className="font-semibold text-pine-950">{rows.length}</span>
                <span className="text-pine-600"> on this page</span>
              </div>
            </div>
            <div className="filter-panel mt-5 grid gap-3 rounded-2xl border border-pine-900/10 bg-white/80 p-3 md:grid-cols-12">
              <div className="search-shell relative md:col-span-6">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-pine-700" />
                <input
                  className="input !h-11 !rounded-xl !pl-9"
                  placeholder="Search by name or condition"
                  value={f.search}
                  onChange={(e) => set("search", e.target.value)}
                  aria-label="Search patients"
                />
              </div>
              <label className="relative md:col-span-3">
                <CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pine-600" />
                <input type="date" className="input !h-11 !rounded-xl !pl-9" value={f.from} onChange={(e) => set("from", e.target.value)} aria-label="Admitted from" />
              </label>
              <label className="relative md:col-span-3">
                <CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pine-600" />
                <input type="date" className="input !h-11 !rounded-xl !pl-9" value={f.to} onChange={(e) => set("to", e.target.value)} aria-label="Admitted to" />
              </label>
            </div>
          </div>
          {list.error ? (
            <ErrorState error={list.error} onRetry={list.refetch} />
          ) : (
            <div className={list.isPlaceholderData ? "opacity-60" : ""}>
              <div className="space-y-3 p-4 md:hidden">
                {list.isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-pine-900/10 bg-white p-4">
                      <div className="skeleton h-5 w-36" />
                      <div className="mt-3 skeleton h-4 w-24" />
                      <div className="mt-3 skeleton h-4 w-28" />
                    </div>
                  ))
                ) : rows.length === 0 ? (
                  <EmptyState title="No patients found" hint="Add a patient to this doctor, or adjust the search and dates." />
                ) : (
                  rows.map((p) => (
                    <article key={p._id} className="rounded-2xl border border-pine-900/10 bg-white p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-pine-950">{p.name}</p>
                          <p className="mt-1 text-sm capitalize text-pine-600">{p.age} / {p.gender}</p>
                        </div>
                        <button className="icon-btn hover:!bg-red-50 hover:!text-red-600" onClick={() => setDeleting(p)} aria-label={`Remove ${p.name}`}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Badge>{p.condition}</Badge>
                        <span className="inline-flex items-center rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-pine-700">Admitted {fmtDate(p.admittedAt)}</span>
                      </div>
                    </article>
                  ))
                )}
              </div>

              <div className="data-table hidden overflow-x-auto md:block">
                <table className="w-full min-w-[680px]">
                  <thead className="bg-mist/70">
                    <tr>
                      <th className="th">Patient</th>
                      <th className="th">Age / gender</th>
                      <th className="th">Condition</th>
                      <th className="th">Admitted</th>
                      <th className="th text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pine-900/10 bg-white">
                    {list.isLoading ? (
                      <SkeletonRows cols={5} />
                    ) : (
                      rows.map((p) => (
                        <tr key={p._id} className="transition-colors hover:bg-jade-50/30">
                          <td className="td">
                            <div className="flex items-center gap-3">
                              <div className="avatar flex h-9 w-9 items-center justify-center rounded-xl bg-mist text-xs font-semibold text-pine-700 ring-1 ring-pine-900/10">
                                {p.name?.split(" ").slice(0,2).map((n)=>n[0]).join("")}
                              </div>
                              <div>
                                <p className="font-semibold text-pine-950">{p.name}</p>
                                <p className="text-xs text-pine-600">Under {d?.name || "this doctor"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="td capitalize text-pine-800">{p.age} / {p.gender}</td>
                          <td className="td">
                            <Badge>{p.condition}</Badge>
                          </td>
                          <td className="td whitespace-nowrap text-pine-700">{fmtDate(p.admittedAt)}</td>
                          <td className="td">
                            <div className="flex justify-end">
                              <button className="icon-btn hover:!bg-red-50 hover:!text-red-600" onClick={() => setDeleting(p)} aria-label={`Remove ${p.name}`}>
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {!list.isLoading && rows.length === 0 && (
                  <EmptyState title="No patients found" hint="Add a patient to this doctor, or adjust the search and dates." />
                )}
              </div>
            </div>
          )}
          <Pagination meta={list.data?.meta} onChange={(p) => set("page", p)} />
        </section>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title={`Add patient for ${d?.name || ""}`}>
        <PatientForm onCancel={() => setAdding(false)} onSubmit={(v) => add.mutateAsync(v)} />
      </Modal>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={remove.isPending}
        title="Remove patient?"
        confirmLabel="Remove"
        message={`${deleting?.name} will be permanently deleted.`}
        onConfirm={() => remove.mutate(deleting._id)}
      />
    </div>
  );
}
