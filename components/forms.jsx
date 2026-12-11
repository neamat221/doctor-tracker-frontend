"use client";
import { useState } from "react";
import { Field } from "./ui";
import { toInputDate } from "@/lib/hooks";

const errMap = (err) =>
  Object.fromEntries((err?.errors || []).map((e) => [e.path, e.message]));

function useForm(initial, onSubmit) {
  const [values, setValues] = useState(initial);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({
    value: values[k] ?? "",
    onChange: (e) => setValues((v) => ({ ...v, [k]: e.target.value })),
    className: "input",
  });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await onSubmit(values);
    } catch (x) {
      setErr(x);
    } finally {
      setBusy(false);
    }
  };
  return { bind, submit, busy, errors: errMap(err) };
}

const Actions = ({ busy, onCancel, label, hideCancel = false }) => (
  <div className="mt-6 flex justify-end gap-2">
    {!hideCancel && (
      <button type="button" className="btn-ghost" onClick={onCancel}>
        Cancel
      </button>
    )}
    <button className="btn-primary" disabled={busy}>
      {busy ? "Saving..." : label}
    </button>
  </div>
);

export function DoctorForm({
  doctor,
  onSubmit,
  onCancel,
  hideCancel = false,
  lockEmail = false,
}) {
  const { bind, submit, busy, errors } = useForm(
    {
      name: doctor?.name || "",
      specialization: doctor?.specialization || "",
      hospital: doctor?.hospital || "",
      phone: doctor?.phone || "",
      email: doctor?.email || "",
    },
    onSubmit,
  );
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Full name" error={errors.name}>
        <input {...bind("name")} required placeholder="Dr. Aisha Rahman" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Specialization" error={errors.specialization}>
          <input
            {...bind("specialization")}
            required
            placeholder="Cardiology"
          />
        </Field>
        <Field label="Hospital" error={errors.hospital}>
          <input {...bind("hospital")} required placeholder="Square Hospital" />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <input {...bind("phone")} required placeholder="+8801712345678" />
        </Field>
        <Field label="Email" error={errors.email}>
          <input
            type="email"
            {...bind("email")}
            required
            readOnly={lockEmail}
            className={`input ${lockEmail ? "bg-mist/60" : ""}`}
            placeholder="name@hospital.com"
          />
        </Field>
      </div>
      <Actions
        busy={busy}
        onCancel={onCancel}
        hideCancel={hideCancel}
        label={doctor ? "Save profile" : "Complete profile"}
      />
    </form>
  );
}

export function PatientForm({ patient, onSubmit, onCancel }) {
  const { bind, submit, busy, errors } = useForm(
    {
      name: patient?.name || "",
      age: patient?.age ?? "",
      gender: patient?.gender || "female",
      condition: patient?.condition || "",
      phone: patient?.phone || "",
      admittedAt: toInputDate(patient?.admittedAt) || toInputDate(new Date()),
      notes: patient?.notes || "",
    },
    onSubmit,
  );
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Full name" error={errors.name}>
        <input {...bind("name")} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Age" error={errors.age}>
          <input type="number" min="0" max="130" {...bind("age")} required />
        </Field>
        <Field label="Gender" error={errors.gender}>
          <select {...bind("gender")}>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Condition" error={errors.condition}>
          <input {...bind("condition")} required placeholder="Hypertension" />
        </Field>
        <Field label="Phone (optional)" error={errors.phone}>
          <input {...bind("phone")} />
        </Field>
        <Field label="Admitted on" error={errors.admittedAt}>
          <input type="date" {...bind("admittedAt")} />
        </Field>
      </div>
      <Field label="Notes (optional)" error={errors.notes}>
        <textarea rows={3} {...bind("notes")} />
      </Field>
      <Actions
        busy={busy}
        onCancel={onCancel}
        label={patient ? "Save changes" : "Add patient"}
      />
    </form>
  );
}

export function RecordForm({ onSubmit, onCancel }) {
  const { bind, submit, busy, errors } = useForm(
    {
      diagnosis: "",
      prescription: "",
      notes: "",
      visitAt: toInputDate(new Date()),
    },
    onSubmit,
  );
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Diagnosis" error={errors.diagnosis}>
        <input {...bind("diagnosis")} required placeholder="Diagnosis" />
      </Field>
      <Field label="Prescription (optional)" error={errors.prescription}>
        <textarea
          rows={3}
          {...bind("prescription")}
          placeholder="Prescription details"
        />
      </Field>
      <Field label="Notes (optional)" error={errors.notes}>
        <textarea rows={3} {...bind("notes")} placeholder="Clinical notes" />
      </Field>
      <Field label="Visit date" error={errors.visitAt}>
        <input type="date" {...bind("visitAt")} />
      </Field>
      <Actions busy={busy} onCancel={onCancel} label="Save record" />
    </form>
  );
}
