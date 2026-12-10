import { useMemo } from 'react'

const COULEURS = ['#ffcc00', '#4cd97b', '#49c6ff', '#ff8bd1', '#ff5d5d', '#f4ecd8']

// 80 « pixels » animés en CSS (voir .pg-confetti dans styles.css).
// Avec prefers-reduced-motion, l'animation est désactivée par le CSS.
export function Confettis() {
  const morceaux = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => ({
        gauche: Math.random() * 100,
        delai: Math.random() * 0.6,
        duree: 1.8 + Math.random() * 1.4,
        couleur: COULEURS[i % COULEURS.length],
      })),
    [],
  )
  return (
    <div className="pg-confettis" aria-hidden>
      {morceaux.map((m, i) => (
        <span
          key={i}
          className="pg-confetti"
          style={{
            left: `${m.gauche}%`,
            background: m.couleur,
            animationDelay: `${m.delai}s`,
            animationDuration: `${m.duree}s`,
          }}
        />
      ))}
    </div>
  )
}
