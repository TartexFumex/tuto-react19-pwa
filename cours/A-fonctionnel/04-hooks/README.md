# 04 · 🪝 Les hooks essentiels

> 🎯 **Objectifs** : synchroniser un composant avec le monde extérieur (`useEffect`), garder des références (`useRef`), partager des données sans « prop drilling » (`useContext`), structurer un state complexe (`useReducer`) et créer tes propres hooks.

## `useEffect` : se synchroniser avec l'extérieur

Un rendu doit rester **pur** : il calcule du JSX, sans effet de bord. Tout ce qui touche au monde extérieur (minuteur, abonnement, requête réseau, API du navigateur) se place dans un **effet**, exécuté *après* l'affichage.

```tsx
useEffect(() => {
  const id = setInterval(() => setSecondes((s) => s + 1), 1000)  // mise en place
  return () => clearInterval(id)                                  // nettoyage
}, [])                                                            // dépendances
```

Le tableau de **dépendances** dit quand relancer l'effet :

| Dépendances | L'effet s'exécute… |
|---|---|
| absent | après chaque rendu |
| `[]` | une fois au montage (et se nettoie au démontage) |
| `[userId]` | au montage, puis chaque fois que `userId` change |

La fonction de **nettoyage** s'exécute avant chaque nouvelle exécution et au démontage. En développement, `StrictMode` monte, démonte puis remonte chaque composant pour vérifier que ton nettoyage est correct.

> ⚠️ **Tu n'as souvent pas besoin d'un effet.** Une valeur calculable à partir des props ou du state se calcule directement pendant le rendu :
> ```tsx
> // ❌ const [total, setTotal] = useState(0); useEffect(() => setTotal(a + b), [a, b])
> // ✅ const total = a + b
> ```
> Et une action déclenchée par un clic va dans le gestionnaire d'événement, pas dans un effet.

### Charger des données

```tsx
useEffect(() => {
  const controleur = new AbortController()
  fetch(`/api/users/${id}`, { signal: controleur.signal })
    .then((r) => r.json())
    .then(setUtilisateur)
    .catch(() => {})
  return () => controleur.abort()   // annule la requête si id change entre-temps
}, [id])
```

C'est formateur à écrire une fois, mais en pratique on utilisera `use()` (module 05) ou TanStack Query (module 07), qui gèrent cache, erreurs et courses de requêtes.

👉 Exemples : [Chronometre](exemples/Chronometre.tsx), [RechercheAvecEffet](exemples/RechercheAvecEffet.tsx)

## `useRef` : une boîte qui ne déclenche pas de rendu

`useRef` renvoie un objet `{ current }` qui persiste entre les rendus. Le modifier **ne provoque pas** de nouveau rendu. Deux usages :

1. **Accéder à un élément du DOM** (focus, mesure, scroll, lecture d'une vidéo) :
   ```tsx
   const champ = useRef<HTMLInputElement>(null)
   <input ref={champ} />
   champ.current?.focus()
   ```
2. **Mémoriser une valeur** qui n'est pas affichée (id de minuteur, valeur précédente…).

> 💡 Ne lis pas et n'écris pas `ref.current` pendant le rendu : seulement dans les effets et les gestionnaires d'événements.

👉 Exemple : [FocusEtRef](exemples/FocusEtRef.tsx)

## `useContext` : éviter le « prop drilling »

Passer une donnée à travers cinq niveaux de composants qui ne s'en servent pas est pénible. Un **contexte** rend une valeur disponible à tout un sous-arbre :

```tsx
const LangueContext = createContext<'fr' | 'en'>('fr')

// React 19 : le contexte s'utilise directement comme fournisseur
<LangueContext value="en">
  <Page />
</LangueContext>

// N'importe où en dessous
const langue = useContext(LangueContext)   // ou use(LangueContext)
```

> 💡 Avant React 19, on écrivait `<LangueContext.Provider value="en">`. Cela marche encore mais n'est plus nécessaire.

Le contexte est idéal pour des données « globales » qui changent peu : thème, langue, utilisateur connecté. Pour un état applicatif riche et souvent modifié, on préfère une bibliothèque comme Zustand (module 07).

👉 Exemple : [ContexteUtilisateur](exemples/ContexteUtilisateur.tsx)

## `useReducer` : un state avec des règles

Quand plusieurs morceaux de state évoluent ensemble, on regroupe la logique dans un **reducer** : une fonction pure `(state, action) => nouveauState`. Avec TypeScript, une **union discriminée** décrit toutes les actions possibles, et l'éditeur vérifie que tu les gères toutes :

```tsx
type Action =
  | { type: 'ajouter'; produit: Produit }
  | { type: 'retirer'; id: string }
  | { type: 'vider' }

function panierReducer(state: Panier, action: Action): Panier {
  switch (action.type) {
    case 'ajouter': return { ...state, lignes: [...state.lignes, action.produit] }
    case 'retirer': return { ...state, lignes: state.lignes.filter((l) => l.id !== action.id) }
    case 'vider':   return { ...state, lignes: [] }
  }
}

const [panier, dispatch] = useReducer(panierReducer, { lignes: [] })
dispatch({ type: 'retirer', id: 'p1' })
```

Bonus : un reducer est une fonction pure, donc **très facile à tester**.

👉 Exemple : [PanierReducer](exemples/PanierReducer.tsx)

## Tes propres hooks

Un **hook personnalisé** est une fonction dont le nom commence par `use` et qui appelle d'autres hooks. C'est LA façon de réutiliser de la logique entre composants :

```tsx
function useLocalStorage<T>(cle: string, initial: T) {
  const [valeur, setValeur] = useState<T>(() => {
    const brut = localStorage.getItem(cle)
    return brut ? (JSON.parse(brut) as T) : initial
  })
  useEffect(() => localStorage.setItem(cle, JSON.stringify(valeur)), [cle, valeur])
  return [valeur, setValeur] as const
}
```

Chaque composant qui appelle un hook personnalisé obtient **son propre state** : on partage la logique, pas les données.

Pour s'abonner proprement à une source externe (API du navigateur, store), React fournit `useSyncExternalStore`. On l'utilisera pour savoir si l'appareil est en ligne : c'est la base de toute PWA offline-first !

👉 Exemple : [HooksPersonnalises](exemples/HooksPersonnalises.tsx)

## À retenir

- `useEffect` pour se synchroniser avec l'extérieur, avec nettoyage. Pas d'effet pour une valeur dérivée.
- `useRef` pour le DOM ou une valeur mutable qui ne s'affiche pas.
- `createContext` + `<Ctx value>` + `useContext` contre le prop drilling.
- `useReducer` + union discriminée pour un state avec des règles.
- Un hook personnalisé `useXxx` réutilise de la logique.

---

⬅️ [State, événements et formulaires](../03-state-evenements-formulaires/README.md) · ➡️ [Les nouveautés de React 19](../05-nouveautes-react-19/README.md)
