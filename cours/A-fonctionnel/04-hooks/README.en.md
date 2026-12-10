# 04 · 🪝 Essential hooks

> 🎯 **Objectives**: synchronize a component with the outside world (`useEffect`), keep references (`useRef`), share data without "prop drilling" (`useContext`), structure complex state (`useReducer`) and write your own hooks.

## `useEffect`: synchronizing with the outside world

A render must stay **pure**: it computes JSX, with no side effects. Anything that touches the outside world (timer, subscription, network request, browser API) goes in an **effect**, which runs *after* the screen is updated.

```tsx
useEffect(() => {
  const id = setInterval(() => setSeconds((s) => s + 1), 1000)  // setup
  return () => clearInterval(id)                                 // cleanup
}, [])                                                           // dependencies
```

The **dependency** array says when to re-run the effect:

| Dependencies | The effect runs… |
|---|---|
| missing | after every render |
| `[]` | once on mount (and cleans up on unmount) |
| `[userId]` | on mount, then every time `userId` changes |

The **cleanup** function runs before each new run and on unmount. In development, `StrictMode` mounts, unmounts, then remounts every component to check that your cleanup is correct.

> ⚠️ **You often don't need an effect.** A value that can be computed from props or state is computed directly during render:
> ```tsx
> // ❌ const [total, setTotal] = useState(0); useEffect(() => setTotal(a + b), [a, b])
> // ✅ const total = a + b
> ```
> And an action triggered by a click belongs in the event handler, not in an effect.

### Loading data

```tsx
useEffect(() => {
  const controller = new AbortController()
  fetch(`/api/users/${id}`, { signal: controller.signal })
    .then((r) => r.json())
    .then(setUser)
    .catch(() => {})
  return () => controller.abort()   // cancels the request if id changes in the meantime
}, [id])
```

It is instructive to write this once, but in practice we'll use `use()` (module 05) or TanStack Query (module 07), which handle caching, errors and request races.

👉 Examples: [Chronometre](exemples/en/Chronometre.tsx), [RechercheAvecEffet](exemples/en/RechercheAvecEffet.tsx)

## `useRef`: a box that doesn't trigger a render

`useRef` returns a `{ current }` object that persists between renders. Changing it **does not** cause a new render. Two uses:

1. **Accessing a DOM element** (focus, measuring, scrolling, playing a video):
   ```tsx
   const field = useRef<HTMLInputElement>(null)
   <input ref={field} />
   field.current?.focus()
   ```
2. **Remembering a value** that isn't displayed (timer id, previous value…).

> 💡 Don't read or write `ref.current` during render: only in effects and event handlers.

👉 Example: [FocusEtRef](exemples/en/FocusEtRef.tsx)

## `useContext`: avoiding "prop drilling"

Passing data through five levels of components that don't use it is tedious. A **context** makes a value available to a whole subtree:

```tsx
const LanguageContext = createContext<'fr' | 'en'>('fr')

// React 19: the context is used directly as the provider
<LanguageContext value="en">
  <Page />
</LanguageContext>

// Anywhere below
const language = useContext(LanguageContext)   // or use(LanguageContext)
```

> 💡 Before React 19, you wrote `<LanguageContext.Provider value="en">`. It still works but is no longer needed.

Context is ideal for "global" data that rarely changes: theme, language, signed-in user. For rich application state that changes often, we prefer a library like Zustand (module 07).

👉 Example: [ContexteUtilisateur](exemples/en/ContexteUtilisateur.tsx)

## `useReducer`: state with rules

When several pieces of state evolve together, we group the logic in a **reducer**: a pure function `(state, action) => newState`. With TypeScript, a **discriminated union** describes every possible action, and the editor checks that you handle them all:

```tsx
type Action =
  | { type: 'add'; product: Product }
  | { type: 'remove'; id: string }
  | { type: 'clear' }

function cartReducer(state: Cart, action: Action): Cart {
  switch (action.type) {
    case 'add':    return { ...state, lines: [...state.lines, action.product] }
    case 'remove': return { ...state, lines: state.lines.filter((l) => l.id !== action.id) }
    case 'clear':  return { ...state, lines: [] }
  }
}

const [cart, dispatch] = useReducer(cartReducer, { lines: [] })
dispatch({ type: 'remove', id: 'p1' })
```

Bonus: a reducer is a pure function, so it is **very easy to test**.

👉 Example: [PanierReducer](exemples/en/PanierReducer.tsx)

## Your own hooks

A **custom hook** is a function whose name starts with `use` and that calls other hooks. It is THE way to reuse logic between components:

```tsx
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : initial
  })
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value])
  return [value, setValue] as const
}
```

Each component that calls a custom hook gets **its own state**: you share logic, not data.

To subscribe cleanly to an external source (browser API, store), React provides `useSyncExternalStore`. We'll use it to know whether the device is online: it is the foundation of any offline-first PWA!

👉 Example: [HooksPersonnalises](exemples/en/HooksPersonnalises.tsx)

## Key takeaways

- `useEffect` to synchronize with the outside world, with cleanup. No effect for a derived value.
- `useRef` for the DOM or a mutable value that isn't displayed.
- `createContext` + `<Ctx value>` + `useContext` against prop drilling.
- `useReducer` + a discriminated union for state with rules.
- A custom `useXxx` hook reuses logic.

---

⬅️ [State, events and forms](../03-state-evenements-formulaires/README.en.md) · ➡️ [What's new in React 19](../05-nouveautes-react-19/README.en.md)
