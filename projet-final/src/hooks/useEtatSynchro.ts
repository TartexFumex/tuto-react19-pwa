import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.ts'

/** `n` = nombre de modifications encore dans l'outbox. */
export type EtatSynchro =
  | { type: 'a-jour'; n: 0; derniere: number }
  | { type: 'en-attente'; n: number }
  | { type: 'en-cours'; n: number }
  | { type: 'erreur'; n: number; message: string }

/**
 * L'état de la synchro est stocké dans IndexedDB (table meta) : il est donc
 * à jour même quand c'est le service worker qui synchronise. useLiveQuery
 * re-rend le composant dès qu'il change.
 */
export function useEtatSynchro(): EtatSynchro | undefined {
  return useLiveQuery(async () => {
    const [n, etat, derniere, message] = await Promise.all([
      db.outbox.count(),
      db.meta.get('etat-synchro'),
      db.meta.get('derniere-synchro'),
      db.meta.get('erreur-synchro'),
    ])
    if (etat?.valeur === 'en-cours') return { type: 'en-cours', n } as const
    if (etat?.valeur === 'erreur') return { type: 'erreur', message: String(message?.valeur ?? ''), n } as const
    if (n > 0) return { type: 'en-attente', n } as const
    return { type: 'a-jour', n: 0, derniere: Number(derniere?.valeur ?? 0) } as const
  }, [])
}
