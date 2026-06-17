import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.LOCAL_RELEASE === 'true' ? './' : process.env.GITHUB_PAGES === 'true' ? '/nmtracker/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
});
