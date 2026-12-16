"use client";
import { useState } from "react";
import Link from "next/link";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FileText,
  Eye,
  Check,
  X,
  Activity,
  Users,
  Clock3,
  CheckCircle2,
  SlidersHorizontal,
  CalendarDays,
  Stethoscope,
  Phone,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useDebounce, useFilters, fmtDate } from "@/lib/hooks";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";
import { PatientForm, RecordForm } from "@/components/forms";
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
  condition: "",
  doctor: "",
  gender: "",
  appointmentStatus: "",
  from: "",
  to: "",
  sort: "newest",
};

export default function PatientsPage() {
  const qc = useQueryClient();
  const [f, set, reset] = useFilters(INITIAL);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [recordFor, setRecordFor] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const search = useDebounce(f.search);
  const params = { ...f, search };

  const me = useQuery({ queryKey: ["me"], queryFn: () => api.get("/auth/me") });
  const isDoctor = me.data?.user?.role === "doctor";
  const list = useQuery({
    queryKey: ["patients", params],
    queryFn: () => api.get("/patients", params),
    placeholderData: keepPreviousData,
  });
  const pMeta = useQuery({
    queryKey: ["patient-meta"],
    queryFn: () => api.get("/patients/meta"),
    staleTime: 5 * 60_000,
  });
  const dMeta = useQuery({
    queryKey: ["doctor-meta"],
    queryFn: () => api.get("/doctors/meta"),
    staleTime: 5 * 60_000,
    enabled: !isDoctor,
  });
  const refresh = () =>
    [
      "patients",
      "patient-meta",
      "doctors",
      "doctor-patients",
      "dashboard",
    ].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

  const create = useMutation({
    mutationFn: (v) => api.post("/patients", v),
    onSuccess: () => {
      toast.success("Patient added");
      setAdding(false);
      refresh();
    },
    onError: (e) => toast.error(e.message),
  });
  const save = useMutation({
    mutationFn: (v) => api.put(`/patients/${editing._id}`, v),
    onSuccess: () => {
      toast.success("Patient updated");
      setEditing(null);
      refresh();
    },
    onError: (e) => toast.error(e.message),
  });
  const addRecord = useMutation({
    mutationFn: (v) => api.post(`/patients/${recordFor._id}/records`, v),
    onSuccess: () => {
      toast.success("Medical record added");
      setRecordFor(null);
      refresh();
    },
    onError: (e) => toast.error(e.message),
  });
  const setStatus = useMutation({
    mutationFn: ({ id, appointmentStatus }) => api.patch(`/patients/${id}/status`, { appointmentStatus }),
    onSuccess: () => { toast.success('Appointment status updated'); refresh(); },
    onError: (e) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id) => api.del(`/patients/${id}`),
    onSuccess: () => {
      toast.success("Patient deleted");
      setDeleting(null);
      refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const rows = list.data?.data || [];
  const filtered =
    f.search || f.condition || f.doctor || f.gender || f.appointmentStatus || f.from || f.to;
  const total = list.data?.meta?.total ?? 0;
  const pendingCount = rows.filter((p) => (p.appointmentStatus || "pending") === "pending").length;
  const approvedCount = rows.filter((p) => p.appointmentStatus === "approved").length;

  const statusPill = (status) => {
    const s = status || "pending";
    const map = {
      approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      rejected: "bg-red-50 text-red-700 ring-red-200",
      pending: "bg-amber-50 text-amber-800 ring-amber-200",
    };
    return `status-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${map[s] || map.pending}`;
  };

  return (
    <div className="space-y-6">
      <section className="page-hero relative overflow-hidden rounded-[28px] border border-pine-900/10 bg-white/75 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(26,122,94,0.14),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgba(59,130,246,0.08),_transparent_28%)]" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
              <Activity size={13} /> {isDoctor ? "Clinical workspace" : "Patient operations"}
            </div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-pine-950 sm:text-5xl">
              {isDoctor ? "Patient command center." : "Patients, organized with care."}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-pine-700 sm:text-base">
              {isDoctor
                ? "Review bookings, approve appointments, and keep every patient record moving with confidence."
                : "Monitor patient flow across doctors, conditions, and admissions from a clean operational view."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isDoctor && (
              <button className="btn-primary !rounded-xl !px-5 !py-3 shadow-lg shadow-jade-900/10" onClick={() => setAdding(true)}>
                <Plus size={16} /> Add patient
              </button>
            )}
          </div>
        </div>
        <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
          <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Total visible</p>
              <span className="rounded-xl bg-jade-50 p-2 text-jade-700"><Users size={16} /></span>
            </div>
            <p className="mt-3 text-3xl font-semibold text-pine-950">{total}</p>
            <p className="mt-1 text-xs text-pine-600">patients matching filters</p>
          </div>
          <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Pending on page</p>
              <span className="rounded-xl bg-amber-50 p-2 text-amber-700"><Clock3 size={16} /></span>
            </div>
            <p className="mt-3 text-3xl font-semibold text-pine-950">{pendingCount}</p>
            <p className="mt-1 text-xs text-pine-600">awaiting review here</p>
          </div>
          <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Approved on page</p>
              <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700"><CheckCircle2 size={16} /></span>
            </div>
            <p className="mt-3 text-3xl font-semibold text-pine-950">{approvedCount}</p>
            <p className="mt-1 text-xs text-pine-600">ready for care flow</p>
          </div>
        </div>
      </section>

      <div className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
        {isDoctor && (
          <div className="border-b border-pine-900/10 bg-white px-4 pt-4 sm:px-5">
            <div className="flex flex-wrap gap-2">
              {[
                ["", "All patients", Users],
                ["approved", "Approved", CheckCircle2],
                ["pending", "Pending", Clock3],
              ].map(([val, label, Icon]) => {
                const active = f.appointmentStatus === val;
                return (
                  <button
                    key={label}
                    onClick={() => set("appointmentStatus", val)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${active ? "bg-pine-950 text-white shadow-md shadow-pine-900/10" : "bg-mist text-pine-700 hover:bg-pine-900/5 hover:text-pine-950"}`}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-pine-950"><SlidersHorizontal size={16} className="text-jade-700" /> Filter patient records</p>
              <p className="mt-1 text-xs text-pine-600">Narrow by condition, assignment, gender, and admission window.</p>
            </div>
            {filtered && (
              <button className="text-sm font-medium text-jade-700 hover:underline" onClick={reset}>
                Clear filters
              </button>
            )}
          </div>
          <div className="filter-panel grid gap-3 rounded-2xl border border-pine-900/10 bg-white/85 p-3 sm:grid-cols-2 xl:grid-cols-12">
            <div className="search-shell relative xl:col-span-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-pine-700" />
              <input
                className="input !h-11 !rounded-xl !pl-9"
                placeholder="Search name, condition, phone"
                value={f.search}
                onChange={(e) => set("search", e.target.value)}
                aria-label="Search patients"
              />
            </div>
            <select className="input !h-11 !rounded-xl xl:col-span-2" value={f.condition} onChange={(e) => set("condition", e.target.value)} aria-label="Condition">
              <option value="">All conditions</option>
              {(pMeta.data?.conditions || []).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            {!isDoctor && (
              <select className="input !h-11 !rounded-xl xl:col-span-2" value={f.doctor} onChange={(e) => set("doctor", e.target.value)} aria-label="Doctor">
                <option value="">All doctors</option>
                {(dMeta.data?.doctors || []).map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}
            <select className="input !h-11 !rounded-xl xl:col-span-2" value={f.gender} onChange={(e) => set("gender", e.target.value)} aria-label="Gender">
              <option value="">Any gender</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
            <select className="input !h-11 !rounded-xl xl:col-span-2" value={f.sort} onChange={(e) => set("sort", e.target.value)} aria-label="Sort">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A-Z</option>
            </select>
            <div className="grid gap-3 border-t border-pine-900/10 pt-3 sm:grid-cols-2 xl:col-span-12 xl:grid-cols-[auto_1fr_auto_1fr_auto] xl:items-center">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-pine-600"><Filter size={14} /> Admitted</span>
              <label className="relative">
                <CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pine-600" />
                <input type="date" className="input !h-11 !rounded-xl !pl-9" value={f.from} onChange={(e) => set("from", e.target.value)} aria-label="Admitted from" />
              </label>
              <span className="hidden text-sm text-pine-500 xl:block">to</span>
              <label className="relative">
                <CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pine-600" />
                <input type="date" className="input !h-11 !rounded-xl !pl-9" value={f.to} onChange={(e) => set("to", e.target.value)} aria-label="Admitted to" />
              </label>
              <div className="text-xs text-pine-600 xl:text-right">{rows.length} shown on this page</div>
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
                    <div className="mt-3 skeleton h-4 w-24" />
                  </div>
                ))
              ) : rows.length === 0 ? (
                <EmptyState
                  title={filtered ? "No patients match these filters" : "No patients yet"}
                  hint={filtered ? "Try a different search or clear the filters." : isDoctor ? "Add your first patient or wait for bookings." : "Open a doctor and add their first patient."}
                />
              ) : (
                rows.map((p) => (
                  <article key={p._id} className="rounded-2xl border border-pine-900/10 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mist text-sm font-semibold text-pine-800 ring-1 ring-pine-900/10">
                          {p.name?.split(" ").slice(0,2).map((n)=>n[0]).join("")}
                        </div>
                        <div>
                          <p className="font-semibold text-pine-950">{p.name}</p>
                          <p className="mt-1 text-xs capitalize text-pine-600">{p.age} / {p.gender}</p>
                          {p.phone && <p className="mt-1 flex items-center gap-1 text-xs text-pine-600"><Phone size={12} />{p.phone}</p>}
                        </div>
                      </div>
                      <span className={statusPill(p.appointmentStatus)}>{p.appointmentStatus || "pending"}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge>{p.condition}</Badge>
                      {!isDoctor && p.doctor && <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-pine-700"><Stethoscope size={12} />{p.doctor.name}</span>}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-pine-900/10 pt-3 text-sm">
                      <span className="text-pine-600">Admitted {fmtDate(p.admittedAt)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap justify-end gap-1">
                      {isDoctor && p.appointmentStatus !== "approved" && (
                        <button className="icon-btn hover:!bg-emerald-50 hover:!text-emerald-700" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: "approved" })} aria-label={`Approve ${p.name}`}>
                          <Check size={16} />
                        </button>
                      )}
                      {isDoctor && p.appointmentStatus !== "rejected" && (
                        <button className="icon-btn hover:!bg-red-50 hover:!text-red-600" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: "rejected" })} aria-label={`Reject ${p.name}`}>
                          <X size={16} />
                        </button>
                      )}
                      <button className="icon-btn" onClick={() => setViewing(p)} aria-label={`View ${p.name}`}><Eye size={16} /></button>
                      <button className="icon-btn hover:!bg-amber-50 hover:!text-amber-700" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}><Pencil size={16} /></button>
                      {isDoctor && (
                        <button className="icon-btn hover:!bg-jade-50 hover:!text-jade-700" onClick={() => setRecordFor(p)} aria-label={`Add record for ${p.name}`}><FileText size={16} /></button>
                      )}
                      {!isDoctor && (
                        <button className="icon-btn hover:!bg-red-50 hover:!text-red-600" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="data-table hidden overflow-x-auto md:block">
              <table className="w-full min-w-[920px]">
                <thead className="bg-mist/70">
                  <tr>
                    <th className="th">Patient</th>
                    <th className="th">Age / gender</th>
                    <th className="th">Condition</th>
                    {!isDoctor && <th className="th">Doctor</th>}
                    <th className="th">Admitted</th>
                    <th className="th">Status</th>
                    <th className="th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pine-900/10 bg-white">
                  {list.isLoading ? (
                    <SkeletonRows cols={isDoctor ? 6 : 7} />
                  ) : (
                    rows.map((p) => (
                      <tr key={p._id} className="transition-colors hover:bg-jade-50/30">
                        <td className="td">
                          <div className="flex items-center gap-3">
                            <div className="avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mist text-xs font-semibold text-pine-800 ring-1 ring-pine-900/10">
                              {p.name?.split(" ").slice(0,2).map((n)=>n[0]).join("")}
                            </div>
                            <div>
                              <div className="font-semibold text-pine-950">{p.name}</div>
                              {p.phone && <div className="mt-0.5 text-xs text-pine-600">{p.phone}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="td capitalize text-pine-800">{p.age} / {p.gender}</td>
                        <td className="td">
                          <Badge>{p.condition}</Badge>
                        </td>
                        {!isDoctor && (
                          <td className="td">
                            {p.doctor ? (
                              <Link href={`/doctors/${p.doctor._id}`} className="font-medium text-pine-800 hover:text-jade-700">
                                {p.doctor.name}
                              </Link>
                            ) : (
                              <span className="text-pine-500">-</span>
                            )}
                          </td>
                        )}
                        <td className="td whitespace-nowrap text-pine-700">{fmtDate(p.admittedAt)}</td>
                        <td className="td">
                          <span className={statusPill(p.appointmentStatus)}>
                            <span className={`h-1.5 w-1.5 rounded-full ${p.appointmentStatus === "approved" ? "bg-emerald-500" : p.appointmentStatus === "rejected" ? "bg-red-500" : "bg-amber-500"}`} />
                            {p.appointmentStatus || "pending"}
                          </span>
                        </td>
                        <td className="td">
                          <div className="flex justify-end gap-1">
                            {isDoctor && p.appointmentStatus !== "approved" && (
                              <button className="icon-btn hover:!bg-emerald-50 hover:!text-emerald-700" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: "approved" })} aria-label={`Approve ${p.name}`}>
                                <Check size={16} />
                              </button>
                            )}
                            <button className="icon-btn hover:!bg-mist" onClick={() => setViewing(p)} aria-label={`View ${p.name}`}>
                              <Eye size={16} />
                            </button>
                            <button className="icon-btn hover:!bg-amber-50 hover:!text-amber-700" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}>
                              <Pencil size={16} />
                            </button>
                            {isDoctor && (
                              <button className="icon-btn hover:!bg-jade-50 hover:!text-jade-700" onClick={() => setRecordFor(p)} aria-label={`Add record for ${p.name}`}>
                                <FileText size={16} />
                              </button>
                            )}
                            {!isDoctor && (
                              <button className="icon-btn hover:!bg-red-50 hover:!text-red-600" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`}>
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              {!list.isLoading && rows.length === 0 && (
                <EmptyState
                  title={filtered ? "No patients match these filters" : "No patients yet"}
                  hint={filtered ? "Try a different search or clear the filters." : isDoctor ? "Add your first patient or wait for bookings." : "Open a doctor and add their first patient."}
                />
              )}
            </div>
          </div>
        )}
        <Pagination meta={list.data?.meta} onChange={(p) => set("page", p)} />
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add patient">
        <PatientForm
          onCancel={() => setAdding(false)}
          onSubmit={(v) => create.mutateAsync(v)}
        />
      </Modal>
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Edit patient details"
      >
        {editing && (
          <PatientForm
            patient={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(v) => save.mutateAsync(v)}
          />
        )}
      </Modal>
      <Modal
        open={!!recordFor}
        onClose={() => setRecordFor(null)}
        title={`Add medical record for ${recordFor?.name || ""}`}
      >
        {recordFor && (
          <RecordForm
            onCancel={() => setRecordFor(null)}
            onSubmit={(v) => addRecord.mutateAsync(v)}
          />
        )}
      </Modal>
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.name || "Patient details"}
      >
        {viewing && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Condition</p>
                <p className="mt-2 font-medium text-pine-950">{viewing.condition}</p>
              </div>
              <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Age / Gender</p>
                <p className="mt-2 font-medium capitalize text-pine-950">{viewing.age} / {viewing.gender}</p>
              </div>
              <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Phone</p>
                <p className="mt-2 font-medium text-pine-950">{viewing.phone || "-"}</p>
              </div>
              <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Admitted</p>
                <p className="mt-2 font-medium text-pine-950">{fmtDate(viewing.admittedAt)}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-pine-900/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Notes</p>
              <p className="mt-2 whitespace-pre-wrap leading-6 text-pine-800">{viewing.notes || "-"}</p>
            </div>
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-600">Medical records</p>
                <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-pine-700">{(viewing.records || []).length} total</span>
              </div>
              {(viewing.records || []).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-pine-900/15 bg-mist/30 p-5 text-pine-700">No records yet.</div>
              ) : (
                <div className="space-y-3">
                  {viewing.records.map((r, i) => (
                    <div
                      key={r._id || i}
                      className="rounded-2xl border border-pine-900/10 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-pine-950">{r.diagnosis}</p>
                        <p className="rounded-full bg-mist px-2.5 py-1 text-xs text-pine-600">{r.visitAt ? fmtDate(r.visitAt) : ""}</p>
                      </div>
                      {r.prescription && (
                        <p className="mt-3 whitespace-pre-wrap leading-6 text-pine-800">
                          <span className="font-medium text-pine-950">Prescription:</span> {r.prescription}
                        </p>
                      )}
                      {r.notes && (
                        <p className="mt-2 whitespace-pre-wrap leading-6 text-pine-800">
                          <span className="font-medium text-pine-950">Notes:</span> {r.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={remove.isPending}
        title="Delete patient?"
        message={`${deleting?.name} will be permanently deleted.`}
        onConfirm={() => remove.mutate(deleting._id)}
      />
    </div>
  );
}
