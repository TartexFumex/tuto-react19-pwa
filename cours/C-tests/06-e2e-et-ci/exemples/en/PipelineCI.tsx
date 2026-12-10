import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'

interface Step {
  id: string
  name: string
  command: string
  duration: number // in "simulated" seconds
  error: string
  mainOnly?: boolean
}

const STEPS: Step[] = [
  { id: 'install', name: 'Install', command: 'npm ci', duration: 18, error: 'npm ERR! lockfile out of sync: run npm install and commit package-lock.json' },
  { id: 'types', name: 'Types', command: 'npm run typecheck', duration: 9, error: "src/actions.ts(42,7): error TS2322: Type 'string' is not assignable to type 'number'." },
  { id: 'vitest', name: 'Unit tests', command: 'npm test', duration: 14, error: '❌ cartReducer › never changes the old state\n   expected 1, received 2' },
  { id: 'e2e', name: 'E2E tests', command: 'npm run test:e2e', duration: 62, error: '[mobile] delete then undo\n   locator.click: element is outside of the viewport' },
  { id: 'build', name: 'Build Pages', command: 'npm run pages', duration: 21, error: 'error during build: Could not resolve "./Bouton.module.css"', mainOnly: true },
  { id: 'deploy', name: 'Deploy', command: 'actions/deploy-pages', duration: 12, error: 'Error: Get Pages site failed. Ensure GitHub Pages has been enabled (source: GitHub Actions)', mainOnly: true },
]

type Status = 'waiting' | 'running' | 'ok' | 'failed' | 'skipped'

export default function PipelineCI() {
  const [trigger, setTrigger] = useState<'pr' | 'main'>('pr')
  const [broken, setBroken] = useState<string[]>([])
  const [statuses, setStatuses] = useState<Record<string, Status>>({})
  const [running, setRunning] = useState(false)
  const cancelled = useRef(false)

  useEffect(
    () => () => {
      cancelled.current = true
    },
    [],
  )

  async function run() {
    cancelled.current = false
    setRunning(true)
    const result: Record<string, Status> = {}
    let failed = false
    for (const step of STEPS) {
      if (cancelled.current) return
      if (failed || (step.mainOnly && trigger === 'pr')) {
        result[step.id] = 'skipped'
        setStatuses({ ...result })
        continue
      }
      result[step.id] = 'running'
      setStatuses({ ...result })
      await new Promise((r) => setTimeout(r, 250 + step.duration * 8))
      failed = broken.includes(step.id)
      result[step.id] = failed ? 'failed' : 'ok'
      setStatuses({ ...result })
    }
    setRunning(false)
  }

  const finished = !running && Object.keys(statuses).length === STEPS.length
  const failedStep = STEPS.find((e) => statuses[e.id] === 'failed')
  const published = statuses.deploy === 'ok'

  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-3" disabled={running}>
        <legend className="mb-1 text-sm font-semibold">Trigger</legend>
        <label className="flex items-center gap-1">
          <input type="radio" name="trigger" checked={trigger === 'pr'} onChange={() => setTrigger('pr')} /> Pull request
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" name="trigger" checked={trigger === 'main'} onChange={() => setTrigger('main')} /> Push to main
        </label>
      </fieldset>

      <ol className="space-y-1">
        {STEPS.map((step) => {
          const status = statuses[step.id] ?? 'waiting'
          return (
            <li
              key={step.id}
              className={clsx(
                'flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 transition-colors',
                status === 'ok' && 'border-emerald-500/40 bg-emerald-500/10',
                status === 'failed' && 'border-rose-500/50 bg-rose-500/10',
                status === 'running' && 'border-amber-500/50 bg-amber-500/10',
                (status === 'waiting' || status === 'skipped') && 'border-slate-500/25',
                status === 'skipped' && 'opacity-60',
              )}
            >
              <span aria-hidden className={clsx('w-5 text-center', status === 'running' && 'animate-spin')}>
                {{ waiting: '○', running: '◌', ok: '✅', failed: '❌', skipped: '⏭️' }[status]}
              </span>
              <span className="font-semibold">{step.name}</span>
              <code className="text-xs">{step.command}</code>
              {step.mainOnly && <span className="rounded bg-violet-500/15 px-1.5 text-xs">main only</span>}
              <label className="ml-auto flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  disabled={running}
                  checked={broken.includes(step.id)}
                  onChange={(e) => setBroken(e.target.checked ? [...broken, step.id] : broken.filter((c) => c !== step.id))}
                />
                break
              </label>
              {status === 'failed' && <pre className="w-full whitespace-pre-wrap text-xs text-rose-800 dark:text-rose-200">{step.error}</pre>}
            </li>
          )
        })}
      </ol>

      <button onClick={run} disabled={running}>
        {running ? '⏳ Workflow running…' : '🚀 Run the workflow'}
      </button>

      {finished && (
        <p role="status" className="font-semibold">
          {published
            ? '🎉 All green: the site is published on GitHub Pages.'
            : failedStep
              ? `🛡️ "${failedStep.name}" failed: nothing is published, users don't see the bug.`
              : '✅ All green. On a PR, nothing is published: the PR shows a ✓ and can be merged.'}
        </p>
      )}
    </div>
  )
}

// 🧪 Challenges
// 1. Break "Unit tests" and run on main: which steps are skipped? Find the needs keyword in ci-et-pages.yml.
// 2. On a PR, no "main only" step runs: where is the condition in the real workflow?
// 3. Step order: why run types and unit tests BEFORE the E2E tests? (hint: look at the durations)
