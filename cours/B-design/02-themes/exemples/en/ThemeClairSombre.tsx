import { useState, useSyncExternalStore, type CSSProperties } from 'react'

type Choice = 'light' | 'dark' | 'system'

// The tokens of each theme. Components only know the names.
const THEMES = {
  light: { '--background': '#ffffff', '--surface': '#f4f2ff', '--text': '#1e1b3a', '--muted': '#6b6890', '--accent': '#6d4aff', colorScheme: 'light' },
  dark: { '--background': '#0f0d1f', '--surface': '#1f1b3a', '--text': '#ece9ff', '--muted': '#a29fc4', '--accent': '#9d8bff', colorScheme: 'dark' },
} as const

// Subscribing to the system preference with useSyncExternalStore.
const query = matchMedia('(prefers-color-scheme: dark)')
function useSystemDark() {
  return useSyncExternalStore(
    (callback) => {
      query.addEventListener('change', callback)
      return () => query.removeEventListener('change', callback)
    },
    () => query.matches,
  )
}

export default function LightDarkTheme() {
  const [choice, setChoice] = useState<Choice>('system')
  const systemDark = useSystemDark()
  const effective = choice === 'system' ? (systemDark ? 'dark' : 'light') : choice

  return (
    // We apply the theme to this container only, for the demo.
    <div
      style={{
        ...(THEMES[effective] as unknown as CSSProperties),
        background: 'var(--background)',
        color: 'var(--text)',
        padding: 20,
        borderRadius: 16,
        transition: 'background-color .4s, color .4s',
      }}
    >
      <div role="radiogroup" aria-label="Theme" style={{ display: 'inline-flex', gap: 4, padding: 4, borderRadius: 999, background: 'var(--surface)' }}>
        {(['light', 'system', 'dark'] as const).map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={choice === c}
            onClick={() => setChoice(c)}
            style={{
              border: 0,
              borderRadius: 999,
              padding: '6px 14px',
              background: choice === c ? 'var(--accent)' : 'transparent',
              color: choice === c ? 'white' : 'var(--text)',
              transition: 'background-color .2s',
            }}
          >
            {{ light: '☀️ Light', system: '💻 System', dark: '🌙 Dark' }[c]}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: 'var(--surface)' }}>
        <h3 style={{ marginTop: 0 }}>Sample card</h3>
        <p style={{ color: 'var(--muted)' }}>
          Effective theme: <strong>{effective}</strong> (system: {systemDark ? 'dark' : 'light'})
        </p>
        <input placeholder="Fields follow color-scheme" />{' '}
        <button style={{ background: 'var(--accent)', color: 'white', border: 0, borderRadius: 8, padding: '6px 12px' }}>Action</button>
      </div>
    </div>
  )
}

// 🧪 Challenges
// 1. Choose "System", then change your operating system's theme: the card follows live.
// 2. Remember the choice in localStorage (take inspiration from the lesson's useTheme hook).
// 3. Add a third "sepia" theme (background #f4ecd8, text #5b4636).
