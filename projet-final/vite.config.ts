import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { gererApi } from './server/api.ts'

// Un petit plugin qui sert l'API de synchronisation directement depuis Vite,
// en dev comme en preview : un seul `npm run dev` suffit.
function apiDeSynchro(): Plugin {
  const middleware = (req: Parameters<typeof gererApi>[0], res: Parameters<typeof gererApi>[1], suivant: () => void) => {
    gererApi(req, res).then((traite) => traite || suivant())
  }
  return {
    name: 'api-de-synchro',
    configureServer: (serveur) => void serveur.middlewares.use(middleware),
    configurePreviewServer: (serveur) => void serveur.middlewares.use(middleware),
  }
}

// Sur GitHub Pages : BASE=/tuto-react19-pwa/courses/ et VITE_SANS_SERVEUR=1 (hébergement statique).
const base = process.env.BASE ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    // React Compiler sur toute l'application (module A-06).
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    apiDeSynchro(),
    VitePWA({
      // On écrit notre propre service worker (src/sw.ts) pour gérer la Background Sync.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      // On affiche nous-mêmes l'invite de mise à jour (composant InviteMiseAJour).
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Courses – liste offline-first',
        short_name: 'Courses',
        description: 'Une liste de courses qui marche partout, même sans réseau.',
        lang: 'fr',
        start_url: base,
        scope: base,
        display: 'standalone',
        theme_color: '#6d4aff',
        background_color: '#f8f7ff',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [{ name: 'Réglages', url: `${base}reglages`, icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] }],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
      devOptions: {
        // Active le service worker avec `npm run dev` pour pouvoir tester le hors-ligne.
        enabled: true,
        type: 'module',
      },
    }),
  ],
  // React + routeur + Motion + Dexie dans un seul fichier : tout est précaché
  // de toute façon, on relève donc le seuil d'avertissement.
  build: { chunkSizeWarningLimit: 800 },
})
