import { useEffect, useEffectEvent, useState } from 'react'

// A fake "connection" to a chat room.
function connect(room: string, log: (m: string) => void) {
  log(`🔌 Connecting to #${room}…`)
  const t = setTimeout(() => log(`✅ Connected to #${room}`), 600)
  return () => {
    clearTimeout(t)
    log(`👋 Disconnected from #${room}`)
  }
}

export default function EffectEvent() {
  const [room, setRoom] = useState('general')
  const [emoji, setEmoji] = useState('🙂')
  const [log, setLog] = useState<string[]>([])

  // Always reads the LATEST emoji value, without being a dependency of the effect.
  const write = useEffectEvent((message: string) => {
    setLog((j) => [...j.slice(-7), `${emoji} ${message}`])
  })

  useEffect(() => {
    return connect(room, (m) => write(m))
  }, [room]) // ✅ changing the emoji doesn't cause a reconnection

  return (
    <div>
      <label>
        Room:{' '}
        <select value={room} onChange={(e) => setRoom(e.target.value)}>
          <option value="general">#general</option>
          <option value="react">#react</option>
          <option value="pwa">#pwa</option>
        </select>
      </label>{' '}
      <label>
        Mood:{' '}
        <select value={emoji} onChange={(e) => setEmoji(e.target.value)}>
          <option>🙂</option>
          <option>🚀</option>
          <option>🐢</option>
        </select>
      </label>
      <pre style={{ background: '#0001', padding: 8, borderRadius: 8, minHeight: 120 }}>{log.join('\n')}</pre>
    </div>
  )
}

// 🧪 Challenges
// 1. Change the mood: the log shows no reconnection. Change the room: it shows one.
// 2. Replace `write` with a regular function using `emoji` and add emoji to the dependencies.
//    What happens now when you change the mood?
