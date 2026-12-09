import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

interface Article {
  id: number
  nom: string
}

const IDEES = ['🍓 Fraises', '🥑 Avocats', '🧈 Beurre', '🍫 Chocolat', '🥕 Carottes', '🧃 Jus', '🍝 Pâtes', '🧀 Comté']
let prochainId = 4

export default function ListeAnimee() {
  const [articles, setArticles] = useState<Article[]>([
    { id: 1, nom: '🍎 Pommes' },
    { id: 2, nom: '🥖 Baguette' },
    { id: 3, nom: '🥛 Lait' },
  ])

  const ajouter = () =>
    setArticles((a) => [{ id: prochainId++, nom: IDEES[Math.floor(Math.random() * IDEES.length)] }, ...a])
  const melanger = () => setArticles((a) => a.toSorted(() => Math.random() - 0.5))
  const trier = () => setArticles((a) => a.toSorted((x, y) => x.nom.slice(2).localeCompare(y.nom.slice(2))))

  return (
    <div className="max-w-sm">
      <div className="mb-3 flex flex-wrap gap-2">
        <button onClick={ajouter} className="rounded-full bg-violet-600 px-3 py-1 text-white">
          ➕ Ajouter
        </button>
        <button onClick={melanger} className="rounded-full bg-violet-500/15 px-3 py-1">
          🔀 Mélanger
        </button>
        <button onClick={trier} className="rounded-full bg-violet-500/15 px-3 py-1">
          🔤 Trier
        </button>
      </div>
      <ul className="space-y-2">
        {/* initial={false} : pas d'animation d'entrée au premier affichage */}
        <AnimatePresence initial={false}>
          {articles.map((a) => (
            <motion.li
              key={a.id}
              layout // anime les changements de position
              initial={{ opacity: 0, x: -40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              className="flex items-center justify-between rounded-xl bg-white px-4 py-2 text-slate-900 shadow"
            >
              {a.nom}
              <button onClick={() => setArticles((l) => l.filter((x) => x.id !== a.id))} aria-label={`Retirer ${a.nom}`}>
                ✕
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {articles.length === 0 && (
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          🎉 Liste vide !
        </motion.p>
      )}
    </div>
  )
}

// 🧪 Défis
// 1. Retire la prop `layout` puis mélange : la différence saute aux yeux.
// 2. Retire <AnimatePresence> : l'animation de sortie (exit) ne se joue plus. Pourquoi ?
// 3. Ajoute mode="popLayout" à AnimatePresence.
