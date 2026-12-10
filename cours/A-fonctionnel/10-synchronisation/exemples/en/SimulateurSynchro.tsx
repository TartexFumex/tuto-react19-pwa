import { useState } from 'react'

// A 100% in-memory simulation of two devices and a server,
// with an outbox, a sync cursor and last-write-wins resolution.

interface Item {
  id: string
  name: string
  taken: boolean
  deleted: boolean
  updatedAt: number
}

interface Device {
  name: string
  online: boolean
  items: Record<string, Item>
  outbox: Item[]
  cursor: number
}

interface Server {
  items: Record<string, Item & { version: number }>
  version: number
}

let clock = 1000
const now = () => ++clock // a logical clock, for a readable demo

const START: Item = { id: 'a1', name: 'Apples', taken: false, deleted: false, updatedAt: 1000 }

function newDevice(name: string): Device {
  return { name, online: true, items: { a1: START }, outbox: [], cursor: 1 }
}

export default function SyncSimulator() {
  const [devices, setDevices] = useState<Device[]>([newDevice('📱 Phone A'), newDevice('📱 Phone B')])
  const [server, setServer] = useState<Server>({ items: { a1: { ...START, version: 1 } }, version: 1 })
  const [log, setLog] = useState<string[]>([])

  const write = (m: string) => setLog((j) => [m, ...j].slice(0, 8))

  // Local write + add to the outbox
  function edit(i: number, item: Item) {
    const a = { ...item, updatedAt: now() }
    setDevices((list) =>
      list.map((d, k) => (k === i ? { ...d, items: { ...d.items, [a.id]: a }, outbox: [...d.outbox, a] } : d)),
    )
  }

  function sync(i: number) {
    const d = devices[i]
    if (!d.online) return write(`${d.name}: ✈️ offline, the sync will wait`)

    // PUSH: the server applies each change with last-write-wins
    const s = { items: { ...server.items }, version: server.version }
    for (const c of d.outbox) {
      const existing = s.items[c.id]
      if (!existing || c.updatedAt > existing.updatedAt) {
        s.items[c.id] = { ...c, version: ++s.version }
      } else {
        write(`${d.name}: ⚔️ conflict on "${c.name}", the server's version is more recent`)
      }
    }
    // PULL: everything that changed since the device's cursor
    const changes = Object.values(s.items).filter((x) => x.version > d.cursor)
    const items = { ...d.items }
    for (const { version: _v, ...c } of changes) items[c.id] = c

    setServer(s)
    setDevices((list) => list.map((x, k) => (k === i ? { ...x, items, outbox: [], cursor: s.version } : x)))
    write(`${d.name}: ⬆️ ${d.outbox.length} sent, ⬇️ ${changes.length} received`)
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
        {devices.map((d, i) => (
          <section key={d.name} style={{ border: '2px solid #8884', borderRadius: 16, padding: 10, opacity: d.online ? 1 : 0.85 }}>
            <h3 style={{ margin: 0 }}>{d.name}</h3>
            <label style={{ fontSize: 13 }}>
              <input
                type="checkbox"
                checked={d.online}
                onChange={(e) => setDevices((l) => l.map((x, k) => (k === i ? { ...x, online: e.target.checked } : x)))}
              />{' '}
              {d.online ? '📶 Online' : '✈️ Offline'}
            </label>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {Object.values(d.items)
                .filter((a) => !a.deleted)
                .map((a) => (
                  <li key={a.id} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <input type="checkbox" checked={a.taken} onChange={() => edit(i, { ...a, taken: !a.taken })} />
                    <input
                      value={a.name}
                      onChange={(e) => edit(i, { ...a, name: e.target.value })}
                      style={{ width: 100, textDecoration: a.taken ? 'line-through' : undefined }}
                    />
                    <button onClick={() => edit(i, { ...a, deleted: true })} title="Delete (tombstone)">
                      🗑️
                    </button>
                  </li>
                ))}
            </ul>
            <button onClick={() => edit(i, { id: crypto.randomUUID().slice(0, 4), name: 'New item', taken: false, deleted: false, updatedAt: 0 })}>
              ➕
            </button>{' '}
            <button onClick={() => sync(i)}>🔄 Sync</button>
            <p style={{ fontSize: 12, margin: '6px 0 0' }}>
              Outbox: {d.outbox.length} pending · cursor v{d.cursor}
            </p>
          </section>
        ))}
      </div>
      <section style={{ marginTop: 10, padding: 10, borderRadius: 16, background: '#6d4aff22' }}>
        <strong>☁️ Server (v{server.version})</strong>:{' '}
        {Object.values(server.items)
          .map((a) => `${a.deleted ? '🪦' : a.taken ? '✅' : '⬜'} ${a.name} (v${a.version})`)
          .join(' · ')}
      </section>
      <ol style={{ fontSize: 13 }}>
        {log.map((j, k) => (
          <li key={k}>{j}</li>
        ))}
      </ol>
    </div>
  )
}

// 🧪 Scenarios to play
// 1. Take A offline, rename "Apples" to "Pears", add an item. Sync A: nothing goes out.
//    Put A back online, sync A, then B: B receives everything.
// 2. Conflict: take A and B offline. Rename the item on A, THEN on B. Put them back online,
//    sync A then B. Who wins? (last-write-wins: the most recent change.)
// 3. Delete an item on B and sync: notice the tombstone 🪦 on the server.
