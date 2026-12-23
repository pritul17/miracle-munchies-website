import { useEffect, useRef } from 'react';
import { m } from 'motion/react';

// Picture addresses, so the site also works from a sub-folder
export const url = (path) => `${import.meta.env.BASE_URL}${path}`;

export function CakeImage({ id, sizes, alt = '', ...rest }) {
  return (
    <img
      src={`${url(`cakes/${id}-480.webp`)}`}
      srcSet={`${url(`cakes/${id}-160.webp`)} 160w, ${url(`cakes/${id}-480.webp`)} 480w, ${url(`cakes/${id}-900.webp`)} 900w`}
      sizes={sizes}
      width="900"
      height="900"
      alt={alt}
      draggable="false"
      {...rest}
    />
  );
}

export function WhatsAppIcon() {
  return (
    <svg className="wa-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M3.5 20.5l1.3-4.4A8.6 8.6 0 1 1 8 19.3z" />
      <path d="M9 8.6c0 3.4 2.9 6.4 6.3 6.4l1-1.7-2.2-1.2-1 1c-1.1-.5-1.8-1.2-2.3-2.3l1-1L10.7 7.6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Hand-drawn line that draws itself under a word
export function Underline() {
  return (
    <svg className="underline" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <m.path d="M3 12C48 5 96 4 148 8s100 4 149-3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.9, ease: 'easeInOut' }} />
    </svg>
  );
}

// Section headings rise into place the first time they are seen
export function Title({ children, className }) {
  return (
    <m.h2 className={className} initial="low" whileInView="up" viewport={{ once: true, amount: 0.4 }}>
      <span className="line">
        <m.span variants={{ low: { y: '112%' }, up: { y: 0 } }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}>{children}</m.span>
      </span>
    </m.h2>
  );
}

// Soft warm light that follows the mouse. Not used on touch screens.
export function Glow() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    let x = -600; let y = -600; let tx = x; let ty = y; let id = 0;
    const step = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      ref.current.style.transform = `translate(${x}px, ${y}px)`;
      id = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const move = (e) => { if (x < -500) { x = e.clientX; y = e.clientY; } tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(step); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(id); };
  }, []);
  return <div className="glow" ref={ref} aria-hidden="true" />;
}

export function Marquee({ items }) {
  const row = (hidden) => <ul aria-hidden={hidden}>{items.map((t) => <li key={t}>{t}<span aria-hidden="true">✦</span></li>)}</ul>;
  return <div className="marquee grain"><div>{row(false)}{row(true)}</div></div>;
}
