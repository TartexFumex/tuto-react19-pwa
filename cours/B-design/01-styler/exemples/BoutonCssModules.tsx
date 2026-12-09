import type { ComponentProps } from 'react'
// Vite transforme les classes : styles.bouton vaut par exemple "_bouton_1x2y3".
import styles from './Bouton.module.css'

type Variante = 'principal' | 'fantome' | 'succes'

function Bouton({ variante = 'principal', className, ...props }: { variante?: Variante } & ComponentProps<'button'>) {
  return <button className={[styles.bouton, styles[variante], className].filter(Boolean).join(' ')} {...props} />
}

export default function BoutonCssModules() {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <Bouton>Principal</Bouton>
      <Bouton variante="fantome">Fantôme</Bouton>
      <Bouton variante="succes">Succès ✓</Bouton>
      <p style={{ width: '100%', fontSize: 13 }}>
        Nom réel de la classe <code>styles.bouton</code> : <code>{styles.bouton}</code>
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Ouvre Bouton.module.css et ajoute une variante "danger" (rouge). Ajoute-la au type Variante.
// 2. Inspecte un bouton dans le navigateur : retrouve le nom de classe transformé.
