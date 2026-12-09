import type { ComponentType } from 'react'
import type { Quiz } from '../../cours/types.ts'

// import.meta.glob est une fonctionnalité de Vite : elle trouve tous les
// fichiers qui correspondent au motif au moment du build.
//  - eager: true  -> le contenu est importé immédiatement
//  - sinon        -> on obtient des fonctions () => import(...) (chargement à la demande)
//  - query '?raw' -> on récupère le texte brut du fichier
const lecons = import.meta.glob<string>('../../cours/*/*/README.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const quiz = import.meta.glob<Quiz>('../../cours/*/*/quiz.ts', {
  import: 'default',
  eager: true,
})
const composants = import.meta.glob<{ default: ComponentType }>('../../cours/*/*/exemples/*.tsx')
const sources = import.meta.glob<string>('../../cours/*/*/exemples/*.tsx', {
  query: '?raw',
  import: 'default',
})

export interface Exemple {
  id: string // "A-fonctionnel/03-state/Compteur"
  nom: string // "Compteur"
  charger: () => Promise<{ default: ComponentType }>
  source: () => Promise<string>
}

export interface Module {
  id: string // "A-fonctionnel/03-state"
  partie: Partie
  numero: string // "03"
  titre: string // "State, événements et formulaires"
  emoji: string
  lecon: string
  quiz: Quiz
  exemples: Exemple[]
}

export type Partie = 'A-fonctionnel' | 'B-design' | 'C-tests'

export const PARTIES: Record<Partie, { titre: string; sousTitre: string; emoji: string }> = {
  'A-fonctionnel': {
    titre: 'Partie A · Fonctionnel',
    sousTitre: 'React 19, TypeScript, écosystème et PWA offline-first',
    emoji: '⚙️',
  },
  'B-design': {
    titre: 'Partie B · Design',
    sousTitre: 'Styles, thèmes, accessibilité, animations et UX',
    emoji: '🎨',
  },
  'C-tests': {
    titre: 'Partie C · Tests automatisés',
    sousTitre: 'Vitest, Testing Library, Playwright et intégration continue',
    emoji: '🧪',
  },
}

// "../../cours/A-fonctionnel/03-state/exemples/Compteur.tsx" -> ["A-fonctionnel", "03-state", ...]
function segments(chemin: string) {
  return chemin.replace('../../cours/', '').split('/')
}

function lireTitre(markdown: string) {
  // Première ligne : "# 03 · 🧠 State, événements et formulaires"
  const ligne = markdown.split('\n', 1)[0].replace(/^#\s*/, '')
  const [, reste = ligne] = ligne.split(' · ')
  const [emoji, ...mots] = reste.split(' ')
  return { emoji, titre: mots.join(' ') }
}

export const modules: Module[] = Object.entries(lecons)
  .map(([chemin, lecon]) => {
    const [partie, dossier] = segments(chemin)
    const id = `${partie}/${dossier}`
    const prefixe = `../../cours/${id}/`
    const exemples = Object.keys(composants)
      .filter((c) => c.startsWith(`${prefixe}exemples/`))
      .map((c) => {
        const nom = c.split('/').at(-1)!.replace('.tsx', '')
        return { id: `${id}/${nom}`, nom, charger: composants[c], source: sources[c] }
      })
    return {
      id,
      partie: partie as Partie,
      numero: dossier.slice(0, 2),
      ...lireTitre(lecon),
      lecon,
      quiz: quiz[`${prefixe}quiz.ts`] ?? [],
      exemples,
    }
  })
  .sort((a, b) => a.id.localeCompare(b.id))

export function trouverModule(id: string) {
  return modules.find((m) => m.id === id)
}
