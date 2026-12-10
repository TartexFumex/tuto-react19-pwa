# 06 · 🎭 End-to-end and continuous integration

> 🎯 **Objectives**: write **end-to-end** (E2E) tests with **Playwright** in a real browser, test **real offline** and **mobile**, check **accessibility** automatically with axe, then run every test in **GitHub Actions** before each release.

The tests in the previous modules run in jsdom: fast, but with no rendering engine, no service worker, no real network. An **E2E** test builds the app, serves it, opens **a real Chrome** and clicks like a human. It's the slowest test… and the closest to reality.

## Installing and configuring Playwright

```bash
npm install -D @playwright/test
npx playwright install chromium   # or channel: 'chrome' to use the Chrome already installed
```

The final project's configuration ([playwright.config.ts](../../../projet-final/playwright.config.ts)):

```ts
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173', channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'] } },  // "desktop"
    { name: 'mobile', use: { ...devices['Pixel 7'] } },             // screen, touch, user agent
  ],
  webServer: {
    // the PRODUCTION build: it's the one with the real service worker
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
```

Playwright starts the server on its own, runs each test in a **fresh context** (empty cookies, storage and service worker), and each test runs on both projects: desktop **and** mobile.

## Writing an E2E test

```ts
import { expect, test } from '@playwright/test'

test('adds an item', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: 'Item name' }).fill('Apples')
  await page.getByRole('button', { name: 'Add' }).click()
  await expect(page.getByRole('checkbox', { name: 'Apples' })).toBeVisible()
})
```

You'll recognise Testing Library's queries: **`getByRole` first**, for the same reasons (module [03](../03-tester-des-composants/README.en.md)).

> ⏱️ **Auto-waiting**: `click()` waits for the element to be visible, stable and enabled. `await expect(…).toBeVisible()` **retries** for up to 5 s. So you never write `waitForTimeout(2000)`: it's slow when the app is fast, and fails when it's slow.

The [ScenarioPlaywright](exemples/en/ScenarioPlaywright.tsx) example plays such a scenario step by step on a mini app.

## Testing real offline

This is where offline-first proves itself: service worker, cache, IndexedDB and outbox, together, in a real browser.

```ts
test('works offline then syncs again', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)   // the SW controls the page

  await context.setOffline(true)
  await page.reload()                                         // served by the service worker!
  await expect(page.getByText('Offline')).toBeVisible()

  await add(page, 'Strawberries')
  await expect(page.getByRole('status').filter({ hasText: 'pending' })).toBeVisible()

  await context.setOffline(false)                             // the network comes back
  await expect(page.getByRole('status').filter({ hasText: 'Up to date' })).toBeVisible({ timeout: 10_000 })
  await expect.poll(() => serverItems(page)).toContain('Strawberries')  // checked on the server side
})
```

`expect.poll` retries an async function (here a request to the API) until the assertion passes. The full file (in French): [courses.spec.ts](../../../projet-final/e2e/courses.spec.ts).

## Automatic accessibility with axe

```ts
import AxeBuilder from '@axe-core/playwright'

test('no serious accessibility errors', async ({ page }) => {
  await page.goto('/')
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
})
```

axe automatically detects a good share of problems: contrast, fields without labels, invalid ARIA roles… It doesn't replace testing with a keyboard and a screen reader (module [B-03](../../B-design/03-accessibilite/README.en.md)), but it prevents regressions.

## 🐛 True story: three bugs found while writing these tests

When adding E2E tests to the final project, three tests went red… and they were **real bugs**, invisible on a computer screen:

1. **The page overflowed on mobile.** The "delete then undo" test failed on the `mobile` project: the toast's "Undo" button was **off screen**. The cause: a `<fieldset>` (the scrolling aisles) has by default a minimum width equal to its content. The whole page was 722 px wide on a 412 px screen! Fix: `min-w-0`, then `relative` to keep the hidden radio buttons inside.
2. **The "Ready offline" toast got in the way.** Two stacked toasts moved under the finger, hence the "element is not stable" error. The test now closes that toast, as a user would.
3. **Insufficient contrast.** axe measured 4.25:1 on the green toast and 4.39:1 on the "Up to date" pill, for a minimum of 4.5:1. The colours were darkened a notch.

None of these bugs would have been seen in jsdom. That's the whole point of the pyramid: **many** fast tests, and **a few** realistic ones.

## Debugging an E2E test

| Command | For… |
|---|---|
| `npx playwright test --ui` | an interface to run, filter and replay tests step by step |
| `npx playwright test --headed` | watching the browser during the test |
| `npx playwright show-trace trace.zip` | replaying a failure: DOM, network and console at every step (time travel) |
| `npx playwright codegen localhost:5173` | recording your clicks and generating the test code |
| `npx playwright test -g "offline" --project=mobile` | running only one test, on one project |

> 💡 The project's E2E tests share a sync server: each test uses **unique names** (`Apples x7k2`) so it doesn't see the others' data.

## Continuous integration with GitHub Actions

**CI** (continuous integration) automatically runs every test on each `push` and on each pull request. The repository's workflow ([ci-et-pages.yml](../../../.github/workflows/ci-et-pages.yml)):

```yaml
on:
  push: { branches: [main] }
  pull_request:

jobs:
  verifier:                       # 1. always: types, tests, E2E ("verify")
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-node@v7.1.0
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run typecheck
      - run: npm test
      - run: npm run test:e2e

  construire-pages:               # 2. only on main, and only if 1. is green ("build pages")
    needs: verifier
    if: github.ref == 'refs/heads/main'
    # … npm run pages, then upload-pages-artifact

  deployer:                       # 3. publishing to GitHub Pages ("deploy")
    needs: construire-pages
    permissions: { pages: write, id-token: write }
    # … actions/deploy-pages
```

- **`needs`** chains jobs: if a test fails, nothing is published.
- On a **pull request**, only the checks run, and their result shows up directly in the PR.
- In CI, Playwright **retries** a failed test once (`retries: 1`) and keeps the **HTML report** as an artifact to understand the failure.

Play with the [PipelineCI](exemples/en/PipelineCI.tsx) simulator: break a step and see what is (or isn't) published.

> 🚦 Turn on **branch protection** for `main` (Settings › Branches) with "Require status checks to pass": it becomes impossible to merge a red PR.

## Going further

- **Vitest browser mode** (`@vitest/browser` + Playwright): the component tests of modules 03 to 05, but in a real Chrome. A good middle ground between jsdom and E2E.
- **Visual tests**: `await expect(page).toHaveScreenshot()` compares screenshots pixel by pixel.
- **Lighthouse CI**: checks the PWA score and performance on every PR.

## Key takeaways

- E2E = the app built, served and driven in a real browser: the only way to test the service worker and real offline.
- `getByRole` and assertions that **wait** (`await expect(…).toBeVisible()`), never a fixed pause.
- `context.setOffline(true)` + `page.reload()` prove the app starts with no network.
- Several `projects` (desktop, mobile): some bugs only exist on small screens.
- axe checks accessibility on every run.
- CI runs everything on each push; deployment depends (`needs`) on the tests.

Well done, you've finished the course! 🎉 You know how to build an offline-first React 19 app, make it beautiful and pleasant, **and prove it works**. The [final project](../../../projet-final/README.md) (in French) is waiting for you to put it all into practice.

---

⬅️ [Testing offline-first](../05-tester-l-offline-first/README.en.md)
