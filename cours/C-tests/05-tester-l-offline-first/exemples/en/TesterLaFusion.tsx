import { useState } from 'react'
import { describe, expect, it, LanceurDeTests } from '../../../mini-vitest.tsx'

interface Item {
  id: string
  name: string
  bought: 0 | 1
  deleted: 0 | 1
  updatedAt: number
}

// The final project's function (projet-final/src/sync/fusion.ts):
// returns the item to write, or null to keep the local version.
function merge(local: Item | undefined, remote: Item, pending: boolean): Item | null {
  if (!local) return remote
  if (pending && local.updatedAt > remote.updatedAt) return null
  if (local.updatedAt === remote.updatedAt && JSON.stringify(local) === JSON.stringify(remote)) return null
  return remote
}

// A "naive" version: the server is always right.
function mergeNaive(_local: Item | undefined, remote: Item): Item | null {
  return remote
}

const item = (changes: Partial<Item>): Item => ({ id: 'a1', name: 'Apples', bought: 0, deleted: 0, updatedAt: 1000, ...changes })

export default function TesterLaFusion() {
  const [naive, setNaive] = useState(false)
  const doMerge = naive ? mergeNaive : merge

  function tests() {
    describe('merge (last-write-wins)', () => {
      it('takes the remote item if it doesn’t exist locally', () => {
        const remote = item({})
        expect(doMerge(undefined, remote, false)).toBe(remote)
      })

      it('takes the remote version if it’s newer', () => {
        const remote = item({ bought: 1, updatedAt: 2000 })
        expect(doMerge(item({ updatedAt: 1000 }), remote, false)).toEqual(remote)
      })

      it('protects a newer local change not yet sent', () => {
        const local = item({ name: 'Organic apples', updatedAt: 3000 })
        const remote = item({ updatedAt: 2000 })
        expect(doMerge(local, remote, true)).toBeNull()
      })

      it('accepts a newer remote deletion (tombstone)', () => {
        const remote = item({ deleted: 1, updatedAt: 2000 })
        expect(doMerge(item({}), remote, false)).toEqual(remote)
      })

      it('doesn’t rewrite an identical item (avoids waking useLiveQuery)', () => {
        expect(doMerge(item({}), item({}), false)).toBeNull()
      })
    })
  }

  return (
    <div>
      <p>
        Scenario: you rename "Apples" to "Organic apples" <strong>on the underground</strong> (offline). Meanwhile, the server sends
        back an old version. Your change must survive.
      </p>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={naive} onChange={(e) => setNaive(e.target.checked)} />
        Use a naive merge ("the server is always right")
      </label>
      <LanceurDeTests titre="merge.test.ts" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Turn on the naive merge: which tests still pass? Which one represents real data loss?
// 2. What happens if local and remote have the same updatedAt but different names? Write the test, decide the rule.
// 3. Add a test: an OLDER local change, even if pending, must give way to the remote one.
