import { useEffect } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TEXTES, type Textes } from './textes.ts'

// Langue de l'interface et du contenu du cours. Le choix est mémorisé dans
// localStorage ; à la première visite, on suit la langue du navigateur.
export type Langue = 'fr' | 'en'
export const LANGUES: Langue[] = ['fr', 'en']

function langueParDefaut(): Langue {
  return typeof navigator !== 'undefined' && !navigator.language.startsWith('fr') ? 'en' : 'fr'
}

export const useLangue = create<{ langue: Langue; choisir: (l: Langue) => void }>()(
  persist((set) => ({ langue: langueParDefaut(), choisir: (langue) => set({ langue }) }), {
    name: 'langue-tuto-react',
  }),
)

/** Les textes de l'interface dans la langue courante. */
export function useTextes(): Textes {
  return TEXTES[useLangue((s) => s.langue)]
}

/** Garde l'attribut lang de <html> à jour (lecteurs d'écran, césure, traduction auto). */
export function useSynchroLangDocument() {
  const langue = useLangue((s) => s.langue)
  useEffect(() => {
    document.documentElement.lang = langue
  }, [langue])
}
