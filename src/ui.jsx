// Picture addresses, so the site also works from a sub-folder
export const url = (path) => `${import.meta.env.BASE_URL}${path}`;

export function CakeImage({ id, sizes, alt = '' }) {
  return (
    <img
      src={url(`cakes/${id}-480.webp`)}
      srcSet={`${url(`cakes/${id}-480.webp`)} 480w, ${url(`cakes/${id}-900.webp`)} 900w`}
      sizes={sizes} width="900" height="900" alt={alt} loading="lazy" draggable="false"
    />
  );
}

export function WhatsAppIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M3.5 20.5l1.3-4.4A8.6 8.6 0 1 1 8 19.3z" />
      <path d="M9 8.6c0 3.4 2.9 6.4 6.3 6.4l1-1.7-2.2-1.2-1 1c-1.1-.5-1.8-1.2-2.3-2.3l1-1L10.7 7.6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export const Chevron = ({ back }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>;

export function Button({ href, children, light }) {
  const out = href.startsWith('http');
  return <a className={`button ${light ? 'light' : ''}`} href={href} {...(out ? { target: '_blank', rel: 'noopener' } : {})}>{children}</a>;
}
