import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import pour from './lib/chocolate.js';
import { url } from './ui.jsx';

const HOLD = 1000, RUN = 1700;

/* SAMPLE, only with ?opening on the address: the page starts under melted chocolate that drains away */
export default function Opening() {
  const [run, setRun] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1));
  const canvas = useRef(null), logo = useRef(null), skip = useRef(null);
  useLayoutEffect(() => {
    if (!run) return undefined;
    let draw;
    try { draw = pour(canvas.current); } catch { draw = null; }
    if (!draw) { setRun(0); return undefined; }
    let id, start = 0, hurry = 0;
    const end = () => setRun(0);
    const tick = (now) => {
      start ||= now;
      const at = now - start + hurry;
      const k = Math.min(1, Math.max(0, at - HOLD) / RUN);
      const t = k * 1.12;
      draw(t, at * 0.00006 + t * 0.55);
      const slide = Math.max(0, t - 0.12);
      logo.current.style.transform = `translateY(${slide * slide * 150}vh)`;
      logo.current.style.opacity = Math.min(1, at / 350) * (1 - Math.min(1, slide / 0.42));
      if (k >= 1) end(); else id = requestAnimationFrame(tick);
    };
    draw(0, 0);
    id = requestAnimationFrame(tick);
    skip.current = () => { hurry = Math.max(hurry, HOLD); };
    document.documentElement.style.overflow = 'hidden';
    return () => { cancelAnimationFrame(id); document.documentElement.style.overflow = ''; };
  }, [run]);
  useEffect(() => {
    if (!run) return undefined;
    const f = () => skip.current?.();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [run]);
  if (!run) return <button type="button" className="again" onClick={() => { window.scrollTo(0, 0); setRun(Date.now()); }}>Play again</button>;
  return (
    <div className="opening" aria-hidden="true" onPointerDown={() => skip.current?.()}>
      <canvas key={run} ref={canvas} />
      <img ref={logo} src={url('brand/logo-white.webp')} width="480" height="487" alt="" />
    </div>
  );
}
