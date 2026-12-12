import type { ReactNode } from 'react'
import { useTextes } from '../i18n.ts'
import { useTheme, type ChoixTheme } from '../theme.ts'

// Icônes dessinées sur une grille de 8 × 8 pixels.
const ICONES: Record<ChoixTheme, ReactNode> = {
  clair: <path d="M3 0h2v1H3zM3 7h2v1H3zM0 3h1v2H0zM7 3h1v2H7zM2 2h4v4H2z" />,
  systeme: <path d="M0 1h8v5H0zM1 2v3h6V2zM3 6h2v1h1v1H2V7h1z" />,
  sombre: <path d="M3 0h3v1H4v1H3v4h1v1h2v1H3V7H2V6H1V2h1V1h1z" />,
}

export function BoutonTheme() {
  const t = useTextes()
  const [choix, setChoix] = useTheme()
  const options: ChoixTheme[] = ['clair', 'systeme', 'sombre']
  return (
    <div className="pg-selecteur" role="radiogroup" aria-label={t.theme.aria}>
      {options.map((o) => (
        <button key={o} role="radio" aria-checked={choix === o} title={t.theme[o]} onClick={() => setChoix(o)}>
          <svg viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
            {ICONES[o]}
          </svg>
          <span className="sr-only">{t.theme[o]}</span>
        </button>
      ))}
    </div>
  )
}
