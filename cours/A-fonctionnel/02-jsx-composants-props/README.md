# 02 · 🧩 JSX, composants et props

> 🎯 **Objectifs** : écrire du JSX, découper une interface en composants, leur passer des données typées avec les **props**, afficher des listes et du contenu conditionnel.

## Le JSX

Le JSX ressemble à du HTML, mais c'est du JavaScript : chaque balise est transformée en appel de fonction. Quelques différences à connaître :

| HTML | JSX | Pourquoi |
|---|---|---|
| `class="titre"` | `className="titre"` | `class` est un mot réservé en JS |
| `for="email"` | `htmlFor="email"` | idem pour `for` |
| `onclick="..."` | `onClick={maFonction}` | camelCase et une vraie fonction |
| `style="color: red"` | `style={{ color: 'red' }}` | un objet JS |
| `<br>` | `<br />` | toutes les balises doivent être fermées |

Les **accolades** `{ }` permettent d'insérer n'importe quelle *expression* JavaScript : une variable, un calcul, un appel de fonction, un ternaire. Pas d'instruction (`if`, `for`) directement dans le JSX.

```tsx
const nom = 'Ada'
return <h1 className="titre">Bonjour {nom.toUpperCase()} ! {2 + 2} messages</h1>
```

Un composant ne renvoie qu'**un seul élément racine**. Pour en grouper plusieurs sans ajouter de `<div>`, utilise un **fragment** : `<>…</>`.

👉 Exemple : [ExpressionsJsx](exemples/ExpressionsJsx.tsx)

## Les props : passer des données à un composant

Les props sont les **paramètres** d'un composant. Le parent les passe comme des attributs ; l'enfant les reçoit dans un objet, qu'on déstructure. Avec TypeScript, on décrit leur forme avec une `interface` (ou un `type`) :

```tsx
interface CarteProps {
  nom: string
  age: number
  role?: 'dev' | 'design'   // le ? rend la prop optionnelle ; l'union limite les valeurs
}

function Carte({ nom, age, role = 'dev' }: CarteProps) {   // valeur par défaut
  return <p>{nom}, {age} ans, {role}</p>
}

<Carte nom="Ada" age={36} />          // ✅
<Carte nom="Ada" />                    // ❌ TypeScript : il manque "age"
<Carte nom="Ada" age={36} role="pm" /> // ❌ "pm" n'est pas autorisé
```

> ⚠️ Les props sont en **lecture seule**. Un composant ne doit jamais modifier ses props : pour une valeur qui change, on utilise le **state** (module suivant).

👉 Exemple : [CarteProfil](exemples/CarteProfil.tsx)

## La composition avec `children`

Tout ce que tu places entre les balises ouvrante et fermante d'un composant arrive dans la prop spéciale `children`. Son type est `ReactNode` (texte, élément, liste, `null`…). C'est la base de la composition : des composants « boîtes » qui ne savent pas ce qu'ils contiennent.

```tsx
import type { ReactNode } from 'react'

function Panneau({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="panneau">
      <h2>{titre}</h2>
      {children}
    </section>
  )
}

<Panneau titre="Profil">
  <p>N'importe quel contenu ici.</p>
</Panneau>
```

On peut aussi passer des éléments dans d'autres props (`icone={<Etoile />}`) : on parle de « slots ».

👉 Exemple : [Composition](exemples/Composition.tsx)

## Rendu conditionnel

```tsx
{estConnecte ? <Profil /> : <BoutonConnexion />}   // l'un ou l'autre
{messages.length > 0 && <Badge n={messages.length} />}  // ou rien
```

> ⚠️ Piège classique : `{messages.length && <Badge />}` affiche `0` quand la liste est vide ! Compare explicitement (`> 0`).

Pour des cas plus complexes, calcule une variable avant le `return`, ou fais un `return` anticipé.

## Afficher une liste

On transforme un tableau de données en tableau d'éléments avec `map`. Chaque élément doit avoir une prop **`key`** unique et stable parmi ses frères : React s'en sert pour savoir quel élément a été ajouté, déplacé ou supprimé.

```tsx
<ul>
  {fruits.map((fruit) => (
    <li key={fruit.id}>{fruit.nom}</li>
  ))}
</ul>
```

> 💡 Utilise un identifiant venant des données. L'index du tableau (`key={i}`) pose des problèmes dès que la liste est triée, filtrée ou modifiée.

👉 Exemple : [ListesEtConditions](exemples/ListesEtConditions.tsx)

## À retenir

- Le JSX, c'est du JavaScript : `{ }` pour les expressions, `className`, balises fermées.
- Un composant = une fonction qui reçoit des **props typées** et renvoie du JSX.
- `children: ReactNode` permet de composer des composants.
- Listes : `map` + `key` stable. Conditions : ternaire ou `&&` (attention au `0`).

---

⬅️ [Mise en route](../01-mise-en-route/README.md) · ➡️ [State, événements et formulaires](../03-state-evenements-formulaires/README.md)
