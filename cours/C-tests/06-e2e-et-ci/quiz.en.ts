import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Why do the project’s E2E tests run on the production build (vite preview)?',
    choix: [
      'Because it’s faster than the dev server',
      'Because it’s the one with the real service worker and the real offline cache',
      'Because Playwright can’t start the dev server',
    ],
    bonne: 1,
    explication: 'We test what users will receive: the final build, with its production service worker.',
  },
  {
    question: 'What should be replaced by an assertion that waits?',
    code: "await page.waitForTimeout(2000)\nexpect(await page.getByRole('status').textContent()).toBe('Up to date')",
    choix: [
      "await expect(page.getByRole('status')).toHaveText('Up to date')",
      'await page.waitForTimeout(5000) to be safe',
      'Nothing, it’s good practice',
    ],
    bonne: 0,
    explication: 'Playwright’s web-first assertions retry until the timeout: fast when the app is, reliable when it’s slow.',
  },
  {
    question: 'How do you prove the app starts with no network?',
    choix: [
      'context.setOffline(true) then page.reload(), and check that the interface shows',
      'Turn off the CI’s Wi-Fi',
      'Check that navigator.onLine is false',
    ],
    bonne: 0,
    explication: 'Reloading offline is only possible if the service worker serves the app from its cache.',
  },
  {
    question: 'Why declare a “mobile” project (Pixel 7) as well as desktop?',
    choix: [
      'To test faster',
      'Some bugs only exist on small screens or with touch (overflow, element off screen…)',
      'Because GitHub requires it',
    ],
    bonne: 1,
    explication: 'In this repository, an over-wide fieldset only broke the “undo” journey on mobile.',
  },
  {
    question: 'In the workflow, what does “needs: verifier” on the deployment job guarantee?',
    choix: [
      'That deployment runs in parallel with the tests',
      'That deployment only happens if the checks succeeded',
      'That the tests are rerun after deployment',
    ],
    bonne: 1,
    explication: 'needs creates a dependency: a failing job blocks every job that depends on it.',
  },
  {
    question: 'An E2E test failed in CI. What’s the best tool to understand why?',
    choix: ['Rerun it until it passes', 'The Playwright trace (show-trace): DOM, network and console at every step', 'Add console.log everywhere'],
    bonne: 1,
    explication: 'With trace: "retain-on-failure", each failure keeps a trace you can replay step by step.',
  },
]

export default quiz
