import { useEffect, useState } from 'react';
import menu from './content/menu.json';
import { menuText, wa } from './content/site.js';
import { Chat, Footer, Header, useGoToHash } from './shared.jsx';
import { Button, url } from './ui.jsx';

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
  // chosen items, as "category|item"
  const [list, setList] = useState([]);
  const toggle = (k) => setList((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  useGoToHash();
  const lines = menu.map((c) => [c.name, list.filter((k) => k.startsWith(`${c.id}|`)).map((k) => k.split('|')[1])]).filter(([, l]) => l.length);
  const text = `Hi Miracle Munchies! I'd like to order:\n${lines.map(([n, l]) => `${n}: ${l.join(', ')}`).join('\n')}\n\nPlease tell me the price and when it can be ready.`;
  return (
    <>
      <Header />
      <main className="menu">
        <div className="intro"><h1>{menuText.title}</h1><p>{menuText.intro}</p></div>
        <Strip />
        {menu.map((c, n) => (
          <section key={c.id} id={c.id} className="group">
            <img src={url(`menu/${c.id}-900.webp`)} width="900" height="900" loading={n ? 'lazy' : 'eager'} alt={`${c.name} on a rose background`} />
            <div>
              <h2>{c.name}</h2>
              <ul>
                {c.items.map((item) => {
                  const k = `${c.id}|${item}`;
                  const on = list.includes(k);
                  return <li key={k}><button type="button" aria-pressed={on} onClick={() => toggle(k)}>{item}<i aria-hidden="true" /></button></li>;
                })}
              </ul>
            </div>
          </section>
        ))}
      </main>
      <Footer />
      {list.length ? (
        <div className="tray" role="region" aria-label="Your list">
          <p aria-live="polite"><b>{list.length} {list.length === 1 ? 'item' : 'items'}</b><span> on your list</span></p>
          <button type="button" onClick={() => setList([])}>Clear</button>
          <Button href={wa(text)}>Send on WhatsApp</Button>
        </div>
      ) : <Chat />}
    </>
  );
}
