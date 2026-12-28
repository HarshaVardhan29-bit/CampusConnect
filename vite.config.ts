import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: 'public', // Explicitly set public directory
  build: {
    // Ensure public assets are copied
    copyPublicDir: true
  },
  server: {host:'127.0.0.1',proxy:{
    '/api':'http://127.0.0.1:4180',
    '/socket.io':{target:'http://127.0.0.1:4180',ws:true}
  }},
});
