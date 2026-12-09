import { useRef, useState } from 'react'

export default function FocusEtRef() {
  const champ = useRef<HTMLInputElement>(null)
  const zone = useRef<HTMLDivElement>(null)
  const clics = useRef(0) // une valeur mémorisée qui ne s'affiche pas
  const [message, setMessage] = useState('')

  return (
    <div>
      <input ref={champ} placeholder="Je peux recevoir le focus" />{' '}
      <button onClick={() => champ.current?.focus()}>🎯 Focus</button>{' '}
      <button
        onClick={() => {
          clics.current++
          setMessage(`Bouton cliqué ${clics.current} fois (la ref ne déclenche pas de rendu, le state oui)`)
        }}
      >
        Compter
      </button>
      <p>{message}</p>
      <div ref={zone} style={{ height: 100, overflowY: 'auto', border: '1px solid #ccc', padding: 8 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>
            Ligne {i + 1}
          </p>
        ))}
      </div>
      <button onClick={() => zone.current?.scrollTo({ top: zone.current.scrollHeight, behavior: 'smooth' })}>
        ⬇️ Aller en bas
      </button>{' '}
      <button onClick={() => alert(`Largeur de la zone : ${zone.current?.getBoundingClientRect().width.toFixed(0)} px`)}>
        📏 Mesurer
      </button>
    </div>
  )
}

// 🧪 Défis
// 1. Donne automatiquement le focus au champ quand le composant apparaît (indice : useEffect).
// 2. Remplace useRef(0) par une simple variable `let clics = 0`. Le compteur fonctionne-t-il ? Pourquoi ?
