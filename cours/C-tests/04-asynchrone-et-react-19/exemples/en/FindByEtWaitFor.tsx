import { Suspense, use, useEffect, useState } from 'react'
import { act, describe, expect, it, LanceurDeTests, render, screen, userEvent, vi, waitFor } from '../../../mini-vitest.tsx'

interface Profile {
  name: string
  city: string
}
const ADA: Profile = { name: 'Ada Lovelace', city: 'London' }

// Version 1: "classic" loading with an effect, an error and a Retry button.
function ProfileCard({ load }: { load: () => Promise<Profile> }) {
  const [state, setState] = useState<{ type: 'loading' } | { type: 'ok'; profile: Profile } | { type: 'error' }>({ type: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState({ type: 'loading' })
    load()
      .then((profile) => !cancelled && setState({ type: 'ok', profile }))
      .catch(() => !cancelled && setState({ type: 'error' }))
    return () => {
      cancelled = true
    }
  }, [load, attempt])

  if (state.type === 'loading') return <p>Loading…</p>
  if (state.type === 'error')
    return (
      <p role="alert">
        Couldn’t load the profile. <button onClick={() => setAttempt((n) => n + 1)}>Retry</button>
      </p>
    )
  return (
    <article>
      <h3>{state.profile.name}</h3>
      <p>📍 {state.profile.city}</p>
    </article>
  )
}

// Version 2: React 19, the promise is read with use() under a <Suspense>.
function SuspenseProfile({ promise }: { promise: Promise<Profile> }) {
  const profile = use(promise)
  return <h3>{profile.name}</h3>
}

function tests() {
  describe('<ProfileCard />', () => {
    it('shows loading, then the profile', async () => {
      render(<ProfileCard load={vi.fn().mockResolvedValue(ADA)} />)
      expect(screen.getByText('Loading…')).toBeInTheDocument()
      // findBy… waits for the element to appear
      expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
      expect(screen.queryByText('Loading…')).toBeNull()
    })

    it('shows a useful error when the server is down', async () => {
      render(<ProfileCard load={vi.fn().mockRejectedValue(new Error('500'))} />)
      expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load')
    })

    it('retries after a failure', async () => {
      const user = userEvent.setup()
      // 1st call: failure. 2nd call: success.
      let calls = 0
      const load = vi.fn(() => (++calls === 1 ? Promise.reject(new Error('network')) : Promise.resolve(ADA)))
      render(<ProfileCard load={load} />)

      await user.click(await screen.findByRole('button', { name: 'Retry' }))

      expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
      // waitFor retries the assertion until it passes
      await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
    })
  })

  describe('<SuspenseProfile /> with use()', () => {
    it('shows the Suspense fallback, then the content', async () => {
      const { promise, resolve } = Promise.withResolvers<Profile>()
      // A component that suspends is rendered inside an async act() (a React 19 requirement)
      await act(async () => {
        render(
          <Suspense fallback={<p>Loading…</p>}>
            <SuspenseProfile promise={promise} />
          </Suspense>,
        )
      })
      expect(await screen.findByText('Loading…')).toBeInTheDocument()
      await act(async () => resolve(ADA))
      expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
    })
  })
}

const loadSlowly = () => new Promise<Profile>((ok) => setTimeout(() => ok(ADA), 800))

export default function FindByEtWaitFor() {
  const [key, setKey] = useState(0)
  return (
    <div>
      <div className="flex items-center gap-3">
        <ProfileCard key={key} load={loadSlowly} />
        <button onClick={() => setKey((c) => c + 1)}>Reload</button>
      </div>
      <LanceurDeTests titre="Profile.test.tsx" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Replace "await screen.findByRole" with "screen.getByRole" in the first test: why does it fail?
// 2. Add a test: the profile must NOT show if the component is unmounted before the response (think unmount()).
// 3. Test that "Retry" really calls load again, with toHaveBeenCalledTimes, without waitFor: is it reliable?
