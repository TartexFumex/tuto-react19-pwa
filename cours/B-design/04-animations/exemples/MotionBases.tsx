import { motion } from 'motion/react'
import { useRef, useState } from 'react'

export default function MotionBases() {
  const [coche, setCoche] = useState(false)
  const zone = useRef<HTMLDivElement>(null)

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <section className="space-y-3">
        <h3 className="font-bold">Gestes et ressorts</h3>
        <motion.button
          whileHover={{ scale: 1.08, rotate: -2 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          className="rounded-2xl bg-violet-600 px-6 py-3 font-bold text-white shadow-lg"
        >
          Je suis élastique
        </motion.button>

        <button onClick={() => setCoche(!coche)} className="flex items-center gap-3" aria-pressed={coche}>
          <motion.span
            animate={{ scale: coche ? [1, 1.3, 1] : 1, backgroundColor: coche ? '#10b981' : '#e5e7eb' }}
            transition={{ duration: 0.3 }}
            className="grid size-8 place-items-center rounded-lg text-white"
          >
            {coche && (
              <motion.svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={3}>
                {/* pathLength anime le tracé du trait, de 0 à 100 % */}
                <motion.path d="M5 13l4 4L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
              </motion.svg>
            )}
          </motion.span>
          Case qui fait « pop »
        </button>
      </section>

      <section>
        <h3 className="font-bold">Glisser-déposer</h3>
        <div ref={zone} className="relative mt-2 grid h-40 place-items-center rounded-2xl border-2 border-dashed border-violet-400/50">
          <motion.div
            drag
            dragConstraints={zone}
            dragElastic={0.2}
            whileDrag={{ scale: 1.2, rotate: 10, cursor: 'grabbing' }}
            className="grid size-16 cursor-grab place-items-center rounded-2xl bg-amber-400 text-3xl shadow-lg"
          >
            🍋
          </motion.div>
        </div>
        <p className="mt-1 text-sm opacity-70">Lance le citron contre les bords !</p>
      </section>
    </div>
  )
}

// 🧪 Défis
// 1. Joue avec stiffness (raideur) et damping (amortissement) du bouton.
// 2. Ajoute dragSnapToOrigin au citron : il revient au centre quand on le lâche.
