import { useEffect, useRef, useState } from 'react';
import { BsCpu } from 'react-icons/bs';
import { FiCamera, FiUploadCloud } from 'react-icons/fi';
import { Link, useOutletContext } from 'react-router-dom';
import { aiApi, patientApi } from '../../api';
import MedicalForm from '../../components/medical/MedicalForm';
import PredictionResult from '../../components/screening/PredictionResult';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import { EmptyState, ErrorState, Loading } from '../../components/ui/States';
import { useApi } from '../../hooks/useApi';
import { formatDateTime } from '../../utils/format';

const MAX_BYTES = 8 * 1024 * 1024;
const TIPS = ['Use good lighting (natural light works best).', 'Take a clear, focused photo.',
  'Make sure the whole spot is visible and fill the frame.', "Don't use filters or edit the image."];

function Uploader({ schema, onDone }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [clinical, setClinical] = useState({});
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, message: '' });
  const input = useRef(null);

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const choose = (picked) => {
    setErrors({});
    if (!picked) return;
    if (!['image/jpeg', 'image/png'].includes(picked.type)) return setErrors({ image: 'Choose a JPG or PNG photo.' });
    if (picked.size > MAX_BYTES) return setErrors({ image: 'Use a photo up to 8 MB.' });
    setFile(picked);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (state.busy) return;
    if (!file) return setErrors({ image: 'Choose a photo of the skin area first.' });
    setState({ busy: true, message: '' });
    try {
      const { screening } = await patientApi.analyze(file, clinical);
      setState({ busy: false, message: '' });
      setFile(null); setClinical({}); setErrors({});
      onDone(screening);
    } catch (error) {
      setErrors(error.fields || {});
      setState({ busy: false, message: error.message });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="stack">
      {state.message && <div className="alert" role="alert">{state.message}</div>}
      <Card title="1. Upload a photo" icon={FiCamera}>
        <div className="upload"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); choose(e.dataTransfer.files[0]); }}>
          {preview ? <img src={preview} alt="Selected skin area" /> : (
            <button type="button" className="drop" onClick={() => input.current.click()}>
              <FiUploadCloud aria-hidden /><b>Drag and drop a photo here</b><span>or click to browse (JPG or PNG, up to 8 MB)</span>
            </button>
          )}
          <input ref={input} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" hidden
            onChange={(e) => { choose(e.target.files[0]); e.target.value = ''; }} />
          {preview && <button type="button" className="btn btn-outline" onClick={() => setFile(null)}>Choose another photo</button>}
        </div>
        {errors.image && <small className="error-text" role="alert">{errors.image}</small>}
        <ul className="tips">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
      </Card>

      <Card title="2. Tell us about this spot (optional)">
        <MedicalForm sections={schema.lesion} values={clinical} errors={errors}
          onChange={(name, value) => setClinical((c) => ({ ...c, [name]: value }))} />
        <small className="hint">Saved with the result so your doctor can read it. The AI model reads only the photo.</small>
      </Card>

      <button className="btn btn-primary" disabled={state.busy}>
        <BsCpu aria-hidden /> {state.busy ? 'Analysing with the AI model… (the first run can take a few seconds)' : 'Analyse photo'}
      </button>
    </form>
  );
}

export default function PatientScreening() {
  const { refreshSummary } = useOutletContext();
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(null);
  const form = useApi(patientApi.medicalSchema);
  const history = useApi(patientApi.screenings);
  const status = useApi(aiApi.status);

  const done = (screening) => { setResult(screening); history.reload(); refreshSummary(); };
  const modelDown = status.data && !status.data.imageModel.available;

  return (
    <main className="page">
      <div className="page-head"><h1><BsCpu aria-hidden /> Skin Screening</h1></div>
      <div className="notice">
        This tool is a screening aid and does not replace a doctor. If a spot worries you, book a visit
        in <Link to="/patient/appointments">My Appointments</Link>.
      </div>
      {modelDown && <div className="alert" role="alert">The AI model is not installed on the server, so photos cannot be analysed right now.</div>}

      {result && (
        <Card title="Your result" icon={BsCpu}>
          <PredictionResult screening={result} />
          <button type="button" className="btn btn-outline" onClick={() => setResult(null)}>Close result</button>
        </Card>
      )}

      <div className="cards top">
        {form.error ? <ErrorState message={form.error.message} onRetry={form.reload} />
          : !form.data ? <Loading /> : <Uploader schema={form.data} onDone={done} />}

        <Card title="Previous screenings" icon={BsCpu}>
          {history.error ? <ErrorState message={history.error.message} onRetry={history.reload} />
            : !history.data ? <Loading />
              : history.data.screenings.length === 0 ? <EmptyState>No screenings yet.</EmptyState> : (
                <ul className="mini-list">
                  {history.data.screenings.map((s) => (
                    <li key={s.id}>
                      {s.imageUrl && <img className="thumb" src={s.imageUrl} alt="" />}
                      <span><b>{s.ai?.predictedLabel || s.title}</b><small>{formatDateTime(s.performedAt)}</small></span>
                      <span className={`badge risk-${s.riskLevel.toLowerCase()}`}>{s.riskLevel}</span>
                      <button type="button" className="btn btn-outline" onClick={() => setOpen(s)}>Details</button>
                    </li>
                  ))}
                </ul>
              )}
        </Card>
      </div>
      {open && <Modal title="Screening details" onClose={() => setOpen(null)}><PredictionResult screening={open} /></Modal>}
    </main>
  );
}
