import { useReducer } from 'react'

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

// Discriminated union: the "type" property lets TypeScript know
// which other properties exist in each case.
type Action =
  | { type: 'add'; product: Product }
  | { type: 'remove'; id: string }
  | { type: 'apply-promo'; code: string }
  | { type: 'clear' }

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
    case 'clear':
      return { lines: [], promoCode: null }
  }
}

const CATALOG: Product[] = [
  { id: 'coffee', name: '☕ Coffee', price: 2.5 },
  { id: 'croissant', name: '🥐 Croissant', price: 1.2 },
  { id: 'juice', name: '🧃 Juice', price: 3 },
]

export default function CartReducer() {
  const [cart, dispatch] = useReducer(cartReducer, { lines: [], promoCode: null })
  const subtotal = cart.lines.reduce((t, l) => t + l.price * l.quantity, 0)
  const total = cart.promoCode ? subtotal * 0.8 : subtotal

  return (
    <div>
      <div style={{ display: 'flex', gap: 8 }}>
        {CATALOG.map((p) => (
          <button key={p.id} onClick={() => dispatch({ type: 'add', product: p })}>
            {p.name} €{p.price.toFixed(2)}
          </button>
        ))}
      </div>
      <ul>
        {cart.lines.map((l) => (
          <li key={l.id}>
            {l.name} × {l.quantity}{' '}
            <button onClick={() => dispatch({ type: 'remove', id: l.id })}>✕</button>
          </li>
        ))}
      </ul>
      <input
        placeholder="Promo code (try REACT19)"
        onKeyDown={(e) => e.key === 'Enter' && dispatch({ type: 'apply-promo', code: e.currentTarget.value })}
      />
      <p>
        Total: <strong>€{total.toFixed(2)}</strong> {cart.promoCode && '(−20% 🎉)'}
      </p>
      <button onClick={() => dispatch({ type: 'clear' })}>Empty the cart</button>
    </div>
  )
}

// 🧪 Challenges
// 1. Add an action { type: 'decrease'; id: string } that removes 1 from the quantity
//    (and deletes the line at 0). Notice how TypeScript helps you in the switch.
// 2. Write `dispatch({ type: 'add' })` without a product: what does the editor say?
