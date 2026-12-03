import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En développement, les appels /api, /uploads et /admin partent vers le serveur Express (port 3000).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/uploads': 'http://localhost:3000',
      '/admin': 'http://localhost:3000',
      '/css': 'http://localhost:3000'
    }
  }
});
