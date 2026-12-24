import { useEffect, useRef, useState } from 'react';
import { printed } from './content/menu.js';
import { festivals, inDates } from './content/festivals.js';
import { site } from './content/site.js';
import { tones } from './content/tones.js';
import { days, india, status } from './lib/hours.js';
import { useOrders } from './lib/orders.js';
import { change, changed, reset, undo, useStore } from './lib/store.js';
import { FestivalBand } from './Festival.jsx';
import { Star, glide, url } from './ui.jsx';

/* Nakshi's board. A preview for now: everything works, but it is kept on this device only (see lib/store.js). */

const ICONS = {
  home: <path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z" />,
  orders: <path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2zM9 8.500h6M9 12.500h6" />,
  menu: <path d="M4 6h16M4 12h16M4 18h10" />,
  fest: <path d="M12 3c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8zM19 16v5M16.500 18.500h5" />,
  photos: <path d="M4 6h16v13H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9.500h.01" />,
  shop: <path d="M4 10v10h16V10M3 10l2-6h14l2 6c0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0 0 3-4.500 3-4.500 0zM10 20v-5h4v5" />,
};
const Icon = ({ n }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>;
const TABS = [['home', 'Today'], ['orders', 'Orders'], ['menu', 'Menu'], ['fest', 'Festivals'], ['photos', 'Photos'], ['shop', 'Shop']];

const Switch = ({ on, set, label, small }) => <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${small ? 'small' : ''}`} onClick={() => set(!on)}><i /></button>;
const Thumb = ({ id, photo }) => <span className="thumb" style={{ background: `linear-gradient(${tones[id][0]}, ${tones[id][1]})` }}><img className={photo ? 'own' : ''} src={photo || url(`cut/${id}-480.webp`)} alt="" /></span>;

const flip = (list = [], k) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
const base = (s) => s.menu || printed;
const shopOf = (s) => ({ ...site, ...s.shop });

export default function Admin() {
  const s = useStore();
  const orders = useOrders(s);
  const [inside, setInside] = useState(() => sessionStorage.getItem('mm-board') === '1');
  const [tab, setTab] = useState(() => (TABS.some((t) => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'home'));
  const [said, setSaid] = useState(null);
  const timer = useRef(0);
  const say = (text, back) => { clearTimeout(timer.current); setSaid({ text, back }); timer.current = setTimeout(() => setSaid(null), back ? 6000 : 2200); };
  const save = (patch, text = 'Saved', back) => { if (change(patch)) say(text, back); else say('This device is out of room. Remove a photo and try again.'); };
  const go = (t) => { setTab(t); setSaid(null); history.replaceState(null, '', `#${t}`); window.scrollTo(0, 0); };
  if (!inside) return <SignIn enter={() => { sessionStorage.setItem('mm-board', '1'); setInside(true); }} />;
  const props = { s, save, go, orders };
  const fresh = orders.filter((o) => o.status === 'new').length;
  return (
    <div className="board">
      <aside>
        <img src={url('brand/logo-white.webp')} width="480" height="487" alt="Miracle Munchies" />
        <nav aria-label="Board">{TABS.map(([id, name]) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}><Icon n={id} />{name}{id === 'orders' && fresh > 0 && <b className="dot" aria-label={`${fresh} new`}>{fresh}</b>}</button>)}</nav>
        <a href={url('')} target="_blank" rel="noopener">See the website</a>
      </aside>
      <main>
        <p className="trial">Preview board. Changes stay on this device, so try anything.{changed() && <button type="button" onClick={() => { reset(); say('Everything is back to how it was', true); }}>Put everything back</button>}</p>
        {tab === 'home' && <Today {...props} />}
        {tab === 'orders' && <Orders {...props} />}
        {tab === 'menu' && <MenuTab {...props} />}
        {tab === 'fest' && <Festivals {...props} />}
        {tab === 'photos' && <Photos {...props} />}
        {tab === 'shop' && <Shop {...props} />}
      </main>
      <div className="toast" role="status">{said && <p key={said.text}>{said.text}{said.back && <button type="button" onClick={() => { undo(); setSaid(null); }}>Undo</button>}</p>}</div>
    </div>
  );
}

function SignIn({ enter }) {
  return (
    <main className="signin">
      <img className="cake" src={url('cut/cakes.webp')} width="900" height="849" alt="" />
      <div>
        <img src={url('brand/logo-white.webp')} width="480" height="487" alt="Miracle Munchies" />
        <h1>Welcome, Nakshi</h1>
        <p>Your menu, festivals, photos and shop hours, all in one place.</p>
        <button type="button" className="button light" onClick={enter}>Open the preview</button>
        <p className="quiet">Your own email sign-in is added when the board goes live. Nothing here changes the real website yet.</p>
      </div>
    </main>
  );
}

/* ---------- Today ---------- */
// made-up bars that only show what the card will look like
const SAMPLE = [['Mon', 4], ['Tue', 6], ['Wed', 5], ['Thu', 8], ['Fri', 11], ['Sat', 14], ['Sun', 0]];
function Today({ s, save, go, orders }) {
  const fresh = orders.filter((o) => o.status === 'new'), due = orders.filter((o) => o.day === india().date && ['confirmed', 'ready'].includes(o.status));
  const shop = shopOf(s), now = india(), st = status(shop);
  const off = (shop.closed || []).includes(now.date);
  const menu = base(s), all = menu.flatMap((c) => c.groups.flatMap((g) => g.items));
  const f = festivals(s).find((x) => x.on);
  const hour = +now.time.slice(0, 2);
  const shopSave = (patch, text) => save({ shop: { ...s.shop, ...patch } }, text);
  return (
    <>
      <h1>Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, Nakshi</h1>
      <div className="tiles">
        <section className={`tile wide shopfront ${st.open ? 'on' : ''}`}>
          <div><h2>{st.open ? 'You’re open' : 'You’re closed'}</h2><p>{st.text}</p></div>
          <button type="button" className="ghosty" onClick={() => shopSave({ closed: off ? shop.closed.filter((d) => d !== now.date) : [...(shop.closed || []), now.date] }, off ? 'Back to normal hours today' : 'Marked closed for today')}>{off ? 'Use normal hours' : 'Close for today'}</button>
        </section>
        <button type="button" className="tile wide incoming" onClick={() => go('orders')}>
          <span className="count"><b>{fresh.length}</b>new {fresh.length === 1 ? 'order' : 'orders'}</span><span className="count"><b>{due.length}</b>to hand over today</span>
          <span className="peek">{fresh.slice(0, 3).map((o) => <Pic key={o.ref} o={o} />)}</span>{[...fresh, ...due].some((o) => o.sample) && <span className="tag-sample">Sample</span>}
        </button>
        <button type="button" className="tile stat" onClick={() => go('menu')}><b>{all.length - (s.hidden || []).length}</b>on the menu</button>
        <button type="button" className="tile stat" onClick={() => go('menu')}><b>{(s.sold || []).length}</b>sold out</button>
        <button type="button" className="tile stat" onClick={() => go('menu')}><b>{(s.loved || []).length}</b>marked most loved</button>
        <button type="button" className="tile fest-tile" onClick={() => go('fest')} style={f ? { background: `linear-gradient(150deg, ${f.tone[0]}, ${f.tone[1]})`, color: '#fff' } : undefined}>
          <h2>{f ? f.title : 'No festival showing'}</h2><p>{f ? (inDates(f) ? 'Showing on the home page now' : 'Switched on, waiting for its dates') : 'Pick one and the home page dresses up for it.'}</p>
        </button>
        <section className="tile wide week">
          <div className="week-head"><h2>Boxes sent on WhatsApp</h2><span className="tag-sample">Sample</span></div>
          <div className="bars" role="img" aria-label="Sample chart. Real numbers appear once the board is connected.">{SAMPLE.map(([d, n]) => <div key={d}><b>{n}</b><i style={{ height: `${Math.max(2, n * 6.500)}px` }} /><span>{d}</span></div>)}</div>
          <p className="quiet">These bars are made up, to show the layout. Your real numbers appear here once the board is connected.</p>
        </section>
      </div>
    </>
  );
}

/* ---------- Orders ---------- */
const STEPS = [['new', 'New'], ['confirmed', 'To make'], ['ready', 'Ready'], ['done', 'Finished']];
const NEXT = { new: ['confirmed', 'Accept order'], confirmed: ['ready', 'Mark ready'], ready: ['done', 'Handed over'] };
const ago = (t) => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
const when = (d) => (!d ? 'No date yet' : d === india().date ? 'Today' : d === india(new Date(Date.now() + 864e5)).date ? 'Tomorrow' : new Date(`${d}T12:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }));
const Pic = ({ o }) => (o.kind === 'cake' ? <span className="thumb"><img className="own" src={url(`styles/${o.style || 'berries'}-240.webp`)} alt="" /></span> : <Thumb id={o.items[0][0]} />);
const title = (o) => (o.kind === 'cake' ? 'Custom cake' : `${o.items.reduce((n, i) => n + i[2], 0)} ${o.items.reduce((n, i) => n + i[2], 0) === 1 ? 'treat' : 'treats'}`);

function Orders({ s, save, orders }) {
  const [step, setStep] = useState('new');
  const [open, setOpen] = useState(null);
  const put = (o, patch, text, back) => save({ orders: { ...s.orders, [o.ref]: { ...s.orders?.[o.ref], ...patch } } }, text, back);
  const inStep = (id) => orders.filter((o) => (id === 'done' ? ['done', 'declined'].includes(o.status) : o.status === id));
  const list = inStep(step).sort((a, b) => (['confirmed', 'ready'].includes(step) ? (a.day || '9').localeCompare(b.day || '9') : b.at - a.at));
  const shown = open && orders.find((o) => o.ref === open);
  return (
    <>
      <h1>Orders</h1>
      <p className="intro-line">Each order has a number. The same number is in the customer’s WhatsApp message, so you can match them.</p>
      <div className="steps" role="group" aria-label="Orders to show">{STEPS.map(([id, name]) => <button key={id} type="button" aria-pressed={step === id} onClick={() => setStep(id)}>{name}<b>{inStep(id).length}</b></button>)}</div>
      {!list.length && <div className="none"><h2>{{ new: 'No new orders', confirmed: 'Nothing to make', ready: 'Nothing waiting', done: 'No finished orders yet' }[step]}</h2><p>{{ new: 'When someone sends a box or a cake design, it lands here.', confirmed: 'Accept a new order and it moves here.', ready: 'Orders you mark ready wait here for pick-up or delivery.', done: 'Orders you’ve handed over are kept here.' }[step]}</p></div>}
      <div className="slips">{list.map((o) => (
        <article key={o.ref} className="order">
          <button type="button" className="order-head" onClick={() => setOpen(o.ref)}>
            <Pic o={o} /><span><b>{o.name || title(o)}</b><span>{o.sample ? 'Sample order' : o.ref}, {ago(o.at)}</span></span>
            <em className={o.day === india().date && o.status !== 'done' ? 'soon' : ''}>{when(o.day)}</em>
          </button>
          <ul>{o.kind === 'cake' ? o.lines.map((l) => <li key={l}>{l}</li>) : o.items.map(([c, i, n]) => <li key={c + i}><b>{n}</b>{i}</li>)}</ul>
          <p className="facts">{[o.how, o.price && `₹${o.price}`, o.note].filter(Boolean).map((x) => <span key={x}>{x}</span>)}</p>
          <div className="acts">
            {NEXT[o.status] ? <button type="button" className="button" onClick={() => put(o, { status: NEXT[o.status][0] }, { new: 'Moved to To make', confirmed: 'Moved to Ready', ready: 'Order finished' }[o.status], true)}>{NEXT[o.status][1]}</button> : <span className="quiet">{o.status === 'declined' ? 'Declined' : 'Handed over'}</span>}
            <button type="button" className="mini" onClick={() => setOpen(o.ref)}>Details</button>
          </div>
        </article>
      ))}</div>
      <p className="quiet foot-note">In this preview, only orders sent from this device appear, along with a few samples. Once the board is connected, every order from the website lands here. <button type="button" onClick={() => save({ samplesOff: !s.samplesOff }, s.samplesOff ? 'Samples are back' : 'Samples hidden')}>{s.samplesOff ? 'Show the samples' : 'Hide the samples'}</button></p>
      {shown && <OrderSheet key={shown.ref} o={shown} put={put} close={() => setOpen(null)} />}
    </>
  );
}

function OrderSheet({ o, put, close }) {
  const box = useRef(null);
  useEffect(() => { box.current.showModal(); }, []);
  const [f, setF] = useState({ name: o.name || '', phone: o.phone || '', price: o.price || '', day: o.day || '', note: o.note || '' });
  const field = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const shut = () => box.current.close();
  const digits = f.phone.replace(/\D/g, '').replace(/^0+/, ''), to = digits.length === 10 ? `91${digits}` : digits;
  const words = o.status === 'ready' ? `Hi${f.name ? ` ${f.name}` : ''}! Your Miracle Munchies order ${o.ref} is ready.` : `Hi${f.name ? ` ${f.name}` : ''}! Your Miracle Munchies order ${o.ref} is confirmed${f.day ? ` for ${new Date(`${f.day}T12:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}` : ''}${f.price ? `. The total is ₹${f.price}` : ''}.`;
  return (
    <dialog className="drawer" ref={box} onClose={close} onClick={(e) => { if (e.target === box.current) shut(); }} aria-label={`Order ${o.ref}`}>
      <form onSubmit={(e) => { e.preventDefault(); put(o, f, 'Order saved'); shut(); }}>
        <div className="drawer-head"><Pic o={o} /><div><h2>{title(o)}</h2><p>{o.sample ? 'Sample order' : o.ref}{o.how ? `, ${o.how}` : ''}</p></div></div>
        <ul className="order-list">{o.kind === 'cake' ? o.lines.map((l) => <li key={l}>{l}</li>) : o.items.map(([c, i, n]) => <li key={c + i}><b>{n}</b>{i}</li>)}</ul>
        <div className="two">
          <label className="field">Customer’s name<input {...field('name')} maxLength={40} autoComplete="off" /></label>
          <label className="field">Their phone<input {...field('phone')} type="tel" maxLength={16} autoComplete="off" /></label>
          <label className="field">Price in ₹<input {...field('price')} inputMode="numeric" maxLength={8} autoComplete="off" /></label>
          <label className="field">For which day<input {...field('day')} type="date" /></label>
        </div>
        <label className="field">Note to yourself<input {...field('note')} maxLength={80} autoComplete="off" /></label>
        {to.length >= 11 && ['new', 'confirmed', 'ready'].includes(o.status) && !o.sample && <a className="tell" href={`https://wa.me/${to}?text=${encodeURIComponent(words)}`} target="_blank" rel="noopener">{o.status === 'ready' ? 'Tell them it’s ready on WhatsApp' : 'Send a confirmation on WhatsApp'}</a>}
        <div className="acts"><button type="submit" className="button">Save</button>{o.status === 'new' ? <button type="button" className="bin" onClick={() => { put(o, { ...f, status: 'declined' }, 'Order declined', true); shut(); }}>Decline</button> : <button type="button" className="bin" onClick={() => { put(o, { ...f, status: 'new' }, 'Moved back to New', true); shut(); }}>Move back to New</button>}</div>
      </form>
    </dialog>
  );
}

/* ---------- Menu ---------- */
function MenuTab({ s, save }) {
  const menu = base(s);
  const [at, setAt] = useState(menu[0].id);
  const [edit, setEdit] = useState(null); // { g, i } or { g, i: -1 } for a new one
  const [find, setFind] = useState('');
  const c = menu.find((x) => x.id === at);
  const q = find.trim().toLowerCase();
  const show = q ? menu : [c];
  const flags = (k) => ({ hidden: (s.hidden || []).includes(k), sold: (s.sold || []).includes(k), loved: (s.loved || []).includes(k) });
  const put = (cat, g, items, more = {}, text, back) => save({ menu: menu.map((x) => (x.id === cat ? { ...x, groups: x.groups.map((y, j) => (j === g ? { ...y, items } : y)) } : x)), ...more }, text, back);
  const swapKey = (from, to) => Object.fromEntries(['hidden', 'sold', 'loved'].filter((f) => s[f]).map((f) => [f, s[f].flatMap((k) => (k === from ? (to ? [to] : []) : [k]))]));
  return (
    <>
      <div className="top"><h1>Menu</h1><input type="search" name="find" autoComplete="off" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find anything" aria-label="Find on the menu" /></div>
      {!q && <div className="cats" role="group" aria-label="Category">{menu.map((x) => <button key={x.id} type="button" aria-pressed={x.id === at} onClick={(e) => { setAt(x.id); e.currentTarget.scrollIntoView({ behavior: glide(), inline: 'center', block: 'nearest' }); }}><Thumb id={x.id} photo={s.photos?.[x.id]} />{x.name}</button>)}</div>}
      {show.map((cat) => cat.groups.map((g, gi) => {
        const list = g.items.map((item, i) => [item, i]).filter(([item]) => !q || item.toLowerCase().includes(q));
        if (q && !list.length) return null;
        return (
          <section key={`${cat.id}${g.name || ''}`} className="list">
            <div className="list-head"><h2>{q ? cat.name : g.name || cat.name}{q && g.name ? `, ${g.name}` : ''}</h2>{g.sizes && <span>{g.sizes.join(' / ')}</span>}{!q && <button type="button" className="mini" onClick={() => setEdit({ cat: cat.id, g: gi, i: -1 })}>Add a treat</button>}</div>
            <ul>{list.map(([item, i]) => {
              const k = `${cat.id}|${item}`, f = flags(k);
              return (
                <li key={item} className={f.hidden ? 'off' : ''}>
                  <button type="button" className="line" onClick={() => setEdit({ cat: cat.id, g: gi, i })}><span>{item}</span>{f.loved && <em className="loved"><Star />Most loved</em>}{f.sold && <em className="out">Sold out</em>}{f.hidden && <em className="out">Hidden</em>}</button>
                  <button type="button" className={`mini ${f.sold ? 'lit' : ''}`} aria-pressed={f.sold} onClick={() => save({ sold: flip(s.sold, k) }, f.sold ? `${item} is back` : `${item} is sold out`, true)}>{f.sold ? 'Back in stock' : 'Mark sold out'}</button>
                </li>
              );
            })}</ul>
          </section>
        );
      }))}
      {q && !show.some((x) => x.groups.some((g) => g.items.some((i) => i.toLowerCase().includes(q)))) && <p className="quiet">Nothing called “{find}” on your menu.</p>}
      {edit && <Treat key={`${edit.cat}${edit.g}${edit.i}`} {...{ s, save, menu, edit, put, swapKey, flags }} close={() => setEdit(null)} />}
    </>
  );
}

function Treat({ s, save, menu, edit, put, swapKey, flags, close }) {
  const { cat, g, i } = edit;
  const c = menu.find((x) => x.id === cat), group = c.groups[g], old = group.items[i];
  const [name, setName] = useState(old || '');
  const [pos, setPos] = useState(i);
  const box = useRef(null);
  useEffect(() => { box.current.showModal(); }, []);
  const items = group.items, clean = name.trim().replace(/\s+/g, ' ').replaceAll('|', '/');
  const twin = clean && clean !== old && items.some((x) => x.toLowerCase() === clean.toLowerCase() && x !== old);
  const k = old && `${cat}|${old}`, f = old ? flags(k) : {};
  const shut = () => box.current.close();
  const done = (e) => {
    e.preventDefault();
    if (!clean || twin) return;
    if (!old) put(cat, g, [...items, clean], {}, `${clean} added`, true);
    else if (clean !== old) put(cat, g, items.map((x) => (x === old ? clean : x)), swapKey(k, `${cat}|${clean}`), 'Name changed', true);
    shut();
  };
  const move = (by) => { const to = pos + by; if (to < 0 || to >= items.length) return; const l = items.filter((x) => x !== old); l.splice(to, 0, old); setPos(to); put(cat, g, l, {}, 'Moved'); };
  return (
    <dialog className="drawer" ref={box} onClose={close} onClick={(e) => { if (e.target === box.current) shut(); }} aria-label={old || 'New treat'}>
      <form onSubmit={done}>
        <div className="drawer-head"><Thumb id={cat} photo={s.photos?.[cat]} /><div><h2>{old || 'New treat'}</h2><p>{c.name}{group.name ? `, ${group.name}` : ''}</p></div></div>
        <label className="field">Name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus={!old} aria-invalid={twin || undefined} />{twin && <span role="alert">There’s already one with this name.</span>}</label>
        {old && (
          <>
            <div className="row"><span><b>On the menu</b>Turn off to hide it without deleting</span><Switch label="On the menu" on={!f.hidden} set={() => save({ hidden: flip(s.hidden, k) }, f.hidden ? 'Showing on the menu' : 'Hidden from the menu')} /></div>
            <div className="row"><span><b>Sold out</b>Stays on the menu, but can’t be added</span><Switch label="Sold out" on={f.sold} set={() => save({ sold: flip(s.sold, k) })} /></div>
            <div className="row"><span><b>Most loved</b>Gets a small star beside its name</span><Switch label="Most loved" on={f.loved} set={() => save({ loved: flip(s.loved, k) })} /></div>
            <div className="row"><span><b>Place in the list</b>{pos + 1} of {items.length}</span><span className="updown"><button type="button" onClick={() => move(-1)} disabled={pos === 0} aria-label="Move up"><svg viewBox="0 0 24 24" className="ico"><path d="M12 19V6M6 12l6-6 6 6" /></svg></button><button type="button" onClick={() => move(1)} disabled={pos === items.length - 1} aria-label="Move down"><svg viewBox="0 0 24 24" className="ico"><path d="M12 5v13M6 12l6 6 6-6" /></svg></button></span></div>
          </>
        )}
        <div className="acts">
          <button type="submit" className="button" disabled={!clean || twin}>{old ? 'Done' : 'Add to the menu'}</button>
          {old ? <button type="button" className="bin" onClick={() => { put(cat, g, items.filter((x) => x !== old), swapKey(k), `${old} deleted`, true); shut(); }}>Delete</button> : <button type="button" className="bin" onClick={shut}>Cancel</button>}
        </div>
      </form>
    </dialog>
  );
}

/* ---------- Festivals ---------- */
const nice = (d) => (d ? new Date(`2024-${d}T12:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) : '');
function Festivals({ s, save }) {
  const list = festivals(s);
  const [at, setAt] = useState(() => (list.find((f) => f.on) || list[0]).id);
  const f = list.find((x) => x.id === at);
  const put = (patch, text) => save({ fest: { ...s.fest, [at]: { ...s.fest?.[at], ...patch } } }, text);
  const turn = (on) => save({ fest: Object.fromEntries(list.map((x) => [x.id, { ...s.fest?.[x.id], on: on && x.id === at }])) }, on ? `${f.name} is on` : `${f.name} is off`);
  const year = new Date().getFullYear();
  return (
    <>
      <h1>Festivals</h1>
      <p className="intro-line">Switch one on and the home page dresses up for it, on the dates you choose.</p>
      <div className="looks" role="group" aria-label="Festival">{list.map((x) => <button key={x.id} type="button" aria-pressed={x.id === at} onClick={() => setAt(x.id)} style={{ background: `linear-gradient(150deg, ${x.tone[0]}, ${x.tone[1]})` }}>{x.name}{x.on && <em>On</em>}</button>)}</div>
      <div className="stagey"><FestivalBand key={f.id} f={f} tag="div" /></div>
      <div className="editor">
        <div className="row big"><span><b>Show {f.name} on the website</b>{f.on ? (inDates(f) ? 'Showing now' : `Waits until ${nice(f.from)}`) : 'Off'}</span><Switch label={`Show ${f.name}`} on={!!f.on} set={turn} /></div>
        <label className="field">Headline<input value={f.title} maxLength={34} onChange={(e) => put({ title: e.target.value })} /></label>
        <label className="field">Message<textarea rows={3} maxLength={140} value={f.text} onChange={(e) => put({ text: e.target.value })} /></label>
        <div className="two">
          <label className="field">From<input type="date" value={f.from ? `${year}-${f.from}` : ''} onChange={(e) => put({ from: e.target.value.slice(5) })} /></label>
          <label className="field">Until<input type="date" value={f.to ? `${year}-${f.to}` : ''} onChange={(e) => put({ to: e.target.value.slice(5) })} /></label>
        </div>
        <p className="quiet">{f.from && f.to ? `Comes on ${nice(f.from)} and goes off after ${nice(f.to)} by itself.` : 'This date moves every year. Leave both empty to switch it on and off yourself.'}</p>
        <fieldset><legend>Treats to feature<span>up to three</span></legend><div className="cats pick">{printed.map((c) => { const on = f.cats.includes(c.id); return <button key={c.id} type="button" aria-pressed={on} onClick={() => put({ cats: on ? f.cats.filter((x) => x !== c.id) : [...f.cats, c.id].slice(-3) })}><Thumb id={c.id} />{c.name}</button>; })}</div></fieldset>
      </div>
    </>
  );
}

/* ---------- Photos ---------- */
const shrink = async (file) => {
  const pic = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(pic.width, pic.height));
  const c = document.createElement('canvas'); c.width = Math.round(pic.width * k); c.height = Math.round(pic.height * k);
  c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
};
function Photos({ s, save }) {
  const [bad, setBad] = useState('');
  const own = Object.keys(s.photos || {}).length;
  const add = async (id, file) => {
    if (!file) return;
    setBad('');
    try { save({ photos: { ...s.photos, [id]: await shrink(file) } }, 'Photo added', true); } catch { setBad('That picture couldn’t be opened. Try a JPG or a screenshot of it.'); }
  };
  return (
    <>
      <h1>Photos</h1>
      <p className="intro-line">{own ? `${own} of ${printed.length} categories have your own photo.` : 'These are stand-in pictures. Add your own, one for each category.'}</p>
      {bad && <p role="alert" className="alert">{bad}</p>}
      <div className="wall">{printed.map((c) => {
        const mine = s.photos?.[c.id];
        return (
          <div key={c.id} className={`shot ${mine ? 'mine' : ''}`} style={{ background: `linear-gradient(${tones[c.id][0]}, ${tones[c.id][1]})` }}>
            <img src={mine || url(`cut/${c.id}-480.webp`)} alt="" loading="lazy" />
            <h2>{c.name}</h2>
            <label className="swap"><input type="file" accept="image/*" onChange={(e) => { add(c.id, e.target.files[0]); e.target.value = ''; }} />{mine ? 'Change' : 'Add your photo'}</label>
            {mine && <button type="button" className="swap plain" onClick={() => { const { [c.id]: _, ...rest } = s.photos; save({ photos: rest }, 'Photo removed', true); }}>Remove</button>}
          </div>
        );
      })}</div>
      <section className="tip"><h2>For the best photos</h2><p>Stand by a window, put the cake on something plain, and keep the whole cake in the picture with a little space around it. Portrait or square both work.</p><p className="quiet">In this preview, photos show here on the board. They reach the website when the board goes live.</p></section>
    </>
  );
}

/* ---------- Shop ---------- */
function Shop({ s, save }) {
  const shop = shopOf(s);
  const [day, setDay] = useState('');
  const put = (patch, text) => save({ shop: { ...s.shop, ...patch } }, text);
  const hour = (d, i, v) => put({ hours: shop.hours.map((h, j) => (j === d ? (i === null ? v : h.map((t, n) => (n === i ? v : t))) : h)) });
  const closed = (shop.closed || []).filter((d) => d >= india().date).sort();
  return (
    <>
      <h1>Shop</h1>
      <section className="panel-card"><h2>Opening hours</h2>
        {[1, 2, 3, 4, 5, 6, 0].map((d) => { const h = shop.hours[d]; return (
          <div key={d} className="row hours"><b>{days[d]}</b>{h ? <span><input type="time" value={h[0]} aria-label={`${days[d]} opens`} onChange={(e) => e.target.value && hour(d, 0, e.target.value)} /><i>to</i><input type="time" value={h[1]} aria-label={`${days[d]} closes`} onChange={(e) => e.target.value && hour(d, 1, e.target.value)} /></span> : <span className="quiet">Closed</span>}<Switch small label={`Open on ${days[d]}`} on={!!h} set={(on) => hour(d, null, on ? ['11:00', '20:00'] : null)} /></div>
        ); })}
      </section>
      <section className="panel-card"><h2>Days off</h2><p className="quiet">The website says you’re closed on these days.</p>
        <div className="add-day"><input type="date" min={india().date} value={day} aria-label="Day off" onChange={(e) => setDay(e.target.value)} /><button type="button" className="mini" disabled={!day || closed.includes(day)} onClick={() => { put({ closed: [...closed, day] }, 'Day off added'); setDay(''); }}>Add</button></div>
        <ul className="offs">{closed.map((d) => <li key={d}>{new Date(`${d}T12:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}<button type="button" onClick={() => put({ closed: closed.filter((x) => x !== d) }, 'Day off removed')} aria-label={`Remove ${d}`}>Remove</button></li>)}</ul>
      </section>
      <section className="panel-card"><h2>A line at the top of the website</h2><label className="field">Message<input value={shop.notice || ''} maxLength={90} placeholder="For example: Diwali orders close on Friday" onChange={(e) => put({ notice: e.target.value })} /></label><p className="quiet">Leave it empty to show nothing.</p></section>
      <section className="panel-card"><h2>Contact</h2>
        <div className="two">{shop.phones.map((p, i) => <label key={i} className="field">{i ? 'Second phone' : 'Phone'}<input type="tel" maxLength={20} autoComplete="off" value={p} onChange={(e) => put({ phones: shop.phones.map((x, j) => (j === i ? e.target.value : x)) })} /></label>)}</div>
        <label className="field">Address<textarea rows={3} maxLength={240} value={shop.address} onChange={(e) => put({ address: e.target.value })} /></label>
        <p className="quiet">Orders go to WhatsApp on +91 99045 35542. Ask NyxTree to change that number.</p>
      </section>
    </>
  );
}
