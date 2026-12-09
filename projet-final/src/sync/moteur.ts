import { db, lireMeta } from '../db.ts'
import type { ReponseSync, RequeteSync } from '../types.ts'
import { fusionner } from './fusion.ts'

// Le moteur de synchronisation. Il est utilisé par la page ET par le
// service worker (Background Sync) : même code, deux déclencheurs.

export const TAG_SYNC = 'synchro-courses'

/**
 * false sur un hébergement statique (GitHub Pages) : il n'y a pas de serveur,
 * l'application fonctionne alors en mode « local seulement ».
 */
export const SYNCHRO_ACTIVE = !import.meta.env.VITE_SANS_SERVEUR

export type ResultatSynchro = { envoyes: number; recus: number } | 'deja-en-cours'

async function synchroniserVraiment(): Promise<{ envoyes: number; recus: number }> {
  await db.meta.put({ cle: 'etat-synchro', valeur: 'en-cours' })
  try {
    // 1. PUSH : on prend une "photo" de l'outbox
    const enAttente = await db.outbox.orderBy('seq').toArray()
    const depuis = await lireMeta('curseur', 0)
    const requete: RequeteSync = { changements: enAttente.map((e) => e.article), depuis }

    const reponse = await fetch(`${import.meta.env.BASE_URL}api/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requete),
    })
    if (!reponse.ok) throw new Error(`Le serveur a répondu ${reponse.status}`)
    const { changements, curseur } = (await reponse.json()) as ReponseSync

    // 2. On applique le résultat en une seule transaction
    let recus = 0
    await db.transaction('rw', db.articles, db.outbox, db.meta, async () => {
      // On retire uniquement ce qui a été envoyé : une modification faite
      // PENDANT la requête reste dans l'outbox pour la prochaine fois.
      await db.outbox.bulkDelete(enAttente.map((e) => e.seq))

      // 3. PULL : on fusionne les changements reçus
      for (const distant of changements) {
        const local = await db.articles.get(distant.id)
        const encoreEnAttente = (await db.outbox.where('articleId').equals(distant.id).count()) > 0
        const aEcrire = fusionner(local, distant, encoreEnAttente)
        if (aEcrire) {
          await db.articles.put(aEcrire)
          recus++
        }
      }
      await db.meta.bulkPut([
        { cle: 'curseur', valeur: curseur },
        { cle: 'etat-synchro', valeur: 'ok' },
        { cle: 'derniere-synchro', valeur: Date.now() },
        { cle: 'erreur-synchro', valeur: '' },
      ])
    })
    return { envoyes: enAttente.length, recus }
  } catch (erreur) {
    await db.meta.bulkPut([
      { cle: 'etat-synchro', valeur: 'erreur' },
      { cle: 'erreur-synchro', valeur: (erreur as Error).message },
    ])
    throw erreur
  }
}

/**
 * Lance une synchronisation, sauf si une autre est déjà en cours
 * (dans cet onglet, un autre onglet ou le service worker) grâce à la Web Locks API.
 */
export async function synchroniser(): Promise<ResultatSynchro> {
  if (!SYNCHRO_ACTIVE) return { envoyes: 0, recus: 0 }
  if (!('locks' in navigator)) return synchroniserVraiment()
  return navigator.locks.request('synchro-courses', { ifAvailable: true }, async (verrou) => {
    if (!verrou) return 'deja-en-cours' as const
    return synchroniserVraiment()
  })
}
