import type { ComponentType } from 'react'
import type { Quiz } from '../../cours/types.ts'
import type { Langue } from './i18n.ts'

// import.meta.glob est une fonctionnalité de Vite : elle trouve tous les
// fichiers qui correspondent au motif au moment du build.
//  - eager: true  -> le contenu est importé immédiatement
//  - sinon        -> on obtient des fonctions () => import(...) (chargement à la demande)
//  - query '?raw' -> on récupère le texte brut du fichier
//
// Traductions : à côté de README.md et quiz.ts, un module peut avoir
// README.en.md, quiz.en.ts et exemples/en/Nom.tsx. Ce qui n'est pas traduit
// s'affiche en français.
const lecons = import.meta.glob<string>('../../cours/*/*/README.md', { query: '?raw', import: 'default', eager: true })
const leconsEn = import.meta.glob<string>('../../cours/*/*/README.en.md', { query: '?raw', import: 'default', eager: true })
const quiz = import.meta.glob<Quiz>('../../cours/*/*/quiz.ts', { import: 'default', eager: true })
const quizEn = import.meta.glob<Quiz>('../../cours/*/*/quiz.en.ts', { import: 'default', eager: true })
const composants = import.meta.glob<{ default: ComponentType }>('../../cours/*/*/exemples/*.tsx')
const sources = import.meta.glob<string>('../../cours/*/*/exemples/*.tsx', { query: '?raw', import: 'default' })
const composantsEn = import.meta.glob<{ default: ComponentType }>('../../cours/*/*/exemples/en/*.tsx')
const sourcesEn = import.meta.glob<string>('../../cours/*/*/exemples/en/*.tsx', { query: '?raw', import: 'default' })

export interface VersionExemple {
  charger: () => Promise<{ default: ComponentType }>
  source: () => Promise<string>
  /** Chemin du fichier dans le dépôt, pour l'afficher. */
  chemin: string
}

export interface Exemple {
  id: string // "A-fonctionnel/03-state/Compteur" (identique dans toutes les langues)
  nom: string // "Compteur"
  versions: { fr: VersionExemple; en?: VersionExemple }
}

/** Le contenu d'un module dans une langue. */
export interface ContenuModule {
  titre: string // "State, événements et formulaires"
  lecon: string
  quiz: Quiz
}

export interface Module {
  id: string // "A-fonctionnel/03-state"
  partie: Partie
  numero: string // "03"
  emoji: string
  contenu: { fr: ContenuModule; en?: ContenuModule }
  exemples: Exemple[]
}

export type Partie = 'A-fonctionnel' | 'B-design' | 'C-tests'
export const PARTIES: Partie[] = ['A-fonctionnel', 'B-design', 'C-tests']

// "../../cours/A-fonctionnel/03-state/exemples/Compteur.tsx" -> ["A-fonctionnel", "03-state", ...]
function segments(chemin: string) {
  return chemin.replace('../../cours/', '').split('/')
}

export function lireTitre(markdown: string) {
  // Première ligne : "# 03 · 🧠 State, événements et formulaires"
  const ligne = markdown.split('\n', 1)[0].replace(/^#\s*/, '')
  const [, reste = ligne] = ligne.split(' · ')
  const [emoji, ...mots] = reste.split(' ')
  return { emoji, titre: mots.join(' ') }
}

function version(
  charger: Record<string, () => Promise<{ default: ComponentType }>>,
  source: Record<string, () => Promise<string>>,
  chemin: string,
): VersionExemple | undefined {
  if (!charger[chemin]) return undefined
  return { charger: charger[chemin], source: source[chemin], chemin: chemin.replace('../../', '') }
}

export const modules: Module[] = Object.entries(lecons)
  .map(([chemin, lecon]): Module => {
    const [partie, dossier] = segments(chemin)
    const id = `${partie}/${dossier}`
    const prefixe = `../../cours/${id}/`
    const { emoji, titre } = lireTitre(lecon)
    const fr: ContenuModule = { titre, lecon, quiz: quiz[`${prefixe}quiz.ts`] ?? [] }
    const leconEn = leconsEn[`${prefixe}README.en.md`]
    const en: ContenuModule | undefined = leconEn
      ? { titre: lireTitre(leconEn).titre, lecon: leconEn, quiz: quizEn[`${prefixe}quiz.en.ts`] ?? fr.quiz }
      : undefined
    const exemples = Object.keys(composants)
      .filter((c) => c.startsWith(`${prefixe}exemples/`))
      .map((c) => {
        const nom = c.split('/').at(-1)!.replace('.tsx', '')
        return {
          id: `${id}/${nom}`,
          nom,
          versions: {
            fr: version(composants, sources, c)!,
            en: version(composantsEn, sourcesEn, `${prefixe}exemples/en/${nom}.tsx`),
          },
        }
      })
    return { id, partie: partie as Partie, numero: dossier.slice(0, 2), emoji, contenu: { fr, en }, exemples }
  })
  .sort((a, b) => a.id.localeCompare(b.id))

export function trouverModule(id: string) {
  return modules.find((m) => m.id === id)
}

/** Le contenu du module dans la langue voulue, ou en français s'il n'est pas traduit. */
export function contenuDe(module: Module, langue: Langue): ContenuModule & { traduit: boolean } {
  const c = module.contenu[langue]
  return c ? { ...c, traduit: true } : { ...module.contenu.fr, traduit: langue === 'fr' }
}

export function versionDe(exemple: Exemple, langue: Langue): VersionExemple {
  return exemple.versions[langue] ?? exemple.versions.fr
}
