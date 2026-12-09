# 08 · 📲 PWA : manifest, service worker et cache

> 🎯 **Objectifs** : comprendre ce qui fait d'un site une **PWA**, le cycle de vie d'un **service worker**, configurer **vite-plugin-pwa 2** et choisir la bonne **stratégie de cache Workbox**.

## Qu'est-ce qu'une PWA ?

Une **Progressive Web App** est un site web qui se comporte comme une application : on peut l'**installer** sur l'écran d'accueil, elle s'ouvre **sans barre d'adresse**, et elle **fonctionne hors ligne**. Trois ingrédients :

1. **HTTPS** (ou `localhost` pendant le développement) ;
2. un **manifest** : un fichier JSON qui décrit l'application (nom, icônes, couleurs) ;
3. un **service worker** : un script qui s'intercale entre l'application et le réseau.

**Offline-first** va plus loin : l'application est conçue pour fonctionner **d'abord sans réseau**. Le réseau devient un bonus qui sert à synchroniser.

## Le manifest

```json
{
  "name": "Ma liste de courses",
  "short_name": "Courses",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#6d4aff",
  "background_color": "#ffffff",
  "icons": [
    { "src": "pwa-192x192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "pwa-512x512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "maskable-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

- `display: "standalone"` : pas de barre d'adresse une fois installée.
- `theme_color` : couleur de la barre d'état sur mobile.
- Une icône **maskable** a une marge de sécurité : Android peut la découper en cercle ou en goutte sans la rogner.

## Le service worker

Un service worker est un script JavaScript qui tourne **en dehors de la page**, dans son propre thread. Il n'a pas accès au DOM, mais il peut **intercepter chaque requête** de la page (évènement `fetch`) et y répondre depuis un **cache**.

```
 Page ──fetch──► Service worker ──► Cache ?  ──► Réseau ?
                       │
                       └─ décide, selon la stratégie, d'où vient la réponse
```

Son **cycle de vie** est la principale source de confusion :

1. **install** : le nouveau service worker télécharge et met en cache les fichiers de l'application (le *precache*).
2. **waiting** : s'il existe déjà un ancien service worker qui contrôle des onglets ouverts, le nouveau **attend**. Deux versions de l'application ne doivent pas tourner en même temps.
3. **activate** : quand l'ancien est libéré (tous les onglets fermés, ou l'utilisateur accepte la mise à jour), le nouveau prend la main et nettoie les vieux caches.

> 💡 C'est pour cela que les PWA affichent « Nouvelle version disponible, recharger ? ». Le module B-06 te montre comment soigner ce moment.

Écrire un service worker à la main est délicat. On utilise **Workbox** (Google), et **vite-plugin-pwa** qui intègre Workbox à Vite.

## vite-plugin-pwa

```bash
npm install -D vite-plugin-pwa
```

```ts
// vite.config.ts
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',              // ou 'autoUpdate'
      includeAssets: ['favicon.svg'],
      manifest: { name: 'Ma liste de courses', short_name: 'Courses', theme_color: '#6d4aff', icons: [/* … */] },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],   // fichiers à précacher
        runtimeCaching: [/* stratégies pour les autres requêtes, voir plus bas */],
      },
      devOptions: { enabled: true },       // active le SW aussi avec `npm run dev`
    }),
  ],
})
```

Le plugin, au build :

- génère `manifest.webmanifest` et l'ajoute au HTML ;
- génère `sw.js` avec la liste de tous les fichiers du build (avec leur empreinte) à précacher ;
- fournit un module virtuel pour **enregistrer** le service worker depuis React.

```tsx
import { useRegisterSW } from 'virtual:pwa-register/react'

function InviteMiseAJour() {
  const {
    offlineReady: [pretHorsLigne],
    needRefresh: [majDispo],
    updateServiceWorker,
  } = useRegisterSW()

  if (majDispo) return <button onClick={() => updateServiceWorker()}>Nouvelle version : recharger</button>
  if (pretHorsLigne) return <p>✅ Prête à fonctionner hors ligne</p>
  return null
}
```

> 🧩 Pour TypeScript, ajoute `"types": ["vite/client", "vite-plugin-pwa/react"]` dans `tsconfig.json`.

> 🖼️ Pour générer toutes les icônes à partir d'un seul SVG : `@vite-pwa/assets-generator` (option `pwaAssets` du plugin).

### `generateSW` ou `injectManifest` ?

| Stratégie | Quand l'utiliser |
|---|---|
| `generateSW` (par défaut) | Le plugin écrit tout le service worker. Tu configures le cache en JSON. Idéal pour commencer. |
| `injectManifest` | Tu écris **ton propre** `sw.ts` avec Workbox ; le plugin y injecte la liste des fichiers. Nécessaire pour du code personnalisé : **Background Sync**, notifications push, logique de synchronisation… |

Le projet final utilise `injectManifest`, car son service worker synchronise les données.

## Les stratégies de cache

Le *precache* couvre les fichiers de l'application. Pour **le reste** (API, images, polices), on choisit une stratégie par type de requête :

| Stratégie | Comportement | Idéal pour |
|---|---|---|
| **CacheFirst** | Cache s'il y en a, sinon réseau (puis mise en cache) | Polices, images, fichiers versionnés |
| **NetworkFirst** | Réseau d'abord ; en cas d'échec ou de délai, cache | Pages HTML, API dont on veut la donnée la plus fraîche |
| **StaleWhileRevalidate** | Répond tout de suite avec le cache **et** met à jour le cache en arrière-plan | Avatars, listes peu critiques, données qui peuvent avoir un peu de retard |
| **NetworkOnly** | Toujours le réseau | Paiement, envoi de données |
| **CacheOnly** | Toujours le cache | Contenu précaché |

```ts
runtimeCaching: [
  {
    urlPattern: ({ request }) => request.destination === 'image',
    handler: 'CacheFirst',
    options: {
      cacheName: 'images',
      expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },   // 30 jours
    },
  },
  {
    urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
    handler: 'NetworkFirst',
    options: { cacheName: 'api', networkTimeoutSeconds: 3 },
  },
]
```

> ⚠️ Pense toujours à l'**expiration** : sans limite, un cache d'images grossit indéfiniment.

👉 Exemples : [SimulateurStrategies](exemples/SimulateurStrategies.tsx) (joue avec les stratégies, en ligne et hors ligne), [ExplorateurCacheApi](exemples/ExplorateurCacheApi.tsx) (manipule la vraie Cache API du navigateur)

## Tester une PWA

- Le service worker n'est actif qu'en **HTTPS** ou sur **localhost**.
- `npm run build && npm run preview` : le test le plus fidèle.
- Outils du navigateur, onglet **Application** : Manifest, Service workers (« Update on reload », « Offline »), Cache Storage, IndexedDB.
- **Lighthouse** vérifie les critères d'installation.

## À retenir

- PWA = HTTPS + manifest + service worker. Offline-first = conçue pour marcher sans réseau.
- Un nouveau service worker **attend** que l'ancien soit libéré : prévois une invite de mise à jour.
- vite-plugin-pwa génère manifest, service worker et precache. `injectManifest` pour du code personnalisé.
- Une stratégie de cache par type de requête, avec une expiration.

---

⬅️ [L'écosystème](../07-ecosysteme/README.md) · ➡️ [Stockage hors ligne avec IndexedDB](../09-stockage-indexeddb/README.md)
