import { useState } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../../mini-vitest.tsx'

// The code under test: a pure function (same input => same output).
function formatPrice(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`
}

// A version with a classic bug: we forgot toFixed(2).
function formatPriceBuggy(cents: number): string {
  return `€${cents / 100}`
}

export default function PremierTest() {
  const [bug, setBug] = useState(false)
  const format = bug ? formatPriceBuggy : formatPrice

  // The tests: exactly what you'd write in price.test.ts
  function tests() {
    describe('formatPrice', () => {
      it('shows euros and cents with a decimal point', () => {
        expect(format(1999)).toBe('€19.99')
      })

      it('always keeps two digits after the point', () => {
        expect(format(250)).toBe('€2.50')
        expect(format(300)).toBe('€3.00')
      })

      it('handles zero', () => {
        expect(format(0)).toBe('€0.00')
      })
    })
  }

  return (
    <div>
      <p>
        Preview: <code>formatPrice(250)</code> → <strong>{format(250)}</strong>
      </p>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={bug} onChange={(e) => setBug(e.target.checked)} />
        🐛 Introduce a bug (forget <code>toFixed(2)</code>), then run the tests again
      </label>
      <LanceurDeTests titre="price.test.ts" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Turn on the bug and run the tests: which tests still pass? Why does "€19.99" stay green?
// 2. Add a test for large numbers: formatPrice(123456) should give "€1,234.56".
//    It fails! Fix formatPrice with Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).
// 3. What should formatPrice(-500) do? Decide, write the test, then the code.
