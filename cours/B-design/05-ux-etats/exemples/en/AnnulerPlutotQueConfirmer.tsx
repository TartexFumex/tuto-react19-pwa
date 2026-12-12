import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Toaster, toast } from 'sonner'

interface Item {
  id: number
  name: string
}

const START: Item[] = [
  { id: 1, name: '🍎 Apples' },
  { id: 2, name: '🥖 Baguette' },
  { id: 3, name: '🧀 Cheddar' },
  { id: 4, name: '🍫 Chocolate' },
]

export default function AnnulerPlutotQueConfirmer() {
  const [items, setItems] = useState(START)

  function remove(item: Item, index: number) {
    // 1. Act right away…
    setItems((a) => a.filter((x) => x.id !== item.id))
    // 2. …and offer to undo.
    toast(`${item.name} removed from the list`, {
      action: {
        label: 'Undo',
        onClick: () => setItems((a) => a.toSpliced(index, 0, item)),
      },
    })
  }

  function share() {
    const sending = new Promise((resolve, reject) => setTimeout(Math.random() > 0.3 ? resolve : reject, 1200))
    toast.promise(sending, {
      loading: 'Sharing…',
      success: 'List shared with the family 👨‍👩‍👧',
      error: 'Sharing failed. Try again when you’re online.',
    })
  }

  return (
    <div className="max-w-sm">
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {items.map((a, i) => (
            <motion.li
              key={a.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0, x: 80 }}
              className="flex items-center justify-between overflow-hidden rounded-xl bg-white px-4 py-2 text-slate-900 shadow-sm"
            >
              {a.name}
              <button onClick={() => remove(a, i)} aria-label={`Remove ${a.name}`} className="rounded-lg px-2 hover:bg-rose-500/15">
                🗑️
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="mt-4 flex gap-2">
        <button onClick={share} className="rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white">
          📤 Share
        </button>
        <button onClick={() => setItems(START)} className="rounded-full bg-violet-500/10 px-4 py-1.5">
          ↺ Reset
        </button>
      </div>
      <Toaster richColors position="bottom-center" />
    </div>
  )
}

// 🧪 Challenges
// 1. Remove two items in a row then undo the first one: where does it come back?
// 2. Add a "Clear all" button with an undo that restores the whole list.
