interface Tache {
  id: number
  titre: string
  faite: boolean
  priorite: 'basse' | 'haute'
}

const taches: Tache[] = [
  { id: 1, titre: 'Apprendre le JSX', faite: true, priorite: 'haute' },
  { id: 2, titre: 'Comprendre les props', faite: true, priorite: 'haute' },
  { id: 3, titre: 'Découvrir le state', faite: false, priorite: 'haute' },
  { id: 4, titre: 'Arroser les plantes', faite: false, priorite: 'basse' },
]

function LigneTache({ tache }: { tache: Tache }) {
  return (
    <li style={{ textDecoration: tache.faite ? 'line-through' : 'none' }}>
      {tache.faite ? '✅' : '⬜'} {tache.titre}
      {tache.priorite === 'haute' && !tache.faite && <strong> 🔥 urgent</strong>}
    </li>
  )
}

export default function ListesEtConditions() {
  const restantes = taches.filter((t) => !t.faite)

  return (
    <div>
      <h2>Ma liste</h2>
      {restantes.length > 0 ? (
        <p>Il reste {restantes.length} tâche(s).</p>
      ) : (
        <p>🎉 Tout est fait !</p>
      )}
      <ul>
        {taches.map((t) => (
          // La key identifie chaque élément de façon stable.
          <LigneTache key={t.id} tache={t} />
        ))}
      </ul>
    </div>
  )
}

// 🧪 Défis
// 1. Passe toutes les tâches à "faite: true" pour voir le message de victoire.
// 2. Affiche d'abord les tâches urgentes (indice : trie une copie avec toSorted).
// 3. Retire la prop key : quel avertissement apparaît dans la console du navigateur ?
// 4. Remplace `restantes.length > 0 ? … : …` par `restantes.length && …` avec une liste vide.
//    Que s'affiche-t-il ?
