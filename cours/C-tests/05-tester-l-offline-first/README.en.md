# 05 · 📴 Testing offline-first

> 🎯 **Objectives**: test an app that works offline at every level. We test data **merging** (pure logic), **local storage** (Dexie on a fake IndexedDB), the **queue** (outbox) and syncing with a fake server, and finally components that react to the **network**.

An offline-first app has more paths than a classic one: online, offline, network coming back, conflict between two devices, failure in the middle of a sync… Impossible to check everything by hand. Good news: the structure from module [A-10](../../A-fonctionnel/10-synchronisation/README.en.md) was designed to be testable.

## The pyramid applied to the final project

| Level | What we test | How | In the repository |
|---|---|---|---|
| 🧮 Unit | *last-write-wins* merging | pure function | [fusion.test.ts](../../../projet-final/src/sync/fusion.test.ts) |
| 🗄️ Integration | local writes + outbox + sync | real Dexie on **fake-indexeddb**, fake in-memory server | [moteur.test.ts](../../../projet-final/src/sync/moteur.test.ts) |
| 🧩 Component | the list, the form, undo | Testing Library + jsdom | [PageListe.test.tsx](../../../projet-final/src/pages/PageListe.test.tsx) |
| 🎭 End-to-end | service worker, real offline, reload | Playwright | [courses.spec.ts](../../../projet-final/e2e/courses.spec.ts) (module [06](../06-e2e-et-ci/README.en.md)) |

(The final project's code is in French: `fusion` = merge, `moteur` = engine, `courses` = groceries.)

## 1. Merging: the core, as pure logic

The *last-write-wins* rule (module A-10) is a `merge(local, remote, pending)` function with no React or IndexedDB. We list **every case** that matters:

- nothing locally → take the remote one;
- the remote one is newer → it wins;
- a **pending** local change that's newer → it's protected;
- a deletion (tombstone `deleted: 1`) is merged like any change.

This is where sync bugs are most serious (lost data!) and tests are cheapest. See [TesterLaFusion](exemples/en/TesterLaFusion.tsx).

## 2. Storage: IndexedDB… without a browser

jsdom has no IndexedDB. **fake-indexeddb** provides a complete in-memory implementation:

```ts
// vitest.config.ts
test: {
  environment: 'jsdom',
  setupFiles: ['fake-indexeddb/auto', './test-setup.ts'], // indexedDB exists in tests
}
```

Dexie then works normally. The golden rule is still **isolation**: each test starts from an empty database.

```ts
beforeEach(async () => {
  await Promise.all([db.items.clear(), db.outbox.clear(), db.meta.clear()])
})
```

Another option: a uniquely named database per test, deleted afterwards (`await db.delete()`). That's what [TesterLOutbox](exemples/en/TesterLOutbox.tsx) does, running here on your browser's **real** IndexedDB.

What to check:

- ✍️ every local write **also** creates an entry in the outbox;
- ⚛️ both writes are **atomic** (same transaction): if one fails, neither is kept;
- 📤 after a successful send, the outbox is emptied; after a **failure**, it's **kept** to retry.

## 3. Sync: a fake in-memory server

To test the sync engine without a network, the final project reuses **the server's real logic**, in memory, and replaces `fetch` to call it directly:

```ts
const server = createSyncServer(null) // no file: everything in memory
vi.stubGlobal('fetch', async (_url: string, init: RequestInit) =>
  Response.json(server.sync(JSON.parse(init.body as string))),
)
```

You can then write complete scenarios: "two devices edit the same item", "the device receives a deletion", "the network drops while sending" (`vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))`).

> ⚠️ **Time**: with *last-write-wins*, two writes in the same millisecond have the same `updatedAt`. Inject the clock, or wait a few milliseconds between two writes in the test: a test that fails "one time in ten" is often a timing problem.

## 4. The network: simulating `navigator.onLine`

A component that reads `navigator.onLine` and listens to `online` / `offline` is tested by **redefining** the property then dispatching the event:

```ts
function simulateNetwork(online: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => online })
  window.dispatchEvent(new Event(online ? 'online' : 'offline'))
}

act(() => simulateNetwork(false))
expect(screen.getByRole('status')).toHaveTextContent('Offline')
```

`act()` is needed here: **you** trigger the update, not Testing Library (module [04](../04-asynchrone-et-react-19/README.en.md)). Don't forget to restore the real property after the test. See [SimulerHorsLigne](exemples/en/SimulerHorsLigne.tsx).

## What jsdom can't do

| API | In unit tests | Where to really test it |
|---|---|---|
| Service worker, app cache | ❌ missing | Playwright (module 06) |
| Background Sync, Web Locks | ❌ missing | the code must check they exist (`'locks' in navigator`) and have a plan B, which we test |
| `navigator.storage.estimate()` | ❌ | to be simulated (`vi.stubGlobal`) |
| Real offline + reload | ❌ | Playwright: `context.setOffline(true)` |

Testing a plan B is an excellent habit: if the API is missing, the app must keep working.

## Key takeaways

- Merging is a pure function: test **all** conflict cases, that's where data gets lost.
- `fake-indexeddb/auto` gives tests an IndexedDB; each test starts from an empty database.
- Check the outbox: created with the write, emptied after success, **kept** after failure.
- A fake in-memory server enables complete sync scenarios with no network.
- `Object.defineProperty(navigator, 'onLine', …)` + an `offline` event, inside an `act()`.
- Service worker and real offline: that's Playwright's job.

---

⬅️ [Async and React 19](../04-asynchrone-et-react-19/README.en.md) · ➡️ [End-to-end and CI](../06-e2e-et-ci/README.en.md)
