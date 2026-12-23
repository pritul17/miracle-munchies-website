import { useEffect, useRef, useState } from 'react';
import { cravings, custom, hero, nakshi, note, promise, site, wa } from './content/site.js';
import { Button, Star, WhatsAppIcon, url } from './ui.jsx';

const hello = wa("Hi Miracle Munchies! I'd like to order ");

function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 300);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <header className={`bar ${solid ? 'solid' : ''}`}>
      <a className="brand" href="#top" aria-label="Miracle Munchies home"><img src={url('brand/logo-rose.webp')} width="480" height="487" alt="Miracle Munchies, Addictively Delicious" /></a>
      <nav aria-label="Main">
        <a href="#cravings">Our cakes</a><a href="#custom">Custom cakes</a><a href="#nakshi">About</a>
      </nav>
      <a className="pill" href={hello} target="_blank" rel="noopener">Order now</a>
    </header>
  );
}

/* Crumbs and truffles drifting round the cake: [picture, left %, top %, size %, turn, seconds] */
const bits = [[4, 86, 6, 6, 0, 9], [0, 4, 14, 4.4, 20, 8], [2, 91, 38, 3.4, 140, 7], [3, 14, 2, 2.4, 200, 10], [1, 76, 1, 2, 80, 8]];

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="inner">
        <div className="hero-text">
          <p className="small"><Star />{hero.small}</p>
          <h1>{hero.title[0]} <span>{hero.title[1]}</span></h1>
          <p>{hero.text}</p>
          <Button href={hello} light>Order on WhatsApp</Button>
        </div>
        <div className="hero-cake">
          <img src={url('hero/cake.webp')} srcSet={`${url('hero/cake-900.webp')} 900w, ${url('hero/cake.webp')} 1500w`} sizes="(max-width: 819px) 125vw, 68vw" width="1500" height="1120" alt={hero.alt} fetchPriority="high" />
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
      <div className="inner head">
        <h2>{cravings.title}</h2>
        <p>{cravings.text}</p>
      </div>
      <ul className="wall">
        {cravings.items.map((c) => (
          <li key={c.id}>
            <a href={wa(`Hi Miracle Munchies! I'd like ${c.ask}. Which ones can you make for me?`)} target="_blank" rel="noopener">
              <img src={url(`cakes/close-${c.id}.webp`)} width="860" height="1125" loading="lazy" alt="" />
              <div><h3>{c.name}</h3><p>{c.cakes}</p></div>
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
  return (
    <>
      <Header />
      <main><Hero /><Cravings /><Custom /><Nakshi /></main>
      <footer className="foot">
        <div className="inner">
          <img src={url('brand/logo-white.webp')} width="480" height="487" loading="lazy" alt="Miracle Munchies, Addictively Delicious" />
          <address>
            <a href={`tel:+${site.whatsapp}`}>{site.phone}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
            <span>{site.area}</span>
          </address>
          <div className="fine">
            <p>{note}</p>
            <a href="https://nyxtree.com/work/miracle-munchies" target="_blank" rel="noopener">Website by NyxTree</a>
          </div>
        </div>
      </footer>
      <a className="chat" href={hello} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><WhatsAppIcon /></a>
    </>
  );
}
