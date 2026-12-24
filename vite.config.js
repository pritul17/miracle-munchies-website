import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { site } from './src/content/site.js';
import printed from './src/content/menu.json' with { type: 'json' };
import { days } from './src/lib/hours.js';

// At launch, set these two on the live host: SITE_URL (her web address, ending in /) and LAUNCH=1 (lets Google list the site)
const SITE = process.env.SITE_URL || 'https://pritul17.github.io/miracle-munchies-website/';
const LIVE = process.env.LAUNCH === '1';
const PAGES = ['', 'menu/', 'design/'];

// The facts Google shows beside a shop. Everything here is from her own listing and menu; no ratings are claimed.
const business = () => ({
  '@context': 'https://schema.org', '@type': 'Bakery', '@id': `${SITE}#shop`, name: site.name, url: SITE,
  image: `${SITE}share.jpg`, logo: `${SITE}apple-touch-icon.png`, telephone: site.phones[0], email: site.email, currenciesAccepted: 'INR',
  address: { '@type': 'PostalAddress', streetAddress: 'Shop No. 30, First floor, Vraj Vihar 3, Prernatirth Derasar Rd, Jodhpur Village', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', postalCode: '380015', addressCountry: 'IN' },
  geo: { '@type': 'GeoCoordinates', latitude: site.geo[0], longitude: site.geo[1] },
  hasMap: site.map, sameAs: [site.instagram], hasMenu: `${SITE}menu/`, founder: { '@type': 'Person', name: 'Nakshi Shah' },
  openingHoursSpecification: site.hours.map((h, i) => h && { '@type': 'OpeningHoursSpecification', dayOfWeek: days[i], opens: h[0], closes: h[1] }).filter(Boolean),
});

// What people and simple readers see if scripts don't load: who, where, and for the menu page the whole menu
const safe = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const plain = (path) => `<main style="max-width:40rem;margin:auto;padding:1.5rem"><h1>Miracle Munchies</h1><p>100% eggless cakes and desserts in Ahmedabad.</p><p>${safe(site.address)}</p><p>${site.phones.map((p) => `<a href="tel:${p.replaceAll(' ', '')}">${p}</a>`).join(', ')}, <a href="https://wa.me/${site.whatsapp}">WhatsApp</a></p>${path.includes('menu') ? printed.map((c) => `<h2>${safe(c.name)}</h2>${c.groups.map((g) => `${g.name ? `<h3>${safe(g.name)}</h3>` : ''}<ul>${g.items.map((i) => `<li>${safe(i)}</li>`).join('')}</ul>`).join('')}`).join('') : ''}</main>`;

const search = {
  name: 'search-setup',
  transformIndexHtml(html, { path }) {
    if (path.includes('admin')) return html; // the admin board is never listed
    const at = SITE + path.replace(/^\/|index\.html$/g, '');
    const pick = (re) => html.match(re)[1];
    const meta = (p, content, key = 'property') => ({ tag: 'meta', attrs: { [key]: p, content: content.replaceAll('&amp;', '&') }, injectTo: 'head' });
    const title = pick(/<title>(.*?)<\/title>/), text = pick(/name="description" content="(.*?)"/);
    return {
      html: LIVE ? html.replace(/\s*<!-- Remove[^>]*-->\s*<meta name="robots"[^>]*>/, '') : html,
      tags: [
        { tag: 'link', attrs: { rel: 'canonical', href: at }, injectTo: 'head' },
        meta('og:type', 'website'), meta('og:site_name', site.name), meta('og:locale', 'en_IN'), meta('og:url', at), meta('og:title', title), meta('og:description', text),
        meta('og:image', `${SITE}share.jpg`), meta('og:image:width', '1200'), meta('og:image:height', '630'), meta('og:image:alt', 'Miracle Munchies, 100% eggless cakes and desserts in Ahmedabad'), meta('twitter:card', 'summary_large_image', 'name'),
        { tag: 'noscript', children: plain(path), injectTo: 'body' },
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(business()), injectTo: 'head' },
      ],
    };
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` });
  },
};

// Four pages: home, /menu/, /design/ and Nakshi's board at /admin/
export default defineConfig({ plugins: [react(), search], build: { rollupOptions: { input: ['index.html', 'menu/index.html', 'design/index.html', 'admin/index.html'] } } });
