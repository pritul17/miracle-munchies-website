import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/frank-ruhl-libre/wght.css';
import '@fontsource-variable/outfit/wght.css';
import '@fontsource/great-vibes/latin-400.css';
import './styles.css';
import Design from './Design.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><Design /></StrictMode>);
