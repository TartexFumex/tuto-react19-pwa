import Dexie, { type EntityTable } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

interface Note {
  id: string
  texte: string
  couleur: 'jaune' | 'rose' | 'bleu'
  favori: 0 | 1 // 0/1 plutôt que boolean : IndexedDB n'indexe pas les booléens
  creeLe: number
}

const db = new Dexie('tuto-notes-dexie') as Dexie & {
  notes: EntityTable<Note, 'id'>
}
db.version(1).stores({ notes: 'id, favori, couleur, creeLe' })

const FONDS = { jaune: '#fef08a', rose: '#fbcfe8', bleu: '#bfdbfe' }

export default function NotesAvecDexie() {
  const [filtre, setFiltre] = useState<'toutes' | 'favoris'>('toutes')

  // useLiveQuery relance la requête automatiquement dès que les données changent,
  // y compris depuis un autre onglet ou un service worker.
  const notes = useLiveQuery(
    () =>
      filtre === 'favoris'
        ? db.notes.where('favori').equals(1).reverse().sortBy('creeLe')
        : db.notes.orderBy('creeLe').reverse().toArray(),
    [filtre],
  )
  const total = useLiveQuery(() => db.notes.count(), [])

  async function ajouter(formData: FormData) {
    const texte = String(formData.get('texte') ?? '').trim()
    if (!texte) return
    await db.notes.add({
      id: crypto.randomUUID(),
      texte,
      couleur: formData.get('couleur') as Note['couleur'],
      favori: 0,
      creeLe: Date.now(),
    })
    // Pas besoin de "recharger" : useLiveQuery s'en charge.
  }

  return (
    <div>
      <form action={ajouter} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <input name="texte" placeholder="Une note…" />
        <select name="couleur" defaultValue="jaune">
          <option value="jaune">🟨 Jaune</option>
          <option value="rose">🩷 Rose</option>
          <option value="bleu">🟦 Bleu</option>
        </select>
        <button>Ajouter</button>
      </form>
      <p>
        <button onClick={() => setFiltre('toutes')} disabled={filtre === 'toutes'}>
          Toutes ({total ?? '…'})
        </button>{' '}
        <button onClick={() => setFiltre('favoris')} disabled={filtre === 'favoris'}>
          ⭐ Favoris
        </button>
      </p>
      {!notes ? (
        <p>Chargement…</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {notes.map((n) => (
            <div key={n.id} style={{ background: FONDS[n.couleur], color: '#222', padding: 10, borderRadius: 8, width: 140, boxShadow: '0 2px 6px #0002' }}>
              <p style={{ margin: 0 }}>{n.texte}</p>
              <button onClick={() => db.notes.update(n.id, { favori: n.favori ? 0 : 1 })}>{n.favori ? '⭐' : '☆'}</button>{' '}
              <button onClick={() => db.notes.delete(n.id)}>✕</button>
            </div>
          ))}
        </div>
      )}
      <p style={{ fontSize: 13 }}>
        🪄 Ouvre le playground dans un <strong>deuxième onglet</strong> sur cet exemple, ajoute une note : elle apparaît
        dans les deux onglets !
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Ajoute un filtre par couleur (indice : db.notes.where('couleur').equals('rose')).
// 2. Ajoute une version 2 du schéma avec un champ "epinglee" indexé, et une migration .upgrade().
// 3. Ajoute un bouton "Supprimer les notes non favorites" en une seule requête.
