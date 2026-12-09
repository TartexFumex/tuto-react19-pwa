import { useTheme, type ChoixTheme } from '../theme.ts'

const OPTIONS: { valeur: ChoixTheme; label: string; icone: string }[] = [
  { valeur: 'clair', label: 'Clair', icone: '☀️' },
  { valeur: 'systeme', label: 'Système', icone: '💻' },
  { valeur: 'sombre', label: 'Sombre', icone: '🌙' },
]

export function BoutonTheme() {
  const [choix, setChoix] = useTheme()
  return (
    <div className="pg-theme" role="radiogroup" aria-label="Thème">
      {OPTIONS.map((o) => (
        <button
          key={o.valeur}
          role="radio"
          aria-checked={choix === o.valeur}
          title={o.label}
          onClick={() => setChoix(o.valeur)}
        >
          <span aria-hidden>{o.icone}</span>
          <span className="sr-only">{o.label}</span>
        </button>
      ))}
    </div>
  )
}
