import { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { film, wa } from './content/site.js';
import { WhatsAppIcon, url } from './ui.jsx';

const upright = '(max-aspect-ratio: 13/10)';

const clips = ['join', 'pour', 'decor', 'pack', 'decor-back', 'pack-back'];
const rest = ['pour', 'decor', 'pack']; // the clip whose end (or loop) is the page at rest
const arrives = { join: 0, pour: 0, 'decor-back': 0, decor: 1, 'pack-back': 1, pack: 2 };

/*
  One unbroken shot of one cake, over three pages:
  1 the layers bounce together and chocolate keeps pouring, 2 the decorations
  arrive, 3 the box comes down over the cake.
  Every clip starts on the exact picture the one before it ends on, so they are
  swapped without a fade. Scrolling only says which page to go to: the shot
  always plays its way there, and plays backwards when scrolling up.
  The wide films carry the headline inside the picture, so the real headings are
  hidden there and shown on upright screens.
*/
export default function Film({ paused, setPaused }) {
  const still = useReducedMotion();
  const [set, setSet] = useState(() => (window.matchMedia(upright).matches ? 'm' : 'd'));
  const [page, setPage] = useState(0);
  const root = useRef(null);
  const videos = useRef({});
  const shot = useRef(null); // everything the player needs to remember between events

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

  // The player. A new one is made only when the screen turns between wide and upright.
  useEffect(() => {
    if (still) return undefined;
    const all = videos.current;
    const s = { now: null, coming: null, goal: 0, paused: false, held: false };
    const load = (...names) => names.forEach((n) => { const v = all[n]; if (v && !v.getAttribute('src')) v.src = url(`scene/${n}-${set}.mp4`); });
    const play = (v) => v.play().catch((e) => { if (e.name === 'NotAllowedError') setPaused(true); });
    const swap = (name, soft) => {
      if (s.coming !== name) return;
      const old = all[s.now];
      clips.forEach((n) => { all[n].className = n === name ? `on${soft ? ' soft' : ''}` : n === s.now ? 'under' : ''; });
      if (old && s.now !== name) setTimeout(() => { if (s.now !== old.dataset.clip) old.pause(); }, soft ? 320 : 60);
      s.now = name; s.coming = null;
    };
    const show = (name, { soft, atEnd } = {}) => {
      load(name);
      const v = all[name];
      s.coming = name; s.held = false;
      v.muted = true;
      if (atEnd) {
        const f = () => { v.addEventListener('seeked', () => swap(name), { once: true }); v.currentTime = name === 'pour' ? 0.01 : v.duration - 0.02; };
        s.held = name !== 'pour';
        if (v.readyState) f(); else v.addEventListener('loadedmetadata', f, { once: true });
        return;
      }
      v.currentTime = 0;
      v.playbackRate = arrives[name] === s.goal ? 1 : 2;
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => swap(name, soft));
      else v.addEventListener('timeupdate', () => swap(name, soft), { once: true });
      play(v);
    };
    // Where the shot goes from the page it has just reached
    const onward = (at, soft) => {
      if (s.goal > at) show(['decor', 'pack'][at], { soft });
      else if (s.goal < at) show(['', 'decor-back', 'pack-back'][at]);
      else if (at === 0 && s.now !== 'pour') show('pour');
      else s.held = true;
      load('pour', 'decor', 'pack');
      if (at > 0) load('decor-back', 'pack-back');
    };
    s.goTo = (goal) => {
      if (goal === s.goal) return;
      s.goal = goal;
      const name = s.coming ?? s.now;
      if (s.paused) show(rest[goal], { atEnd: true });
      else if (!name) return;
      else if (name === 'pour') onward(0, true);
      else if (s.held) onward(arrives[name]);
      else all[name].playbackRate = arrives[name] === goal ? 1 : 2; // hurry through what was left behind
    };
    s.pause = (on) => {
      if (s.paused === on) return;
      s.paused = on;
      const v = all[s.coming ?? s.now];
      if (!v) return;
      if (on) v.pause(); else if (!v.ended && !s.held) play(v);
    };
    const ended = (e) => { if (!s.paused && e.target.dataset.clip === (s.coming ?? s.now)) onward(arrives[e.target.dataset.clip]); };
    const started = () => load('pour', 'decor');
    clips.forEach((n) => all[n].addEventListener('ended', ended));
    all.join.addEventListener('playing', started, { once: true });
    shot.current = s;

    // Opened or turned part-way down the page: begin with that page
    const passed = Math.min(Math.max(Math.floor(-root.current.getBoundingClientRect().top / window.innerHeight + 0.55), 0), rest.length - 1);
    s.goal = passed;
    show(passed ? rest[passed] : 'join');
    return () => { clips.forEach((n) => { all[n]?.removeEventListener('ended', ended); all[n]?.pause(); }); s.coming = null; shot.current = null; };
  }, [set, still, setPaused]);

  useEffect(() => { shot.current?.pause(paused); }, [paused, set, still]);
  useEffect(() => { shot.current?.goTo(page); }, [page, set, still]);

  const go = (i) => window.scrollTo({ top: root.current.offsetTop + i * window.innerHeight, behavior: still ? 'auto' : 'smooth' });

  return (
    <section className="film" id="top" ref={root} aria-label="How your cake is made">
      <div className={`stage page-${page + 1}`}>
        <div className="picture" role="img" aria-label={film.pages[page].alt}>
          {still
            ? rest.map((n, i) => <img key={n} className={i === page ? 'on' : ''} src={url(`scene/${n}-${set}.webp`)} alt="" />)
            : clips.map((n, i) => (
              <video key={n + set} data-clip={n} ref={(el) => { if (el) videos.current[n] = el; }}
                className={i === 0 ? 'on' : ''} poster={i === 0 ? url(`scene/join-${set}.webp`) : undefined}
                loop={n === 'pour'} muted playsInline preload="auto" tabIndex={-1} aria-hidden="true" />
            ))}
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
              <H className="in-scene">{p.title[0]} <em>{p.title[1]}</em></H>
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
