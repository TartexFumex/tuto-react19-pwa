// On décrit les props avec une interface TypeScript.
interface CarteProfilProps {
  nom: string
  metier: string
  emoji: string
  /** Optionnel grâce au "?" */
  disponible?: boolean
  /** Une union de chaînes : seules ces valeurs sont acceptées. */
  taille?: 'petite' | 'grande'
}

function CarteProfil({ nom, metier, emoji, disponible = false, taille = 'petite' }: CarteProfilProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: taille === 'grande' ? 24 : 12,
        margin: 6,
        border: '1px solid #ccc',
        borderRadius: 12,
        minWidth: 140,
      }}
    >
      <span style={{ fontSize: taille === 'grande' ? 56 : 32 }}>{emoji}</span>
      <strong>{nom}</strong>
      <small>{metier}</small>
      <small>{disponible ? '🟢 Disponible' : '⚪ Occupé·e'}</small>
    </div>
  )
}

export default function Demo() {
  return (
    <div>
      <CarteProfil nom="Ada" metier="Mathématicienne" emoji="🧮" disponible />
      <CarteProfil nom="Linus" metier="Développeur" emoji="🐧" />
      <CarteProfil nom="Margaret" metier="Ingénieure Apollo" emoji="🚀" taille="grande" disponible />
    </div>
  )
}

// 🧪 Défis
// 1. Retire la prop "emoji" d'une carte : lis l'erreur TypeScript.
// 2. Ajoute une prop optionnelle `competences?: string[]` et affiche-les en liste.
// 3. Passe taille="moyenne" : pourquoi est-ce refusé ? Ajoute cette valeur à l'union et gère-la.
