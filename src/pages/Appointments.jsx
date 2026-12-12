import { useState } from 'react';
import { BsCalendar3 } from 'react-icons/bs';
import { FiPlus, FiX } from 'react-icons/fi';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { appointmentsApi } from '../api';
import AppointmentModal from '../components/appointments/AppointmentModal';
import DateBlock from '../components/appointments/DateBlock';
import { EmptyState, ErrorState, Loading } from '../components/ui/States';
import { useApi } from '../hooks/useApi';
import { formatDateTime } from '../utils/format';

const SCOPES = [['upcoming', 'Upcoming'], ['past', 'Past & cancelled'], ['all', 'All']];

/** Buttons that make sense for this appointment's status and time. */
function actionsFor(a) {
  if (!['Pending', 'Confirmed'].includes(a.status)) return [];
  const started = new Date(a.startsAt) <= new Date();
  return [
    a.status === 'Pending' && ['Confirm', 'Confirmed'],
    started && ['Mark completed', 'Completed'],
    ['Cancel', 'Cancelled'],
  ].filter(Boolean);
}

export default function Appointments() {
  const [params, setParams] = useSearchParams();
  const { refreshSummary } = useOutletContext();
  const patient = params.get('patient') || '';
  const [scope, setScope] = useState('upcoming');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = edit
  const [action, setAction] = useState({ busyId: null, error: '' });
  const { data, error, reload } = useApi(
    () => appointmentsApi.list({ scope, patient_id: patient }), [scope, patient],
  );

  const refresh = () => { reload(); refreshSummary(); };

  const setStatus = async (appointment, status) => {
    if (status === 'Cancelled' && !window.confirm(`Cancel the appointment with ${appointment.patientName}?`)) return;
    setAction({ busyId: appointment.id, error: '' });
    try {
      await appointmentsApi.update(appointment.id, { status });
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
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}><FiPlus aria-hidden /> New Appointment</button>
      </div>

      <div className="tabs">
        {SCOPES.map(([value, label]) => (
          <button key={value} type="button" className={scope === value ? 'active' : ''} aria-pressed={scope === value}
            onClick={() => setScope(value)}>{label}</button>
        ))}
        {patient && (
          <button type="button" onClick={() => setParams({})}>
            {data?.appointments[0]?.patientName || 'One patient'} only <FiX aria-label="Clear patient filter" />
          </button>
        )}
      </div>

      {action.error && <div className="alert" role="alert">{action.error}</div>}

      <section className="card">
        {error ? <ErrorState message={error.message} onRetry={reload} />
          : !data ? <Loading />
            : data.appointments.length === 0 ? <EmptyState>No appointments here yet.</EmptyState>
              : (
                <ul className="mini-list appointments">
                  {data.appointments.map((a) => (
                    <li key={a.id}>
                      <DateBlock value={a.startsAt} />
                      <span>
                        <Link to={`/patients/${a.patientId}`}><b>{a.patientName}</b></Link>
                        <small>{formatDateTime(a.startsAt)} · {a.type}</small>
                        {a.notes && <small>{a.notes}</small>}
                      </span>
                      <span className={`badge status-${a.status.toLowerCase()}`}>{a.status}</span>
                      <span className="row-actions">
                        {actionsFor(a).map(([label, status]) => (
                          <button key={status} type="button" className="btn btn-outline" disabled={action.busyId === a.id}
                            onClick={() => setStatus(a, status)}>{label}</button>
                        ))}
                        {actionsFor(a).length > 0 && (
                          <button type="button" className="btn btn-outline" onClick={() => setEditing(a)}>Edit</button>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
      </section>

      {editing && (
        <AppointmentModal appointment={editing.id ? editing : null} patientId={patient} onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }} />
      )}
    </main>
  );
}
