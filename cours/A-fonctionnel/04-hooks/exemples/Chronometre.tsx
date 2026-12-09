import { useEffect, useRef, useState } from 'react'

export default function Chronometre() {
  const [enMarche, setEnMarche] = useState(false)
  const [centiemes, setCentiemes] = useState(0)
  const [tours, setTours] = useState<number[]>([])
  const nbRendus = useRef(0)
  nbRendus.current++ // ⚠️ seulement pour la démo : on évite d'écrire une ref pendant le rendu

  // L'effet démarre un minuteur quand enMarche passe à true,
  // et le nettoyage l'arrête quand enMarche repasse à false (ou au démontage).
  useEffect(() => {
    if (!enMarche) return
    const id = setInterval(() => setCentiemes((c) => c + 1), 10)
    return () => clearInterval(id)
  }, [enMarche])

  // Un autre effet : synchroniser le titre de l'onglet.
  useEffect(() => {
    const avant = document.title
    document.title = enMarche ? `⏱️ ${formater(centiemes)}` : avant
    return () => {
      document.title = avant
    }
  }, [enMarche, centiemes])

  return (
    <div>
      <p style={{ fontSize: 48, fontVariantNumeric: 'tabular-nums', margin: 0 }}>{formater(centiemes)}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => setEnMarche(!enMarche)}>{enMarche ? '⏸ Pause' : '▶️ Démarrer'}</button>
        <button onClick={() => setTours([centiemes, ...tours])} disabled={!enMarche}>
          🏁 Tour
        </button>
        <button
          onClick={() => {
            setEnMarche(false)
            setCentiemes(0)
            setTours([])
          }}
        >
          ↺ Réinitialiser
        </button>
      </div>
      <ol>
        {tours.map((t, i) => (
          <li key={tours.length - i}>{formater(t)}</li>
        ))}
      </ol>
      <small>Rendus depuis le montage : {nbRendus.current}</small>
    </div>
  )
}

function formater(c: number) {
  const s = Math.floor(c / 100)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`
}

// 🧪 Défis
// 1. Supprime le `return () => clearInterval(id)` puis clique plusieurs fois sur Démarrer/Pause.
//    Que se passe-t-il ? Pourquoi le nettoyage est-il indispensable ?
// 2. Regarde le titre de l'onglet du navigateur pendant que le chrono tourne.
