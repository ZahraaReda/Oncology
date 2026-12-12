import { useLocation, Outlet } from 'react-router-dom';
import { dashboardApi, patientApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import ErrorBoundary from '../ui/ErrorBoundary';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  const { pathname } = useLocation();
  // Shared with the bell icon; pages call refreshSummary() after changing data.
  const { user } = useAuth();
  const summary = useApi(user.role === 'patient' ? patientApi.dashboard : dashboardApi.get, [pathname, user.role]);

  return (
    <div className="shell">
      <Sidebar />
      <div className="shell-main">
        <Topbar notifications={summary.data?.notifications} error={summary.error} />
        <ErrorBoundary key={pathname.split('/')[1]}>
          <Outlet context={{ summary, refreshSummary: summary.reload }} />
        </ErrorBoundary>
      </div>
    </div>
  );
}
