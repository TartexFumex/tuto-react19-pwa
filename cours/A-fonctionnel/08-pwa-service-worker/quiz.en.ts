import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What are the three ingredients of a PWA?',
    choix: [
      'React, Vite and Workbox',
      'HTTPS, a manifest and a service worker',
      'An APK file, an icon and a database',
    ],
    bonne: 1,
    explication: 'Frameworks are optional. The browser needs a secure origin, a manifest and a service worker.',
  },
  {
    question: 'Why does a new service worker stay in the "waiting" state?',
    choix: [
      'It is waiting for a network connection',
      'An old service worker still controls tabs: two versions must not run at the same time',
      'It is a Chrome bug',
    ],
    bonne: 1,
    explication: 'It activates once the tabs are closed, or when the user accepts the update (skipWaiting).',
  },
  {
    question: 'Which strategy should you choose for versioned fonts?',
    choix: ['NetworkOnly', 'CacheFirst', 'NetworkFirst'],
    bonne: 1,
    explication: 'They never change for a given URL: no need to hit the network.',
  },
  {
    question: 'With StaleWhileRevalidate, cache at v1 and server at v2, what does the user see on the first request?',
    choix: ['v2', 'v1, and the cache moves to v2 for next time', 'An error'],
    bonne: 1,
    explication: 'Immediate answer from the cache, then an update in the background.',
  },
  {
    question: 'When should you switch from generateSW to injectManifest?',
    choix: [
      'Never, generateSW is always enough',
      'When you need custom code in the service worker (Background Sync, push, syncing…)',
      'When the app has more than 10 pages',
    ],
    bonne: 1,
    explication: 'With injectManifest, you write your sw.ts and the plugin injects the list of files to precache.',
  },
  {
    question: 'What is a "maskable" icon for?',
    choix: [
      'To hide the icon on iOS',
      'To provide an icon with a safe zone, which the system can crop into a circle or a drop shape',
      'To display an animated icon',
    ],
    bonne: 1,
    explication: 'The important content must stay in the central area (about 80%).',
  },
  {
    question: 'Why set an expiration (maxEntries, maxAgeSeconds) on an image cache?',
    choix: ['To speed up the site', 'So that the cache doesn’t grow forever', 'It is required for installation'],
    bonne: 1,
    explication: 'Device storage is limited; the browser may even wipe everything when space runs low.',
  },
]

export default quiz
