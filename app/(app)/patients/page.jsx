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

  return (
    <>
      <PageHeader
        title={isDoctor ? "Patient Management" : "Patients"}
        subtitle={
          isDoctor
            ? "Manage your booked patients. Approve pending appointments and update medical details."
            : "Every patient across all doctors. Add new patients from a doctor's page."
        }
      >
        {isDoctor && (
          <button className="btn-primary" onClick={() => setAdding(true)}>
            <Plus size={16} /> Add patient
          </button>
        )}
      </PageHeader>
      <div className="panel">
        {isDoctor && (
          <div className="flex flex-wrap gap-2 border-b border-pine-900/10 p-4 pb-0">
            {[
              ['','All Patients'],
              ['approved','Approved'],
              ['pending','Pending'],
            ].map(([val,label]) => (
              <button key={label} onClick={() => set('appointmentStatus', val)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${f.appointmentStatus === val ? 'bg-pine-900 text-white' : 'bg-mist text-pine-800 hover:bg-pine-900/10'}`}>
                {label}
              </button>
            ))}
          </div>
        )}
        <div className="grid gap-3 border-b border-pine-900/10 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-pine-700"
            />
            <input
              className="input !pl-9"
              placeholder="Search name, condition, phone"
              value={f.search}
              onChange={(e) => set("search", e.target.value)}
              aria-label="Search patients"
            />
          </div>
          <select
            className="input"
            value={f.condition}
            onChange={(e) => set("condition", e.target.value)}
            aria-label="Condition"
          >
            <option value="">All conditions</option>
            {(pMeta.data?.conditions || []).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          {!isDoctor && (
            <select
              className="input"
              value={f.doctor}
              onChange={(e) => set("doctor", e.target.value)}
              aria-label="Doctor"
            >
              <option value="">All doctors</option>
              {(dMeta.data?.doctors || []).map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          <select
            className="input"
            value={f.gender}
            onChange={(e) => set("gender", e.target.value)}
            aria-label="Gender"
          >
            <option value="">Any gender</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
          <select
            className="input"
            value={f.sort}
            onChange={(e) => set("sort", e.target.value)}
            aria-label="Sort"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A-Z</option>
          </select>
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-6">
            <span className="text-sm text-pine-700">Admitted</span>
            <input
              type="date"
              className="input !w-auto"
              value={f.from}
              onChange={(e) => set("from", e.target.value)}
              aria-label="Admitted from"
            />
            <span className="text-sm text-pine-700">to</span>
            <input
              type="date"
              className="input !w-auto"
              value={f.to}
              onChange={(e) => set("to", e.target.value)}
              aria-label="Admitted to"
            />
            {filtered && (
              <button
                className="ml-2 text-sm font-medium text-jade-700 hover:underline"
                onClick={reset}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {list.error ? (
          <ErrorState error={list.error} onRetry={list.refetch} />
        ) : (
          <div
            className={`overflow-x-auto ${list.isPlaceholderData ? "opacity-60" : ""}`}
          >
            <table className="w-full min-w-[760px]">
              <thead className="bg-mist/60">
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
              <tbody className="divide-y divide-pine-900/10">
                {list.isLoading ? (
                  <SkeletonRows cols={isDoctor ? 6 : 7} />
                ) : (
                  rows.map((p) => (
                    <tr key={p._id} className="hover:bg-mist/50">
                      <td className="td">
                        <div className="font-medium">{p.name}</div>
                        {p.phone && (
                          <div className="text-xs text-pine-700">{p.phone}</div>
                        )}
                      </td>
                      <td className="td capitalize">
                        {p.age} / {p.gender}
                      </td>
                      <td className="td">
                        <Badge>{p.condition}</Badge>
                      </td>
                      {!isDoctor && (
                        <td className="td">
                          {p.doctor ? (
                            <Link
                              href={`/doctors/${p.doctor._id}`}
                              className="hover:text-jade-700"
                            >
                              {p.doctor.name}
                            </Link>
                          ) : (
                            "-"
                          )}
                        </td>
                      )}
                      <td className="td whitespace-nowrap">
                        {fmtDate(p.admittedAt)}
                      </td>
                      <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${p.appointmentStatus === 'approved' ? 'bg-green-100 text-green-700' : p.appointmentStatus === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{p.appointmentStatus || 'pending'}</span></td>
                      <td className="td">
                        <div className="flex justify-end gap-1">
                          {isDoctor && p.appointmentStatus !== 'approved' && (
                            <button className="icon-btn hover:!text-green-700" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: 'approved' })} aria-label={`Approve ${p.name}`}>
                              <Check size={16} />
                            </button>
                          )}
                          <button
                            className="icon-btn"
                            onClick={() => setViewing(p)}
                            aria-label={`View ${p.name}`}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="icon-btn"
                            onClick={() => setEditing(p)}
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil size={16} />
                          </button>
                          {isDoctor && (
                            <button
                              className="icon-btn"
                              onClick={() => setRecordFor(p)}
                              aria-label={`Add record for ${p.name}`}
                            >
                              <FileText size={16} />
                            </button>
                          )}
                          {!isDoctor && (
                            <button
                              className="icon-btn hover:!text-red-600"
                              onClick={() => setDeleting(p)}
                              aria-label={`Delete ${p.name}`}
                            >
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
                title={
                  filtered
                    ? "No patients match these filters"
                    : "No patients yet"
                }
                hint={
                  filtered
                    ? "Try a different search or clear the filters."
                    : isDoctor
                      ? "Add your first patient or wait for bookings."
                      : "Open a doctor and add their first patient."
                }
              />
            )}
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
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-pine-700">Condition</p>
                <p className="mt-1">{viewing.condition}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-pine-700">
                  Age / Gender
                </p>
                <p className="mt-1 capitalize">
                  {viewing.age} / {viewing.gender}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-pine-700">Phone</p>
                <p className="mt-1">{viewing.phone || "-"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-pine-700">Admitted</p>
                <p className="mt-1">{fmtDate(viewing.admittedAt)}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-pine-700">Notes</p>
              <p className="mt-1 whitespace-pre-wrap">{viewing.notes || "-"}</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-pine-700">
                Medical records
              </p>
              {(viewing.records || []).length === 0 ? (
                <p className="text-pine-700">No records yet.</p>
              ) : (
                <div className="space-y-3">
                  {viewing.records.map((r, i) => (
                    <div
                      key={r._id || i}
                      className="rounded-lg border border-pine-900/10 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium">{r.diagnosis}</p>
                        <p className="text-xs text-pine-700">
                          {r.visitAt ? fmtDate(r.visitAt) : ""}
                        </p>
                      </div>
                      {r.prescription && (
                        <p className="mt-2 whitespace-pre-wrap">
                          <span className="font-medium">Prescription:</span>{" "}
                          {r.prescription}
                        </p>
                      )}
                      {r.notes && (
                        <p className="mt-1 whitespace-pre-wrap">
                          <span className="font-medium">Notes:</span> {r.notes}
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
    </>
  );
}
