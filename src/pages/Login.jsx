import { FiHeart, FiLock, FiLogIn, FiMail } from 'react-icons/fi';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../api';
import AuthLayout from '../components/auth/AuthLayout';
import SocialButtons from '../components/auth/SocialButtons';
import Field from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';
import { emailError } from '../utils/validation';

const OAUTH_ERRORS = {
  not_configured: 'This sign-in method is not set up on the server yet.',
  oauth_failed: 'Social sign-in did not complete. Please try again.',
  email_exists: 'An account with this email already exists. Log in the way you signed up.',
};

export default function Login() {
  const { setUser } = useAuth();
  const [params] = useSearchParams();
  const { values, message, busy, bind, submit } = useForm(
    { email: '', password: '', rememberMe: false },
    (v) => ({ email: emailError(v.email), password: v.password ? undefined : 'Password is required.' }),
    async (v) => setUser((await authApi.login(v)).user),
  );
  const alert = message || OAUTH_ERRORS[params.get('error')];
  const remember = bind('rememberMe');

  return (
    <AuthLayout art="/art/login.jpg"
      headline={<>Your Skin Health<br />Our Priority <FiHeart aria-hidden /></>}
      blurb="Get expert care, track your appointments, and keep an eye on your skin health.">
      <h1>Welcome Back!</h1>
      <p className="subtitle">Log in to your OncologyAI account</p>
      <hr />
      <form onSubmit={submit} noValidate>
        {alert && <div className="alert" role="alert">{alert}</div>}
        <Field label="Email Address" hideLabel placeholder="Email Address" type="email" icon={FiMail}
          autoComplete="email" {...bind('email')} />
        <Field label="Password" hideLabel placeholder="Password" type="password" icon={FiLock}
          autoComplete="current-password" {...bind('password')} />
        <div className="row-between">
          <label className="check">
            <input type="checkbox" checked={values.rememberMe} onChange={remember.onChange} /> Remember Me
          </label>
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>
        <button className="btn btn-primary btn-block" disabled={busy}>
          <FiLogIn aria-hidden /> {busy ? 'Logging in…' : 'Login'}
        </button>
      </form>
      <SocialButtons remember={values.rememberMe} />
      <p className="switch">Don't have an account? <Link to="/register">Sign Up</Link></p>
    </AuthLayout>
  );
}
