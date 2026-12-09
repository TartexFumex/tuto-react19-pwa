import { useReducer } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../mini-vitest.tsx'

// Le reducer du module A-04, légèrement simplifié.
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
type Action =
  | { type: 'ajouter'; produit: Produit }
  | { type: 'retirer'; id: string }
  | { type: 'appliquer-promo'; code: string }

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
  }
}

function total(panier: Panier) {
  const sousTotal = panier.lignes.reduce((t, l) => t + l.prix * l.quantite, 0)
  return panier.codePromo ? Math.round(sousTotal * 0.8) : sousTotal
}

// --- Les tests ---------------------------------------------------------------

const CAFE: Produit = { id: 'cafe', nom: '☕ Café', prix: 250 }
const CROISSANT: Produit = { id: 'croissant', nom: '🥐 Croissant', prix: 120 }
const VIDE: Panier = { lignes: [], codePromo: null }

function tests() {
  describe('panierReducer', () => {
    it('ajoute un nouveau produit avec une quantité de 1', () => {
      const apres = panierReducer(VIDE, { type: 'ajouter', produit: CAFE })
      expect(apres.lignes).toEqual([{ ...CAFE, quantite: 1 }])
    })

    it('incrémente la quantité si le produit est déjà là', () => {
      const avant = panierReducer(VIDE, { type: 'ajouter', produit: CAFE })
      const apres = panierReducer(avant, { type: 'ajouter', produit: CAFE })
      expect(apres.lignes).toHaveLength(1)
      expect(apres.lignes[0].quantite).toBe(2)
    })

    it('ne modifie jamais l’ancien state (immutabilité)', () => {
      const avant = panierReducer(VIDE, { type: 'ajouter', produit: CAFE })
      const apres = panierReducer(avant, { type: 'ajouter', produit: CAFE })
      expect(avant.lignes[0].quantite).toBe(1)
      expect(apres).not.toBe(avant)
    })

    it('retire une ligne', () => {
      let panier = panierReducer(VIDE, { type: 'ajouter', produit: CAFE })
      panier = panierReducer(panier, { type: 'ajouter', produit: CROISSANT })
      panier = panierReducer(panier, { type: 'retirer', id: 'cafe' })
      expect(panier.lignes.map((l) => l.id)).toEqual(['croissant'])
    })

    it('n’accepte que le bon code promo', () => {
      expect(panierReducer(VIDE, { type: 'appliquer-promo', code: 'REACT19' }).codePromo).toBe('REACT19')
      expect(panierReducer(VIDE, { type: 'appliquer-promo', code: 'react18' }).codePromo).toBeNull()
    })
  })

  describe('total', () => {
    it('multiplie prix et quantités, puis applique −20 %', () => {
      const panier: Panier = { lignes: [{ ...CAFE, quantite: 2 }, { ...CROISSANT, quantite: 1 }], codePromo: 'REACT19' }
      expect(total(panier)).toBe(496) // (500 + 120) × 0,8
    })
  })
}

export default function TesterUnReducer() {
  const [panier, dispatch] = useReducer(panierReducer, VIDE)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {[CAFE, CROISSANT].map((p) => (
          <button key={p.id} onClick={() => dispatch({ type: 'ajouter', produit: p })}>
            + {p.nom}
          </button>
        ))}
        <button onClick={() => dispatch({ type: 'appliquer-promo', code: 'REACT19' })}>Code REACT19</button>
        <span>
          Total : <strong>{(total(panier) / 100).toFixed(2)} €</strong>
        </span>
      </div>
      <LanceurDeTests titre="panier.test.ts" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Remplace { ...l, quantite: l.quantite + 1 } par l.quantite++ (mutation). Quel test passe au rouge ?
// 2. Ajoute une action { type: 'vider' } : écris d'abord le test (rouge), puis le code (vert).
// 3. Le code promo devrait ignorer la casse ("react19"). Change le test, puis le reducer.
