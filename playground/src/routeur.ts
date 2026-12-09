import { useSyncExternalStore } from 'react'

// Un mini-routeur basé sur le "hash" de l'URL (#/m/A-fonctionnel/03-state/quiz).
// useSyncExternalStore permet de s'abonner proprement à une source externe
// (ici l'évènement "hashchange" du navigateur). Pour une vraie application,
// on utilisera React Router (module A-07).
function sAbonner(rappel: () => void) {
  window.addEventListener('hashchange', rappel)
  return () => window.removeEventListener('hashchange', rappel)
}

export type Route =
  | { page: 'accueil' }
  | { page: 'module'; id: string; onglet: 'lecon' | 'exemples' | 'quiz'; exemple?: string }

export function useRoute(): Route {
  const hash = useSyncExternalStore(sAbonner, () => location.hash)
  const [, type, partie, dossier, onglet, exemple] = decodeURIComponent(hash.replace(/^#/, '')).split('/')
  if (type !== 'm' || !partie || !dossier) return { page: 'accueil' }
  return {
    page: 'module',
    id: `${partie}/${dossier}`,
    onglet: onglet === 'exemples' || onglet === 'quiz' ? onglet : 'lecon',
    exemple,
  }
}

export const lien = {
  accueil: () => '#/',
  module: (id: string, onglet: 'lecon' | 'exemples' | 'quiz' = 'lecon', exemple?: string) =>
    `#/m/${id}/${onglet}${exemple ? `/${exemple}` : ''}`,
}
