import Dexie, { type EntityTable } from 'dexie'
import type { Article } from './types.ts'

/** Une modification locale en attente d'envoi au serveur. */
export interface EntreeOutbox {
  seq: number // auto-incrément : conserve l'ordre des modifications
  articleId: string
  article: Article
}

/** Petites valeurs techniques : curseur de synchro, état, date… */
export interface Meta {
  cle: 'curseur' | 'etat-synchro' | 'derniere-synchro' | 'erreur-synchro'
  valeur: string | number
}

// Ce fichier est importé par l'application ET par le service worker :
// il ne doit utiliser aucune API propre à la page (window, document…).
export const db = new Dexie('courses') as Dexie & {
  articles: EntityTable<Article, 'id'>
  outbox: EntityTable<EntreeOutbox, 'seq'>
  meta: EntityTable<Meta, 'cle'>
}

db.version(1).stores({
  articles: 'id, rayon, pris, supprime, modifieLe',
  outbox: '++seq, articleId',
  meta: 'cle',
})

export async function lireMeta<T extends Meta['valeur']>(cle: Meta['cle'], defaut: T): Promise<T> {
  return ((await db.meta.get(cle))?.valeur as T | undefined) ?? defaut
}
