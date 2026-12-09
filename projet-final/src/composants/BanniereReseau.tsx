import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useEnLigne } from '../hooks/useEnLigne.ts'

// Hors ligne = état normal : on rassure, on ne bloque rien (module B-06).
export function BanniereReseau() {
  const enLigne = useEnLigne()
  const [retour, setRetour] = useState(false)
  const etaitHorsLigne = useRef(!enLigne)

  useEffect(() => {
    if (!enLigne) {
      etaitHorsLigne.current = true
      return
    }
    if (!etaitHorsLigne.current) return
    etaitHorsLigne.current = false
    setRetour(true)
    const t = setTimeout(() => setRetour(false), 2500)
    return () => clearTimeout(t)
  }, [enLigne])

  return (
    <div className="pointer-events-none sticky top-16 z-10 flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {(!enLigne || retour) && (
          <motion.p
            key={enLigne ? 'retour' : 'hors-ligne'}
            initial={{ y: -20, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className={
              enLigne
                ? 'rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white shadow-lg'
                : 'rounded-full bg-slate-800 px-4 py-1.5 text-sm font-medium text-white shadow-lg'
            }
          >
            {enLigne ? '📶 De retour en ligne' : '✈️ Hors ligne · tes modifications sont gardées'}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
