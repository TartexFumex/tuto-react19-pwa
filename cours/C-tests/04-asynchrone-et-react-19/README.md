# 04 · ⏳ Tester l'asynchrone et React 19

> 🎯 **Objectifs** : attendre qu'un élément apparaisse (`findBy…`, `waitFor`), simuler un serveur lent ou en panne, piloter une promesse pour inspecter les **états intermédiaires**, et tester les nouveautés de React 19 : **Suspense + `use()`**, **Actions** (`useActionState`, `useFormStatus`) et **`useOptimistic`**.

## Le problème : le test va plus vite que l'interface

```tsx
render(<Profil />)                                          // lance un fetch…
expect(screen.getByRole('heading')).toHaveTextContent('Ada') // ❌ rien encore !
```

L'interface se met à jour **plus tard**, quand la promesse est résolue. Il faut **attendre** :

```tsx
expect(await screen.findByRole('heading', { name: 'Ada' })).toBeInTheDocument() // ✅
```

| Outil | Usage |
|---|---|
| `await screen.findByRole(…)` | attend qu'un élément **apparaisse** (réessaie jusqu'à 1 s par défaut) |
| `await waitFor(() => expect(…))` | réessaie une **assertion** jusqu'à ce qu'elle passe : idéal pour un élément qui **disparaît** ou un `vi.fn()` appelé plus tard |
| `await waitForElementToBeRemoved(() => screen.queryByText('Chargement…'))` | attend une disparition |

> ⚠️ Ne mets **qu'une assertion** dans `waitFor`, et jamais d'action (`user.click`) : la fonction est rappelée plusieurs fois.

## Simuler le serveur

**Ne fais pas de vraies requêtes réseau dans tes tests** : elles sont lentes, peuvent échouer pour de mauvaises raisons et dépendent de données qui changent. Trois solutions, de la plus simple à la plus complète :

1. **Injecter la fonction de chargement** (comme au module [02](../02-tester-la-logique/README.md)) : `<Profil charger={vi.fn().mockResolvedValue(ADA)} />`. Utilisé dans les exemples.
2. **Remplacer `fetch`** : `vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(ADA))))`. C'est ce que font les tests de synchro du projet final ([moteur.test.ts](../../../projet-final/src/sync/moteur.test.ts)).
3. **MSW** (Mock Service Worker) : intercepte les requêtes au niveau réseau avec des « handlers » `http.get('/api/profil', …)`, partagés entre tests, Storybook et développement. Idéal pour les grosses applis.

Pense à tester **le chemin heureux ET les pannes** : `mockRejectedValue(new Error('réseau'))` doit afficher un message utile, et le bouton « Réessayer » doit marcher.

## Piloter une promesse : voir les états intermédiaires

Pour vérifier l'état « en cours » (bouton désactivé, spinner, texte optimiste), il faut que la promesse **attende ton signal**. `Promise.withResolvers()` (ES2024) est parfait :

```ts
const { promise, resolve } = Promise.withResolvers<void>()
const enregistrer = vi.fn(() => promise)       // le « serveur » ne répond pas encore

await user.click(screen.getByRole('button', { name: 'Ajouter' }))
expect(screen.getByRole('button', { name: 'Envoi…' })).toBeDisabled() // état en cours ✅

resolve()                                       // le serveur répond
expect(await screen.findByText('Ajouté ✅')).toBeInTheDocument()
```

## React 19 : Suspense et `use()`

Un composant qui lit une promesse avec `use()` **suspend** : React affiche le `fallback` du `<Suspense>` le plus proche. Dans le test, on rend le composant **avec** son Suspense, et on attend le contenu :

```tsx
const { promise, resolve } = Promise.withResolvers<Profil>() // créée HORS du rendu
await act(async () => {
  render(
    <Suspense fallback={<p>Chargement…</p>}>
      <Profil promesse={promise} />
    </Suspense>,
  )
})
expect(screen.getByText('Chargement…')).toBeInTheDocument()

await act(async () => resolve(ADA))
expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
```

> ⚠️ Un composant qui **suspend** doit être rendu dans un `await act(async () => …)`, sinon React 19 affiche *« A component suspended inside an act scope, but the act call was not awaited »* et le contenu peut ne jamais apparaître dans le test.

## React 19 : Actions et formulaires

Un `<form action={…}>` avec `useActionState` se teste exactement comme un utilisateur s'en sert : on remplit, on envoie, on vérifie. Le **state renvoyé par l'action** (message de succès, erreur de validation) apparaît après un `await`, et `useFormStatus` rend le bouton « en cours » pendant l'action. Voir [TesterUneAction](exemples/TesterUneAction.tsx).

## React 19 : `useOptimistic`

L'interface optimiste se met à jour **avant** la réponse du serveur, puis revient en arrière en cas d'échec. Deux tests indispensables :

1. **Pendant** la requête (promesse pilotée, pas encore résolue) : la valeur optimiste est affichée.
2. **Après un échec** (`reject`) : la valeur revient à la normale **et** un message explique ce qui s'est passé.

Voir [TesterOptimiste](exemples/TesterOptimiste.tsx).

## Et `act()` ?

Testing Library enveloppe déjà `render`, les événements et `findBy` / `waitFor` dans `act()`. Tu n'en as besoin que si **tu** déclenches toi-même une mise à jour en dehors de ces outils (un événement `window.dispatchEvent(new Event('online'))`, par exemple) :

```ts
act(() => window.dispatchEvent(new Event('offline')))
```

Autre cas : le rendu d'un composant qui **suspend** (voir plus haut). Si tu vois l'avertissement *« An update was not wrapped in act(…) »*, c'est en général qu'il manque un `await` ou un `findBy`.

## À retenir

- L'interface change **plus tard** : `findBy…` pour attendre une apparition, `waitFor` pour une assertion.
- Pas de vrai réseau : fonction injectée, `vi.stubGlobal('fetch', …)` ou MSW.
- `Promise.withResolvers()` pour figer une requête et tester l'état « en cours ».
- Suspense : rends le composant **avec** son `<Suspense>` et attends le contenu.
- `useOptimistic` : teste la valeur pendant la requête **et** le retour en arrière après un échec.

---

⬅️ [Tester des composants](../03-tester-des-composants/README.md) · ➡️ [Tester l'offline-first](../05-tester-l-offline-first/README.md)
