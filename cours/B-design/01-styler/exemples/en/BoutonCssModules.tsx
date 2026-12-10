import type { ComponentProps } from 'react'
// Vite transforms the classes: styles.bouton is, for example, "_bouton_1x2y3".
// (The CSS file is shared with the French version, hence its French class names.)
import styles from '../Bouton.module.css'

type Variant = 'principal' | 'fantome' | 'succes' // primary, ghost, success

function Button({ variant = 'principal', className, ...props }: { variant?: Variant } & ComponentProps<'button'>) {
  return <button className={[styles.bouton, styles[variant], className].filter(Boolean).join(' ')} {...props} />
}

export default function ButtonCssModules() {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <Button>Primary</Button>
      <Button variant="fantome">Ghost</Button>
      <Button variant="succes">Success ✓</Button>
      <p style={{ width: '100%', fontSize: 13 }}>
        Real name of the <code>styles.bouton</code> class: <code>{styles.bouton}</code>
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Open Bouton.module.css and add a "danger" variant (red). Add it to the Variant type.
// 2. Inspect a button in the browser: find the transformed class name.
