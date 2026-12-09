import { useState, useSyncExternalStore, type CSSProperties } from 'react'

type Choix = 'clair' | 'sombre' | 'systeme'

// Les tokens de chaque thème. Les composants ne connaissent que les noms.
const THEMES = {
  clair: { '--fond': '#ffffff', '--surface': '#f4f2ff', '--texte': '#1e1b3a', '--doux': '#6b6890', '--accent': '#6d4aff', colorScheme: 'light' },
  sombre: { '--fond': '#0f0d1f', '--surface': '#1f1b3a', '--texte': '#ece9ff', '--doux': '#a29fc4', '--accent': '#9d8bff', colorScheme: 'dark' },
} as const

// S'abonner à la préférence du système avec useSyncExternalStore.
const requete = matchMedia('(prefers-color-scheme: dark)')
function useSystemeSombre() {
  return useSyncExternalStore(
    (rappel) => {
      requete.addEventListener('change', rappel)
      return () => requete.removeEventListener('change', rappel)
    },
    () => requete.matches,
  )
}

export default function ThemeClairSombre() {
  const [choix, setChoix] = useState<Choix>('systeme')
  const systemeSombre = useSystemeSombre()
  const effectif = choix === 'systeme' ? (systemeSombre ? 'sombre' : 'clair') : choix

  return (
    // On applique le thème sur ce conteneur seulement, pour la démo.
    <div
      style={{
        ...(THEMES[effectif] as unknown as CSSProperties),
        background: 'var(--fond)',
        color: 'var(--texte)',
        padding: 20,
        borderRadius: 16,
        transition: 'background-color .4s, color .4s',
      }}
    >
      <div role="radiogroup" aria-label="Thème" style={{ display: 'inline-flex', gap: 4, padding: 4, borderRadius: 999, background: 'var(--surface)' }}>
        {(['clair', 'systeme', 'sombre'] as const).map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={choix === c}
            onClick={() => setChoix(c)}
            style={{
              border: 0,
              borderRadius: 999,
              padding: '6px 14px',
              background: choix === c ? 'var(--accent)' : 'transparent',
              color: choix === c ? 'white' : 'var(--texte)',
              transition: 'background-color .2s',
            }}
          >
            {{ clair: '☀️ Clair', systeme: '💻 Système', sombre: '🌙 Sombre' }[c]}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: 'var(--surface)' }}>
        <h3 style={{ marginTop: 0 }}>Carte d'exemple</h3>
        <p style={{ color: 'var(--doux)' }}>
          Thème effectif : <strong>{effectif}</strong> (système : {systemeSombre ? 'sombre' : 'clair'})
        </p>
        <input placeholder="Les champs suivent color-scheme" />{' '}
        <button style={{ background: 'var(--accent)', color: 'white', border: 0, borderRadius: 8, padding: '6px 12px' }}>Action</button>
      </div>
    </div>
  )
}

// 🧪 Défis
// 1. Choisis "Système", puis change le thème de ton système d'exploitation : la carte suit en direct.
// 2. Mémorise le choix dans localStorage (inspire-toi du hook useTheme de la leçon).
// 3. Ajoute un troisième thème "sépia" (fond #f4ecd8, texte #5b4636).
