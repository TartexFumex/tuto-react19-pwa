import { useState } from 'react'

interface Article {
  id: number
  nom: string
  emoji: string
}

type Etat =
  | { statut: 'chargement' }
  | { statut: 'erreur'; message: string }
  | { statut: 'succes'; articles: Article[]; horsLigne?: boolean }

const PLEIN: Article[] = [
  { id: 1, nom: 'Pommes', emoji: '🍎' },
  { id: 2, nom: 'Baguette', emoji: '🥖' },
  { id: 3, nom: 'Comté', emoji: '🧀' },
]

const SCENARIOS: Record<string, Etat> = {
  '⏳ Chargement': { statut: 'chargement' },
  '🫙 Vide': { statut: 'succes', articles: [] },
  '💥 Erreur': { statut: 'erreur', message: 'Le serveur ne répond pas.' },
  '📴 Partiel': { statut: 'succes', articles: PLEIN.slice(0, 2), horsLigne: true },
  '✨ Idéal': { statut: 'succes', articles: PLEIN },
}

function Squelette() {
  return (
    <ul className="space-y-2" aria-busy="true" aria-label="Chargement de la liste">
      {[70, 50, 60].map((w, i) => (
        <li key={i} className="flex items-center gap-3 rounded-xl bg-slate-500/10 p-3">
          <span className="size-8 animate-pulse rounded-lg bg-slate-500/20" />
          <span className="h-4 animate-pulse rounded bg-slate-500/20" style={{ width: `${w}%` }} />
        </li>
      ))}
    </ul>
  )
}

function EtatVide({ onAjouter }: { onAjouter: () => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-violet-400/40 p-6 text-center">
      <div className="text-5xl">🛒</div>
      <h3 className="mt-2 font-bold">Ta liste est vide</h3>
      <p className="text-sm opacity-70">Ajoute ton premier article, on s'occupe du reste.</p>
      <button onClick={onAjouter} className="mt-3 rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white">
        ➕ Ajouter un article
      </button>
    </div>
  )
}

function Erreur({ message, onReessayer }: { message: string; onReessayer: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-rose-500/10 p-5 text-rose-700 dark:text-rose-300">
      <h3 className="font-bold">😵 Impossible de charger la liste</h3>
      <p className="text-sm">{message} Vérifie ta connexion, puis réessaie.</p>
      <button onClick={onReessayer} className="mt-3 rounded-full bg-rose-600 px-4 py-1.5 font-semibold text-white">
        🔄 Réessayer
      </button>
    </div>
  )
}

export default function LesCinqEtats() {
  const [etat, setEtat] = useState<Etat>(SCENARIOS['✨ Idéal'])

  function rendu() {
    switch (etat.statut) {
      case 'chargement':
        return <Squelette />
      case 'erreur':
        return (
          <Erreur
            message={etat.message}
            onReessayer={() => {
              setEtat({ statut: 'chargement' })
              setTimeout(() => setEtat(SCENARIOS['✨ Idéal']), 1200)
            }}
          />
        )
      case 'succes':
        if (etat.articles.length === 0) return <EtatVide onAjouter={() => setEtat(SCENARIOS['✨ Idéal'])} />
        return (
          <>
            {etat.horsLigne && (
              <p className="mb-2 rounded-xl bg-amber-500/15 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                📴 Hors ligne : affichage des données enregistrées sur l'appareil.
              </p>
            )}
            <ul className="space-y-2">
              {etat.articles.map((a) => (
                <li key={a.id} className="flex items-center gap-3 rounded-xl bg-white p-3 text-slate-900 shadow-sm">
                  <span className="text-2xl">{a.emoji}</span> {a.nom}
                </li>
              ))}
            </ul>
          </>
        )
    }
  }

  return (
    <div className="max-w-sm">
      <div className="mb-4 flex flex-wrap gap-1">
        {Object.entries(SCENARIOS).map(([nom, e]) => (
          <button key={nom} onClick={() => setEtat(e)} className="rounded-full bg-violet-500/10 px-3 py-1 text-sm aria-pressed:bg-violet-600 aria-pressed:text-white" aria-pressed={etat === e}>
            {nom}
          </button>
        ))}
      </div>
      {rendu()}
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute un état { statut: 'succes', articles, filtre } "aucun résultat pour ta recherche",
//    différent de l'état vide.
// 2. Retire un `case` du switch : TypeScript te prévient-il ? (Indice : la fonction rendu() peut renvoyer undefined.)
