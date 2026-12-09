import { ViewTransition, startTransition, useState } from 'react'

interface Plat {
  id: string
  emoji: string
  nom: string
  couleur: string
  description: string
}

const PLATS: Plat[] = [
  { id: 'pizza', emoji: '🍕', nom: 'Pizza', couleur: '#fecaca', description: 'Pâte fine, tomates, mozzarella et basilic frais.' },
  { id: 'sushi', emoji: '🍣', nom: 'Sushis', couleur: '#bfdbfe', description: 'Riz vinaigré, saumon, et une touche de wasabi.' },
  { id: 'tacos', emoji: '🌮', nom: 'Tacos', couleur: '#fde68a', description: 'Tortilla de maïs, haricots, avocat et coriandre.' },
  { id: 'ramen', emoji: '🍜', nom: 'Ramen', couleur: '#ddd6fe', description: 'Bouillon mijoté 12 heures, nouilles et œuf mollet.' },
  { id: 'gateau', emoji: '🍰', nom: 'Gâteau', couleur: '#fbcfe8', description: 'Génoise, crème légère et fraises.' },
  { id: 'salade', emoji: '🥗', nom: 'Salade', couleur: '#bbf7d0', description: 'Jeunes pousses, graines torréfiées et vinaigrette.' },
]

export default function ViewTransitionGalerie() {
  const [selection, setSelection] = useState<Plat | null>(null)
  // Les changements faits dans startTransition déclenchent les <ViewTransition>.
  const ouvrir = (p: Plat | null) => startTransition(() => setSelection(p))

  return (
    <div>
      {selection ? (
        <article className="max-w-md">
          {/* Même "name" que la vignette : le navigateur transforme l'une en l'autre */}
          <ViewTransition name={`plat-${selection.id}`}>
            <div className="grid h-48 place-items-center rounded-3xl text-8xl" style={{ background: selection.couleur }}>
              {selection.emoji}
            </div>
          </ViewTransition>
          <ViewTransition enter="glisser-haut">
            <div className="mt-4 space-y-2">
              <h3 className="text-2xl font-bold">{selection.nom}</h3>
              <p>{selection.description}</p>
              <button onClick={() => ouvrir(null)} className="rounded-full bg-violet-600 px-4 py-1.5 text-white">
                ← Retour à la galerie
              </button>
            </div>
          </ViewTransition>
        </article>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:max-w-md">
          {PLATS.map((p) => (
            <ViewTransition key={p.id} name={`plat-${p.id}`}>
              <button
                onClick={() => ouvrir(p)}
                className="grid aspect-square place-items-center rounded-2xl text-5xl transition hover:scale-105"
                style={{ background: p.couleur }}
                aria-label={p.nom}
              >
                {p.emoji}
              </button>
            </ViewTransition>
          ))}
        </div>
      )}

      {/* Les animations personnalisées se décrivent avec les pseudo-éléments ::view-transition-* */}
      <style>{`
        ::view-transition-group(*) { animation-duration: 400ms; animation-timing-function: cubic-bezier(.2,.8,.2,1); }
        ::view-transition-new(.glisser-haut) { animation: 350ms ease-out both vt-glisser-haut; }
        @keyframes vt-glisser-haut { from { opacity: 0; transform: translateY(24px); } }
        @media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
      `}</style>
      <p className="mt-4 text-sm opacity-70">Clique sur un plat : la vignette s'agrandit en page de détail (navigateurs Chromium et Safari récents).</p>
    </div>
  )
}

// 🧪 Défis
// 1. Remplace startTransition(() => setSelection(p)) par setSelection(p) : l'animation disparaît. Pourquoi ?
// 2. Ralentis tout : passe animation-duration à 2000ms pour bien observer la transformation.
// 3. Ajoute exit="glisser-haut" au bloc de texte et écris l'animation ::view-transition-old correspondante.
