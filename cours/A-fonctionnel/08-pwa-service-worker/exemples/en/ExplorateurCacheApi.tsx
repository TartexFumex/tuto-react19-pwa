import { useEffect, useState } from 'react'

// The Cache API is the one used by service workers (and Workbox).
// It is also available from the page: so we can explore it here.
const CACHE_NAME = 'demo-tuto'

export default function CacheApiExplorer() {
  const [entries, setEntries] = useState<string[]>([])
  const [keys, setKeys] = useState<string[]>([])
  const [read, setRead] = useState<string>('')

  async function refresh() {
    setKeys(await caches.keys())
    const cache = await caches.open(CACHE_NAME)
    const requests = await cache.keys()
    setEntries(requests.map((r) => new URL(r.url).pathname))
  }

  useEffect(() => {
    refresh()
  }, [])

  async function store() {
    const cache = await caches.open(CACHE_NAME)
    const path = `/demo/note-${Date.now() % 10000}.json`
    // We build an HTTP response from scratch and put it in the cache.
    await cache.put(path, Response.json({ text: 'Offline, I am still here!', date: new Date().toISOString() }))
    refresh()
  }

  async function readEntry(path: string) {
    const cache = await caches.open(CACHE_NAME)
    const response = await cache.match(path)
    setRead(response ? JSON.stringify(await response.json(), null, 2) : 'Not found')
  }

  async function remove() {
    await caches.delete(CACHE_NAME)
    setRead('')
    refresh()
  }

  return (
    <div>
      <p style={{ fontSize: 13 }}>Existing caches on this origin: {keys.length ? keys.join(', ') : 'none'}</p>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={store}>➕ Put a response in the cache</button>
        <button onClick={remove}>🗑️ Delete the "{CACHE_NAME}" cache</button>
      </div>
      <ul>
        {entries.map((e) => (
          <li key={e}>
            <button onClick={() => readEntry(e)}>📄 {e}</button>
          </li>
        ))}
      </ul>
      {read && <pre style={{ background: '#0001', padding: 8, borderRadius: 8 }}>{read}</pre>}
      <p style={{ fontSize: 13 }}>
        👀 Open the browser tools, <strong>Application → Cache Storage</strong> tab, to see the cache.
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Add a button that caches the result of a real fetch('/') with cache.add('/').
// 2. Go offline in the browser tools: can you still read your entries?
