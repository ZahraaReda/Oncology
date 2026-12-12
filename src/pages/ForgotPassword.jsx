import { useState } from 'react';
import { FiHeart, FiMail } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { authApi } from '../api';
import AuthLayout from '../components/auth/AuthLayout';
import Field from '../components/ui/Field';
import { useApi } from '../hooks/useApi';
import { useForm } from '../hooks/useForm';
import { emailError } from '../utils/validation';

export default function ForgotPassword() {
  const [sent, setSent] = useState('');
  const { data: features } = useApi(authApi.providers);
  const { message, busy, bind, submit } = useForm(
    { email: '' },
    (v) => ({ email: emailError(v.email) }),
    async (v) => setSent((await authApi.forgotPassword(v.email)).message),
  );

  return (
    <AuthLayout art="/art/login.jpg" headline={<>Your Skin Health<br />Our Priority <FiHeart aria-hidden /></>}
      blurb="We will help you get back into your account.">
      <h1>Forgot Password?</h1>
      <p className="subtitle">Enter your email to get a reset link</p>
      <hr />
      {sent ? (
        <div className="success" role="status">
          {sent}
          {features && !features.email && <p><b>Local development:</b> no email server is configured, so the link is printed in the backend terminal.</p>}
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          {message && <div className="alert" role="alert">{message}</div>}
          <Field label="Email Address" hideLabel placeholder="Email Address" type="email" icon={FiMail}
            autoComplete="email" {...bind('email')} />
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
      <p className="switch"><Link to="/login">Back to Login</Link></p>
    </AuthLayout>
  );
}
