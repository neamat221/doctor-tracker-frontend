"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, Clock } from "lucide-react";
import { api } from "@/lib/api";
import { PageHeader, ErrorState, EmptyState } from "@/components/ui";

const badge = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-jade-50 text-jade-700 border-jade-100",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

export default function AdminDoctorsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-doctors"],
    queryFn: () => api.get("/auth/admin/doctors"),
  });
  const mut = useMutation({
    mutationFn: ({ id, status }) =>
      api.patch
        ? api.patch(`/auth/admin/doctors/${id}`, { status })
        : fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/auth/admin/doctors/${id}`,
            {
              method: "PATCH",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status }),
            },
          ).then(async (r) => {
            const d = await r.json().catch(() => null);
            if (!r.ok) throw new Error(d?.message || "Request failed");
            return d;
          }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-doctors"] });
      qc.invalidateQueries({ queryKey: ["doctors"] });
      qc.invalidateQueries({ queryKey: ["doctor-meta"] });
      qc.invalidateQueries({ queryKey: ["doctor-list"] });
    },
  });

  const rows = data?.data || [];

  return (
    <>
      <PageHeader
        title="Doctor requests"
        subtitle="Approve or reject doctor registrations"
      />
      {error ? (
        <div className="panel">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-mist/60">
              <tr>
                <th className="th">Name</th>
                <th className="th">Email</th>
                <th className="th">Status</th>
                <th className="th">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pine-900/10">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="td" colSpan={4}>
                      <div className="skeleton h-5 w-full" />
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <EmptyState title="No doctor requests" />
                  </td>
                </tr>
              ) : (
                rows.map((d) => (
                  <tr key={d.id || d._id}>
                    <td className="td font-medium text-pine-950">{d.name}</td>
                    <td className="td text-pine-800/80">{d.email}</td>
                    <td className="td">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${badge[d.status] || badge.pending}`}
                      >
                        <Clock size={12} />
                        {d.status}
                      </span>
                    </td>
                    <td className="td">
                      <div className="flex gap-2">
                        <button
                          className="btn-primary !px-3 !py-1.5 text-xs"
                          disabled={mut.isPending || d.status === "approved"}
                          onClick={() =>
                            mut.mutate({
                              id: d.id || d._id,
                              status: "approved",
                            })
                          }
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button
                          className="btn-ghost !px-3 !py-1.5 text-xs"
                          disabled={mut.isPending || d.status === "rejected"}
                          onClick={() =>
                            mut.mutate({
                              id: d.id || d._id,
                              status: "rejected",
                            })
                          }
                        >
                          <X size={14} /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
