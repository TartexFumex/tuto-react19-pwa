import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What does this line do?',
    code: "expect(formatPrice(250)).toBe('€2.50')",
    choix: [
      'It prints the price in the console',
      'It checks that the result is exactly "€2.50", and fails the test otherwise',
      'It replaces formatPrice with a fixed value',
    ],
    bonne: 1,
    explication: 'expect(…) followed by a “matcher” like toBe is an assertion: if it’s false, the test goes red with expected / received.',
  },
  {
    question: 'Which family of tests is the fastest and most numerous?',
    choix: ['End-to-end tests', 'Unit tests of pure logic', 'Manual tests'],
    bonne: 1,
    explication: 'A pure function is tested in a few milliseconds, with no browser or DOM: it’s the base of the pyramid.',
  },
  {
    question: 'According to Testing Library’s “golden rule”, what should you test first?',
    choix: [
      'The names of state variables and the number of renders',
      'The visible behaviour, the way a user uses it',
      'React’s own code',
    ],
    bonne: 1,
    explication: 'A test tied to internal details breaks on every refactor without finding real bugs. A test of visible behaviour gives confidence.',
  },
  {
    question: 'You’ve just fixed a bug. What’s the good practice?',
    choix: [
      'Close the ticket, the bug is fixed',
      'Write a test that reproduces the bug (red before the fix, green after)',
      'Add a “do not touch” comment',
    ],
    bonne: 1,
    explication: 'That test stops the bug from silently coming back during a future change.',
  },
  {
    question: 'Which command should you use in continuous integration?',
    choix: ['vitest (watch mode)', 'vitest run', 'vite build'],
    bonne: 1,
    explication: 'vitest alone stays open and watches files. vitest run does one pass and returns an error code if a test fails.',
  },
  {
    question: 'Why use beforeEach to recreate test data?',
    choix: [
      'So each test starts from a clean slate and doesn’t depend on the others',
      'To speed up the tests',
      'Because Vitest requires it',
    ],
    bonne: 0,
    explication: 'Tests that share state become dependent on their order: they pass alone and fail together (or the other way round).',
  },
]

export default quiz
