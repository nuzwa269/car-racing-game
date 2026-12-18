import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages under /car-racing-game/.
export default defineConfig({
  base: './',
  build: { target: 'es2022', sourcemap: false },
});
