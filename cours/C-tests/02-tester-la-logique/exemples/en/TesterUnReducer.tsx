import { useReducer } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../../mini-vitest.tsx'

// The reducer from module A-04, slightly simplified.
interface Product {
  id: string
  name: string
  price: number
}
interface Line extends Product {
  quantity: number
}
interface Cart {
  lines: Line[]
  promoCode: string | null
}
type Action =
  | { type: 'add'; product: Product }
  | { type: 'remove'; id: string }
  | { type: 'apply-promo'; code: string }

function cartReducer(cart: Cart, action: Action): Cart {
  switch (action.type) {
    case 'add': {
      const exists = cart.lines.some((l) => l.id === action.product.id)
      return {
        ...cart,
        lines: exists
          ? cart.lines.map((l) => (l.id === action.product.id ? { ...l, quantity: l.quantity + 1 } : l))
          : [...cart.lines, { ...action.product, quantity: 1 }],
      }
    }
    case 'remove':
      return { ...cart, lines: cart.lines.filter((l) => l.id !== action.id) }
    case 'apply-promo':
      return { ...cart, promoCode: action.code === 'REACT19' ? action.code : null }
  }
}

function total(cart: Cart) {
  const subtotal = cart.lines.reduce((t, l) => t + l.price * l.quantity, 0)
  return cart.promoCode ? Math.round(subtotal * 0.8) : subtotal
}

// --- The tests ---------------------------------------------------------------

const COFFEE: Product = { id: 'coffee', name: '☕ Coffee', price: 250 }
const CROISSANT: Product = { id: 'croissant', name: '🥐 Croissant', price: 120 }
const EMPTY: Cart = { lines: [], promoCode: null }

function tests() {
  describe('cartReducer', () => {
    it('adds a new product with a quantity of 1', () => {
      const after = cartReducer(EMPTY, { type: 'add', product: COFFEE })
      expect(after.lines).toEqual([{ ...COFFEE, quantity: 1 }])
    })

    it('increments the quantity if the product is already there', () => {
      const before = cartReducer(EMPTY, { type: 'add', product: COFFEE })
      const after = cartReducer(before, { type: 'add', product: COFFEE })
      expect(after.lines).toHaveLength(1)
      expect(after.lines[0].quantity).toBe(2)
    })

    it('never changes the old state (immutability)', () => {
      const before = cartReducer(EMPTY, { type: 'add', product: COFFEE })
      const after = cartReducer(before, { type: 'add', product: COFFEE })
      expect(before.lines[0].quantity).toBe(1)
      expect(after).not.toBe(before)
    })

    it('removes a line', () => {
      let cart = cartReducer(EMPTY, { type: 'add', product: COFFEE })
      cart = cartReducer(cart, { type: 'add', product: CROISSANT })
      cart = cartReducer(cart, { type: 'remove', id: 'coffee' })
      expect(cart.lines.map((l) => l.id)).toEqual(['croissant'])
    })

    it('only accepts the right promo code', () => {
      expect(cartReducer(EMPTY, { type: 'apply-promo', code: 'REACT19' }).promoCode).toBe('REACT19')
      expect(cartReducer(EMPTY, { type: 'apply-promo', code: 'react18' }).promoCode).toBeNull()
    })
  })

  describe('total', () => {
    it('multiplies prices and quantities, then applies −20%', () => {
      const cart: Cart = { lines: [{ ...COFFEE, quantity: 2 }, { ...CROISSANT, quantity: 1 }], promoCode: 'REACT19' }
      expect(total(cart)).toBe(496) // (500 + 120) × 0.8
    })
  })
}

export default function TesterUnReducer() {
  const [cart, dispatch] = useReducer(cartReducer, EMPTY)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {[COFFEE, CROISSANT].map((p) => (
          <button key={p.id} onClick={() => dispatch({ type: 'add', product: p })}>
            + {p.name}
          </button>
        ))}
        <button onClick={() => dispatch({ type: 'apply-promo', code: 'REACT19' })}>Code REACT19</button>
        <span>
          Total: <strong>€{(total(cart) / 100).toFixed(2)}</strong>
        </span>
      </div>
      <LanceurDeTests titre="cart.test.ts" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Replace { ...l, quantity: l.quantity + 1 } with l.quantity++ (mutation). Which test goes red?
// 2. Add a { type: 'clear' } action: write the test first (red), then the code (green).
// 3. The promo code should ignore case ("react19"). Change the test, then the reducer.
