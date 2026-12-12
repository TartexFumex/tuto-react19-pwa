import { useRef, useState } from 'react'

export default function FocusAndRef() {
  const field = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const clicks = useRef(0) // a stored value that isn't displayed
  const [message, setMessage] = useState('')

  return (
    <div>
      <input ref={field} placeholder="I can receive focus" />{' '}
      <button onClick={() => field.current?.focus()}>🎯 Focus</button>{' '}
      <button
        onClick={() => {
          clicks.current++
          setMessage(`Button clicked ${clicks.current} times (the ref doesn't trigger a render, state does)`)
        }}
      >
        Count
      </button>
      <p>{message}</p>
      <div ref={box} style={{ height: 100, overflowY: 'auto', border: '1px solid #ccc', padding: 8 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>
            Line {i + 1}
          </p>
        ))}
      </div>
      <button onClick={() => box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })}>
        ⬇️ Go to bottom
      </button>{' '}
      <button onClick={() => alert(`Box width: ${box.current?.getBoundingClientRect().width.toFixed(0)} px`)}>
        📏 Measure
      </button>
    </div>
  )
}

// 🧪 Challenges
// 1. Automatically focus the field when the component appears (hint: useEffect).
// 2. Replace useRef(0) with a plain variable `let clicks = 0`. Does the counter work? Why?
