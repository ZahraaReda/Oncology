import { patientsApi } from '../../api';
import { useForm } from '../../hooks/useForm';
import { emailError, nameError, phoneError } from '../../utils/validation';
import Field from '../ui/Field';
import Modal from '../ui/Modal';

const EMPTY = {
  fullName: '', age: '', gender: '', phone: '', email: '',
  previousConditions: '', familyHistory: '', allergies: '', medications: '',
};

const validate = (v) => ({
  fullName: nameError(v.fullName),
  age: /^\d{1,3}$/.test(v.age.trim()) && Number(v.age) <= 120 ? undefined : 'Enter an age between 0 and 120.',
  gender: v.gender ? undefined : 'Choose a gender.',
  phone: phoneError(v.phone),
  email: emailError(v.email, false),
});

export default function AddPatientModal({ onClose, onCreated }) {
  const { message, busy, bind, submit } = useForm(
    EMPTY, validate, async (v) => onCreated((await patientsApi.create(v)).patient),
  );

  return (
    <Modal title="Add Patient" onClose={onClose}>
      <form onSubmit={submit} noValidate className="form-grid">
        {message && <div className="alert wide" role="alert">{message}</div>}
        <Field label="Full name" {...bind('fullName')} />
        <Field label="Age" inputMode="numeric" {...bind('age')} />
        <Field label="Gender" type="select" {...bind('gender')}>
          <option value="">Choose…</option><option>Female</option><option>Male</option>
        </Field>
        <Field label="Phone" type="tel" {...bind('phone')} />
        <Field label="Email (optional)" type="email" {...bind('email')} />
        <Field label="Previous conditions (comma separated)" maxLength={300} {...bind('previousConditions')} />
        <Field label="Family history" maxLength={300} {...bind('familyHistory')} />
        <Field label="Allergies" maxLength={300} {...bind('allergies')} />
        <Field label="Current medications" maxLength={300} {...bind('medications')} />
        <button className="btn btn-primary wide" disabled={busy}>{busy ? 'Saving…' : 'Save patient'}</button>
      </form>
    </Modal>
  );
}
