import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/frank-ruhl-libre/wght.css';
import '@fontsource-variable/outfit/wght.css';
import './styles.css';
import './admin.css';
import Admin from './Admin.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><Admin /></StrictMode>);
