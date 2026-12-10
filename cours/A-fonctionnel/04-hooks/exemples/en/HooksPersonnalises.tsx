import { useEffect, useState, useSyncExternalStore } from 'react'

// 1) State that survives a page reload.
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const raw = localStorage.getItem(key)
    return raw !== null ? (JSON.parse(raw) as T) : initial
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue] as const
}

// 2) Knowing whether the device is online: the foundation of an offline-first PWA!
// useSyncExternalStore subscribes to an external source and reads its value.
function subscribe(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}
function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}

// 3) Delaying a value (to avoid a request on every keystroke).
function useDebounce<T>(value: T, delay = 400) {
  const [delayed, setDelayed] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDelayed(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return delayed
}

export default function CustomHooks() {
  const [username, setUsername] = useLocalStorage('demo-pseudo', '')
  const online = useOnline()
  const stableUsername = useDebounce(username)

  return (
    <div>
      <p>
        Network: <strong>{online ? '🟢 online' : '🔴 offline'}</strong>
      </p>
      <p style={{ fontSize: 13 }}>
        Tip: in the developer tools (Network tab), choose "Offline" to test.
      </p>
      <label>
        Username (saved in localStorage):{' '}
        <input value={username} onChange={(e) => setUsername(e.target.value)} />
      </label>
      <p>"Debounced" value (updated 400 ms after the last keystroke): {stableUsername}</p>
      <p style={{ fontSize: 13 }}>Reload the page: your username is still there.</p>
    </div>
  )
}

// 🧪 Challenges
// 1. Create a useCounter(initial) hook that returns { value, increment, decrement }.
// 2. Create a useWindowSize() hook that returns { width, height } and updates on resize.
