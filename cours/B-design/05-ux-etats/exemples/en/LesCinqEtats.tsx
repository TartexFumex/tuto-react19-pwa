import { useState } from 'react'

interface Item {
  id: number
  name: string
  emoji: string
}

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; items: Item[]; offline?: boolean }

const FULL: Item[] = [
  { id: 1, name: 'Apples', emoji: '🍎' },
  { id: 2, name: 'Baguette', emoji: '🥖' },
  { id: 3, name: 'Cheddar', emoji: '🧀' },
]

const SCENARIOS: Record<string, State> = {
  '⏳ Loading': { status: 'loading' },
  '🫙 Empty': { status: 'success', items: [] },
  '💥 Error': { status: 'error', message: 'The server isn’t responding.' },
  '📴 Partial': { status: 'success', items: FULL.slice(0, 2), offline: true },
  '✨ Ideal': { status: 'success', items: FULL },
}

function Skeleton() {
  return (
    <ul className="space-y-2" aria-busy="true" aria-label="Loading the list">
      {[70, 50, 60].map((w, i) => (
        <li key={i} className="flex items-center gap-3 rounded-xl bg-slate-500/10 p-3">
          <span className="size-8 animate-pulse rounded-lg bg-slate-500/20" />
          <span className="h-4 animate-pulse rounded bg-slate-500/20" style={{ width: `${w}%` }} />
        </li>
      ))}
    </ul>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-violet-400/40 p-6 text-center">
      <div className="text-5xl">🛒</div>
      <h3 className="mt-2 font-bold">Your list is empty</h3>
      <p className="text-sm opacity-70">Add your first item, we’ll take care of the rest.</p>
      <button onClick={onAdd} className="mt-3 rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white">
        ➕ Add an item
      </button>
    </div>
  )
}

function ErrorMessage({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-rose-500/10 p-5 text-rose-700 dark:text-rose-300">
      <h3 className="font-bold">😵 Couldn’t load the list</h3>
      <p className="text-sm">{message} Check your connection, then try again.</p>
      <button onClick={onRetry} className="mt-3 rounded-full bg-rose-600 px-4 py-1.5 font-semibold text-white">
        🔄 Retry
      </button>
    </div>
  )
}

export default function LesCinqEtats() {
  const [state, setState] = useState<State>(SCENARIOS['✨ Ideal'])

  function view() {
    switch (state.status) {
      case 'loading':
        return <Skeleton />
      case 'error':
        return (
          <ErrorMessage
            message={state.message}
            onRetry={() => {
              setState({ status: 'loading' })
              setTimeout(() => setState(SCENARIOS['✨ Ideal']), 1200)
            }}
          />
        )
      case 'success':
        if (state.items.length === 0) return <EmptyState onAdd={() => setState(SCENARIOS['✨ Ideal'])} />
        return (
          <>
            {state.offline && (
              <p className="mb-2 rounded-xl bg-amber-500/15 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                📴 Offline: showing the data saved on the device.
              </p>
            )}
            <ul className="space-y-2">
              {state.items.map((a) => (
                <li key={a.id} className="flex items-center gap-3 rounded-xl bg-white p-3 text-slate-900 shadow-sm">
                  <span className="text-2xl">{a.emoji}</span> {a.name}
                </li>
              ))}
            </ul>
          </>
        )
    }
  }

  return (
    <div className="max-w-sm">
      <div className="mb-4 flex flex-wrap gap-1">
        {Object.entries(SCENARIOS).map(([name, s]) => (
          <button key={name} onClick={() => setState(s)} className="rounded-full bg-violet-500/10 px-3 py-1 text-sm aria-pressed:bg-violet-600 aria-pressed:text-white" aria-pressed={state === s}>
            {name}
          </button>
        ))}
      </div>
      {view()}
    </div>
  )
}

// 🧪 Challenges
// 1. Add a { status: 'success', items, filter } state for "no results for your search",
//    different from the empty state.
// 2. Remove a `case` from the switch: does TypeScript warn you? (Hint: the view() function can return undefined.)
