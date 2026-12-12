import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { describe, expect, it, LanceurDeTests, render, screen, userEvent, vi } from '../../../mini-vitest.tsx'

type State = { message: string | null; error: string | null }

function SubmitButton() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Sending…' : 'Add'}</button>
}

// The component under test: a React 19 form with an Action.
function AddItem({ save }: { save: (name: string) => Promise<void> }) {
  const [state, action] = useActionState<State, FormData>(
    async (_previous, form) => {
      const name = String(form.get('name')).trim()
      if (!name) return { message: null, error: 'Give your item a name.' }
      try {
        await save(name)
        return { message: `${name} added ✅`, error: null }
      } catch {
        return { message: null, error: 'Saving failed, try again.' }
      }
    },
    { message: null, error: null },
  )

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <label>
        Item <input name="name" />
      </label>
      <SubmitButton />
      {state.message && <p role="status">{state.message}</p>}
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  )
}

function tests() {
  describe('<AddItem /> (useActionState + useFormStatus)', () => {
    it('rejects an empty name without calling the server', async () => {
      const user = userEvent.setup()
      const save = vi.fn()
      render(<AddItem save={save} />)
      await user.click(screen.getByRole('button', { name: 'Add' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Give your item a name')
      expect(save).not.toHaveBeenCalled()
    })

    it('disables the button while sending, then confirms', async () => {
      const user = userEvent.setup()
      // A "controlled" promise: the server only answers when we call resolve()
      const { promise, resolve } = Promise.withResolvers<void>()
      const save = vi.fn(() => promise)
      render(<AddItem save={save} />)

      await user.type(screen.getByLabelText('Item'), 'Apples')
      await user.click(screen.getByRole('button', { name: 'Add' }))

      // Intermediate state, visible only because the promise is waiting
      expect(await screen.findByRole('button', { name: 'Sending…' })).toBeDisabled()
      expect(save).toHaveBeenCalledWith('Apples')

      resolve()
      expect(await screen.findByRole('status')).toHaveTextContent('Apples added ✅')
      expect(screen.getByRole('button', { name: 'Add' })).toBeEnabled()
    })

    it('shows an error if the server fails', async () => {
      const user = userEvent.setup()
      render(<AddItem save={vi.fn().mockRejectedValue(new Error('offline'))} />)
      await user.type(screen.getByLabelText('Item'), 'Milk')
      await user.click(screen.getByRole('button', { name: 'Add' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Saving failed')
    })
  })
}

const slowServer = () => new Promise<void>((ok) => setTimeout(ok, 1000))

export default function TesterUneAction() {
  return (
    <div>
      <AddItem save={slowServer} />
      <LanceurDeTests titre="AddItem.test.tsx" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. In the 2nd test, call resolve() BEFORE checking "Sending…": what happens?
// 2. After a successful add, the field should be cleared (that's the default behaviour of a <form action>). Test it with toHaveValue('').
// 3. Add a test: two quick submissions must call save only once.
