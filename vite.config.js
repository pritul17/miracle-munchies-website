import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { site } from './src/content/site.js';
import { designer } from './src/content/site.js';
import printed from './src/content/menu.json' with { type: 'json' };
import { days, week } from './src/lib/hours.js';

// At launch, set these two on the live host: SITE_URL (her web address, ending in /) and LAUNCH=1 (lets Google list the site)
const SITE = process.env.SITE_URL || 'https://pritul17.github.io/miracle-munchies-website/';
const LIVE = process.env.LAUNCH === '1';
const PAGES = [['', 'Home'], ['menu/', 'Menu'], ['design/', 'Design a cake']];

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

// Her menu in the form search engines and assistants read. No prices, because there are none on the printed menu.
const card = () => ({ '@context': 'https://schema.org', '@type': 'Menu', name: 'Miracle Munchies menu', url: `${SITE}menu/`, inLanguage: 'en-IN', hasMenuSection: printed.map((c) => ({ '@type': 'MenuSection', name: c.name, hasMenuItem: c.groups.flatMap((g) => g.items.map((i) => ({ '@type': 'MenuItem', name: i, ...(g.name ? { description: g.name } : {}) }))) })) });
const trail = (at, name) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', SITE], [name, at]].map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) });

let base = '/';
const search = {
  name: 'search-setup',
  configResolved(c) { base = c.base; },
  transformIndexHtml: { order: 'post', handler(html, { path, bundle }) {
    if (path.includes('admin') || path.includes('404')) return html; // never listed
    // fetched early: the two fonts, and the first picture people see
    const early = (href, as, more = {}) => ({ tag: 'link', attrs: { rel: 'preload', as, href: base + href, ...more }, injectTo: 'head' });
    const fonts = Object.keys(bundle || {}).filter((f) => /(frank-ruhl-libre|outfit)-latin-wght.*woff2$/.test(f)).map((f) => early(f, 'font', { type: 'font/woff2', crossorigin: '' }));
    const first = path.includes('design') ? [] : path.includes('menu') ? [early('cut/cakes-480.webp', 'image', { imagesrcset: `${base}cut/cakes-480.webp 520w, ${base}cut/cakes-700.webp 700w, ${base}cut/cakes.webp 900w`, imagesizes: '(max-width: 819px) 230px, 340px', fetchpriority: 'high' })] : [
      early('hero/start-phone-2.webp', 'image', { media: '(max-width: 819px)', fetchpriority: 'high' }), early('hero/start-desk-2.webp', 'image', { media: '(min-width: 820px)', fetchpriority: 'high' })];
    const at = SITE + path.replace(/^\/|index\.html$/g, '');
    const pick = (re) => html.match(re)[1];
    const meta = (p, content, key = 'property') => ({ tag: 'meta', attrs: { [key]: p, content: content.replaceAll('&amp;', '&') }, injectTo: 'head' });
    const [, name] = PAGES.find(([p]) => SITE + p === at);
    const facts = [business(), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}#site`, name: site.name, url: SITE, inLanguage: 'en-IN', publisher: { '@id': `${SITE}#shop` } }, ...(at === SITE ? [] : [trail(at, name)]), ...(name === 'Menu' ? [card()] : [])];
    const title = pick(/<title>(.*?)<\/title>/), text = pick(/name="description" content="(.*?)"/);
    return {
      html: LIVE ? html.replace(/\s*<!-- Remove[^>]*-->\s*<meta name="robots"[^>]*>/, '') : html,
      tags: [
        ...first, ...fonts,
        { tag: 'link', attrs: { rel: 'canonical', href: at }, injectTo: 'head' },
        meta('og:type', 'website'), meta('og:site_name', site.name), meta('og:locale', 'en_IN'), meta('og:url', at), meta('og:title', title), meta('og:description', text),
        meta('og:image', `${SITE}share.jpg`), meta('og:image:width', '1200'), meta('og:image:height', '630'), meta('og:image:alt', 'Miracle Munchies, 100% eggless cakes and desserts in Ahmedabad'), meta('twitter:card', 'summary_large_image', 'name'),
        { tag: 'noscript', children: plain(path), injectTo: 'body' },
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(facts), injectTo: 'head' },
      ],
    };
  } },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(([p]) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'llms.txt', source: `# ${site.name}\n\n> A 100% eggless bakery studio in Jodhpur Village, Ahmedabad, run by Chef Nakshi Shah. Orders are sent from the website to WhatsApp, and price and date are confirmed there.\n\n- Address: ${site.address}\n- Phone and WhatsApp: ${site.phones.join(', ')}\n- Email: ${site.email}\n- Hours: ${week(site.hours).map(([d, h]) => `${d}, ${h}`).join('. ')}\n\n## Pages\n\n- [Menu](${SITE}menu/): everything she makes, ${printed.map((c) => c.name.toLowerCase()).join(', ')}\n- [Design a cake](${SITE}design/): pick from ${designer.styles.length} styles or send your own photo\n- [Home](${SITE}): the studio, gifting and how ordering works\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` });
  },
};

// Home, /menu/, /design/, Nakshi's board at /admin/, and the page for wrong addresses
export default defineConfig({ plugins: [react(), search], build: { rollupOptions: { input: ['index.html', 'menu/index.html', 'design/index.html', 'admin/index.html', '404.html'] } } });
