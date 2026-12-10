# 02 · 🧮 Testing logic

> 🎯 **Objectives**: test pure functions and reducers, master the essential matchers (`toBe`, `toEqual`, `toThrow`…), replace a dependency with a **mock function** (`vi.fn`), and control time with injection or **fake timers**.

## Getting logic out of components

The easiest code to test is a **pure function**: it reads nothing but its parameters and changes nothing but its return value. Good news: React already pushes you that way.

- A **reducer** (`useReducer`, module [A-04](../../A-fonctionnel/04-hooks/README.en.md)) is a pure function `(state, action) => newState`.
- Calculations (total, sorting, filtering, merging) can move into `.ts` files with no React.

```ts
// ✅ testable without rendering a component
export function cartTotal(lines: Line[], promoCode: string | null) { … }
```

The more logic you put in these functions, the fewer complex components you have to test. It's also better design.

## Matchers to know

| Matcher | For… | Example |
|---|---|---|
| `toBe` | simple values (number, text, boolean) and the **same reference** | `expect(total).toBe(450)` |
| `toEqual` | comparing **the contents** of objects and arrays | `expect(list).toEqual(['a', 'b'])` |
| `toBeCloseTo` | floating-point numbers (`0.1 + 0.2`!) | `expect(0.1 + 0.2).toBeCloseTo(0.3)` |
| `toContain` | an item in an array, a piece of text | `expect(names).toContain('Apples')` |
| `toHaveLength` | the size | `expect(lines).toHaveLength(2)` |
| `toThrow` | an expected error | `expect(() => validate('')).toThrow('required')` |
| `.not` | the opposite of any matcher | `expect(next).not.toBe(previous)` |

> ⚠️ **`toBe` vs `toEqual`**: `expect({ a: 1 }).toBe({ a: 1 })` fails! They're two different objects in memory. To compare contents, use `toEqual`. Conversely, `not.toBe` is perfect for checking that a reducer really created a **new** object (immutability).

## Testing a reducer

```ts
it('increments the quantity if the product is already there', () => {
  const before = { lines: [{ id: 'coffee', quantity: 1 }] }
  const after = cartReducer(before, { type: 'add', product: COFFEE })

  expect(after.lines[0].quantity).toBe(2)
  expect(before.lines[0].quantity).toBe(1) // the old state didn't move
  expect(after).not.toBe(before)           // new object => React will see the change
})
```

See [TesterUnReducer](exemples/en/TesterUnReducer.tsx).

## Table-driven tests

When the same rule applies to many inputs, you write **a table of cases**:

```ts
it.each([
  ['Apples', 'produce'],
  ['Plain yoghurt', 'dairy'],
  ['Baguette', 'bakery'],
])('puts "%s" in the %s aisle', (name, aisle) => {
  expect(guessAisle(name)).toBe(aisle)
})
```

Adding a case becomes one line. The playground doesn't have `it.each`, but a simple `for…of` loop around `it` does the same thing (see [TableDeCas](exemples/en/TableDeCas.tsx)).

## Mocking a dependency with `vi.fn()`

Your function calls something external: a notification, a request, `console`… To test it, you **pass it a fake version** you can inspect:

```ts
const notify = vi.fn()          // a function that records its calls

sendReminder(items, { notify })

expect(notify).toHaveBeenCalledTimes(1)
expect(notify).toHaveBeenCalledWith('2 items left to buy')
```

`vi.fn()` can also **answer** whatever you want: `.mockReturnValue(42)`, `.mockResolvedValue(data)` (successful promise), `.mockRejectedValue(new Error('network'))` (failed promise).

To spy on an existing function without replacing it: `const spy = vi.spyOn(console, 'warn')`, then `spy.mockRestore()` to put it back.

> 💡 **Passing dependencies as parameters** (dependency injection) makes code testable without magic. Vitest also has `vi.mock('./api')` to replace a whole module, but a parameter is simpler and more readable.

## Controlling time

`Date.now()`, `setTimeout`, `setInterval` make tests slow or random. Two solutions:

**1. Inject the clock** (the simplest, used in [MocksEtEspions](exemples/en/MocksEtEspions.tsx)):

```ts
function isExpired(item: Item, now = Date.now()) { … }
expect(isExpired(yoghurt, new Date('2026-12-25').getTime())).toBe(true)
```

**2. Vitest's fake timers** when the code uses `setTimeout` internally:

```ts
beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

it('saves 500 ms after the last keystroke', () => {
  const save = vi.fn()
  const debounced = createDebounce(save, 500)
  debounced('a'); debounced('ab')
  vi.advanceTimersByTime(499)
  expect(save).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(save).toHaveBeenCalledWith('ab')
})
```

`vi.setSystemTime(new Date('2026-12-25'))` also freezes `Date.now()`. The test takes 0 ms instead of 500.

## Key takeaways

- Move logic into pure functions: they're tested in one line.
- `toBe` for values and references, `toEqual` for contents.
- A table of cases for a rule that applies to many inputs.
- `vi.fn()` replaces a dependency and records its calls.
- Time can be controlled: injected clock or `vi.useFakeTimers()`.

---

⬅️ [Why and what to test](../01-pourquoi-tester/README.en.md) · ➡️ [Testing components](../03-tester-des-composants/README.en.md)
