import { useState } from 'react'

// Deux champs synchronisés : le state vit dans le parent commun.
function ChampTemperature({
  libelle,
  valeur,
  onChange,
}: {
  libelle: string
  valeur: number
  onChange: (v: number) => void
}) {
  return (
    <label style={{ display: 'block', margin: '6px 0' }}>
      {libelle} :{' '}
      <input type="number" value={Math.round(valeur * 10) / 10} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

function Verdict({ celsius }: { celsius: number }) {
  if (celsius >= 100) return <p>💨 L'eau bout !</p>
  if (celsius <= 0) return <p>🧊 L'eau gèle.</p>
  return <p>💧 L'eau est liquide.</p>
}

export default function RemonterLeState() {
  // Une seule source de vérité : la température en °C.
  const [celsius, setCelsius] = useState(20)

  return (
    <div>
      <ChampTemperature libelle="Celsius" valeur={celsius} onChange={setCelsius} />
      <ChampTemperature
        libelle="Fahrenheit"
        valeur={(celsius * 9) / 5 + 32}
        onChange={(f) => setCelsius(((f - 32) * 5) / 9)}
      />
      <Verdict celsius={celsius} />
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute un troisième champ en Kelvin (K = °C + 273.15).
// 2. Pourquoi ne stocke-t-on pas aussi les Fahrenheit dans un second state ?
//    (Indice : que se passerait-il si les deux states se désynchronisaient ?)
