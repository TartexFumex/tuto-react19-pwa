import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { modules } from './contenu.ts'

// Un store Zustand (voir le module A-07) persisté dans localStorage :
// ta progression survit aux rechargements de page.
interface Progression {
  leconsLues: Record<string, true>
  exemplesVus: Record<string, true>
  /** Meilleur score obtenu à chaque quiz (nombre de bonnes réponses). */
  scores: Record<string, number>
  marquerLecon: (id: string) => void
  marquerExemple: (id: string) => void
  enregistrerScore: (id: string, score: number) => void
  reinitialiser: () => void
}

export const useProgression = create<Progression>()(
  persist(
    (set) => ({
      leconsLues: {},
      exemplesVus: {},
      scores: {},
      marquerLecon: (id) => set((s) => ({ leconsLues: { ...s.leconsLues, [id]: true } })),
      marquerExemple: (id) => set((s) => ({ exemplesVus: { ...s.exemplesVus, [id]: true } })),
      enregistrerScore: (id, score) =>
        set((s) => ({ scores: { ...s.scores, [id]: Math.max(score, s.scores[id] ?? 0) } })),
      reinitialiser: () => set({ leconsLues: {}, exemplesVus: {}, scores: {} }),
    }),
    { name: 'progression-tuto-react' },
  ),
)

export const SEUIL_REUSSITE = 0.8

export function moduleValide(id: string, scores: Record<string, number>) {
  const m = modules.find((x) => x.id === id)
  // Les traductions d'un quiz ont le même nombre de questions (vérifié par les tests).
  const total = m?.contenu.fr.quiz.length ?? 0
  if (total === 0) return false
  return (scores[id] ?? 0) / total >= SEUIL_REUSSITE
}

// Seuils d'XP des niveaux. Leurs noms sont dans textes.ts (niveaux[numero - 1]).
const NIVEAUX = [0, 100, 250, 450, 700, 1000]

export function calculerXp(p: Pick<Progression, 'leconsLues' | 'exemplesVus' | 'scores'>) {
  const bonnesReponses = Object.values(p.scores).reduce((a, b) => a + b, 0)
  return (
    Object.keys(p.leconsLues).length * 10 +
    Object.keys(p.exemplesVus).length * 5 +
    bonnesReponses * 10
  )
}

export function niveau(xp: number) {
  const index = NIVEAUX.findLastIndex((seuil) => xp >= seuil)
  const suivant = NIVEAUX[index + 1] as number | undefined
  const avancement = suivant !== undefined ? (xp - NIVEAUX[index]) / (suivant - NIVEAUX[index]) : 1
  return { numero: index + 1, avancement, xpSuivant: suivant }
}
