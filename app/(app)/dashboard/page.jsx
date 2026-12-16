"use client";
import { useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import {
  Stethoscope,
  Users,
  UserPlus,
  Activity,
  Building2,
  Phone,
  Mail,
  Sparkles,
  Clock3,
  CheckCircle2,
  XCircle,
  CalendarDays,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { PageHeader, ErrorState, Badge } from "@/components/ui";
import { DoctorForm } from "@/components/forms";

const COLORS = [
  "#1f7a68",
  "#e9b44c",
  "#245a52",
  "#7cc4b0",
  "#c97b4a",
  "#8aa39d",
];
const short = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

function Stat({ icon: Icon, label, value, loading }) {
  return (
    <div className="stat-tile rounded-2xl border border-pine-900/10 bg-white/80 p-4 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">
          {label}
        </p>
        <span className="rounded-xl bg-jade-50 p-2 text-jade-700">
          <Icon size={16} />
        </span>
      </div>
      {loading ? (
        <div className="skeleton mt-4 h-8 w-20 rounded-xl" />
      ) : (
        <p className="mt-4 font-display text-3xl font-semibold text-pine-950">
          {value}
        </p>
      )}
    </div>
  );
}

function Card({ title, children, className = "" }) {
  return (
    <section
      className={`panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)] ${className}`}
    >
      <div className="border-b border-pine-900/10 bg-gradient-to-b from-mist/70 to-white px-5 py-4">
        <h2 className="font-display text-lg font-semibold text-pine-950">
          {title}
        </h2>
      </div>
      <div className="p-4 sm:p-5">
        <div className="h-64">{children}</div>
      </div>
    </section>
  );
}

const Empty = () => (
  <div className="grid h-full place-items-center text-center text-sm text-pine-700">
    <div>
      <CalendarDays size={22} className="mx-auto mb-2 text-pine-700/50" />
      No data for this period yet
    </div>
  </div>
);

export default function Dashboard() {
  const qc = useQueryClient();
  const [days, setDays] = useState(30);
  const [ptab, setPtab] = useState("");
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard", days],
    queryFn: () => api.get("/dashboard", { days }),
    placeholderData: keepPreviousData,
  });
  const me = useQuery({ queryKey: ["me"], queryFn: () => api.get("/auth/me") });
  const isDoctor = (data?.role || me.data?.user?.role) === "doctor";
  const profile = useQuery({
    queryKey: ["my-doctor-profile"],
    queryFn: () => api.get("/doctors/me/profile"),
    enabled: isDoctor,
  });
  const saveProfile = useMutation({
    mutationFn: (v) => api.put("/doctors/me/profile", v),
    onSuccess: () => {
      toast.success("Profile saved");
      qc.invalidateQueries({ queryKey: ["my-doctor-profile"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => toast.error(e.message),
  });
  const patients = useQuery({
    queryKey: ["dash-patients", ptab],
    queryFn: () => api.get("/patients", { limit: 10, appointmentStatus: ptab || undefined }),
    enabled: isDoctor,
    placeholderData: keepPreviousData,
  });
  const setStatus = useMutation({
    mutationFn: ({ id, appointmentStatus }) => api.patch(`/patients/${id}/status`, { appointmentStatus }),
    onSuccess: () => { toast.success("Appointment status updated"); qc.invalidateQueries({ queryKey: ["dash-patients"] }); qc.invalidateQueries({ queryKey: ["patients"] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); },
    onError: (e) => toast.error(e.message),
  });
  const t = data?.totals;

  return (
    <div className="space-y-6">
      <section className="page-hero relative overflow-hidden rounded-[28px] border border-pine-900/10 bg-white/75 p-6 shadow-[0_20px_60px_-30px_rgba(18,53,42,0.35)] sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(26,122,94,0.16),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgba(217,164,65,0.12),_transparent_28%)]" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-jade-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-jade-800">
            <Sparkles size={13} /> {isDoctor ? "Clinical command center" : "Executive analytics"}
          </div>
          <PageHeader
            title="Dashboard"
            subtitle={
              isDoctor
                ? "Your own patients and appointments overview"
                : "How doctors and patients are trending across your network"
            }
          >
            <div className="inline-flex items-center gap-2 rounded-xl border border-pine-900/10 bg-white px-3 py-1.5 shadow-sm">
              <CalendarDays size={15} className="text-jade-700" />
              <select
                className="input !w-auto !border-0 !bg-transparent !px-0 !py-1 !shadow-none"
                value={days}
                onChange={(e) => setDays(+e.target.value)}
                aria-label="Date range"
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>
          </PageHeader>
          {!error && (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {!isDoctor && (
                <Stat icon={Stethoscope} label="Total doctors" value={t?.doctors} loading={isLoading} />
              )}
              <Stat icon={Users} label={isDoctor ? "My patients" : "Total patients"} value={t?.patients} loading={isLoading} />
              <Stat icon={UserPlus} label={`New patients (${days}d)`} value={t?.newPatients} loading={isLoading} />
              {!isDoctor && (
                <Stat icon={Activity} label="Patients per doctor" value={t?.avgPerDoctor} loading={isLoading} />
              )}
            </div>
          )}
        </div>
      </section>

      {error ? (
        <div className="panel rounded-[28px] border border-pine-900/10">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <div className="space-y-6">
          {isDoctor && (
            <section className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
              <div className="flex flex-col gap-4 border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="rounded-2xl bg-jade-50 p-2.5 text-jade-700 ring-1 ring-jade-100">
                    <Stethoscope size={18} />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-pine-950">
                      My doctor details
                    </h2>
                    <p className="mt-1 text-sm text-pine-700">
                      Complete/update your profile and submit for admin approval.
                    </p>
                  </div>
                </div>
                <span
                  className={`status-pill inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset ${me.data?.user?.status === "approved" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : me.data?.user?.status === "rejected" ? "bg-red-50 text-red-700 ring-red-200" : "bg-amber-50 text-amber-800 ring-amber-200"}`}
                >
                  {me.data?.user?.status || "pending"}
                </span>
              </div>
              <div className="p-5 sm:p-6">
                {profile.isLoading ? (
                  <div className="skeleton h-56 w-full rounded-2xl" />
                ) : (
                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-[24px] border border-pine-900/10 bg-mist/40 p-5">
                      <p className="mb-4 text-sm font-semibold text-pine-950">
                        Current details
                      </p>
                      <div className="space-y-3 text-sm">
                        <div className="rounded-2xl border border-pine-900/10 bg-white/70 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">
                            Name
                          </p>
                          <p className="mt-1.5 text-pine-950">
                            {profile.data?.data?.name ||
                              me.data?.user?.name ||
                              "-"}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-pine-900/10 bg-white/70 p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">
                            Specialization
                          </p>
                          <div className="mt-2">
                            {profile.data?.data?.specialization ? (
                              <Badge>{profile.data.data.specialization}</Badge>
                            ) : (
                              "-"
                            )}
                          </div>
                        </div>
                        {[
                          [Building2, "Hospital", profile.data?.data?.hospital],
                          [Phone, "Phone", profile.data?.data?.phone],
                          [Mail, "Email", profile.data?.data?.email || me.data?.user?.email || "-"],
                        ].map(([Icon, label, value]) => (
                          <div key={label} className="flex items-start gap-3 rounded-2xl border border-pine-900/10 bg-white/70 p-3">
                            <span className="rounded-xl bg-jade-50 p-2 text-jade-700">
                              <Icon size={15} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine-700">
                                {label}
                              </p>
                              <p className="mt-1.5 break-words text-pine-950">{value || "-"}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-[24px] border border-pine-900/10 bg-white p-5 shadow-sm">
                      <p className="mb-4 text-sm font-semibold text-pine-950">
                        {profile.data?.data
                          ? "Update profile"
                          : "Complete profile"}
                      </p>
                      <DoctorForm
                        doctor={
                          profile.data?.data || {
                            name: me.data?.user?.name || "",
                            email: me.data?.user?.email || "",
                          }
                        }
                        lockEmail
                        hideCancel
                        onSubmit={(v) => saveProfile.mutateAsync(v)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {isDoctor && (
            <section className="panel overflow-hidden rounded-[28px] border border-pine-900/10 shadow-[0_16px_50px_-32px_rgba(18,53,42,0.35)]">
              <div className="flex flex-col gap-4 border-b border-pine-900/10 bg-gradient-to-b from-mist/80 to-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-pine-950">Patient Management</h2>
                  <p className="mt-1 text-sm text-pine-700">View and manage appointment requests from your patients.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[['', 'All Patients', Users], ['approved', 'Approved', CheckCircle2], ['pending', 'Pending', Clock3]].map(([val, label, Icon]) => (
                    <button key={label} onClick={() => setPtab(val)} aria-pressed={ptab === val}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${ptab === val ? 'bg-pine-950 text-white shadow-md shadow-pine-900/10' : 'bg-white text-pine-700 ring-1 ring-pine-900/10 hover:bg-jade-50 hover:text-jade-800'}`}>
                      <Icon size={15} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px]">
                  <thead className="bg-mist/70"><tr><th className="th">Patient</th><th className="th">Condition</th><th className="th">Admitted</th><th className="th">Status</th><th className="th text-right">Action</th></tr></thead>
                  <tbody className="divide-y divide-pine-900/10 bg-white">
                    {patients.isLoading ? Array.from({length:4}).map((_,i)=><tr key={i}><td className="td" colSpan={5}><div className="skeleton h-5 w-full rounded-xl" /></td></tr>)
                    : (patients.data?.data || []).length === 0 ? <tr><td className="td text-pine-700" colSpan={5}>No patients found.</td></tr>
                    : (patients.data?.data || []).map((p) => (
                      <tr key={p._id} className="transition-colors hover:bg-jade-50/30">
                        <td className="td">
                          <div className="flex items-center gap-3">
                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-mist text-xs font-semibold text-pine-800 ring-1 ring-pine-900/10">
                              {p.name?.split(" ").slice(0, 2).map((n) => n[0]).join("")}
                            </div>
                            <div>
                              <div className="font-semibold text-pine-950">{p.name}</div>
                              <div className="mt-0.5 text-xs text-pine-700 capitalize">{p.age} / {p.gender}{p.phone ? ` ? ${p.phone}` : ''}</div>
                            </div>
                          </div>
                        </td>
                        <td className="td"><Badge>{p.condition}</Badge></td>
                        <td className="td whitespace-nowrap text-pine-700">{new Date(p.admittedAt).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</td>
                        <td className="td">
                          <span className={`status-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${p.appointmentStatus === 'approved' ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : p.appointmentStatus === 'rejected' ? 'bg-red-50 text-red-700 ring-red-200' : 'bg-amber-50 text-amber-800 ring-amber-200'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${p.appointmentStatus === 'approved' ? 'bg-emerald-500' : p.appointmentStatus === 'rejected' ? 'bg-red-500' : 'bg-amber-500'}`} />
                            {p.appointmentStatus || 'pending'}
                          </span>
                        </td>
                        <td className="td"><div className="flex justify-end gap-2">
                          {p.appointmentStatus !== 'approved' && <button className="btn-primary !rounded-xl !px-3 !py-1.5 text-xs" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: 'approved' })}><CheckCircle2 size={13} /> Approve</button>}
                          {p.appointmentStatus !== 'rejected' && p.appointmentStatus !== 'approved' && <button className="btn-ghost !rounded-xl !px-3 !py-1.5 text-xs hover:!bg-red-50 hover:!text-red-700" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: 'rejected' })}><XCircle size={13} /> Reject</button>}
                          {p.appointmentStatus === 'approved' && <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><CheckCircle2 size={13} /> Approved</span>}
                          {p.appointmentStatus === 'rejected' && <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600"><XCircle size={13} /> Rejected</span>}
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine-700">Insights</p>
              <h2 className="font-display text-2xl font-semibold text-pine-950">Trends &amp; distribution</h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-pine-700 ring-1 ring-pine-900/10">
              <CalendarDays size={13} /> Last {days} days
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Patients admitted over time" className="lg:col-span-2">
              <ResponsiveContainer>
                <AreaChart
                  data={data?.patientsOverTime || []}
                  margin={{ left: -20, right: 8 }}
                >
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#1f7a68"
                        stopOpacity={0.35}
                      />
                      <stop offset="100%" stopColor="#1f7a68" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#12332f1a"
                  />
                  <XAxis
                    dataKey="date"
                    tickFormatter={short}
                    fontSize={12}
                    tickLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    allowDecimals={false}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip labelFormatter={short} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Patients"
                    stroke="#1f7a68"
                    strokeWidth={2}
                    fill="url(#g)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
            <Card title="Common conditions">
              {data?.conditions?.length ? (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={data.conditions}
                      dataKey="count"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={2}
                    >
                      {data.conditions.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Empty />
              )}
            </Card>
            {!isDoctor && (
              <>
                <Card
                  title="Patients per doctor (top 8)"
                  className="lg:col-span-2"
                >
                  {data?.patientsPerDoctor?.length ? (
                    <ResponsiveContainer>
                      <BarChart
                        data={data.patientsPerDoctor}
                        layout="vertical"
                        margin={{ left: 10, right: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          horizontal={false}
                          stroke="#12332f1a"
                        />
                        <XAxis
                          type="number"
                          allowDecimals={false}
                          fontSize={12}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={120}
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          name="Patients"
                          fill="#1f7a68"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Empty />
                  )}
                </Card>
                <Card title="Doctors by specialization">
                  {data?.specializations?.length ? (
                    <ResponsiveContainer>
                      <BarChart
                        data={data.specializations}
                        margin={{ left: -20, right: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#12332f1a"
                        />
                        <XAxis
                          dataKey="name"
                          fontSize={11}
                          tickLine={false}
                          interval={0}
                          angle={-35}
                          textAnchor="end"
                          height={70}
                        />
                        <YAxis
                          allowDecimals={false}
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          name="Doctors"
                          fill="#e9b44c"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Empty />
                  )}
                </Card>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
