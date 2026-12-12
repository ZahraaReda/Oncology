import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { ErrorState, Loading } from './components/ui/States';
import { useAuth } from './context/AuthContext';
import Appointments from './pages/Appointments';
import Dashboard from './pages/Dashboard';
import ForgotPassword from './pages/ForgotPassword';
import Legal from './pages/Legal';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientHome from './pages/patient/PatientHome';
import PatientProfile from './pages/patient/PatientProfile';
import PatientScreening from './pages/patient/PatientScreening';
import Patients from './pages/Patients';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';

/** Where each kind of account lands after logging in. */
export const homeFor = (user) => (user.role === 'patient' ? '/patient' : '/dashboard');

/**
 * private=true:  only logged in users (optionally only one `role`).
 * private=false: only logged out users.
 * Someone on the wrong portal is sent to their own home page.
 */
function Guard({ private: isPrivate, role }) {
  const { user, loading, error, retry } = useAuth();
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (isPrivate && !user) return <Navigate to="/login" replace />;
  if (!isPrivate && user) return <Navigate to={homeFor(user)} replace />;
  if (isPrivate && role && user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}

function Root() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return <Navigate to={user ? homeFor(user) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Guard private={false} />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/terms" element={<Legal title="Terms & Conditions" />} />
      <Route path="/privacy" element={<Legal title="Privacy Policy" />} />

      {/* Doctor portal */}
      <Route element={<Guard private role="doctor" />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/patients/:patientId?" element={<Patients />} />
          <Route path="/appointments" element={<Appointments />} />
        </Route>
      </Route>

      {/* Patient portal */}
      <Route element={<Guard private role="patient" />}>
        <Route element={<AppLayout />}>
          <Route path="/patient" element={<PatientHome />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
          <Route path="/patient/screening" element={<PatientScreening />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
        </Route>
      </Route>

      <Route path="/" element={<Root />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
