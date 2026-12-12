import { useState } from 'react'

// Render counter, outside of React, just for the demo.
const renders = new Map<string, number>()

// A deliberately slow component (≈ 40 ms per render) that is NOT compiled.
function SlowList({ tag, items }: { tag: string; items: string[] }) {
  const start = performance.now()
  while (performance.now() - start < 40) {
    // heating up the CPU 🔥
  }
  renders.set(tag, (renders.get(tag) ?? 0) + 1)
  return (
    <div style={{ fontSize: 13 }}>
      <strong>SlowList rendered {renders.get(tag)} times</strong>
      <ul>
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  )
}

const ITEMS = ['Components', 'Props', 'State', 'Hooks', 'Actions']

function ClassicParent() {
  const [text, setText] = useState('')
  const items = ITEMS.map((i) => `${i} ✔︎`) // a new array on every render
  return (
    <section style={{ border: '2px solid #ef4444', borderRadius: 12, padding: 12 }}>
      <h3>🐢 Without the compiler</h3>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type fast here…" />
      <SlowList tag="classic" items={items} />
    </section>
  )
}

function CompiledParent() {
  'use memo' // ← the React Compiler optimizes this component ("annotation" mode)
  const [text, setText] = useState('')
  const items = ITEMS.map((i) => `${i} ✔︎`)
  return (
    <section style={{ border: '2px solid #10b981', borderRadius: 12, padding: 12 }}>
      <h3>⚡ With the compiler</h3>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type fast here…" />
      <SlowList tag="compiled" items={items} />
    </section>
  )
}

export default function WithAndWithoutCompiler() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
      <ClassicParent />
      <CompiledParent />
    </div>
  )
}

// 🧪 Challenges
// 1. Type a sentence in each field. Which one lags? Compare the render counters.
// 2. Both parents have identical code, apart from the directive: the compiler
//    memoized `items` and the <SlowList> element.
// 3. Without the compiler, reproduce the same result with memo() and useMemo().
// 4. Display {text} in SlowList (by passing a prop): what happens to the optimization?
