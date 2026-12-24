import { useEffect, useRef, useState } from 'react';
import { designer } from './content/site.js';
import { Button, cakeSet, url, warm, warmAll } from './ui.jsx';

const name = (id) => designer.styles.find((s) => s[0] === id)[1];

const SIZES = '(max-width: 819px) 80vw, 540px';

/* Real cakes on their own colour. Tap a small one: its colour grows out from there and the cake lands. */
export default function Maker() {
  const { shows } = designer;
  const [stack, setStack] = useState([{ i: 0, key: 0 }]); // the one before stays while the new one grows over it
  const stage = useRef(null), tidy = useRef(0);
  const at = stack[stack.length - 1].i;
  useEffect(() => { // get the others ready once this part of the page is close
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); warmAll(shows.map(([id, , , w, h]) => [id, [w, h]]), SIZES); } }, { rootMargin: '450px 0px' });
    near.observe(stage.current);
    return () => near.disconnect();
  }, [shows]);
  const pick = (i, e) => {
    if (i === at) return;
    const s = stage.current.getBoundingClientRect();
    const b = e.currentTarget.getBoundingClientRect();
    setStack((l) => [...l.slice(-4), { i, x: b.left + b.width / 2 - s.left, y: b.top + b.height / 2 - s.top, key: Date.now() }]);
    clearTimeout(tidy.current); // what is underneath stays until the newest one has covered it, however fast people tap
    tidy.current = setTimeout(() => setStack((l) => l.slice(-1)), 520);
  };
  return (
    <section className="maker" id="custom" ref={stage}>
      {stack.map(({ i, x, y, key }) => {
        const [id, top, low, w, h] = shows[i];
        return (
          <div key={key} className={`coat ${key ? 'grows' : ''}`} style={{ '--top': top, '--low': low, '--x': `${x}px`, '--y': `${y}px` }}>
            <div className="hold"><img srcSet={cakeSet(id, w, h)} sizes={SIZES} src={url(`styles/${id}-cut.webp`)} width={w} height={h} loading={key ? undefined : 'lazy'} alt={i === at ? `${name(id)} cake` : ''} /></div>
          </div>
        );
      })}
      <h2 className="ghost">Design your cake</h2>
      <div className="inner">
        <div className="say"><p>{designer.text}</p><Button href={url(`design/#${shows[at][0]}`)} light>Start designing</Button></div>
        <div className="minis" role="group" aria-label="Cake styles">
          {shows.map(([id, top, low, w, h], i) => (
            <button key={id} type="button" aria-pressed={i === at} onPointerDown={() => warm(id, [w, h], SIZES)} onClick={(e) => pick(i, e)} style={{ '--top': top, '--low': low }}><span><img src={url(`styles/${id}-cut-200.webp`)} width={w} height={h} loading="lazy" alt="" /></span>{name(id)}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
