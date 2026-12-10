import { Activity, useState } from 'react'

function Draft() {
  const [text, setText] = useState('')
  return (
    <textarea
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder="Write something, then switch tabs…"
      rows={4}
      style={{ width: '100%' }}
    />
  )
}

function Counter() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>Clicked {n} times</button>
}

type Tab = 'draft' | 'counter'

export default function TabsWithActivity() {
  const [tab, setTab] = useState<Tab>('draft')
  const [withActivity, setWithActivity] = useState(true)

  const button = (t: Tab, label: string) => (
    <button onClick={() => setTab(t)} style={{ fontWeight: tab === t ? 'bold' : undefined }}>
      {label}
    </button>
  )

  return (
    <div>
      <label>
        <input type="checkbox" checked={withActivity} onChange={(e) => setWithActivity(e.target.checked)} /> Use
        &lt;Activity&gt;
      </label>
      <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}>
        {button('draft', '📝 Draft')}
        {button('counter', '🔢 Counter')}
      </div>
      {withActivity ? (
        <>
          <Activity mode={tab === 'draft' ? 'visible' : 'hidden'}>
            <Draft />
          </Activity>
          <Activity mode={tab === 'counter' ? 'visible' : 'hidden'}>
            <Counter />
          </Activity>
        </>
      ) : (
        <>
          {tab === 'draft' && <Draft />}
          {tab === 'counter' && <Counter />}
        </>
      )}
      <p style={{ fontSize: 13 }}>
        {withActivity
          ? '✅ With <Activity>, the text and the counter survive a tab change.'
          : '❌ Without <Activity>, the hidden component is destroyed: its state is lost.'}
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Uncheck the box, write a draft, switch tabs and come back: what is left?
// 2. Add a third tab.
