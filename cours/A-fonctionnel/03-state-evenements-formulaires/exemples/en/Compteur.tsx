import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)
  const [step, setStep] = useState(1)

  return (
    <div>
      <p style={{ fontSize: 48, margin: 0 }}>{count}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => setCount(count - step)}>− {step}</button>
        <button onClick={() => setCount(count + step)}>+ {step}</button>
        <button
          onClick={() => {
            // Updater form: each call starts from the most recent value.
            setCount((c) => c + 1)
            setCount((c) => c + 1)
            setCount((c) => c + 1)
          }}
        >
          +3 at once
        </button>
        <button onClick={() => setCount(0)} disabled={count === 0}>
          Reset
        </button>
      </div>
      <label style={{ display: 'block', marginTop: 12 }}>
        Step:{' '}
        <input
          type="number"
          min={1}
          value={step}
          onChange={(e) => setStep(Number(e.target.value) || 1)}
          style={{ width: 70 }}
        />
      </label>
    </div>
  )
}

// 🧪 Challenges
// 1. In the "+3 at once" button, replace the three calls with setCount(count + 1).
//    How much does it add now? Why?
// 2. Prevent the counter from going below 0.
// 3. Show the text in red when the count is negative.
