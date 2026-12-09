import { useState } from 'react'

// Compteur de rendus, en dehors de React, juste pour la démonstration.
const rendus = new Map<string, number>()

// Un composant volontairement lent (≈ 40 ms par rendu) et NON compilé.
function ListeLente({ etiquette, items }: { etiquette: string; items: string[] }) {
  const debut = performance.now()
  while (performance.now() - debut < 40) {
    // on fait chauffer le processeur 🔥
  }
  rendus.set(etiquette, (rendus.get(etiquette) ?? 0) + 1)
  return (
    <div style={{ fontSize: 13 }}>
      <strong>ListeLente rendue {rendus.get(etiquette)} fois</strong>
      <ul>
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  )
}

const ITEMS = ['Composants', 'Props', 'State', 'Hooks', 'Actions']

function ParentClassique() {
  const [texte, setTexte] = useState('')
  const items = ITEMS.map((i) => `${i} ✔︎`) // nouveau tableau à chaque rendu
  return (
    <section style={{ border: '2px solid #ef4444', borderRadius: 12, padding: 12 }}>
      <h3>🐢 Sans compilateur</h3>
      <input value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Tape vite ici…" />
      <ListeLente etiquette="classique" items={items} />
    </section>
  )
}

function ParentCompile() {
  'use memo' // ← le React Compiler optimise ce composant (mode "annotation")
  const [texte, setTexte] = useState('')
  const items = ITEMS.map((i) => `${i} ✔︎`)
  return (
    <section style={{ border: '2px solid #10b981', borderRadius: 12, padding: 12 }}>
      <h3>⚡ Avec compilateur</h3>
      <input value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Tape vite ici…" />
      <ListeLente etiquette="compile" items={items} />
    </section>
  )
}

export default function AvecEtSansCompilateur() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
      <ParentClassique />
      <ParentCompile />
    </div>
  )
}

// 🧪 Défis
// 1. Tape une phrase dans chaque champ. Lequel rame ? Compare les compteurs de rendus.
// 2. Le code des deux parents est identique, à la directive près : c'est le compilateur
//    qui a mémoïsé `items` et l'élément <ListeLente>.
// 3. Sans compilateur, reproduis le même résultat avec memo() et useMemo().
// 4. Affiche {texte} dans ListeLente (en passant une prop) : que devient l'optimisation ?
