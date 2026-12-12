import { useState } from 'react';
import { FiHeart, FiLock } from 'react-icons/fi';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../api';
import AuthLayout from '../components/auth/AuthLayout';
import Field from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';
import { confirmError, PASSWORD_HINT, passwordError } from '../utils/validation';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const { setUser } = useAuth();
  const [done, setDone] = useState('');
  const { message, busy, bind, submit } = useForm(
    { password: '', confirmPassword: '' },
    (v) => ({ password: passwordError(v.password), confirmPassword: confirmError(v.password, v.confirmPassword) }),
    async (v) => {
      setDone((await authApi.resetPassword({ ...v, token: params.get('token') || '' })).message);
      setUser(null); // the server ended every session of this account
    },
  );

  return (
    <AuthLayout art="/art/login.jpg" headline={<>Your Skin Health<br />Our Priority <FiHeart aria-hidden /></>}
      blurb="Choose a strong password you have not used before.">
      <h1>Reset Password</h1>
      <p className="subtitle">{PASSWORD_HINT}</p>
      <hr />
      {done ? <div className="success" role="status">{done}</div> : (
        <form onSubmit={submit} noValidate>
          {message && <div className="alert" role="alert">{message} <Link to="/forgot-password">Request a new link</Link></div>}
          <Field label="New Password" hideLabel placeholder="New Password" type="password" icon={FiLock}
            autoComplete="new-password" {...bind('password')} />
          <Field label="Confirm Password" hideLabel placeholder="Confirm Password" type="password" icon={FiLock}
            autoComplete="new-password" {...bind('confirmPassword')} />
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
        </form>
      )}
      <p className="switch"><Link to="/login">Go to Login</Link></p>
    </AuthLayout>
  );
}
