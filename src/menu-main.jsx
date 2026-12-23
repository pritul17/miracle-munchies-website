import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/frank-ruhl-libre/wght.css';
import '@fontsource-variable/outfit/wght.css';
import './styles.css';
import Menu from './Menu.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><Menu /></StrictMode>);
