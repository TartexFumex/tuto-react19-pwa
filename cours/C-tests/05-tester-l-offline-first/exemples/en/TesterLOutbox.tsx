import { useState } from 'react'
import Dexie, { type Table } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, LanceurDeTests, vi } from '../../../mini-vitest.tsx'

interface Item {
  id: string
  name: string
}
interface OutboxEntry {
  seq?: number
  itemId: string
}

class GroceriesDb extends Dexie {
  items!: Table<Item, string>
  outbox!: Table<OutboxEntry, number>
  constructor(name: string) {
    super(name)
    this.version(1).stores({ items: 'id', outbox: '++seq, itemId' })
  }
}

// Write the item AND the outbox entry in the SAME transaction: all or nothing.
async function importItems(db: GroceriesDb, items: Item[]) {
  await db.transaction('rw', db.items, db.outbox, async () => {
    for (const a of items) {
      await db.items.add(a)
      await db.outbox.add({ itemId: a.id })
    }
  })
}

type Send = (batch: OutboxEntry[]) => Promise<void>

export default function TesterLOutbox() {
  const [bug, setBug] = useState(false)

  // Sends the outbox then empties it… only if sending succeeded.
  async function sync(db: GroceriesDb, send: Send) {
    const batch = await db.outbox.toArray()
    if (batch.length === 0) return 0
    if (bug) await db.outbox.clear() // 🐛 we empty BEFORE knowing whether sending worked
    await send(batch)
    await db.outbox.bulkDelete(batch.map((e) => e.seq!))
    return batch.length
  }

  function tests() {
    describe('outbox (your browser’s real IndexedDB)', () => {
      let db: GroceriesDb

      // A fresh, uniquely named database for each test… deleted afterwards.
      beforeEach(() => {
        db = new GroceriesDb(`test-outbox-en-${crypto.randomUUID()}`)
      })
      afterEach(() => db.delete())

      it('every added item creates an entry in the outbox', async () => {
        await importItems(db, [
          { id: 'a', name: 'Apples' },
          { id: 'b', name: 'Milk' },
        ])
        expect(await db.items.count()).toBe(2)
        expect((await db.outbox.toArray()).map((e) => e.itemId)).toEqual(['a', 'b'])
      })

      it('is atomic: an error cancels everything (even items already written)', async () => {
        const duplicate = [
          { id: 'a', name: 'Apples' },
          { id: 'a', name: 'Apples again' }, // same key => ConstraintError
        ]
        await expect(importItems(db, duplicate)).rejects.toThrow()
        expect(await db.items.count()).toBe(0)
        expect(await db.outbox.count()).toBe(0)
      })

      it('empties the outbox after a successful send', async () => {
        await importItems(db, [{ id: 'a', name: 'Apples' }])
        const send = vi.fn().mockResolvedValue(undefined)
        expect(await sync(db, send)).toBe(1)
        expect(send).toHaveBeenCalledTimes(1)
        expect(await db.outbox.count()).toBe(0)
      })

      it('KEEPS the outbox if sending fails (to retry later)', async () => {
        await importItems(db, [{ id: 'a', name: 'Apples' }])
        const send = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
        await expect(sync(db, send)).rejects.toThrow('Failed to fetch')
        expect(await db.outbox.count()).toBe(1)
      })
    })
  }

  return (
    <div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={bug} onChange={(e) => setBug(e.target.checked)} />
        🐛 Empty the outbox <em>before</em> sending (classic bug)
      </label>
      <p className="text-sm opacity-80">
        These tests use your browser's real IndexedDB (DevTools Application tab while they run). In Vitest, the same thing runs on{' '}
        <code>fake-indexeddb</code>.
      </p>
      <LanceurDeTests titre="outbox.test.ts" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Turn on the bug: a single test goes red. Describe what the user would experience on the underground.
// 2. Move db.outbox.add out of the transaction (two separate transactions): does the atomicity test notice?
// 3. Add a test: a second sync with nothing new must not call send.
