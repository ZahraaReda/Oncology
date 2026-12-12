import { useState } from 'react';
import { BsCalendar3 } from 'react-icons/bs';
import { FiArrowLeft, FiFileText } from 'react-icons/fi';
import { Link, useSearchParams } from 'react-router-dom';
import { patientsApi } from '../../api';
import { useApi } from '../../hooks/useApi';
import { ErrorState, Loading } from '../ui/States';
import ExaminationCard from './ExaminationCard';
import HistoryModal from './HistoryModal';
import MedicalHistoryCard from './MedicalHistoryCard';
import PatientHeader from './PatientHeader';
import ScreeningCard from './ScreeningCard';
import UpcomingCard from './UpcomingCard';

export default function PatientProfile({ patientId, onChanged }) {
  const { data, error, reload } = useApi(() => patientsApi.get(patientId), [patientId]);
  const [showHistory, setShowHistory] = useState(false);
  const [params] = useSearchParams();

  const back = (
    <Link className="back" to={{ pathname: '/patients', search: params.toString() }}>
      <FiArrowLeft aria-hidden /> Back to Patients
    </Link>
  );
  if (error) return <div className="profile-area">{back}<ErrorState message={error.message} onRetry={error.status === 404 ? undefined : reload} /></div>;
  if (!data) return <div className="profile-area">{back}<Loading /></div>;

  const { patient, medicalHistory, latestScreening, examination, upcomingAppointments } = data;
  return (
    <div className="profile-area">
      {back}
      <PatientHeader key={patient.id} patient={patient} onShowHistory={() => setShowHistory(true)}
        onPhotoChanged={() => { reload(); onChanged(); }} />
      <nav className="tabs" aria-label="Patient sections">
        <span className="active" aria-current="page"><FiFileText aria-hidden /> Medical History</span>
        <Link to={`/appointments?patient=${patient.id}`}><BsCalendar3 aria-hidden /> Appointments</Link>
      </nav>
      <div className="cards">
        <MedicalHistoryCard history={medicalHistory} />
        <ScreeningCard key={patient.id} patientId={patient.id} screening={latestScreening} />
        <ExaminationCard examination={examination} />
        <UpcomingCard patientId={patient.id} appointments={upcomingAppointments} />
      </div>
      {showHistory && <HistoryModal patient={patient} onClose={() => setShowHistory(false)} />}
    </div>
  );
}
