import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.json';
import { cravings, custom, gifting, hero, how, nakshi, promise, wa } from './content/site.js';
import { Chat, Footer, Header, hello, useGoToHash } from './shared.jsx';
import { Button, Star, url } from './ui.jsx';

/* The pour. It covers the finished-cake picture with the same scene, plays once, then fades away to leave
   the picture. If it can't play (data saver, low power mode, reduced motion) the finished cake simply shows. */
function Pour() {
  const [kind] = useState(() => (matchMedia('(max-width: 819px)').matches ? 'phone' : 'desk'));
  const [show, setShow] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData);
  const [state, setState] = useState('playing');
  const film = useRef(null);
  useEffect(() => {
    const v = film.current;
    if (!v) return undefined;
    v.muted = true; // React leaves this off the tag, and phones only autoplay muted films
    v.play().catch(() => setShow(false));
    const slow = setTimeout(() => { if (!v.currentTime) setShow(false); }, 7000);
    // turning the phone changes which picture is underneath, so finish early
    const wide = matchMedia('(max-width: 819px)');
    const stop = () => setShow(false);
    wide.addEventListener('change', stop);
    return () => { clearTimeout(slow); wide.removeEventListener('change', stop); };
  }, []);
  if (!show) return null;
  const press = () => {
    const v = film.current;
    if (state === 'playing') { v.pause(); setState('paused'); } else { v.play(); setState('playing'); }
  };
  const label = { playing: 'Pause the pour', paused: 'Carry on', done: 'Pour again' }[state];
  return (
    <>
      <video ref={film} className={`pour ${state}`} src={url(`hero/pour-${kind}-2.mp4`)} poster={url(`hero/start-${kind}-2.webp`)} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} onEnded={() => setState('done')} onError={() => setShow(false)} />
      <button type="button" className="again" onClick={press} aria-label={label} title={label}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {{ playing: <path d="M9 7v10M15 7v10" />, paused: <path d="M9 6.5v11l8.5-5.5z" />, done: <path d="M6 12a6.5 6.5 0 1 0 2.2-4.9M8.500 3.500v4h4" /> }[state]}
        </svg>
      </button>
    </>
  );
}

/* The cake stands on a counter in window light. Everything is measured in --u, half the width of the cake. */
function Hero() {
  return (
    <section className="hero" id="top">
      <picture>
        <source media="(max-width: 819px)" srcSet={`${url('hero/cake-phone-1100.webp')} 1100w, ${url('hero/cake-phone.webp')} 1840w`} sizes="180vw" width="1840" height="3020" />
        <img src={url('hero/cake-3300.webp')} srcSet={`${url('hero/cake-1800.webp')} 1800w, ${url('hero/cake-3300.webp')} 3317w`} sizes="150vw" width="3317" height="1767" alt={hero.alt} fetchPriority="high" />
      </picture>
      <Pour />
      <div className="inner">
        <div className="hero-text">
          <p className="small"><Star />{hero.small}</p>
          <h1>{hero.title[0]} <span>{hero.title[1]}</span></h1>
          <p className="about-us">{hero.text}</p>
          <Button href={hello} light>Order on WhatsApp</Button>
        </div>
      </div>
    </section>
  );
}

function Cravings() {
  return (
    <section className="cravings" id="cravings">
      <div className="head">
        <h2>{cravings.title}</h2>
        <a href={url('menu/')}>See the full menu</a>
      </div>
      <ul className="wall">
        {menu.map((c) => (
          <li key={c.id}>
            <a href={url(`menu/#${c.id}`)}>
              <span><img src={url(`menu/${c.id}-480.webp`)} srcSet={`${url(`menu/${c.id}-480.webp`)} 480w, ${url(`menu/${c.id}-900.webp`)} 900w`} sizes="(max-width: 819px) 46vw, 23vw" width="900" height="900" loading="lazy" alt="" /></span>
              <h3>{c.name}</h3>
              <p>{c.items.length} to choose from</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* A plain cake that turns into the finished one. It plays once when seen, then you can drag it. */
function Reveal() {
  const [cut, setCut] = useState(88);
  const box = useRef(null);
  const touched = useRef(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setCut(45); return undefined; }
    let frame;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const step = (now) => {
        if (touched.current) return;
        const t = Math.min((now - start) / 2600, 1);
        setCut(88 - 58 * (t * t * (3 - 2 * t)));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.55 });
    seen.observe(box.current);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return (
    <div className="reveal" ref={box} style={{ '--cut': `${cut}%` }}>
      <img src={url('hero/plain.webp')} width="1000" height="980" loading="lazy" alt="Plain ivory cake" />
      <img className="made" src={url('hero/made.webp')} width="1000" height="980" loading="lazy" alt="The same cake finished with dark red glaze, truffles and sugar flowers" />
      <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></i>
      <input type="range" min="0" max="100" value={Math.round(cut)} aria-label="Slide to decorate the cake" onPointerDown={() => { touched.current = true; }} onChange={(e) => { touched.current = true; setCut(Number(e.target.value)); }} />
    </div>
  );
}

function Custom() {
  const [occasion, setOccasion] = useState(custom.occasions[0]);
  const text = occasion === 'Something else'
    ? "Hi Miracle Munchies! I'd like a custom cake. Here's my idea: "
    : `Hi Miracle Munchies! I'd like a custom cake for: ${occasion}. Here's my idea: `;
  return (
    <section className="custom" id="custom">
      <div className="inner">
        <Reveal />
        <div>
          <h2>{custom.title}</h2>
          <p className="lead">{custom.text}</p>
          <div className="picks" role="group" aria-label="Occasion">
            {custom.occasions.map((o) => <button key={o} type="button" aria-pressed={o === occasion} onClick={() => setOccasion(o)}>{o}</button>)}
          </div>
          <Button href={wa(text)} light>Send us your idea</Button>
        </div>
      </div>
    </section>
  );
}

function Gifting() {
  const items = menu.find((c) => c.id === 'gifting').items;
  return (
    <section className="gifting" id="gifting">
      <div className="about">
        <h2>{gifting.title}</h2>
        <p className="lead">{gifting.text}</p>
        <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
        <div className="pair">
          <Button href={wa(gifting.ask)}>Ask about gifting</Button>
          <a href={url('menu/#gifting')}>See it on the menu</a>
        </div>
      </div>
      <img src={url('menu/gifting-900.webp')} width="900" height="900" loading="lazy" alt={gifting.alt} />
    </section>
  );
}

function How() {
  return (
    <section className="how" id="how">
      <div className="inner">
        <h2>{how.title}</h2>
        <ol>{how.steps.map(([t, d]) => <li key={t}><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
      </div>
    </section>
  );
}

function Nakshi() {
  return (
    <section className="nakshi" id="nakshi">
      <img src={url('cakes/close-redvelvet.webp')} width="1150" height="934" loading="lazy" alt="Swirls of ivory cream on a red velvet cake" />
      <div className="about">
        <h2>{nakshi.title}</h2>
        <p className="lead">{nakshi.placeholder} <em>{nakshi.todo}</em></p>
        <dl>{promise.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </div>
    </section>
  );
}

export default function App() {
  useGoToHash();
  return (
    <>
      <Header home />
      <main><Hero /><Cravings /><Custom /><Gifting /><How /><Nakshi /></main>
      <Footer />
      <Chat />
    </>
  );
}
