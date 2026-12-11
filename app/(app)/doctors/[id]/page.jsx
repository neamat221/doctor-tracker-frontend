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
      <div className="panel">
        <ErrorState error={doctor.error} onRetry={doctor.refetch} />
      </div>
    );
  const d = doctor.data?.data;
  const rows = list.data?.data || [];

  return (
    <>
      <Link
        href="/doctors"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-jade-700 hover:underline"
      >
        <ArrowLeft size={16} /> All doctors
      </Link>
      <PageHeader
        title={d?.name || "Loading…"}
        subtitle={
          d &&
          `${d.patientCount} patient${d.patientCount === 1 ? "" : "s"} under care`
        }
      >
        <button
          className="btn-primary"
          onClick={() => setAdding(true)}
          disabled={!d}
        >
          <Plus size={16} /> Add patient
        </button>
      </PageHeader>

      <div className="panel mb-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Specialization", d && <Badge>{d.specialization}</Badge>, null],
          ["Hospital", d?.hospital, Building2],
          ["Phone", d?.phone, Phone],
          ["Email", d?.email, Mail],
        ].map(([label, val, Icon]) => (
          <div key={label}>
            <p className="text-xs font-semibold text-pine-700">{label}</p>
            <div className="mt-1 flex items-center gap-2 break-all text-sm">
              {Icon && <Icon size={14} className="shrink-0 text-pine-700" />}
              {val || <div className="skeleton h-4 w-28" />}
            </div>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="grid gap-3 border-b border-pine-900/10 p-4 sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-pine-700"
            />
            <input
              className="input !pl-9"
              placeholder="Search by name or condition"
              value={f.search}
              onChange={(e) => set("search", e.target.value)}
              aria-label="Search patients"
            />
          </div>
          <input
            type="date"
            className="input"
            value={f.from}
            onChange={(e) => set("from", e.target.value)}
            aria-label="Admitted from"
          />
          <input
            type="date"
            className="input"
            value={f.to}
            onChange={(e) => set("to", e.target.value)}
            aria-label="Admitted to"
          />
        </div>
        {list.error ? (
          <ErrorState error={list.error} onRetry={list.refetch} />
        ) : (
          <div
            className={`overflow-x-auto ${list.isPlaceholderData ? "opacity-60" : ""}`}
          >
            <table className="w-full min-w-[620px]">
              <thead className="bg-mist/60">
                <tr>
                  <th className="th">Patient</th>
                  <th className="th">Age / gender</th>
                  <th className="th">Condition</th>
                  <th className="th">Admitted</th>
                  <th className="th text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pine-900/10">
                {list.isLoading ? (
                  <SkeletonRows cols={5} />
                ) : (
                  rows.map((p) => (
                    <tr key={p._id} className="hover:bg-mist/50">
                      <td className="td font-medium">{p.name}</td>
                      <td className="td capitalize">
                        {p.age} · {p.gender}
                      </td>
                      <td className="td">
                        <Badge>{p.condition}</Badge>
                      </td>
                      <td className="td whitespace-nowrap">
                        {fmtDate(p.admittedAt)}
                      </td>
                      <td className="td">
                        <div className="flex justify-end">
                          <button
                            className="icon-btn hover:!text-red-600"
                            onClick={() => setDeleting(p)}
                            aria-label={`Remove ${p.name}`}
                          >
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
                title="No patients found"
                hint="Add a patient to this doctor, or adjust the search and dates."
              />
            )}
          </div>
        )}
        <Pagination meta={list.data?.meta} onChange={(p) => set("page", p)} />
      </div>

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title={`Add patient for ${d?.name || ""}`}
      >
        <PatientForm
          onCancel={() => setAdding(false)}
          onSubmit={(v) => add.mutateAsync(v)}
        />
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
    </>
  );
}
