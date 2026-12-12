import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

// A fake API that takes 1.5 s to answer and rejects some usernames.
async function signUp(username: string): Promise<string | null> {
  await new Promise((r) => setTimeout(r, 1500))
  if (['admin', 'root'].includes(username.toLowerCase())) return `The username "${username}" is already taken.`
  return null
}

interface State {
  error?: string
  members: string[]
}

// A reusable button that reads the status of ITS parent form.
function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending, data } = useFormStatus()
  return (
    <button type="submit" disabled={pending}>
      {pending ? `⏳ Signing up ${data?.get('username')}…` : children}
    </button>
  )
}

export default function SignupWithActions() {
  const [state, action, isPending] = useActionState(
    async (previous: State, formData: FormData): Promise<State> => {
      const username = String(formData.get('username') ?? '').trim()
      if (username.length < 3) return { ...previous, error: '3 characters minimum.' }
      const error = await signUp(username)
      if (error) return { ...previous, error }
      return { error: undefined, members: [...previous.members, username] }
    },
    { members: [] },
  )

  return (
    <div>
      {/* No state per field, no preventDefault: React handles everything. */}
      <form action={action} style={{ display: 'flex', gap: 8 }}>
        <input name="username" placeholder='Username (try "admin")' />
        <SubmitButton>Sign up</SubmitButton>
      </form>
      {state.error && <p style={{ color: 'crimson' }}>❌ {state.error}</p>}
      <p>{isPending ? 'Sending…' : `${state.members.length} member(s)`}</p>
      <ul>
        {state.members.map((p) => (
          <li key={p}>✅ {p}</li>
        ))}
      </ul>
    </div>
  )
}

// 🧪 Challenges
// 1. Add an "email" field and validate it in the action.
// 2. Notice that the field empties after a successful submission: React resets the <form>.
// 3. Click very fast several times with different usernames: submissions are processed in order.
