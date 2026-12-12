import { FiAlertTriangle, FiInfo } from 'react-icons/fi';
import { formatDateTime } from '../../utils/format';

const pct = (x) => `${(x * 100).toFixed(1)}%`;
const CONCERNING = ['akiec', 'bcc', 'mel'];

/** One screening: the AI's real probabilities, the triage level and the honest caveats. */
export default function PredictionResult({ screening, audience = 'patient' }) {
  const { ai, riskLevel } = screening;
  const advice = {
    High: audience === 'patient'
      ? 'The model found a high chance of a cancer or pre-cancer class. Please book a visit with your doctor soon.'
      : 'High triage level: the model favours a cancer or pre-cancer class. Clinical review is recommended.',
    Medium: audience === 'patient'
      ? 'The model is not sure. A doctor should look at this spot.'
      : 'Medium triage level: consider a clinical review.',
    Low: audience === 'patient'
      ? 'The model favours a benign class. If the spot changes or worries you, see a doctor.'
      : 'Low triage level: the model favours a benign class.',
  }[riskLevel];

  return (
    <div className="prediction">
      <div className="prediction-head">
        <span className={`badge risk-${riskLevel.toLowerCase()}`}><FiAlertTriangle aria-hidden /> {riskLevel} risk</span>
        <small>{formatDateTime(screening.performedAt)}</small>
      </div>

      {screening.imageUrl && <img className="prediction-img" src={screening.imageUrl} alt="Analysed skin lesion" />}

      {ai ? (
        <>
          <p className="prediction-top">
            <small>AI top prediction</small>
            <b>{ai.predictedLabel}</b>
            <span>{pct(ai.confidence)} model confidence</span>
          </p>
          <p>{advice}</p>

          <ul className="bars" aria-label="Probability for each class">
            {ai.probabilities.map((row) => (
              <li key={row.class} className={CONCERNING.includes(row.class) ? 'concerning' : ''}>
                <span>{row.label}</span>
                <span className="bar"><i style={{ width: `${Math.max(row.probability * 100, 0.5)}%` }} /></span>
                <b>{pct(row.probability)}</b>
              </li>
            ))}
          </ul>
          <small className="muted-line">
            Shaded rows are cancer or pre-cancer classes. Combined probability: <b>{pct(ai.concerningProbability)}</b>.
          </small>

          <p className="notice prediction-note">
            <FiInfo aria-hidden />
            <span>
              This is a screening aid, not a diagnosis. The model ({ai.model.name}, v{ai.model.version}) was trained on
              dermoscopy images and scored {pct(ai.model.testAccuracy)} on its own test set; phone photos can be less
              reliable. Your medical answers are saved for your doctor but the AI did not use them
              {ai.clinicalModelUsed ? '' : ' (no clinical model is installed)'}.
            </span>
          </p>
        </>
      ) : (
        <p>{screening.findings || 'No findings were recorded.'}</p>
      )}
    </div>
  );
}
