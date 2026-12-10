import { useEffect, useState, type CSSProperties } from 'react'

interface Preferences {
  hue: number
  radius: number
  size: number
  density: 'compact' | 'comfortable'
}

const DEFAULT: Preferences = { hue: 285, radius: 16, size: 16, density: 'comfortable' }

export default function Customization() {
  const [prefs, setPrefs] = useState<Preferences>(() => {
    const raw = localStorage.getItem('demo-customization')
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT
  })
  useEffect(() => localStorage.setItem('demo-customization', JSON.stringify(prefs)), [prefs])

  const update = <K extends keyof Preferences>(key: K, value: Preferences[K]) => setPrefs((p) => ({ ...p, [key]: value }))

  const tokens = {
    '--accent': `oklch(60% 0.2 ${prefs.hue})`,
    // color-mix: a tinted background derived from the accent, no new color to choose
    '--accent-bg': `color-mix(in oklab, var(--accent) 15%, transparent)`,
    '--radius': `${prefs.radius}px`,
    '--space': prefs.density === 'compact' ? '6px' : '14px',
    fontSize: prefs.size,
  } as CSSProperties

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
      <form style={{ display: 'grid', gap: 10 }} onSubmit={(e) => e.preventDefault()}>
        <label>
          🎨 Hue ({prefs.hue}°)
          <input type="range" min={0} max={360} value={prefs.hue} onChange={(e) => update('hue', +e.target.value)} style={{ width: '100%', accentColor: `oklch(60% 0.2 ${prefs.hue})` }} />
        </label>
        <label>
          ⬜ Radius ({prefs.radius}px)
          <input type="range" min={0} max={32} value={prefs.radius} onChange={(e) => update('radius', +e.target.value)} style={{ width: '100%' }} />
        </label>
        <label>
          🔠 Text size ({prefs.size}px)
          <input type="range" min={12} max={22} value={prefs.size} onChange={(e) => update('size', +e.target.value)} style={{ width: '100%' }} />
        </label>
        <label>
          📏 Density{' '}
          <select value={prefs.density} onChange={(e) => update('density', e.target.value as Preferences['density'])}>
            <option value="compact">Compact</option>
            <option value="comfortable">Comfortable</option>
          </select>
        </label>
        <button type="button" onClick={() => setPrefs(DEFAULT)}>
          Reset
        </button>
      </form>

      <div style={tokens}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 'var(--space)' }}>
          {['🍎 Apples', '🥖 Baguette', '🧀 Cheddar'].map((a) => (
            <li key={a} style={{ padding: 'var(--space)', borderRadius: 'var(--radius)', background: 'var(--accent-bg)', display: 'flex', justifyContent: 'space-between', transition: 'all .3s' }}>
              {a}
              <span style={{ color: 'var(--accent)', fontWeight: 700 }}>✓</span>
            </li>
          ))}
        </ul>
        <button style={{ marginTop: 'var(--space)', background: 'var(--accent)', color: 'white', border: 0, borderRadius: 'var(--radius)', padding: 'var(--space) 20px', transition: 'all .3s' }}>
          Confirm the list
        </button>
      </div>
    </div>
  )
}

// 🧪 Challenges
// 1. Add a "font" preference (system, serif, rounded).
// 2. Reload the page: your preferences are kept.
