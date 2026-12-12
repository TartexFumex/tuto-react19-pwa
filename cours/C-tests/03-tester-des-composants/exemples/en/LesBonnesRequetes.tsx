import { useRef, useState } from 'react'
import { within } from '../../../mini-vitest.tsx'

// The same card, before and after a purely technical "refactor":
// new CSS classes, new structure, new test id… but the same behaviour.
function CardBefore() {
  return (
    <div className="card">
      <h3>Pro plan</h3>
      <label htmlFor="email-before">Email</label>
      <input id="email-before" className="field" placeholder="you@example.com" />
      <button className="btn-primary" data-testid="send-button">
        Subscribe
      </button>
    </div>
  )
}

function CardAfter() {
  return (
    <section className="rounded-xl border p-3">
      <h3>Pro plan</h3>
      <label>
        <span>Email</span>
        <input className="w-full rounded border px-2" placeholder="address@domain.com" />
      </label>
      <button className="bg-violet-600 text-white" data-testid="subscription-cta">
        <span aria-hidden>✨</span> Subscribe
      </button>
    </section>
  )
}

type Root = HTMLElement
const QUERIES: { code: string; tip: string; find: (r: Root) => Element | null }[] = [
  {
    code: "getByRole('button', { name: /subscribe/i })",
    tip: '🥇 Recommended: role + accessible name',
    find: (r) => within(r).queryByRole('button', { name: /subscribe/i }),
  },
  {
    code: "getByLabelText('Email')",
    tip: '🥈 Ideal for fields',
    find: (r) => within(r).queryByLabelText('Email'),
  },
  {
    code: "getByText('Subscribe')",
    tip: '🥉 Exact text: fragile if the text is split up',
    find: (r) => within(r).queryByText('Subscribe'),
  },
  {
    code: "getByPlaceholderText('you@example.com')",
    tip: '⚠️ Placeholders change often',
    find: (r) => within(r).queryByPlaceholderText('you@example.com'),
  },
  {
    code: "getByTestId('send-button')",
    tip: '🆘 Last resort',
    find: (r) => within(r).queryByTestId('send-button'),
  },
  {
    code: "container.querySelector('.btn-primary')",
    tip: '🚫 CSS class: avoid',
    find: (r) => r.querySelector('.btn-primary'),
  },
]

export default function LesBonnesRequetes() {
  const [refactored, setRefactored] = useState(false)
  const [bet, setBet] = useState<number[]>([])
  const area = useRef<HTMLDivElement>(null)
  const [results, setResults] = useState<boolean[] | null>(null)

  function refactor() {
    setRefactored(true)
    // wait for the new card to render, then run each query on it
    requestAnimationFrame(() => {
      if (area.current) setResults(QUERIES.map((q) => q.find(area.current!) !== null))
    })
  }

  return (
    <div className="space-y-3">
      <p>
        A colleague is going to <strong>refactor</strong> this card: same features, but new classes, new structure, new
        placeholder text. Tick the queries you think will still find their element.
      </p>
      <div ref={area} className="rounded-xl border border-dashed border-slate-500/40 p-3">
        {refactored ? <CardAfter /> : <CardBefore />}
      </div>
      <ul className="space-y-1">
        {QUERIES.map((q, i) => {
          const survives = results?.[i]
          return (
            <li key={q.code} className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  disabled={refactored}
                  checked={bet.includes(i)}
                  onChange={(e) => setBet(e.target.checked ? [...bet, i] : bet.filter((p) => p !== i))}
                />
                <code>{q.code}</code>
              </label>
              {results && (
                <span className="text-sm">
                  {survives ? '✅ survives' : '💥 broken'} {bet.includes(i) === survives ? '· well spotted!' : '· missed'} <em className="opacity-70">({q.tip})</em>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {refactored ? (
        <p>
          <strong>
            Score: {QUERIES.filter((_, i) => bet.includes(i) === results?.[i]).length} / {QUERIES.length}
          </strong>{' '}
          <button
            onClick={() => {
              setRefactored(false)
              setResults(null)
              setBet([])
            }}
          >
            Play again
          </button>
        </p>
      ) : (
        <button onClick={refactor}>🔧 Refactor!</button>
      )}
    </div>
  )
}

// 🧪 Challenges
// 1. Why does getByText('Subscribe') break even though the button still shows that text? (hint: the emoji in a <span>)
// 2. How does getByLabelText find the field in the "after" version, without htmlFor?
// 3. Add a getByRole('heading', { name: 'Pro plan' }) query: does it survive?
