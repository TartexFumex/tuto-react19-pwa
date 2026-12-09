# 07 · 🧭 L'écosystème : routage, état global, données et tests

> 🎯 **Objectifs** : créer plusieurs pages avec **React Router 8**, partager un état global avec **Zustand 5**, gérer les données serveur avec **TanStack Query 5**, et tester avec **Vitest**.

React ne fait que l'interface. Pour une vraie application, on choisit quelques bibliothèques. Voici un quatuor simple, populaire et bien typé.

| Besoin | Bibliothèque | Alternative |
|---|---|---|
| Plusieurs pages / URL | React Router | TanStack Router |
| État global côté client | Zustand | Context, Jotai, Redux Toolkit |
| Données venant d'un serveur | TanStack Query | SWR, loaders du routeur |
| Tests | Vitest + Testing Library | Jest |

## React Router 8

```bash
npm install react-router
```

On décrit les routes avec des objets. Chaque route peut avoir un **loader** (charge les données *avant* d'afficher la page), une **action** (traite un formulaire) et un **ErrorBoundary** :

```tsx
import { createBrowserRouter, RouterProvider, Outlet, NavLink, useLoaderData } from 'react-router'

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,            // contient <Outlet /> où s'affichent les pages enfants
    children: [
      { index: true, Component: Accueil },
      {
        path: 'recettes/:id',     // segment dynamique
        loader: async ({ params }) => chargerRecette(params.id!),
        Component: Recette,
        ErrorBoundary: RecetteIntrouvable,
      },
    ],
  },
])

createRoot(racine).render(<RouterProvider router={router} />)

function Recette() {
  const recette = useLoaderData<typeof loader>()   // typé à partir du loader
  return <h1>{recette.titre}</h1>
}
```

Les outils du quotidien :

- `<Link to="/recettes/3">` et `<NavLink>` (sait s'il est actif) pour naviguer sans recharger ;
- `useParams()` lit les segments dynamiques, `useSearchParams()` la query string ;
- `useNavigate()` navigue depuis le code ; `useNavigation().state` vaut `'loading'` pendant un loader ;
- `<Link viewTransition>` anime le changement de page avec les View Transitions (voir partie B).

> 💡 Pour une PWA offline-first, on utilise le **mode « data »** côté client (comme ci-dessus). React Router a aussi un mode « framework » (rendu serveur, découpage automatique) qu'on n'utilise pas ici.

👉 Exemple : [MiniRouteur](exemples/MiniRouteur.tsx) (avec `createMemoryRouter` pour ne pas toucher à l'URL du playground)

## Zustand 5 : un état global minimaliste

```bash
npm install zustand
```

```tsx
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface PreferencesState {
  taillePolice: number
  agrandir: () => void
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      taillePolice: 16,
      agrandir: () => set((s) => ({ taillePolice: s.taillePolice + 2 })),
    }),
    { name: 'preferences' },   // sauvegardé dans localStorage
  ),
)

// Dans n'importe quel composant, sans Provider :
const taille = usePreferences((s) => s.taillePolice)   // un "sélecteur"
```

Le **sélecteur** est important : le composant ne se re-rend que si **la valeur sélectionnée** change. La progression XP du playground est d'ailleurs un store Zustand persisté (`playground/src/progression.ts`).

👉 Exemple : [StoreZustand](exemples/StoreZustand.tsx)

## TanStack Query 5 : l'état serveur

Les données d'un serveur ne sont pas un state comme les autres : elles peuvent être périmées, partagées entre écrans, rechargées… TanStack Query s'occupe du **cache**, des **états de chargement et d'erreur**, des **nouvelles tentatives**, du rafraîchissement au retour sur l'onglet, et même du **mode hors ligne** (les requêtes sont mises en pause sans réseau).

```bash
npm install @tanstack/react-query
```

```tsx
const client = new QueryClient()
<QueryClientProvider client={client}><App /></QueryClientProvider>

// Lire
const { data, isPending, error } = useQuery({
  queryKey: ['taches'],              // clé de cache
  queryFn: () => api.listerTaches(),
})

// Écrire, puis invalider le cache pour recharger
const queryClient = useQueryClient()
const ajout = useMutation({
  mutationFn: api.ajouterTache,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['taches'] }),
})
ajout.mutate({ titre: 'Nouvelle tâche' })
```

Variante avec Suspense : `useSuspenseQuery` renvoie directement `data` et laisse `<Suspense>` gérer le chargement.

👉 Exemple : [DonneesAvecTanStackQuery](exemples/DonneesAvecTanStackQuery.tsx)

> 🤔 **Et pour l'offline-first ?** Dans le projet final, la source de vérité est la base **IndexedDB locale** (module 09), pas le serveur. On n'a donc pas besoin de TanStack Query : on lit la base locale en direct et on synchronise en arrière-plan (module 10). TanStack Query reste idéal pour une application « en ligne d'abord ».

## Vitest : tester

```bash
npm install -D vitest
```

Vitest réutilise la configuration de Vite et comprend TypeScript sans réglage. On commence par tester la **logique pure** (reducers, fonctions utilitaires), c'est le meilleur rapport effort/bénéfice :

```ts
// panier.test.ts
import { describe, expect, it } from 'vitest'
import { panierReducer } from './panier'

describe('panierReducer', () => {
  it('ajoute un produit avec une quantité de 1', () => {
    const etat = panierReducer({ lignes: [] }, { type: 'ajouter', produit: cafe })
    expect(etat.lignes).toEqual([{ ...cafe, quantite: 1 }])
  })
})
```

```bash
npx vitest        # mode watch : relance les tests à chaque sauvegarde
```

Pour tester des composants, on ajoute `@testing-library/react` et un DOM simulé (`jsdom`), et on teste **comme un utilisateur** : `screen.getByRole('button', { name: 'Ajouter' })`, puis on clique et on vérifie ce qui s'affiche. Le projet final contient des tests Vitest de sa logique de synchronisation.

> 🧪 Les tests ont toute une partie du cours : la [partie C](../../C-tests/01-pourquoi-tester/README.md) va de Vitest jusqu'aux tests de bout en bout dans un vrai navigateur, hors ligne compris.

## À retenir

- React Router : routes en objets, `loader` pour charger avant d'afficher, `<Outlet>` pour l'imbrication.
- Zustand : un hook global sans Provider ; sélectionne uniquement ce dont tu as besoin.
- TanStack Query : cache et cycle de vie des données serveur, `queryKey` + `queryFn`.
- Vitest : commence par tester la logique pure.

---

⬅️ [Le React Compiler](../06-react-compiler/README.md) · ➡️ [PWA : manifest et service worker](../08-pwa-service-worker/README.md)
