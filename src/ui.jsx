// Picture addresses, so the site also works from a sub-folder
export const url = (path) => `${import.meta.env.BASE_URL}${path}`;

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
export function Choice({ label, list, value, set, kind = 'tabs' }) {
  return (
    <div className={kind} role="group" aria-label={label}>
      {list.map(([id, name, colour]) => (
        <button key={id} type="button" aria-pressed={value === id} aria-label={name} title={kind === 'tabs' ? undefined : name} onClick={() => set(id)}>
          {kind === 'dots' && <i className={colour ? '' : 'none'} style={colour ? { background: colour } : undefined} />}
          {kind === 'picks' && <img src={url(`styles/${id}-240.webp`)} width="240" height="240" alt="" />}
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
