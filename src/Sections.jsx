import { useRef, useState } from 'react';
import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from 'motion/react';
import menu from './content/menu.json';
import { custom, menuText, nakshi, order, orderLink, site, wa } from './content/site.js';
import { CakeImage, Wave, WhatsAppIcon } from './ui.jsx';

export function FullMenu() {
  const [active, setActive] = useState(menu[0].id);
  const group = menu.find((g) => g.id === active);
  return (
    <section className="menu" id="menu">
      <Wave color="var(--cream)" />
      <div className="inner">
        <h2>{menuText.title}</h2>
        <p className="lead">{menuText.intro}</p>
        <div className="chips" role="group" aria-label="Menu categories">
          {menu.map((g) => (
            <button key={g.id} type="button" aria-pressed={g.id === active} onClick={() => setActive(g.id)}>{g.name}</button>
          ))}
        </div>
        <div className="items">
          <AnimatePresence mode="wait" initial={false}>
            <m.ul key={active} aria-label={group.name} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.18 }}>
              {group.items.map((item) => (
                <li key={item}>
                  <a href={orderLink(`${item} (${group.name})`)} target="_blank" rel="noopener">{item}</a>
                </li>
              ))}
            </m.ul>
          </AnimatePresence>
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
    <section className="custom" id="custom">
      <div className="inner custom-grid">
        <div className="custom-cake">
          <img src="/cakes/tier-548.webp" srcSet="/cakes/tier-360.webp 360w, /cakes/tier-548.webp 548w" sizes="(min-width: 900px) 380px, 60vw" width="548" height="703" loading="lazy" alt="Two-tier rose pink celebration cake with sugar flowers" />
        </div>
        <div>
          <h2>{custom.title}</h2>
          <p className="lead">{custom.text}</p>
          <div className="chips" role="group" aria-label="Occasion">
            {custom.occasions.map((o) => (
              <button key={o} type="button" aria-pressed={o === occasion} onClick={() => setOccasion(o)}>{o}</button>
            ))}
          </div>
          <a className="button" href={wa(text)} target="_blank" rel="noopener"><WhatsAppIcon />Tell us your idea</a>
        </div>
      </div>
    </section>
  );
}

export function Nakshi() {
  return (
    <section className="nakshi" id="nakshi">
      <div className="inner nakshi-grid">
        <div>
          <h2>{nakshi.title}</h2>
          <p className="lead">{nakshi.placeholder}</p>
          <p className="todo">{nakshi.todo}</p>
        </div>
        <div className="photo-slot"><p>{nakshi.photo}</p></div>
      </div>
    </section>
  );
}

export function Order() {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'center 45%'] });
  const x = useTransform(scrollYProgress, [0.2, 1], ['0%', still ? '0%' : '13%']);
  const y = useTransform(scrollYProgress, [0.2, 1], ['0%', still ? '0%' : '-8%']);
  return (
    <footer className="order" id="order">
      <Wave color="var(--deep-rose)" />
      <div className="inner order-grid">
        <div>
          <h2>{order.title}</h2>
          <ol>{order.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <a className="button button-light" href={wa("Hi Miracle Munchies! I'd like to order ")} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>
        </div>
        <div className="slice-cake" ref={ref}>
          <CakeImage className="cake-rest" id="redvelvet" sizes="(min-width: 900px) 460px, 78vw" loading="lazy" alt="Red velvet cake with one slice being taken out" />
          <m.div className="cake-slice" style={{ x, y }}>
            <CakeImage id="redvelvet" sizes="(min-width: 900px) 460px, 78vw" loading="lazy" />
          </m.div>
        </div>
      </div>
      <div className="inner foot">
        <img src="/brand/logo-white.webp" width="480" height="487" loading="lazy" alt="Miracle Munchies, Addictively Delicious" />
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
