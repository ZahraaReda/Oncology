import { useState } from 'react';
import { FiSave, FiUser } from 'react-icons/fi';
import { useOutletContext } from 'react-router-dom';
import { patientApi } from '../../api';
import MedicalForm from '../../components/medical/MedicalForm';
import Card from '../../components/ui/Card';
import Field from '../../components/ui/Field';
import { ErrorState, Loading } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { nameError, phoneError } from '../../utils/validation';

const TEXT = [['previousConditions', 'Previous skin conditions (comma separated)'], ['familyHistory', 'Family history'],
  ['allergies', 'Allergies'], ['medications', 'Current medications']];

function ProfileForm({ profile, schema, doctors }) {
  const { user, setUser } = useAuth();
  const { refreshSummary } = useOutletContext();
  const [values, setValues] = useState({
    fullName: profile.fullName, phone: profile.phone, doctorId: profile.doctor?.id || '',
    ...Object.fromEntries(TEXT.map(([k]) => [k, profile[k] || ''])),
  });
  const [medical, setMedical] = useState(profile.medical);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, message: '', saved: false });

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    setErrors((x) => ({ ...x, [name]: undefined }));
    setState((s) => ({ ...s, saved: false }));
  };
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange: set(name) });

  const submit = async (event) => {
    event.preventDefault();
    if (state.busy) return;
    const found = { fullName: nameError(values.fullName), phone: phoneError(values.phone) };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setState({ busy: true, message: '', saved: false });
    try {
      const { profile: saved } = await patientApi.saveProfile({ ...values, medical });
      setUser({ ...user, fullName: saved.fullName });
      refreshSummary();
      setState({ busy: false, message: '', saved: true });
    } catch (error) {
      setErrors(error.fields || {});
      setState({ busy: false, message: error.message, saved: false });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="stack">
      {state.message && <div className="alert" role="alert">{state.message}</div>}
      {state.saved && <div className="success" role="status">Your profile was saved.</div>}

      <Card title="Account" icon={FiUser}>
        <div className="form-grid">
          <Field label="Full name" autoComplete="name" {...field('fullName')} />
          <Field label="Phone" type="tel" autoComplete="tel" {...field('phone')} />
          <Field label="Email (cannot be changed)" value={profile.email} readOnly disabled />
          <Field label="Patient code" value={profile.code} readOnly disabled />
          <Field label="My doctor" type="select" {...field('doctorId')}>
            <option value="">No doctor chosen</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName} · {d.specialty}</option>)}
          </Field>
        </div>
        <small className="hint">Your doctor can see your profile, medical information and screening results.</small>
      </Card>

      <Card title="Medical history">
        <div className="form-grid">
          {TEXT.map(([name, label]) => <Field key={name} label={label} type="textarea" maxLength={300} {...field(name)} />)}
        </div>
      </Card>

      <Card title="Medical information (used for your screenings)">
        <MedicalForm sections={schema.profile} values={medical} errors={errors}
          onChange={(name, value) => {
            setMedical((m) => ({ ...m, [name]: value }));
            setErrors((x) => ({ ...x, [name]: undefined }));
            setState((s) => ({ ...s, saved: false }));
          }} />
      </Card>

      <button className="btn btn-primary" disabled={state.busy}><FiSave aria-hidden /> {state.busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  );
}

export default function PatientProfile() {
  const { data, error, reload } = useApi(async () => {
    const [profile, schema, doctors] = await Promise.all([patientApi.profile(), patientApi.medicalSchema(), patientApi.doctors()]);
    return { profile: profile.profile, schema, doctors: doctors.doctors };
  });
  return (
    <main className="page">
      <div className="page-head"><h1><FiUser aria-hidden /> My Profile</h1></div>
      {error ? <ErrorState message={error.message} onRetry={reload} />
        : !data ? <Loading />
          : <ProfileForm profile={data.profile} schema={data.schema} doctors={data.doctors} />}
    </main>
  );
}
