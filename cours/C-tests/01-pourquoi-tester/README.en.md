# 01 · 🧭 Why and what to test

> 🎯 **Objectives**: understand what an automated test brings, know the families of tests (unit, component, end-to-end), write your first test with **Vitest**, and read a red result without panicking.

Welcome to the **testing part**! 🧪 You know how to build a React app that works offline and is pleasant to use. How can you be sure it **still works** after the next change? By clicking everywhere by hand every time… or by writing **automated tests** that do it for you in a few seconds.

## What is a test?

A test is a small program that **uses your code** and **checks the result**:

```ts
import { describe, it, expect } from 'vitest'
import { formatPrice } from './price'

describe('formatPrice', () => {
  it('shows the cents with two digits', () => {
    expect(formatPrice(250)).toBe('€2.50')
  })
})
```

- `describe` groups tests that talk about the same thing.
- `it` (or `test`) describes **one behaviour**, in a readable sentence: "it shows the cents with two digits".
- `expect(value).toBe(expected)` is an **assertion**: if it's false, the test fails and tells you why.

A green test doesn't prove your code is perfect. It proves that **this particular behaviour** works, and it will keep checking it forever, on every change.

## Why it pays off

| Without tests | With tests |
|---|---|
| "I don't dare touch this file" | You refactor calmly: if you break something, you know within 2 seconds |
| Bugs are found by users | They're found on your machine, or by CI before going live |
| The docs say one thing, the code does another | Tests **are** documentation that doesn't lie: they run |
| Every fixed bug can come back | A fixed bug + a test = a bug that never comes back |

## Families of tests

People often talk about the testing **pyramid** (or "trophy"):

```
        🎭  End-to-end (E2E)        few, slow, very realistic
       ───────────────────────
      🧩  Components / integration  the bulk of the work in React
     ─────────────────────────────
    🧮  Unit (pure logic)             many, ultra-fast
   ───────────────────────────────────
  🔍  Static: TypeScript, ESLint        free, all the time
```

| Family | Tool in this course | What we check | Module |
|---|---|---|---|
| Static | `tsc` | types, typos | already done! |
| Unit | **Vitest** | a function, a reducer, a data merge | [02](../02-tester-la-logique/README.en.md) |
| Component | Vitest + **Testing Library** | a component, as a user sees it | [03](../03-tester-des-composants/README.en.md), [04](../04-asynchrone-et-react-19/README.en.md) |
| Integration | Vitest + fake-indexeddb | several pieces together (local database + sync) | [05](../05-tester-l-offline-first/README.en.md) |
| End-to-end | **Playwright** | the complete app in a real browser | [06](../06-e2e-et-ci/README.en.md) |

> 💡 **The golden rule** (Kent C. Dodds): *"The more your tests resemble the way your software is used, the more confidence they can give you."* We test **visible behaviour**, not implementation details.

## What to test first?

You don't need to test everything. Start with what would hurt most if it broke:

1. 🧠 **Business logic**: calculations, rules, data merging. Easy to test, big payoff.
2. 🔁 **Key journeys**: "I add an item", "I go offline then come back".
3. 🐛 **Every fixed bug**: first write the test that reproduces it (red), then fix it (green).
4. ♿ **Accessibility**: by testing with ARIA roles, you check it for free.

What we **avoid** testing: library code (React works, promise), internal details (the name of a state, the number of renders), pixel-perfect styling.

## Installing Vitest

**Vitest** is the test runner of the Vite ecosystem: same configuration, TypeScript and JSX with no setup, instant "watch" mode.

```bash
npm install -D vitest
```

```jsonc
// package.json
"scripts": {
  "test": "vitest run",     // a single pass, for CI
  "test:watch": "vitest"    // re-runs the affected tests on every save
}
```

Vitest finds `*.test.ts` and `*.test.tsx` files on its own. We put them **next to the code under test**: `price.ts` and `price.test.ts`.

> 🎮 **In this playground**, the part C examples embed a home-made mini runner ([mini-vitest.tsx](../mini-vitest.tsx)) that mimics Vitest **in the browser**: click "▶ Run the tests". The test code can be copied as is into a real project, only the import changes.

## Reading a red test

When a test fails, Vitest shows **what was expected** and **what was received**:

```
❌ formatPrice › shows the cents with two digits
   expected '€2.5' to be '€2.50'
```

Three questions to ask, in order:

1. **Is the test right?** Sometimes it's the expectation that's wrong.
2. **What does the difference say?** Here a zero is missing: a forgotten `toFixed(2)`.
3. **Can I reproduce it smaller?** A failing test is the best starting point for debugging.

## Structure of a good test: Arrange, Act, Assert

```ts
it('applies the 20% discount', () => {
  // Arrange: set up the situation
  const cart = createCart([{ price: 1000 }])
  // Act: do ONE thing
  const total = totalWithDiscount(cart, 'REACT19')
  // Assert: check the result
  expect(total).toBe(800)
})
```

Each test must be **independent**: it sets up what it needs itself and doesn't rely on execution order. `beforeEach` helps you start from a clean slate before each test (example [AnatomieDUnTest](exemples/en/AnatomieDUnTest.tsx)).

👉 Examples: [PremierTest](exemples/en/PremierTest.tsx), [AnatomieDUnTest](exemples/en/AnatomieDUnTest.tsx)

## Key takeaways

- A test = use the code + check the result with `expect`.
- We test **visible behaviour**, from the simplest (functions) to the most realistic (browser).
- Vitest: `vitest` while developing, `vitest run` for CI.
- Red? Read expected / received, then ask whether the test or the code is wrong.
- One test per behaviour, independent of the others: Arrange, Act, Assert.

---

⬅️ Part B: [UX of a PWA](../../B-design/06-ux-pwa/README.en.md) · ➡️ [Testing logic](../02-tester-la-logique/README.en.md)
