import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

interface Item {
  id: number
  name: string
}

const IDEAS = ['🍓 Strawberries', '🥑 Avocados', '🧈 Butter', '🍫 Chocolate', '🥕 Carrots', '🧃 Juice', '🍝 Pasta', '🧀 Cheddar']
let nextId = 4

export default function ListeAnimee() {
  const [items, setItems] = useState<Item[]>([
    { id: 1, name: '🍎 Apples' },
    { id: 2, name: '🥖 Baguette' },
    { id: 3, name: '🥛 Milk' },
  ])

  const add = () => setItems((a) => [{ id: nextId++, name: IDEAS[Math.floor(Math.random() * IDEAS.length)] }, ...a])
  const shuffle = () => setItems((a) => a.toSorted(() => Math.random() - 0.5))
  const sort = () => setItems((a) => a.toSorted((x, y) => x.name.slice(2).localeCompare(y.name.slice(2))))

  return (
    <div className="max-w-sm">
      <div className="mb-3 flex flex-wrap gap-2">
        <button onClick={add} className="rounded-full bg-violet-600 px-3 py-1 text-white">
          ➕ Add
        </button>
        <button onClick={shuffle} className="rounded-full bg-violet-500/15 px-3 py-1">
          🔀 Shuffle
        </button>
        <button onClick={sort} className="rounded-full bg-violet-500/15 px-3 py-1">
          🔤 Sort
        </button>
      </div>
      <ul className="space-y-2">
        {/* initial={false}: no enter animation on first render */}
        <AnimatePresence initial={false}>
          {items.map((a) => (
            <motion.li
              key={a.id}
              layout // animates position changes
              initial={{ opacity: 0, x: -40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              className="flex items-center justify-between rounded-xl bg-white px-4 py-2 text-slate-900 shadow"
            >
              {a.name}
              <button onClick={() => setItems((l) => l.filter((x) => x.id !== a.id))} aria-label={`Remove ${a.name}`}>
                ✕
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {items.length === 0 && (
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          🎉 Empty list!
        </motion.p>
      )}
    </div>
  )
}

// 🧪 Challenges
// 1. Remove the `layout` prop then shuffle: the difference is obvious.
// 2. Remove <AnimatePresence>: the exit animation no longer plays. Why?
// 3. Add mode="popLayout" to AnimatePresence.
