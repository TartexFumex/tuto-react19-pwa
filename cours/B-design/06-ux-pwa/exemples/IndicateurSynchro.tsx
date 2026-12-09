import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

type EtatSynchro = { type: 'a-jour' } | { type: 'en-attente'; n: number } | { type: 'en-cours' } | { type: 'erreur'; nouvelEssaiDans: number }

const STYLES = {
  'a-jour': { icone: '✓', texte: 'À jour', classe: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  'en-attente': { icone: '●', texte: 'en attente', classe: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  'en-cours': { icone: '↻', texte: 'Synchronisation…', classe: 'bg-violet-500/15 text-violet-700 dark:text-violet-300' },
  erreur: { icone: '!', texte: 'Échec', classe: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
}

function Pastille({ etat }: { etat: EtatSynchro }) {
  const s = STYLES[etat.type]
  const libelle =
    etat.type === 'en-attente'
      ? `${etat.n} modification${etat.n > 1 ? 's' : ''} ${s.texte}`
      : etat.type === 'erreur'
        ? `${s.texte} · nouvel essai dans ${etat.nouvelEssaiDans} s`
        : s.texte
  return (
    <motion.span layout role="status" className={`inline-flex items-center gap-2 overflow-hidden rounded-full px-3 py-1 text-sm font-semibold ${s.classe}`}>
      <motion.span
        key={etat.type}
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: etat.type === 'en-cours' ? 360 : 0 }}
        transition={etat.type === 'en-cours' ? { rotate: { repeat: Infinity, duration: 1, ease: 'linear' } } : { type: 'spring' }}
        className="grid size-5 place-items-center"
        aria-hidden
      >
        {s.icone}
      </motion.span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={libelle} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
          {libelle}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  )
}

export default function IndicateurSynchro() {
  const [etat, setEtat] = useState<EtatSynchro>({ type: 'a-jour' })

  const modifier = () => setEtat((e) => ({ type: 'en-attente', n: e.type === 'en-attente' ? e.n + 1 : 1 }))
  const synchroniser = (reussite: boolean) => {
    setEtat({ type: 'en-cours' })
    setTimeout(() => setEtat(reussite ? { type: 'a-jour' } : { type: 'erreur', nouvelEssaiDans: 30 }), 1500)
  }

  return (
    <div className="space-y-4">
      <Pastille etat={etat} />
      <div className="flex flex-wrap gap-2">
        <button onClick={modifier} className="rounded-full bg-violet-500/10 px-3 py-1">
          ✏️ Modifier un article
        </button>
        <button onClick={() => synchroniser(true)} className="rounded-full bg-violet-500/10 px-3 py-1">
          🔄 Synchro réussie
        </button>
        <button onClick={() => synchroniser(false)} className="rounded-full bg-violet-500/10 px-3 py-1">
          💥 Synchro ratée
        </button>
      </div>
      <p className="text-sm opacity-70">Discret quand tout va bien, plus visible quand il faut attendre ou quand ça coince.</p>
    </div>
  )
}

// 🧪 Défis
// 1. Fais décompter "nouvel essai dans 30 s" seconde par seconde.
// 2. Quand l'état passe à "à jour", fais disparaître la pastille après 3 s.
