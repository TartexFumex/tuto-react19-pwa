import { useState, type FormEvent } from 'react'
import { beforeEach, describe, expect, it, LanceurDeTests, render, screen, userEvent, vi, type Mock } from '../../../mini-vitest.tsx'

interface Data {
  email: string
  password: string
}

// The component under test: it doesn't know what happens after submitting, it calls onSubmit.
function SignUp({ onSubmit }: { onSubmit: (d: Data) => void }) {
  const [error, setError] = useState<string | null>(null)
  const [accepted, setAccepted] = useState(false)

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email'))
    const password = String(form.get('password'))
    if (!email.includes('@')) return setError('This email address looks incomplete.')
    if (password.length < 8) return setError('The password must be at least 8 characters long.')
    setError(null)
    onSubmit({ email, password })
  }

  return (
    <form onSubmit={submit} noValidate className="grid max-w-sm gap-2">
      <label className="grid">
        Email
        <input name="email" type="email" aria-invalid={error?.includes('email') || undefined} />
      </label>
      <label className="grid">
        Password
        <input name="password" type="password" />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        I accept the terms
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={!accepted}>Create my account</button>
    </form>
  )
}

function tests() {
  describe('<SignUp />', () => {
    let onSubmit: Mock<(d: Data) => void>
    beforeEach(() => {
      onSubmit = vi.fn()
    })

    it('blocks submission until the terms are accepted', async () => {
      const user = userEvent.setup()
      render(<SignUp onSubmit={onSubmit} />)
      const button = screen.getByRole('button', { name: 'Create my account' })
      expect(button).toBeDisabled()
      await user.click(screen.getByRole('checkbox', { name: /terms/ }))
      expect(button).toBeEnabled()
    })

    it('shows an error for an invalid email, without calling onSubmit', async () => {
      const user = userEvent.setup()
      render(<SignUp onSubmit={onSubmit} />)
      await user.type(screen.getByLabelText('Email'), 'ada.example.com')
      await user.type(screen.getByLabelText('Password'), 'password')
      await user.click(screen.getByRole('checkbox', { name: /terms/ }))
      await user.click(screen.getByRole('button', { name: 'Create my account' }))

      expect(screen.getByRole('alert')).toHaveTextContent('looks incomplete')
      expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('sends the data when everything is correct', async () => {
      const user = userEvent.setup()
      render(<SignUp onSubmit={onSubmit} />)
      await user.click(screen.getByRole('checkbox', { name: /terms/ }))
      await user.type(screen.getByLabelText('Email'), 'ada@example.com')
      await user.type(screen.getByLabelText('Password'), 'lovelace1815{Enter}') // Enter in a field submits the form

      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com', password: 'lovelace1815' })
      expect(screen.queryByRole('alert')).toBeNull()
    })
  })
}

export default function TesterUnFormulaire() {
  const [sent, setSent] = useState<string | null>(null)
  return (
    <div>
      <SignUp onSubmit={(d) => setSent(d.email)} />
      {sent && <p>✅ Account created for {sent}</p>}
      <LanceurDeTests titre="SignUp.test.tsx" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Remove the text of the "Password" <label> (replacing it with a placeholder): what does the test say?
// 2. Add a check: the password must contain a digit. Test first!
// 3. After an error, focus should go to the faulty field. Write the test with toHaveFocus(), then implement it.
