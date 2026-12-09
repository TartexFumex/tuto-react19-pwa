import { openDB, type DBSchema } from 'idb'
import { useEffect, useState } from 'react'

interface Note {
  id?: number
  texte: string
  creeLe: number
}

interface NotesDB extends DBSchema {
  notes: {
    key: number
    value: Note
    indexes: { 'par-date': number }
  }
}

// La promesse d'ouverture est créée une seule fois (au chargement du module).
const dbPromise = openDB<NotesDB>('tuto-notes-idb', 1, {
  upgrade(db) {
    const store = db.createObjectStore('notes', { keyPath: 'id', autoIncrement: true })
    store.createIndex('par-date', 'creeLe')
  },
})

export default function NotesAvecIdb() {
  const [notes, setNotes] = useState<Note[]>([])
  const [texte, setTexte] = useState('')

  // Avec idb, rien n'est réactif : il faut relire la base après chaque écriture.
  async function recharger() {
    const db = await dbPromise
    const toutes = await db.getAllFromIndex('notes', 'par-date')
    setNotes(toutes.reverse())
  }

  useEffect(() => {
    recharger()
  }, [])

  async function ajouter() {
    if (!texte.trim()) return
    const db = await dbPromise
    await db.add('notes', { texte: texte.trim(), creeLe: Date.now() })
    setTexte('')
    recharger()
  }

  async function supprimer(id: number) {
    const db = await dbPromise
    await db.delete('notes', id)
    recharger()
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input value={texte} onChange={(e) => setTexte(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ajouter()} placeholder="Une note…" />
        <button onClick={ajouter}>Ajouter</button>
      </div>
      <ul>
        {notes.map((n) => (
          <li key={n.id}>
            {n.texte} <small>({new Date(n.creeLe).toLocaleTimeString('fr-FR')})</small>{' '}
            <button onClick={() => supprimer(n.id!)}>✕</button>
          </li>
        ))}
      </ul>
      <p style={{ fontSize: 13 }}>
        Recharge la page : les notes sont toujours là. Regarde-les dans les outils du navigateur, onglet{' '}
        <strong>Application → IndexedDB → tuto-notes-idb</strong>.
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute un bouton "Tout effacer" (indice : db.clear('notes')).
// 2. Ouvre cet exemple dans un 2e onglet et ajoute une note : le 1er onglet se met-il à jour ?
//    (Non ! Compare avec l'exemple Dexie.)
