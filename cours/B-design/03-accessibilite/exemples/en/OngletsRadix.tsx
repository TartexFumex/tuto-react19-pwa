import { Tabs } from 'radix-ui'

const AISLES = [
  { id: 'fruit', label: '🍎 Fruit', content: ['Apples', 'Bananas', 'Kiwis'] },
  { id: 'dairy', label: '🧀 Dairy', content: ['Yogurts', 'Cheddar', 'Butter'] },
  { id: 'pantry', label: '🥫 Pantry', content: ['Pasta', 'Rice', 'Tomato sauce'] },
]

export default function RadixTabs() {
  return (
    <Tabs.Root defaultValue="fruit" className="max-w-md">
      <Tabs.List aria-label="Aisles" className="flex gap-1 rounded-full bg-violet-500/10 p-1">
        {AISLES.map((r) => (
          <Tabs.Trigger
            key={r.id}
            value={r.id}
            className="flex-1 rounded-full px-3 py-1.5 text-sm font-semibold transition data-[state=active]:bg-violet-600 data-[state=active]:text-white data-[state=active]:shadow focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {r.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {AISLES.map((r) => (
        <Tabs.Content key={r.id} value={r.id} className="mt-3 rounded-xl border border-violet-500/20 p-4 focus-visible:outline-2 focus-visible:outline-amber-400">
          <ul className="list-disc pl-5">
            {r.content.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Tabs.Content>
      ))}
      <p className="mt-3 text-sm opacity-70">
        With the keyboard: Tab to enter the tabs, then ← → to switch. Radix handles the tablist / tab / tabpanel roles.
      </p>
    </Tabs.Root>
  )
}

// 🧪 Challenges
// 1. Inspect the generated HTML: find role="tab", aria-selected and aria-controls.
// 2. Add orientation="vertical" to Tabs.Root: which arrows work now?
