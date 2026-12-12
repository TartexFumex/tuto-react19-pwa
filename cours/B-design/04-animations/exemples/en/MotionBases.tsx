import { motion } from 'motion/react'
import { useRef, useState } from 'react'

export default function MotionBases() {
  const [checked, setChecked] = useState(false)
  const area = useRef<HTMLDivElement>(null)

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <section className="space-y-3">
        <h3 className="font-bold">Gestures and springs</h3>
        <motion.button
          whileHover={{ scale: 1.08, rotate: -2 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          className="rounded-2xl bg-violet-600 px-6 py-3 font-bold text-white shadow-lg"
        >
          I'm stretchy
        </motion.button>

        <button onClick={() => setChecked(!checked)} className="flex items-center gap-3" aria-pressed={checked}>
          <motion.span
            animate={{ scale: checked ? [1, 1.3, 1] : 1, backgroundColor: checked ? '#10b981' : '#e5e7eb' }}
            transition={{ duration: 0.3 }}
            className="grid size-8 place-items-center rounded-lg text-white"
          >
            {checked && (
              <motion.svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={3}>
                {/* pathLength animates the stroke drawing, from 0 to 100% */}
                <motion.path d="M5 13l4 4L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
              </motion.svg>
            )}
          </motion.span>
          Checkbox that "pops"
        </button>
      </section>

      <section>
        <h3 className="font-bold">Drag and drop</h3>
        <div ref={area} className="relative mt-2 grid h-40 place-items-center rounded-2xl border-2 border-dashed border-violet-400/50">
          <motion.div
            drag
            dragConstraints={area}
            dragElastic={0.2}
            whileDrag={{ scale: 1.2, rotate: 10, cursor: 'grabbing' }}
            className="grid size-16 cursor-grab place-items-center rounded-2xl bg-amber-400 text-3xl shadow-lg"
          >
            🍋
          </motion.div>
        </div>
        <p className="mt-1 text-sm opacity-70">Throw the lemon against the edges!</p>
      </section>
    </div>
  )
}

// 🧪 Challenges
// 1. Play with the button's stiffness and damping.
// 2. Add dragSnapToOrigin to the lemon: it returns to the centre when you let go.
