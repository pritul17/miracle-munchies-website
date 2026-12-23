import { useEffect, useState } from 'react';
import { note, site, wa } from './content/site.js';
import { WhatsAppIcon, url } from './ui.jsx';

export const hello = wa("Hi Miracle Munchies! I'd like to order ");

// The page is drawn after it loads, so a link to a section has to be followed by hand
export function useGoToHash() {
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); }, []);
}

export function Header({ home }) {
  const at = (hash) => (home ? hash : url(hash));
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 300);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <header className={`bar ${solid ? 'solid' : ''}`}>
      <a className="brand" href={home ? '#top' : url('')} aria-label="Miracle Munchies home"><img src={url('brand/logo-rose.webp')} width="480" height="487" alt="Miracle Munchies, Addictively Delicious" /></a>
      <nav aria-label="Main">
        <a href={url('menu/')} aria-current={home ? undefined : 'page'}>Menu</a><a href={at('#custom')}>Custom cakes</a><a href={at('#gifting')}>Gifting</a><a href={at('#nakshi')}>About</a>
      </nav>
      <a className="pill" href={hello} target="_blank" rel="noopener">Order now</a>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="inner">
        <img src={url('brand/logo-white.webp')} width="480" height="487" loading="lazy" alt="Miracle Munchies, Addictively Delicious" />
        <address>
          <a href={`tel:+${site.whatsapp}`}>{site.phone}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
          <span>{site.area}</span>
        </address>
        <div className="fine">
          <p>{note}</p>
          <a href="https://nyxtree.com/work/miracle-munchies" target="_blank" rel="noopener">Website by NyxTree</a>
        </div>
      </div>
    </footer>
  );
}

export const Chat = () => <a className="chat" href={hello} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><WhatsAppIcon /></a>;
