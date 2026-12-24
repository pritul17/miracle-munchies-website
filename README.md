# Miracle Munchies website

The website of Miracle Munchies, an eggless bakery studio in Ahmedabad. React and Vite, no server: orders are written for the visitor and sent on WhatsApp.

## Run it

Needs Node 22.

    npm install
    npm run dev
    npm run build

## Where things are

- Words: `src/content/site.js`
- Menu, exactly as printed: `src/content/menu.json`. The PDF people download is `public/miracle-munchies-menu.pdf`
- Festival looks: `src/content/festivals.js`
- Pages: `src/App.jsx` (home), `src/Menu.jsx`, `src/Design.jsx`, `src/Admin.jsx`, `src/lost-main.jsx` (wrong addresses)
- Styles: `src/styles.css`, and `src/admin.css` for the board
- Search setup, sitemap, robots and `llms.txt`: made by `vite.config.js`
- Hosting headers: `netlify.toml`

## The admin board

`/admin/` is a preview. What is changed there stays on that device (`src/lib/store.js`, `src/lib/orders.js`). Those two files are the only ones to change when the database is connected.

## Preview and live

- The preview is the `gh-pages` branch on GitHub Pages, hidden from Google
- Merging to `main` publishes on Netlify

Settings for the live build:

| Name | Value |
| --- | --- |
| `SITE_URL` | the web address, ending in `/` |
| `LAUNCH` | `1` lets Google list the site |

## Before launch

- Swap the food pictures for Nakshi's own, then remove the note in the footer (`note` in `site.js`)
- Confirm with Nakshi that everything is eggless
- Set `SITE_URL` and `LAUNCH`
