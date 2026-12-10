# 03 · 🧠 State, events and forms

> 🎯 **Objectives**: make a component interactive with `useState`, respond to events, update objects and arrays without mutating them, handle a form and share state between components.

## Why a plain variable is not enough

```tsx
function Counter() {
  let n = 0
  return <button onClick={() => n++}>{n}</button>   // ❌ stuck at 0
}
```

Two problems: changing `n` doesn't ask React to redraw, and on every render `n` starts again from 0. We need a memory **that survives between renders** and that **triggers a new render** when it changes: **state**.

## `useState`

```tsx
import { useState } from 'react'

function Counter() {
  const [n, setN] = useState(0)     // [current value, function to change it]
  return <button onClick={() => setN(n + 1)}>{n}</button>
}
```

- `useState` is a **hook**: a special React function whose name starts with `use`.
- TypeScript **infers** the type from the initial value (`number` here). When it can't, you specify it: `useState<string | null>(null)`.
- Calling `setN` **schedules** a new render; `n` doesn't change immediately in the running code.

> ⚠️ **Rules of hooks**: always call them at the top level of the component, never inside an `if`, a loop or a nested function. React identifies them by their call order.

### The "updater function" form

If the new value depends on the old one, pass a function:

```tsx
setN(n + 1); setN(n + 1)                 // ➜ only +1 (n is the same value twice)
setN((v) => v + 1); setN((v) => v + 1)   // ➜ +2
```

👉 Example: [Compteur](exemples/en/Compteur.tsx)

## Events

Handlers are written in camelCase (`onClick`, `onChange`, `onSubmit`, `onKeyDown`…) and receive a **function**, not a call:

```tsx
<button onClick={sayHello}>     ✅ passes the function
<button onClick={sayHello()}>   ❌ calls it during render!
<button onClick={() => remove(id)}>   ✅ arrow function to pass an argument
```

TypeScript types the event automatically when you write the handler inline. When you write it separately, use React's types: `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>`, `React.MouseEvent<HTMLButtonElement>`…

## Objects and arrays: never mutate

React compares the old and new value **by reference**. If you modify the existing object, the reference doesn't change and React may skip the update. So we always create a **copy**:

```tsx
// Objects: spread
setProfile({ ...profile, city: 'Lyon' })

// Arrays
setList([...list, newItem])                                         // add
setList(list.filter((x) => x.id !== id))                            // remove
setList(list.map((x) => (x.id === id ? { ...x, done: true } : x)))  // update
setList(list.toSorted((a, b) => a.name.localeCompare(b.name)))      // sort (copy)
```

> ❌ Avoid: `push`, `splice`, `sort`, `reverse`, `list[0] = …`, `profile.city = …`

👉 Example: [ListeDeCourses](exemples/en/ListeDeCourses.tsx)

## Controlled forms

A field is **controlled** when its value comes from state and every keystroke updates that state:

```tsx
const [email, setEmail] = useState('')
<input value={email} onChange={(e) => setEmail(e.target.value)} />
```

Benefit: the value is always available to validate, format or disable a button live.

> 💡 React 19 also offers a very handy **uncontrolled** approach with `<form action={…}>` and `FormData`: that's the topic of module 05.

👉 Example: [FormulaireInscription](exemples/en/FormulaireInscription.tsx)

## Lifting state up

When two sibling components need to share data, we put the state in their **closest common parent** and pass it down as props, along with a function to change it.

```
         Parent  (state: temperature)
        /                \
  CelsiusInput         Verdict
 (value, onChange)     (value)
```

👉 Example: [RemonterLeState](exemples/en/RemonterLeState.tsx)

## Key takeaways

- `const [value, setValue] = useState(initial)`; use `setValue((v) => …)` when you depend on the previous value.
- Events: pass a function, don't call it.
- Copy, never mutate: spread, `map`, `filter`, `toSorted`.
- Shared state lives in the common parent.

---

⬅️ [JSX, components and props](../02-jsx-composants-props/README.en.md) · ➡️ [Essential hooks](../04-hooks/README.en.md)
