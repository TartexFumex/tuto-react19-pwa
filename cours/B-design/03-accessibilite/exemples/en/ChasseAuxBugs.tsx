import { useState } from 'react'

// 🐞 This form contains AT LEAST 7 accessibility problems.
// Your challenge: find and fix them all (solutions at the bottom of the file).
export default function BugHunt() {
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)

  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 'bold' }}>Contact</div>

      <div onClick={() => setOpen(!open)} style={{ cursor: 'pointer', userSelect: 'none' }}>
        {open ? '▼' : '▶'} Show the form
      </div>

      {open && (
        <div style={{ display: 'grid', gap: 8, maxWidth: 320, marginTop: 8 }}>
          <input placeholder="Your email" style={{ outline: 'none' }} />
          <textarea placeholder="Your message" style={{ outline: 'none' }} />
          <p style={{ color: '#c4c4c4', fontSize: 12 }}>All fields are required.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <div
              onClick={() => setSent(true)}
              style={{ background: '#6d4aff', color: 'white', padding: '6px 12px', borderRadius: 8, cursor: 'pointer' }}
            >
              Send
            </div>
            <button onClick={() => setOpen(false)}>✕</button>
          </div>
          {sent && <div style={{ color: 'green' }}>Message sent!</div>}
        </div>
      )}
    </div>
  )
}

/* 🔍 Solutions (don't look too soon!)
 1. The title is a <div>: use a real <h2> heading.
 2. The "Show the form" button is a <div>: impossible to reach with the keyboard.
    ➜ <button aria-expanded={open}>, with the arrow as aria-hidden.
 3. The fields have no <label> (a placeholder isn't a label: it disappears when typing).
 4. outline: 'none' removes the focus indicator: keyboard users no longer know where they are.
 5. The #c4c4c4 hint text on a white background has a contrast of about 1.7:1 (4.5:1 is required).
 6. "Send" is a <div>: use <button type="submit"> inside a real <form>.
 7. The "✕" button has no accessible name: add aria-label="Close".
 8. "Message sent!" isn't announced: add role="status" (or aria-live="polite").
 Bonus: required fields should have the required attribute.
*/
