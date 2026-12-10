# 10 · 🔄 Offline-first syncing

> 🎯 **Objectives**: write locally first then sync, set up a **queue** (outbox), an **incremental** sync, handle **deletions** and **conflicts**, and trigger the sync at the right time (**Background Sync**, network coming back).

## The principle

```
                 ┌──────────── instant write ───────────────────┐
  Interface ─────┤                                               ▼
     ▲           │                                     IndexedDB (Dexie)
     │           │                                     ├─ items        ← the UI's source of truth
     └── useLiveQuery ◄────────────────────────────────┤
                                                       └─ outbox       ← changes to send
                                                              │
                                     when the network is there ▼
                                                       Server  ⇄  other devices
```

1. The interface always **reads** the local database (with `useLiveQuery`): it is instant, network or not.
2. Every **write** changes the local database **and** adds an entry to an `outbox` table, **in the same transaction**.
3. A **sync engine** flushes the outbox to the server (*push*), then fetches changes from other devices (*pull*).

The user never sees a spinner: at worst, a small "3 changes pending" indicator.

## 1. Write locally + outbox

```ts
db.version(1).stores({
  items: 'id, updatedAt',
  outbox: '++seq',                 // auto-increment: the sending order is preserved
  meta: 'key',                     // to store the sync cursor
})

export async function addItem(name: string) {
  const item = { id: crypto.randomUUID(), name, taken: 0, deleted: 0, updatedAt: Date.now() }
  await db.transaction('rw', db.items, db.outbox, async () => {
    await db.items.put(item)
    await db.outbox.add({ item })          // what will need to be sent
  })
  requestSync()                            // try right away if possible
}
```

> 💡 The **transaction** guarantees you never have a changed item without its outbox entry (or the other way round), even if the tab closes halfway.

## 2. Deletions: "tombstones"

If we really delete an item locally, how do we tell the server (and other devices) that it's gone? We **mark** it as deleted (`deleted: 1`) and sync that change like any other. The interface filters out deleted items. This is called a **tombstone**.

## 3. Push then pull, incrementally

```ts
async function sync() {
  // PUSH: send the pending changes
  const pending = await db.outbox.toArray()
  const since = (await db.meta.get('cursor'))?.value ?? 0

  const response = await fetch('/api/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ changes: pending.map((e) => e.item), since }),
  })
  if (!response.ok) throw new Error('Sync rejected')
  const { changes, cursor } = await response.json()

  await db.transaction('rw', db.items, db.outbox, db.meta, async () => {
    // remove from the outbox what was sent (and only that)
    await db.outbox.bulkDelete(pending.map((e) => e.seq))
    // PULL: apply what changed elsewhere since our last pass
    for (const remote of changes) await merge(remote)
    await db.meta.put({ key: 'cursor', value: cursor })
  })
}
```

The **cursor** (a version number or a server-side date) avoids downloading everything again: we only ask for what changed **since** the last sync.

## 4. Conflicts

Two devices edit the same item offline. Which one wins? The common strategies:

| Strategy | Principle | When |
|---|---|---|
| **Last-write-wins** (LWW) | The most recent change (`updatedAt`) wins | Simple data; the most widely used |
| Per-field merge | LWW, but field by field (one renames, the other checks the box: keep both) | Objects with independent fields |
| Ask the user | Keep both versions and show a choice | Important documents |
| CRDT | Structures that merge mathematically without conflicts (Yjs, Automerge) | Real-time collaborative editing |

```ts
async function merge(remote: Item) {
  const local = await db.items.get(remote.id)
  const pending = await db.outbox.filter((e) => e.item.id === remote.id).count()
  // a more recent local change, not sent yet, wins
  if (local && pending > 0 && local.updatedAt > remote.updatedAt) return
  await db.items.put(remote)
}
```

> ⚠️ `updatedAt` comes from the device's clock, which can be wrong. For more robustness, the server can assign a version number. LWW is enough for a shopping list!

👉 Example: [SimulateurSynchro](exemples/en/SimulateurSynchro.tsx): two phones, a server, network cuts and conflicts to resolve.

## 5. When to sync?

| Trigger | How |
|---|---|
| Right after a write | call `sync()` directly (if online) |
| When the network comes back | `window.addEventListener('online', sync)` |
| When returning to the app | `document.addEventListener('visibilitychange', …)` |
| Regularly | `setInterval(sync, 30_000)` to fetch the others' changes |
| **App closed** | **Background Sync** (service worker) |

### Background Sync

The **Background Sync API** lets you ask the browser: "wake up my service worker as soon as the network comes back", **even if the tab has been closed**.

```ts
// In the page
const registration = await navigator.serviceWorker.ready
if ('sync' in registration) await registration.sync.register('shopping-sync')

// In the service worker (sw.ts, injectManifest strategy)
self.addEventListener('sync', (event) => {
  if (event.tag === 'shopping-sync') event.waitUntil(sync())
})
```

Since Dexie also works in a service worker, **the same** `sync()` code is shared between the page and the service worker.

> ⚠️ Background Sync only exists in **Chromium**-based browsers (Chrome, Edge, Android). Firefox and Safari don't have it: that's why we **always** keep the page-side triggers (online, visibility, interval). This is **progressive enhancement**.

> 💡 Workbox also offers `BackgroundSyncPlugin`, which automatically replays failed `POST` requests. Handy for a "fire and forget" form; for a real offline-first app, an outbox in IndexedDB gives more control (showing pending changes, merging, conflicts).

### Avoiding simultaneous syncs

Several triggers can fire at the same time, and several tabs can be running. The **Web Locks API** guarantees that only one sync runs at a time, even across tabs and the service worker:

```ts
await navigator.locks.request('sync', { ifAvailable: true }, async (lock) => {
  if (!lock) return            // another sync is already running
  await reallySync()
})
```

## Key takeaways

- The interface reads and writes **locally**; an **outbox** keeps the changes to send.
- Write + outbox in **the same transaction**; deletions = **tombstones**.
- Push then **incremental** pull with a cursor; **last-write-wins** conflicts to start with.
- Background Sync when possible, page-side triggers **always**; a lock against concurrent syncs.

The **final project** puts all of this into practice. 🎉

> 🗂️ The final project's code (in `projet-final/`) is written in French; its README explains how it is organized.

---

⬅️ [Offline storage](../09-stockage-indexeddb/README.en.md) · ➡️ Part B: [Styling in React](../../B-design/01-styler/README.en.md)
