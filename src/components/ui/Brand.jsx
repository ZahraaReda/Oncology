import { FaRibbon } from 'react-icons/fa6';

export default function Brand({ tagline }) {
  return (
    <div className="brand">
      <FaRibbon className="brand-icon" aria-hidden />
      <div>
        <span className="brand-name">Oncology{tagline ? '' : ' '}<b>AI</b></span>
        {tagline && <span className="brand-tagline">Smarter Care. Healthier Skin.</span>}
      </div>
    </div>
  );
}
