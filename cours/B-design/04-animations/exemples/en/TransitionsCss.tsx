import { useState } from 'react'

const EASINGS = [
  { name: 'linear', value: 'linear' },
  { name: 'ease-in', value: 'cubic-bezier(.4,0,1,1)' },
  { name: 'ease-out', value: 'cubic-bezier(0,0,.2,1)' },
  { name: 'ease-in-out', value: 'cubic-bezier(.4,0,.2,1)' },
  { name: 'bounce', value: 'cubic-bezier(.34,1.56,.64,1)' },
]

export default function TransitionsCss() {
  const [finished, setFinished] = useState(false)
  const [duration, setDuration] = useState(800)

  return (
    <div className="space-y-6">
      <section>
        <h3 className="font-bold">🏁 The easing race</h3>
        <div className="mt-2 space-y-2 rounded-xl bg-violet-500/5 p-3">
          {EASINGS.map((e) => (
            <div key={e.name} className="flex items-center gap-2">
              <code className="w-24 shrink-0 text-xs">{e.name}</code>
              <div className="relative h-8 flex-1">
                <span
                  className="absolute top-0 text-2xl"
                  style={{
                    left: finished ? 'calc(100% - 2rem)' : '0',
                    transition: `left ${duration}ms ${e.value}`,
                  }}
                >
                  🐌
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button onClick={() => setFinished(!finished)} className="rounded-full bg-violet-600 px-4 py-1.5 font-semibold text-white">
            {finished ? '↩︎ Back' : '▶️ Go!'}
          </button>
          <label className="text-sm">
            Duration: {duration} ms{' '}
            <input type="range" min={100} max={2000} step={100} value={duration} onChange={(e) => setDuration(+e.target.value)} />
          </label>
        </div>
      </section>

      <section>
        <h3 className="font-bold">✨ Pure CSS micro-interactions (Tailwind)</h3>
        <div className="mt-2 flex flex-wrap gap-4">
          <div className="w-40 cursor-pointer rounded-2xl bg-white p-4 text-slate-900 shadow transition duration-200 ease-out hover:-translate-y-1 hover:rotate-1 hover:shadow-xl">
            Hover me 🃏
          </div>
          <button className="rounded-full bg-emerald-500 px-5 py-2 font-bold text-white transition active:scale-90">Press 👇</button>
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

// 🧪 Challenges
// 1. Which easing feels most "natural" for an element ARRIVING on screen? And for one LEAVING?
// 2. Add your own easing from https://cubic-bezier.com and make it race.
// 3. Notice the "bounce": the value 1.56 is above 1, so the snail overshoots the finish line then comes back.
