import { Tabs } from 'radix-ui'

const RAYONS = [
  { id: 'fruits', label: '🍎 Fruits', contenu: ['Pommes', 'Bananes', 'Kiwis'] },
  { id: 'frais', label: '🧀 Frais', contenu: ['Yaourts', 'Comté', 'Beurre'] },
  { id: 'epicerie', label: '🥫 Épicerie', contenu: ['Pâtes', 'Riz', 'Sauce tomate'] },
]

export default function OngletsRadix() {
  return (
    <Tabs.Root defaultValue="fruits" className="max-w-md">
      <Tabs.List aria-label="Rayons" className="flex gap-1 rounded-full bg-violet-500/10 p-1">
        {RAYONS.map((r) => (
          <Tabs.Trigger
            key={r.id}
            value={r.id}
            className="flex-1 rounded-full px-3 py-1.5 text-sm font-semibold transition data-[state=active]:bg-violet-600 data-[state=active]:text-white data-[state=active]:shadow focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {r.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {RAYONS.map((r) => (
        <Tabs.Content key={r.id} value={r.id} className="mt-3 rounded-xl border border-violet-500/20 p-4 focus-visible:outline-2 focus-visible:outline-amber-400">
          <ul className="list-disc pl-5">
            {r.contenu.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Tabs.Content>
      ))}
      <p className="mt-3 text-sm opacity-70">
        Au clavier : Tab pour entrer dans les onglets, puis ← → pour changer. Radix gère les rôles tablist / tab / tabpanel.
      </p>
    </Tabs.Root>
  )
}

// 🧪 Défis
// 1. Inspecte le HTML généré : retrouve role="tab", aria-selected et aria-controls.
// 2. Ajoute orientation="vertical" à Tabs.Root : quelles flèches fonctionnent maintenant ?
