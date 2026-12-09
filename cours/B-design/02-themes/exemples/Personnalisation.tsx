import { useEffect, useState, type CSSProperties } from 'react'

interface Preferences {
  teinte: number
  arrondi: number
  taille: number
  densite: 'compacte' | 'confortable'
}

const DEFAUT: Preferences = { teinte: 285, arrondi: 16, taille: 16, densite: 'confortable' }

export default function Personnalisation() {
  const [prefs, setPrefs] = useState<Preferences>(() => {
    const brut = localStorage.getItem('demo-personnalisation')
    return brut ? { ...DEFAUT, ...JSON.parse(brut) } : DEFAUT
  })
  useEffect(() => localStorage.setItem('demo-personnalisation', JSON.stringify(prefs)), [prefs])

  const maj = <K extends keyof Preferences>(cle: K, valeur: Preferences[K]) => setPrefs((p) => ({ ...p, [cle]: valeur }))

  const tokens = {
    '--accent': `oklch(60% 0.2 ${prefs.teinte})`,
    // color-mix : un fond teinté dérivé de l'accent, sans nouvelle couleur à choisir
    '--accent-fond': `color-mix(in oklab, var(--accent) 15%, transparent)`,
    '--rayon': `${prefs.arrondi}px`,
    '--espace': prefs.densite === 'compacte' ? '6px' : '14px',
    fontSize: prefs.taille,
  } as CSSProperties

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
      <form style={{ display: 'grid', gap: 10 }} onSubmit={(e) => e.preventDefault()}>
        <label>
          🎨 Teinte ({prefs.teinte}°)
          <input type="range" min={0} max={360} value={prefs.teinte} onChange={(e) => maj('teinte', +e.target.value)} style={{ width: '100%', accentColor: `oklch(60% 0.2 ${prefs.teinte})` }} />
        </label>
        <label>
          ⬜ Arrondi ({prefs.arrondi}px)
          <input type="range" min={0} max={32} value={prefs.arrondi} onChange={(e) => maj('arrondi', +e.target.value)} style={{ width: '100%' }} />
        </label>
        <label>
          🔠 Taille du texte ({prefs.taille}px)
          <input type="range" min={12} max={22} value={prefs.taille} onChange={(e) => maj('taille', +e.target.value)} style={{ width: '100%' }} />
        </label>
        <label>
          📏 Densité{' '}
          <select value={prefs.densite} onChange={(e) => maj('densite', e.target.value as Preferences['densite'])}>
            <option value="compacte">Compacte</option>
            <option value="confortable">Confortable</option>
          </select>
        </label>
        <button type="button" onClick={() => setPrefs(DEFAUT)}>
          Réinitialiser
        </button>
      </form>

      <div style={tokens}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 'var(--espace)' }}>
          {['🍎 Pommes', '🥖 Baguette', '🧀 Comté'].map((a) => (
            <li key={a} style={{ padding: 'var(--espace)', borderRadius: 'var(--rayon)', background: 'var(--accent-fond)', display: 'flex', justifyContent: 'space-between', transition: 'all .3s' }}>
              {a}
              <span style={{ color: 'var(--accent)', fontWeight: 700 }}>✓</span>
            </li>
          ))}
        </ul>
        <button style={{ marginTop: 'var(--espace)', background: 'var(--accent)', color: 'white', border: 0, borderRadius: 'var(--rayon)', padding: 'var(--espace) 20px', transition: 'all .3s' }}>
          Valider la liste
        </button>
      </div>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute une préférence "police" (système, serif, arrondie).
// 2. Recharge la page : tes préférences sont conservées.
