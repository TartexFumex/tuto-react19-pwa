import { useState } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../mini-vitest.tsx'

// Le code à tester : une fonction pure (même entrée => même sortie).
function formaterPrix(centimes: number): string {
  return `${(centimes / 100).toFixed(2).replace('.', ',')} €`
}

// Une version avec un bug classique : on a oublié toFixed(2).
function formaterPrixBogue(centimes: number): string {
  return `${String(centimes / 100).replace('.', ',')} €`
}

export default function PremierTest() {
  const [bug, setBug] = useState(false)
  const formater = bug ? formaterPrixBogue : formaterPrix

  // Les tests : exactement ce que tu écrirais dans prix.test.ts
  function tests() {
    describe('formaterPrix', () => {
      it('affiche les euros et les centimes avec une virgule', () => {
        expect(formater(1999)).toBe('19,99 €')
      })

      it('garde toujours deux chiffres après la virgule', () => {
        expect(formater(250)).toBe('2,50 €')
        expect(formater(300)).toBe('3,00 €')
      })

      it('gère zéro', () => {
        expect(formater(0)).toBe('0,00 €')
      })
    })
  }

  return (
    <div>
      <p>
        Aperçu : <code>formaterPrix(250)</code> → <strong>{formater(250)}</strong>
      </p>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={bug} onChange={(e) => setBug(e.target.checked)} />
        🐛 Introduire un bug (oublier <code>toFixed(2)</code>), puis relancer les tests
      </label>
      <LanceurDeTests titre="prix.test.ts" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Active le bug et lance les tests : quels tests passent encore ? Pourquoi « 19,99 € » reste vert ?
// 2. Ajoute un test pour les grands nombres : formaterPrix(123456) doit donner "1 234,56 €".
//    Il échoue ! Corrige formaterPrix avec Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).
//    (Attention : Intl utilise des espaces insécables, le test doit en tenir compte.)
// 3. Que doit faire formaterPrix(-500) ? Décide, écris le test, puis le code.
