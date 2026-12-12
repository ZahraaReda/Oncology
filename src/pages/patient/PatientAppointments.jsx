import { useState } from 'react';
import { BsCalendar3 } from 'react-icons/bs';
import { FiPlus } from 'react-icons/fi';
import { Link, useOutletContext } from 'react-router-dom';
import { patientApi } from '../../api';
import DateBlock from '../../components/appointments/DateBlock';
import Field from '../../components/ui/Field';
import Modal from '../../components/ui/Modal';
import { EmptyState, ErrorState, Loading } from '../../components/ui/States';
import { useApi } from '../../hooks/useApi';
import { useForm } from '../../hooks/useForm';
import { formatDateTime } from '../../utils/format';

const SCOPES = [['upcoming', 'Upcoming'], ['past', 'Past & cancelled'], ['all', 'All']];
const TYPES = ['Consultation', 'Follow-up', 'Screening', 'Procedure'];

function BookingForm({ appointment, onSaved }) {
  const { message, busy, bind, submit } = useForm(
    { startsAt: appointment?.startsAt || '', type: appointment?.type || 'Consultation', notes: appointment?.notes || '' },
    (v) => ({
      startsAt: !v.startsAt ? 'Choose a date and time.'
        : v.startsAt !== appointment?.startsAt && new Date(v.startsAt) < new Date() ? 'Choose a time in the future.' : undefined,
    }),
    async (v) => {
      if (appointment) await patientApi.changeAppointment(appointment.id, { startsAt: v.startsAt, notes: v.notes });
      else await patientApi.book(v);
      onSaved();
    },
  );
  return (
    <form onSubmit={submit} noValidate className="form-grid">
      {message && <div className="alert wide" role="alert">{message}</div>}
      <Field label="Date and time" type="datetime-local" max="2100-12-31T23:59" {...bind('startsAt')} />
      <Field label="Type" type="select" disabled={Boolean(appointment)} {...bind('type')}>
        {TYPES.map((t) => <option key={t}>{t}</option>)}
      </Field>
      <div className="wide"><Field label="Notes for the doctor (optional)" type="textarea" maxLength={500} {...bind('notes')} /></div>
      {appointment && <small className="hint wide">A rescheduled appointment needs your doctor's confirmation again.</small>}
      <button className="btn btn-primary wide" disabled={busy}>{busy ? 'Saving…' : appointment ? 'Reschedule' : 'Request appointment'}</button>
    </form>
  );
}

export default function PatientAppointments() {
  const { summary, refreshSummary } = useOutletContext();
  const [scope, setScope] = useState('upcoming');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = reschedule
  const [action, setAction] = useState({ busyId: null, error: '' });
  const { data, error, reload } = useApi(() => patientApi.appointments({ scope }), [scope]);
  const noDoctor = summary.data && !summary.data.doctor;

  const refresh = () => { reload(); refreshSummary(); };
  const cancel = async (a) => {
    if (!window.confirm(`Cancel your ${a.type.toLowerCase()} with ${a.doctorName}?`)) return;
    setAction({ busyId: a.id, error: '' });
    try {
      await patientApi.changeAppointment(a.id, { status: 'Cancelled' });
      setAction({ busyId: null, error: '' });
      refresh();
    } catch (e) {
      setAction({ busyId: null, error: e.message });
    }
  };

  return (
    <main className="page">
      <div className="page-head">
        <h1><BsCalendar3 aria-hidden /> My Appointments</h1>
        <button type="button" className="btn btn-primary" disabled={noDoctor} onClick={() => setEditing({})}>
          <FiPlus aria-hidden /> Book Appointment
        </button>
      </div>
      {noDoctor && <div className="notice">Choose your doctor in <Link to="/patient/profile">My Profile</Link> before booking.</div>}

      <div className="tabs">
        {SCOPES.map(([value, label]) => (
          <button key={value} type="button" className={scope === value ? 'active' : ''} aria-pressed={scope === value}
            onClick={() => setScope(value)}>{label}</button>
        ))}
      </div>
      {action.error && <div className="alert" role="alert">{action.error}</div>}

      <section className="card">
        {error ? <ErrorState message={error.message} onRetry={reload} />
          : !data ? <Loading />
            : data.appointments.length === 0 ? <EmptyState>No appointments here yet.</EmptyState> : (
              <ul className="mini-list appointments">
                {data.appointments.map((a) => {
                  const active = ['Pending', 'Confirmed'].includes(a.status);
                  return (
                    <li key={a.id}>
                      <DateBlock value={a.startsAt} />
                      <span>
                        <b>{a.doctorName}</b>
                        <small>{formatDateTime(a.startsAt)} · {a.type}</small>
                        {a.notes && <small>{a.notes}</small>}
                      </span>
                      <span className={`badge status-${a.status.toLowerCase()}`}>{a.status}</span>
                      {active && (
                        <span className="row-actions">
                          <button type="button" className="btn btn-outline" onClick={() => setEditing(a)}>Reschedule</button>
                          <button type="button" className="btn btn-outline" disabled={action.busyId === a.id} onClick={() => cancel(a)}>Cancel</button>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
      </section>

      {editing && (
        <Modal title={editing.id ? 'Reschedule Appointment' : 'Book Appointment'} onClose={() => setEditing(null)}>
          <BookingForm appointment={editing.id ? editing : null} onSaved={() => { setEditing(null); refresh(); }} />
        </Modal>
      )}
    </main>
  );
}
