import { useRef, useState } from 'react';
import { BsCalendar3, BsGenderAmbiguous } from 'react-icons/bs';
import { FiCamera, FiClock, FiMail, FiPhone } from 'react-icons/fi';
import { patientsApi } from '../../api';
import Avatar from '../ui/Avatar';

export default function PatientHeader({ patient, onShowHistory, onPhotoChanged }) {
  const input = useRef(null);
  const [status, setStatus] = useState({ busy: false, error: '' });

  const upload = async (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setStatus({ busy: false, error: 'Choose a JPG or PNG image up to 2 MB.' });
      return;
    }
    setStatus({ busy: true, error: '' });
    try {
      await patientsApi.uploadPhoto(patient.id, file);
      setStatus({ busy: false, error: '' });
      onPhotoChanged();
    } catch (error) {
      setStatus({ busy: false, error: error.message });
    }
  };

  const facts = [
    { icon: BsCalendar3, label: 'Age', value: `${patient.age} years` },
    { icon: BsGenderAmbiguous, label: 'Gender', value: patient.gender },
    { icon: FiPhone, value: patient.phone, href: `tel:${patient.phone.replace(/[^+\d]/g, '')}` },
    { icon: FiMail, value: patient.email, href: `mailto:${patient.email}` },
  ];

  return (
    <div className="profile">
      <div className="profile-photo">
        <Avatar name={patient.name} src={patient.photoUrl} size={112} />
        <button type="button" onClick={() => input.current.click()} disabled={status.busy} aria-label="Change photo">
          <FiCamera />
        </button>
        <input ref={input} type="file" accept="image/jpeg,image/png" hidden onChange={upload} />
      </div>
      <div className="profile-info">
        <h1>{patient.name} <span className="pill">Patient ID: {patient.code}</span></h1>
        <ul>
          {facts.filter((f) => f.value).map(({ icon: Icon, label, value, href }) => (
            <li key={value}>
              <Icon aria-hidden />
              <span>{label && <b>{label}</b>}{href ? <a href={href}>{value}</a> : value}</span>
            </li>
          ))}
        </ul>
        {status.busy && <small>Uploading photo…</small>}
        {status.error && <small className="error-text" role="alert">{status.error}</small>}
      </div>
      <button type="button" className="btn btn-outline history-btn" onClick={onShowHistory}>
        <FiClock aria-hidden /> View Full History
      </button>
    </div>
  );
}
