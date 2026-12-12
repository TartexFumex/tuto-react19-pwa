import type { ReactNode } from 'react'

// A "box" component: it doesn't know what it contains.
function Panel({ title, icon, children }: { title: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <section style={{ border: '2px solid #8b74ff', borderRadius: 12, padding: 16, margin: '8px 0' }}>
      <h3 style={{ display: 'flex', gap: 8, marginTop: 0 }}>
        {icon}
        {title}
      </h3>
      {children}
    </section>
  )
}

// A layout with two named "slots".
function TwoColumns({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      <div>{left}</div>
      <div>{right}</div>
    </div>
  )
}

export default function Composition() {
  return (
    <TwoColumns
      left={
        <Panel title="Recipe" icon="🍝">
          <p>Pasta, water, salt.</p>
        </Panel>
      }
      right={
        <Panel title="Tip" icon={<span title="light bulb">💡</span>}>
          <ul>
            <li>Salt the water once it boils.</li>
            <li>Keep a little of the cooking water.</li>
          </ul>
        </Panel>
      }
    />
  )
}

// 🧪 Challenges
// 1. Put a Panel inside another Panel.
// 2. Add a `footer?: ReactNode` prop to Panel, displayed at the bottom when provided.
