import { motion } from 'motion/react'
import clsx from 'clsx'
import { basculerPris, changerQuantite } from '../actions.ts'
import type { Article } from '../types.ts'

interface Props {
  article: Article
  onSupprimer: (article: Article) => void
}

export function LigneArticle({ article, onSupprimer }: Props) {
  const pris = article.pris === 1

  return (
    <motion.li
      layout // glisse vers sa nouvelle place quand il passe dans "Dans le panier" (module B-04)
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
      className={clsx(
        'flex items-center gap-3 rounded-carte bg-surface px-3 py-2 shadow-sm ring-1 ring-bord',
        pris && 'opacity-60',
      )}
    >
      <button
        onClick={() => {
          basculerPris(article)
          navigator.vibrate?.(8)
        }}
        role="checkbox"
        aria-checked={pris}
        aria-label={`${article.nom}${pris ? ', dans le panier' : ''}`}
        className="flex min-h-11 flex-1 items-center gap-3 text-left"
      >
        <motion.span
          animate={{ scale: pris ? [1, 1.25, 1] : 1 }}
          transition={{ duration: 0.25 }}
          className={clsx(
            'grid size-7 shrink-0 place-items-center rounded-lg border-2 transition-colors',
            pris ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-bord',
          )}
          aria-hidden
        >
          {pris && (
            <motion.svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3.5}>
              <motion.path d="M5 13l4 4L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
            </motion.svg>
          )}
        </motion.span>
        <span className={clsx('flex-1 text-base', pris && 'line-through decoration-2')}>{article.nom}</span>
      </button>

      {!pris && (
        <div className="flex items-center rounded-full bg-fond" role="group" aria-label={`Quantité de ${article.nom}`}>
          <button onClick={() => changerQuantite(article, -1)} disabled={article.quantite <= 1} aria-label="Diminuer" className="size-9 rounded-full text-lg disabled:opacity-30">
            −
          </button>
          <span className="w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">
            {article.quantite}
          </span>
          <button onClick={() => changerQuantite(article, 1)} aria-label="Augmenter" className="size-9 rounded-full text-lg">
            +
          </button>
        </div>
      )}
      <button onClick={() => onSupprimer(article)} aria-label={`Supprimer ${article.nom}`} className="grid size-11 place-items-center rounded-full text-texte-doux transition hover:bg-rose-500/10 hover:text-rose-600">
        ✕
      </button>
    </motion.li>
  )
}
