import { useEffect, useRef, useState } from 'react';
import { film, wa } from './content/site.js';
import { Art, WhatsAppIcon, url, useMedia } from './ui.jsx';
import { makePlayer } from './player.js';
import { makeSteps } from './steps.js';

const clips = ['join', 'pour', 'decor', 'decor-back'];
const LAST = film.pages.length - 1;

/*
  Three full pages and one cake that travels down through them.
  1 Hero: the cake drops in, bounces, and red velvet sauce keeps pouring.
  2 The same cake comes down onto page 2, and the decor lands on it.
  3 The finished cake comes down into the open box, and the lid closes.
  Pages and cake move with the Web Animations API, which the graphics chip runs
  by itself, so a busy phone does not make them stutter.
  Positions are in the pixels of the cake film, 704 x 800. The middle of the
  cake's base is at FOOT, and its front edge touches the ground at FRONT.
*/
const FOOT = [353, 688], FRONT = 791, SMALL = 0.76;
const HALF = 1.17, TALL = 2.03, TURN = (-12 * Math.PI) / 180, VIEW = (19.6 * Math.PI) / 180, UNIT = 316 * SMALL;
const project = (x, y, z) => {
  const X = x * Math.cos(TURN) - y * Math.sin(TURN), Y = x * Math.sin(TURN) + y * Math.cos(TURN);
  return [FOOT[0] + UNIT * X, FOOT[1] - UNIT * (Y * Math.sin(VIEW) + z * Math.cos(VIEW))];
};
const points = (list) => list.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ');
const OPEN = 1.9; // radians
function lidAt(angle) {
  const y = HALF - 2 * HALF * Math.cos(angle), z = TALL + 2 * HALF * Math.sin(angle);
  const a = project(-HALF, HALF, TALL), b = project(HALF, HALF, TALL), c = project(HALF, y, z), d = project(-HALF, y, z);
  const area = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
  return { top: points([a, b, c, d]), edge: points([d, c, project(HALF, y, z - 0.03), project(-HALF, y, z - 0.03)]), outside: area > 0 };
}
const ease = (t) => t * t * (3 - 2 * t);
const MOVE = 720; // milliseconds from page to page
const GLIDE = 'cubic-bezier(0.62, 0.02, 0.18, 1)';

export default function Film({ paused, setPaused }) {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [flat, setFlat] = useState(false); // no WebGL: show still pictures
  const still = reduced || flat;
  const [page, setPage] = useState(0);
  const el = useRef({ lids: [], videos: {} }).current;
  const player = useRef(null);
  const go = useRef(() => {});

  useEffect(() => {
    let at = 0, moving = false, landed = true, landedAt = 0, frame = 0, last = 0, lid = OPEN, lidDrawn = null, shut = false, dressed = false;

    const layout = () => {
      const w = el.stage.clientWidth, h = el.stage.clientHeight, head = document.querySelector('.top').offsetHeight;
      const tall = w / h < 1, title = tall ? h * 0.115 : Math.min(w * 0.09, h * 0.155) * 0.93 + h * 0.03;
      const low = tall ? h - Math.max(150, h * 0.2) : h * 0.945;
      const s = Math.min((low - head - title) / 672, tall ? (w * 0.9) / 665 : (w * 0.4) / 632);
      const foot = low - Math.max(0, low - head - title - 672 * s) * (tall ? 0.4 : 0.3); // centre it when there is room to spare
      const set = (k, v) => el.stage.style.setProperty(k, v);
      set('--world', `translate(${w / 2 - FOOT[0] * s}px, ${foot - FRONT * s}px) scale(${s})`);
      set('--floor', `${foot - 112 * s}px`); // where the hero's colour ends and the cake stands on cream
      set('--gap', `${Math.round(690 * s)}px`);
    };

    const drawLid = (angle) => {
      if (angle === lidDrawn) return;
      lidDrawn = angle;
      const l = lidAt(angle), behind = angle > 1.25;
      el.lids.forEach((g, i) => {
        g.style.display = (i === 0) === behind ? '' : 'none';
        g.children[0].setAttribute('points', l.top);
        g.children[0].setAttribute('class', l.outside ? 'lid-out' : 'lid-in');
        g.children[1].setAttribute('points', l.edge);
      });
    };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 60); last = now;
      if (still) return;
      const away = window.scrollY > window.innerHeight * 0.9;
      player.current?.pause(away, 'away');
      if (away) return;
      dressed = player.current?.draw() ?? false;
      // The lid closes when the finished cake stands in the box, and opens to let it out
      const close = at === 2 && landed && dressed && now - landedAt > 260;
      lid = Math.min(Math.max(lid + (close ? -dt / 420 : dt / 110), 0), OPEN);
      drawLid(OPEN * ease(lid / OPEN));
      if (shut !== (lid === 0)) { shut = lid === 0; el.front.classList.toggle('shut', shut); }
    };

    // Where everything stands when a page is at rest
    const settle = (i) => {
      el.strip.style.transform = `translate3d(0, ${(-i * 100) / film.pages.length}%, 0)`;
      el.front.style.transform = `translate3d(0, ${(2 - i) * 100}%, 0)`;
      el.cake.style.transform = `translate3d(0, 0, 0) scale(${i === 2 ? SMALL : 1})`;
      if (still) { el.stills[0].style.opacity = i ? 0 : 1; el.stills[1].style.opacity = i ? 1 : 0; drawLid(i === 2 ? 0 : OPEN); }
    };
    const move = (to) => {
      if (moving || to < 0 || to > LAST || to === at) return;
      const from = at;
      at = to; setPage(to);
      // The sauce pours all the way to page 2; the decor comes once the cake has landed
      if (from !== 0 || to !== 1) player.current?.goTo(to);
      if (still) { settle(to); return; }
      moving = true; landed = false;
      const ms = MOVE + (Math.abs(to - from) - 1) * 220, before = [el.strip, el.front].map((n) => n.style.transform);
      settle(to);
      [el.strip, el.front].forEach((n, i) => n.animate([{ transform: before[i] }, { transform: n.style.transform }], { duration: ms, easing: GLIDE }));
      // The cake lifts off, comes down with the page, and lands with a little weight.
      // It is already box-sized before it reaches the box.
      const a = from === 2 ? SMALL : 1, b = to === 2 ? SMALL : 1;
      const k = (y, sx, sy, offset, easing) => ({ transform: `translate3d(0, ${y}px, 0) scale(${sx}, ${sy})`, offset, easing });
      const soft = to === 2 || from === 2 ? 0.55 : 1;
      const cake = el.cake.animate([
        k(0, a, a, 0, 'cubic-bezier(0.4, 0, 0.3, 1)'),
        k(-38 * soft, to === 2 ? b : a, to === 2 ? b : a, 0.34, 'cubic-bezier(0.45, 0, 0.6, 1)'),
        k(-28 * soft, to === 2 ? b : a, to === 2 ? b : a, 0.6, 'cubic-bezier(0.5, 0, 0.9, 0.6)'),
        k(0, b, b, 0.84, 'ease-out'),
        k(0, b * 1.012, b * 0.982, 0.9, 'ease-in-out'),
        k(0, b * 0.997, b * 1.005, 0.96, 'ease-in-out'),
        k(0, b, b, 1),
      ], { duration: ms * 1.12 });
      el.shadow.animate([{ opacity: 1 }, { opacity: 0, offset: 0.16 }, { opacity: 0, offset: 0.6 }, { opacity: 1, offset: 0.84 }, { opacity: 1 }], { duration: ms * 1.12 });
      cake.finished.catch(() => {}).then(() => { moving = false; landed = true; landedAt = performance.now(); player.current?.goTo(at); });
    };
    // Changes page while the opening is out of sight
    const jump = (i) => { if (i === at) return; at = i; landed = true; setPage(i); settle(i); player.current?.goTo(i); };

    layout();
    const sized = new ResizeObserver(layout);
    sized.observe(el.stage);
    if (window.scrollY > window.innerHeight * 0.5) at = LAST; // opened further down: the cake is already packed
    settle(at); setPage(at); drawLid(at === 2 ? 0 : OPEN); if (at === 2) lid = 0;
    if (!still) {
      player.current = makePlayer({ canvas: el.canvas, videos: el.videos, onFirstFrame: () => { el.start.style.display = 'none'; }, onRefused: () => setPaused(true), onFail: () => setFlat(true) });
      if (player.current) { if (at) el.start.style.display = 'none'; player.current.start(at, 780); } else setFlat(true);
      if (!at) { // the cake drops in and bounces
        const y = (n, sx, sy, offset, easing) => ({ transform: `translate3d(0, ${n}px, 0) scale(${sx}, ${sy})`, offset, easing });
        el.cake.animate([y(-760, 1, 1, 0, 'cubic-bezier(0.5, 0, 0.9, 0.55)'), y(0, 1, 1, 0.42, 'ease-out'), y(0, 1.05, 0.92, 0.5, 'ease-out'), y(-64, 0.99, 1.02, 0.66, 'ease-in'), y(0, 1, 1, 0.8, 'ease-out'), y(0, 1.02, 0.97, 0.87, 'ease-in-out'), y(0, 1, 1, 1)], { duration: 1050 });
        el.shadow.animate([{ opacity: 0 }, { opacity: 1, offset: 0.42 }, { opacity: 0.6, offset: 0.66 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }], { duration: 1050 });
      }
    }
    const steps = makeSteps({ sections: () => document.querySelectorAll('[data-step]'), film: { page: () => at, last: LAST, go: move, busy: () => moving, leave: () => { if (window.scrollY > window.innerHeight * 0.9) jump(LAST); } }, still });
    go.current = (i) => {
      if (window.scrollY > window.innerHeight * 0.9) jump(i); else move(i);
      if (window.scrollY > 2) steps.glide(0);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); sized.disconnect(); steps.stop(); player.current?.stop(); player.current = null; };
  }, [still, el, setPaused]);

  useEffect(() => { player.current?.pause(paused); }, [paused, still]);

  const lidShape = (i) => <svg className="lid" viewBox="0 0 704 800" aria-hidden="true"><g ref={(g) => { el.lids[i] = g; }}><polygon /><polygon className="lid-edge" /></g></svg>;

  return (
    <>
      <header className="top">
        <a className="mark" href="#top" aria-label="Miracle Munchies home" onClick={(e) => { e.preventDefault(); go.current(0); }}><img src={url('brand/icon-white.webp')} width="240" height="175" alt="" /><span>Miracle Munchies</span></a>
        <nav aria-label="Main">
          <a className="wide" href="#flavours">Flavours</a><a href="#menu">Menu</a><a className="wide" href="#custom">Custom cakes</a><a className="wide" href="#nakshi">About</a>
          <a className="button" href="#order">Order</a>
        </nav>
      </header>

      <section className="film" id="top" data-step="" aria-label="How your cake is made">
        <div className="stage" ref={(n) => { el.stage = n; }}>
          <div className="strip" ref={(n) => { el.strip = n; }}>
            {film.pages.map((p, i) => {
              const H = i === 0 ? 'h1' : 'h2';
              return (
                <div key={p.id} className={`page guides page-${p.id}`} inert={i !== page}>
                  <Art name={['berries', 'sprig', 'slice'][i]} className="art-left" />
                  <Art name={['sprig', 'berries', 'sprig'][i]} className="art-right" />
                  <H className="big"><span>{p.title[0]}</span> <span>{p.title[1]}</span></H>
                  <p className="side">{p.text}</p>
                  {i !== 1 && <a className="button" href={wa("Hi Miracle Munchies! I'd like to order ")} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>}
                  {i === 1 && <a className="button" href="#flavours">See the flavours</a>}
                  {i === 2 && <div className="world">{lidShape(0)}<img className="box-back" src={url('scene/box-back.webp')} alt="" /></div>}
                </div>
              );
            })}
          </div>

          <div className="carry" role="img" aria-label={film.pages[page].alt}>
            <div className="world">
              <div className="shadow" ref={(n) => { el.shadow = n; }} />
              <div className="cake" ref={(n) => { el.cake = n; }}>
                {still
                  ? [1, 2].map((n, i) => <img key={n} src={url(`scene/cake-${n}.webp`)} alt="" ref={(x) => { (el.stills ??= [])[i] = x; }} />)
                  : <><canvas width="616" height="1050" ref={(n) => { el.canvas = n; }} /><img src={url('scene/start.webp')} alt="" ref={(n) => { el.start = n; }} /></>}
              </div>
            </div>
          </div>
          <div className="front" aria-hidden="true" ref={(n) => { el.front = n; }}>
            <div className="world"><img className="box-front" src={url('scene/box-front.webp')} alt="" /><i className="glint" />{lidShape(1)}</div>
          </div>
          {!still && clips.map((n) => (
            <video key={n} className="source" ref={(v) => { if (v) el.videos[n] = v; }} muted playsInline preload="auto" loop={n === 'pour'} tabIndex={-1} aria-hidden="true" />
          ))}

          <div className={`dots on-${film.pages[page].id}`}>
            {film.pages.map((p, i) => <button key={p.id} type="button" aria-label={`Page ${i + 1}: ${p.title.join(' ')}`} aria-current={i === page ? 'step' : undefined} onClick={() => go.current(i)}><i /></button>)}
            {!still && (
              <button type="button" className="pause" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play motion' : 'Pause motion'}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">{paused ? <path d="M8 5v14l11-7z" /> : <path d="M8 6h2.5v12H8zM13.5 6H16v12h-2.5z" />}</svg>
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
