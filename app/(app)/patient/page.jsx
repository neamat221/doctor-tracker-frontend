"use client";
import { Fragment, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  UserRound,
  Stethoscope,
  Clock,
  CheckCircle2,
  XCircle,
  Phone,
  Mail,
  Building2,
  RefreshCw,
  CalendarDays,
  ClipboardList,
  Send,
  Activity,
} from "lucide-react";
import { api } from "@/lib/api";
import { fmtDate } from "@/lib/hooks";
import { PageHeader, ErrorState, Field } from "@/components/ui";

const STATUS_STYLES = {
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    badge: "bg-green-100 text-green-700 ring-green-200",
    banner: "border-green-200 bg-green-50 text-green-800",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    badge: "bg-amber-100 text-amber-800 ring-amber-200",
    banner: "border-amber-200 bg-amber-50 text-amber-800",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    badge: "bg-red-100 text-red-700 ring-red-200",
    banner: "border-red-200 bg-red-50 text-red-700",
  },
};

const statusKeyOf = (appointment) =>
  appointment?.appointmentStatus || appointment?.status || "pending";

const getStatusStyle = (key) => STATUS_STYLES[key] || STATUS_STYLES.pending;

const initialsOf = (name) =>
  (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "DR";

function StatusBadge({ status }) {
  const style = getStatusStyle(status);
  const Icon = style.icon;
  return (
    <span
      className={`status-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${style.badge}`}
    >
      <Icon size={12} /> {style.label}
    </span>
  );
}

function StatusTracker({ status }) {
  const final = status === "approved" || status === "rejected";
  const result = getStatusStyle(status);
  const ResultIcon = result.icon;
  const steps = [
    { title: "Request sent", hint: "Shared with doctor", variant: "done" },
    {
      title: "Doctor review",
      hint: status === "pending" ? "Awaiting response" : "Reviewed",
      variant: status === "pending" ? "active" : "done",
    },
    {
      title: result.label,
      hint: final ? "Final decision" : "In progress",
      variant: final ? (status === "rejected" ? "rejected" : "approved") : "idle",
      icon: ResultIcon,
    },
  ];
  const circle = {
    done: "border-jade-600 bg-jade-600 text-white",
    active: "border-amber-500 bg-amber-50 text-amber-600",
    approved: "border-green-600 bg-green-600 text-white",
    rejected: "border-red-600 bg-red-600 text-white",
    idle: "border-pine-900/15 bg-white text-pine-700",
  };
  const line = {
    done: "bg-jade-600",
    active: "bg-amber-300",
    approved: "bg-green-600",
    rejected: "bg-red-600",
    idle: "bg-pine-900/10",
  };

  return (
    <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
      <div className="flex items-start">
        {steps.map((step, i) => {
          const Icon = step.icon;
          const filled = ["done", "approved", "rejected"].includes(step.variant);
          return (
            <Fragment key={step.title}>
              <div className="flex w-20 shrink-0 flex-col items-center gap-1 text-center sm:w-28">
                <span
                  className={`grid h-9 w-9 place-items-center rounded-full border shadow-sm ${circle[step.variant]}`}
                >
                  {filled ? (
                    <CheckCircle2 size={15} />
                  ) : step.variant === "active" ? (
                    <Clock size={15} />
                  ) : Icon ? (
                    <Icon size={15} />
                  ) : (
                    <span className="text-xs font-semibold">{i + 1}</span>
                  )}
                </span>
                <span className="text-[11px] font-semibold leading-tight text-pine-900 sm:text-xs">
                  {step.title}
                </span>
                <span className="text-[10px] leading-tight text-pine-700 sm:text-[11px]">
                  {step.hint}
                </span>
              </div>
              {i < steps.length - 1 && (
                <span
                  className={`mt-4 h-0.5 flex-1 rounded-full ${line[steps[i].variant]}`}
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

function InfoTile({ icon: Icon, label, children }) {
  return (
    <div className="rounded-2xl border border-pine-900/10 bg-mist/40 p-4">
      <div className="flex items-center gap-2">
        <span className="rounded-lg bg-white p-1.5 text-jade-700 ring-1 ring-pine-900/10">
          <Icon size={14} />
        </span>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-pine-700">
          {label}
        </p>
      </div>
      <div className="mt-2 break-words text-sm text-pine-950">{children}</div>
    </div>
  );
}

function AppointmentCard({ appointment }) {
  const statusKey = statusKeyOf(appointment);
  const statusStyle = getStatusStyle(statusKey);
  const StatusIcon = statusStyle.icon;
  const doctor = appointment.doctor;
  const doctorName = doctor?.name || "the selected doctor";

  const statusCopy =
    {
      pending: {
        title: "Pending approval",
        message: `Your request was sent to ${doctorName}. Waiting for their review.`,
      },
      approved: {
        title: "Appointment approved",
        message: `${doctorName} has approved your appointment. Details are below.`,
      },
      rejected: {
        title: "Request rejected",
        message: "You can choose another doctor and send a new request below.",
      },
    }[statusKey] || { title: "Appointment", message: "" };

  return (
    <article className="rounded-[24px] border border-pine-900/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-28px_rgba(18,53,42,0.45)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-jade-600 to-pine-900 font-display text-sm font-semibold text-white shadow-md shadow-pine-900/15 ring-4 ring-white/80">
            {initialsOf(doctor?.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold text-pine-950">
              {doctor?.name || "Doctor"}
            </p>
            <p className="truncate text-sm text-pine-700">
              {doctor?.specialization || "Doctor"}
            </p>
          </div>
        </div>
        <StatusBadge status={statusKey} />
      </div>

      {statusKey === "approved" ? (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Approved</p>
            <p className="text-xs opacity-80">
              {doctorName} has approved your appointment. Their contact details
              are shown below.
            </p>
          </div>
        </div>
      ) : (
        <div className={`mt-4 rounded-2xl border p-4 ${statusStyle.banner}`}>
          <div className="flex items-start gap-2">
            <StatusIcon size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">{statusCopy.title}</p>
              <p className="text-xs opacity-80">{statusCopy.message}</p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4">
        <StatusTracker status={statusKey} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <InfoTile icon={CalendarDays} label="Requested on">
          {appointment.createdAt ? fmtDate(appointment.createdAt) : "-"}
        </InfoTile>
        <InfoTile icon={ClipboardList} label="Condition">
          {appointment.condition || "General consultation"}
        </InfoTile>
        <InfoTile icon={Building2} label="Hospital">
          {doctor?.hospital || "-"}
        </InfoTile>
        <InfoTile icon={ClipboardList} label="Notes">
          {appointment.notes || "—"}
        </InfoTile>
        {statusKey === "approved" && (
          <>
            <InfoTile icon={Phone} label="Phone">
              {doctor?.phone || "-"}
            </InfoTile>
            <InfoTile icon={Mail} label="Email">
              {doctor?.email || "-"}
            </InfoTile>
          </>
        )}
      </div>
    </article>
  );
}

export default function PatientDashboard() {
  const qc = useQueryClient();
  const pathname = usePathname();
  const me = useQuery({ queryKey: ["me"], queryFn: () => api.get("/auth/me") });
  const appt = useQuery({
    queryKey: ["my-appointments"],
    queryFn: () => api.get("/patients/my/appointments"),
    refetchInterval: (query) => {
      const items = query.state.data?.data || [];
      return items.some((item) => statusKeyOf(item) === "pending") ? 30000 : false;
    },
  });
  const doctors = useQuery({
    queryKey: ["doctor-list"],
    queryFn: () => api.get("/doctors", { limit: 100, sort: "name" }),
    staleTime: 5 * 60_000,
  });
  const user = me.data?.user;
  const appointments = appt.data?.data || [];

  const [form, setForm] = useState({
    name: "",
    phone: "",
    age: "",
    gender: "",
    address: "",
  });
  const [req, setReq] = useState({ doctorIds: [], condition: "", notes: "" });
  useEffect(() => {
    if (user)
      setForm({
        name: user.name || "",
        phone: user.phone || "",
        age: user.age ?? "",
        gender: user.gender || "",
        address: user.address || "",
      });
  }, [user]);

  useEffect(() => {
    const scrollToAppointment = () => {
      if (typeof window === "undefined") return;
      if (window.location.hash === "#appointment") {
        document
          .getElementById("appointment")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    scrollToAppointment();
    window.addEventListener("hashchange", scrollToAppointment);
    return () => window.removeEventListener("hashchange", scrollToAppointment);
  }, [pathname, appt.data]);

  const saveProfile = useMutation({
    mutationFn: (v) => api.patch("/auth/me", v),
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (e) => toast.error(e.message),
  });
  const requestAppt = useMutation({
    mutationFn: async (v) => {
      const results = await Promise.allSettled(
        v.doctorIds.map((doctorId) =>
          api.post("/patients/my/appointment", {
            doctorId,
            condition: v.condition,
            notes: v.notes,
          }),
        ),
      );
      const failed = results.filter((r) => r.status === "rejected");
      const sent = results.length - failed.length;
      if (!sent) throw failed[0]?.reason || new Error("Could not send request");
      return { sent, failed };
    },
    onSuccess: ({ sent, failed }) => {
      if (sent)
        toast.success(
          `Sent ${sent} appointment request${sent > 1 ? "s" : ""} to doctor${sent > 1 ? "s" : ""}`,
        );
      failed.forEach((f) => toast.error(f.reason?.message || "Some requests failed"));
      setReq({ doctorIds: [], condition: "", notes: "" });
      qc.invalidateQueries({ queryKey: ["my-appointments"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const onSave = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      age: form.age === "" ? undefined : Number(form.age),
    };
    saveProfile.mutate(payload);
  };
  const onRequest = (e) => {
    e.preventDefault();
    if (!req.doctorIds.length) return toast.error("Please select at least one doctor");
    requestAppt.mutate(req);
  };
  const toggleDoctor = (id) =>
    setReq((prev) => ({
      ...prev,
      doctorIds: prev.doctorIds.includes(id)
        ? prev.doctorIds.filter((x) => x !== id)
        : [...prev.doctorIds, id],
    }));

  const requestedStatus = new Map();
  for (const item of appointments) {
    const id = item.doctor?._id;
    const key = statusKeyOf(item);
    if (id && (key === "pending" || key === "approved"))
      requestedStatus.set(String(id), key);
  }
  const doctorList = doctors.data?.data || [];

  return (
    <div className="space-y-6">
      <section className="page-hero relative overflow-hidden rounded-[28px] border border-pine-900/10 bg-white/75 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(26,122,94,0.14),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgba(59,130,246,0.08),_transparent_28%)]" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
            <Activity size={13} /> Patient portal
          </div>
          <PageHeader
            title="Patient Dashboard"
            subtitle={`Welcome, ${user?.name || "Patient"}. Manage your profile and appointments.`}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Requests</p>
                <span className="rounded-xl bg-jade-50 p-2 text-jade-700"><ClipboardList size={16} /></span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-pine-950">{appointments.length}</p>
              <p className="mt-1 text-xs text-pine-700">doctors contacted</p>
            </div>
            <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Approved</p>
                <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700"><CheckCircle2 size={16} /></span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-pine-950">{appointments.filter((a) => statusKeyOf(a) === "approved").length}</p>
              <p className="mt-1 text-xs text-pine-700">ready to connect</p>
            </div>
            <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">Pending</p>
                <span className="rounded-xl bg-amber-50 p-2 text-amber-700"><Clock size={16} /></span>
              </div>
              <p className="mt-3 text-3xl font-semibold text-pine-950">{appointments.filter((a) => statusKeyOf(a) === "pending").length}</p>
              <p className="mt-1 text-xs text-pine-700">awaiting doctor review</p>
            </div>
          </div>
        </div>
      </section>

      <section className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
        <div className="flex items-start gap-3 border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5 sm:p-6">
          <span className="rounded-2xl bg-jade-50 p-2.5 text-jade-700 ring-1 ring-jade-100">
            <UserRound size={20} />
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold text-pine-950">
              My personal information
            </h2>
            <p className="mt-1 text-sm text-pine-700">
              View and update your details.
            </p>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          {me.isLoading ? (
            <div className="skeleton h-56 w-full rounded-2xl" />
          ) : me.error ? (
            <ErrorState error={me.error} onRetry={me.refetch} />
          ) : (
            <form onSubmit={onSave} className="space-y-5">
              <Field label="Full name">
                <input
                  className="input !rounded-xl"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone">
                  <input
                    className="input !rounded-xl"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+880..."
                  />
                </Field>
                <Field label="Age">
                  <input
                    className="input !rounded-xl"
                    type="number"
                    min="0"
                    max="130"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                  />
                </Field>
                <Field label="Gender">
                  <select
                    className="input !rounded-xl"
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value })
                    }
                  >
                    <option value="">Select</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </Field>
                <Field label="Address">
                  <input
                    className="input !rounded-xl"
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="Your address"
                  />
                </Field>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-pine-900/10 bg-mist/50 px-4 py-3 text-sm text-pine-800">
                <Mail size={15} className="shrink-0 text-jade-700" />
                <span className="font-medium">Email:</span> {user?.email}
              </div>
              <div className="flex justify-end border-t border-pine-900/10 pt-5">
                <button
                  className="btn-primary !rounded-xl !px-5 !py-2.5 shadow-lg shadow-pine-900/10"
                  disabled={saveProfile.isPending}
                >
                  {saveProfile.isPending ? "Saving..." : "Save information"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section id="appointment" className="panel scroll-mt-24 overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
        <div className="flex flex-col gap-4 border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="rounded-2xl bg-jade-50 p-2.5 text-jade-700 ring-1 ring-jade-100">
              <Stethoscope size={20} />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-pine-950">
                My Appointment
              </h2>
              <p className="mt-1 text-sm text-pine-700">
                Track the status of every doctor you have requested
                (Approved/Pending/Rejected).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => appt.refetch()}
            disabled={appt.isFetching}
            className="btn-ghost !rounded-xl !px-3 !py-1.5 text-xs"
            title="Refresh status"
          >
            <RefreshCw
              size={14}
              className={appt.isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {appt.isLoading ? (
            <div className="skeleton h-48 w-full rounded-2xl" />
          ) : appt.error ? (
            <ErrorState error={appt.error} onRetry={appt.refetch} />
          ) : (
            <div className="space-y-5">
              {appointments.length ? (
                <div className="grid gap-4 xl:grid-cols-2">
                  {appointments.map((item) => (
                    <AppointmentCard
                      key={item._id || item.id}
                      appointment={item}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center rounded-[24px] border border-dashed border-pine-900/15 bg-mist/30 px-6 py-10 text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-jade-700 shadow-sm ring-1 ring-pine-900/10">
                    <CalendarDays size={22} />
                  </div>
                  <p className="mt-3 font-medium text-pine-950">
                    No appointments yet
                  </p>
                  <p className="mt-1 text-sm text-pine-700">
                    Select one or more doctors below to send your first
                    appointment requests.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
        <div className="flex items-start gap-3 border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5 sm:p-6">
          <span className="rounded-2xl bg-jade-50 p-2.5 text-jade-700 ring-1 ring-jade-100">
            <Send size={20} />
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold text-pine-950">
              Request appointments
            </h2>
            <p className="mt-1 text-sm text-pine-700">
              Select one or more doctors and send appointment requests to each
              of them. You can track every doctor separately above.
            </p>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <form onSubmit={onRequest} className="space-y-5">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-pine-950">
                  Choose doctors
                </p>
                <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-pine-700">
                  {req.doctorIds.length} selected
                </span>
              </div>
              {doctors.isLoading ? (
                <div className="skeleton h-32 w-full rounded-2xl" />
              ) : doctors.error ? (
                <ErrorState error={doctors.error} onRetry={doctors.refetch} />
              ) : doctorList.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-pine-900/15 bg-mist/30 px-4 py-6 text-center text-sm text-pine-700">
                  No doctors are available right now.
                </p>
              ) : (
                <div className="grid max-h-72 gap-3 overflow-y-auto rounded-[24px] border border-pine-900/10 bg-mist/30 p-3 sm:grid-cols-2 xl:grid-cols-3">
                  {doctorList.map((d) => {
                    const activeStatus = requestedStatus.get(String(d._id));
                    const selected = req.doctorIds.includes(d._id);
                    return (
                      <label
                        key={d._id}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition-all ${
                          activeStatus
                            ? "cursor-not-allowed border-pine-900/10 bg-mist/40 opacity-70"
                            : selected
                              ? "border-jade-600 bg-jade-50/60 shadow-sm ring-1 ring-jade-600/20"
                              : "border-pine-900/10 hover:border-jade-500/40 hover:bg-jade-50/40"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 h-4 w-4 shrink-0 accent-jade-600"
                          checked={selected}
                          disabled={!!activeStatus}
                          onChange={() => toggleDoctor(d._id)}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-pine-950">
                            {d.name}
                          </p>
                          <p className="mt-1 truncate text-xs text-pine-700">
                            {d.specialization || "Doctor"}
                            {d.hospital ? ` — ${d.hospital}` : ""}
                          </p>
                        </div>
                        {activeStatus && <StatusBadge status={activeStatus} />}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Condition / reason (optional)">
                <input
                  className="input !rounded-xl"
                  value={req.condition}
                  onChange={(e) => setReq({ ...req, condition: e.target.value })}
                  placeholder="e.g. Fever, checkup"
                />
              </Field>
              <Field label="Notes (optional)">
                <textarea
                  className="input !rounded-xl"
                  rows={2}
                  value={req.notes}
                  onChange={(e) => setReq({ ...req, notes: e.target.value })}
                  placeholder="Any details for the doctors"
                />
              </Field>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pine-900/10 pt-5">
              <p className="text-xs text-pine-700">
                Doctors that already have a pending or approved request are
                disabled.
              </p>
              <button
                className="btn-primary !rounded-xl !px-5 !py-2.5 shadow-lg shadow-pine-900/10"
                disabled={requestAppt.isPending || !req.doctorIds.length}
              >
                <Send size={15} />
                {requestAppt.isPending
                  ? "Sending..."
                  : `Send request${req.doctorIds.length > 1 ? "s" : ""}`}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
