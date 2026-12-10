# 04 · ⏳ Testing async code and React 19

> 🎯 **Objectives**: wait for an element to appear (`findBy…`, `waitFor`), simulate a slow or broken server, control a promise to inspect **intermediate states**, and test what's new in React 19: **Suspense + `use()`**, **Actions** (`useActionState`, `useFormStatus`) and **`useOptimistic`**.

## The problem: the test is faster than the interface

```tsx
render(<Profile />)                                          // starts a fetch…
expect(screen.getByRole('heading')).toHaveTextContent('Ada') // ❌ nothing yet!
```

The interface updates **later**, when the promise resolves. You have to **wait**:

```tsx
expect(await screen.findByRole('heading', { name: 'Ada' })).toBeInTheDocument() // ✅
```

| Tool | Use |
|---|---|
| `await screen.findByRole(…)` | waits for an element to **appear** (retries for up to 1 s by default) |
| `await waitFor(() => expect(…))` | retries an **assertion** until it passes: ideal for an element that **disappears** or a `vi.fn()` called later |
| `await waitForElementToBeRemoved(() => screen.queryByText('Loading…'))` | waits for a disappearance |

> ⚠️ Put **only one assertion** in `waitFor`, and never an action (`user.click`): the function is called several times.

## Simulating the server

**Don't make real network requests in your tests**: they're slow, can fail for the wrong reasons and depend on data that changes. Three solutions, from simplest to most complete:

1. **Inject the loading function** (as in module [02](../02-tester-la-logique/README.en.md)): `<Profile load={vi.fn().mockResolvedValue(ADA)} />`. Used in the examples.
2. **Replace `fetch`**: `vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(ADA))))`. That's what the final project's sync tests do ([moteur.test.ts](../../../projet-final/src/sync/moteur.test.ts)).
3. **MSW** (Mock Service Worker): intercepts requests at the network level with `http.get('/api/profile', …)` "handlers", shared between tests, Storybook and development. Ideal for large apps.

Remember to test **the happy path AND the failures**: `mockRejectedValue(new Error('network'))` must show a useful message, and the "Retry" button must work.

## Controlling a promise: seeing intermediate states

To check the "pending" state (disabled button, spinner, optimistic text), the promise has to **wait for your signal**. `Promise.withResolvers()` (ES2024) is perfect:

```ts
const { promise, resolve } = Promise.withResolvers<void>()
const save = vi.fn(() => promise)              // the "server" doesn't answer yet

await user.click(screen.getByRole('button', { name: 'Add' }))
expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled() // pending state ✅

resolve()                                       // the server answers
expect(await screen.findByText('Added ✅')).toBeInTheDocument()
```

## React 19: Suspense and `use()`

A component that reads a promise with `use()` **suspends**: React shows the `fallback` of the nearest `<Suspense>`. In the test, you render the component **with** its Suspense, and wait for the content:

```tsx
const { promise, resolve } = Promise.withResolvers<Profile>() // created OUTSIDE the render
await act(async () => {
  render(
    <Suspense fallback={<p>Loading…</p>}>
      <Profile promise={promise} />
    </Suspense>,
  )
})
expect(screen.getByText('Loading…')).toBeInTheDocument()

await act(async () => resolve(ADA))
expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument()
```

> ⚠️ A component that **suspends** must be rendered inside an `await act(async () => …)`, otherwise React 19 warns *"A component suspended inside an act scope, but the act call was not awaited"* and the content may never appear in the test.

## React 19: Actions and forms

A `<form action={…}>` with `useActionState` is tested exactly the way a user uses it: fill in, submit, check. The **state returned by the action** (success message, validation error) appears after an `await`, and `useFormStatus` makes the button "pending" during the action. See [TesterUneAction](exemples/en/TesterUneAction.tsx).

## React 19: `useOptimistic`

The optimistic interface updates **before** the server answers, then rolls back on failure. Two essential tests:

1. **During** the request (controlled promise, not yet resolved): the optimistic value is shown.
2. **After a failure** (`reject`): the value goes back to normal **and** a message explains what happened.

See [TesterOptimiste](exemples/en/TesterOptimiste.tsx).

## What about `act()`?

Testing Library already wraps `render`, events and `findBy` / `waitFor` in `act()`. You only need it if **you** trigger an update yourself outside these tools (a `window.dispatchEvent(new Event('online'))` event, for example):

```ts
act(() => window.dispatchEvent(new Event('offline')))
```

The other case: rendering a component that **suspends** (see above). If you see the warning *"An update was not wrapped in act(…)"*, it usually means an `await` or a `findBy` is missing.

👉 Examples: [FindByEtWaitFor](exemples/en/FindByEtWaitFor.tsx), [TesterUneAction](exemples/en/TesterUneAction.tsx), [TesterOptimiste](exemples/en/TesterOptimiste.tsx)

## Key takeaways

- The interface changes **later**: `findBy…` to wait for something to appear, `waitFor` for an assertion.
- No real network: injected function, `vi.stubGlobal('fetch', …)` or MSW.
- `Promise.withResolvers()` to freeze a request and test the "pending" state.
- Suspense: render the component **with** its `<Suspense>` and wait for the content.
- `useOptimistic`: test the value during the request **and** the rollback after a failure.

---

⬅️ [Testing components](../03-tester-des-composants/README.en.md) · ➡️ [Testing offline-first](../05-tester-l-offline-first/README.en.md)
