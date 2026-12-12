import { FiClipboard } from 'react-icons/fi';
import Card from '../ui/Card';

export default function MedicalHistoryCard({ history }) {
  const rows = [
    ['Previous Conditions', history.previousConditions],
    ['Family History', [history.familyHistory]],
    ['Allergies', [history.allergies]],
    ['Current Medications', [history.medications]],
    // Answers the patient gave in their own profile (skin type, sun exposure, personal / family skin-cancer history...).
    ...(history.riskFactors || []).map((r) => [r.label, [r.value]]),
  ];
  return (
    <Card title="Medical History" icon={FiClipboard}>
      <dl className="history">
        {rows.map(([label, values]) => (
          <div key={label}>
            <dt><bdi>{label}</bdi>:</dt>
            <dd>
              {values.filter(Boolean).length
                ? values.filter(Boolean).map((v, i) => <span key={i} className="pill">{v}</span>)
                : <span className="muted">Not recorded</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
