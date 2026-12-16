"use client";
import { useState } from "react";
import Link from "next/link";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, Eye, Stethoscope, Building2, Users, Sparkles, SlidersHorizontal, CalendarDays, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useDebounce, useFilters, fmtDate } from "@/lib/hooks";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";
import { DoctorForm } from "@/components/forms";
import {
  PageHeader,
  SkeletonRows,
  EmptyState,
  ErrorState,
  Badge,
} from "@/components/ui";

const INITIAL = {
  page: 1,
  limit: 10,
  search: "",
  specialization: "",
  hospital: "",
  from: "",
  to: "",
  sort: "newest",
};

export default function DoctorsPage() {
  const qc = useQueryClient();
  const [f, set, reset] = useFilters(INITIAL);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const search = useDebounce(f.search);
  const params = { ...f, search };

  const list = useQuery({
    queryKey: ["doctors", params],
    queryFn: () => api.get("/doctors", params),
    placeholderData: keepPreviousData,
  });
  const meta = useQuery({
    queryKey: ["doctor-meta"],
    queryFn: () => api.get("/doctors/meta"),
    staleTime: 5 * 60_000,
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["doctors"] });
    qc.invalidateQueries({ queryKey: ["doctor-meta"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const save = useMutation({
    mutationFn: (v) =>
      editing?._id
        ? api.put(`/doctors/${editing._id}`, v)
        : api.post("/doctors", v),
    onSuccess: () => {
      toast.success(editing?._id ? "Doctor updated" : "Doctor added");
      setEditing(null);
      refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (id) => api.del(`/doctors/${id}`),
    onSuccess: (r) => {
      toast.success(
        `Doctor deleted${r.patientsRemoved ? ` along with ${r.patientsRemoved} patients` : ""}`,
      );
      setDeleting(null);
      refresh();
      qc.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const rows = list.data?.data || [];
  const filtered = f.search || f.specialization || f.hospital || f.from || f.to;
  const totalDoctors = list.data?.meta?.total ?? 0;
  const specializations = meta.data?.specializations?.length ?? 0;
  const hospitals = meta.data?.hospitals?.length ?? 0;

  return (
    <div className="space-y-6">
      <section className="page-hero relative overflow-hidden rounded-[28px] border border-pine-900/10 bg-white/70 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(26,122,94,0.16),_transparent_35%),radial-gradient(circle_at_left,_rgba(18,53,42,0.08),_transparent_30%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
              <Sparkles size={13} /> Medical Directory
            </div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-pine-950 sm:text-5xl">
              Doctors, curated with clarity.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-pine-700 sm:text-base">
              Browse specialists, review coverage across hospitals, and manage physician profiles from one polished workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary !rounded-xl !px-5 !py-3 shadow-lg shadow-jade-900/10" onClick={() => setEditing({})}>
              <Plus size={16} /> Add doctor
            </button>
          </div>
        </div>
        <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Doctors in view", value: totalDoctors, icon: Stethoscope, note: "matching current filters" },
            { label: "Specializations", value: specializations, icon: Users, note: "across the directory" },
            { label: "Hospitals", value: hospitals, icon: Building2, note: "represented in network" },
          ].map((item) => (
            <div key={item.label} className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">{item.label}</p>
                <span className="rounded-xl bg-jade-50 p-2 text-jade-700"><item.icon size={16} /></span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-pine-950">{item.value}</p>
              <p className="mt-1 text-xs text-pine-600">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
        <div className="border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-pine-950"><SlidersHorizontal size={16} className="text-jade-700" /> Refine directory</p>
              <p className="mt-1 text-xs text-pine-600">Search by identity, focus, hospital, or onboarding date.</p>
            </div>
            {filtered && (
              <button className="text-sm font-medium text-jade-700 hover:underline" onClick={reset}>
                Clear filters
              </button>
            )}
          </div>
          <div className="filter-panel grid gap-3 rounded-2xl border border-pine-900/10 bg-white/80 p-3 sm:grid-cols-2 xl:grid-cols-12">
            <div className="search-shell relative xl:col-span-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-pine-700" />
              <input
                className="input !h-11 !rounded-xl !pl-9"
                placeholder="Search name, specialization, hospital, email"
                value={f.search}
                onChange={(e) => set("search", e.target.value)}
                aria-label="Search doctors"
              />
            </div>
            <select className="input !h-11 !rounded-xl xl:col-span-2" value={f.specialization} onChange={(e) => set("specialization", e.target.value)} aria-label="Specialization">
              <option value="">All specializations</option>
              {meta.data?.specializations.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select className="input !h-11 !rounded-xl xl:col-span-2" value={f.hospital} onChange={(e) => set("hospital", e.target.value)} aria-label="Hospital">
              <option value="">All hospitals</option>
              {meta.data?.hospitals.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <label className="relative xl:col-span-2">
              <CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pine-600" />
              <input type="date" className="input !h-11 !rounded-xl !pl-9" value={f.from} onChange={(e) => set("from", e.target.value)} aria-label="Added from" title="Added from" />
            </label>
            <label className="relative xl:col-span-2">
              <CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pine-600" />
              <input type="date" className="input !h-11 !rounded-xl !pl-9" value={f.to} onChange={(e) => set("to", e.target.value)} aria-label="Added to" title="Added to" />
            </label>
            <div className="flex flex-wrap items-center gap-3 border-t border-pine-900/10 pt-3 xl:col-span-12">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Sort</span>
              <select className="input !h-10 !w-auto !rounded-xl" value={f.sort} onChange={(e) => set("sort", e.target.value)} aria-label="Sort">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name">Name A-Z</option>
              </select>
              <div className="ml-auto text-xs text-pine-600">{rows.length} shown on this page</div>
            </div>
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
                    <div className="skeleton h-5 w-40" />
                    <div className="mt-3 skeleton h-4 w-28" />
                    <div className="mt-4 flex gap-2"><div className="skeleton h-8 w-20" /><div className="skeleton h-8 w-20" /></div>
                  </div>
                ))
              ) : rows.length === 0 ? (
                <EmptyState
                  title={filtered ? "No doctors match these filters" : "No doctors yet"}
                  hint={filtered ? "Try a different search or clear the filters." : "Add your first doctor to get started."}
                  action={!filtered && (
                    <button className="btn-primary" onClick={() => setEditing({})}>
                      <Plus size={16} /> Add doctor
                    </button>
                  )}
                />
              ) : (
                rows.map((d) => (
                  <article key={d._id} className="rounded-2xl border border-pine-900/10 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-jade-50 text-sm font-semibold text-jade-800 ring-1 ring-jade-100">
                          {d.name?.split(" ").slice(0,2).map((n)=>n[0]).join("")}
                        </div>
                        <div>
                          <Link href={`/doctors/${d._id}`} className="font-semibold text-pine-950 hover:text-jade-700">{d.name}</Link>
                          <p className="mt-1 text-xs text-pine-600">{d.email}</p>
                        </div>
                      </div>
                      <Link href={`/doctors/${d._id}`} className="icon-btn" aria-label={`View ${d.name}`}><ArrowUpRight size={16} /></Link>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge>{d.specialization}</Badge>
                      <span className="inline-flex items-center rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-pine-700">{d.hospital}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div><p className="text-xs text-pine-600">Patients</p><p className="mt-1 font-semibold text-pine-950">{d.patientCount}</p></div>
                      <div><p className="text-xs text-pine-600">Added</p><p className="mt-1 text-pine-800">{fmtDate(d.createdAt)}</p></div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-pine-900/10 pt-3">
                      <p className="text-xs text-pine-600">{d.phone}</p>
                      <div className="flex gap-1">
                        <button className="icon-btn" onClick={() => setEditing(d)} aria-label={`Edit ${d.name}`}><Pencil size={16} /></button>
                        <button className="icon-btn hover:!text-red-600" onClick={() => setDeleting(d)} aria-label={`Delete ${d.name}`}><Trash2 size={16} /></button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="data-table hidden overflow-x-auto md:block">
              <table className="w-full min-w-[860px]">
                <thead className="bg-mist/70">
                  <tr>
                    <th className="th">Doctor</th>
                    <th className="th">Specialization</th>
                    <th className="th">Hospital</th>
                    <th className="th">Contact</th>
                    <th className="th">Patients</th>
                    <th className="th">Added</th>
                    <th className="th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pine-900/10 bg-white">
                  {list.isLoading ? (
                    <SkeletonRows cols={7} />
                  ) : (
                    rows.map((d) => (
                      <tr key={d._id} className="group transition-colors hover:bg-jade-50/30">
                        <td className="td">
                          <div className="flex items-center gap-3">
                            <div className="avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-jade-50 to-mist text-xs font-semibold text-jade-800 ring-1 ring-jade-100">
                              {d.name?.split(" ").slice(0,2).map((n)=>n[0]).join("")}
                            </div>
                            <div>
                              <Link href={`/doctors/${d._id}`} className="font-semibold text-pine-950 hover:text-jade-700">
                                {d.name}
                              </Link>
                              <p className="mt-0.5 text-xs text-pine-600">Profile & patient roster</p>
                            </div>
                          </div>
                        </td>
                        <td className="td">
                          <Badge>{d.specialization}</Badge>
                        </td>
                        <td className="td">
                          <div className="flex items-center gap-2 text-pine-800">
                            <Building2 size={14} className="shrink-0 text-pine-500" />
                            <span>{d.hospital}</span>
                          </div>
                        </td>
                        <td className="td">
                          <div className="text-pine-900">{d.phone}</div>
                          <div className="mt-0.5 text-xs text-pine-600">{d.email}</div>
                        </td>
                        <td className="td">
                          <span className="inline-flex min-w-[2.25rem] items-center justify-center rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-pine-900">{d.patientCount}</span>
                        </td>
                        <td className="td whitespace-nowrap text-pine-700">{fmtDate(d.createdAt)}</td>
                        <td className="td">
                          <div className="flex justify-end gap-1">
                            <Link href={`/doctors/${d._id}`} className="icon-btn hover:!bg-jade-50 hover:!text-jade-700" aria-label={`View ${d.name}`}>
                              <Eye size={16} />
                            </Link>
                            <button className="icon-btn hover:!bg-amber-50 hover:!text-amber-700" onClick={() => setEditing(d)} aria-label={`Edit ${d.name}`}>
                              <Pencil size={16} />
                            </button>
                            <button className="icon-btn hover:!bg-red-50 hover:!text-red-600" onClick={() => setDeleting(d)} aria-label={`Delete ${d.name}`}>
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
                <EmptyState
                  title={filtered ? "No doctors match these filters" : "No doctors yet"}
                  hint={filtered ? "Try a different search or clear the filters." : "Add your first doctor to get started."}
                  action={!filtered && (
                    <button className="btn-primary" onClick={() => setEditing({})}>
                      <Plus size={16} /> Add doctor
                    </button>
                  )}
                />
              )}
            </div>
          </div>
        )}
        <Pagination meta={list.data?.meta} onChange={(p) => set("page", p)} />
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? "Edit doctor" : "Add doctor"}>
        {editing && (
          <DoctorForm
            doctor={editing._id ? editing : null}
            onCancel={() => setEditing(null)}
            onSubmit={(v) => save.mutateAsync(v)}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={remove.isPending}
        title="Delete doctor?"
        message={`${deleting?.name} and all ${deleting?.patientCount ?? 0} of their patients will be permanently removed.`}
        onConfirm={() => remove.mutate(deleting._id)}
      />
    </div>
  );
}
