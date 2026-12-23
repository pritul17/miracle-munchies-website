export function CakeImage({ id, sizes, alt = '', ...rest }) {
  return (
    <img
      src={`/cakes/${id}-480.webp`}
      srcSet={`/cakes/${id}-160.webp 160w, /cakes/${id}-480.webp 480w, /cakes/${id}-900.webp 900w`}
      sizes={sizes}
      width="900"
      height="900"
      alt={alt}
      draggable="false"
      {...rest}
    />
  );
}

// Icing edge between two sections. `color` is the section it belongs to.
export function Wave({ color, flip }) {
  return (
    <svg className={flip ? 'wave wave-flip' : 'wave'} viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
      <path fill={color} d="M0 90V46c90-34 170-34 260-4s170 34 270 2 180-40 280-8 170 36 270 6 200-34 360 2v46z" />
    </svg>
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
