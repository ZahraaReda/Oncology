import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// "/api" is forwarded to Flask, so the browser sees one origin (no CORS setup needed).
const server = { port: 5173, proxy: { '/api': 'http://127.0.0.1:5000' } };

export default defineConfig({ plugins: [react()], server, preview: server });
