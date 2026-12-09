import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { useRegisterSW } from 'virtual:pwa-register/react'

// Le vrai useRegisterSW de vite-plugin-pwa (modules A-08 et B-06).
export function InviteMiseAJour() {
  const {
    offlineReady: [pretHorsLigne, setPretHorsLigne],
    needRefresh: [majDispo, setMajDispo],
    updateServiceWorker,
  } = useRegisterSW()

  useEffect(() => {
    if (!pretHorsLigne) return
    toast.success('Prête à fonctionner hors ligne ✈️')
    setPretHorsLigne(false)
  }, [pretHorsLigne, setPretHorsLigne])

  return (
    <AnimatePresence>
      {majDispo && (
        <motion.div
          role="alert"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center gap-3 rounded-carte bg-accent p-3 text-white shadow-2xl"
        >
          <span className="text-2xl" aria-hidden>
            ✨
          </span>
          <p className="flex-1 text-sm">
            <strong>Nouvelle version disponible</strong>
            <br />
            Mets à jour quand tu veux.
          </p>
          <button onClick={() => setMajDispo(false)} className="h-11 rounded-full px-3 text-sm opacity-80">
            Plus tard
          </button>
          <button onClick={() => updateServiceWorker()} className="h-11 rounded-full bg-white px-4 text-sm font-semibold text-accent">
            Mettre à jour
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
