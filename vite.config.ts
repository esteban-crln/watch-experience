import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * base : './' rend tous les chemins relatifs à index.html.
 * Le site fonctionne donc tel quel sur https://<utilisateur>.github.io/<depot>/,
 * quel que soit le nom du dépôt, et sur un domaine personnalisé.
 * Pour forcer un chemin absolu : BASE_PATH=/mon-depot/ npm run build
 */
export default defineConfig({
  base: process.env.BASE_PATH ?? './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
