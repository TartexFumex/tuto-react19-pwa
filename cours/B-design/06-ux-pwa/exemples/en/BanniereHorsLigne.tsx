import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, useSyncExternalStore } from 'react'

function subscribe(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

export default function BanniereHorsLigne() {
  const realNetwork = useSyncExternalStore(subscribe, () => navigator.onLine)
  const [simulation, setSimulation] = useState<boolean | null>(null)
  const online = simulation ?? realNetwork

  // Shows "Back online" for 2.5 s when the connection returns.
  const [back, setBack] = useState(false)
  const [wasOffline, setWasOffline] = useState(!online)
  useEffect(() => {
    if (!online) {
      setWasOffline(true)
      return
    }
    if (wasOffline) {
      setBack(true)
      setWasOffline(false)
      const t = setTimeout(() => setBack(false), 2500)
      return () => clearTimeout(t)
    }
  }, [online, wasOffline])

  return (
    <div className="max-w-sm">
      <button onClick={() => setSimulation(!online)} className="mb-3 rounded-full bg-violet-500/10 px-4 py-1.5">
        {online ? '✈️ Simulate offline' : '📶 Simulate the network coming back'}
      </button>

      {/* A fake phone screen */}
      <div className="relative h-72 overflow-hidden rounded-[2rem] border-8 border-slate-800 bg-slate-50 text-slate-900">
        <div className="space-y-2 p-4 pt-12">
          {['🍎 Apples', '🥖 Baguette', '🧀 Cheddar'].map((a) => (
            <div key={a} className="rounded-xl bg-white p-3 shadow-sm">
              {a}
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 top-2 flex justify-center" role="status" aria-live="polite">
          <AnimatePresence mode="wait">
            {!online && (
              <motion.div
                key="offline"
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -40, opacity: 0 }}
                className="rounded-full bg-slate-800 px-4 py-1.5 text-sm text-white shadow-lg"
              >
                ✈️ Offline · your changes are kept
              </motion.div>
            )}
            {online && back && (
              <motion.div
                key="back"
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -40, opacity: 0 }}
                className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm text-white shadow-lg"
              >
                📶 Back online · synced ✓
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-2 text-sm opacity-70">Notice: the list stays usable. Being offline is not an error.</p>
    </div>
  )
}

// 🧪 Challenges
// 1. Really cut the network in the browser tools (Network tab → Offline).
// 2. Add a slight desaturation (filter: grayscale(.3)) to images when offline.
