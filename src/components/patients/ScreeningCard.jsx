import { useState } from 'react';
import { BsCpu, BsPeopleFill } from 'react-icons/bs';
import { FiAlertTriangle, FiArrowRight } from 'react-icons/fi';
import { patientsApi } from '../../api';
import { useApi } from '../../hooks/useApi';
import { formatDateTime } from '../../utils/format';
import PredictionResult from '../screening/PredictionResult';
import Card from '../ui/Card';
import Modal from '../ui/Modal';
import { EmptyState, ErrorState, Loading } from '../ui/States';

const humanize = (key) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

/** What the patient reported when the photo was analysed (their own answers, not AI output). */
function ReportedInfo({ clinical }) {
  const rows = Object.entries(clinical || {}).filter(([, v]) => (Array.isArray(v) ? v.length : v !== '' && v != null));
  if (rows.length === 0) return null;
  return (
    <details className="reported">
      <summary>Patient-reported information</summary>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{humanize(k)}</dt><dd>{Array.isArray(v) ? v.join(', ') : String(v)}</dd></div>)}</dl>
    </details>
  );
}

function Detail({ screening }) {
  return (
    <div className="screening-detail">
      <PredictionResult screening={screening} audience="doctor" />
      <ReportedInfo clinical={screening.clinical} />
    </div>
  );
}

function AllScreenings({ patientId, onClose }) {
  const { data, error, reload } = useApi(() => patientsApi.screenings(patientId), [patientId]);
  return (
    <Modal title="All screenings" onClose={onClose}>
      {error ? <ErrorState message={error.message} onRetry={reload} />
        : !data ? <Loading />
          : data.screenings.length === 0 ? <EmptyState>No screenings yet.</EmptyState> : (
            <div className="screening-list">
              {data.screenings.map((s) => (
                <details key={s.id}>
                  <summary>
                    <span>{formatDateTime(s.performedAt)} · <b>{s.ai?.predictedLabel || s.title}</b></span>
                    <span className={`badge risk-${s.riskLevel.toLowerCase()}`}>{s.riskLevel}</span>
                  </summary>
                  <Detail screening={s} />
                </details>
              ))}
            </div>
          )}
    </Modal>
  );
}

export default function ScreeningCard({ screening, patientId }) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  if (!screening) {
    return <Card title="Recent Screening Results" icon={BsPeopleFill}><EmptyState>No screenings yet.</EmptyState></Card>;
  }
  const badge = (
    <span className={`badge risk-${screening.riskLevel.toLowerCase()}`}>
      <FiAlertTriangle aria-hidden /> {screening.riskLevel} Risk
    </span>
  );

  return (
    <Card title="Recent Screening Results" icon={BsPeopleFill}>
      <div className="screening">
        {screening.imageUrl && <img src={screening.imageUrl} alt="Screened skin lesion" />}
        <div>
          <h4><span className="ai"><BsCpu aria-hidden /></span> {screening.ai?.predictedLabel || screening.title}</h4>
          <small>
            {formatDateTime(screening.performedAt)}
            {screening.ai && ` · ${(screening.ai.confidence * 100).toFixed(1)}% confidence`}
          </small>
          {badge}
          <span className="row-actions">
            <button type="button" className="btn btn-outline" onClick={() => setAll(true)}>All screenings</button>
            <button type="button" className="btn btn-outline" onClick={() => setOpen(true)}>
              View Details <FiArrowRight aria-hidden />
            </button>
          </span>
        </div>
      </div>
      {open && <Modal title={screening.title} onClose={() => setOpen(false)}><Detail screening={screening} /></Modal>}
      {all && <AllScreenings patientId={patientId} onClose={() => setAll(false)} />}
    </Card>
  );
}
