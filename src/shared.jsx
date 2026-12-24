import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.js';
import { tones } from './content/tones.js';
import { clearBox, count, setQty, useBox } from './cart.js';
import { note, site, wa } from './content/site.js';
import { BoxIcon, Button, Choice, Stepper, WhatsAppIcon, url } from './ui.jsx';

export const hello = wa("Hi Miracle Munchies! I'd like to order ");

// The page is drawn after it loads, so a link to a section has to be followed by hand
export function useGoToHash() {
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); }, []);
}

export function Header({ home, page }) {
  const n = count(useBox());
  const at = (hash) => (home ? hash : url(hash));
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 300);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <header className={`bar ${solid ? 'solid' : ''}`}>
      <a className="brand" href={home ? '#top' : url('')} aria-label="Miracle Munchies home"><img src={url('brand/logo-rose.webp')} width="480" height="487" alt="Miracle Munchies, Addictively Delicious" /></a>
      <nav aria-label="Main">
        <a href={url('menu/')} aria-current={page === 'menu' ? 'page' : undefined}>Menu</a><a href={url('design/')} aria-current={page === 'design' ? 'page' : undefined}>Design<span>{'\u00a0a cake'}</span></a><a href={at('#gifting')}>Gifting</a><a href={at('#visit')}>Our studio</a>
      </nav>
      <button type="button" className="pill" onClick={openBox} aria-label={n ? `Your box, ${n} inside` : 'Your box'}><BoxIcon /><span><span>Your </span>box</span>{n ? <b key={n}>{n}</b> : null}</button>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="inner">
        <img src={url('brand/logo-white.webp')} width="480" height="487" loading="lazy" alt="Miracle Munchies, Addictively Delicious" />
        <address>
          {site.phones.map((p) => <a key={p} href={`tel:${p.replaceAll(' ', '')}`}>{p}</a>)}
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
          <a className="place" href={site.map} target="_blank" rel="noopener">{site.address}</a>
        </address>
        <div className="fine">
          <a href={url('miracle-munchies-menu.pdf')} download="Miracle Munchies menu.pdf">Download the menu (PDF)</a>
          <p>{note}</p>
          <a href="https://nyxtree.com/work/miracle-munchies" target="_blank" rel="noopener">Website by NyxTree</a>
        </div>
      </div>
    </footer>
  );
}

const openBox = () => document.getElementById('box')?.showModal();

/* The box, as an order slip that slides in. It writes the WhatsApp message. */
export function Box({ bar }) {
  const box = useBox();
  const n = count(box);
  const [how, setHow] = useState('Pick-up');
  const [day, setDay] = useState('');
  const dialog = useRef(null);
  const groups = menu.map((c) => [c, c.all.filter((i) => box[`${c.id}|${i}`])]).filter(([, l]) => l.length);
  const nice = day && new Date(`${day}T12:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' });
  const text = `Hi Miracle Munchies! I'd like to order:\n${groups.map(([c, l]) => `\n${c.name}\n${l.map((i) => `${box[`${c.id}|${i}`]} x ${i}`).join('\n')}`).join('\n')}\n\n${how}${nice ? ` on ${nice}` : ''}. Please tell me the price and when it can be ready.`;
  return (
    <>
      {bar && n ? (
        <button type="button" className="tray" onClick={openBox}><BoxIcon /><span aria-live="polite"><b>{n} {n === 1 ? 'treat' : 'treats'}</b> in your box</span><em>View box</em></button>
      ) : <Chat />}
      <Up />
      <dialog id="box" ref={dialog} aria-label="Your box" onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div className="sheet">
          <div className="sheet-head"><h2>Your box</h2><button type="button" className="shut" onClick={() => dialog.current.close()} aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
          {n ? (
            <>
              <div className="rows">
                {groups.map(([c, l]) => (
                  <section key={c.id}>
                    <h3><span style={{ background: `linear-gradient(${tones[c.id][0]}, ${tones[c.id][1]})` }}><img src={url(`cut/${c.id}-480.webp`)} width={tones[c.id][2]} height={tones[c.id][3]} alt="" /></span>{c.name}</h3>
                    <ul>{l.map((i) => { const k = `${c.id}|${i}`; return <li key={k}><span>{i}</span><Stepper name={i} n={box[k]} set={(v) => setQty(k, v)} /></li>; })}</ul>
                  </section>
                ))}
              </div>
              <div className="when">
                <Choice label="Pick-up or delivery" list={[['Pick-up', 'Pick-up'], ['Delivery', 'Delivery']]} value={how} set={setHow} />
                <label>For which day?<input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></label>
              </div>
              <Button href={wa(text)}><WhatsAppIcon />Send on WhatsApp</Button>
              <p className="hint">Nakshi will confirm the price and time. <button type="button" onClick={clearBox}>Empty the box</button></p>
            </>
          ) : (
            <div className="empty"><p>Your box is empty. Pick a few treats and they’ll wait here for you.</p><Button href={url('menu/')}>Open the menu</Button><a href={hello} target="_blank" rel="noopener">Or just message us</a></div>
          )}
        </div>
      </dialog>
    </>
  );
}

// Back to the top
function Up() {
  const [far, setFar] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const f = () => { // only while heading back up, so it never sits on the buttons someone is reading towards
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setFar(y < last && y > window.innerHeight * 0.9);
      last = y;
    };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const go = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return <button type="button" className={`up ${far ? 'on' : ''}`} onClick={go} aria-label="Back to top" inert={far ? undefined : true}><svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>;
}

const Chat = () => <a className="chat" href={hello} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><WhatsAppIcon /></a>;
