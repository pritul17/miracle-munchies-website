import { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { film, wa } from './content/site.js';
import { WhatsAppIcon, url } from './ui.jsx';

const upright = '(max-aspect-ratio: 13/10)';

/*
  Three full pages that share one cake:
  1 the chocolate pours (loops), 2 the crown lands, 3 the cake goes into its box.
  Each page has its own film, which plays by itself when the page is reached.
  The wide films carry the headline inside the picture, so the real headings are
  there for screen readers and search, and are drawn on phones for pages 2 and 3.
*/
export default function Film({ paused, setPaused }) {
  const still = useReducedMotion();
  const [set, setSet] = useState(() => (window.matchMedia(upright).matches ? 'm' : 'd'));
  const [page, setPage] = useState(0);
  const [ready, setReady] = useState(false); // load films 2 and 3 once the first is running
  const root = useRef(null);
  const videos = useRef([]);

  useEffect(() => {
    const mq = window.matchMedia(upright);
    const f = () => setSet(mq.matches ? 'm' : 'd');
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  useEffect(() => {
    const f = () => {
      const passed = -root.current.getBoundingClientRect().top / window.innerHeight;
      setPage(Math.min(Math.max(Math.floor(passed + 0.55), 0), film.pages.length - 1));
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    window.addEventListener('resize', f);
    return () => { window.removeEventListener('scroll', f); window.removeEventListener('resize', f); };
  }, []);

  // A page always starts its film from the beginning
  useEffect(() => {
    if (still) return undefined;
    videos.current.forEach((v, i) => { if (v && i === page) v.currentTime = 0; });
    const old = setTimeout(() => videos.current.forEach((v, i) => { if (v && i !== page) v.pause(); }), 700);
    return () => clearTimeout(old);
  }, [page, set, still]);

  useEffect(() => {
    const v = videos.current[page];
    if (still || !v) return;
    v.muted = true;
    if (paused) v.pause();
    // A phone on low power can refuse to start: show it as paused so the button starts it
    else if (!v.ended) v.play().catch((e) => { if (e.name === 'NotAllowedError') setPaused(true); });
  }, [page, set, paused, still, setPaused, ready]);

  const go = (i) => window.scrollTo({ top: root.current.offsetTop + i * window.innerHeight, behavior: still ? 'auto' : 'smooth' });

  return (
    <section className="film" id="top" ref={root} aria-label="How your cake is made">
      <div className={`stage page-${page + 1}`}>
        <div className="picture">
          {film.pages.map((p, i) => {
            const on = i === page ? 'on' : '';
            const poster = url(`scene/${p.id}-${set}.webp`);
            if (still) return <img key={p.id} className={`${on} v-${p.id}`} src={poster} alt={i === page ? p.alt : ''} />;
            return (
              <video key={p.id + set} ref={(el) => { videos.current[i] = el; }} className={`${on} v-${p.id}`}
                src={i === 0 || ready ? url(`scene/${p.id}-${set}.mp4`) : undefined} poster={i === 0 ? poster : undefined}
                autoPlay={i === 0} loop={i === 0} muted playsInline preload="auto" aria-label={p.alt} aria-hidden={i !== page}
                onPlaying={i === 0 ? () => setReady(true) : undefined} />
            );
          })}
        </div>

        <header className="top">
          <a className="mark" href="#top" aria-label="Miracle Munchies home"><img src={url('brand/icon-white.webp')} width="240" height="175" alt="" /><span>Miracle Munchies</span></a>
          <nav aria-label="Main">
            <a className="wide" href="#flavours">Flavours</a><a href="#menu">Menu</a><a className="wide" href="#custom">Custom cakes</a><a href="#order">Order</a>
          </nav>
        </header>

        {film.pages.map((p, i) => {
          const H = i === 0 ? 'h1' : 'h2';
          return (
            <m.div key={p.id} className="counter" inert={i !== page} initial={false} animate={i === page ? { opacity: 1, y: 0 } : { opacity: 0, y: i < page ? -24 : 24 }} transition={{ duration: 0.7, delay: i === page ? 0.25 : 0, ease: [0.16, 1, 0.3, 1] }}>
              <H className={`in-scene ${i === 0 ? 'always' : ''}`}>{p.title[0]} <em>{p.title[1]}</em></H>
              <p>{p.text}</p>
              {i !== 1 && <a className="button" href={wa("Hi Miracle Munchies! I'd like to order ")} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>}
              {i === 1 && <a className="button line" href="#flavours">See the flavours</a>}
            </m.div>
          );
        })}

        <div className="pages">
          {film.pages.map((p, i) => <button key={p.id} type="button" aria-label={`Page ${i + 1}: ${p.title.join(' ')}`} aria-current={i === page ? 'step' : undefined} onClick={() => go(i)}><i /></button>)}
          {!still && (
            <button type="button" className="pause" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play motion' : 'Pause motion'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">{paused ? <path d="M8 5v14l11-7z" /> : <path d="M8 6h2.5v12H8zM13.5 6H16v12h-2.5z" />}</svg>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
