import { useState } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../mini-vitest.tsx'

type Rayon = 'fruits-legumes' | 'frais' | 'boulangerie' | 'epicerie' | 'autre'

// La fonction du projet final qui devine le rayon d'un article.
const MOTS_CLES: [Rayon, string[]][] = [
  ['fruits-legumes', ['pomme', 'banane', 'tomate', 'salade', 'carotte', 'fraise', 'citron']],
  ['frais', ['lait', 'yaourt', 'beurre', 'fromage', 'comté', 'oeuf', 'œuf', 'jambon']],
  ['boulangerie', ['pain', 'baguette', 'croissant', 'brioche']],
  ['epicerie', ['pâtes', 'riz', 'café', 'sucre', 'farine', 'huile', 'chocolat']],
]

function devinerRayon(nom: string): Rayon {
  const texte = nom.toLowerCase()
  return MOTS_CLES.find(([, mots]) => mots.some((m) => texte.includes(m)))?.[0] ?? 'autre'
}

const CAS_DE_DEPART: [string, Rayon][] = [
  ['Pommes', 'fruits-legumes'],
  ['Yaourt nature', 'frais'],
  ['Baguette tradition', 'boulangerie'],
  ['Café moulu', 'epicerie'],
  ['ŒUFS BIO', 'frais'],
  ['Éponges', 'autre'],
]

export default function TableDeCas() {
  const [cas, setCas] = useState(CAS_DE_DEPART)
  const [nom, setNom] = useState('')
  const [rayon, setRayon] = useState<Rayon>('frais')

  function tests() {
    describe('devinerRayon', () => {
      // Équivalent de it.each(cas)('range « %s » au rayon %s', …) dans Vitest
      for (const [article, attendu] of cas) {
        it(`range « ${article} » au rayon ${attendu}`, () => {
          expect(devinerRayon(article)).toBe(attendu)
        })
      }
    })
  }

  return (
    <div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (nom.trim()) setCas([...cas, [nom.trim(), rayon]])
          setNom('')
        }}
      >
        <label className="flex flex-col text-sm">
          Article
          <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Croissants au beurre" />
        </label>
        <label className="flex flex-col text-sm">
          Rayon attendu
          <select value={rayon} onChange={(e) => setRayon(e.target.value as Rayon)}>
            {['fruits-legumes', 'frais', 'boulangerie', 'epicerie', 'autre'].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <button>Ajouter le cas</button>
        {cas.length > CAS_DE_DEPART.length && (
          <button type="button" onClick={() => setCas(CAS_DE_DEPART)}>
            Réinitialiser
          </button>
        )}
      </form>
      <p className="text-sm opacity-80">Ajoute tes propres cas, puis relance : sauras-tu piéger la fonction ? (indice : « Croissants au beurre »)</p>
      <LanceurDeTests titre="rayons.test.ts" tests={tests} />
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute « Croissants au beurre » attendu en boulangerie : le test échoue. Pourquoi ? Corrige devinerRayon
//    (piste : chercher le premier mot-clé qui apparaît dans le texte plutôt que le premier rayon).
// 2. Ajoute « Pain de mie » et « Tomates cerises » : le tableau de cas te protège des régressions pendant la correction.
// 3. Ajoute un cas pour une chaîne vide : quel rayon est le plus logique ?
