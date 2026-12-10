import { openDB, type DBSchema } from 'idb'
import { useEffect, useState } from 'react'

interface Note {
  id?: number
  text: string
  createdAt: number
}

interface NotesDB extends DBSchema {
  notes: {
    key: number
    value: Note
    indexes: { 'by-date': number }
  }
}

// The opening promise is created only once (when the module loads).
const dbPromise = openDB<NotesDB>('tuto-notes-idb-en', 1, {
  upgrade(db) {
    const store = db.createObjectStore('notes', { keyPath: 'id', autoIncrement: true })
    store.createIndex('by-date', 'createdAt')
  },
})

export default function NotesWithIdb() {
  const [notes, setNotes] = useState<Note[]>([])
  const [text, setText] = useState('')

  // With idb, nothing is reactive: you must read the database again after every write.
  async function reload() {
    const db = await dbPromise
    const all = await db.getAllFromIndex('notes', 'by-date')
    setNotes(all.reverse())
  }

  useEffect(() => {
    reload()
  }, [])

  async function add() {
    if (!text.trim()) return
    const db = await dbPromise
    await db.add('notes', { text: text.trim(), createdAt: Date.now() })
    setText('')
    reload()
  }

  async function remove(id: number) {
    const db = await dbPromise
    await db.delete('notes', id)
    reload()
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="A note…" />
        <button onClick={add}>Add</button>
      </div>
      <ul>
        {notes.map((n) => (
          <li key={n.id}>
            {n.text} <small>({new Date(n.createdAt).toLocaleTimeString('en-GB')})</small>{' '}
            <button onClick={() => remove(n.id!)}>✕</button>
          </li>
        ))}
      </ul>
      <p style={{ fontSize: 13 }}>
        Reload the page: the notes are still there. Look at them in the browser tools,{' '}
        <strong>Application → IndexedDB → tuto-notes-idb-en</strong> tab.
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Add a "Clear all" button (hint: db.clear('notes')).
// 2. Open this example in a 2nd tab and add a note: does the 1st tab update?
//    (No! Compare with the Dexie example.)
