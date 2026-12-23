import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { film, wa } from './content/site.js';
import { WhatsAppIcon, url } from './ui.jsx';
import { makePlayer } from './player.js';

const upright = '(max-aspect-ratio: 13/10)';
const clips = ['join', 'pour', 'decor', 'decor-back'];

/*
  Three full pages and one cake that travels down through them.
  1 Hero: the layers bounce together and chocolate keeps pouring.
  2 The same cake comes down onto page 2, and the decor lands on it.
  3 The finished cake comes down into the open box, and the lid closes.
  All positions below are in the pixels of the 1920 x 1080 room picture.
*/

// Scroll, in screens: rest, travel, rest, travel, rest
const REST = [0.08, 0.2, 0.3];
const STOPS = [0, 1 + REST[0] + REST[1] / 2, 2 + REST[0] + REST[1] + 0.1];
const HEIGHT = 1 + 2 + REST[0] + REST[1] + REST[2];
const place = (y) => (y < REST[0] ? 0 : Math.min(1, y - REST[0]) + Math.min(Math.max(y - 1 - REST[0] - REST[1], 0), 1));

// The box, as the camera sees it
const SMALL = 0.88, FOOT = [1340, 1005];
const HALF = 1.29, TALL = 4.52, TURN = (-9 * Math.PI) / 180;
const project = (x, y, z) => {
  const X = x * Math.cos(TURN) - y * Math.sin(TURN), Y = x * Math.sin(TURN) + y * Math.cos(TURN) + 24.6;
  const px = 960 + (4976 * (X + 1.88)) / Y, py = -409.5 + (4976 * (6.65 - z)) / Y;
  return [FOOT[0] + (px - FOOT[0]) * SMALL, FOOT[1] + (py - FOOT[1]) * SMALL];
};
const points = (list) => list.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ');
const OPEN = 1.9; // radians
function lidAt(angle) {
  const y = HALF - 2 * HALF * Math.cos(angle), z = TALL + 2 * HALF * Math.sin(angle);
  const a = project(-HALF, HALF, TALL), b = project(HALF, HALF, TALL), c = project(HALF, y, z), d = project(-HALF, y, z);
  const area = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
  const e = project(HALF, y, z - 0.035), f = project(-HALF, y, z - 0.035);
  return { top: points([a, b, c, d]), edge: points([d, c, e, f]), outside: area > 0 };
}

const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const ease = (t) => t * t * (3 - 2 * t);

export default function Film({ paused, setPaused }) {
  const reduced = useReducedMotion();
  const [flat, setFlat] = useState(false); // no WebGL: show still pictures
  const still = reduced || flat;
  const [set, setSet] = useState(() => (window.matchMedia(upright).matches ? 'm' : 'd'));
  const [page, setPage] = useState(0);
  const el = useRef({ pages: [], shadows: [], lids: [], videos: {} }).current;
  const player = useRef(null);
  const glide = useRef(() => {});

  useEffect(() => {
    const mq = window.matchMedia(upright);
    const f = () => setSet(mq.matches ? 'm' : 'd');
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  useEffect(() => {
    let frame, gliding, idle, vh = 1, s = 1, touching = false, goal = 0, way = 0, turn = 0, at = null, last = 0, rest = 0, landing = 0, lid = OPEN, lidDrawn = null, shut = false;
    const top = () => el.root.offsetTop;
    const aim = () => place((window.scrollY - top()) / vh);

    const layout = () => {
      const w = el.stage.clientWidth, h = el.stage.clientHeight, m = window.matchMedia(upright).matches;
      vh = h;
      const hp = m ? el.picture.clientHeight : h;
      s = m ? Math.max(w / 980, hp / 1096) : Math.max(w / 1920, h / 1080);
      const ox = m ? (w - 980 * s) / 2 - 848 * s : (w - 1920 * s) * 0.18;
      const oy = m ? (hp - 1096 * s) * 0.6 : (h - 1080 * s) * 0.7;
      el.stage.style.setProperty('--world', `translate(${ox}px, ${oy}px) scale(${s})`);
      at = null;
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
      const away = window.scrollY > top() + (HEIGHT - 0.1) * vh;
      player.current?.pause(away, 'away');
      if (away && at === 2 && shut) return;

      const to = aim();
      const before = at;
      if (at === null || still) at = to; else { at += (to - at) * (1 - Math.exp(-dt / 90)); if (Math.abs(to - at) < 0.0015) at = to; }

      // Which page we are heading for: a small push is enough
      if (to % 1 === 0) { way = 0; turn = to; } else {
        if (way === 1) turn = Math.max(turn, to); else if (way === -1) turn = Math.min(turn, to);
        if (to - turn >= 0.12) { way = 1; turn = to; } else if (turn - to >= 0.12) { way = -1; turn = to; }
      }
      const g = way > 0 ? Math.ceil(to) : way < 0 ? Math.floor(to) : to % 1 ? goal : to;
      if (g !== goal) { goal = g; setPage(g); player.current?.goTo(g); }

      const settled = at === 0 || at === 1 || at === 2;
      if (settled && before !== null && before !== at) landing = now;
      const since = now - landing;

      if (before !== at) {
        el.pages.forEach((p, i) => { p.style.transform = `translate3d(0,${(i - at) * 100}%,0)`; p.style.visibility = Math.abs(i - at) < 1 ? 'visible' : 'hidden'; });
        el.front.style.transform = el.pages[2].style.transform; el.front.style.visibility = el.pages[2].style.visibility;
        el.shadows.forEach((d, i) => { d.style.opacity = clamp(1 - (Math.abs(i - at) * vh) / (s * 420)) ** 2; });
      }

      // The cake: lifts a little, leans, comes down and lands with some weight
      const f = at % 1, second = at > 1;
      const lift = -Math.sin(Math.PI * f) * (second ? 26 : 44);
      const lean = second ? 0 : Math.sin(2 * Math.PI * f) * -1.1;
      const size = 1 - (1 - SMALL) * ease(clamp((at - 1) / 0.24));
      const squash = settled && since < 620 && landing ? Math.exp(-since / 150) * Math.sin(since / 52) * 0.022 : 0;
      el.cake.style.transform = `translate(0px,${lift.toFixed(2)}px) rotate(${lean.toFixed(3)}deg) scale(${(size * (1 + squash * 0.7)).toFixed(4)},${(size * (1 - squash)).toFixed(4)})`;

      if (still) {
        el.stills[0].style.opacity = at < 0.5 ? 1 : 0; el.stills[1].style.opacity = at < 0.5 ? 0 : 1;
        drawLid(at === 2 ? 0 : OPEN);
        return;
      }
      const wantRest = settled && at < 2 && (since > 420 || !landing) ? 1 : 0;
      rest += clamp(wantRest - rest, -dt / 70, dt / 260);
      const dressed = player.current?.draw(rest, at >= 0.985) ?? false;

      // The lid closes when the finished cake stands in the box, and opens to let it out
      const close = at > 1.996 && dressed && since > 380;
      lid = clamp(lid + (close ? -dt / 620 : dt / 160), 0, OPEN);
      drawLid(OPEN * ease(lid / OPEN));
      if (shut !== (lid === 0)) { shut = lid === 0; el.front.classList.toggle('shut', shut); }
    };

    // Let go halfway and the page carries on to where it was heading
    const stopGlide = () => { cancelAnimationFrame(gliding); gliding = null; };
    const glideTo = (i) => {
      const y0 = window.scrollY, y1 = top() + STOPS[i] * vh, ms = clamp(500 + Math.abs(y1 - y0) * 0.9, 600, 1700);
      stopGlide();
      if (still) { window.scrollTo({ top: y1, behavior: 'instant' }); return; }
      let t0;
      const step = (now) => {
        t0 ??= now;
        const t = clamp((now - t0) / ms);
        window.scrollTo({ top: y0 + (y1 - y0) * (1 - (1 - t) ** 3), behavior: 'instant' });
        gliding = t < 1 ? requestAnimationFrame(step) : null;
      };
      gliding = requestAnimationFrame(step);
    };
    glide.current = glideTo;
    const settle = () => {
      clearTimeout(idle);
      if (still || gliding) return;
      idle = setTimeout(() => { if (!touching && !gliding && aim() % 1 !== 0) glideTo(goal); }, 170);
    };
    const hand = () => { stopGlide(); settle(); };
    const down = () => { touching = true; stopGlide(); };
    const up = () => { touching = false; settle(); };
    const on = [['scroll', settle], ['wheel', hand], ['keydown', hand], ['touchstart', down], ['touchend', up], ['touchcancel', up], ['resize', layout]];
    on.forEach(([n, fn]) => window.addEventListener(n, fn, { passive: true }));

    layout();
    goal = Math.round(aim()); turn = goal; setPage(goal);
    if (!still) {
      player.current = makePlayer({ canvas: el.canvas, videos: el.videos, onFirstFrame: () => { el.start.style.display = 'none'; }, onRefused: () => setPaused(true), onFail: () => setFlat(true) });
      if (player.current) { if (goal) el.start.style.display = 'none'; player.current.start(goal); } else setFlat(true);
    }
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); stopGlide(); clearTimeout(idle); on.forEach(([n, fn]) => window.removeEventListener(n, fn)); player.current?.stop(); player.current = null; };
  }, [still, el, setPaused]);

  useEffect(() => { player.current?.pause(paused); }, [paused, still]);

  const lidShape = (i) => <svg className="lid" viewBox="0 0 1920 1080" aria-hidden="true"><g ref={(g) => { el.lids[i] = g; }}><polygon /><polygon className="lid-edge" /></g></svg>;

  return (
    <section className="film" id="top" ref={(n) => { el.root = n; }} style={{ '--screens': HEIGHT }} aria-label="How your cake is made">
      <div className="stage" ref={(n) => { el.stage = n; }}>
        {film.pages.map((p, i) => {
          const H = i === 0 ? 'h1' : 'h2';
          return (
            <div key={p.id} className="page" ref={(n) => { el.pages[i] = n; }} inert={i !== page} style={{ transform: `translateY(${i * 100}%)` }}>
              <div className="picture" role="img" aria-label={p.alt} ref={i === 0 ? (n) => { el.picture = n; } : undefined}>
                <div className="world">
                  <img className="room" src={url(`scene/room-${set === 'd' ? `${i + 1}-d` : 'm'}.webp`)} alt="" />
                  <div className="shadow" ref={(n) => { el.shadows[i] = n; }} />
                  {i === 2 && <>{lidShape(0)}<img className="box-back" src={url('scene/box-back.webp')} alt="" /></>}
                </div>
              </div>
              <div className="counter">
                <H className="in-scene">{p.title[0]} <em>{p.title[1]}</em></H>
                <p>{p.text}</p>
                {i !== 1 && <a className="button" href={wa("Hi Miracle Munchies! I'd like to order ")} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>}
                {i === 1 && <a className="button line" href="#flavours">See the flavours</a>}
              </div>
            </div>
          );
        })}

        <div className="carry" aria-hidden="true">
          <div className="world">
            <div className="cake" ref={(n) => { el.cake = n; }}>
              {still
                ? [1, 2].map((n, i) => <img key={n} src={url(`scene/cake-${n}.webp`)} alt="" ref={(x) => { (el.stills ??= [])[i] = x; }} />)
                : <><canvas width="752" height="1040" ref={(n) => { el.canvas = n; }} /><img src={url('scene/start.webp')} alt="" ref={(n) => { el.start = n; }} /></>}
            </div>
          </div>
        </div>
        <div className="front" aria-hidden="true" ref={(n) => { el.front = n; }}>
          <div className="world"><img className="box-front" src={url('scene/box-front.webp')} alt="" /><i className="glint" />{lidShape(1)}</div>
        </div>
        {!still && clips.map((n) => (
          <video key={n} className="source" ref={(v) => { if (v) el.videos[n] = v; }} muted playsInline preload="auto" loop={n === 'pour'} tabIndex={-1} aria-hidden="true" />
        ))}

        <header className="top">
          <a className="mark" href="#top" aria-label="Miracle Munchies home"><img src={url('brand/icon-white.webp')} width="240" height="175" alt="" /><span>Miracle Munchies</span></a>
          <nav aria-label="Main">
            <a className="wide" href="#flavours">Flavours</a><a href="#menu">Menu</a><a className="wide" href="#custom">Custom cakes</a><a href="#order">Order</a>
          </nav>
        </header>

        <div className="pages">
          {film.pages.map((p, i) => <button key={p.id} type="button" aria-label={`Page ${i + 1}: ${p.title.join(' ')}`} aria-current={i === page ? 'step' : undefined} onClick={() => glide.current(i)}><i /></button>)}
          {!still && (
            <button type="button" className="pause" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play motion' : 'Pause motion'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">{paused ? <path d="M8 5v14l11-7z" /> : <path d="M8 6h2.5v12H8zM13.5 6H16v12h-2.5z" />}</svg>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
