import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';

/** Uses the browser's <dialog>: focus handling and the Escape key come for free. */
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="modal" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <header>
        <h2>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><FiX /></button>
      </header>
      {children}
    </dialog>
  );
}
