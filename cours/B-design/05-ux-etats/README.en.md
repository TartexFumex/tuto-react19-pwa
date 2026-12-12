# 05 · 🧭 UX of states: loading, empty, error and feedback

> 🎯 **Objectives**: design **every state** of a screen (not just the "all good" case), show loaders that don't flicker, write useful error messages, give **feedback** with toasts, and prefer **undo** over confirmation.

## The five states of a screen

A screen that displays data goes through several states. Mockups often show only the last one; users see all of them.

| State | The user's question | Good practice |
|---|---|---|
| **Loading** | "Is it working?" | a **skeleton** shaped like the content, rather than a lone spinner |
| **Empty** | "Now what do I do?" | an illustration, a friendly sentence and **the action** to get started |
| **Error** | "What happened? And what do I do?" | a human message, the cause if possible, and a **Retry** button |
| **Partial** | "Is something missing?" | show what you have, flag what's missing (e.g. offline) |
| **Ideal** | — | the content |

In TypeScript, a **discriminated union** makes it impossible to forget a state:

```ts
type State<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: T }

// in the component
switch (state.status) {
  case 'loading': return <Skeleton />
  case 'error': return <ErrorMessage error={state.error} onRetry={reload} />
  case 'success': return state.data.length === 0 ? <EmptyState /> : <List data={state.data} />
}
```

👉 Example: [LesCinqEtats](exemples/en/LesCinqEtats.tsx)

## Loaders that don't flicker

A spinner that appears for 80 ms then vanishes is **worse** than nothing: the eye perceives a flicker. Two simple rules:

1. **Show nothing before ~300 ms.** If the response arrives earlier, the user sees no indicator.
2. **Once shown, keep it for at least ~500 ms.** It doesn't disappear as soon as it appears.

With React 19, `useTransition` also helps: during a transition, React **keeps the old screen** visible instead of replacing it with a `fallback`. You can simply dim it (`opacity: .6`) while `isPending`.

And offline-first? Most loaders **disappear**: data comes from IndexedDB in a few milliseconds. 🚀

👉 Example: [ChargementIntelligent](exemples/en/ChargementIntelligent.tsx)

## Writing good error messages

| ❌ | ✅ |
|---|---|
| "Error 500" | "The server isn't responding. Your changes are kept on the device and will be sent later." |
| "Invalid input" | "The email must contain an @" |
| "Operation failed" | "Couldn't delete the list. Retry?" |

- Say **what happened**, **what it means**, and **what to do**.
- No jargon, no blame ("You made a mistake").
- Put the error **next to** what caused it (under the field), and keep the user's input!

## Feedback: toasts

A **toast** is a small temporary notification. Perfect for confirming an action ("Item added") or reporting a background event ("Synced ✓"). **Sonner** is a simple, pretty toast library:

```bash
npm install sonner
```

```tsx
import { Toaster, toast } from 'sonner'

<Toaster richColors position="bottom-center" />   // once, at the root

toast.success('List shared!')
toast.error('Unable to connect')
toast.promise(save(), { loading: 'Saving…', success: 'Saved ✓', error: 'Failed' })
```

> ⚠️ A toast disappears: never put **essential** information in one, nor an error that requires a complex action. Sonner announces toasts to screen readers.

## Undo rather than confirm

"Are you sure?" is a question everyone answers "yes" to without reading. For **reversible** actions, it's much nicer to act **right away** and offer **Undo**:

```tsx
function remove(item: Item) {
  removeFromList(item.id)
  toast(`${item.name} deleted`, {
    action: { label: 'Undo', onClick: () => putBackInList(item) },
  })
}
```

Keep the confirmation dialog for truly **irreversible**, serious actions (deleting an account).

> 💡 In offline-first, undo is easy: with **tombstones** (module A-10), "delete" is just a `deleted: 1` flag. Undo means setting it back to 0.

👉 Example: [AnnulerPlutotQueConfirmer](exemples/en/AnnulerPlutotQueConfirmer.tsx)

## The feedback toolbox

- **Instant** (< 100 ms): the interface reacts to touch (`active:scale-95`, a checkbox that ticks).
- **Optimistic**: show the result before the response (`useOptimistic`, or a local write).
- **Progress**: for a long operation, a progress bar with an estimate.
- **Celebration**: when the user finishes something important (list complete!), a bit of joy 🎉. In moderation.

## Key takeaways

- Design **all five states**: loading, empty, error, partial, ideal.
- Skeletons > spinners; no indicator before 300 ms; never any flicker.
- Errors: what happened, what it means, what to do.
- Toasts for passing feedback; **Undo** rather than "Are you sure?".

---

⬅️ [Animations](../04-animations/README.en.md) · ➡️ [UX of a PWA](../06-ux-pwa/README.en.md)
