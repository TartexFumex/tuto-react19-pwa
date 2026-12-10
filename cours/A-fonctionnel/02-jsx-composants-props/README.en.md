# 02 · 🧩 JSX, components and props

> 🎯 **Objectives**: write JSX, split an interface into components, pass them typed data with **props**, and render lists and conditional content.

## JSX

JSX looks like HTML, but it is JavaScript: every tag is turned into a function call. A few differences to know:

| HTML | JSX | Why |
|---|---|---|
| `class="title"` | `className="title"` | `class` is a reserved word in JS |
| `for="email"` | `htmlFor="email"` | same for `for` |
| `onclick="..."` | `onClick={myFunction}` | camelCase and a real function |
| `style="color: red"` | `style={{ color: 'red' }}` | a JS object |
| `<br>` | `<br />` | every tag must be closed |

**Curly braces** `{ }` let you insert any JavaScript *expression*: a variable, a calculation, a function call, a ternary. No statements (`if`, `for`) directly inside JSX.

```tsx
const name = 'Ada'
return <h1 className="title">Hello {name.toUpperCase()}! {2 + 2} messages</h1>
```

A component returns **a single root element**. To group several without adding a `<div>`, use a **fragment**: `<>…</>`.

👉 Example: [ExpressionsJsx](exemples/en/ExpressionsJsx.tsx)

## Props: passing data to a component

Props are a component's **parameters**. The parent passes them like attributes; the child receives them in an object, which we destructure. With TypeScript, we describe their shape with an `interface` (or a `type`):

```tsx
interface CardProps {
  name: string
  age: number
  role?: 'dev' | 'design'   // the ? makes the prop optional; the union restricts the values
}

function Card({ name, age, role = 'dev' }: CardProps) {   // default value
  return <p>{name}, {age} years old, {role}</p>
}

<Card name="Ada" age={36} />          // ✅
<Card name="Ada" />                    // ❌ TypeScript: "age" is missing
<Card name="Ada" age={36} role="pm" /> // ❌ "pm" is not allowed
```

> ⚠️ Props are **read-only**. A component must never modify its props: for a value that changes, we use **state** (next module).

👉 Example: [CarteProfil](exemples/en/CarteProfil.tsx)

## Composition with `children`

Whatever you place between a component's opening and closing tags arrives in the special `children` prop. Its type is `ReactNode` (text, element, list, `null`…). It is the basis of composition: "box" components that don't know what they contain.

```tsx
import type { ReactNode } from 'react'

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

<Panel title="Profile">
  <p>Any content here.</p>
</Panel>
```

You can also pass elements in other props (`icon={<Star />}`): these are called "slots".

👉 Example: [Composition](exemples/en/Composition.tsx)

## Conditional rendering

```tsx
{isLoggedIn ? <Profile /> : <LoginButton />}            // one or the other
{messages.length > 0 && <Badge n={messages.length} />}  // or nothing
```

> ⚠️ Classic trap: `{messages.length && <Badge />}` displays `0` when the list is empty! Compare explicitly (`> 0`).

For more complex cases, compute a variable before the `return`, or return early.

## Rendering a list

We turn an array of data into an array of elements with `map`. Each element needs a **`key`** prop that is unique and stable among its siblings: React uses it to know which element was added, moved or removed.

```tsx
<ul>
  {fruits.map((fruit) => (
    <li key={fruit.id}>{fruit.name}</li>
  ))}
</ul>
```

> 💡 Use an identifier coming from the data. The array index (`key={i}`) causes problems as soon as the list is sorted, filtered or modified.

👉 Example: [ListesEtConditions](exemples/en/ListesEtConditions.tsx)

## Key takeaways

- JSX is JavaScript: `{ }` for expressions, `className`, closed tags.
- A component = a function that receives **typed props** and returns JSX.
- `children: ReactNode` lets you compose components.
- Lists: `map` + a stable `key`. Conditions: ternary or `&&` (beware of `0`).

---

⬅️ [Getting started](../01-mise-en-route/README.en.md) · ➡️ [State, events and forms](../03-state-evenements-formulaires/README.en.md)
