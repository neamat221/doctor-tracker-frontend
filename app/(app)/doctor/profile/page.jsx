"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
      <div className="panel">
        <ErrorState error={profile.error} onRetry={profile.refetch} />
      </div>
    );

  const initial = profile.data?.data || {
    name: me.data?.user?.name || "",
    email: me.data?.user?.email || "",
  };

  return (
    <>
      <PageHeader
        title="My doctor profile"
        subtitle="Complete your profile so the admin can approve your account and patients can be assigned to you."
      />
      <div className="panel max-w-3xl p-6">
        {profile.isLoading ? (
          <div className="skeleton h-64 w-full" />
        ) : (
          <DoctorForm
            doctor={initial._id ? initial : initial}
            lockEmail
            hideCancel
            onSubmit={(v) => save.mutateAsync(v)}
          />
        )}
      </div>
    </>
  );
}
