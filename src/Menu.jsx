import { useEffect, useState } from 'react';
import menu from './content/menu.json';
import { menuText, wa } from './content/site.js';
import { tones } from './content/tones.js';
import { setQty, useBox } from './cart.js';
import { Box, Footer, Header, useGoToHash } from './shared.jsx';
import { Cut, fit } from './Showcase.jsx';
import { Stepper, url } from './ui.jsx';

/* The strip of category names that follows the page and marks where you are */
function Strip() {
  const [now, setNow] = useState(menu[0].id);
  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setNow(e.target.id)), { rootMargin: '-30% 0px -65% 0px' });
    menu.forEach((c) => seen.observe(document.getElementById(c.id)));
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    const strip = document.querySelector('.strip div');
    const link = strip.querySelector(`[href="#${now}"]`);
    strip.scrollTo({ left: link.offsetLeft - strip.clientWidth / 2 + link.clientWidth / 2, behavior: 'smooth' });
  }, [now]);
  return (
    <nav className="strip" aria-label="Menu categories">
      <div>{menu.map((c) => <a key={c.id} href={`#${c.id}`} aria-current={c.id === now ? 'true' : undefined}>{c.name}</a>)}</div>
    </nav>
  );
}

export default function Menu() {
  const box = useBox();
  const [find, setFind] = useState('');
  useGoToHash();
  const q = find.trim().toLowerCase();
  const hits = menu.map((c) => [c, c.items.filter((i) => !q || i.toLowerCase().includes(q) || c.name.toLowerCase().includes(q))]);
  return (
    <>
      <Header />
      <main className="menu">
        <div className="intro">
          <h1>{menuText.title}</h1>
          <p>{menuText.intro}</p>
          <label className="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500" /><path d="M16 16l4.500 4.500" /></svg><input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a treat: Biscoff, mango, Nutella" aria-label="Find a treat" /></label>
        </div>
        <Strip />
        {hits.map(([c, items]) => (
          <section key={c.id} id={c.id} className="group" hidden={!items.length} style={{ '--top': tones[c.id][0], '--low': tones[c.id][1] }}>
            <div className="poster">
              <h2 className="ghost" style={{ '--fs': fit(c.name) }}>{c.name}</h2>
              <Cut id={c.id} lazy={c !== menu[0]} />
              <p>{c.items.length} to choose from</p>
            </div>
            <ul className="treats">
              {items.map((item, i) => {
                const k = `${c.id}|${item}`;
                const n = box[k] || 0;
                return (
                  <li key={k} className={n ? 'in' : ''}>
                    <span className="peek" style={{ '--px': `${(i * 37) % 41 + 30}%`, '--py': `${(i * 53) % 31 + 42}%`, backgroundImage: `url(${url(`cut/${c.id}.webp`)})` }} aria-hidden="true" />
                    <h3>{item}</h3>
                    <Stepper name={item} n={n} set={(v) => setQty(k, v)} />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {hits.every(([, l]) => !l.length) && <p className="nothing">Nothing called “{find}” on the menu. <a href={wa(`Hi Miracle Munchies! Can you make ${find}? `)} target="_blank" rel="noopener">Ask us if we can make it</a></p>}
      </main>
      <Footer />
      <Box bar />
    </>
  );
}
