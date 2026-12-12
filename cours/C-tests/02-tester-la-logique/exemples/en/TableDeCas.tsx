import { useState } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../../mini-vitest.tsx'

type Aisle = 'produce' | 'dairy' | 'bakery' | 'grocery' | 'other'

// The final project's function that guesses an item's aisle.
const KEYWORDS: [Aisle, string[]][] = [
  ['produce', ['apple', 'banana', 'tomato', 'salad', 'carrot', 'strawberr', 'lemon']],
  ['dairy', ['milk', 'yoghurt', 'butter', 'cheese', 'cheddar', 'egg', 'ham']],
  ['bakery', ['bread', 'baguette', 'croissant', 'brioche']],
  ['grocery', ['pasta', 'rice', 'coffee', 'sugar', 'flour', 'oil', 'chocolate']],
]

function guessAisle(name: string): Aisle {
  const text = name.toLowerCase()
  return KEYWORDS.find(([, words]) => words.some((m) => text.includes(m)))?.[0] ?? 'other'
}

const STARTING_CASES: [string, Aisle][] = [
  ['Apples', 'produce'],
  ['Plain yoghurt', 'dairy'],
  ['Baguette tradition', 'bakery'],
  ['Ground coffee', 'grocery'],
  ['ORGANIC EGGS', 'dairy'],
  ['Sponges', 'other'],
]

export default function TableDeCas() {
  const [cases, setCases] = useState(STARTING_CASES)
  const [name, setName] = useState('')
  const [aisle, setAisle] = useState<Aisle>('dairy')

  function tests() {
    describe('guessAisle', () => {
      // Equivalent to it.each(cases)('puts "%s" in the %s aisle', …) in Vitest
      for (const [item, expected] of cases) {
        it(`puts "${item}" in the ${expected} aisle`, () => {
          expect(guessAisle(item)).toBe(expected)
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
          if (name.trim()) setCases([...cases, [name.trim(), aisle]])
          setName('')
        }}
      >
        <label className="flex flex-col text-sm">
          Item
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Butter croissants" />
        </label>
        <label className="flex flex-col text-sm">
          Expected aisle
          <select value={aisle} onChange={(e) => setAisle(e.target.value as Aisle)}>
            {['produce', 'dairy', 'bakery', 'grocery', 'other'].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <button>Add the case</button>
        {cases.length > STARTING_CASES.length && (
          <button type="button" onClick={() => setCases(STARTING_CASES)}>
            Reset
          </button>
        )}
      </form>
      <p className="text-sm opacity-80">Add your own cases, then run again: can you trick the function? (hint: "Butter croissants")</p>
      <LanceurDeTests titre="aisles.test.ts" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Add "Butter croissants" expected in bakery: the test fails. Why? Fix guessAisle
//    (hint: look for the first keyword that appears in the text rather than the first aisle).
// 2. Add "Sandwich bread" and "Cherry tomatoes": the table of cases protects you from regressions during the fix.
// 3. Add a case for an empty string: which aisle makes the most sense?
