import { useState } from 'react'

export default function Compteur() {
  const [compte, setCompte] = useState(0)
  const [pas, setPas] = useState(1)

  return (
    <div>
      <p style={{ fontSize: 48, margin: 0 }}>{compte}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => setCompte(compte - pas)}>− {pas}</button>
        <button onClick={() => setCompte(compte + pas)}>+ {pas}</button>
        <button
          onClick={() => {
            // Forme fonctionnelle : chaque appel part de la valeur la plus récente.
            setCompte((c) => c + 1)
            setCompte((c) => c + 1)
            setCompte((c) => c + 1)
          }}
        >
          +3 d'un coup
        </button>
        <button onClick={() => setCompte(0)} disabled={compte === 0}>
          Remise à zéro
        </button>
      </div>
      <label style={{ display: 'block', marginTop: 12 }}>
        Pas :{' '}
        <input
          type="number"
          min={1}
          value={pas}
          onChange={(e) => setPas(Number(e.target.value) || 1)}
          style={{ width: 70 }}
        />
      </label>
    </div>
  )
}

// 🧪 Défis
// 1. Dans le bouton "+3 d'un coup", remplace les trois appels par setCompte(compte + 1).
//    Combien ajoute-t-il maintenant ? Pourquoi ?
// 2. Empêche le compteur de descendre sous 0.
// 3. Affiche le texte en rouge quand le compte est négatif.
