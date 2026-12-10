import { startTransition, useOptimistic, useState } from 'react'
import { describe, expect, it, LanceurDeTests, render, screen, userEvent, vi, waitFor } from '../../../mini-vitest.tsx'

// The component under test: an optimistic "Like".
function LikeButton({ send }: { send: (liked: boolean) => Promise<void> }) {
  const [liked, setLiked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [optimisticLiked, setOptimisticLiked] = useOptimistic(liked)

  function toggle() {
    const wanted = !optimisticLiked
    setError(null)
    startTransition(async () => {
      setOptimisticLiked(wanted) // shown right away
      try {
        await send(wanted)
        startTransition(() => setLiked(wanted)) // confirmed by the server
      } catch {
        setError('No network: your “like” wasn’t saved.')
      } // on failure, the transition ends and the optimistic value disappears
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button aria-pressed={optimisticLiked} onClick={toggle}>
        {optimisticLiked ? '❤️' : '🤍'} Like
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}

function tests() {
  describe('<LikeButton /> (useOptimistic)', () => {
    it('shows the “like” immediately, before the server answers', async () => {
      const user = userEvent.setup()
      const { promise, resolve } = Promise.withResolvers<void>()
      render(<LikeButton send={vi.fn(() => promise)} />)

      await user.click(screen.getByRole('button', { name: /Like/ }))
      // The server hasn't answered yet…
      expect(screen.getByRole('button', { name: /Like/ })).toHaveAttribute('aria-pressed', 'true')

      resolve()
      // …and after the response, the value stays (the real state took over)
      await new Promise((r) => setTimeout(r, 50))
      expect(screen.getByRole('button', { name: /Like/ })).toHaveAttribute('aria-pressed', 'true')
    })

    it('rolls back and explains why if the server fails', async () => {
      const user = userEvent.setup()
      const { promise, reject } = Promise.withResolvers<void>()
      render(<LikeButton send={vi.fn(() => promise)} />)

      await user.click(screen.getByRole('button', { name: /Like/ }))
      expect(screen.getByRole('button', { name: /Like/ })).toHaveAttribute('aria-pressed', 'true')

      reject(new Error('offline'))
      expect(await screen.findByRole('alert')).toHaveTextContent('No network')
      // The optimistic value disappears at the end of the transition, one render later: we wait.
      await waitFor(() => expect(screen.getByRole('button', { name: /Like/ })).toHaveAttribute('aria-pressed', 'false'))
    })
  })
}

export default function TesterOptimiste() {
  const [down, setDown] = useState(false)
  const send = (_liked: boolean) =>
    new Promise<void>((ok, ko) => setTimeout(() => (down ? ko(new Error('offline')) : ok()), 1200))
  return (
    <div>
      <LikeButton send={send} />
      <label className="mt-2 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={down} onChange={(e) => setDown(e.target.checked)} />
        Simulate a server failure (the heart rolls back after 1.2 s)
      </label>
      <LanceurDeTests titre="LikeButton.test.tsx" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Replace useOptimistic with a plain useState updated after the response: which test fails?
// 2. Add a test: a quick double click (like then unlike) must end up "not liked".
// 3. The error message should disappear on the next click. Does the code do it? Write the test.
