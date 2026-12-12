import { BsCalendar3, BsCpu } from 'react-icons/bs';
import { FiArrowRight, FiCamera, FiUser } from 'react-icons/fi';
import { Link, useOutletContext } from 'react-router-dom';
import DateBlock from '../../components/appointments/DateBlock';
import PredictionResult from '../../components/screening/PredictionResult';
import Card from '../../components/ui/Card';
import { EmptyState, ErrorState, Loading } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { formatTime } from '../../utils/format';

export default function PatientHome() {
  const { user } = useAuth();
  const { summary: { data, error, reload } } = useOutletContext();
  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!data) return <Loading />;

  const stats = [
    { label: 'Skin Screenings', value: data.stats.screenings, icon: BsCpu, to: '/patient/screening' },
    { label: 'Upcoming Appointments', value: data.stats.upcomingAppointments, icon: BsCalendar3, to: '/patient/appointments' },
    { label: 'My Doctor', value: data.doctor ? data.doctor.fullName : 'Not chosen', icon: FiUser, to: '/patient/profile', text: true },
  ];

  return (
    <main className="page">
      <div className="page-head">
        <h1>Welcome, {user.fullName}</h1>
        <Link className="btn btn-primary" to="/patient/screening"><FiCamera aria-hidden /> New skin screening</Link>
      </div>

      {!data.doctor && (
        <div className="notice">
          You have not chosen a doctor yet. <Link to="/patient/profile">Choose one in My Profile</Link> to book
          appointments and let them see your screening results.
        </div>
      )}

      <div className="stats">
        {stats.map(({ label, value, icon: Icon, to, text }) => (
          <Link key={label} to={to} className="card stat">
            <Icon aria-hidden /><span><b className={text ? 'stat-text' : ''}>{value}</b>{label}</span>
          </Link>
        ))}
      </div>

      <div className="cards">
        <Card title="Latest Screening" icon={BsCpu}
          action={<Link className="card-link" to="/patient/screening">All screenings <FiArrowRight aria-hidden /></Link>}>
          {data.latestScreening
            ? <PredictionResult screening={data.latestScreening} />
            : <EmptyState>No screenings yet. Upload a photo to run the AI analysis.</EmptyState>}
        </Card>
        <Card title="Next Appointments" icon={BsCalendar3}
          action={<Link className="card-link" to="/patient/appointments">View All <FiArrowRight aria-hidden /></Link>}>
          {data.upcomingAppointments.length === 0 ? <EmptyState>No upcoming appointments.</EmptyState> : (
            <ul className="mini-list">
              {data.upcomingAppointments.map((a) => (
                <li key={a.id}>
                  <DateBlock value={a.startsAt} />
                  <span><b>{a.doctorName}</b><small>{formatTime(a.startsAt)} · {a.type}</small></span>
                  <span className={`badge status-${a.status.toLowerCase()}`}>{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </main>
  );
}
