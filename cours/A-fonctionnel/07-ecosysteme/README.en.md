# 07 · 🧭 The ecosystem: routing, global state, data and tests

> 🎯 **Objectives**: create several pages with **React Router 8**, share global state with **Zustand 5**, handle server data with **TanStack Query 5**, and test with **Vitest**.

React only does the interface. For a real application, we pick a few libraries. Here is a simple, popular and well-typed quartet.

| Need | Library | Alternative |
|---|---|---|
| Several pages / URLs | React Router | TanStack Router |
| Client-side global state | Zustand | Context, Jotai, Redux Toolkit |
| Data coming from a server | TanStack Query | SWR, router loaders |
| Tests | Vitest + Testing Library | Jest |

## React Router 8

```bash
npm install react-router
```

Routes are described with objects. Each route can have a **loader** (loads data *before* showing the page), an **action** (handles a form) and an **ErrorBoundary**:

```tsx
import { createBrowserRouter, RouterProvider, Outlet, NavLink, useLoaderData } from 'react-router'

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,            // contains <Outlet /> where child pages are displayed
    children: [
      { index: true, Component: Home },
      {
        path: 'recipes/:id',      // dynamic segment
        loader: async ({ params }) => loadRecipe(params.id!),
        Component: Recipe,
        ErrorBoundary: RecipeNotFound,
      },
    ],
  },
])

createRoot(root).render(<RouterProvider router={router} />)

function Recipe() {
  const recipe = useLoaderData<typeof loader>()   // typed from the loader
  return <h1>{recipe.title}</h1>
}
```

Everyday tools:

- `<Link to="/recipes/3">` and `<NavLink>` (knows whether it is active) to navigate without reloading;
- `useParams()` reads dynamic segments, `useSearchParams()` the query string;
- `useNavigate()` navigates from code; `useNavigation().state` is `'loading'` while a loader runs;
- `<Link viewTransition>` animates page changes with View Transitions (see part B).

> 💡 For an offline-first PWA, we use the client-side **"data" mode** (as above). React Router also has a "framework" mode (server rendering, automatic code splitting) that we don't use here.

👉 Example: [MiniRouteur](exemples/en/MiniRouteur.tsx) (with `createMemoryRouter` so as not to touch the playground's URL)

## Zustand 5: minimalist global state

```bash
npm install zustand
```

```tsx
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface PreferencesState {
  fontSize: number
  enlarge: () => void
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      fontSize: 16,
      enlarge: () => set((s) => ({ fontSize: s.fontSize + 2 })),
    }),
    { name: 'preferences' },   // saved in localStorage
  ),
)

// In any component, without a Provider:
const size = usePreferences((s) => s.fontSize)   // a "selector"
```

The **selector** matters: the component only re-renders when **the selected value** changes. The playground's XP progress is itself a persisted Zustand store (`playground/src/progression.ts`).

👉 Example: [StoreZustand](exemples/en/StoreZustand.tsx)

## TanStack Query 5: server state

Server data isn't state like any other: it can be stale, shared between screens, reloaded… TanStack Query takes care of the **cache**, **loading and error states**, **retries**, refreshing when you come back to the tab, and even **offline mode** (requests are paused without a network).

```bash
npm install @tanstack/react-query
```

```tsx
const client = new QueryClient()
<QueryClientProvider client={client}><App /></QueryClientProvider>

// Read
const { data, isPending, error } = useQuery({
  queryKey: ['tasks'],               // cache key
  queryFn: () => api.listTasks(),
})

// Write, then invalidate the cache to reload
const queryClient = useQueryClient()
const addTask = useMutation({
  mutationFn: api.addTask,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
})
addTask.mutate({ title: 'New task' })
```

Suspense variant: `useSuspenseQuery` returns `data` directly and lets `<Suspense>` handle loading.

👉 Example: [DonneesAvecTanStackQuery](exemples/en/DonneesAvecTanStackQuery.tsx)

> 🤔 **What about offline-first?** In the final project, the source of truth is the **local IndexedDB database** (module 09), not the server. So we don't need TanStack Query: we read the local database live and sync in the background (module 10). TanStack Query remains ideal for an "online-first" application.

## Vitest: testing

```bash
npm install -D vitest
```

Vitest reuses Vite's configuration and understands TypeScript out of the box. We start by testing **pure logic** (reducers, utility functions): it has the best effort-to-benefit ratio:

```ts
// cart.test.ts
import { describe, expect, it } from 'vitest'
import { cartReducer } from './cart'

describe('cartReducer', () => {
  it('adds a product with a quantity of 1', () => {
    const state = cartReducer({ lines: [] }, { type: 'add', product: coffee })
    expect(state.lines).toEqual([{ ...coffee, quantity: 1 }])
  })
})
```

```bash
npx vitest        # watch mode: re-runs the tests on every save
```

To test components, we add `@testing-library/react` and a simulated DOM (`jsdom`), and we test **like a user**: `screen.getByRole('button', { name: 'Add' })`, then click and check what is displayed. The final project contains Vitest tests of its sync logic.

> 🧪 Testing has a whole part of the course: [part C](../../C-tests/01-pourquoi-tester/README.en.md) goes from Vitest all the way to end-to-end tests in a real browser, offline included.

## Key takeaways

- React Router: routes as objects, `loader` to load before showing, `<Outlet>` for nesting.
- Zustand: a global hook without a Provider; select only what you need.
- TanStack Query: cache and lifecycle of server data, `queryKey` + `queryFn`.
- Vitest: start by testing pure logic.

---

⬅️ [The React Compiler](../06-react-compiler/README.en.md) · ➡️ [PWA: manifest and service worker](../08-pwa-service-worker/README.en.md)
