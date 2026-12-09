import { db } from '../db.ts'
import { synchroniser, TAG_SYNC } from './moteur.ts'

// Quand synchroniser ? (module A-10)
//  - juste après une modification
//  - au retour du réseau
//  - au retour sur l'application
//  - toutes les 30 secondes, pour récupérer les changements des autres appareils
//  - et, sur Chromium, même application fermée grâce à la Background Sync.

let minuterie: ReturnType<typeof setTimeout> | undefined

async function essayer() {
  if (!navigator.onLine) return
  try {
    await synchroniser()
  } catch {
    // L'erreur est enregistrée dans la base (meta "etat-synchro") et affichée par l'interface.
  }
}

/** Demande au navigateur de réveiller le service worker quand le réseau sera là. */
async function enregistrerBackgroundSync() {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.getRegistration()
  // La propriété "sync" n'existe que sur Chromium : amélioration progressive.
  const sync = (registration as (ServiceWorkerRegistration & { sync?: { register(tag: string): Promise<void> } }) | undefined)?.sync
  await sync?.register(TAG_SYNC).catch(() => {})
}

/** À appeler après chaque écriture locale. Regroupe les modifications rapprochées. */
export function demanderSynchro() {
  void enregistrerBackgroundSync()
  clearTimeout(minuterie)
  minuterie = setTimeout(essayer, 500)
}

/** Démarre les déclencheurs automatiques. Renvoie une fonction d'arrêt. */
export function demarrerSynchroAuto() {
  // Si l'application a été fermée en pleine synchro, l'état "en-cours" est resté
  // en base : on le remet à zéro (la synchro suivante le corrigera de toute façon).
  void db.meta.get('etat-synchro').then(async (e) => {
    if (e?.valeur === 'en-cours') await db.meta.put({ cle: 'etat-synchro', valeur: 'ok' })
  })
  const surVisibilite = () => document.visibilityState === 'visible' && essayer()
  window.addEventListener('online', essayer)
  document.addEventListener('visibilitychange', surVisibilite)
  const intervalle = setInterval(essayer, 30_000)
  void essayer()
  return () => {
    window.removeEventListener('online', essayer)
    document.removeEventListener('visibilitychange', surVisibilite)
    clearInterval(intervalle)
  }
}
