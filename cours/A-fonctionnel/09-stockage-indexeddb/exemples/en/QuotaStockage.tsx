import { useEffect, useState } from 'react'

function format(bytes = 0) {
  const units = ['B', 'kB', 'MB', 'GB']
  let i = 0
  let v = bytes
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i++
  }
  return `${v.toFixed(1)} ${units[i]}`
}

export default function StorageQuota() {
  const [estimate, setEstimate] = useState<StorageEstimate | null>(null)
  const [persistent, setPersistent] = useState<boolean | null>(null)

  async function refresh() {
    setEstimate(await navigator.storage.estimate())
    setPersistent(await navigator.storage.persisted())
  }

  useEffect(() => {
    refresh()
  }, [])

  const percentage = estimate?.quota ? ((estimate.usage ?? 0) / estimate.quota) * 100 : 0

  return (
    <div>
      <p>
        Used: <strong>{format(estimate?.usage)}</strong> out of a quota of <strong>{format(estimate?.quota)}</strong>
      </p>
      <div style={{ height: 12, background: '#8883', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${Math.max(percentage, 0.5)}%`, height: '100%', background: '#6d4aff' }} />
      </div>
      <p>
        Persistent storage: <strong>{persistent === null ? '…' : persistent ? '✅ yes' : '❌ no (may be wiped if the device runs out of space)'}</strong>
      </p>
      {!persistent && (
        <button
          onClick={async () => {
            await navigator.storage.persist()
            refresh()
          }}
        >
          Request persistent storage
        </button>
      )}
    </div>
  )
}

// 🧪 Challenges
// 1. Add lots of notes in the Dexie example, then come back here: has the usage changed?
// 2. Display the used percentage with one decimal.
