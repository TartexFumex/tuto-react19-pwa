import { AnimatePresence, motion } from 'motion/react'
import clsx from 'clsx'
import { useEnLigne } from '../hooks/useEnLigne.ts'
import { useEtatSynchro } from '../hooks/useEtatSynchro.ts'
import { SYNCHRO_ACTIVE, synchroniser } from '../sync/moteur.ts'

// Discrète quand tout va bien, plus visible quand il faut attendre (module B-06).
export function PastilleSynchro() {
  const etat = useEtatSynchro()
  const enLigne = useEnLigne()
  if (!etat) return null
  if (!SYNCHRO_ACTIVE)
    return (
      <span title="Version de démonstration sans serveur : les données restent sur cet appareil" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-slate-500/15 px-3 text-sm font-semibold text-texte-doux">
        📱 Local
      </span>
    )

  const vue =
    !enLigne && etat.n > 0
      ? { icone: '✈️', texte: `${etat.n} en attente`, classe: 'bg-slate-500/15 text-texte-doux' }
      : etat.type === 'a-jour'
        ? { icone: '✓', texte: 'À jour', classe: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' }
        : etat.type === 'en-attente'
          ? { icone: '●', texte: `${etat.n} en attente`, classe: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' }
          : etat.type === 'en-cours'
            ? { icone: '↻', texte: 'Synchro…', classe: 'bg-violet-500/15 text-violet-800 dark:text-violet-300' }
            : { icone: '!', texte: 'Réessayer', classe: 'bg-rose-500/15 text-rose-800 dark:text-rose-300' }

  return (
    <motion.button
      layout
      onClick={() => synchroniser().catch(() => {})}
      disabled={!enLigne}
      title={etat.type === 'erreur' ? `Échec de la synchronisation : ${etat.message}` : 'Synchroniser maintenant'}
      className={clsx('inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-full px-3 text-sm font-semibold', vue.classe)}
    >
      <motion.span
        key={etat.type}
        aria-hidden
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: etat.type === 'en-cours' ? 360 : 0 }}
        transition={etat.type === 'en-cours' ? { rotate: { repeat: Infinity, duration: 1, ease: 'linear' } } : { type: 'spring' }}
      >
        {vue.icone}
      </motion.span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={vue.texte} role="status" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}>
          {vue.texte}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}
