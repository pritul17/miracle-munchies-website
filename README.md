# Miracle Munchies website

React + Vite, with Motion for animation. Hosted on Netlify.

    npm install
    npm run dev

- Site text: `src/content/site.js` (text) and `src/content/menu.json` (menu)
- Colours and styles: `src/styles.css`
- Opening: `src/Film.jsx` (the three pages, the cake that travels through them, the box) and `src/player.js` (plays the cake films). In `public/scene`, `join`, `pour`, `decor` and `decor-back` hold the picture on top and the cake outline below. `room-*` are the page backgrounds; the wide ones have the headline built in
- Fonts: Bodoni Moda and Jost, both free (SIL Open Font License)
- Netlify settings: `netlify.toml`

Merging to `main` publishes the site. Pull requests get a free preview link.

## Before launch
- The cake pictures in `public/cakes` and the opening film in `public/scene` are AI made. Replace them with Nakshi's own cakes, or keep the note that says so
- Add her photo and story, and check the cake descriptions in `site.js`
- Remove the `noindex` line in `index.html`
