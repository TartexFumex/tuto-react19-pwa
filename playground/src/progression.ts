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
  if (!m || m.quiz.length === 0) return false
  return (scores[id] ?? 0) / m.quiz.length >= SEUIL_REUSSITE
}

const NIVEAUX = [
  { xp: 0, nom: 'Curieux du DOM', emoji: '🐣' },
  { xp: 100, nom: 'Apprenti JSX', emoji: '🧩' },
  { xp: 250, nom: 'Dompteur de state', emoji: '🦁' },
  { xp: 450, nom: 'Sorcier des hooks', emoji: '🧙' },
  { xp: 700, nom: 'Architecte offline', emoji: '🏗️' },
  { xp: 1000, nom: 'Légende React', emoji: '🏆' },
]

export function calculerXp(p: Pick<Progression, 'leconsLues' | 'exemplesVus' | 'scores'>) {
  const bonnesReponses = Object.values(p.scores).reduce((a, b) => a + b, 0)
  return (
    Object.keys(p.leconsLues).length * 10 +
    Object.keys(p.exemplesVus).length * 5 +
    bonnesReponses * 10
  )
}

export function niveau(xp: number) {
  const index = NIVEAUX.findLastIndex((n) => xp >= n.xp)
  const actuel = NIVEAUX[index]
  const suivant = NIVEAUX[index + 1]
  const avancement = suivant ? (xp - actuel.xp) / (suivant.xp - actuel.xp) : 1
  return { ...actuel, suivant, avancement }
}
