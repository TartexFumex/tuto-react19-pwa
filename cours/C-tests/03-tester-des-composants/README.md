# 03 · 🧩 Tester des composants

> 🎯 **Objectifs** : rendre un composant dans un test, le retrouver **comme un utilisateur** avec les requêtes de **Testing Library** (`getByRole` en tête), simuler des interactions réalistes avec **user-event**, et vérifier le résultat avec les matchers de **jest-dom**.

## L'installation

```bash
npm install -D @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom jsdom
```

```ts
// vitest.config.ts
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',          // un faux DOM en Node.js
    setupFiles: ['./test-setup.ts'],
  },
})

// test-setup.ts
import '@testing-library/jest-dom/vitest' // ajoute toBeInTheDocument, toHaveTextContent…
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
afterEach(cleanup)                        // démonte les composants entre deux tests
```

> 💡 **jsdom** est un DOM écrit en JavaScript : rapide, mais sans moteur de rendu (pas de mise en page, pas de CSS calculé). Pour les cas qui en ont besoin, Vitest a un **mode navigateur** (`@vitest/browser` avec Playwright), et il y a les tests E2E du module [06](../06-e2e-et-ci/README.md).

## Le trio : render, screen, expect

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

it('incrémente le compteur', async () => {
  const user = userEvent.setup()
  render(<Compteur />)                                    // 1. afficher

  await user.click(screen.getByRole('button', { name: '+1' }))  // 2. agir comme un humain

  expect(screen.getByRole('status')).toHaveTextContent('1')     // 3. vérifier ce qui est visible
})
```

`screen` représente **toute la page** : tu cherches les éléments comme quelqu'un qui la regarde, pas en fouillant le code.

## Quelle requête choisir ?

Testing Library recommande cet ordre de priorité :

| Priorité | Requête | Trouve… | Pourquoi |
|---|---|---|---|
| 🥇 | `getByRole('button', { name: 'Ajouter' })` | un élément par son **rôle** et son **nom accessible** | c'est ainsi que les lecteurs d'écran (et les humains) perçoivent la page |
| 🥈 | `getByLabelText('E-mail')` | un champ par son `<label>` | parfait pour les formulaires |
| 🥉 | `getByPlaceholderText`, `getByText` | un texte visible | pour le contenu non interactif |
| 🆘 | `getByTestId('panier')` | un attribut `data-testid` | dernier recours, invisible pour l'utilisateur |
| 🚫 | `container.querySelector('.btn-primary')` | une classe CSS | casse au moindre changement de style |

> ♿ **Bonus accessibilité** : si `getByRole('button', { name: 'Supprimer' })` ne trouve pas ton bouton icône ✕, c'est qu'il n'a pas de nom accessible. Ajoute un `aria-label` : le test passe **et** l'appli devient utilisable au lecteur d'écran. Les tests deviennent un garde-fou d'accessibilité (module [B-03](../../B-design/03-accessibilite/README.md)).

L'exemple [LesBonnesRequetes](exemples/LesBonnesRequetes.tsx) le montre : on « refactorise » un composant (nouvelles classes, nouvelle structure), et seules les bonnes requêtes survivent.

### get, query, find

| Variante | Si rien n'est trouvé | Usage |
|---|---|---|
| `getBy…` | lève une erreur | l'élément **doit** être là |
| `queryBy…` | renvoie `null` | vérifier une **absence** : `expect(screen.queryByRole('alert')).not.toBeInTheDocument()` |
| `findBy…` | attend (jusqu'à 1 s), renvoie une promesse | l'élément va **apparaître** (asynchrone, module [04](../04-asynchrone-et-react-19/README.md)) |

Chacune a sa version `…AllBy…` qui renvoie un tableau.

## user-event plutôt que fireEvent

`fireEvent.click(bouton)` envoie **un seul** événement. Un vrai clic, c'est `pointerdown`, `mousedown`, `focus`, `pointerup`, `mouseup`, `click`… `user-event` simule toute la séquence, vérifie que l'élément est cliquable (pas désactivé, pas masqué) et tape au clavier lettre par lettre :

```ts
const user = userEvent.setup()
await user.type(screen.getByLabelText('E-mail'), 'ada@exemple.fr')
await user.click(screen.getByRole('checkbox', { name: /conditions/ }))
await user.keyboard('{Enter}')
await user.tab() // passe au champ suivant, comme la touche Tab
```

Toutes ses méthodes sont **asynchrones** : n'oublie pas `await`.

## Les matchers de jest-dom

| Matcher | Vérifie |
|---|---|
| `toBeInTheDocument()` | l'élément est dans la page |
| `toHaveTextContent('2 articles')` | le texte (partiel, ou une RegExp) |
| `toBeDisabled()` / `toBeEnabled()` | l'état d'un bouton ou d'un champ |
| `toBeChecked()` | une case ou un `role="checkbox"` |
| `toHaveValue('ada@exemple.fr')` | la valeur d'un champ |
| `toHaveAttribute('aria-invalid', 'true')` | un attribut |
| `toHaveFocus()` | le focus clavier |

## Tester un composant qui reçoit des callbacks

Un formulaire qui appelle `onSubmit` se teste avec un `vi.fn()` (module [02](../02-tester-la-logique/README.md)) :

```tsx
const onSubmit = vi.fn()
render(<Inscription onSubmit={onSubmit} />)
await user.type(screen.getByLabelText('E-mail'), 'ada@exemple.fr')
await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))
expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@exemple.fr' })
```

Voir [TesterUnFormulaire](exemples/TesterUnFormulaire.tsx). Dans le dépôt, [FormulaireAjout.test.tsx](../../../projet-final/src/composants/FormulaireAjout.test.tsx) teste le formulaire du projet final de la même façon.

## Les composants qui ont besoin d'un contexte

Un composant qui utilise un routeur, un `QueryClient` ou un thème doit être rendu **dans ses providers**. On crée une petite fonction utilitaire :

```tsx
function rendreAvecProviders(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}
```

Pour React Router : `createMemoryRouter(routes, { initialEntries: ['/reglages'] })` puis `<RouterProvider router={router} />`.

## À retenir

- `render` → `screen.getByRole(…)` → `await user.click(…)` → `expect(…).toHave…`.
- Requêtes par **rôle et nom accessible** d'abord, `data-testid` en dernier recours, jamais de classes CSS.
- `get` (doit exister), `query` (vérifier l'absence), `find` (va apparaître).
- `user-event` simule de vraies interactions ; toutes ses méthodes sont asynchrones.
- Teste ce que l'utilisateur **voit et fait**, pas le state interne.

---

⬅️ [Tester la logique](../02-tester-la-logique/README.md) · ➡️ [Asynchrone et React 19](../04-asynchrone-et-react-19/README.md)
