import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.json';
import { cravings, designer, gifting, hero, how, nakshi, promise, site, visit, wa } from './content/site.js';
import { Box, Footer, Header, useGoToHash } from './shared.jsx';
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

function Custom() {
  const [first, ...rest] = designer.styles;
  return (
    <section className="custom" id="custom">
      <a className="lead-cake" href={url('design/')} aria-label="Design your cake"><img src={url(`styles/${first[0]}.webp`)} width="1200" height="1200" loading="lazy" alt="Tall white cake with pink drip, strawberries, blueberries and chocolate hearts" /></a>
      <div>
        <h2>{designer.title}</h2>
        <p className="lead">{designer.text}</p>
        <ul>{rest.slice(0, 5).map(([id, name]) => <li key={id}><a href={url(`design/#${id}`)}><img src={url(`styles/${id}-240.webp`)} width="240" height="240" loading="lazy" alt="" />{name}</a></li>)}</ul>
        <Button href={url('design/')}>Start designing</Button>
      </div>
    </section>
  );
}

function Studio() {
  return (
    <section className="studio" id="visit">
      <div className="inner">
        <img className="room" src={url('studio.webp')} width="1290" height="1462" loading="lazy" alt={visit.alt} />
        <div className="meet">
          <h2>{visit.title}</h2>
          <p className="lead">{visit.text}</p>
          <figure id="nakshi">
            <img src={url('nakshi.webp')} width="740" height="716" loading="lazy" alt="Nakshi Shah in her white chef’s jacket, smiling" />
            <div><blockquote>“{visit.quote}”</blockquote><figcaption>{nakshi.placeholder} <em>{nakshi.todo}</em></figcaption></div>
          </figure>
          <dl>{visit.facts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          <div className="calls"><Button href={wa(visit.ask)}>Plan a visit</Button><a href={`tel:+${site.whatsapp}`}>{site.phone}</a></div>
        </div>
        <dl className="promises">{promise.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </div>
    </section>
  );
}

export default function App() {
  useGoToHash();
  return (
    <>
      <Header home />
      <main><Hero /><Showcase title={cravings.title} /><Custom /><Gifting /><How /><Studio /></main>
      <Footer />
      <Box />
    </>
  );
}
