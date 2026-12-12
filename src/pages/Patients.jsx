import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { patientsApi } from '../api';
import AddPatientModal from '../components/patients/AddPatientModal';
import PatientList from '../components/patients/PatientList';
import PatientProfile from '../components/patients/PatientProfile';
import { EmptyState } from '../components/ui/States';
import { useApi } from '../hooks/useApi';

/** Waits until typing stops before searching. */
function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function Patients() {
  const { patientId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refreshSummary } = useOutletContext();
  const [adding, setAdding] = useState(false);

  const q = useDebounced(params.get('q') || '');
  const gender = params.get('gender') || '';
  const risk = params.get('risk') || '';
  const list = useApi(() => patientsApi.list({ q, gender, risk }), [q, gender, risk]);

  const onCreated = (patient) => {
    setAdding(false);
    list.reload();
    refreshSummary();
    navigate(`/patients/${patient.id}`);
  };

  return (
    <main className={`patients ${patientId ? 'has-selection' : ''}`}>
      <PatientList result={list} selectedId={patientId} onAdd={() => setAdding(true)} />
      {patientId
        ? <PatientProfile key={patientId} patientId={patientId} onChanged={list.reload} />
        : <div className="profile-area placeholder"><EmptyState>Select a patient to see their details.</EmptyState></div>}
      {adding && <AddPatientModal onClose={() => setAdding(false)} onCreated={onCreated} />}
    </main>
  );
}
