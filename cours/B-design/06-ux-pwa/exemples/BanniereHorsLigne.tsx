import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, useSyncExternalStore } from 'react'

function sAbonner(rappel: () => void) {
  window.addEventListener('online', rappel)
  window.addEventListener('offline', rappel)
  return () => {
    window.removeEventListener('online', rappel)
    window.removeEventListener('offline', rappel)
  }
}

export default function BanniereHorsLigne() {
  const reseauReel = useSyncExternalStore(sAbonner, () => navigator.onLine)
  const [simulation, setSimulation] = useState<boolean | null>(null)
  const enLigne = simulation ?? reseauReel

  // Affiche « De retour en ligne » pendant 2,5 s quand la connexion revient.
  const [retour, setRetour] = useState(false)
  const [etaitHorsLigne, setEtaitHorsLigne] = useState(!enLigne)
  useEffect(() => {
    if (!enLigne) {
      setEtaitHorsLigne(true)
      return
    }
    if (etaitHorsLigne) {
      setRetour(true)
      setEtaitHorsLigne(false)
      const t = setTimeout(() => setRetour(false), 2500)
      return () => clearTimeout(t)
    }
  }, [enLigne, etaitHorsLigne])

  return (
    <div className="max-w-sm">
      <button onClick={() => setSimulation(!enLigne)} className="mb-3 rounded-full bg-violet-500/10 px-4 py-1.5">
        {enLigne ? '✈️ Simuler hors ligne' : '📶 Simuler le retour du réseau'}
      </button>

      {/* Un faux écran de téléphone */}
      <div className="relative h-72 overflow-hidden rounded-[2rem] border-8 border-slate-800 bg-slate-50 text-slate-900">
        <div className="space-y-2 p-4 pt-12">
          {['🍎 Pommes', '🥖 Baguette', '🧀 Comté'].map((a) => (
            <div key={a} className="rounded-xl bg-white p-3 shadow-sm">
              {a}
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 top-2 flex justify-center" role="status" aria-live="polite">
          <AnimatePresence mode="wait">
            {!enLigne && (
              <motion.div
                key="hors-ligne"
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -40, opacity: 0 }}
                className="rounded-full bg-slate-800 px-4 py-1.5 text-sm text-white shadow-lg"
              >
                ✈️ Hors ligne · tes modifications sont gardées
              </motion.div>
            )}
            {enLigne && retour && (
              <motion.div
                key="retour"
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -40, opacity: 0 }}
                className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm text-white shadow-lg"
              >
                📶 De retour en ligne · synchronisé ✓
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-2 text-sm opacity-70">Remarque : la liste reste utilisable. Être hors ligne n'est pas une erreur.</p>
    </div>
  )
}

// 🧪 Défis
// 1. Coupe vraiment le réseau dans les outils du navigateur (onglet Réseau → Hors ligne).
// 2. Ajoute une légère désaturation (filter: grayscale(.3)) aux images quand on est hors ligne.
