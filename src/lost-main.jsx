import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/frank-ruhl-libre/wght.css';
import '@fontsource-variable/outfit/wght.css';
import './styles.css';
import { Box, Footer, Header } from './shared.jsx';
import { Button, url } from './ui.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Header />
    <main className="lost" id="main">
      <h1 className="ghost">Page not found</h1>
      <img src={url('cut/cookies-700.webp')} width="900" height="748" alt="" />
      <p>The link may be old or mistyped. The menu is a good place to start.</p>
      <Button href={url('menu/')} light>Open the menu</Button>
    </main>
    <Footer />
    <Box />
  </StrictMode>,
);
