import { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { film, wa } from './content/site.js';
import { Underline, WhatsAppIcon, url } from './ui.jsx';

const upright = '(max-aspect-ratio: 1/1)';

// The opening film plays by itself and loops. The four bars fill as it runs,
// and each one can be pressed to jump to that step.
export default function Film({ paused, setPaused }) {
  const still = useReducedMotion();
  const [set, setSet] = useState(() => (window.matchMedia(upright).matches ? 'm' : 'd'));
  const [step, setStep] = useState(0);
  const video = useRef(null);
  const bars = useRef([]);

  useEffect(() => {
    const mq = window.matchMedia(upright);
    const f = () => setSet(mq.matches ? 'm' : 'd');
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (still || !v) return undefined;
    v.muted = true;
    if (paused) v.pause();
    // A phone on low power can refuse to start: then show it as paused, so the button starts it
    else v.play().catch((e) => { if (e.name === 'NotAllowedError') setPaused(true); });
    let id;
    const tick = () => {
      const t = v.currentTime;
      film.steps.forEach((s, i) => {
        const end = film.steps[i + 1]?.from ?? film.length;
        const bar = bars.current[i];
        if (bar) bar.style.transform = `scaleX(${Math.min(Math.max((t - s.from) / (end - s.from), 0), 1)})`;
      });
      setStep(film.steps.findLastIndex((s) => t >= s.from));
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [still, set, paused, setPaused]);

  const jump = (i) => { video.current.currentTime = film.steps[i].from + 0.05; setPaused(false); };

  return (
    <section className="film grain" id="top">
      <div className="film-picture">
        {still
          ? <img src={url(`scene/still-${set}.webp`)} alt={film.alt} />
          : <video key={set} ref={video} src={url(`scene/film-${set}.mp4`)} poster={url(`scene/poster-${set}.webp`)} autoPlay muted loop playsInline preload="auto" aria-label={film.alt} />}
      </div>
      <div className="film-shade" />

      <header className="top">
        <a className="mark" href="#top" aria-label="Miracle Munchies home">
          <img src={url('brand/icon-white.webp')} width="240" height="175" alt="" /><span>Miracle Munchies</span>
        </a>
        <nav aria-label="Main">
          <a className="wide" href="#flavours">Flavours</a>
          <a href="#menu">Menu</a>
          <a className="wide" href="#custom">Custom cakes</a>
          <a href="#order">Order</a>
        </nav>
      </header>

      <div className="film-text">
        <h1>
          {film.title.map((w, i) => (
            <span className="line" key={w}>
              <m.span initial={{ y: '115%' }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.15 + i * 0.14, ease: [0.16, 1, 0.3, 1] }}>
                {w}{i === film.title.length - 1 && <Underline />}
              </m.span>
            </span>
          ))}
        </h1>
        <m.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}>
          <p>{film.text}</p>
          <a className="button button-light" href={wa("Hi Miracle Munchies! I'd like to order ")} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>
        </m.div>
      </div>

      <div className="steps">
        {!still && (
          <button type="button" className="pause" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play motion' : 'Pause motion'}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">{paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}</svg>
          </button>
        )}
        <ol>
          {film.steps.map((s, i) => (
            <li key={s.name} className={!still && i === step ? 'now' : ''}>
              <button type="button" disabled={still} onClick={() => jump(i)} aria-label={`Show step ${i + 1}: ${s.name}`}>
                <span className="bar"><i ref={(el) => { bars.current[i] = el; }} /></span>
                <b>{s.name}</b><small>{s.text}</small>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
