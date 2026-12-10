# 06 · 🤖 The React Compiler

> 🎯 **Objectives**: understand why a component re-renders, what `memo`, `useMemo` and `useCallback` used to do, and how the **React Compiler 1.0** makes them almost unnecessary.

## When does a component re-render?

A component re-renders when:

1. its **state** changes;
2. its **parent** re-renders (even if its props haven't changed!);
3. a **context** it reads changes.

Point 2 often comes as a surprise: typing in a field of the parent re-renders **all** its children. It is usually very fast, but with an expensive child (big list, chart), the interface can lag.

## The old way: memoizing by hand

```tsx
const SlowList = memo(function SlowList({ items, onClick }: Props) { … })  // skips render if props are the same

function Parent() {
  const [filter, setFilter] = useState('')
  const items = useMemo(() => sort(data), [data])               // same array between renders
  const onClick = useCallback((id: string) => open(id), [])     // same function between renders
  return <SlowList items={items} onClick={onClick} />
}
```

You needed all three together, had to manage dependency arrays, and a single omission broke everything. Tedious and bug-prone.

## The React Compiler

The **React Compiler** (stable version 1.0) is a build plugin that analyzes your components and **automatically adds** this memoization, more finely than by hand (it can even memoize after an early `return`). You write plain React, it optimizes it.

### Setup with Vite 8

```bash
npm install -D @rolldown/plugin-babel @babel/core babel-plugin-react-compiler
```

```ts
// vite.config.ts
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
```

> 💡 `@vitejs/plugin-react` 6 also offers `react({ compiler: true })`, which uses a Rust port of the compiler (faster, still experimental).

### Gradual adoption

The `annotation` mode only compiles components that start with the `"use memo"` directive:

```ts
reactCompilerPreset({ compilationMode: 'annotation' })
```

```tsx
function Table() {
  'use memo'
  …
}
```

Conversely, `"use no memo"` excludes a specific component. **This course's playground uses `annotation` mode** to show you the difference; the final project compiles everything.

👉 Example: [AvecEtSansCompilateur](exemples/en/AvecEtSansCompilateur.tsx)

## The rules of React, more important than ever

The compiler assumes your code follows the **rules of React**. Otherwise, it skips the component (without breaking the application).

- Components and hooks are **pure**: same input, same output, no side effects during render.
- Never **mutate** props, state or values passed to hooks.
- Don't read `ref.current` during render.
- Hooks are called at the top level, never conditionally.

To catch violations, enable the official ESLint plugin (the `recommended` preset includes the compiler rules):

```bash
npm install -D eslint-plugin-react-hooks
```

```js
// eslint.config.js
import reactHooks from 'eslint-plugin-react-hooks'
export default [reactHooks.configs.flat.recommended]
```

## So what about `useMemo` / `useCallback`?

- In **new** compiled code: you can do without them in the vast majority of cases.
- In **existing** code: leave them, the compiler respects them. Removing them can change the behavior of an effect that depends on them.
- They remain useful as an "escape hatch" to guarantee that a value used as an effect dependency is stable.

> 🔍 In the React DevTools, a component optimized by the compiler shows the **Memo ✨** badge.

## Key takeaways

- A parent that re-renders re-renders its children.
- The React Compiler memoizes automatically: no more `memo`/`useMemo`/`useCallback` in new code.
- It requires pure components that follow the rules of React: turn on the lint.

---

⬅️ [What's new in React 19](../05-nouveautes-react-19/README.en.md) · ➡️ [The ecosystem](../07-ecosysteme/README.en.md)
