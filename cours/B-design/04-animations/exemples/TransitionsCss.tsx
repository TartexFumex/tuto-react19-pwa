import { useState } from 'react'

const EASINGS = [
  { nom: 'linear', valeur: 'linear' },
  { nom: 'ease-in', valeur: 'cubic-bezier(.4,0,1,1)' },
  { nom: 'ease-out', valeur: 'cubic-bezier(0,0,.2,1)' },
  { nom: 'ease-in-out', valeur: 'cubic-bezier(.4,0,.2,1)' },
  { nom: 'rebond', valeur: 'cubic-bezier(.34,1.56,.64,1)' },
]

export default function TransitionsCss() {
  const [arrivee, setArrivee] = useState(false)
  const [duree, setDuree] = useState(800)

  return (
    <div className="space-y-6">
      <section>
        <h3 className="font-bold">🏁 La course des easings</h3>
        <div className="mt-2 space-y-2 rounded-xl bg-violet-500/5 p-3">
          {EASINGS.map((e) => (
            <div key={e.nom} className="flex items-center gap-2">
              <code className="w-24 shrink-0 text-xs">{e.nom}</code>
              <div className="relative h-8 flex-1">
                <span
                  className="absolute top-0 text-2xl"
                  style={{
                    left: arrivee ? 'calc(100% - 2rem)' : '0',
                    transition: `left ${duree}ms ${e.valeur}`,
                  }}
                >
                  🐌
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button onClick={() => setArrivee(!arrivee)} className="rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white">
            {arrivee ? '↩︎ Retour' : '▶️ Partez !'}
          </button>
          <label className="text-sm">
            Durée : {duree} ms{' '}
            <input type="range" min={100} max={2000} step={100} value={duree} onChange={(e) => setDuree(+e.target.value)} />
          </label>
        </div>
      </section>

      <section>
        <h3 className="font-bold">✨ Micro-interactions en pur CSS (Tailwind)</h3>
        <div className="mt-2 flex flex-wrap gap-4">
          <div className="w-40 cursor-pointer rounded-2xl bg-white p-4 text-slate-900 shadow transition duration-200 ease-out hover:-translate-y-1 hover:rotate-1 hover:shadow-xl">
            Survole-moi 🃏
          </div>
          <button className="rounded-full bg-emerald-500 px-5 py-2 font-bold text-white transition active:scale-90">Appuie 👇</button>
          <span className="inline-block animate-bounce text-3xl motion-reduce:animate-none">🛒</span>
          <span className="relative inline-flex size-4 self-center">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-rose-400 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-4 rounded-full bg-rose-500" />
          </span>
        </div>
      </section>
    </div>
  )
}

// 🧪 Défis
// 1. Quel easing paraît le plus "naturel" pour un élément qui ARRIVE à l'écran ? Et pour un qui PART ?
// 2. Ajoute ton propre easing sur https://cubic-bezier.com et fais-le courir.
// 3. Remarque le "rebond" : la valeur 1.56 dépasse 1, l'escargot dépasse la ligne d'arrivée puis revient.
