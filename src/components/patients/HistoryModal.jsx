import { patientsApi } from '../../api';
import { useApi } from '../../hooks/useApi';
import { formatDateTime } from '../../utils/format';
import Modal from '../ui/Modal';
import { EmptyState, ErrorState, Loading } from '../ui/States';

export default function HistoryModal({ patient, onClose }) {
  const { data, error, reload } = useApi(() => patientsApi.history(patient.id), [patient.id]);

  return (
    <Modal title={`Full history: ${patient.name}`} onClose={onClose}>
      {error ? <ErrorState message={error.message} onRetry={reload} />
        : !data ? <Loading />
          : data.events.length === 0 ? <EmptyState>No history recorded yet.</EmptyState>
            : (
              <ol className="timeline">
                {data.events.map((e, i) => (
                  <li key={i}>
                    <small>{formatDateTime(e.date)} · {e.kind}</small>
                    <b>{e.title}</b>
                    <p>{e.detail}</p>
                  </li>
                ))}
              </ol>
            )}
    </Modal>
  );
}
