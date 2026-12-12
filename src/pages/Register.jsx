import { FiHeart, FiLock, FiMail, FiPhone, FiUser, FiUserPlus } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { authApi } from '../api';
import AuthLayout from '../components/auth/AuthLayout';
import SocialButtons from '../components/auth/SocialButtons';
import Field from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';
import { confirmError, emailError, nameError, PASSWORD_HINT, passwordError, phoneError } from '../utils/validation';

const EMPTY = {
  role: 'patient', fullName: '', email: '', phone: '', age: '', gender: '',
  password: '', confirmPassword: '', acceptTerms: false,
};

const validate = (v) => ({
  fullName: nameError(v.fullName),
  email: emailError(v.email),
  phone: phoneError(v.phone),
  password: passwordError(v.password),
  confirmPassword: confirmError(v.password, v.confirmPassword),
  acceptTerms: v.acceptTerms ? undefined : 'You must accept the terms.',
  // Patients give their age and sex: they are inputs of the skin screening.
  age: v.role !== 'patient' || (/^\d{1,3}$/.test(v.age.trim()) && Number(v.age) <= 120) ? undefined : 'Enter an age between 0 and 120.',
  gender: v.role !== 'patient' || v.gender ? undefined : 'Choose a gender.',
});

export default function Register() {
  const { setUser } = useAuth();
  const { values, errors, message, busy, bind, submit } = useForm(
    EMPTY, validate,
    async (v) => setUser((await authApi.register({ ...v, age: v.role === 'patient' ? Number(v.age) : undefined })).user),
  );
  const isPatient = values.role === 'patient';

  return (
    <AuthLayout art="/art/register.jpg"
      headline={<>Take Care of<br />Your Skin Health <FiHeart aria-hidden /></>}
      blurb="Create your account to access personalized care, AI skin screening, and your appointments.">
      <h1>Create Account</h1>
      <p className="subtitle">It's quick and easy!</p>
      <form onSubmit={submit} noValidate>
        {message && <div className="alert" role="alert">{message}</div>}
        <div className="role-toggle" role="group" aria-label="Account type">
          {[['patient', 'I am a patient'], ['doctor', 'I am a doctor']].map(([value, label]) => (
            <button key={value} type="button" className={values.role === value ? 'active' : ''}
              aria-pressed={values.role === value} onClick={() => bind('role').onChange({ target: { value } })}>
              {label}
            </button>
          ))}
        </div>
        <Field label="Full Name" hideLabel placeholder="Full Name" icon={FiUser} autoComplete="name" {...bind('fullName')} />
        <Field label="Email Address" hideLabel placeholder="Email Address" type="email" icon={FiMail}
          autoComplete="email" {...bind('email')} />
        <Field label="Phone Number" hideLabel placeholder="Phone Number" type="tel" icon={FiPhone}
          autoComplete="tel" {...bind('phone')} />
        {isPatient && (
          <div className="form-grid">
            <Field label="Age" hideLabel placeholder="Age" inputMode="numeric" maxLength={3} {...bind('age')} />
            <Field label="Gender" hideLabel type="select" {...bind('gender')}>
              <option value="">Gender…</option>
              <option>Female</option>
              <option>Male</option>
            </Field>
          </div>
        )}
        <Field label="Password" hideLabel placeholder="Password" type="password" icon={FiLock}
          autoComplete="new-password" {...bind('password')} />
        {values.password && !errors.password && passwordError(values.password) && <small className="hint">{PASSWORD_HINT}</small>}
        <Field label="Confirm Password" hideLabel placeholder="Confirm Password" type="password" icon={FiLock}
          autoComplete="new-password" {...bind('confirmPassword')} />
        <div>
          <label className="check">
            <input type="checkbox" checked={values.acceptTerms} onChange={bind('acceptTerms').onChange} />
            <span>I agree to the <Link to="/terms" target="_blank">Terms &amp; Conditions</Link> and{' '}
              <Link to="/privacy" target="_blank">Privacy Policy</Link></span>
          </label>
          {errors.acceptTerms && <small className="error-text">{errors.acceptTerms}</small>}
        </div>
        <button className="btn btn-primary btn-block" disabled={busy}>
          <FiUserPlus aria-hidden /> {busy ? 'Creating account…' : 'Register'}
        </button>
      </form>
      {!isPatient && <SocialButtons />}
      <p className="switch">Already have an account? <Link to="/login">Login</Link></p>
    </AuthLayout>
  );
}
