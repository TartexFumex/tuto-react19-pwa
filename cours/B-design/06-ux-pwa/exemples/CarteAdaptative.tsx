// Les requêtes de conteneur adaptent le composant à SA place, pas à l'écran.
// Tailwind 4 : `@container` sur le parent, puis `@sm:`, `@md:`… sur les enfants.

function CarteRecette() {
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-white p-3 text-slate-900 shadow @md:flex-row @md:items-center">
      <div className="grid aspect-video place-items-center rounded-xl bg-amber-200 text-5xl @md:aspect-square @md:w-32 @md:shrink-0">🥞</div>
      <div className="flex-1">
        <h3 className="font-bold @lg:text-xl">Crêpes de la Chandeleur</h3>
        <p className="hidden text-sm text-slate-500 @sm:block">Farine, œufs, lait et une pincée de bonne humeur.</p>
        <p className="text-sm text-slate-500">⏱️ 20 min · 👥 4 personnes</p>
      </div>
      {/* Cible tactile d'au moins 44 px (h-11 = 2.75rem = 44 px) */}
      <button className="h-11 rounded-full bg-violet-600 px-5 font-semibold text-white select-none active:scale-95 @md:self-center">Ajouter</button>
    </article>
  )
}

export default function CarteAdaptative() {
  return (
    <div>
      <p className="mb-2 text-sm opacity-70">↘️ Attrape le coin inférieur droit du cadre pointillé et redimensionne-le.</p>
      {/* resize: both rend le conteneur redimensionnable à la souris */}
      <div className="@container w-72 min-w-56 max-w-full resize-x overflow-auto rounded-2xl border-2 border-dashed border-violet-400/50 p-3">
        <CarteRecette />
      </div>
      <ul className="mt-3 text-sm opacity-80">
        <li>
          <code>&lt; 24rem</code> : carte verticale compacte
        </li>
        <li>
          <code>@sm</code> (≥ 24rem) : la description apparaît
        </li>
        <li>
          <code>@md</code> (≥ 28rem) : disposition horizontale
        </li>
        <li>
          <code>@lg</code> (≥ 32rem) : titre plus grand
        </li>
      </ul>
    </div>
  )
}

// 🧪 Défis
// 1. Place deux <CarteRecette /> côte à côte dans une grille : chacune s'adapte à sa colonne.
// 2. Ajoute un badge "Végétarien" visible seulement à partir de @lg.
