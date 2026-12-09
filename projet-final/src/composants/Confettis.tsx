import { useReducedMotion } from 'motion/react'
import { motion } from 'motion/react'
import { useMemo } from 'react'

const COULEURS = ['#6d4aff', '#ec4899', '#f59e0b', '#10b981', '#06b6d4']

// Une petite célébration quand toute la liste est dans le panier (module B-05).
export function Confettis() {
  const reduire = useReducedMotion()
  const morceaux = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        x: (Math.random() - 0.5) * 600,
        y: 300 + Math.random() * 400,
        r: Math.random() * 720,
        d: 1.2 + Math.random(),
        c: COULEURS[i % COULEURS.length],
      })),
    [],
  )
  if (reduire) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex justify-center overflow-hidden pt-[33vh]" aria-hidden>
      {morceaux.map((m, i) => (
        <motion.span
          key={i}
          className="absolute h-3 w-2 rounded-sm"
          style={{ background: m.c }}
          initial={{ x: 0, y: 0, opacity: 1 }}
          animate={{ x: m.x, y: [0, -200, m.y], rotate: m.r, opacity: [1, 1, 0] }}
          transition={{ duration: m.d, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}
