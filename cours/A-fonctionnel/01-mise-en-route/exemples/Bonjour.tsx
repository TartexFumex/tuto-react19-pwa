// Un composant React est une fonction :
//  - dont le nom commence par une majuscule,
//  - qui renvoie du JSX (la description de ce qu'il faut afficher).
export default function Bonjour() {
  const prenom: string = 'Ada'
  const heure = new Date().toLocaleTimeString('fr-FR')

  return (
    <div>
      <h2>Bonjour {prenom} 👋</h2>
      <p>Ce composant a été rendu à {heure}.</p>
      <p>Bienvenue dans React 19 avec TypeScript !</p>
    </div>
  )
}

// 🧪 Défis
// 1. Remplace "Ada" par ton prénom et regarde la page se mettre à jour toute seule.
// 2. Affiche le résultat de 6 * 7 dans un nouveau paragraphe.
// 3. Écris `const prenom: string = 42` : que te dit ton éditeur ?
