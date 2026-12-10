import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

// In a real PWA, these two booleans come from useRegisterSW():
//   const { needRefresh: [updateAvailable, setUpdateAvailable], offlineReady: [ready, setReady], updateServiceWorker } = useRegisterSW()
// Here we simulate them to work on the design.
export default function InviteMiseAJour() {
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [offlineReady, setOfflineReady] = useState(false)
  const [updating, setUpdating] = useState(false)

  function update() {
    setUpdating(true)
    // updateServiceWorker() activates the new SW then reloads the page.
    setTimeout(() => {
      setUpdating(false)
      setUpdateAvailable(false)
    }, 1200)
  }

  return (
    <div className="max-w-sm">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setOfflineReady(true)} className="rounded-full bg-violet-500/10 px-3 py-1">
          Simulate "ready offline"
        </button>
        <button onClick={() => setUpdateAvailable(true)} className="rounded-full bg-violet-500/10 px-3 py-1">
          Simulate a new version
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
            {offlineReady && (
              <motion.div
                key="ready"
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 80, opacity: 0 }}
                onAnimationComplete={() => setTimeout(() => setOfflineReady(false), 2000)}
                className="rounded-2xl bg-slate-800 p-3 text-sm text-white shadow-xl"
              >
                ✅ Ready to work offline
              </motion.div>
            )}
            {updateAvailable && (
              <motion.div
                key="update"
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 80, opacity: 0 }}
                className="flex items-center gap-3 rounded-2xl bg-violet-600 p-3 text-white shadow-xl"
              >
                <span className="text-2xl">✨</span>
                <p className="flex-1 text-sm">
                  <strong>New version</strong>
                  <br />
                  Update whenever you like.
                </p>
                <button onClick={() => setUpdateAvailable(false)} className="h-11 rounded-full px-3 text-sm opacity-80">
                  Later
                </button>
                <button onClick={update} disabled={updating} className="h-11 rounded-full bg-white px-4 text-sm font-semibold text-violet-700">
                  {updating ? '…' : 'Update'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// 🧪 Challenges
// 1. Add a "What's new: …" line in the card (reading a small changelog).
// 2. The final project uses the real useRegisterSW: find this component in projet-final/src.
