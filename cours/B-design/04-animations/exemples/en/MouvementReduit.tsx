import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

export default function MouvementReduit() {
  const systemReduced = useReducedMotion() // follows the system preference
  const [force, setForce] = useState(false)
  const reduced = systemReduced || force
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-4">
      <p>
        System "reduce motion" preference: <strong>{systemReduced ? 'on' : 'off'}</strong>
      </p>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} /> Simulate the preference
      </label>
      <button onClick={() => setOpen(!open)} className="rounded-full bg-violet-600 px-4 py-1.5 text-white">
        {open ? 'Close' : 'Open'} the panel
      </button>
      <div className="relative h-32 overflow-hidden rounded-2xl bg-violet-500/10">
        <motion.div
          initial={false}
          // Normal motion: the panel slides in from the right.
          // Reduced motion: a simple fade, no movement.
          animate={reduced ? { opacity: open ? 1 : 0, x: open ? 0 : '100%' } : { x: open ? 0 : '100%', opacity: 1 }}
          transition={reduced ? { opacity: { duration: 0.2 }, x: { duration: 0 } } : { type: 'spring', stiffness: 300, damping: 30 }}
          className="absolute inset-y-0 right-0 grid w-2/3 place-items-center rounded-2xl bg-violet-600 text-white"
        >
          {reduced ? 'Gentle fade 🌫️' : 'I slide! 🛝'}
        </motion.div>
      </div>
      <p className="text-sm opacity-70">
        The meaning of the interface is kept (the panel appears), only the motion is removed. Turn the setting on in your
        system (macOS: Accessibility → Display → Reduce motion) or in the browser tools (Rendering → Emulate
        prefers-reduced-motion).
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Wrap your whole app in <MotionConfig reducedMotion="user">: Motion then automatically
//    removes transform animations.
// 2. In the ListeAnimee example, adapt the animations with useReducedMotion.
