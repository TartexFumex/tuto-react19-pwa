import { useId, useState } from 'react'

export default function AnnoncesEtErreurs() {
  const id = useId()
  const [nom, setNom] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [articles, setArticles] = useState<string[]>([])
  const [annonce, setAnnonce] = useState('')

  function ajouter(e: React.FormEvent) {
    e.preventDefault()
    if (nom.trim().length < 2) {
      setErreur('Le nom doit contenir au moins 2 caractères.')
      return
    }
    setErreur(null)
    setArticles((a) => [...a, nom.trim()])
    // Cette phrase sera lue par le lecteur d'écran, sans déplacer le focus.
    setAnnonce(`${nom.trim()} ajouté. ${articles.length + 1} article(s) dans la liste.`)
    setNom('')
  }

  return (
    <div>
      <form onSubmit={ajouter} noValidate style={{ display: 'grid', gap: 6, maxWidth: 320 }}>
        <label htmlFor={id}>Nom de l'article</label>
        <input
          id={id}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={erreur ? `${id}-erreur` : `${id}-aide`}
          style={{ borderColor: erreur ? 'crimson' : undefined }}
        />
        {erreur ? (
          <p id={`${id}-erreur`} role="alert" style={{ color: 'crimson', margin: 0 }}>
            <span aria-hidden>⚠️ </span>
            {erreur}
          </p>
        ) : (
          <p id={`${id}-aide`} style={{ margin: 0, fontSize: 13, opacity: 0.7 }}>
            Par exemple : « Pommes »
          </p>
        )}
        <button>Ajouter</button>
      </form>

      <ul aria-label="Articles">
        {articles.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ul>

      {/* Zone d'annonce : invisible mais lue par les lecteurs d'écran */}
      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>
      <p style={{ fontSize: 13 }}>
        Dernière annonce pour les lecteurs d'écran : <em>{annonce || '(aucune)'}</em>
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Active VoiceOver (Cmd+F5 sur Mac) ou NVDA, puis ajoute un article : écoute l'annonce.
// 2. Utilise uniquement le clavier (Tab, Entrée) pour ajouter trois articles.
