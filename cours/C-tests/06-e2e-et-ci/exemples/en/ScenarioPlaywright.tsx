import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { userEvent, waitFor, within } from '../../../mini-vitest.tsx'

// --- The mini app "under test" -----------------------------------------------

interface Item {
  name: string
  synced: boolean
}

function MiniGroceries({ online, bug }: { online: boolean; bug: boolean }) {
  const [items, setItems] = useState<Item[]>([])
  const [name, setName] = useState('')
  const [wasOffline, setWasOffline] = useState(false)
  const pending = items.filter((a) => !a.synced).length

  useEffect(() => {
    if (!online) setWasOffline(true)
  }, [online])

  // When the network is there, the outbox goes out after a short delay (like a real server)
  useEffect(() => {
    if (!online || pending === 0 || (bug && wasOffline)) return
    const id = setTimeout(() => setItems((list) => list.map((a) => ({ ...a, synced: true }))), 700)
    return () => clearTimeout(id)
  }, [online, pending, bug, wasOffline])

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <strong>Groceries.</strong>
        <span role="status" className="rounded-full bg-slate-500/15 px-2 text-sm">
          {!online && pending > 0 ? `${pending} pending` : pending > 0 ? 'Syncing…' : 'Up to date'}
        </span>
      </div>
      {!online && <p className="text-sm">📴 Offline · your changes are kept</p>}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) setItems([...items, { name: name.trim(), synced: false }])
          setName('')
        }}
      >
        <input
          aria-label="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-500/40 bg-transparent px-2 py-1"
        />
        <button>Add</button>
      </form>
      <ul className="space-y-1">
        {items.map((a) => (
          <li key={a.name}>
            <label>
              <input type="checkbox" /> {a.name}
            </label>{' '}
            {!a.synced && <span aria-hidden>⏳</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

// --- The "fake Playwright" ---------------------------------------------------

interface Context {
  root: HTMLElement
  user: ReturnType<typeof userEvent.setup>
  setOnline: (v: boolean) => void
  setMounted: (v: boolean) => void
}

const waitForText = async (root: HTMLElement, text: string) => {
  try {
    // like Playwright's expect(…).toHaveText(): retry until the timeout
    await waitFor(() => {
      const status = within(root).getByRole('status').textContent
      if (status !== text) throw new Error(status ?? '')
    }, { timeout: 2000 })
  } catch {
    const received = within(root).queryByRole('status')?.textContent
    throw new Error(`Timeout of 2,000 ms exceeded: expected "${text}", received "${received}"`)
  }
}

const STEPS: { code: string; play: (c: Context) => Promise<void> }[] = [
  { code: "await page.goto('/')", play: async (c) => c.setMounted(true) },
  {
    code: "await page.getByRole('textbox', { name: 'Item name' }).fill('Apples')",
    play: async (c) => {
      const field = within(c.root).getByRole('textbox', { name: 'Item name' })
      await c.user.clear(field)
      await c.user.type(field, 'Apples')
    },
  },
  {
    code: "await page.getByRole('button', { name: 'Add' }).click()",
    play: async (c) => c.user.click(within(c.root).getByRole('button', { name: 'Add' })),
  },
  { code: "await expect(page.getByRole('status')).toHaveText('Up to date')", play: (c) => waitForText(c.root, 'Up to date') },
  { code: 'await context.setOffline(true)', play: async (c) => c.setOnline(false) },
  {
    code: "await page.getByRole('textbox', { name: 'Item name' }).fill('Strawberries')",
    play: async (c) => {
      const field = within(c.root).getByRole('textbox', { name: 'Item name' })
      await c.user.clear(field)
      await c.user.type(field, 'Strawberries')
    },
  },
  {
    code: "await page.getByRole('button', { name: 'Add' }).click()",
    play: async (c) => c.user.click(within(c.root).getByRole('button', { name: 'Add' })),
  },
  { code: "await expect(page.getByRole('status')).toHaveText('1 pending')", play: (c) => waitForText(c.root, '1 pending') },
  { code: 'await context.setOffline(false)', play: async (c) => c.setOnline(true) },
  { code: "await expect(page.getByRole('status')).toHaveText('Up to date')", play: (c) => waitForText(c.root, 'Up to date') },
]

type Status = 'waiting' | 'running' | 'ok' | 'failed'

export default function ScenarioPlaywright() {
  const [mounted, setMounted] = useState(false)
  const [online, setOnline] = useState(true)
  const [bug, setBug] = useState(false)
  const [statuses, setStatuses] = useState<Status[]>(STEPS.map(() => 'waiting'))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0) // to mount a fresh app
  const browser = useRef<HTMLDivElement>(null)
  const user = useRef(userEvent.setup({ delay: 40 }))

  const next = statuses.findIndex((s) => s === 'waiting')
  const passed = statuses.every((s) => s === 'ok')
  const done = next === -1 || statuses.includes('failed')

  async function play(index: number) {
    setStatuses((s) => s.map((v, i) => (i === index ? 'running' : v)))
    // let React show the previous state before playing the step
    await new Promise((r) => setTimeout(r, 50))
    try {
      await STEPS[index].play({ root: browser.current!, user: user.current, setOnline, setMounted })
      await new Promise((r) => setTimeout(r, 50))
      setStatuses((s) => s.map((v, i) => (i === index ? 'ok' : v)))
      return true
    } catch (e) {
      setStatuses((s) => s.map((v, i) => (i === index ? 'failed' : v)))
      setError(e instanceof Error ? e.message : String(e))
      return false
    }
  }

  async function nextStep() {
    setBusy(true)
    await play(next)
    setBusy(false)
  }

  async function playAll() {
    setBusy(true)
    for (let i = next; i < STEPS.length; i++) if (!(await play(i))) break
    setBusy(false)
  }

  function restart() {
    setMounted(false)
    setOnline(true)
    setError(null)
    setStatuses(STEPS.map(() => 'waiting'))
    setAttempt((e) => e + 1)
  }

  return (
    <div className="grid gap-4">
      <div className="min-w-0">
        <p className="mb-1 text-sm font-semibold">📄 e2e/groceries.spec.ts</p>
        <ol className="overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-xs text-slate-100">
          {STEPS.map((step, i) => (
            <li
              key={i}
              className={clsx(
                'whitespace-pre rounded px-1 py-0.5',
                statuses[i] === 'running' && 'bg-amber-500/30',
                statuses[i] === 'failed' && 'bg-rose-500/40',
              )}
            >
              <span aria-hidden className="inline-block w-5">
                {{ waiting: ' ', running: '▸', ok: '✓', failed: '✗' }[statuses[i]]}
              </span>
              {step.code}
            </li>
          ))}
        </ol>
        {error && (
          <p role="alert" className="mt-2 rounded-lg bg-rose-500/15 p-2 text-sm text-rose-800 dark:text-rose-200">
            ❌ {error}
          </p>
        )}
        {passed && <p className="mt-2 font-semibold text-emerald-800 dark:text-emerald-300">✅ 1 passed</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={nextStep} disabled={busy || done}>
            ▶ Next step
          </button>
          <button onClick={playAll} disabled={busy || done}>
            ⏩ Play all
          </button>
          <button onClick={restart} disabled={busy}>
            ↺ Restart
          </button>
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={bug} onChange={(e) => setBug(e.target.checked)} />
          🐛 Bug: sync doesn't restart when the network comes back
        </label>
      </div>

      <div className="min-w-0">
        <p className="mb-1 text-sm font-semibold">
          🌐 Driven browser {mounted && (online ? '· 🟢 online' : '· 📴 offline')}
        </p>
        <div ref={browser} className="min-h-40 max-w-md rounded-xl border border-slate-500/30 p-3">
          {mounted ? <MiniGroceries key={attempt} online={online} bug={bug} /> : <p className="text-sm opacity-70">about:blank</p>}
        </div>
      </div>
    </div>
  )
}

// 🧪 Challenges
// 1. Turn on the bug, then "Play all": which step fails, and why does the message talk about a timeout?
// 2. In the real project, open projet-final/e2e/courses.spec.ts and find this scenario. What does the expect.poll line do?
// 3. Run npx playwright test --ui in projet-final and replay the "offline" test step by step.
