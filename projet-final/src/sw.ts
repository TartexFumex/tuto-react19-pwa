/// <reference lib="webworker" />
import { CacheableResponsePlugin } from 'workbox-cacheable-response'
import { clientsClaim } from 'workbox-core'
import { ExpirationPlugin } from 'workbox-expiration'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { synchroniser, TAG_SYNC } from './sync/moteur.ts'

declare const self: ServiceWorkerGlobalScope

// --- 1. Precache : tous les fichiers du build (liste injectée par vite-plugin-pwa) ---
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// --- 2. Navigation : toute URL de l'application renvoie index.html (routeur côté client) ---
// En développement, le manifest ne contient pas index.html : on ne l'enregistre qu'en production.
if (import.meta.env.PROD) {
  registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), { denylist: [/^\/api\//] }))
}

// --- 3. Cache d'exécution (module A-08) ---
// Images : CacheFirst avec expiration
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 }),
    ],
  }),
)
// Polices : StaleWhileRevalidate
registerRoute(({ request }) => request.destination === 'font', new StaleWhileRevalidate({ cacheName: 'polices' }))
// L'API /api/sync n'est PAS mise en cache : les données vivent dans IndexedDB.

// --- 4. Background Sync (Chromium) : synchroniser même application fermée ---
interface SyncEvent extends ExtendableEvent {
  readonly tag: string
}
self.addEventListener('sync', (event) => {
  const e = event as SyncEvent
  if (e.tag === TAG_SYNC) e.waitUntil(synchroniser())
})

// --- 5. Mise à jour : l'invite "Mettre à jour" envoie SKIP_WAITING ---
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})
clientsClaim()
