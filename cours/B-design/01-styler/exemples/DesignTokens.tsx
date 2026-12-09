import { useState, type CSSProperties } from 'react'

// Les tokens sont des variables CSS. Ici on les définit sur un conteneur,
// ce qui permet de "rebrander" tout ce qu'il contient en changeant 3 valeurs.
interface Marque {
  nom: string
  teinte: number // teinte oklch (0-360)
  rayon: string
  police: string
}

const MARQUES: Marque[] = [
  { nom: 'Violette', teinte: 285, rayon: '1.25rem', police: 'system-ui' },
  { nom: 'Océan', teinte: 230, rayon: '0.5rem', police: 'Georgia, serif' },
  { nom: 'Agrume', teinte: 60, rayon: '2rem', police: '"Comic Sans MS", cursive' },
  { nom: 'Forêt', teinte: 150, rayon: '0', police: 'ui-monospace, monospace' },
]

export default function DesignTokens() {
  const [marque, setMarque] = useState(MARQUES[0])

  // Tokens sémantiques calculés à partir d'une seule teinte grâce à oklch.
  const tokens = {
    '--accent': `oklch(58% 0.22 ${marque.teinte})`,
    '--accent-doux': `oklch(94% 0.05 ${marque.teinte})`,
    '--accent-texte': `oklch(35% 0.15 ${marque.teinte})`,
    '--rayon': marque.rayon,
    '--police': marque.police,
  } as CSSProperties

  return (
    <div style={tokens} className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {MARQUES.map((m) => (
          <button key={m.nom} onClick={() => setMarque(m)} aria-pressed={m === marque} className="rounded-full px-3 py-1 ring-1 ring-current/20 aria-pressed:font-bold">
            {m.nom}
          </button>
        ))}
      </div>

      {/* Tailwind 4 : bg-(--accent) utilise directement la variable CSS */}
      <article className="max-w-sm overflow-hidden rounded-(--rayon) bg-(--accent-doux) font-(family-name:--police) text-(--accent-texte) shadow-xl transition-all duration-500">
        <div className="h-24 bg-(--accent) transition-colors duration-500" />
        <div className="space-y-2 p-5">
          <h3 className="text-xl font-bold">Carte « {marque.nom} »</h3>
          <p>Toute cette carte dépend de 5 tokens. Change de marque pour voir.</p>
          <button className="rounded-(--rayon) bg-(--accent) px-4 py-2 font-semibold text-white transition hover:brightness-110">
            Action
          </button>
        </div>
      </article>

      <div className="flex gap-1">
        {[95, 85, 70, 58, 45, 30].map((l) => (
          <div key={l} className="size-10 rounded-lg" style={{ background: `oklch(${l}% 0.2 ${marque.teinte})` }} title={`oklch(${l}% 0.2 ${marque.teinte})`} />
        ))}
      </div>
      <p className="text-sm opacity-70">Une palette complète générée en ne faisant varier que la luminosité oklch.</p>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute ta propre marque au tableau MARQUES.
// 2. Remplace la teinte par un <input type="range" min={0} max={360}> pour créer ta palette en direct.
