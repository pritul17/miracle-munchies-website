import { useEffect, useState } from 'react';
import menu, { sized } from './content/menu.js';
import { gifting, menuText, wa } from './content/site.js';
import { tones } from './content/tones.js';
import { useBox } from './cart.js';
import { useArrive } from './lib/arrive.js';
import Take, { Loved } from './Take.jsx';
import { Box, Footer, Header, useGoToHash } from './shared.jsx';
import { Cut, fit } from './Showcase.jsx';
import { Catalogue, Choice, glide } from './ui.jsx';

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
    strip.scrollTo({ left: link.offsetLeft - strip.clientWidth / 2 + link.clientWidth / 2, behavior: glide() });
  }, [now]);
  return (
    <nav className="strip" aria-label="Menu categories">
      <div>{menu.map((c) => <a key={c.id} href={`#${c.id}`} aria-current={c.id === now ? 'true' : undefined}>{c.name}</a>)}</div>
    </nav>
  );
}

/* One thing on the menu. Where it comes in sizes, pick the size first. */
function Treat({ c, g, item }) {
  const box = useBox();
  const [size, setSize] = useState(g.sizes?.[0]);
  const label = size ? sized(item, g, size) : item;
  const any = box[`${c.id}|${label}`] || g.sizes?.some((s) => box[`${c.id}|${sized(item, g, s)}`]);
  return (
    <li className={any ? 'in' : ''}>
      <h3>{item}<Loved c={c} item={item} /></h3>
      {g.sizes && <Choice kind="sizes" label={`Size of ${item}`} list={g.sizes.map((s) => [s, s])} value={size} set={setSize} />}
      <Take c={c} item={item} label={label} />
    </li>
  );
}

export default function Menu() {
  const [find, setFind] = useState(() => new URLSearchParams(location.search).get('find') || '');
  useEffect(() => { // the search is part of the address, so it survives a reload and can be shared
    const u = new URL(location.href);
    if (find.trim()) u.searchParams.set('find', find.trim()); else u.searchParams.delete('find');
    history.replaceState(null, '', u);
  }, [find]);
  useGoToHash();
  useArrive();
  const q = find.trim().toLowerCase();
  const has = (t) => t.toLowerCase().includes(q);
  const hits = menu.map((c) => [c, c.groups.map((g) => ({ ...g, items: g.items.filter((i) => !q || has(i) || has(c.name) || (g.name && has(g.name))) })).filter((g) => g.items.length)]);
  return (
    <>
      <Header page="menu" />
      <main className="menu" id="main">
        <div className="intro">
          <h1>{menuText.title}</h1>
          <p>{menuText.intro}</p>
          <label className="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500" /><path d="M16 16l4.500 4.500" /></svg><input type="search" name="find" autoComplete="off" enterKeyHint="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a treat: Biscoff, mango, Nutella" aria-label="Find a treat" /></label>
          <Catalogue className="get" />
        </div>
        <Strip />
        {hits.map(([c, groups]) => (
          <section key={c.id} id={c.id} className="group" hidden={!groups.length} style={{ '--top': tones[c.id][0], '--low': tones[c.id][1] }}>
            <div className="poster">
              <h2 className="ghost" style={{ '--fs': fit(c.name), '--n': c.name.length }}>{c.name}</h2>
              <Cut id={c.id} lazy={c !== menu[0]} />
            </div>
            <div className="card">
              <p className="tally">{c.total} to choose from</p>
              {groups.map((g) => (
                <div key={g.name || c.id} className="kind">
                  {g.name && <h3 className="kind-name">{g.name}{g.sizes && <span>{g.sizes.join(' / ')}</span>}</h3>}
                  <ul className="treats">{g.items.map((item) => <Treat key={item} c={c} g={g} item={item} />)}</ul>
                </div>
              ))}
              {c.id === 'gifting' && <dl className="extras">{gifting.extras.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>}
            </div>
          </section>
        ))}
        {hits.every(([, l]) => !l.length) && <p className="nothing" role="status">Nothing called “{find}” on the menu. <a href={wa(`Hi Miracle Munchies! Can you make ${find}? `)} target="_blank" rel="noopener">Ask us if we can make it</a></p>}
      </main>
      <Footer />
      <Box bar />
    </>
  );
}
