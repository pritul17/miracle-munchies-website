import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Three pages: home, /menu/ and /design/
export default defineConfig({ plugins: [react()], build: { rollupOptions: { input: ['index.html', 'menu/index.html', 'design/index.html'] } } });
