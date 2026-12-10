import { useId, useState } from 'react'

export default function AnnouncementsAndErrors() {
  const id = useId()
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<string[]>([])
  const [announcement, setAnnouncement] = useState('')

  function add(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('The name must contain at least 2 characters.')
      return
    }
    setError(null)
    setItems((a) => [...a, name.trim()])
    // This sentence will be read by the screen reader, without moving the focus.
    setAnnouncement(`${name.trim()} added. ${items.length + 1} item(s) in the list.`)
    setName('')
  }

  return (
    <div>
      <form onSubmit={add} noValidate style={{ display: 'grid', gap: 6, maxWidth: 320 }}>
        <label htmlFor={id}>Item name</label>
        <input
          id={id}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          style={{ borderColor: error ? 'crimson' : undefined }}
        />
        {error ? (
          <p id={`${id}-error`} role="alert" style={{ color: 'crimson', margin: 0 }}>
            <span aria-hidden>⚠️ </span>
            {error}
          </p>
        ) : (
          <p id={`${id}-hint`} style={{ margin: 0, fontSize: 13, opacity: 0.7 }}>
            For example: "Apples"
          </p>
        )}
        <button>Add</button>
      </form>

      <ul aria-label="Items">
        {items.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ul>

      {/* Announcement area: invisible but read by screen readers */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <p style={{ fontSize: 13 }}>
        Last announcement for screen readers: <em>{announcement || '(none)'}</em>
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Turn on VoiceOver (Cmd+F5 on Mac) or NVDA, then add an item: listen to the announcement.
// 2. Use only the keyboard (Tab, Enter) to add three items.
