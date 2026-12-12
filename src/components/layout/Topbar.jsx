import { useEffect, useRef, useState } from 'react';
import { FiBell, FiChevronDown, FiLogOut, FiSearch } from 'react-icons/fi';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

/** A button that opens a small panel; closes on outside click, Escape or navigation. */
function Dropdown({ label, trigger, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { key } = useLocation();
  useEffect(() => setOpen(false), [key]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.key === 'Escape' || (e.type === 'mousedown' && !ref.current.contains(e.target))) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div className="dropdown" ref={ref}>
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>{trigger}</button>
      {open && <div className="dropdown-panel">{children}</div>}
    </div>
  );
}

export default function Topbar({ notifications, error }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [logoutError, setLogoutError] = useState('');
  const onPatients = pathname.startsWith('/patients');
  const search = onPatients ? params.get('q') || '' : '';
  const count = notifications?.length || 0;

  const onSearch = (e) => {
    const q = e.target.value;
    navigate({ pathname: onPatients ? pathname : '/patients', search: q ? `?q=${encodeURIComponent(q)}` : '' },
      { replace: onPatients });
  };

  return (
    <header className="topbar">
      {user.role === 'doctor' ? (
        <div className="control search">
          <FiSearch className="control-icon" aria-hidden />
          <input type="search" aria-label="Search patients" placeholder="Search patients..." maxLength={80}
            value={search} onChange={onSearch} />
        </div>
      ) : <div className="search" />}

      <Dropdown label={`Notifications (${count})`}
        trigger={<span className="bell"><FiBell />{count > 0 && <b>{count}</b>}</span>}>
        {error && <p>Notifications could not be loaded.</p>}
        {!error && count === 0 && <p>No new notifications.</p>}
        {notifications?.map((n) => <Link key={n.id} to={n.link}>{n.text}</Link>)}
      </Dropdown>

      <Dropdown label="Account menu" trigger={(
        <span className="doctor">
          <Avatar name={user.fullName} size={36} />
          <span><b>{user.fullName}</b><small>{user.specialty}</small></span>
          <FiChevronDown aria-hidden />
        </span>
      )}>
        <p>{user.email}</p>
        <button type="button" onClick={() => logout().catch((e) => setLogoutError(e.message))}>
          <FiLogOut aria-hidden /> Log out
        </button>
        {logoutError && <p className="error-text">{logoutError}</p>}
      </Dropdown>
    </header>
  );
}
