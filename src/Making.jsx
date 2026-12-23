import { useEffect, useRef, useState } from 'react';
import { m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { making, wa } from './content/site.js';
import { WhatsAppIcon, url } from './ui.jsx';

/*
  The scroll film. 72 still frames are drawn on a canvas, so scrolling down pours the
  chocolate and scrolling up takes it back. After the last frame the finished cake
  fades into the boxed one. /scene/d = wide screens, /scene/m = upright phones.
*/
const FRAMES = 72;
const START = 11; // first screen: the pour has just begun
const at = {
  pour: [0.05, 0.33], crown: [0.36, 0.6], pack: [0.68, 0.8],
};
const DRIPPED = 42; // frame where the drips have settled
const clamp = (v) => Math.min(Math.max(v, 0), 1);
const span = (v, [a, b]) => clamp((v - a) / (b - a));
const frameAt = (p) => (p < at.crown[0]
  ? START + (DRIPPED - START) * span(p, at.pour)
  : DRIPPED + (FRAMES - 1 - DRIPPED) * span(p, at.crown));
const stageAt = (p) => (p < 0.09 ? 0 : p < 0.35 ? 1 : p < 0.63 ? 2 : p < 0.74 ? 3 : 4);

function useFilm(canvasRef, set, off) {
  const images = useRef([]);
  const wanted = useRef(0);
  const draw = useRef(() => {});

  useEffect(() => {
    if (off) return undefined;
    let live = true;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    images.current = [];

    draw.current = () => {
      // Use the closest frame that has already arrived
      const list = images.current;
      const w = Math.round(wanted.current);
      let img = null;
      for (let d = 0; d < FRAMES && !img; d += 1) img = list[w - d] || list[w + d];
      if (!img) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(canvas.clientWidth * dpr); const ch = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const iw = img.naturalWidth * s; const ih = img.naturalHeight * s;
      const fx = set === 'd' ? 0.68 : 0.5; // keep the cake in view when the sides are cut
      ctx.drawImage(img, (cw - iw) * fx, (ch - ih) * 0.5, iw, ih);
    };

    // First frame, then every 8th, 4th, 2nd and finally all of them
    const order = [START];
    [8, 4, 2, 1].forEach((n) => { for (let i = 0; i < FRAMES; i += n) if (!order.includes(i)) order.push(i); });
    let next = 0;
    const load = () => {
      if (!live || next >= order.length) return;
      const i = order[next]; next += 1;
      const img = new Image();
      img.decoding = 'async';
      img.src = url(`scene/${set}/${String(i).padStart(2, '0')}.webp`);
      img.decode().then(() => { if (live) { images.current[i] = img; draw.current(); } }).catch(() => {}).finally(load);
    };
    for (let i = 0; i < 5; i += 1) load();
    const resize = () => draw.current();
    window.addEventListener('resize', resize);
    return () => { live = false; window.removeEventListener('resize', resize); };
  }, [canvasRef, set, off]);

  return (f) => { wanted.current = f; draw.current(); };
}

function useUpright() {
  const q = '(max-aspect-ratio: 1/1)';
  const [v, setV] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const f = () => setV(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  return v;
}

export default function Making() {
  const still = useReducedMotion();
  const set = useUpright() ? 'm' : 'd';
  const section = useRef(null);
  const canvas = useRef(null);
  const show = useFilm(canvas, set, still);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const fixed = useMotionValue(0.64);
  const p = still ? fixed : smooth;
  const [stage, setStage] = useState(0);

  useMotionValueEvent(p, 'change', (v) => { show(frameAt(v)); setStage(stageAt(v)); });
  useEffect(() => { if (!still) show(frameAt(p.get())); });

  const sharp = useTransform(p, (v) => (v > 0.602 ? 1 : 0));
  const box = useTransform(p, (v) => span(v, at.pack));
  const edge = useTransform(box, (b) => `${122 - 150 * b}%`);
  const edge2 = useTransform(box, (b) => `${140 - 150 * b}%`);
  const mask = useTransform([edge, edge2], ([a, b]) => `linear-gradient(to bottom, transparent ${a}, #000 ${b})`);
  const boxOn = useTransform(box, (b) => (b > 0 ? 1 : 0));
  const zoom = useTransform(p, (v) => (still ? 1 : 1 + 0.07 * span(v, [0.62, 1])));
  const line = useTransform(p, (v) => clamp((v - 0.05) / 0.75));

  const step = making.steps[still ? 0 : stage];
  const cta = still || stage === 0 || stage === 4;
  return (
    <section className={still ? 'film film-still' : 'film'} ref={section} id="top" aria-label="A cake being glazed, finished and packed">
      <div className="film-stage">
        <m.div className="film-picture" style={{ scale: zoom }}>
          {!still && <canvas ref={canvas} role="img" aria-label="Melted chocolate pouring over a tall dusty rose cake on an ivory stand" />}
          <m.img style={{ opacity: sharp }} src={url(`scene/rose-${set}.webp`)} alt={still ? 'Dusty rose cake with chocolate drips and a chocolate crown' : ''} />
          <m.img style={{ opacity: boxOn, maskImage: mask, WebkitMaskImage: mask }} src={url(`scene/box-${set}.webp`)} alt="" />
        </m.div>
        <div className="film-shade" />

        <header className="top">
          <a className="mark" href="#top" aria-label="Miracle Munchies home">
            <img src={url('brand/icon-white.webp')} width="240" height="175" alt="" /><span>Miracle Munchies</span>
          </a>
          <nav aria-label="Main">
            <a className="wide" href="#flavours">Flavours</a>
            <a href="#menu">Menu</a>
            <a className="wide" href="#custom">Custom cakes</a>
            <a href="#order">Order</a>
          </nav>
        </header>

        <div className="film-text">
          <m.div key={stage} initial={stage === 0 ? false : { opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
            {stage === 0 || still ? <h1>{step.title}</h1> : <h2>{step.title}</h2>}
            <p>{step.text}</p>
            {cta && <a className="button button-light" href={wa("Hi Miracle Munchies! I'd like to order ")} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>}
          </m.div>
        </div>

        {!still && (
          <div className="track" aria-hidden="true">
            <m.i style={{ scaleX: line }} />
            <ol>{making.track.map((t, i) => <li key={t} className={stage >= i + 1 ? 'on' : ''}>{t}</li>)}</ol>
          </div>
        )}
      </div>
    </section>
  );
}
