import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

// Picture addresses, so the site also works from a sub-folder
export const url = (path) => `${import.meta.env.BASE_URL}${path}`;

// True while a media query matches
export function useMedia(query) {
  return useSyncExternalStore(
    (f) => { const mq = window.matchMedia(query); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); },
    () => window.matchMedia(query).matches,
  );
}

// Turns true the first time the element is properly on screen
export function useSeen(amount = 0.4) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { threshold: amount });
    o.observe(ref.current);
    return () => o.disconnect();
  }, [amount]);
  return [ref, seen];
}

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

export function Tick() {
  return <svg className="tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" /><path d="M7 12.4l3.4 3.3L17 9" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

// Faint line drawings for the corners of a section
const leaf = 'M0 0C16-20 42-26 66-14C46 8 20 12 0 0ZM4-1C24-8 44-12 60-13M20-5l8-9M20-5l12 7M36-9l7-8M36-9l11 5';
const drawings = {
  sprig: (
    <>
      <path d="M40 300C70 220 90 130 150 20" />
      {[[52, 262, -20], [66, 220, -165], [78, 184, -28], [92, 146, -168], [104, 116, -36], [120, 80, -172], [134, 52, -48]].map(([x, y, r]) => <path key={y} d={leaf} transform={`translate(${x} ${y}) rotate(${r}) scale(${r < -90 ? '1 -1' : '1 1'})`} />)}
    </>
  ),
  slice: (
    <>
      <path d="M20 150L150 84C196 92 232 112 246 140L246 236L30 262Z" />
      <path d="M20 150C90 168 176 160 246 140M24 198C96 214 178 206 246 188M22 174c60 14 150 12 224-10M27 224c70 12 150 8 219-12" />
      <path d="M20 150c-8 14 2 26 8 18s8-4 10 8 12 10 14-2 10-8 14 4 14 8 16-4" />
      <path d="M150 84c-4-22 12-38 30-34s26 22 16 38c-14 4-32 4-46-4ZM162 52c-2-14 6-26 20-30M166 62l3 3M180 60l3 3M172 74l3 3M188 72l3 3" />
      <path d="M8 268C80 284 200 276 268 244" />
    </>
  ),
  berries: (
    <>
      <path d="M150 20C140 70 110 100 70 130M128 78C150 100 164 120 168 150" />
      <path d={leaf} transform="translate(146 40) rotate(20)" />
      <path d={leaf} transform="translate(138 58) rotate(168) scale(1 -1)" />
      {[[56, 168], [172, 190]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-30-14C-36 14-18 42 0 46C18 42 36 14 30-14C16-32-16-32-30-14Z" />
          {[[-16, -10], [0, -14], [16, -10], [-20, 6], [-7, 2], [7, 2], [20, 6], [-12, 20], [0, 17], [12, 20], [0, 32]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r="7.5" />)}
          <path d="M-22-24C-12-34-6-30 0-24C6-30 12-34 22-24M0-24V-38" />
        </g>
      ))}
    </>
  ),
};
export const Art = ({ name, className = '' }) => <svg className={`art ${className}`} viewBox="0 0 280 300" aria-hidden="true">{drawings[name]}</svg>;
