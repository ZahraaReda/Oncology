import { useId, useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

/** Input with optional icon and error message. type="password" gets a show/hide button. */
export default function Field({ label, icon: Icon, error, type = 'text', hideLabel, children, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const shared = { id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined, ...props };

  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : ''}>{label}</label>
      <div className={`control ${error ? 'has-error' : ''}`}>
        {Icon && <Icon className="control-icon" aria-hidden />}
        {type === 'select' ? <select {...shared}>{children}</select>
          : type === 'textarea' ? <textarea rows="2" {...shared} />
            : <input {...shared} type={isPassword && visible ? 'text' : type} />}
        {isPassword && (
          <button type="button" className="eye" onClick={() => setVisible(!visible)}
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}>
            {visible ? <FiEye /> : <FiEyeOff />}
          </button>
        )}
      </div>
      {error && <small id={`${id}-error`} className="error-text">{error}</small>}
    </div>
  );
}
