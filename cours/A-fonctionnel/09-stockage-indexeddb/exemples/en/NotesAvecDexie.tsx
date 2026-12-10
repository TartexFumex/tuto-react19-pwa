import Dexie, { type EntityTable } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

interface Note {
  id: string
  text: string
  color: 'yellow' | 'pink' | 'blue'
  favorite: 0 | 1 // 0/1 rather than boolean: IndexedDB doesn't index booleans
  createdAt: number
}

const db = new Dexie('tuto-notes-dexie-en') as Dexie & {
  notes: EntityTable<Note, 'id'>
}
db.version(1).stores({ notes: 'id, favorite, color, createdAt' })

const BACKGROUNDS = { yellow: '#fef08a', pink: '#fbcfe8', blue: '#bfdbfe' }

export default function NotesWithDexie() {
  const [filter, setFilter] = useState<'all' | 'favorites'>('all')

  // useLiveQuery re-runs the query automatically as soon as the data changes,
  // including from another tab or a service worker.
  const notes = useLiveQuery(
    () =>
      filter === 'favorites'
        ? db.notes.where('favorite').equals(1).reverse().sortBy('createdAt')
        : db.notes.orderBy('createdAt').reverse().toArray(),
    [filter],
  )
  const total = useLiveQuery(() => db.notes.count(), [])

  async function add(formData: FormData) {
    const text = String(formData.get('text') ?? '').trim()
    if (!text) return
    await db.notes.add({
      id: crypto.randomUUID(),
      text,
      color: formData.get('color') as Note['color'],
      favorite: 0,
      createdAt: Date.now(),
    })
    // No need to "reload": useLiveQuery takes care of it.
  }

  return (
    <div>
      <form action={add} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <input name="text" placeholder="A note…" />
        <select name="color" defaultValue="yellow">
          <option value="yellow">🟨 Yellow</option>
          <option value="pink">🩷 Pink</option>
          <option value="blue">🟦 Blue</option>
        </select>
        <button>Add</button>
      </form>
      <p>
        <button onClick={() => setFilter('all')} disabled={filter === 'all'}>
          All ({total ?? '…'})
        </button>{' '}
        <button onClick={() => setFilter('favorites')} disabled={filter === 'favorites'}>
          ⭐ Favorites
        </button>
      </p>
      {!notes ? (
        <p>Loading…</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {notes.map((n) => (
            <div key={n.id} style={{ background: BACKGROUNDS[n.color], color: '#222', padding: 10, borderRadius: 8, width: 140, boxShadow: '0 2px 6px #0002' }}>
              <p style={{ margin: 0 }}>{n.text}</p>
              <button onClick={() => db.notes.update(n.id, { favorite: n.favorite ? 0 : 1 })}>{n.favorite ? '⭐' : '☆'}</button>{' '}
              <button onClick={() => db.notes.delete(n.id)}>✕</button>
            </div>
          ))}
        </div>
      )}
      <p style={{ fontSize: 13 }}>
        🪄 Open the playground in a <strong>second tab</strong> on this example and add a note: it appears in both
        tabs!
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Add a filter by color (hint: db.notes.where('color').equals('pink')).
// 2. Add a version 2 of the schema with an indexed "pinned" field, and an .upgrade() migration.
// 3. Add a "Delete non-favorite notes" button using a single query.
