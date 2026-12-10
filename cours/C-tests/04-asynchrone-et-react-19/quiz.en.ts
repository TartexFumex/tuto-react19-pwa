import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'The profile loads with a fetch. Which line correctly checks that it’s displayed?',
    choix: [
      "expect(screen.getByRole('heading')).toHaveTextContent('Ada')",
      "expect(await screen.findByRole('heading', { name: 'Ada' })).toBeInTheDocument()",
      "expect(screen.queryByRole('heading')).toBeNull()",
    ],
    bonne: 1,
    explication: 'findBy… returns a promise and retries until the element appears. getBy… looks only once, right away.',
  },
  {
    question: 'What must never go inside a waitFor?',
    choix: ['An expect(…) assertion', 'An action like await user.click(…)', 'A vi.fn()'],
    bonne: 1,
    explication: 'waitFor calls its function several times: an action would be repeated. Put a single assertion in it.',
  },
  {
    question: 'Why avoid real network requests in component tests?',
    choix: [
      'Vitest forbids them',
      'They’re slow, flaky and depend on data that changes',
      'They don’t work with React 19',
    ],
    bonne: 1,
    explication: 'Inject a fake function, replace fetch (vi.stubGlobal) or use MSW for controlled responses.',
  },
  {
    question: 'What is Promise.withResolvers() for in a test?',
    choix: [
      'Creating a promise you resolve whenever you want, to inspect the “pending” state',
      'Speeding up promises',
      'Catching unhandled errors',
    ],
    bonne: 0,
    explication: 'Until you call resolve() or reject(), the fake server is “thinking”: you can check the spinner or the optimistic value.',
  },
  {
    question: 'How do you test a component that uses use(promise)?',
    choix: [
      'Render it alone, without Suspense',
      'Render it inside a <Suspense fallback={…}>, then wait for the content with findBy…',
      'It can’t be tested',
    ],
    bonne: 1,
    explication: 'use() suspends the component: it needs a parent Suspense. The promise must be created outside the render.',
  },
  {
    question: 'What are the two essential tests for useOptimistic?',
    choix: [
      'The number of renders and the name of the state',
      'The optimistic value during the request, and the rollback (with a message) after a failure',
      'Only the case where the server answers quickly',
    ],
    bonne: 1,
    explication: 'The point of optimism is the immediate display, and its risk is failure: both must be covered.',
  },
]

export default quiz
