import { BsCalendar3, BsHouseDoorFill, BsPeopleFill } from 'react-icons/bs';
import { FiCamera, FiUser } from 'react-icons/fi';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Brand from '../ui/Brand';

// Add new pages here. Each portal has its own menu.
const DOCTOR_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: BsHouseDoorFill },
  { to: '/appointments', label: 'My Appointments', icon: BsCalendar3 },
  { to: '/patients', label: 'My Patients', icon: BsPeopleFill },
];
const PATIENT_LINKS = [
  { to: '/patient', label: 'Dashboard', icon: BsHouseDoorFill, end: true },
  { to: '/patient/screening', label: 'Skin Screening', icon: FiCamera },
  { to: '/patient/appointments', label: 'My Appointments', icon: BsCalendar3 },
  { to: '/patient/profile', label: 'My Profile', icon: FiUser },
];

export default function Sidebar() {
  const { user } = useAuth();
  const links = user.role === 'patient' ? PATIENT_LINKS : DOCTOR_LINKS;
  return (
    <aside className="sidebar">
      <Brand />
      <nav>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}><Icon aria-hidden /> <span>{label}</span></NavLink>
        ))}
      </nav>
      <div className="sidebar-art">
        <img src="/art/ribbon.jpg" alt="" />
        <p>Together<br />for a healthier tomorrow</p>
        <img src="/art/leaves.jpg" alt="" />
      </div>
    </aside>
  );
}
