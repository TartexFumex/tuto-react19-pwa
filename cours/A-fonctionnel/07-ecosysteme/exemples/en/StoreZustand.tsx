import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Preferences {
  fontSize: number
  emoji: string
  enlarge: () => void
  shrink: () => void
  pickEmoji: (e: string) => void
}

// The store lives outside of components: no Provider needed.
const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      fontSize: 16,
      emoji: '🦊',
      enlarge: () => set((s) => ({ fontSize: Math.min(s.fontSize + 2, 40) })),
      shrink: () => set((s) => ({ fontSize: Math.max(s.fontSize - 2, 10) })),
      pickEmoji: (emoji) => set({ emoji }),
    }),
    { name: 'demo-preferences-en' },
  ),
)

// Each component selects ONLY what it needs.
function Preview() {
  const size = usePreferences((s) => s.fontSize)
  const emoji = usePreferences((s) => s.emoji)
  return <p style={{ fontSize: size }}>{emoji} Hello!</p>
}

function Settings() {
  const enlarge = usePreferences((s) => s.enlarge)
  const shrink = usePreferences((s) => s.shrink)
  const pickEmoji = usePreferences((s) => s.pickEmoji)
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={shrink}>A−</button>
      <button onClick={enlarge}>A+</button>
      {['🦊', '🐼', '🐙', '🦄'].map((e) => (
        <button key={e} onClick={() => pickEmoji(e)}>
          {e}
        </button>
      ))}
    </div>
  )
}

// Two distant components share the same state without passing props.
export default function ZustandStore() {
  return (
    <div>
      <Settings />
      <Preview />
      <p style={{ fontSize: 13 }}>Reload the page: your preferences are kept (persist middleware).</p>
    </div>
  )
}

// 🧪 Challenges
// 1. Add a "bold: boolean" preference with an action to toggle it.
// 2. You can read the store outside of React: try usePreferences.getState().enlarge() in a setTimeout.
