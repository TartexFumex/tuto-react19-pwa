# 09 · 🗄️ Offline storage: IndexedDB, idb and Dexie

> 🎯 **Objectives**: choose where to store data in the browser, understand **IndexedDB**, use it comfortably with **idb**, then with **Dexie** and its reactive `useLiveQuery` queries.

## Where to store what?

| Storage | Capacity | API | For what |
|---|---|---|---|
| `localStorage` | ~5 MB | synchronous, strings only | small preferences (theme, language) |
| **Cache Storage** | large | asynchronous, HTTP requests/responses | app files, network responses (module 08) |
| **IndexedDB** | large (often hundreds of MB, or more) | asynchronous, structured objects, indexes | **the app's data** |

> ⚠️ `localStorage` is **synchronous**: it blocks the main thread, and it isn't available from a service worker. For business data, we use IndexedDB.

## IndexedDB in short

IndexedDB is a **NoSQL database** built into the browser:

- a **database** contains **object stores** (the equivalent of tables);
- each store contains **JavaScript objects** identified by a **key**;
- **indexes** let you search and sort by other properties;
- every operation happens inside a **transaction**;
- the structure evolves through **versions**: you bump the number and describe the migration.

The native API predates promises: it works with `onsuccess`/`onerror` events and is very verbose. So we use a small library on top of it.

## idb: IndexedDB with promises (≈ 1 kB)

```bash
npm install idb
```

```ts
import { openDB, type DBSchema } from 'idb'

interface Note { id?: number; text: string; createdAt: number }

// The typed schema: TypeScript knows each store, its key and its indexes.
interface NotesDB extends DBSchema {
  notes: { key: number; value: Note; indexes: { 'by-date': number } }
}

const db = await openDB<NotesDB>('notes', 1, {
  upgrade(db) {                                   // called on creation or version change
    const store = db.createObjectStore('notes', { keyPath: 'id', autoIncrement: true })
    store.createIndex('by-date', 'createdAt')
  },
})

await db.add('notes', { text: 'Buy bread', createdAt: Date.now() })
const all = await db.getAllFromIndex('notes', 'by-date')
await db.delete('notes', 3)
```

idb stays close to the native API: perfect to understand it, or for a simple need.

👉 Example: [NotesAvecIdb](exemples/en/NotesAvecIdb.tsx)

## Dexie: a real, comfortable database

```bash
npm install dexie dexie-react-hooks
```

Dexie adds a query language, simple migrations, and above all **reactive queries**: a component that reads the database updates **by itself** when the data changes, even if the change comes from another tab or from the service worker.

```ts
import Dexie, { type EntityTable } from 'dexie'

interface Item { id: string; name: string; taken: 0 | 1; createdAt: number }

export const db = new Dexie('shopping') as Dexie & {
  items: EntityTable<Item, 'id'>
}

// "id" = primary key; the other listed fields are indexes.
db.version(1).stores({ items: 'id, taken, createdAt' })
```

```tsx
import { useLiveQuery } from 'dexie-react-hooks'

function List() {
  const items = useLiveQuery(() => db.items.orderBy('createdAt').toArray(), [])
  if (!items) return <p>Loading…</p>      // undefined during the first load
  return <ul>{items.map((a) => <li key={a.id}>{a.name}</li>)}</ul>
}

// Anywhere (event handler, Action, service worker…):
await db.items.add({ id: crypto.randomUUID(), name: 'Apples', taken: 0, createdAt: Date.now() })
await db.items.update(id, { taken: 1 })
await db.items.where('taken').equals(1).delete()
```

> 💡 **Booleans and indexes**: IndexedDB can't index `true`/`false`. We store `0`/`1` when we want to filter on it.

> 💡 **Identifiers**: in offline-first, we generate identifiers **on the client** with `crypto.randomUUID()`. An object created offline thus already has its final identifier, and the server can't assign it a different one.

### Migrations

To add an index or transform data, we declare a new version **without deleting the old ones**:

```ts
db.version(1).stores({ items: 'id, taken, createdAt' })
db.version(2)
  .stores({ items: 'id, taken, createdAt, aisle' })          // new index
  .upgrade((tx) => tx.table('items').toCollection().modify((a) => { a.aisle ??= 'misc' }))
```

👉 Example: [NotesAvecDexie](exemples/en/NotesAvecDexie.tsx) (open it in **two browser tabs**!)

## Not losing data: persistent storage

By default, storage is "best effort": if the device runs out of space, the browser may erase it. You can ask for it to be **persistent**:

```ts
const granted = await navigator.storage.persist()
const { usage, quota } = await navigator.storage.estimate()
```

Chrome grants it automatically to installed or frequently visited sites; Firefox asks the user.

> ⚠️ On Safari (iOS), the data of a **non-installed** site that hasn't been visited for 7 days may be deleted. A PWA installed on the home screen isn't affected. One more reason to **sync** with a server (next module).

👉 Example: [QuotaStockage](exemples/en/QuotaStockage.tsx)

## Key takeaways

- App data ➜ IndexedDB; files ➜ Cache Storage; small preferences ➜ localStorage.
- idb: IndexedDB with promises and types, very lightweight.
- Dexie + `useLiveQuery`: reactive queries, the interface follows the database automatically.
- Client-generated identifiers, booleans indexed as 0/1, persistent storage.

---

⬅️ [PWA: manifest and service worker](../08-pwa-service-worker/README.en.md) · ➡️ [Syncing](../10-synchronisation/README.en.md)
