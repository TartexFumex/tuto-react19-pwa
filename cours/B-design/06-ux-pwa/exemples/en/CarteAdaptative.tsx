// Container queries adapt the component to ITS space, not to the screen.
// Tailwind 4: `@container` on the parent, then `@sm:`, `@md:`… on the children.

function RecipeCard() {
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-white p-3 text-slate-900 shadow @md:flex-row @md:items-center">
      <div className="grid aspect-video place-items-center rounded-xl bg-amber-200 text-5xl @md:aspect-square @md:w-32 @md:shrink-0">🥞</div>
      <div className="flex-1">
        <h3 className="font-bold @lg:text-xl">Pancake Day pancakes</h3>
        <p className="hidden text-sm text-slate-500 @sm:block">Flour, eggs, milk and a pinch of good mood.</p>
        <p className="text-sm text-slate-500">⏱️ 20 min · 👥 4 people</p>
      </div>
      {/* Touch target of at least 44 px (h-11 = 2.75rem = 44 px) */}
      <button className="h-11 rounded-full bg-violet-600 px-5 font-semibold text-white select-none active:scale-95 @md:self-center">Add</button>
    </article>
  )
}

export default function CarteAdaptative() {
  return (
    <div>
      <p className="mb-2 text-sm opacity-70">↘️ Grab the bottom-right corner of the dashed frame and resize it.</p>
      {/* resize makes the container resizable with the mouse */}
      <div className="@container w-72 min-w-56 max-w-full resize-x overflow-auto rounded-2xl border-2 border-dashed border-violet-400/50 p-3">
        <RecipeCard />
      </div>
      <ul className="mt-3 text-sm opacity-80">
        <li>
          <code>&lt; 24rem</code>: compact vertical card
        </li>
        <li>
          <code>@sm</code> (≥ 24rem): the description appears
        </li>
        <li>
          <code>@md</code> (≥ 28rem): horizontal layout
        </li>
        <li>
          <code>@lg</code> (≥ 32rem): bigger title
        </li>
      </ul>
    </div>
  )
}

// 🧪 Challenges
// 1. Put two <RecipeCard /> side by side in a grid: each adapts to its column.
// 2. Add a "Vegetarian" badge visible only from @lg.
