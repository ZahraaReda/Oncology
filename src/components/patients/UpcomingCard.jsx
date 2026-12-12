import { BsCalendar3 } from 'react-icons/bs';
import { FiArrowRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { formatTime } from '../../utils/format';
import DateBlock from '../appointments/DateBlock';
import Card from '../ui/Card';
import { EmptyState } from '../ui/States';

export default function UpcomingCard({ patientId, appointments }) {
  return (
    <Card title="Upcoming Appointments" icon={BsCalendar3}
      action={<Link className="card-link" to={`/appointments?patient=${patientId}`}>View All <FiArrowRight aria-hidden /></Link>}>
      {appointments.length === 0 ? <EmptyState>No upcoming appointments.</EmptyState> : (
        <ul className="mini-list">
          {appointments.map((a) => (
            <li key={a.id}>
              <DateBlock value={a.startsAt} />
              <span><b>{formatTime(a.startsAt)}</b><small>{a.type}</small></span>
              <span className={`badge status-${a.status.toLowerCase()}`}>{a.status}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
