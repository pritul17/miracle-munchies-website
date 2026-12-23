import { useState } from 'react';
import menu from './content/menu.json';
import { cakes, custom, flavours, menuText, nakshi, order, orderLink, promise, site, wa } from './content/site.js';
import { Art, CakeImage, Tick, WhatsAppIcon, url, useSeen } from './ui.jsx';

export function Flavours() {
  return (
    <section className="flavours guides" id="flavours" data-step="">
      <Art name="sprig" className="art-right" />
      <div className="inner">
        <div className="head">
          <h2>{flavours.title}</h2>
          <p>{flavours.text}</p>
        </div>
        <ul className="cards">
          {cakes.map((c) => (
            <li key={c.id}>
              <a className="card" href={orderLink(c.item)} target="_blank" rel="noopener">
                <CakeImage id={c.id} sizes="(min-width: 900px) 220px, 46vw" loading="lazy" />
                <h3>{c.item}</h3>
                <p>{c.line}</p>
              </a>
            </li>
          ))}
        </ul>
        <p className="note">{flavours.note}</p>
      </div>
    </section>
  );
}

export function FullMenu() {
  const [open, setOpen] = useState(menu[0].id);
  return (
    <section className="menu guides" id="menu" data-step="">
      <div className="inner menu-grid">
        <div className="menu-intro">
          <h2>{menuText.title}</h2>
          <p className="lead">{menuText.intro}</p>
          <Art name="slice" />
        </div>
        <div className="shelves">
          {menu.map((g) => {
            const on = g.id === open;
            return (
              <div key={g.id} className={`shelf ${on ? 'open' : ''}`}>
                <h3><button type="button" aria-expanded={on} aria-controls={`shelf-${g.id}`} onClick={() => setOpen(on ? null : g.id)}>{g.name}<i aria-hidden="true" /></button></h3>
                <div className="shelf-body" id={`shelf-${g.id}`} inert={!on}>
                  <ul>
                    {g.items.map((item) => <li key={item}><a href={orderLink(`${item} (${g.name})`)} target="_blank" rel="noopener">{item}</a></li>)}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Custom() {
  const [occasion, setOccasion] = useState(custom.occasions[0]);
  const text = occasion === 'Something else'
    ? "Hi Miracle Munchies! I'd like a custom cake. Here's my idea: "
    : `Hi Miracle Munchies! I'd like a custom cake for: ${occasion}. Here's my idea: `;
  return (
    <section className="custom guides" id="custom" data-step="">
      <Art name="berries" className="art-left" />
      <Art name="slice" className="art-right" />
      <div className="inner">
        <h2>{custom.title}</h2>
        <p className="lead">{custom.text}</p>
        <div className="feast">
          <img src={url('cakes/tier-548.webp')} srcSet={`${url('cakes/tier-360.webp')} 360w, ${url('cakes/tier-548.webp')} 548w`} sizes="(min-width: 900px) 380px, 60vw" width="548" height="703" loading="lazy" alt="Two-tier rose pink celebration cake with sugar flowers" />
          <div className="occasions" role="group" aria-label="Occasion">
            {custom.occasions.map((o) => <button key={o} type="button" aria-pressed={o === occasion} onClick={() => setOccasion(o)}><Tick />{o}</button>)}
          </div>
        </div>
        <a className="button" href={wa(text)} target="_blank" rel="noopener"><WhatsAppIcon />Tell us your idea</a>
      </div>
    </section>
  );
}

export function Nakshi() {
  return (
    <section className="nakshi guides" id="nakshi" data-step="">
      <Art name="berries" className="art-right" />
      <div className="inner nakshi-grid">
        <div>
          <h2>{nakshi.title}</h2>
          <p className="lead">{nakshi.placeholder} <span className="todo">{nakshi.todo}</span></p>
          <ul className="promise">{promise.points.map(([t, d]) => <li key={t}><Tick /><div><h3>{t}</h3><p>{d}</p></div></li>)}</ul>
        </div>
        <div className="arch"><p>{nakshi.photo}</p></div>
      </div>
    </section>
  );
}

export function Order() {
  const [ref, seen] = useSeen();
  return (
    <footer className="order guides" id="order" data-step="">
      <Art name="sprig" className="art-right" />
      <div className="inner order-grid">
        <div>
          <h2>{order.title}</h2>
          <ol>{order.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <a className="button" href={wa("Hi Miracle Munchies! I'd like to order ")} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>
        </div>
        <div className={`slice-cake ${seen ? 'served' : ''}`} ref={ref}>
          <CakeImage className="cake-rest" id="redvelvet" sizes="(min-width: 900px) 400px, 70vw" loading="lazy" alt="Red velvet cake with one slice being taken out" />
          <CakeImage className="cake-slice" id="redvelvet" sizes="(min-width: 900px) 400px, 70vw" loading="lazy" />
        </div>
      </div>
      <div className="inner foot">
        <img src={url('brand/logo-white.webp')} width="480" height="487" loading="lazy" alt="Miracle Munchies, Addictively Delicious" />
        <address>
          <a href={`tel:+${site.whatsapp}`}>{site.phone}</a>
          <a href={site.instagram} target="_blank" rel="noopener">Instagram @miracle_munchies</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span>{site.area}</span>
        </address>
        <a className="credit" href="https://nyxtree.com/work/miracle-munchies" target="_blank" rel="noopener">Website by NyxTree</a>
      </div>
    </footer>
  );
}
