# Miracle Munchies website

React + Vite. Hosted on Netlify.

    npm install
    npm run dev

- Site text: `src/content/site.js` (text) and `src/content/menu.json` (menu)
- Colours and styles: `src/styles.css`
- Page: `src/App.jsx`. The hero is one picture per screen shape in `public/hero`, with the text live on top and `bit-*` pictures floating
- Fonts: Frank Ruhl Libre and Outfit, both free (SIL Open Font License)
- Netlify settings: `netlify.toml`

Merging to `main` publishes the site. Pull requests get a free preview link.

## Before launch
- The cake pictures in `public/cakes` and the hero pictures in `public/hero` are AI made. Replace them with Nakshi's own cakes, or keep the note that says so
- Add her photo and story, and check the cake descriptions in `site.js`
- Remove the `noindex` line in `index.html`
