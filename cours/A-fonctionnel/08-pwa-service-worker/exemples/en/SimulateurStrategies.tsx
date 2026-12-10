import { useState } from 'react'

type Strategy = 'CacheFirst' | 'NetworkFirst' | 'StaleWhileRevalidate' | 'NetworkOnly' | 'CacheOnly'

interface Step {
  icon: string
  text: string
}

const DESCRIPTIONS: Record<Strategy, string> = {
  CacheFirst: 'Cache first, network as a fallback.',
  NetworkFirst: 'Network first, cache as a fallback.',
  StaleWhileRevalidate: 'Cache right away + update in the background.',
  NetworkOnly: 'Always the network.',
  CacheOnly: 'Always the cache.',
}

export default function StrategySimulator() {
  const [strategy, setStrategy] = useState<Strategy>('StaleWhileRevalidate')
  const [online, setOnline] = useState(true)
  const [serverVersion, setServerVersion] = useState(1)
  const [cache, setCache] = useState<number | null>(null)
  const [steps, setSteps] = useState<Step[]>([])
  const [shown, setShown] = useState<string>('—')

  // Pure simulation: we compute the steps and the new cache state.
  function request() {
    const log: Step[] = []
    let response: number | null = null
    let newCache = cache
    const network = () => {
      if (!online) {
        log.push({ icon: '📡❌', text: 'Network unavailable' })
        return null
      }
      log.push({ icon: '📡', text: `The server answers v${serverVersion}` })
      return serverVersion
    }
    const readCache = () => {
      log.push(cache === null ? { icon: '🗄️❌', text: 'Empty cache' } : { icon: '🗄️', text: `The cache holds v${cache}` })
      return cache
    }

    switch (strategy) {
      case 'CacheFirst':
        response = readCache()
        if (response === null) {
          response = network()
          if (response !== null) newCache = response
        }
        break
      case 'NetworkFirst':
        response = network()
        if (response !== null) newCache = response
        else response = readCache()
        break
      case 'StaleWhileRevalidate': {
        response = readCache()
        const fresh = network()
        if (fresh !== null) {
          newCache = fresh
          log.push({ icon: '🔄', text: `Cache updated in the background (v${fresh}) for next time` })
        }
        if (response === null) response = fresh
        break
      }
      case 'NetworkOnly':
        response = network()
        break
      case 'CacheOnly':
        response = readCache()
        break
    }
    log.push(response === null ? { icon: '💥', text: 'Failure: nothing to display' } : { icon: '✅', text: `Displayed: v${response}` })
    setCache(newCache)
    setSteps(log)
    setShown(response === null ? '💥 error' : `v${response}`)
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {(Object.keys(DESCRIPTIONS) as Strategy[]).map((s) => (
          <button key={s} onClick={() => setStrategy(s)} style={{ fontWeight: s === strategy ? 'bold' : undefined, outline: s === strategy ? '2px solid #6d4aff' : undefined }}>
            {s}
          </button>
        ))}
      </div>
      <p style={{ margin: 0 }}>
        <strong>{strategy}</strong>: {DESCRIPTIONS[strategy]}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
        <Box title="📱 Page" value={shown} />
        <Box title="🗄️ Cache" value={cache === null ? 'empty' : `v${cache}`} />
        <Box title={online ? '🌐 Server' : '🌐 Server (unreachable)'} value={`v${serverVersion}`} greyed={!online} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <button onClick={request}>▶️ Send a request</button>
        <button onClick={() => setOnline(!online)}>{online ? '✈️ Go offline' : '📶 Go back online'}</button>
        <button onClick={() => setServerVersion((v) => v + 1)}>🚀 Publish v{serverVersion + 1} on the server</button>
        <button onClick={() => setCache(null)}>🧹 Clear the cache</button>
      </div>
      <ol>
        {steps.map((e, i) => (
          <li key={i}>
            {e.icon} {e.text}
          </li>
        ))}
      </ol>
    </div>
  )
}

function Box({ title, value, greyed }: { title: string; value: string; greyed?: boolean }) {
  return (
    <div style={{ border: '1px solid #8884', borderRadius: 12, padding: 10, opacity: greyed ? 0.4 : 1 }}>
      <div style={{ fontSize: 13 }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 'bold' }}>{value}</div>
    </div>
  )
}

// 🧪 Challenges (answer before testing!)
// 1. Empty cache, offline, CacheFirst: what is displayed?
// 2. Cache at v1, server at v2, StaleWhileRevalidate: which version do you see on the 1st request? On the 2nd?
// 3. Which strategy would you pick for: a font, a home page, a payment, a profile picture?
