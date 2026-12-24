import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.js';
import { canRestore, clearBox, count, restoreBox, setQty, useBox } from './cart.js';
import { note, wa } from './content/site.js';
import { shop as site } from './content/shop.js';
import { india } from './lib/hours.js';
import GiftBox, { pieces } from './GiftBox.jsx';
import { record, refFor } from './lib/orders.js';
import { changed } from './lib/store.js';
import { BoxIcon, Button, Choice, Logo, Sign, Stepper, WhatsAppIcon, glide, url } from './ui.jsx';

export const hello = wa("Hi Miracle Munchies! I'd like to order ");

// The page is drawn after it loads, so a link to a section has to be followed by hand
export function useGoToHash() {
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); }, []);
}

export function Header({ home, page }) {
  const n = count(useBox());
  const at = (hash) => (home ? hash : url(hash));
  const [solid, setSolid] = useState(false);
  const [over, setOver] = useState(false);
  useEffect(() => {
    const f = () => {
      setSolid(window.scrollY > 300);
      /* On phones the cake stays pinned behind the header, so no shade is needed until it starts to leave. */
      const pinned = page === 'design' && window.innerWidth < 820 && document.querySelector('.frame');
      setOver(pinned ? pinned.getBoundingClientRect().top < -6 : window.scrollY > 24);
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <>
    <a className="skip" href="#main">Skip to the page</a>
    {changed() && <p className="trying">You’re seeing your own changes, on this device only.<a href={url('admin/')}>Back to the board</a></p>}
    {site.notice && <p className="news">{site.notice}</p>}
    <header className={`bar ${home ? 'home' : page || ''}-bar ${solid ? 'solid' : ''} ${over ? 'over' : ''}`}>
      <a className="brand" href={home ? '#top' : url('')} aria-label="Miracle Munchies home"><Logo kind="white" sizes="70px" /></a>
      <nav aria-label="Main">
        <a href={url('menu/')} aria-current={page === 'menu' ? 'page' : undefined}>Menu</a><a href={url('design/')} aria-current={page === 'design' ? 'page' : undefined}>Design<span>{'\u00a0a cake'}</span></a><a href={at('#gifting')}>Gifting</a><a href={at('#visit')}>Our studio</a>
      </nav>
      <button type="button" className="pill" onClick={openBox}><BoxIcon /><span><span>Your </span>box</span>{n ? <b key={n}>{n > 99 ? '99+' : n}<span className="unseen"> inside</span></b> : null}</button>
    </header>
    <p className="unseen" role="status">{n ? `${n} ${n === 1 ? 'treat' : 'treats'} in your box` : ''}</p>
    </>
  );
}

export function Footer() {
  const ways = [[hello, 'WhatsApp', <WhatsAppIcon key="w" />], [`tel:${site.phones[0].replaceAll(' ', '')}`, 'Call', <Sign key="c" n="phone" />], [site.instagram, 'Instagram', <Sign key="i" n="insta" />], [`mailto:${site.email}`, 'Email', <Sign key="e" n="mail" />], [site.map, 'Find us', <Sign key="m" n="pin" />]];
  return (
    <footer className="foot">
      <div className="inner">
        <Logo kind="white" sizes="128px" loading="lazy" />
        <ul className="ways">{ways.map(([href, name, icon]) => <li key={name}><a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}><i>{icon}</i>{name}</a></li>)}</ul>
        <p className="links"><a href={url('miracle-munchies-menu.pdf')} download="Miracle Munchies menu.pdf">Download the menu</a><a href={site.rate} target="_blank" rel="noopener">Rate us on Google</a></p>
        <div className="fine"><p>{note}</p><a href="https://nyxtree.com/work/miracle-munchies" target="_blank" rel="noopener">Website by NyxTree</a></div>
      </div>
    </footer>
  );
}

const openBox = () => { const d = document.getElementById('box'); if (d && !d.open) { d.showModal(); d.dispatchEvent(new Event('opened')); } };

/* The box: what's picked drops into a gift box. Wrapping it closes the lid, ties the ribbon and leaves one button:
   the WhatsApp message, ready to send. */
export function Box({ bar }) {
  const box = useBox();
  const n = count(box);
  const [how, setHow] = useState('Pick-up');
  const [day, setDay] = useState('');
  const [open, setOpen] = useState(false);
  const [wrap, setWrap] = useState(false); // closing or closed
  const [tied, setTied] = useState(false); // the bow is on
  const dialog = useRef(null), send = useRef(null);
  useEffect(() => {
    const d = dialog.current;
    let later; // the box keeps its contents while it slides away
    const clean = () => { setOpen(false); setWrap(false); setTied(false); };
    const on = () => { if (later) { clearTimeout(later); later = 0; clean(); } setTimeout(() => setOpen(true)); };
    const off = () => { clearTimeout(later); later = setTimeout(() => { later = 0; clean(); }, 230); };
    d.addEventListener('opened', on); d.addEventListener('close', off);
    return () => { clearTimeout(later); d.removeEventListener('opened', on); d.removeEventListener('close', off); };
  }, []);
  useEffect(() => { if (!n) { setWrap(false); setTied(false); } }, [n]);
  useEffect(() => { if (tied) send.current?.querySelector('a').focus({ preventScroll: true }); }, [tied]);
  const groups = menu.map((c) => [c, c.all.filter((i) => box[`${c.id}|${i}`])]).filter(([, l]) => l.length);
  const counts = groups.map(([c, l]) => [c.id, l.reduce((a, i) => a + box[`${c.id}|${i}`], 0)]);
  const shown = pieces(counts).length;
  const nice = day && new Date(`${day}T12:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' });
  const items = groups.flatMap(([c, l]) => l.map((i) => [c.id, i, box[`${c.id}|${i}`]]));
  const ref = wrap ? refFor(JSON.stringify([items, how, day])) : '';
  const text = `Hi Miracle Munchies! I'd like to order (${ref}):\n${groups.map(([c, l]) => `\n${c.name}\n${l.map((i) => `${box[`${c.id}|${i}`]} x ${i}`).join('\n')}`).join('\n')}\n\n${how}${nice ? ` on ${nice}` : ''}. Please tell me the price and when it can be ready.`;
  const treats = `${n} ${n === 1 ? 'treat' : 'treats'}`;
  return (
    <>
      {bar && n ? (
        <button type="button" className="tray" onClick={openBox}><BoxIcon /><span><b>{treats}</b> in your box</span><em>View box</em></button>
      ) : <Chat />}
      <Up />
      <dialog id="box" ref={dialog} aria-label="Your box" onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div className={`sheet ${wrap ? 'wrapped' : ''}`}>
          <div className="sheet-head"><h2>{tied ? 'All wrapped up' : 'Your box'}</h2><button type="button" className="shut" onClick={() => dialog.current.close()} aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
          <div className={`gift ${n ? '' : 'bare'}`}>
            <GiftBox counts={counts} open={open} wrapped={wrap && n > 0} onDone={() => setTied(true)} />
            {n > shown && !wrap && <span className="plus">and {n - shown} more</span>}
            {tied && <p className="label"><b>{treats}</b>{how}{nice ? `, ${nice}` : ''}</p>}
          </div>
          {!n ? (
            <div className="empty">{canRestore() ? <p>You emptied your box. <button type="button" className="back" onClick={restoreBox}>Put it back</button></p> : <p>Your box is empty. Pick a few treats and watch them drop in.</p>}<Button href={url('menu/')}>Open the menu</Button><a href={hello} target="_blank" rel="noopener">Or just message us</a></div>
          ) : wrap ? (
            <div className={`ready ${tied ? 'on' : ''}`} ref={send} inert={tied ? undefined : true}>
              <ul className="inside">{groups.map(([c, l]) => <li key={c.id}><b>{c.name}</b>{l.map((i) => `${box[`${c.id}|${i}`]} x ${i}`).join(', ')}</li>)}</ul>
              <Button href={wa(text)} onClick={() => record({ ref, kind: 'box', day, how, items })}><WhatsAppIcon />Send on WhatsApp</Button>
              <p className="hint">Your order number is {ref}. Nakshi will confirm the price and time. <button type="button" onClick={() => { setWrap(false); setTied(false); }}>Open the box again</button></p>
            </div>
          ) : (
            <>
              <div className="rows">
                {groups.map(([c, l]) => (
                  <section key={c.id}>
                    <h3>{c.name}</h3>
                    <ul>{l.map((i) => { const k = `${c.id}|${i}`; return <li key={k}><span>{i}</span><Stepper name={i} n={box[k]} set={(v) => setQty(k, v)} /></li>; })}</ul>
                  </section>
                ))}
              </div>
              <div className="when">
                <Choice label="Pick-up or delivery" list={[['Pick-up', 'Pick-up'], ['Delivery', 'Delivery']]} value={how} set={setHow} />
                <label>For which day?<input type="date" name="day" autoComplete="off" value={day} min={india().date} onChange={(e) => setDay(e.target.value)} /></label>
              </div>
              <div className="finish">
                <button type="button" className="button" onClick={() => { dialog.current.scrollTo({ top: 0, behavior: glide() }); setWrap(true); }}><BoxIcon />Wrap my box</button>
                <p className="hint">Next, you send it to us on WhatsApp. <button type="button" onClick={clearBox}>Empty the box</button></p>
              </div>
            </>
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
  const go = () => window.scrollTo({ top: 0, behavior: glide() });
  return <button type="button" className={`up ${far ? 'on' : ''}`} onClick={go} aria-label="Back to top" inert={far ? undefined : true}><svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>;
}

// Steps aside while the footer or the visit card, which have their own WhatsApp buttons, are on the screen
function Chat() {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const on = new Set();
    const seen = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target))); setOff(on.size > 0); }, { rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.foot, .visit').forEach((e) => seen.observe(e));
    return () => seen.disconnect();
  }, []);
  return <a className={`chat ${off ? 'off' : ''}`} href={hello} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" inert={off ? true : undefined}><WhatsAppIcon /></a>;
}
