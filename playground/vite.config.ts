import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Chemin de publication : '/' en local, '/tuto-react19-pwa/' sur GitHub Pages (voir .github/workflows/pages.yml).
  base: process.env.BASE ?? '/',
  plugins: [
    react(),
    // Le React Compiler n'est activé que pour les fichiers qui contiennent la
    // directive "use memo" (mode "annotation"). Cela permet au module A-06 de
    // comparer un composant compilé et un composant qui ne l'est pas.
    babel({ presets: [reactCompilerPreset({ compilationMode: 'annotation' })] }),
    tailwindcss(),
  ],
  // Le playground embarque toutes les leçons : on accepte un gros fichier JS.
  build: { chunkSizeWarningLimit: 2000 },
})
