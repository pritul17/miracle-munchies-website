# Miracle Munchies website

React + Vite, with Motion for animation. Hosted on Netlify.

    npm install
    npm run dev

- Site text: `src/content/site.js` (text) and `src/content/menu.json` (menu)
- Colours and styles: `src/styles.css`
- Opening films: `public/scene/` (`join`, `pour`, `decor`, `pack`, and `-back` versions for scrolling up; each starts on the exact picture the one before ends on), `-d` for wide screens and `-m` for phones. The wide films have the headline built into the picture
- Fonts: Bodoni Moda and Jost, both free (SIL Open Font License)
- Netlify settings: `netlify.toml`

Merging to `main` publishes the site. Pull requests get a free preview link.

## Before launch
- The cake pictures in `public/cakes` and the opening film in `public/scene` are AI made. Replace them with Nakshi's own cakes, or keep the note that says so
- Add her photo and story, and check the cake descriptions in `site.js`
- Remove the `noindex` line in `index.html`
