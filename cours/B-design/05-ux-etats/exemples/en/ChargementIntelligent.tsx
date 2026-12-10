import { useEffect, useState } from 'react'

// Shows the indicator only if loading lasts longer than `delay`,
// and keeps it at least `minimum` ms once shown: zero flicker.
function useDeferredIndicator(pending: boolean, delay = 300, minimum = 500) {
  const [visible, setVisible] = useState(false)
  const [since, setSince] = useState(0)

  useEffect(() => {
    if (pending && !visible) {
      const t = setTimeout(() => {
        setVisible(true)
        setSince(Date.now())
      }, delay)
      return () => clearTimeout(t)
    }
    if (!pending && visible) {
      const remaining = Math.max(0, minimum - (Date.now() - since))
      const t = setTimeout(() => setVisible(false), remaining)
      return () => clearTimeout(t)
    }
  }, [pending, visible, since, delay, minimum])

  return visible
}

function Spinner() {
  return <span className="inline-block size-5 animate-spin rounded-full border-2 border-violet-600 border-t-transparent align-middle" />
}

export default function ChargementIntelligent() {
  const [duration, setDuration] = useState(120)
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState(0)
  const smart = useDeferredIndicator(pending)

  function load() {
    setPending(true)
    setTimeout(() => {
      setPending(false)
      setResult((r) => r + 1)
    }, duration)
  }

  return (
    <div className="space-y-4">
      <label className="block">
        Simulated request duration: <strong>{duration} ms</strong>
        <input type="range" min={50} max={3000} step={50} value={duration} onChange={(e) => setDuration(+e.target.value)} className="block w-full max-w-sm" />
      </label>
      <button onClick={load} disabled={pending} className="rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white disabled:opacity-50">
        Load
      </button>
      <div className="grid max-w-md grid-cols-2 gap-3">
        <div className="rounded-xl bg-rose-500/10 p-3">
          <h3 className="text-sm font-bold">😵 Naive</h3>
          <div className="mt-2 h-8">{pending ? <Spinner /> : `Result #${result}`}</div>
        </div>
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <h3 className="text-sm font-bold">😌 Deferred</h3>
          <div className="mt-2 h-8">{smart ? <Spinner /> : `Result #${result}`}</div>
        </div>
      </div>
      <p className="text-sm opacity-70">
        Try 120 ms: the naive spinner flickers, the deferred one doesn't even show. Try 400 ms: the deferred one appears
        and stays visible long enough to be read.
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Replace the deferred mode's spinner with a skeleton.
// 2. While loading, keep the old result displayed and dim it (opacity) instead of replacing it.
