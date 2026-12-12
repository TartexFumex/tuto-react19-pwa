import { useOptimistic, useState, startTransition } from 'react'

interface Message {
  id: string
  text: string
  sending?: boolean
}

// A slow fake API that fails if the message contains "error".
async function sendToServer(text: string): Promise<Message> {
  await new Promise((r) => setTimeout(r, 1500))
  if (text.toLowerCase().includes('error')) throw new Error('The server rejected the message')
  return { id: crypto.randomUUID(), text }
}

export default function OptimisticChat() {
  const [messages, setMessages] = useState<Message[]>([{ id: '1', text: 'Hi! 👋' }])
  const [error, setError] = useState<string | null>(null)
  const [optimistic, addOptimistic] = useOptimistic(messages, (current, newMessage: Message) => [
    ...current,
    { ...newMessage, sending: true },
  ])

  async function send(formData: FormData) {
    const text = String(formData.get('text') ?? '').trim()
    if (!text) return
    setError(null)
    addOptimistic({ id: crypto.randomUUID(), text }) // displayed right away
    try {
      const saved = await sendToServer(text)
      startTransition(() => setMessages((m) => [...m, saved]))
    } catch (e) {
      // Nothing to undo: when the action ends, the optimistic list goes back to `messages`.
      startTransition(() => setError((e as Error).message))
    }
  }

  return (
    <div style={{ maxWidth: 360 }}>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {optimistic.map((m) => (
          <li
            key={m.id}
            style={{
              margin: '6px 0',
              padding: '6px 10px',
              borderRadius: 12,
              background: '#6d4aff',
              color: 'white',
              opacity: m.sending ? 0.5 : 1,
              transition: 'opacity .3s',
            }}
          >
            {m.text} {m.sending && <small>(sending…)</small>}
          </li>
        ))}
      </ul>
      {error && <p style={{ color: 'crimson' }}>⚠️ {error}</p>}
      <form action={send} style={{ display: 'flex', gap: 8 }}>
        <input name="text" placeholder='Type "error" to test a failure' style={{ flex: 1 }} />
        <button>Send</button>
      </form>
    </div>
  )
}

// 🧪 Challenges
// 1. Send a message containing "error": watch the ghost message disappear.
// 2. Add a ❤️ button to each message with an optimistic like counter.
