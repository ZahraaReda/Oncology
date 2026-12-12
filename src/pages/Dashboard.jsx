import { BsCalendar3, BsPeopleFill } from 'react-icons/bs';
import { FiAlertTriangle, FiArrowRight } from 'react-icons/fi';
import { Link, useOutletContext } from 'react-router-dom';
import DateBlock from '../components/appointments/DateBlock';
import Avatar from '../components/ui/Avatar';
import Card from '../components/ui/Card';
import { EmptyState, ErrorState, Loading } from '../components/ui/States';
import { useAuth } from '../context/AuthContext';
import { formatTime } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const { summary: { data, error, reload } } = useOutletContext();
  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!data) return <Loading />;

  const stats = [
    { label: 'My Patients', value: data.stats.patients, icon: BsPeopleFill, to: '/patients' },
    { label: 'Upcoming Appointments', value: data.stats.upcomingAppointments, icon: BsCalendar3, to: '/appointments' },
    { label: 'High Risk Patients', value: data.stats.highRisk, icon: FiAlertTriangle, to: '/patients?risk=High' },
  ];

  return (
    <main className="page">
      <div className="page-head"><h1>Welcome, {user.fullName}</h1></div>
      <div className="stats">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="card stat">
            <Icon aria-hidden /><span><b>{value}</b>{label}</span>
          </Link>
        ))}
      </div>
      <div className="cards">
        <Card title="Next Appointments" icon={BsCalendar3}
          action={<Link className="card-link" to="/appointments">View All <FiArrowRight aria-hidden /></Link>}>
          {data.upcomingAppointments.length === 0 ? <EmptyState>No upcoming appointments.</EmptyState> : (
            <ul className="mini-list">
              {data.upcomingAppointments.map((a) => (
                <li key={a.id}>
                  <DateBlock value={a.startsAt} />
                  <span>
                    <Link to={`/patients/${a.patientId}`}><b>{a.patientName}</b></Link>
                    <small>{formatTime(a.startsAt)} · {a.type}</small>
                  </span>
                  <span className={`badge status-${a.status.toLowerCase()}`}>{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="High Risk Patients" icon={FiAlertTriangle}>
          {data.highRiskPatients.length === 0 ? <EmptyState>No high risk patients.</EmptyState> : (
            <ul className="mini-list">
              {data.highRiskPatients.map((p) => (
                <li key={p.id}>
                  <Avatar name={p.name} src={p.photoUrl} />
                  <span><Link to={`/patients/${p.id}`}><b>{p.name}</b></Link><small>{p.code} • {p.age} years</small></span>
                  <span className="badge risk-high">High Risk</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </main>
  );
}
