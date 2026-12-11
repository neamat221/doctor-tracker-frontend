"use client";
import { useState } from "react";
import Link from "next/link";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";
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
  const [editing, setEditing] = useState(null); // null | {} (new) | doctor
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

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Add doctors and open one to manage their patients"
      >
        <button className="btn-primary" onClick={() => setEditing({})}>
          <Plus size={16} /> Add doctor
        </button>
      </PageHeader>

      <div className="panel">
        <div className="grid gap-3 border-b border-pine-900/10 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-pine-700"
            />
            <input
              className="input !pl-9"
              placeholder="Search name, specialization, hospital, email"
              value={f.search}
              onChange={(e) => set("search", e.target.value)}
              aria-label="Search doctors"
            />
          </div>
          <select
            className="input"
            value={f.specialization}
            onChange={(e) => set("specialization", e.target.value)}
            aria-label="Specialization"
          >
            <option value="">All specializations</option>
            {meta.data?.specializations.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            className="input"
            value={f.hospital}
            onChange={(e) => set("hospital", e.target.value)}
            aria-label="Hospital"
          >
            <option value="">All hospitals</option>
            {meta.data?.hospitals.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <input
            type="date"
            className="input"
            value={f.from}
            onChange={(e) => set("from", e.target.value)}
            aria-label="Added from"
            title="Added from"
          />
          <input
            type="date"
            className="input"
            value={f.to}
            onChange={(e) => set("to", e.target.value)}
            aria-label="Added to"
            title="Added to"
          />
          <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-6">
            <select
              className="input !w-auto"
              value={f.sort}
              onChange={(e) => set("sort", e.target.value)}
              aria-label="Sort"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
            </select>
            {filtered && (
              <button
                className="text-sm font-medium text-jade-700 hover:underline"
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
                  <th className="th">Doctor</th>
                  <th className="th">Specialization</th>
                  <th className="th">Hospital</th>
                  <th className="th">Contact</th>
                  <th className="th">Patients</th>
                  <th className="th">Added</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pine-900/10">
                {list.isLoading ? (
                  <SkeletonRows cols={7} />
                ) : (
                  rows.map((d) => (
                    <tr key={d._id} className="hover:bg-mist/50">
                      <td className="td">
                        <Link
                          href={`/doctors/${d._id}`}
                          className="font-medium hover:text-jade-700"
                        >
                          {d.name}
                        </Link>
                      </td>
                      <td className="td">
                        <Badge>{d.specialization}</Badge>
                      </td>
                      <td className="td">{d.hospital}</td>
                      <td className="td">
                        <div>{d.phone}</div>
                        <div className="text-xs text-pine-700">{d.email}</div>
                      </td>
                      <td className="td font-medium">{d.patientCount}</td>
                      <td className="td whitespace-nowrap">
                        {fmtDate(d.createdAt)}
                      </td>
                      <td className="td">
                        <div className="flex justify-end gap-1">
                          <Link
                            href={`/doctors/${d._id}`}
                            className="icon-btn"
                            aria-label={`View ${d.name}`}
                          >
                            <Eye size={16} />
                          </Link>
                          <button
                            className="icon-btn"
                            onClick={() => setEditing(d)}
                            aria-label={`Edit ${d.name}`}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="icon-btn hover:!text-red-600"
                            onClick={() => setDeleting(d)}
                            aria-label={`Delete ${d.name}`}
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
                title={
                  filtered ? "No doctors match these filters" : "No doctors yet"
                }
                hint={
                  filtered
                    ? "Try a different search or clear the filters."
                    : "Add your first doctor to get started."
                }
                action={
                  !filtered && (
                    <button
                      className="btn-primary"
                      onClick={() => setEditing({})}
                    >
                      <Plus size={16} /> Add doctor
                    </button>
                  )
                }
              />
            )}
          </div>
        )}
        <Pagination meta={list.data?.meta} onChange={(p) => set("page", p)} />
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?._id ? "Edit doctor" : "Add doctor"}
      >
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
    </>
  );
}
