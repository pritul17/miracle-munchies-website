# Miracle Munchies website

React + Vite, with Motion for animation. Hosted on Netlify.

    npm install
    npm run dev

- Site text: `src/content/site.js` (text) and `src/content/menu.json` (menu)
- Colours and styles: `src/styles.css`
- Opening film: `public/scene/film-d.mp4` (wide) and `film-m.mp4` (phones). Step times are in `site.js`
- Fonts: Recoleta and Gordita in `src/fonts`, from the NyxTree library. Check the licence covers this domain before launch
- Netlify settings: `netlify.toml`

Merging to `main` publishes the site. Pull requests get a free preview link.

## Before launch
- The cake pictures in `public/cakes` and the opening film in `public/scene` are AI made. Replace them with Nakshi's own cakes, or keep the note that says so
- Add her photo and story, and check the cake descriptions in `site.js`
- Remove the `noindex` line in `index.html`
