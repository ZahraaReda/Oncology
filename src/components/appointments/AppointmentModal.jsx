import { appointmentsApi, patientsApi } from '../../api';
import { useApi } from '../../hooks/useApi';
import { useForm } from '../../hooks/useForm';
import Field from '../ui/Field';
import Modal from '../ui/Modal';
import { EmptyState, ErrorState, Loading } from '../ui/States';

const TYPES = ['Consultation', 'Follow-up', 'Screening', 'Procedure'];

function AppointmentForm({ appointment, patients, patientId, onSaved }) {
  const { message, busy, bind, submit } = useForm(
    {
      patientId: appointment?.patientId || patientId || '',
      startsAt: appointment?.startsAt || '',
      type: appointment?.type || 'Consultation',
      notes: appointment?.notes || '',
    },
    (v) => ({
      patientId: v.patientId ? undefined : 'Choose a patient.',
      startsAt: !v.startsAt ? 'Choose a date and time.'
        : v.startsAt !== appointment?.startsAt && new Date(v.startsAt) < new Date() ? 'Choose a time in the future.' : undefined,
    }),
    async (v) => {
      if (appointment) await appointmentsApi.update(appointment.id, { startsAt: v.startsAt, type: v.type, notes: v.notes });
      else await appointmentsApi.create({ ...v, patientId: v.patientId });
      onSaved();
    },
  );

  return (
    <form onSubmit={submit} noValidate className="form-grid">
      {message && <div className="alert wide" role="alert">{message}</div>}
      <Field label="Patient" type="select" disabled={Boolean(appointment)} {...bind('patientId')}>
        <option value="">Choose…</option>
        {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
      </Field>
      <Field label="Date and time" type="datetime-local" max="2100-12-31T23:59" {...bind('startsAt')} />
      <Field label="Type" type="select" {...bind('type')}>
        {TYPES.map((t) => <option key={t}>{t}</option>)}
      </Field>
      <Field label="Notes (optional)" type="textarea" maxLength={500} {...bind('notes')} />
      <button className="btn btn-primary wide" disabled={busy}>{busy ? 'Saving…' : 'Save appointment'}</button>
    </form>
  );
}

/** Create a new appointment, or reschedule/edit when `appointment` is given. */
export default function AppointmentModal({ appointment, patientId, onClose, onSaved }) {
  const { data, error, reload } = useApi(() => patientsApi.list());
  return (
    <Modal title={appointment ? 'Edit Appointment' : 'New Appointment'} onClose={onClose}>
      {error ? <ErrorState message={error.message} onRetry={reload} />
        : !data ? <Loading />
          : data.patients.length === 0 ? <EmptyState>Add a patient first (My Patients → Add Patient).</EmptyState>
            : <AppointmentForm appointment={appointment} patientId={patientId} patients={data.patients} onSaved={onSaved} />}
    </Modal>
  );
}
