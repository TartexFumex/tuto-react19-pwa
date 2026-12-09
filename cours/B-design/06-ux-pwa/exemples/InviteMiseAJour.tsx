import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

// Dans une vraie PWA, ces deux booléens viennent de useRegisterSW() :
//   const { needRefresh: [majDispo, setMajDispo], offlineReady: [pret, setPret], updateServiceWorker } = useRegisterSW()
// Ici, on les simule pour travailler le design.
export default function InviteMiseAJour() {
  const [majDispo, setMajDispo] = useState(false)
  const [pretHorsLigne, setPretHorsLigne] = useState(false)
  const [miseAJour, setMiseAJour] = useState(false)

  function mettreAJour() {
    setMiseAJour(true)
    // updateServiceWorker() active le nouveau SW puis recharge la page.
    setTimeout(() => {
      setMiseAJour(false)
      setMajDispo(false)
    }, 1200)
  }

  return (
    <div className="max-w-sm">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setPretHorsLigne(true)} className="rounded-full bg-violet-500/10 px-3 py-1">
          Simuler « prête hors ligne »
        </button>
        <button onClick={() => setMajDispo(true)} className="rounded-full bg-violet-500/10 px-3 py-1">
          Simuler une nouvelle version
        </button>
      </div>

      <div className="relative mt-3 h-64 overflow-hidden rounded-[2rem] border-8 border-slate-800 bg-slate-50">
        <div className="space-y-2 p-4 text-slate-900">
          <div className="h-6 w-1/2 rounded bg-slate-200" />
          <div className="h-12 rounded-xl bg-white shadow-sm" />
          <div className="h-12 rounded-xl bg-white shadow-sm" />
        </div>
        <div className="absolute inset-x-3 bottom-3 space-y-2" aria-live="polite">
          <AnimatePresence>
            {pretHorsLigne && (
              <motion.div
                key="pret"
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 80, opacity: 0 }}
                onAnimationComplete={() => setTimeout(() => setPretHorsLigne(false), 2000)}
                className="rounded-2xl bg-slate-800 p-3 text-sm text-white shadow-xl"
              >
                ✅ Prête à fonctionner hors ligne
              </motion.div>
            )}
            {majDispo && (
              <motion.div
                key="maj"
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 80, opacity: 0 }}
                className="flex items-center gap-3 rounded-2xl bg-violet-600 p-3 text-white shadow-xl"
              >
                <span className="text-2xl">✨</span>
                <p className="flex-1 text-sm">
                  <strong>Nouvelle version</strong>
                  <br />
                  Mets à jour quand tu veux.
                </p>
                <button onClick={() => setMajDispo(false)} className="h-11 rounded-full px-3 text-sm opacity-80">
                  Plus tard
                </button>
                <button onClick={mettreAJour} disabled={miseAJour} className="h-11 rounded-full bg-white px-4 text-sm font-semibold text-violet-700">
                  {miseAJour ? '…' : 'Mettre à jour'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute une ligne "Nouveautés : …" dans la carte (en lisant un petit changelog).
// 2. Le projet final utilise le vrai useRegisterSW : retrouve ce composant dans projet-final/src.
