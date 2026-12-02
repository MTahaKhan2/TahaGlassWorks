import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Only VITE_* variables are ever exposed to the browser. Keep every secret OUT of VITE_* names.
export default defineConfig({
  plugins: [react()],
  build: { sourcemap: false },
  server: { proxy: { '/api': 'http://localhost:5000' } },
});
