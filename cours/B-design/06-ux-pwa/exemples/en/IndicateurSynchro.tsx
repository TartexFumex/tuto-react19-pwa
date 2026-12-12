import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

type SyncState = { type: 'up-to-date' } | { type: 'pending'; n: number } | { type: 'syncing' } | { type: 'error'; retryIn: number }

const STYLES = {
  'up-to-date': { icon: '✓', text: 'Up to date', className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  pending: { icon: '●', text: 'pending', className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  syncing: { icon: '↻', text: 'Syncing…', className: 'bg-violet-500/15 text-violet-700 dark:text-violet-300' },
  error: { icon: '!', text: 'Failed', className: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
}

function Pill({ state }: { state: SyncState }) {
  const s = STYLES[state.type]
  const label =
    state.type === 'pending'
      ? `${state.n} change${state.n > 1 ? 's' : ''} ${s.text}`
      : state.type === 'error'
        ? `${s.text} · retrying in ${state.retryIn} s`
        : s.text
  return (
    <motion.span layout role="status" className={`inline-flex items-center gap-2 overflow-hidden rounded-full px-3 py-1 text-sm font-semibold ${s.className}`}>
      <motion.span
        key={state.type}
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: state.type === 'syncing' ? 360 : 0 }}
        transition={state.type === 'syncing' ? { rotate: { repeat: Infinity, duration: 1, ease: 'linear' } } : { type: 'spring' }}
        className="grid size-5 place-items-center"
        aria-hidden
      >
        {s.icon}
      </motion.span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={label} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
          {label}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  )
}

export default function IndicateurSynchro() {
  const [state, setState] = useState<SyncState>({ type: 'up-to-date' })

  const edit = () => setState((e) => ({ type: 'pending', n: e.type === 'pending' ? e.n + 1 : 1 }))
  const sync = (success: boolean) => {
    setState({ type: 'syncing' })
    setTimeout(() => setState(success ? { type: 'up-to-date' } : { type: 'error', retryIn: 30 }), 1500)
  }

  return (
    <div className="space-y-4">
      <Pill state={state} />
      <div className="flex flex-wrap gap-2">
        <button onClick={edit} className="rounded-full bg-violet-500/10 px-3 py-1">
          ✏️ Edit an item
        </button>
        <button onClick={() => sync(true)} className="rounded-full bg-violet-500/10 px-3 py-1">
          🔄 Successful sync
        </button>
        <button onClick={() => sync(false)} className="rounded-full bg-violet-500/10 px-3 py-1">
          💥 Failed sync
        </button>
      </div>
      <p className="text-sm opacity-70">Discreet when all is well, more visible when you have to wait or when something's stuck.</p>
    </div>
  )
}

// 🧪 Challenges
// 1. Make "retrying in 30 s" count down second by second.
// 2. When the state becomes "up to date", hide the pill after 3 s.
