import { useState } from 'react'

// Two synchronized fields: the state lives in the common parent.
function TemperatureInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <label style={{ display: 'block', margin: '6px 0' }}>
      {label}:{' '}
      <input type="number" value={Math.round(value * 10) / 10} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

function Verdict({ celsius }: { celsius: number }) {
  if (celsius >= 100) return <p>💨 The water is boiling!</p>
  if (celsius <= 0) return <p>🧊 The water freezes.</p>
  return <p>💧 The water is liquid.</p>
}

export default function LiftingStateUp() {
  // A single source of truth: the temperature in °C.
  const [celsius, setCelsius] = useState(20)

  return (
    <div>
      <TemperatureInput label="Celsius" value={celsius} onChange={setCelsius} />
      <TemperatureInput
        label="Fahrenheit"
        value={(celsius * 9) / 5 + 32}
        onChange={(f) => setCelsius(((f - 32) * 5) / 9)}
      />
      <Verdict celsius={celsius} />
    </div>
  )
}

// 🧪 Challenges
// 1. Add a third field in Kelvin (K = °C + 273.15).
// 2. Why don't we also store Fahrenheit in a second state?
//    (Hint: what would happen if the two states got out of sync?)
