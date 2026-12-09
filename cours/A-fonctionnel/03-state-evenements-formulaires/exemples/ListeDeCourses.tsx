import { useState } from 'react'

interface Article {
  id: number
  nom: string
  quantite: number
  pris: boolean
}

let prochainId = 4

export default function ListeDeCourses() {
  const [articles, setArticles] = useState<Article[]>([
    { id: 1, nom: 'Pommes', quantite: 6, pris: false },
    { id: 2, nom: 'Pain', quantite: 1, pris: true },
    { id: 3, nom: 'Chocolat', quantite: 2, pris: false },
  ])
  const [saisie, setSaisie] = useState('')

  function ajouter() {
    if (!saisie.trim()) return
    setArticles([...articles, { id: prochainId++, nom: saisie.trim(), quantite: 1, pris: false }])
    setSaisie('')
  }

  function basculer(id: number) {
    setArticles(articles.map((a) => (a.id === id ? { ...a, pris: !a.pris } : a)))
  }

  function changerQuantite(id: number, delta: number) {
    setArticles(
      articles.map((a) => (a.id === id ? { ...a, quantite: Math.max(1, a.quantite + delta) } : a)),
    )
  }

  function supprimer(id: number) {
    setArticles(articles.filter((a) => a.id !== id))
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && ajouter()}
          placeholder="Ajouter un article…"
        />
        <button onClick={ajouter}>Ajouter</button>
      </div>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {articles.map((a) => (
          <li key={a.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: 4 }}>
            <input type="checkbox" checked={a.pris} onChange={() => basculer(a.id)} />
            <span style={{ flex: 1, textDecoration: a.pris ? 'line-through' : undefined }}>
              {a.nom} × {a.quantite}
            </span>
            <button onClick={() => changerQuantite(a.id, -1)}>−</button>
            <button onClick={() => changerQuantite(a.id, 1)}>+</button>
            <button onClick={() => supprimer(a.id)} aria-label={`Supprimer ${a.nom}`}>
              🗑️
            </button>
          </li>
        ))}
      </ul>
      <p>
        {articles.filter((a) => a.pris).length}/{articles.length} articles dans le panier
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Remplace le corps de `basculer` par une mutation :
//      const a = articles.find((x) => x.id === id)!; a.pris = !a.pris; setArticles(articles)
//    La case se coche-t-elle encore ? Explique pourquoi.
// 2. Ajoute un bouton "Trier par nom" (utilise toSorted, qui renvoie une copie).
// 3. Ajoute un bouton "Retirer les articles pris".
