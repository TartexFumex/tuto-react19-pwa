import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Toaster, toast } from 'sonner'

interface Article {
  id: number
  nom: string
}

const DEPART: Article[] = [
  { id: 1, nom: '🍎 Pommes' },
  { id: 2, nom: '🥖 Baguette' },
  { id: 3, nom: '🧀 Comté' },
  { id: 4, nom: '🍫 Chocolat' },
]

export default function AnnulerPlutotQueConfirmer() {
  const [articles, setArticles] = useState(DEPART)

  function supprimer(article: Article, index: number) {
    // 1. On agit tout de suite…
    setArticles((a) => a.filter((x) => x.id !== article.id))
    // 2. …et on propose d'annuler.
    toast(`${article.nom} retiré de la liste`, {
      action: {
        label: 'Annuler',
        onClick: () => setArticles((a) => a.toSpliced(index, 0, article)),
      },
    })
  }

  function partager() {
    const envoi = new Promise((resolve, reject) => setTimeout(Math.random() > 0.3 ? resolve : reject, 1200))
    toast.promise(envoi, {
      loading: 'Partage en cours…',
      success: 'Liste partagée avec la famille 👨‍👩‍👧',
      error: 'Le partage a échoué. Réessaie quand tu seras en ligne.',
    })
  }

  return (
    <div className="max-w-sm">
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {articles.map((a, i) => (
            <motion.li
              key={a.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0, x: 80 }}
              className="flex items-center justify-between overflow-hidden rounded-xl bg-white px-4 py-2 text-slate-900 shadow-sm"
            >
              {a.nom}
              <button onClick={() => supprimer(a, i)} aria-label={`Retirer ${a.nom}`} className="rounded-lg px-2 hover:bg-rose-500/15">
                🗑️
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="mt-4 flex gap-2">
        <button onClick={partager} className="rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white">
          📤 Partager
        </button>
        <button onClick={() => setArticles(DEPART)} className="rounded-full bg-violet-500/10 px-4 py-1.5">
          ↺ Réinitialiser
        </button>
      </div>
      <Toaster richColors position="bottom-center" />
    </div>
  )
}

// 🧪 Défis
// 1. Supprime deux articles d'affilée puis annule le premier : où revient-il ?
// 2. Ajoute un bouton "Tout vider" avec une annulation qui restaure toute la liste.
