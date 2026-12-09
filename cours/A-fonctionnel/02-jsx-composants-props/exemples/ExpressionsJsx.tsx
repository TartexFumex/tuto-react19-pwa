const utilisateur = { prenom: 'Grace', nom: 'Hopper', naissance: 1906 }

function nomComplet(u: typeof utilisateur) {
  return `${u.prenom} ${u.nom}`
}

export default function ExpressionsJsx() {
  const age = new Date().getFullYear() - utilisateur.naissance
  const couleur = age > 100 ? 'crimson' : 'seagreen'

  // Un fragment <>…</> regroupe plusieurs éléments sans ajouter de <div>.
  return (
    <>
      <h2>{nomComplet(utilisateur)}</h2>
      <p style={{ color: couleur, fontWeight: 'bold' }}>
        Elle aurait {age} ans aujourd'hui.
      </p>
      <p className="note">
        Calcul en direct : 21 × 2 = {21 * 2}. Booléens, null et undefined n'affichent rien : [{true}
        {null}
        {undefined}].
      </p>
      <label htmlFor="champ">Un label lié à un champ :</label> <input id="champ" />
    </>
  )
}

// 🧪 Défis
// 1. Ajoute une propriété "metier" à l'objet utilisateur et affiche-la.
// 2. Mets la date de naissance à 1950 : la couleur change-t-elle ? Pourquoi ?
// 3. Essaie d'écrire `class="note"` à la place de className : que dit l'éditeur ?
