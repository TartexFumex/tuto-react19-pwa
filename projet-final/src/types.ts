// Types partagés entre l'application, le service worker et le serveur.

export const RAYONS = {
  'fruits-legumes': { nom: 'Fruits et légumes', emoji: '🥕' },
  frais: { nom: 'Frais', emoji: '🧀' },
  boulangerie: { nom: 'Boulangerie', emoji: '🥖' },
  epicerie: { nom: 'Épicerie', emoji: '🥫' },
  boissons: { nom: 'Boissons', emoji: '🧃' },
  maison: { nom: 'Maison', emoji: '🧽' },
  autre: { nom: 'Autre', emoji: '🛒' },
} as const

export type Rayon = keyof typeof RAYONS

export interface Article {
  /** Généré côté client avec crypto.randomUUID() (fonctionne hors ligne). */
  id: string
  nom: string
  quantite: number
  rayon: Rayon
  /** 0/1 plutôt que boolean : IndexedDB n'indexe pas les booléens. */
  pris: 0 | 1
  /** Pierre tombale : un article supprimé reste en base pour propager la suppression. */
  supprime: 0 | 1
  /** Horodatage de la dernière modification (pour le last-write-wins). */
  modifieLe: number
}

/** Corps de la requête POST /api/sync */
export interface RequeteSync {
  changements: Article[]
  /** Curseur renvoyé par la synchro précédente (0 la première fois). */
  depuis: number
}

/** Réponse de POST /api/sync */
export interface ReponseSync {
  changements: Article[]
  curseur: number
}
