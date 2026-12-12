import { useEffect, useState } from 'react';
import { initials } from '../../utils/format';

/** Photo, or initials when there is no photo (or it fails to load). */
export default function Avatar({ name, src, size = 40 }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  const style = { width: size, height: size, fontSize: size * 0.36 };

  return src && !broken
    ? <img className="avatar" style={style} src={src} alt="" onError={() => setBroken(true)} />
    : <span className="avatar" style={style} aria-hidden>{initials(name)}</span>;
}
