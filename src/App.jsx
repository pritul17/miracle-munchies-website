import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.json';
import { cravings, custom, hero, nakshi, promise, wa } from './content/site.js';
import { Chat, Footer, Header, hello, useGoToHash } from './shared.jsx';
import { Button, Star, url } from './ui.jsx';

/* The stage is a square picture that starts right under the header. The cake stands low in it, so there is
   a clear path above for sauce to be poured from the top. A square video can replace the picture as it is. */
const bits = [[4, 80, 21, 6, 0, 9], [0, 9, 33, 4.6, 20, 8], [2, 90, 47, 3.4, 140, 7], [3, 20, 17, 2.6, 200, 10], [1, 71, 13, 2.2, 80, 8]];

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="inner">
        <div className="hero-text">
          <p className="small"><Star />{hero.small}</p>
          <h1>{hero.title[0]} <span>{hero.title[1]}</span></h1>
          <p className="about-us">{hero.text}</p>
          <Button href={hello} light>Order on WhatsApp</Button>
        </div>
        <div className="stage">
          <img src={url('hero/stage.webp')} srcSet={`${url('hero/stage-900.webp')} 900w, ${url('hero/stage.webp')} 1400w`} sizes="(max-width: 819px) 118vw, 640px" width="1400" height="1400" alt={hero.alt} fetchPriority="high" />
          <div className="bits" aria-hidden="true">
            {bits.map(([n, x, y, w, turn, s], i) => <img key={i} src={url(`hero/bit-${n}.webp`)} width="180" height="180" alt="" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, '--turn': `${turn}deg`, animationDuration: `${s}s`, animationDelay: `${-i * 2}s` }} />)}
          </div>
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
      <main><Hero /><Cravings /><Custom /><Nakshi /></main>
      <Footer />
      <Chat />
    </>
  );
}
