import { FaStethoscope } from 'react-icons/fa6';
import { formatDate } from '../../utils/format';
import Card from '../ui/Card';
import { EmptyState } from '../ui/States';

export default function ExaminationCard({ examination }) {
  return (
    <Card title="Examination Summary" icon={FaStethoscope}>
      {!examination ? <EmptyState>No examinations yet.</EmptyState> : (
        <div className="exam">
          <dl>
            <div><dt>Last Visit:</dt><dd>{formatDate(examination.visitDate)}</dd></div>
            <div><dt>Consultation Type:</dt><dd>{examination.consultationType}</dd></div>
            <div><dt>Diagnosis:</dt><dd>{examination.diagnosis || '—'}</dd></div>
          </dl>
          <div><b>Notes:</b><p>{examination.notes || '—'}</p></div>
        </div>
      )}
    </Card>
  );
}
