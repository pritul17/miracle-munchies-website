import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { cakes, hero, orderLink, promise } from './content/site.js';
import { CakeImage, WhatsAppIcon } from './ui.jsx';

const spring = { type: 'spring', stiffness: 90, damping: 17 };
const blobShapes = [
  '46% 54% 58% 42% / 52% 44% 56% 48%',
  '56% 44% 46% 54% / 44% 56% 48% 52%',
  '50% 50% 60% 40% / 58% 46% 54% 42%',
];

export default function Opening() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const cake = cakes[index];
  const still = useReducedMotion();

  const wrap = useRef(null);
  const start = useRef(null);
  const end = useRef(null);
  const swipe = useRef(null);
  const [path, setPath] = useState(null);

  const { scrollY } = useScroll();
  const progress = useMotionValue(0);

  // Measure where the cake starts (hero) and where it lands (next section)
  useLayoutEffect(() => {
    const measure = () => {
      const w = wrap.current.getBoundingClientRect();
      const a = start.current.getBoundingClientRect();
      const b = end.current.getBoundingClientRect();
      const landing = b.top + window.scrollY + b.height / 2 - window.innerHeight / 2;
      setPath({
        size: a.width,
        ax: a.left - w.left, ay: a.top - w.top,
        bx: b.left - w.left + (b.width - a.width) / 2,
        by: b.top - w.top + (b.height - a.height) / 2,
        scale: b.width / a.width,
        landing: Math.max(landing, 1),
        travels: window.innerWidth >= 900,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  useEffect(() => {
    const update = (y) => progress.set(path ? Math.min(Math.max(y / path.landing, 0), 1) : 0);
    update(scrollY.get());
    return scrollY.on('change', update);
  }, [path, scrollY, progress]);

  const travels = path?.travels && !still;
  const mix = (a, b, t) => a + (b - a) * t;
  const x = useTransform(progress, (p) => (travels ? mix(path.ax, path.bx, p * p) : path?.ax ?? 0));
  const y = useTransform(progress, (p) => (travels ? mix(path.ay, path.by, p) : path?.ay ?? 0));
  const scale = useTransform(progress, (p) => (travels ? mix(1, path.scale, p) : 1));
  const rotate = useTransform(progress, (p) => (still ? 0 : p * (travels ? -300 : 160)));
  // On phones a second copy of the cake rolls in from the side instead
  const rollX = useTransform(progress, (p) => (still ? '0%' : `${(1 - Math.min(p * 1.15, 1)) * -130}%`));
  const rollRotate = useTransform(progress, (p) => (still ? 0 : (1 - Math.min(p * 1.15, 1)) * -300));

  const choose = (i) => {
    const next = (i + cakes.length) % cakes.length;
    if (next === index) return;
    setDirection(i > index ? 1 : -1);
    setIndex(next);
  };

  return (
    <div className="opening" ref={wrap} style={{ '--deep': cake.deep, '--tint': cake.tint }}>
      <section className="hero">
        <m.div
          className="blob blob-main"
          initial={{ scale: 0 }}
          animate={{ scale: 1, borderRadius: blobShapes[index % 3], rotate: index * 7 }}
          transition={{ ...spring, borderRadius: { duration: 0.9 } }}
        />
        <m.div
          className="blob blob-small"
          initial={{ scale: 0 }}
          animate={{ scale: 1, borderRadius: blobShapes[(index + 1) % 3], rotate: index * -12 }}
          transition={{ ...spring, delay: 0.1, borderRadius: { duration: 0.9 } }}
        />

        <header className="top">
          <a className="mark" href="#top" aria-label="Miracle Munchies home">
            <img className="mark-white" src="/brand/icon-white.webp" width="240" height="175" alt="" />
            <img className="mark-rose" src="/brand/icon-rose.webp" width="240" height="175" alt="" />
            <span>Miracle Munchies</span>
          </a>
          <nav aria-label="Main">
            <a href="#menu">Menu</a>
            <a className="wide" href="#custom">Custom cakes</a>
            <a className="wide" href="#nakshi">Nakshi</a>
            <a href="#order">Order</a>
          </nav>
        </header>

        <div className="hero-cake" ref={start} />

        <div className="hero-text">
          <h1>{hero.headline}</h1>
          <div className="flavour" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <m.p key={cake.id} className="flavour-name" initial="out" animate="in" exit="gone">
                {cake.name.map((word, i) => (
                  <span className="line" key={word}>
                    <m.span
                      variants={{ out: { y: '110%' }, in: { y: 0 }, gone: { y: '-110%' } }}
                      transition={{ duration: 0.45, delay: i * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
                    >{word} </m.span>
                  </span>
                ))}
              </m.p>
            </AnimatePresence>
          </div>
          <p className="flavour-line">{cake.line}</p>
          <a className="button" href={orderLink(cake.item)} target="_blank" rel="noopener">
            <WhatsAppIcon />{hero.cta}
          </a>
          <div className="swatches" role="group" aria-label="Choose a flavour">
            {cakes.map((c, i) => (
              <button key={c.id} type="button" aria-pressed={i === index} aria-label={c.item} onClick={() => choose(i)}>
                <CakeImage id={c.id} sizes="56px" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="promise">
        <div className="promise-cake" ref={end}>
          <m.div className="roll-in" style={{ x: rollX, rotate: rollRotate }}>
            <CakeImage id={cake.id} sizes="70vw" loading="lazy" />
          </m.div>
        </div>
        <div className="promise-text">
          <h2>{promise.title}</h2>
          <dl>
            {promise.points.map(([t, d]) => (
              <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {path && (
        <m.div
          className="traveller"
          style={{ x, y, scale, rotate, width: path.size, height: path.size }}
          onPointerDown={(e) => { swipe.current = [e.clientX, e.clientY]; }}
          onPointerUp={(e) => {
            if (!swipe.current) return;
            const dx = e.clientX - swipe.current[0];
            const dy = e.clientY - swipe.current[1];
            swipe.current = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) choose(index + (dx < 0 ? 1 : -1));
          }}
        >
          <AnimatePresence initial custom={direction}>
            <m.div
              key={cake.id}
              className="traveller-cake"
              custom={direction}
              variants={{
                enter: (d) => ({ opacity: 0, x: `${d * -45}%`, y: '-25%', rotate: d * -150, scale: 0.6 }),
                rest: { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 },
                leave: (d) => ({ opacity: 0, x: `${d * 45}%`, y: '30%', rotate: d * 120, scale: 0.6 }),
              }}
              initial="enter"
              animate="rest"
              exit="leave"
              transition={{ ...spring, opacity: { duration: 0.3 } }}
            >
              <CakeImage id={cake.id} sizes="(min-width: 900px) 46vw, 80vw" alt={`${cake.item} seen from above`} fetchPriority="high" />
            </m.div>
          </AnimatePresence>
        </m.div>
      )}
    </div>
  );
}
