# 03 · 🧩 Testing components

> 🎯 **Objectives**: render a component in a test, find it **like a user would** with **Testing Library** queries (`getByRole` first), simulate realistic interactions with **user-event**, and check the result with **jest-dom** matchers.

## Setup

```bash
npm install -D @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom jsdom
```

```ts
// vitest.config.ts
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',          // a fake DOM in Node.js
    setupFiles: ['./test-setup.ts'],
  },
})

// test-setup.ts
import '@testing-library/jest-dom/vitest' // adds toBeInTheDocument, toHaveTextContent…
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
afterEach(cleanup)                        // unmounts components between tests
```

> 💡 **jsdom** is a DOM written in JavaScript: fast, but with no rendering engine (no layout, no computed CSS). For cases that need it, Vitest has a **browser mode** (`@vitest/browser` with Playwright), and there are the E2E tests of module [06](../06-e2e-et-ci/README.en.md).

## The trio: render, screen, expect

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

it('increments the counter', async () => {
  const user = userEvent.setup()
  render(<Counter />)                                     // 1. display

  await user.click(screen.getByRole('button', { name: '+1' }))  // 2. act like a human

  expect(screen.getByRole('status')).toHaveTextContent('1')     // 3. check what's visible
})
```

`screen` represents **the whole page**: you look for elements like someone looking at it, not by digging through the code.

## Which query to choose?

Testing Library recommends this order of priority:

| Priority | Query | Finds… | Why |
|---|---|---|---|
| 🥇 | `getByRole('button', { name: 'Add' })` | an element by its **role** and **accessible name** | that's how screen readers (and humans) perceive the page |
| 🥈 | `getByLabelText('Email')` | a field by its `<label>` | perfect for forms |
| 🥉 | `getByPlaceholderText`, `getByText` | visible text | for non-interactive content |
| 🆘 | `getByTestId('cart')` | a `data-testid` attribute | last resort, invisible to the user |
| 🚫 | `container.querySelector('.btn-primary')` | a CSS class | breaks at the slightest style change |

> ♿ **Accessibility bonus**: if `getByRole('button', { name: 'Delete' })` can't find your ✕ icon button, it has no accessible name. Add an `aria-label`: the test passes **and** the app becomes usable with a screen reader. Tests become an accessibility safety net (module [B-03](../../B-design/03-accessibilite/README.en.md)).

The [LesBonnesRequetes](exemples/en/LesBonnesRequetes.tsx) example shows it: we "refactor" a component (new classes, new structure), and only the good queries survive.

### get, query, find

| Variant | If nothing is found | Use |
|---|---|---|
| `getBy…` | throws an error | the element **must** be there |
| `queryBy…` | returns `null` | checking an **absence**: `expect(screen.queryByRole('alert')).not.toBeInTheDocument()` |
| `findBy…` | waits (up to 1 s), returns a promise | the element is going to **appear** (async, module [04](../04-asynchrone-et-react-19/README.en.md)) |

Each has its `…AllBy…` version that returns an array.

## user-event rather than fireEvent

`fireEvent.click(button)` sends **a single** event. A real click is `pointerdown`, `mousedown`, `focus`, `pointerup`, `mouseup`, `click`… `user-event` simulates the whole sequence, checks the element is clickable (not disabled, not hidden) and types on the keyboard letter by letter:

```ts
const user = userEvent.setup()
await user.type(screen.getByLabelText('Email'), 'ada@example.com')
await user.click(screen.getByRole('checkbox', { name: /terms/ }))
await user.keyboard('{Enter}')
await user.tab() // moves to the next field, like the Tab key
```

All its methods are **asynchronous**: don't forget `await`.

## jest-dom matchers

| Matcher | Checks |
|---|---|
| `toBeInTheDocument()` | the element is in the page |
| `toHaveTextContent('2 items')` | the text (partial, or a RegExp) |
| `toBeDisabled()` / `toBeEnabled()` | the state of a button or field |
| `toBeChecked()` | a checkbox or a `role="checkbox"` |
| `toHaveValue('ada@example.com')` | a field's value |
| `toHaveAttribute('aria-invalid', 'true')` | an attribute |
| `toHaveFocus()` | keyboard focus |

## Testing a component that receives callbacks

A form that calls `onSubmit` is tested with a `vi.fn()` (module [02](../02-tester-la-logique/README.en.md)):

```tsx
const onSubmit = vi.fn()
render(<SignUp onSubmit={onSubmit} />)
await user.type(screen.getByLabelText('Email'), 'ada@example.com')
await user.click(screen.getByRole('button', { name: 'Create my account' }))
expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com' })
```

See [TesterUnFormulaire](exemples/en/TesterUnFormulaire.tsx). In the repository, [FormulaireAjout.test.tsx](../../../projet-final/src/composants/FormulaireAjout.test.tsx) tests the final project's form the same way (its code is in French).

## Components that need a context

A component that uses a router, a `QueryClient` or a theme must be rendered **inside its providers**. We create a small helper:

```tsx
function renderWithProviders(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}
```

For React Router: `createMemoryRouter(routes, { initialEntries: ['/settings'] })` then `<RouterProvider router={router} />`.

👉 Examples: [PremierTestDeComposant](exemples/en/PremierTestDeComposant.tsx), [LesBonnesRequetes](exemples/en/LesBonnesRequetes.tsx), [TesterUnFormulaire](exemples/en/TesterUnFormulaire.tsx)

## Key takeaways

- `render` → `screen.getByRole(…)` → `await user.click(…)` → `expect(…).toHave…`.
- Queries by **role and accessible name** first, `data-testid` as a last resort, never CSS classes.
- `get` (must exist), `query` (check absence), `find` (will appear).
- `user-event` simulates real interactions; all its methods are asynchronous.
- Test what the user **sees and does**, not internal state.

---

⬅️ [Testing logic](../02-tester-la-logique/README.en.md) · ➡️ [Async and React 19](../04-asynchrone-et-react-19/README.en.md)
