import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.js';
import { cravings, gifting, hero, how, nakshi, promise, visit, wa } from './content/site.js';
import { shop as site } from './content/shop.js';
import { status, week } from './lib/hours.js';
import { useArrive } from './lib/arrive.js';
import Festival from './Festival.jsx';
import Opening from './Opening.jsx';
import Take, { Loved } from './Take.jsx';
import { Box, Footer, Header, useGoToHash } from './shared.jsx';
import Maker from './Maker.jsx';
import Showcase from './Showcase.jsx';
import { Button, Star, url } from './ui.jsx';

/* The pour, on a loop. It lies exactly over the picture of the finished cake; if it can't play (data saver, low
   power mode, reduced motion) the picture simply shows. It rests while it is off the screen. */
function Pour() {
  const [kind] = useState(() => (matchMedia('(max-width: 819px)').matches ? 'phone' : 'desk'));
  const [show, setShow] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData);
  const film = useRef(null);
  useEffect(() => {
    const v = film.current;
    if (!v) return undefined;
    v.muted = true; // React leaves this off the tag, and phones only autoplay muted films
    const hide = () => setShow(false);
    const slow = setTimeout(() => { if (!v.currentTime) hide(); }, 7000);
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch((x) => { if (x.name === 'NotAllowedError') hide(); }); else v.pause(); });
    seen.observe(v.parentElement);
    const wide = matchMedia('(max-width: 819px)'); // turning a tablet changes the picture underneath
    wide.addEventListener('change', hide);
    return () => { clearTimeout(slow); seen.disconnect(); wide.removeEventListener('change', hide); };
  }, []);
  if (!show) return null;
  return <video ref={film} className="pour" src={url(`hero/pour-${kind}-3.mp4`)} poster={url(`hero/start-${kind}-2.webp`)} muted loop autoPlay playsInline preload="auto" aria-hidden="true" tabIndex={-1} onError={() => setShow(false)} />;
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
          <h1>{hero.title[0]} <span>{hero.title[1]}</span></h1>
          <p className="tag"><Star />{hero.tag}</p>
          <p className="small">{hero.small}</p>
          <p className="about-us">{hero.text}</p>
          <Button href={url('menu/')} light>Fill your box</Button>
        </div>
      </div>
    </section>
  );
}

function Gifting() {
  const c = menu.find((x) => x.id === 'gifting');
  return (
    <section className="gifting" id="gifting">
      <span className="ghost" aria-hidden="true">Gifting</span>
      <div className="inner">
        <div className="say">
          <h2>{gifting.title}</h2>
          <p>{gifting.text}</p>
          <dl className="extras">{gifting.extras.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          <Button href={wa(gifting.ask)} light>Ask about gifting</Button>
        </div>
        <img src={url('cut/gifting.webp')} width="824" height="900" loading="lazy" alt={gifting.alt} />
        {c && <div className="slip flat">
          <p className="slip-head">Gift boxes<span>{c.total} to choose from</span></p>
          <ul>{c.items.map((item) => <li key={item}><span>{item}<Loved c={c} item={item} /></span><Take small c={c} item={item} /></li>)}</ul>
          <a href={url('menu/#gifting')}>See it on the menu</a>
        </div>}
      </div>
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

function Studio() {
  const now = status(site);
  return (
    <section className="studio" id="visit">
      <div className="inner">
        <img className="room" src={url('studio.webp')} width="1290" height="1462" loading="lazy" alt={visit.alt} />
        <div className="meet">
          <h2 className="ghost">{visit.title}</h2>
          <p className="lead">{visit.text}</p>
          <figure id="nakshi">
            <img src={url('nakshi.webp')} width="740" height="716" loading="lazy" alt="Nakshi Shah in her white chef’s jacket, smiling" />
            <div><blockquote>“{visit.quote}”</blockquote><figcaption><b>{nakshi.name}</b>{nakshi.role}</figcaption></div>
          </figure>
          <p className="story">{nakshi.story}</p>
          <dl>
            <div><dt>Where</dt><dd>{site.address}</dd></div>
            <div><dt>Open</dt><dd>{week(site.hours).map(([d, h]) => <span key={d} className="day">{d}, {h === 'Closed' ? 'closed' : h}</span>)}<b className={`now ${now.open ? 'on' : ''}`}>{now.text}</b></dd></div>
            <div><dt>Call or WhatsApp</dt><dd>{site.phones.map((p) => <a key={p} href={`tel:${p.replaceAll(' ', '')}`}>{p}</a>)}</dd></div>
          </dl>
          <div className="calls"><Button href={wa(visit.ask)} light>Plan a visit</Button><a href={site.map} target="_blank" rel="noopener">Open in Google Maps</a><a href={site.rate} target="_blank" rel="noopener">Rate us on Google</a></div>
        </div>
        <dl className="promises">{promise.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </div>
    </section>
  );
}

export default function App() {
  useGoToHash();
  useArrive();
  const [sample] = useState(() => new URLSearchParams(location.search).has('opening'));
  return (
    <>
      <Header home />
      <main className="home"><Hero /><Festival /><Showcase title={cravings.title} /><Maker /><Gifting /><How /><Studio /></main>
      <Footer />
      <Box />
      {sample && <Opening />}
    </>
  );
}
