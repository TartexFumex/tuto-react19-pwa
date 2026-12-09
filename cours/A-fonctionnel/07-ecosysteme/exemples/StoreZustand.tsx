import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Preferences {
  taillePolice: number
  emoji: string
  agrandir: () => void
  reduire: () => void
  choisirEmoji: (e: string) => void
}

// Le store vit en dehors des composants : aucun Provider nécessaire.
const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      taillePolice: 16,
      emoji: '🦊',
      agrandir: () => set((s) => ({ taillePolice: Math.min(s.taillePolice + 2, 40) })),
      reduire: () => set((s) => ({ taillePolice: Math.max(s.taillePolice - 2, 10) })),
      choisirEmoji: (emoji) => set({ emoji }),
    }),
    { name: 'demo-preferences' },
  ),
)

// Chaque composant ne sélectionne QUE ce dont il a besoin.
function Apercu() {
  const taille = usePreferences((s) => s.taillePolice)
  const emoji = usePreferences((s) => s.emoji)
  return <p style={{ fontSize: taille }}>{emoji} Bonjour !</p>
}

function Reglages() {
  const agrandir = usePreferences((s) => s.agrandir)
  const reduire = usePreferences((s) => s.reduire)
  const choisirEmoji = usePreferences((s) => s.choisirEmoji)
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={reduire}>A−</button>
      <button onClick={agrandir}>A+</button>
      {['🦊', '🐼', '🐙', '🦄'].map((e) => (
        <button key={e} onClick={() => choisirEmoji(e)}>
          {e}
        </button>
      ))}
    </div>
  )
}

// Deux composants éloignés partagent le même état sans se passer de props.
export default function StoreZustand() {
  return (
    <div>
      <Reglages />
      <Apercu />
      <p style={{ fontSize: 13 }}>Recharge la page : tes préférences sont conservées (middleware persist).</p>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute une préférence "gras: boolean" avec une action pour la basculer.
// 2. On peut lire le store hors de React : essaie usePreferences.getState().agrandir() dans un setTimeout.
