import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { cakes, flavours, orderLink, promise } from './content/site.js';
import { CakeImage, Title, WhatsAppIcon, url } from './ui.jsx';

const spring = { type: 'spring', stiffness: 80, damping: 17 };
// Fixed directions so the crumbs look scattered but are the same every time
const bits = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.2;
  const r = 52 + ((i * 37) % 30);
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, size: 6 + ((i * 5) % 11), turn: (i % 2 ? 1 : -1) * (120 + i * 14) };
});

export function Flavours({ paused }) {
  const [[index, dir], setState] = useState([0, 1]);
  const [burst, setBurst] = useState(0);
  const [touched, setTouched] = useState(false); // stop changing by itself once a visitor chooses
  const cake = cakes[index];
  const still = useReducedMotion();
  const ref = useRef(null);
  const swipe = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [-70, 70]);

  const seen = useInView(ref, { amount: 0.5 });
  const auto = seen && !touched && !paused && !still;
  useEffect(() => {
    if (!auto) return undefined;
    const id = setTimeout(() => { setState([(index + 1) % cakes.length, 1]); setBurst((b) => b + 1); }, 4200);
    return () => clearTimeout(id);
  }, [auto, index]);

  const choose = (i) => {
    setTouched(true);
    const next = (i + cakes.length) % cakes.length;
    if (next === index) return;
    setState([next, i > index ? 1 : -1]);
    if (!still) setBurst((b) => b + 1);
  };

  return (
    <section className="flavours grain" id="flavours" ref={ref} style={{ '--deep': cake.deep, '--dark': cake.dark }}>
      <div className="flavours-cake"
        onPointerDown={(e) => { swipe.current = [e.clientX, e.clientY]; }}
        onPointerUp={(e) => {
          if (!swipe.current) return;
          const dx = e.clientX - swipe.current[0]; const dy = e.clientY - swipe.current[1];
          swipe.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) choose(index + (dx < 0 ? 1 : -1));
        }}>
        <m.div className="spin" style={{ rotate }}>
          <AnimatePresence initial={false} custom={dir}>
            <m.div key={cake.id} className="spin-cake" custom={dir}
              variants={{
                enter: (d) => ({ opacity: 0, x: `${d * 50}%`, rotate: d * 140, scale: 0.6 }),
                rest: { opacity: 1, x: 0, rotate: 0, scale: 1 },
                leave: (d) => ({ opacity: 0, x: `${d * -50}%`, rotate: d * -120, scale: 0.6 }),
              }}
              initial="enter" animate="rest" exit="leave" transition={{ ...spring, opacity: { duration: 0.3 } }}>
              <CakeImage id={cake.id} sizes="(min-width: 900px) 48vw, 88vw" loading="lazy" alt={`${cake.item} seen from above`} />
            </m.div>
          </AnimatePresence>
        </m.div>
        {burst > 0 && (
          <div className="crumbs" key={burst} aria-hidden="true">
            {bits.map((b, n) => (
              <m.i key={n} style={{ width: b.size, height: b.size, background: cake.crumbs[n % 3], borderRadius: n % 2 ? '40% 60% 55% 45%' : 3 }}
                initial={{ left: '50%', top: '50%', opacity: 0, scale: 0.4 }}
                animate={{ left: `${50 + b.x}%`, top: [`50%`, `${50 + b.y}%`, `${62 + b.y}%`], opacity: [0, 1, 0], rotate: b.turn, scale: 1 }}
                transition={{ duration: 1.3, delay: 0.12, ease: 'easeOut' }} />
            ))}
          </div>
        )}
      </div>
      <div className="flavours-text">
        <h2 className="quiet">{flavours.title}</h2>
        <div aria-live={auto ? 'off' : 'polite'}>
          <p className="flavour-name" key={cake.id}>
            {cake.name.map((word, i) => (
              <span className="line" key={word}>
                <m.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.55, delay: i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}>{word} </m.span>
              </span>
            ))}
          </p>
          <p className="flavour-line">{cake.line}</p>
        </div>
        <a className="button button-light" href={orderLink(cake.item)} target="_blank" rel="noopener"><WhatsAppIcon />Ask about this cake</a>
        <div className="swatches" role="group" aria-label="Choose a flavour">
          {cakes.map((c, i) => (
            <button key={c.id} type="button" aria-pressed={i === index} aria-label={c.item} onClick={() => choose(i)}><CakeImage id={c.id} sizes="64px" loading="lazy" /></button>
          ))}
        </div>
        <p className="note">{flavours.note}</p>
      </div>
    </section>
  );
}

export function Promise() {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'start 15%'] });
  const y = useTransform(scrollYProgress, [0, 1], still ? ['-8%', '-8%'] : ['-62%', '-4%']);
  return (
    <>
      <section className="promise">
        <div className="inner">
          <Title>{promise.title}</Title>
          <dl>{promise.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
      <div className="drip" ref={ref} aria-hidden="true"><m.img src={url('scene/drip.webp')} width="2100" height="700" loading="lazy" alt="" style={{ y }} /></div>
    </>
  );
}
