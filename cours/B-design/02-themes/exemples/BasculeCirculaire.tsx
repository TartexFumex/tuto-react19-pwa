import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

// Une bascule de thème avec un cercle qui s'agrandit depuis le bouton,
// grâce à l'API View Transitions du navigateur.
export default function BasculeCirculaire() {
  const [sombre, setSombre] = useState(false)
  const bouton = useRef<HTMLButtonElement>(null)

  function basculer() {
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduit) {
      setSombre((s) => !s) // navigateur non compatible ou mouvement réduit : bascule simple
      return
    }
    const transition = document.startViewTransition(() => {
      // flushSync force React à mettre à jour le DOM immédiatement,
      // pour que le navigateur capture le "nouvel" état.
      flushSync(() => setSombre((s) => !s))
    })
    transition.ready.then(() => {
      const { left, top, width, height } = bouton.current!.getBoundingClientRect()
      const x = left + width / 2
      const y = top + height / 2
      const rayon = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rayon}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <div
      style={{
        background: sombre ? '#0f0d1f' : '#fff7ed',
        color: sombre ? '#ece9ff' : '#431407',
        borderRadius: 16,
        padding: 24,
        minHeight: 180,
      }}
    >
      <button
        ref={bouton}
        onClick={basculer}
        aria-label={sombre ? 'Passer en thème clair' : 'Passer en thème sombre'}
        style={{ fontSize: 32, border: 0, background: 'transparent', cursor: 'pointer' }}
      >
        {sombre ? '🌙' : '☀️'}
      </button>
      <h3>{sombre ? 'Bonne nuit 🌌' : 'Bonjour ☕'}</h3>
      <p>Clique sur l'astre : le nouveau thème se révèle en cercle depuis le bouton.</p>
    </div>
  )
}

// 🧪 Défis
// 1. Change la durée (600) et l'easing de l'animation.
// 2. Fais partir le cercle du coin inférieur droit au lieu du bouton.
// 3. Active "réduire les animations" dans ton système : la bascule devient instantanée.
