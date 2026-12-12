# 05 · ✨ What's new in React 19

> 🎯 **Objectives**: master **Actions** and their hooks (`useActionState`, `useFormStatus`, `useOptimistic`), read a promise with `use()`, and discover `ref` as a prop, metadata, `<Activity>` and `useEffectEvent`.

React 19 (then 19.1, 19.2 and 19.3) tackles a problem everyone used to solve by hand: **asynchronous mutations**. Submitting a form means handling a "pending" state, errors, updating the interface, double clicks… **Actions** standardize all of this.

## Async transitions

A **transition** marks an update as non-urgent. Since React 19, `startTransition` accepts an **async** function and `isPending` stays true until it finishes:

```tsx
const [isPending, startTransition] = useTransition()

function save() {
  startTransition(async () => {
    const error = await api.save(name)
    if (error) return setError(error)
    setSaved(true)
  })
}
```

A function started in a transition is called an **Action**.

## `<form action={…}>`

In React 19, a form's `action` prop accepts a **function**. React calls it with a `FormData` object on submit, inside a transition, and **resets** the form afterwards. No more `preventDefault` or one state per field:

```tsx
<form action={async (formData) => {
  await api.add(formData.get('title') as string)
}}>
  <input name="title" />
  <button>Add</button>
</form>
```

## `useActionState`: the result of an action

```tsx
const [state, action, isPending] = useActionState(
  async (previousState: State, formData: FormData): Promise<State> => {
    const email = formData.get('email') as string
    if (!email.includes('@')) return { error: 'Invalid email' }
    await api.signUp(email)
    return { success: true }
  },
  { },  // initial state
)

<form action={action}>…{state.error && <p>{state.error}</p>}</form>
```

What you get for free: the pending state (`isPending`), the result of the last run, and submissions **queued** in order.

## `useFormStatus`: the parent form's status

A reusable submit button often needs to know whether **its** form is being submitted. `useFormStatus` (imported from `react-dom`) reads it without any prop:

```tsx
import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Sending…' : 'Send'}</button>
}
```

> ⚠️ It must be called in a component **rendered inside** the `<form>`, not in the component that contains the `<form>`.

👉 Example: [InscriptionAvecActions](exemples/en/InscriptionAvecActions.tsx)

## `useOptimistic`: show the result before the answer

For an interface that feels instant, we display the expected result **right away**, then let the real answer confirm or cancel it:

```tsx
const [optimisticMessages, addOptimistic] = useOptimistic(
  messages,
  (current, newMessage: Message) => [...current, { ...newMessage, sending: true }],
)

async function send(formData: FormData) {
  const text = formData.get('text') as string
  addOptimistic({ id: crypto.randomUUID(), text })   // displayed immediately
  const saved = await api.send(text)                 // may fail…
  setMessages((m) => [...m, saved])                  // the real value replaces the optimistic one
}
```

When the action ends (success or error), the optimistic value disappears and React goes back to `messages`. If sending failed, the "ghost" message vanishes on its own.

> 💡 This is exactly the **offline-first** philosophy: the interface doesn't wait for the network.

👉 Example: [MessagerieOptimiste](exemples/en/MessagerieOptimiste.tsx)

## `use()`: reading a promise or a context

`use` reads the value of a **promise** during render. As long as it isn't resolved, the component **suspends**: the closest `<Suspense>` displays its `fallback`. If it is rejected, the closest **Error Boundary** takes over.

```tsx
function Profile({ promise }: { promise: Promise<User> }) {
  const user = use(promise)
  return <h2>{user.name}</h2>
}

<Suspense fallback={<Skeleton />}>
  <Profile promise={userPromise} />
</Suspense>
```

> ⚠️ The promise must be **created outside of render** (in an event handler, a router loader, a cache…) or memoized. A promise recreated on every render causes an infinite suspense loop.

Unlike other hooks, `use` can be called inside an `if` or a loop. It also replaces `useContext`: `use(MyContext)`.

👉 Example: [UsePromesse](exemples/en/UsePromesse.tsx)

## Small improvements that feel good

- **`ref` is a regular prop**: no more `forwardRef`.
  ```tsx
  function Field({ ref, ...props }: React.ComponentProps<'input'>) {
    return <input ref={ref} {...props} />
  }
  ```
- **Metadata**: `<title>`, `<meta>` and `<link>` rendered anywhere are automatically moved into the `<head>`.
- **Ref cleanup**: a ref callback can return a cleanup function.
- **Context as a provider**: `<MyContext value={…}>` (seen in module 04).

👉 Example: [RefEtMetadonnees](exemples/en/RefEtMetadonnees.tsx)

## `<Activity>` (React 19.2): hide without destroying

Conditional rendering with `{visible && <Tab />}` **destroys** the component: its state is lost. `<Activity mode="hidden">` hides it while **keeping its state** (and pausing its effects). Perfect for tabs or for pre-rendering the next screen.

```tsx
<Activity mode={tab === 'draft' ? 'visible' : 'hidden'}>
  <DraftEditor />
</Activity>
```

👉 Example: [OngletsAvecActivity](exemples/en/OngletsAvecActivity.tsx)

## `useEffectEvent` (React 19.2): read the latest value without re-running the effect

Sometimes an effect needs to read a value (a theme, a preference) **without** being re-run when it changes. We extract it into an *Effect Event*:

```tsx
const notify = useEffectEvent((room: string) => {
  showToast(`Connected to ${room}`, { sound: soundOn })   // always reads the latest value
})

useEffect(() => {
  const connection = connect(room)
  connection.on('connected', () => notify(room))
  return () => connection.close()
}, [room])   // soundOn is not a dependency: changing the sound doesn't reconnect
```

👉 Example: [EffectEvent](exemples/en/EffectEvent.tsx)

## Key takeaways

| Need | Tool |
|---|---|
| An async mutation with a pending state | `useTransition` / Action |
| A form with a result and errors | `<form action>` + `useActionState` |
| A button that knows its form's status | `useFormStatus` |
| Show the result before the answer | `useOptimistic` |
| Read a promise with Suspense | `use(promise)` |
| Hide a screen without losing its state | `<Activity>` |
| Read a recent value in an effect without re-running it | `useEffectEvent` |

---

⬅️ [Essential hooks](../04-hooks/README.en.md) · ➡️ [The React Compiler](../06-react-compiler/README.en.md)
