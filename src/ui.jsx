// Picture addresses, so the site also works from a sub-folder
export const url = (path) => `${import.meta.env.BASE_URL}${path}`;

// 'smooth' unless the visitor has asked their device for less movement
export const glide = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');

// Her logo, light enough for the small sizes it is shown at
export const Logo = ({ kind, sizes, ...rest }) => <img src={url(`brand/logo-${kind}.webp`)} srcSet={`${url(`brand/logo-${kind}-240.webp`)} 240w, ${url(`brand/logo-${kind}.webp`)} 480w`} sizes={sizes} width="480" height="487" alt="Miracle Munchies, Addictively Delicious" {...rest} />;
// A cut-out cake, in the size the screen needs
export const cakeSet = (id, w, h) => `${url(`styles/${id}-cut-640.webp`)} ${Math.round((640 * w) / Math.max(w, h))}w, ${url(`styles/${id}-cut.webp`)} ${w}w`;

// Fetch cake pictures quietly ahead of time, so changing the cake never waits for the internet
const warmed = new Map();
export function warm(id, [w, h], sizes) {
  if (warmed.has(id)) return warmed.get(id);
  const i = new Image();
  i.sizes = sizes; i.srcset = cakeSet(id, w, h); i.src = url(`styles/${id}-cut.webp`);
  const ready = i.decode().catch(() => {});
  warmed.set(id, ready);
  return ready;
}
export async function warmAll(list, sizes) {
  if (navigator.connection?.saveData) return;
  for (const [id, size] of list) await warm(id, size, sizes); // one after another, so nothing else is held up
}

// The four-point star from her logo
export const Star = () => <svg className="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1 7.6 4.4 11 12 12-7.600 1-11 4.400-12 12-1-7.600-4.400-11-12-12C7.600 11 11 7.600 12 0z" fill="currentColor" /></svg>;

export function WhatsAppIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M3.5 20.5l1.3-4.4A8.6 8.6 0 1 1 8 19.3z" />
      <path d="M9 8.6c0 3.4 2.9 6.4 6.3 6.4l1-1.7-2.2-1.2-1 1c-1.1-.5-1.8-1.2-2.3-2.3l1-1L10.7 7.6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Button({ href, children, light, onClick }) {
  const out = href.startsWith('http');
  return <a className={`button ${light ? 'light' : ''}`} href={href} onClick={onClick} {...(out ? { target: '_blank', rel: 'noopener' } : {})}>{children}</a>;
}

export const Arrow = () => <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const BoxIcon = () => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M3.500 9h17v11h-17zM2.500 5.500h19V9h-19zM12 5.500V20M12 5.500C10.500 2 6.500 2.200 7 4.200c.2.900 2 1.300 5 1.300zM12 5.500c1.500-3.500 5.500-3.300 5-1.300-.2.900-2 1.300-5 1.300z" /></svg>;

// Pick one of a few. Real buttons drawn from our own state, so what looks chosen is always what is chosen.
export function Choice({ label, list, value, set, kind = 'tabs', coats }) {
  return (
    <div className={kind} role="group" aria-label={label}>
      {list.map(([id, name, colour]) => (
        <button key={id} type="button" aria-pressed={value === id} aria-label={name} title={kind === 'tabs' ? undefined : name} onClick={() => set(id)}>
          {kind === 'dots' && <i className={colour ? '' : 'none'} style={colour ? { background: colour } : undefined} />}
          {kind === 'picks' && <span style={{ background: `linear-gradient(${coats[id][0]}, ${coats[id][1]})` }}><img src={url(`styles/${id}-cut-200.webp`)} width="200" height="200" alt="" /></span>}
          {(kind === 'tabs' || kind === 'sizes') && name}
        </button>
      ))}
    </div>
  );
}

// "Add" turns into − 1 +
export function Stepper({ name, n, set, small }) {
  if (!n) return <button type="button" className={`add ${small ? 'small' : ''}`} onClick={(e) => set(1, e)} aria-label={`Add ${name}`}>{small ? <i>+</i> : <>Add<i>+</i></>}</button>;
  return (
    <span className="step" role="group" aria-label={name}>
      <button type="button" onClick={() => set(n - 1)} aria-label={`One less ${name}`}>−</button>
      <b aria-live="polite">{n}</b>
      <button type="button" onClick={(e) => set(n + 1, e)} aria-label={`One more ${name}`}>+</button>
    </span>
  );
}

// Nakshi's own printed menu, exactly as she made it
export const Catalogue = ({ className }) => (
  <a className={className} href={url('miracle-munchies-menu.pdf')} download="Miracle Munchies menu.pdf">
    <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg><span>Download<span> the menu</span></span>
  </a>
);

const SIGNS = {
  pin: <path d="M12 21s-6.500-6.200-6.500-11.200a6.500 6.500 0 0 1 13 0C18.500 14.800 12 21 12 21zM12 7.500a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z" />,
  phone: <path d="M6.500 4h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3c0 1-.8 1.700-1.800 1.600C10.800 18.500 5.500 13.200 4.900 5.800 4.800 4.800 5.500 4 6.500 4z" />,
  mail: <path d="M3.500 6h17v12.500h-17zM4 6.500l8 6.500 8-6.500" />,
  insta: <path d="M8 3.500h8A4.500 4.500 0 0 1 20.500 8v8a4.500 4.500 0 0 1-4.500 4.500H8A4.500 4.500 0 0 1 3.500 16V8A4.500 4.500 0 0 1 8 3.500zM12 8.300a3.700 3.700 0 1 1 0 7.400 3.700 3.700 0 0 1 0-7.400zM16.800 7.200h.01" />,
};
export const Sign = ({ n }) => <svg className="sign" viewBox="0 0 24 24" aria-hidden="true">{SIGNS[n]}</svg>;
