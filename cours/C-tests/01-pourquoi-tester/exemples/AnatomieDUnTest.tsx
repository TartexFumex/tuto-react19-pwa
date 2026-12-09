import { useState } from 'react'
import { beforeEach, describe, expect, it, LanceurDeTests } from '../../mini-vitest.tsx'

// Un petit objet « avec état » : c'est là que l'isolation des tests compte.
class Panier {
  articles: { nom: string; prix: number }[] = []
  ajouter(nom: string, prix: number) {
    this.articles.push({ nom, prix })
  }
  get total() {
    return this.articles.reduce((t, a) => t + a.prix, 0)
  }
}

export default function AnatomieDUnTest() {
  const [avecBeforeEach, setAvecBeforeEach] = useState(true)

  function tests() {
    describe('Panier', () => {
      // Un panier partagé par tous les tests du bloc…
      let panier = new Panier()

      // …mais recréé avant CHAQUE test : chaque test part d'une situation propre.
      if (avecBeforeEach) {
        beforeEach(() => {
          panier = new Panier()
        })
      }

      it('est vide à la création', () => {
        expect(panier.articles).toHaveLength(0)
        expect(panier.total).toBe(0)
      })

      it('additionne le prix des articles', () => {
        // Arrange
        panier.ajouter('Pommes', 300)
        panier.ajouter('Pain', 150)
        // Act
        const total = panier.total
        // Assert
        expect(total).toBe(450)
      })

      it('garde les articles dans l’ordre d’ajout', () => {
        panier.ajouter('Lait', 120)
        panier.ajouter('Café', 450)
        expect(panier.articles.map((a) => a.nom)).toEqual(['Lait', 'Café'])
      })
    })
  }

  return (
    <div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={avecBeforeEach} onChange={(e) => setAvecBeforeEach(e.target.checked)} />
        Recréer le panier avant chaque test (<code>beforeEach</code>)
      </label>
      <p className="text-sm opacity-80">
        Décoche puis relance : les tests se mettent à dépendre les uns des autres. Chacun, seul, est pourtant correct !
      </p>
      <LanceurDeTests titre="panier.test.ts" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Sans beforeEach, pourquoi « est vide à la création » reste vert ? Inverse l'ordre des tests pour le faire échouer.
// 2. Ajoute une méthode retirer(nom) et son test, en suivant Arrange / Act / Assert.
// 3. Écris un test qui vérifie que total ne change pas quand on lit deux fois la propriété.
