import { useEffect, useRef, useState } from 'react'

export default function Stopwatch() {
  const [running, setRunning] = useState(false)
  const [hundredths, setHundredths] = useState(0)
  const [laps, setLaps] = useState<number[]>([])
  const renderCount = useRef(0)
  renderCount.current++ // ⚠️ for the demo only: avoid writing a ref during render

  // The effect starts a timer when running becomes true,
  // and the cleanup stops it when running goes back to false (or on unmount).
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setHundredths((c) => c + 1), 10)
    return () => clearInterval(id)
  }, [running])

  // Another effect: keep the tab title in sync.
  useEffect(() => {
    const before = document.title
    document.title = running ? `⏱️ ${format(hundredths)}` : before
    return () => {
      document.title = before
    }
  }, [running, hundredths])

  return (
    <div>
      <p style={{ fontSize: 48, fontVariantNumeric: 'tabular-nums', margin: 0 }}>{format(hundredths)}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => setRunning(!running)}>{running ? '⏸ Pause' : '▶️ Start'}</button>
        <button onClick={() => setLaps([hundredths, ...laps])} disabled={!running}>
          🏁 Lap
        </button>
        <button
          onClick={() => {
            setRunning(false)
            setHundredths(0)
            setLaps([])
          }}
        >
          ↺ Reset
        </button>
      </div>
      <ol>
        {laps.map((t, i) => (
          <li key={laps.length - i}>{format(t)}</li>
        ))}
      </ol>
      <small>Renders since mount: {renderCount.current}</small>
    </div>
  )
}

function format(c: number) {
  const s = Math.floor(c / 100)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`
}

// 🧪 Challenges
// 1. Delete the `return () => clearInterval(id)` line, then click Start/Pause several times.
//    What happens? Why is the cleanup essential?
// 2. Look at the browser tab title while the stopwatch is running.
