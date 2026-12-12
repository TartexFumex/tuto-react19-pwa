import { ViewTransition, startTransition, useState } from 'react'

interface Dish {
  id: string
  emoji: string
  name: string
  color: string
  description: string
}

const DISHES: Dish[] = [
  { id: 'pizza', emoji: '🍕', name: 'Pizza', color: '#fecaca', description: 'Thin crust, tomatoes, mozzarella and fresh basil.' },
  { id: 'sushi', emoji: '🍣', name: 'Sushi', color: '#bfdbfe', description: 'Vinegared rice, salmon and a touch of wasabi.' },
  { id: 'tacos', emoji: '🌮', name: 'Tacos', color: '#fde68a', description: 'Corn tortilla, beans, avocado and coriander.' },
  { id: 'ramen', emoji: '🍜', name: 'Ramen', color: '#ddd6fe', description: 'Broth simmered for 12 hours, noodles and a soft-boiled egg.' },
  { id: 'cake', emoji: '🍰', name: 'Cake', color: '#fbcfe8', description: 'Sponge, light cream and strawberries.' },
  { id: 'salad', emoji: '🥗', name: 'Salad', color: '#bbf7d0', description: 'Baby greens, toasted seeds and vinaigrette.' },
]

export default function ViewTransitionGalerie() {
  const [selected, setSelected] = useState<Dish | null>(null)
  // Changes made inside startTransition trigger the <ViewTransition>s.
  const open = (d: Dish | null) => startTransition(() => setSelected(d))

  return (
    <div>
      {selected ? (
        <article className="max-w-md">
          {/* Same "name" as the thumbnail: the browser morphs one into the other */}
          <ViewTransition name={`dish-${selected.id}`}>
            <div className="grid h-48 place-items-center rounded-3xl text-8xl" style={{ background: selected.color }}>
              {selected.emoji}
            </div>
          </ViewTransition>
          <ViewTransition enter="slide-up">
            <div className="mt-4 space-y-2">
              <h3 className="text-2xl font-bold">{selected.name}</h3>
              <p>{selected.description}</p>
              <button onClick={() => open(null)} className="rounded-full bg-violet-600 px-4 py-1.5 text-white">
                ← Back to the gallery
              </button>
            </div>
          </ViewTransition>
        </article>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:max-w-md">
          {DISHES.map((d) => (
            <ViewTransition key={d.id} name={`dish-${d.id}`}>
              <button
                onClick={() => open(d)}
                className="grid aspect-square place-items-center rounded-2xl text-5xl transition hover:scale-105"
                style={{ background: d.color }}
                aria-label={d.name}
              >
                {d.emoji}
              </button>
            </ViewTransition>
          ))}
        </div>
      )}

      {/* Custom animations are described with the ::view-transition-* pseudo-elements */}
      <style>{`
        ::view-transition-group(*) { animation-duration: 400ms; animation-timing-function: cubic-bezier(.2,.8,.2,1); }
        ::view-transition-new(.slide-up) { animation: 350ms ease-out both vt-slide-up; }
        @keyframes vt-slide-up { from { opacity: 0; transform: translateY(24px); } }
        @media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
      `}</style>
      <p className="mt-4 text-sm opacity-70">Click a dish: the thumbnail grows into a detail page (recent Chromium and Safari browsers).</p>
    </div>
  )
}

// 🧪 Challenges
// 1. Replace startTransition(() => setSelected(d)) with setSelected(d): the animation disappears. Why?
// 2. Slow everything down: set animation-duration to 2000ms to watch the morph closely.
// 3. Add exit="slide-up" to the text block and write the matching ::view-transition-old animation.
