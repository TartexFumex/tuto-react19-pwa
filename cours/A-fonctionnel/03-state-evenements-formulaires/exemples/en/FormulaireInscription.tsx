import { useState, type FormEvent } from 'react'

interface SignupForm {
  username: string
  email: string
  level: 'beginner' | 'intermediate' | 'expert'
  newsletter: boolean
}

const EMPTY: SignupForm = { username: '', email: '', level: 'beginner', newsletter: false }

export default function SignupFormDemo() {
  const [form, setForm] = useState<SignupForm>(EMPTY)
  const [sent, setSent] = useState<SignupForm | null>(null)

  // A generic function to update a single field.
  // keyof SignupForm guarantees you can only pass an existing field name.
  function update<K extends keyof SignupForm>(field: K, value: SignupForm[K]) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  const errors = {
    username: form.username.length > 0 && form.username.length < 3 ? '3 characters minimum' : null,
    email: form.email && !form.email.includes('@') ? 'Invalid email' : null,
  }
  const valid = form.username.length >= 3 && form.email.includes('@')

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // otherwise the browser reloads the page
    setSent(form)
    setForm(EMPTY)
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 10, maxWidth: 360 }}>
      <label>
        Username
        <input value={form.username} onChange={(e) => update('username', e.target.value)} style={{ display: 'block', width: '100%' }} />
        {errors.username && <small style={{ color: 'crimson' }}>{errors.username}</small>}
      </label>
      <label>
        Email
        <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} style={{ display: 'block', width: '100%' }} />
        {errors.email && <small style={{ color: 'crimson' }}>{errors.email}</small>}
      </label>
      <label>
        Level
        <select
          value={form.level}
          onChange={(e) => update('level', e.target.value as SignupForm['level'])}
          style={{ display: 'block' }}
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="expert">Expert</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={form.newsletter} onChange={(e) => update('newsletter', e.target.checked)} />{' '}
        Subscribe to the newsletter
      </label>
      <button type="submit" disabled={!valid}>
        Sign up
      </button>
      {sent && <pre style={{ fontSize: 12 }}>Received: {JSON.stringify(sent, null, 2)}</pre>}
    </form>
  )
}

// 🧪 Challenges
// 1. Remove e.preventDefault() and submit the form: what happens?
// 2. Add an "age" field (number) to the SignupForm type and to the form.
// 3. Try update('username', 42): what does TypeScript say?
