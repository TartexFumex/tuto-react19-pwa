# 03 · 🧠 State, événements et formulaires

> 🎯 **Objectifs** : rendre un composant interactif avec `useState`, réagir aux événements, mettre à jour objets et tableaux sans les muter, gérer un formulaire et partager un state entre composants.

## Pourquoi une simple variable ne suffit pas

```tsx
function Compteur() {
  let n = 0
  return <button onClick={() => n++}>{n}</button>   // ❌ reste bloqué à 0
}
```

Deux problèmes : modifier `n` ne demande pas à React de redessiner, et à chaque rendu `n` repart de 0. Il faut une mémoire **qui survit entre les rendus** et qui **déclenche un nouveau rendu** quand elle change : le **state**.

## `useState`

```tsx
import { useState } from 'react'

function Compteur() {
  const [n, setN] = useState(0)     // [valeur actuelle, fonction pour la changer]
  return <button onClick={() => setN(n + 1)}>{n}</button>
}
```

- `useState` est un **hook** : une fonction spéciale de React dont le nom commence par `use`.
- TypeScript **déduit** le type à partir de la valeur initiale (`number` ici). Quand ce n'est pas possible, on le précise : `useState<string | null>(null)`.
- Appeler `setN` **planifie** un nouveau rendu ; `n` ne change pas immédiatement dans le code en cours.

> ⚠️ **Règles des hooks** : appelle-les toujours au premier niveau du composant, jamais dans un `if`, une boucle ou une fonction imbriquée. React les identifie par leur ordre d'appel.

### La forme « fonction de mise à jour »

Si la nouvelle valeur dépend de l'ancienne, passe une fonction :

```tsx
setN(n + 1); setN(n + 1)                 // ➜ +1 seulement (n vaut la même chose deux fois)
setN((v) => v + 1); setN((v) => v + 1)   // ➜ +2
```

👉 Exemple : [Compteur](exemples/Compteur.tsx)

## Les événements

Les gestionnaires s'écrivent en camelCase (`onClick`, `onChange`, `onSubmit`, `onKeyDown`…) et reçoivent une **fonction**, pas un appel :

```tsx
<button onClick={direBonjour}>     ✅ passe la fonction
<button onClick={direBonjour()}>   ❌ l'appelle pendant le rendu !
<button onClick={() => supprimer(id)}>   ✅ fonction fléchée pour passer un argument
```

TypeScript type l'événement automatiquement quand tu écris le gestionnaire en ligne. Quand tu l'écris à part, utilise les types de React : `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>`, `React.MouseEvent<HTMLButtonElement>`…

## Objets et tableaux : ne jamais muter

React compare l'ancienne et la nouvelle valeur **par référence**. Si tu modifies l'objet existant, la référence ne change pas et React peut ignorer la mise à jour. On crée donc toujours une **copie** :

```tsx
// Objets : spread
setProfil({ ...profil, ville: 'Lyon' })

// Tableaux
setListe([...liste, nouvel])                          // ajouter
setListe(liste.filter((x) => x.id !== id))            // supprimer
setListe(liste.map((x) => (x.id === id ? { ...x, fait: true } : x)))  // modifier
setListe(liste.toSorted((a, b) => a.nom.localeCompare(b.nom)))         // trier (copie)
```

> ❌ À éviter : `push`, `splice`, `sort`, `reverse`, `liste[0] = …`, `profil.ville = …`

👉 Exemple : [ListeDeCourses](exemples/ListeDeCourses.tsx)

## Formulaires contrôlés

Un champ est **contrôlé** quand sa valeur vient du state et que chaque frappe met à jour ce state :

```tsx
const [email, setEmail] = useState('')
<input value={email} onChange={(e) => setEmail(e.target.value)} />
```

Avantage : la valeur est toujours disponible pour valider, formater ou désactiver un bouton en direct.

> 💡 React 19 propose aussi une approche **non contrôlée** très pratique avec `<form action={…}>` et `FormData` : c'est l'objet du module 05.

👉 Exemple : [FormulaireInscription](exemples/FormulaireInscription.tsx)

## Remonter le state

Quand deux composants frères doivent partager une donnée, on place le state dans leur **parent commun** et on le redescend en props, avec une fonction pour le modifier.

```
        Parent  (state: temperature)
        /               \
  SaisieCelsius     Verdict
 (valeur, onChange)  (valeur)
```

👉 Exemple : [RemonterLeState](exemples/RemonterLeState.tsx)

## À retenir

- `const [valeur, setValeur] = useState(initiale)` ; utilise `setValeur((v) => …)` si tu dépends de l'ancienne valeur.
- Événements : passe une fonction, ne l'appelle pas.
- Copie, ne mute jamais : spread, `map`, `filter`, `toSorted`.
- Un state partagé vit dans le parent commun.

---

⬅️ [JSX, composants et props](../02-jsx-composants-props/README.md) · ➡️ [Les hooks essentiels](../04-hooks/README.md)
