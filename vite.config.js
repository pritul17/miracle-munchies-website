import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Two pages: home and /menu/
export default defineConfig({ plugins: [react()], build: { rollupOptions: { input: ['index.html', 'menu/index.html'] } } });
