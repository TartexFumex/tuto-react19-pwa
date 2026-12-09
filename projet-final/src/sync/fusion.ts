import type { Article } from '../types.ts'

/**
 * Décide quoi faire d'un article reçu du serveur (last-write-wins).
 *
 * @param local      la version actuellement stockée sur l'appareil (s'il y en a une)
 * @param distant    la version envoyée par le serveur
 * @param enAttente  true si une modification locale de cet article n'a pas encore été envoyée
 * @returns l'article à écrire en base, ou null pour garder la version locale
 *
 * Fonction pure : facile à tester (voir fusion.test.ts).
 */
export function fusionner(local: Article | undefined, distant: Article, enAttente: boolean): Article | null {
  if (!local) return distant
  // Une modification locale plus récente, pas encore envoyée, l'emporte :
  // elle partira à la prochaine synchronisation.
  if (enAttente && local.modifieLe > distant.modifieLe) return null
  // Rien de nouveau : inutile de réécrire (et de réveiller useLiveQuery).
  if (local.modifieLe === distant.modifieLe && JSON.stringify(local) === JSON.stringify(distant)) return null
  return distant
}
