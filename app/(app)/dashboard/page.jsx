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
    <div className="panel flex items-center gap-4 p-5">
      <div className="grid h-11 w-11 place-items-center rounded-lg bg-jade-50 text-jade-700">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm text-pine-700">{label}</p>
        {loading ? (
          <div className="skeleton mt-1 h-7 w-16" />
        ) : (
          <p className="font-display text-3xl font-semibold">{value}</p>
        )}
      </div>
    </div>
  );
}

function Card({ title, children, className = "" }) {
  return (
    <section className={`panel p-5 ${className}`}>
      <h2 className="mb-4 font-display text-lg font-semibold">{title}</h2>
      <div className="h-64">{children}</div>
    </section>
  );
}

const Empty = () => (
  <div className="grid h-full place-items-center text-sm text-pine-700">
    No data for this period yet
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
    <>
      <PageHeader
        title="Dashboard"
        subtitle={
          isDoctor
            ? "Your own patients and appointments overview"
            : "How doctors and patients are trending across your network"
        }
      >
        <select
          className="input !w-auto"
          value={days}
          onChange={(e) => setDays(+e.target.value)}
          aria-label="Date range"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </PageHeader>
      {error ? (
        <div className="panel">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : (
        <div className="space-y-6">
          {isDoctor && (
            <section className="panel p-6">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold text-pine-950">
                    My doctor details
                  </h2>
                  <p className="mt-1 text-sm text-pine-700">
                    Complete/update your profile and submit for admin approval.
                  </p>
                </div>
                <span
                  className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium capitalize ${me.data?.user?.status === "approved" ? "bg-jade-50 text-jade-700" : me.data?.user?.status === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}
                >
                  {me.data?.user?.status || "pending"}
                </span>
              </div>
              {profile.isLoading ? (
                <div className="skeleton h-56 w-full" />
              ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-xl border border-pine-900/10 bg-mist/40 p-4">
                    <p className="mb-4 text-sm font-medium text-pine-900">
                      Current details
                    </p>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-xs font-semibold text-pine-700">
                          Name
                        </p>
                        <p className="mt-1">
                          {profile.data?.data?.name ||
                            me.data?.user?.name ||
                            "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-pine-700">
                          Specialization
                        </p>
                        <div className="mt-1">
                          {profile.data?.data?.specialization ? (
                            <Badge>{profile.data.data.specialization}</Badge>
                          ) : (
                            "-"
                          )}
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Building2 size={15} className="mt-0.5 text-pine-700" />
                        <div>
                          <p className="text-xs font-semibold text-pine-700">
                            Hospital
                          </p>
                          <p className="mt-1">
                            {profile.data?.data?.hospital || "-"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone size={15} className="mt-0.5 text-pine-700" />
                        <div>
                          <p className="text-xs font-semibold text-pine-700">
                            Phone
                          </p>
                          <p className="mt-1">
                            {profile.data?.data?.phone || "-"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mail size={15} className="mt-0.5 text-pine-700" />
                        <div>
                          <p className="text-xs font-semibold text-pine-700">
                            Email
                          </p>
                          <p className="mt-1 break-all">
                            {profile.data?.data?.email ||
                              me.data?.user?.email ||
                              "-"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="mb-4 text-sm font-medium text-pine-900">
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
            </section>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {!isDoctor && (
              <Stat icon={Stethoscope} label="Total doctors" value={t?.doctors} loading={isLoading} />
            )}
            <Stat icon={Users} label={isDoctor ? "My patients" : "Total patients"} value={t?.patients} loading={isLoading} />
            <Stat icon={UserPlus} label={`New patients (${days}d)`} value={t?.newPatients} loading={isLoading} />
            {!isDoctor && (
              <Stat icon={Activity} label="Patients per doctor" value={t?.avgPerDoctor} loading={isLoading} />
            )}
          </div>

          {isDoctor && (
            <section className="panel">
              <div className="flex flex-col gap-3 border-b border-pine-900/10 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold text-pine-950">Patient Management</h2>
                  <p className="mt-1 text-sm text-pine-700">View and manage appointment requests from your patients.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[['','All Patients'],['approved','Approved'],['pending','Pending']].map(([val,label]) => (
                    <button key={label} onClick={() => setPtab(val)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${ptab === val ? 'bg-pine-900 text-white' : 'bg-mist text-pine-800 hover:bg-pine-900/10'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px]">
                  <thead className="bg-mist/60"><tr><th className="th">Patient</th><th className="th">Condition</th><th className="th">Admitted</th><th className="th">Status</th><th className="th text-right">Action</th></tr></thead>
                  <tbody className="divide-y divide-pine-900/10">
                    {patients.isLoading ? Array.from({length:4}).map((_,i)=><tr key={i}><td className="td" colSpan={5}><div className="skeleton h-5 w-full" /></td></tr>)
                    : (patients.data?.data || []).length === 0 ? <tr><td className="td text-pine-700" colSpan={5}>No patients found.</td></tr>
                    : (patients.data?.data || []).map((p) => (
                      <tr key={p._id} className="hover:bg-mist/50">
                        <td className="td"><div className="font-medium">{p.name}</div><div className="text-xs text-pine-700 capitalize">{p.age} / {p.gender}{p.phone ? ` ? ${p.phone}` : ''}</div></td>
                        <td className="td"><Badge>{p.condition}</Badge></td>
                        <td className="td whitespace-nowrap">{new Date(p.admittedAt).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</td>
                        <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${p.appointmentStatus === 'approved' ? 'bg-green-100 text-green-700' : p.appointmentStatus === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{p.appointmentStatus || 'pending'}</span></td>
                        <td className="td"><div className="flex justify-end gap-2">
                          {p.appointmentStatus !== 'approved' && <button className="btn-primary !px-3 !py-1.5 text-xs" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: 'approved' })}>Approve</button>}
                          {p.appointmentStatus !== 'rejected' && p.appointmentStatus !== 'approved' && <button className="btn-ghost !px-3 !py-1.5 text-xs" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: p._id, appointmentStatus: 'rejected' })}>Reject</button>}
                          {p.appointmentStatus === 'approved' && <span className="text-xs font-medium text-green-700">Approved</span>}
                          {p.appointmentStatus === 'rejected' && <span className="text-xs font-medium text-red-600">Rejected</span>}
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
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
    </>
  );
}
