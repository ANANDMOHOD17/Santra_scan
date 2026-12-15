import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/Santra_scan/',
  server: {
    port: 5173
  }
});
