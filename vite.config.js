import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy /api calls to the backend during development so the browser
    // never has to deal with CORS on REST requests.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
