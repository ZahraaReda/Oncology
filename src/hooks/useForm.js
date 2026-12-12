import { useState } from 'react';

/** Form state + validation + submit, shared by every form in the app. */
export function useForm(initial, validate, onSubmit) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      const { type, checked, value } = event.target;
      setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
      setErrors((e) => ({ ...e, [name]: undefined }));
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setMessage('');
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setErrors(error.fields || {});
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  return { values, errors, message, busy, bind, submit };
}
