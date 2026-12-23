import { useEffect, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { cakes, orderLink, shelf } from './content/site.js';
import { CakeImage, Wave, WhatsAppIcon } from './ui.jsx';

function useColumns() {
  const get = () => (window.innerWidth >= 900 ? 3 : 2);
  const [cols, setCols] = useState(get);
  useEffect(() => {
    const f = () => setCols(get());
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return cols;
}

// Fixed directions so the burst looks scattered but never random between visits
const bits = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.2;
  const reach = 95 + ((i * 37) % 70);
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, size: 7 + ((i * 5) % 9), turn: (i % 2 ? 1 : -1) * (120 + i * 14) };
});

function CakeCard({ cake, i, cols }) {
  const [burst, setBurst] = useState(0);
  const [up, setUp] = useState(false);
  const still = useReducedMotion();
  const col = i % cols;
  const row = Math.floor(i / cols);
  const pop = () => { setUp(true); if (!still) setBurst((b) => b + 1); };

  return (
    <m.li
      style={{ '--deep': cake.deep, '--tint': cake.tint, zIndex: up ? 5 : 1 }}
      initial={{ x: `${col * -104}%`, y: row ? -60 : 0, rotate: (i % 2 ? 1 : -1) * 5 }}
      whileInView={{ x: 0, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: 'spring', stiffness: 80, damping: 15, delay: col * 0.09 }}
    >
      <article
        className="card"
        onPointerEnter={(e) => e.pointerType === 'mouse' && pop()}
        onPointerLeave={() => setUp(false)}
        onClick={() => !up && pop()}
      >
        <div className="card-cake">
          <m.div animate={{ scale: up ? 1.16 : 1, y: up ? -18 : 0, rotate: up ? 25 : 0 }} transition={{ type: 'spring', stiffness: 220, damping: 13 }}>
            <CakeImage id={cake.id} sizes="(min-width: 900px) 280px, 42vw" loading="lazy" alt={`${cake.item} seen from above`} />
          </m.div>
          <AnimatePresence>
            {burst > 0 && (
              <div className="crumbs" key={burst} aria-hidden="true">
                {bits.map((b, n) => (
                  <m.i
                    key={n}
                    style={{ width: b.size, height: b.size, background: cake.crumbs[n % 3], borderRadius: n % 2 ? '40% 60% 55% 45%' : 3 }}
                    initial={{ x: b.x * 0.35, y: b.y * 0.35, opacity: 1, scale: 0.5 }}
                    animate={{ x: b.x, y: [b.y * 0.35, b.y, b.y + 90], opacity: [1, 1, 0], rotate: b.turn, scale: 1 }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
        <h3>{cake.item}</h3>
        <p>{cake.line}</p>
        <a href={orderLink(cake.item)} target="_blank" rel="noopener" aria-label={`Ask about ${cake.item} on WhatsApp`}>
          <WhatsAppIcon />Ask us
        </a>
      </article>
    </m.li>
  );
}

export default function Shelf() {
  const cols = useColumns();
  return (
    <section className="shelf">
      <Wave color="var(--cocoa-deep)" />
      <div className="inner">
        <h2>{shelf.title}</h2>
        <ul className="cards">
          {cakes.map((c, i) => <CakeCard key={c.id} cake={c} i={i} cols={cols} />)}
        </ul>
        <p className="note">{shelf.note}</p>
      </div>
    </section>
  );
}
