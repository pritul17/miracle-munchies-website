import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.js';
import { tones } from './content/tones.js';
import Take, { Loved } from './Take.jsx';
import { Arrow, Catalogue, glide, url } from './ui.jsx';

const N = menu.length;
const wrap = (n) => ((n % N) + N) % N;
// long names get smaller letters: the longest word has to fit the card
export const fit = (name) => Math.min(21, 170 / Math.max(...name.split(' ').map((w) => w.length)));
const paint = (id) => ({ '--top': tones[id][0], '--low': tones[id][1] });

export const Cut = ({ id, lazy, sizes = '(max-width: 819px) 230px, 340px', ...rest }) => <img src={url(`cut/${id}-480.webp`)} srcSet={`${url(`cut/${id}-480.webp`)} 520w, ${url(`cut/${id}-700.webp`)} 700w, ${url(`cut/${id}.webp`)} 900w`} sizes={sizes} width={tones[id][2]} height={tones[id][3]} loading={lazy ? 'lazy' : undefined} alt="" draggable="false" {...rest} />;

/* One category, filling the stage: name behind the picture, the list as an order slip, and what comes next */
function Panel({ c, from, onNext, onClose, live }) {
  const next = menu[wrap(menu.indexOf(c) + 1)];
  const shut = useRef(null);
  useEffect(() => { if (live) shut.current?.focus({ preventScroll: true }); }, [live]);
  return (
    <div className="panel" style={{ ...paint(c.id), '--x': `${from[0]}px`, '--y': `${from[1]}px` }} inert={live ? undefined : true}>
      <h3 className="ghost" style={{ '--n': c.name.length }}>{c.name}</h3>
      <Cut id={c.id} className="big" sizes="(max-width: 819px) 270px, 640px" />
      <div className="slip">
        <p className="slip-head">{c.name}<span>{c.total} to choose from</span></p>
        <ul tabIndex={0} aria-label={`${c.name} to choose from`}>
          {c.groups.filter((g) => !g.sizes).flatMap((g) => [
            g.name && <li key={g.name} className="sub">{g.name}</li>,
            ...g.items.map((item) => <li key={`i-${item}`}><span>{item}<Loved c={c} item={item} /></span><Take small c={c} item={item} /></li>),
          ])}
        </ul>
        <a href={url(`menu/#${c.id}`)}>{c.more ? 'Mini bites and tins on the menu' : 'See it on the menu'}</a>
      </div>
      <button type="button" className="next" onClick={(e) => onNext(next, e)}>
        <Cut id={next.id} sizes="100px" />
        <span><small>Next</small>{next.name}</span><Arrow />
      </button>
      <button type="button" className="shut" ref={shut} onClick={onClose} aria-label="Back to all categories"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
    </div>
  );
}

export default function Showcase({ title }) {
  const [at, setAt] = useState(0);
  const [stack, setStack] = useState([]); // open panels, newest last; the one before it stays while the new one grows
  const [busy, setBusy] = useState(false); // the visitor has taken over, so stop moving by itself
  const [held, setHeld] = useState(false); // resting while someone points at it or tabs through it
  const stage = useRef(null);
  const drag = useRef(null);
  const turns = useRef(0);
  const tidy = useRef(0);
  const [leaving, setLeaving] = useState(false); // the open card is shrinking back
  const open = stack.length > 0 && !leaving;

  useEffect(() => {
    if (busy || held || open || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let timer;
    const seen = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => {
        if (turns.current >= N) { clearInterval(timer); return; } // one full round, then it rests
        turns.current += 1;
        setAt((a) => wrap(a + 1));
      }, 3200);
    }, { threshold: 0.5 });
    seen.observe(stage.current);
    return () => { clearInterval(timer); seen.disconnect(); };
  }, [busy, held, open]);

  const go = (n) => { setBusy(true); setAt(wrap(n)); };
  const show = (c, e) => {
    const s = stage.current.getBoundingClientRect();
    const b = e.currentTarget.getBoundingClientRect();
    setBusy(true);
    setLeaving(false);
    setAt(menu.indexOf(c));
    setStack((l) => [...(leaving ? [] : l.slice(-4)), { c, from: [b.left + b.width / 2 - s.left, b.top + b.height / 2 - s.top], key: Date.now() }]);
    clearTimeout(tidy.current); // what is underneath stays until the newest one has covered it, however fast people tap
    tidy.current = setTimeout(() => setStack((l) => l.slice(-1)), 620);
    if (innerWidth < 820) setTimeout(() => stage.current.scrollIntoView({ behavior: glide(), block: 'start' }), 60);
  };
  // The colour shrinks back into the card it came from, starting from wherever it had got to
  const close = () => {
    clearTimeout(tidy.current);
    const panels = [...stage.current.querySelectorAll('.panel')];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !panels.length) setStack([]);
    else {
      const s = stage.current.getBoundingClientRect();
      const c = stage.current.querySelector('.tall[data-d="0"]').getBoundingClientRect();
      const x = c.left + c.width / 2 - s.left, y = c.top + c.height / 2 - s.top;
      panels.forEach((p) => {
        const growing = p.getAnimations().some((a) => a.animationName === 'grow' && a.playState === 'running');
        const now = getComputedStyle(p).clipPath;
        const from = growing ? now : `circle(${Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y))}px at ${x}px ${y}px)`;
        p.animate([{ clipPath: from }, { clipPath: from.replace(/circle\([^ ]+/, 'circle(0px') }], { duration: 220, easing: 'cubic-bezier(0.4, 0, 0.3, 1)', fill: 'forwards' });
      });
      setLeaving(true);
      tidy.current = setTimeout(() => { setStack([]); setLeaving(false); }, 220);
    }
    setTimeout(() => stage.current.querySelector('.tall[data-d="0"]')?.focus({ preventScroll: true }), 30); };

  const down = (e) => { drag.current = { x: e.clientX, moved: false }; };
  const move = (e) => {
    const d = drag.current;
    if (!d || Math.abs(e.clientX - d.x) < 44) return;
    go(at + (e.clientX < d.x ? 1 : -1));
    drag.current = null;
    stage.current.dataset.swiped = '1';
    setTimeout(() => { if (stage.current) delete stage.current.dataset.swiped; }, 350);
  };

  return (
    <section className={`show ${stack.length ? 'open' : ''}`} id="cravings" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="show-head">
        <h2>{title}</h2>
        <div className="arrows">
          <button type="button" onClick={() => go(at - 1)} aria-label="Previous category" disabled={open}><Arrow /></button>
          <button type="button" onClick={() => go(at + 1)} aria-label="Next category" disabled={open}><Arrow /></button>
        </div>
      </div>
      <div className="stage" ref={stage} onPointerDown={open ? undefined : down} onPointerMove={open ? undefined : move} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }} onKeyDown={(e) => { if (e.key === 'Escape' && open) close(); if (!open && e.key === 'ArrowRight') go(at + 1); if (!open && e.key === 'ArrowLeft') go(at - 1); }}>
        <div className="deck" inert={open ? true : undefined}>
          {menu.map((c, i) => {
            let d = wrap(i - at);
            if (d > N / 2) d -= N;
            const far = Math.abs(d);
            return (
              <button key={c.id} type="button" className="tall" data-d={d} tabIndex={d === 0 ? 0 : -1} aria-hidden={far > 1 ? true : undefined} style={{ ...paint(c.id), '--d': d, '--far': far, zIndex: 10 - far, visibility: far > 3 ? 'hidden' : 'visible' }} onClick={(e) => { if (stage.current.dataset.swiped) return; if (d === 0) show(c, e); else go(i); }}>
                <span className="ghost" style={{ fontSize: `${fit(c.name)}cqw` }}>{c.name}</span>
                <Cut id={c.id} lazy={far > 2} />
                <span className="bite">{d === 0 ? <>Choose yours<Arrow /></> : c.name}</span>
              </button>
            );
          })}
        </div>
        {stack.map((p, i) => <Panel key={p.key} c={p.c} from={p.from} live={!leaving && i === stack.length - 1} onNext={show} onClose={close} />)}
      </div>
      <div className="alls"><a className="all" href={url('menu/')}>See the full menu</a><Catalogue className="all" /></div>
    </section>
  );
}
