import { useReducer } from 'react'

interface Produit {
  id: string
  nom: string
  prix: number
}

interface Ligne extends Produit {
  quantite: number
}

interface Panier {
  lignes: Ligne[]
  codePromo: string | null
}

// Union discriminée : la propriété "type" permet à TypeScript de savoir
// quelles autres propriétés existent dans chaque cas.
type Action =
  | { type: 'ajouter'; produit: Produit }
  | { type: 'retirer'; id: string }
  | { type: 'appliquer-promo'; code: string }
  | { type: 'vider' }

function panierReducer(panier: Panier, action: Action): Panier {
  switch (action.type) {
    case 'ajouter': {
      const existe = panier.lignes.some((l) => l.id === action.produit.id)
      return {
        ...panier,
        lignes: existe
          ? panier.lignes.map((l) => (l.id === action.produit.id ? { ...l, quantite: l.quantite + 1 } : l))
          : [...panier.lignes, { ...action.produit, quantite: 1 }],
      }
    }
    case 'retirer':
      return { ...panier, lignes: panier.lignes.filter((l) => l.id !== action.id) }
    case 'appliquer-promo':
      return { ...panier, codePromo: action.code === 'REACT19' ? action.code : null }
    case 'vider':
      return { lignes: [], codePromo: null }
  }
}

const CATALOGUE: Produit[] = [
  { id: 'cafe', nom: '☕ Café', prix: 2.5 },
  { id: 'croissant', nom: '🥐 Croissant', prix: 1.2 },
  { id: 'jus', nom: '🧃 Jus', prix: 3 },
]

export default function PanierReducer() {
  const [panier, dispatch] = useReducer(panierReducer, { lignes: [], codePromo: null })
  const sousTotal = panier.lignes.reduce((t, l) => t + l.prix * l.quantite, 0)
  const total = panier.codePromo ? sousTotal * 0.8 : sousTotal

  return (
    <div>
      <div style={{ display: 'flex', gap: 8 }}>
        {CATALOGUE.map((p) => (
          <button key={p.id} onClick={() => dispatch({ type: 'ajouter', produit: p })}>
            {p.nom} {p.prix.toFixed(2)} €
          </button>
        ))}
      </div>
      <ul>
        {panier.lignes.map((l) => (
          <li key={l.id}>
            {l.nom} × {l.quantite}{' '}
            <button onClick={() => dispatch({ type: 'retirer', id: l.id })}>✕</button>
          </li>
        ))}
      </ul>
      <input
        placeholder="Code promo (essaie REACT19)"
        onKeyDown={(e) => e.key === 'Enter' && dispatch({ type: 'appliquer-promo', code: e.currentTarget.value })}
      />
      <p>
        Total : <strong>{total.toFixed(2)} €</strong> {panier.codePromo && '(−20 % 🎉)'}
      </p>
      <button onClick={() => dispatch({ type: 'vider' })}>Vider le panier</button>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute une action { type: 'diminuer'; id: string } qui retire 1 à la quantité
//    (et supprime la ligne à 0). Remarque comme TypeScript t'aide dans le switch.
// 2. Écris `dispatch({ type: 'ajouter' })` sans produit : que dit l'éditeur ?
