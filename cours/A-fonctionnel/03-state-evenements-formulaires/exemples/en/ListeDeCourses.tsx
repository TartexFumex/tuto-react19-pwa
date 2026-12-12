import { useState } from 'react'

interface Item {
  id: number
  name: string
  quantity: number
  taken: boolean
}

let nextId = 4

export default function ShoppingList() {
  const [items, setItems] = useState<Item[]>([
    { id: 1, name: 'Apples', quantity: 6, taken: false },
    { id: 2, name: 'Bread', quantity: 1, taken: true },
    { id: 3, name: 'Chocolate', quantity: 2, taken: false },
  ])
  const [input, setInput] = useState('')

  function add() {
    if (!input.trim()) return
    setItems([...items, { id: nextId++, name: input.trim(), quantity: 1, taken: false }])
    setInput('')
  }

  function toggle(id: number) {
    setItems(items.map((a) => (a.id === id ? { ...a, taken: !a.taken } : a)))
  }

  function changeQuantity(id: number, delta: number) {
    setItems(items.map((a) => (a.id === id ? { ...a, quantity: Math.max(1, a.quantity + delta) } : a)))
  }

  function remove(id: number) {
    setItems(items.filter((a) => a.id !== id))
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Add an item…"
        />
        <button onClick={add}>Add</button>
      </div>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {items.map((a) => (
          <li key={a.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: 4 }}>
            <input type="checkbox" checked={a.taken} onChange={() => toggle(a.id)} />
            <span style={{ flex: 1, textDecoration: a.taken ? 'line-through' : undefined }}>
              {a.name} × {a.quantity}
            </span>
            <button onClick={() => changeQuantity(a.id, -1)}>−</button>
            <button onClick={() => changeQuantity(a.id, 1)}>+</button>
            <button onClick={() => remove(a.id)} aria-label={`Remove ${a.name}`}>
              🗑️
            </button>
          </li>
        ))}
      </ul>
      <p>
        {items.filter((a) => a.taken).length}/{items.length} items in the cart
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Replace the body of `toggle` with a mutation:
//      const a = items.find((x) => x.id === id)!; a.taken = !a.taken; setItems(items)
//    Does the box still get checked? Explain why.
// 2. Add a "Sort by name" button (use toSorted, which returns a copy).
// 3. Add a "Remove taken items" button.
