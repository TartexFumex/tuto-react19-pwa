import { Component, Suspense, use, useState, type ReactNode } from 'react'

interface Meteo {
  ville: string
  temperature: number
  ciel: string
}

// Fausse API : 1 s de délai, échoue pour "Atlantis".
function chargerMeteo(ville: string): Promise<Meteo> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (ville === 'Atlantis') reject(new Error('Ville introuvable 🌊'))
      else resolve({ ville, temperature: Math.round(5 + Math.random() * 25), ciel: ['☀️', '⛅', '🌧️', '❄️'][Math.floor(Math.random() * 4)] })
    }, 1000),
  )
}

function CarteMeteo({ promesse }: { promesse: Promise<Meteo> }) {
  // use() suspend le composant tant que la promesse n'est pas résolue.
  const meteo = use(promesse)
  return (
    <p style={{ fontSize: 24 }}>
      {meteo.ciel} {meteo.ville} : {meteo.temperature} °C
    </p>
  )
}

class FiletErreur extends Component<{ children: ReactNode }, { erreur?: Error }> {
  state: { erreur?: Error } = {}
  static getDerivedStateFromError(erreur: Error) {
    return { erreur }
  }
  render() {
    return this.state.erreur ? <p style={{ color: 'crimson' }}>💥 {this.state.erreur.message}</p> : this.props.children
  }
}

export default function UsePromesse() {
  // La promesse est créée dans un gestionnaire d'événement et stockée dans le state :
  // elle n'est donc pas recréée à chaque rendu.
  const [promesse, setPromesse] = useState(() => chargerMeteo('Paris'))
  const [ville, setVille] = useState('Paris')

  return (
    <div>
      {['Paris', 'Lyon', 'Brest', 'Atlantis'].map((v) => (
        <button
          key={v}
          onClick={() => {
            setVille(v)
            setPromesse(chargerMeteo(v))
          }}
          style={{ marginRight: 6, fontWeight: v === ville ? 'bold' : undefined }}
        >
          {v}
        </button>
      ))}
      {/* key={ville} : on remonte le filet d'erreur quand la ville change. */}
      <FiletErreur key={ville}>
        <Suspense fallback={<p style={{ fontSize: 24 }}>⏳ Chargement de la météo…</p>}>
          <CarteMeteo promesse={promesse} />
        </Suspense>
      </FiletErreur>
    </div>
  )
}

// 🧪 Défis
// 1. Supprime <Suspense> : que se passe-t-il ? (L'erreur vient du playground parent, qui a son propre Suspense !)
// 2. Ajoute une deuxième carte qui affiche la météo d'une autre ville en parallèle.
// 3. ⚠️ Essaie `<CarteMeteo promesse={chargerMeteo('Lyon')} />` : pourquoi ça boucle ?
