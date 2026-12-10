# 08 · 📲 PWA: manifest, service worker and cache

> 🎯 **Objectives**: understand what turns a website into a **PWA**, the lifecycle of a **service worker**, set up **vite-plugin-pwa 2** and choose the right **Workbox caching strategy**.

## What is a PWA?

A **Progressive Web App** is a website that behaves like an app: you can **install** it on the home screen, it opens **without an address bar**, and it **works offline**. Three ingredients:

1. **HTTPS** (or `localhost` during development);
2. a **manifest**: a JSON file that describes the app (name, icons, colors);
3. a **service worker**: a script that sits between the app and the network.

**Offline-first** goes further: the app is designed to work **without a network first**. The network becomes a bonus used for syncing.

## The manifest

```json
{
  "name": "My shopping list",
  "short_name": "Shopping",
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

- `display: "standalone"`: no address bar once installed.
- `theme_color`: color of the status bar on mobile.
- A **maskable** icon has a safe zone: Android can crop it into a circle or a drop shape without cutting it off.

## The service worker

A service worker is a JavaScript script that runs **outside the page**, in its own thread. It has no access to the DOM, but it can **intercept every request** from the page (the `fetch` event) and answer it from a **cache**.

```
 Page ──fetch──► Service worker ──► Cache?  ──► Network?
                       │
                       └─ decides, according to the strategy, where the answer comes from
```

Its **lifecycle** is the main source of confusion:

1. **install**: the new service worker downloads and caches the app's files (the *precache*).
2. **waiting**: if an old service worker already controls open tabs, the new one **waits**. Two versions of the app must not run at the same time.
3. **activate**: once the old one is released (all tabs closed, or the user accepts the update), the new one takes over and cleans up old caches.

> 💡 That's why PWAs show "New version available, reload?". Module B-06 shows you how to polish that moment.

Writing a service worker by hand is tricky. We use **Workbox** (Google), and **vite-plugin-pwa**, which integrates Workbox into Vite.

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
      registerType: 'prompt',              // or 'autoUpdate'
      includeAssets: ['favicon.svg'],
      manifest: { name: 'My shopping list', short_name: 'Shopping', theme_color: '#6d4aff', icons: [/* … */] },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],   // files to precache
        runtimeCaching: [/* strategies for the other requests, see below */],
      },
      devOptions: { enabled: true },       // also enables the SW with `npm run dev`
    }),
  ],
})
```

At build time, the plugin:

- generates `manifest.webmanifest` and adds it to the HTML;
- generates `sw.js` with the list of all build files (with their hash) to precache;
- provides a virtual module to **register** the service worker from React.

```tsx
import { useRegisterSW } from 'virtual:pwa-register/react'

function UpdatePrompt() {
  const {
    offlineReady: [offlineReady],
    needRefresh: [updateAvailable],
    updateServiceWorker,
  } = useRegisterSW()

  if (updateAvailable) return <button onClick={() => updateServiceWorker()}>New version: reload</button>
  if (offlineReady) return <p>✅ Ready to work offline</p>
  return null
}
```

> 🧩 For TypeScript, add `"types": ["vite/client", "vite-plugin-pwa/react"]` to `tsconfig.json`.

> 🖼️ To generate every icon from a single SVG: `@vite-pwa/assets-generator` (the plugin's `pwaAssets` option).

### `generateSW` or `injectManifest`?

| Strategy | When to use it |
|---|---|
| `generateSW` (default) | The plugin writes the whole service worker. You configure caching in JSON. Ideal to get started. |
| `injectManifest` | You write **your own** `sw.ts` with Workbox; the plugin injects the file list into it. Needed for custom code: **Background Sync**, push notifications, sync logic… |

The final project uses `injectManifest`, because its service worker syncs data.

## Caching strategies

The *precache* covers the app's files. For **everything else** (API, images, fonts), you choose a strategy per kind of request:

| Strategy | Behavior | Ideal for |
|---|---|---|
| **CacheFirst** | Cache if present, otherwise network (then cache it) | Fonts, images, versioned files |
| **NetworkFirst** | Network first; on failure or timeout, cache | HTML pages, APIs where you want the freshest data |
| **StaleWhileRevalidate** | Answers right away from the cache **and** updates the cache in the background | Avatars, non-critical lists, data that can lag a little |
| **NetworkOnly** | Always the network | Payments, sending data |
| **CacheOnly** | Always the cache | Precached content |

```ts
runtimeCaching: [
  {
    urlPattern: ({ request }) => request.destination === 'image',
    handler: 'CacheFirst',
    options: {
      cacheName: 'images',
      expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },   // 30 days
    },
  },
  {
    urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
    handler: 'NetworkFirst',
    options: { cacheName: 'api', networkTimeoutSeconds: 3 },
  },
]
```

> ⚠️ Always think about **expiration**: without a limit, an image cache grows forever.

👉 Examples: [SimulateurStrategies](exemples/en/SimulateurStrategies.tsx) (play with the strategies, online and offline), [ExplorateurCacheApi](exemples/en/ExplorateurCacheApi.tsx) (use the browser's real Cache API)

## Testing a PWA

- The service worker is only active over **HTTPS** or on **localhost**.
- `npm run build && npm run preview`: the most faithful test.
- Browser tools, **Application** tab: Manifest, Service workers ("Update on reload", "Offline"), Cache Storage, IndexedDB.
- **Lighthouse** checks the installability criteria.

## Key takeaways

- PWA = HTTPS + manifest + service worker. Offline-first = designed to work without a network.
- A new service worker **waits** until the old one is released: plan an update prompt.
- vite-plugin-pwa generates the manifest, the service worker and the precache. `injectManifest` for custom code.
- One caching strategy per kind of request, with an expiration.

---

⬅️ [The ecosystem](../07-ecosysteme/README.en.md) · ➡️ [Offline storage with IndexedDB](../09-stockage-indexeddb/README.en.md)
