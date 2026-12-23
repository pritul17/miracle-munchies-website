import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.json';
import { cakes, custom, flavours, hero, menuText, nakshi, order, orderLink, promise, site, wa } from './content/site.js';
import { Button, CakeImage, Chevron, WhatsAppIcon, url } from './ui.jsx';

const hello = wa("Hi Miracle Munchies! I'd like to order ");

function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 12);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <header className={`bar ${solid ? 'solid' : ''}`}>
      <a className="brand" href="#top" aria-label="Miracle Munchies home">Miracle Munchies<small>Addictively Delicious</small></a>
      <nav aria-label="Main">
        <a className="wide" href="#flavours">Flavours</a><a href="#menu">Menu</a><a className="wide" href="#custom">Custom cakes</a><a className="wide" href="#nakshi">About</a>
      </nav>
      <a className="pill" href="#order">Order</a>
    </header>
  );
}

/* Crumbs and truffles that burst out from the cake and then drift.
   [picture, left %, top %, size in vw, turn, blur px, seconds per drift, narrow screens too] */
const bits = [
  [0, 47.5, 15, 2.3, 20, 0, 9, 1], [1, 53.5, 33, 1.3, 80, 0, 7], [4, 90.5, 15, 3.4, 0, 0, 10, 1], [2, 95, 41, 1.7, 140, 0, 8, 1],
  [3, 60.5, 11, 1.1, 200, 0.6, 8], [0, 81.5, 13, 1.1, 60, 0.5, 9], [5, 46, 47, 1.7, 0, 0, 11], [1, 85, 21, 0.8, 10, 0, 7, 1],
  [2, 56.5, 21, 0.75, 300, 0.8, 10, 1], [3, 97.5, 24, 1, 120, 1, 9], [1, 43, 22, 0.7, 30, 1, 8], [0, 97, 62, 1.1, 250, 0.4, 8],
];

function Hero() {
  return (
    <section className="hero" id="top">
      <picture>
        <source media="(max-width: 599px)" srcSet={url('hero/hero-m.webp')} width="1080" height="2066" />
        <img className="scene" src={url('hero/hero-1600.webp')} srcSet={`${url('hero/hero-1600.webp')} 1600w, ${url('hero/hero-2560.webp')} 2560w`} sizes="max(100vw, 160vh)" width="2560" height="1440" alt={hero.alt} fetchPriority="high" />
      </picture>
      <div className="bits" aria-hidden="true">
        {bits.map(([n, x, y, w, turn, blur, s, both], i) => (
          <i key={i} className={both ? '' : 'wide'} style={{ '--x': x, '--y': y, '--w': w, '--turn': `${turn}deg`, '--s': `${s}s`, '--i': i, filter: blur ? `blur(${blur}px)` : undefined }}>
            <img src={url(`hero/bit-${n}.webp`)} width="180" height="180" alt="" />
          </i>
        ))}
      </div>
      <div className="hero-text">
        <p className="small">{hero.small}</p>
        <h1>{hero.title[0]} <span>{hero.title[1]}</span></h1>
        <p>{hero.text}</p>
        <Button href={hello}>Order on WhatsApp <span aria-hidden="true">→</span></Button>
      </div>
      <a className="cue" href="#flavours"><i aria-hidden="true" />See the flavours</a>
    </section>
  );
}

function Flavours() {
  const row = useRef(null);
  const [edge, setEdge] = useState([true, false]);
  const look = () => { const r = row.current; setEdge([r.scrollLeft < 4, r.scrollLeft + r.clientWidth > r.scrollWidth - 4]); };
  const slide = (d) => { const r = row.current; r.scrollBy({ left: d * (r.firstElementChild.offsetWidth + 24), behavior: 'smooth' }); };
  return (
    <section className="flavours" id="flavours">
      <h2>{flavours.title}</h2>
      <div className="slider">
        <button type="button" className="arrow" aria-label="Previous cakes" disabled={edge[0]} onClick={() => slide(-1)}><Chevron back /></button>
        <ul ref={row} onScroll={look} tabIndex={-1}>
          {cakes.map((c) => (
            <li key={c.id}>
              <a href={orderLink(c.item)} target="_blank" rel="noopener" aria-label={`Ask about ${c.item} on WhatsApp`}>
                <span className="tile"><CakeImage id={c.id} sizes="(min-width: 900px) 24vw, 62vw" /></span>
                <h3>{c.item}</h3>
                <p>{c.line}</p>
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="arrow" aria-label="Next cakes" disabled={edge[1]} onClick={() => slide(1)}><Chevron /></button>
      </div>
      <p className="note">{flavours.note}</p>
    </section>
  );
}

function Menu() {
  const [open, setOpen] = useState(menu[0].id);
  const shelf = menu.find((g) => g.id === open);
  return (
    <section className="menu" id="menu">
      <div className="inner">
        <div className="menu-head"><h2>{menuText.title}</h2><p>{menuText.intro}</p></div>
        <div className="menu-body">
          <div className="shelves" role="group" aria-label="Menu sections">
            {menu.map((g) => <button key={g.id} type="button" aria-pressed={g.id === open} onClick={() => setOpen(g.id)}>{g.name}</button>)}
          </div>
          <ul className="items" key={open} aria-label={shelf.name} aria-live="polite">
            {shelf.items.map((item) => <li key={item}><a href={orderLink(`${item} (${shelf.name})`)} target="_blank" rel="noopener">{item}</a></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Custom() {
  const [occasion, setOccasion] = useState(custom.occasions[0]);
  const text = occasion === 'Something else'
    ? "Hi Miracle Munchies! I'd like a custom cake. Here's my idea: "
    : `Hi Miracle Munchies! I'd like a custom cake for: ${occasion}. Here's my idea: `;
  return (
    <section className="custom" id="custom">
      <div className="inner split">
        <div className="tile tall"><img src={url('cakes/tier-548.webp')} width="548" height="703" loading="lazy" alt="Two-tier celebration cake with sugar flowers" /></div>
        <div>
          <h2>{custom.title}</h2>
          <p className="lead">{custom.text}</p>
          <div className="chips" role="group" aria-label="Occasion">
            {custom.occasions.map((o) => <button key={o} type="button" aria-pressed={o === occasion} onClick={() => setOccasion(o)}>{o}</button>)}
          </div>
          <Button href={wa(text)}>Tell us your idea <span aria-hidden="true">→</span></Button>
        </div>
      </div>
    </section>
  );
}

function Nakshi() {
  return (
    <section className="nakshi" id="nakshi">
      <div className="inner split">
        <div>
          <h2>{nakshi.title}</h2>
          <p className="lead">{nakshi.placeholder} <em>{nakshi.todo}</em></p>
          <ul className="promise">{promise.points.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
        </div>
        <div className="tile tall photo"><p>{nakshi.photo}</p></div>
      </div>
    </section>
  );
}

function Order() {
  return (
    <footer className="order" id="order">
      <div className="inner">
        <h2>{order.title}</h2>
        <ol>{order.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <Button href={hello} light>Order on WhatsApp <span aria-hidden="true">→</span></Button>
        <div className="foot">
          <img src={url('brand/logo-white.webp')} width="480" height="487" loading="lazy" alt="Miracle Munchies, Addictively Delicious" />
          <address>
            <a href={`tel:+${site.whatsapp}`}>{site.phone}</a>
            <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span>{site.area}</span>
          </address>
          <a className="credit" href="https://nyxtree.com/work/miracle-munchies" target="_blank" rel="noopener">Website by NyxTree</a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main><Hero /><Flavours /><Menu /><Custom /><Nakshi /></main>
      <Order />
      <a className="chat" href={hello} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><WhatsAppIcon /></a>
    </>
  );
}
