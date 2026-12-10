import { useEffect, useState } from 'react'

const FRUITS = ['Apple', 'Apricot', 'Banana', 'Blackberry', 'Blueberry', 'Cherry', 'Grape', 'Kiwi', 'Lemon', 'Mango', 'Melon', 'Orange', 'Peach', 'Pear', 'Pineapple', 'Plum']

// A fake API: answers after a random delay and respects AbortSignal.
function search(text: string, signal: AbortSignal): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const delay = 200 + Math.random() * 800
    const t = setTimeout(
      () => resolve(FRUITS.filter((f) => f.toLowerCase().includes(text.toLowerCase()))),
      delay,
    )
    signal.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}

export default function SearchWithEffect() {
  const [text, setText] = useState('')
  const [results, setResults] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!text) {
      setResults([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    search(text, controller.signal)
      .then((r) => {
        setResults(r)
        setLoading(false)
      })
      .catch(() => {}) // request aborted: ignore it
    // If `text` changes before the answer arrives, we abort the old request.
    // Without this, a slow answer could overwrite a more recent one!
    return () => controller.abort()
  }, [text])

  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder='Type "an" or "pe"…' />
      {loading && <span> ⏳</span>}
      <ul>
        {results.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  )
}

// 🧪 Challenges
// 1. Delete `return () => controller.abort()`, then quickly type "p", "pe", "pea".
//    Do the displayed results always match the text? (This is a "race condition".)
// 2. Show "No results" only when the search has finished and is empty.
