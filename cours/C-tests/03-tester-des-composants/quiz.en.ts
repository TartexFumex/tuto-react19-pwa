import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Which Testing Library query is recommended first?',
    choix: ["getByTestId('add')", "getByRole('button', { name: 'Add' })", "container.querySelector('.btn')"],
    bonne: 1,
    explication: 'Role and accessible name match what users perceive, including with a screen reader.',
  },
  {
    question: 'How do you check that an error message is NOT displayed?',
    choix: [
      "expect(screen.getByRole('alert')).not.toBeInTheDocument()",
      "expect(screen.queryByRole('alert')).not.toBeInTheDocument()",
      "expect(screen.findByRole('alert')).toBeNull()",
    ],
    bonne: 1,
    explication: 'getBy throws if nothing is found, even before the assertion. queryBy returns null: perfect for an absence.',
  },
  {
    question: 'Why prefer user-event over fireEvent?',
    choix: [
      'It’s faster',
      'It simulates the whole sequence of a real interaction (focus, pointer, keyboard) and respects disabled elements',
      'fireEvent no longer exists',
    ],
    bonne: 1,
    explication: 'A real click fires a series of events. user-event reproduces them, which catches more bugs.',
  },
  {
    question: 'What’s missing in this test?',
    code: "const user = userEvent.setup()\nrender(<Counter />)\nuser.click(screen.getByRole('button'))\nexpect(screen.getByRole('status')).toHaveTextContent('1')",
    choix: ['An await before user.click', 'An act() around render', 'Nothing, it’s correct'],
    bonne: 0,
    explication: 'user-event methods are asynchronous. Without await, the assertion runs before the click.',
  },
  {
    question: 'getByRole("button", { name: "Delete" }) can’t find your ✕ icon button. What’s the best fix?',
    choix: ['Use getByTestId instead', 'Add aria-label="Delete" to the button', 'Search for the text "✕"'],
    bonne: 1,
    explication: 'The button had no accessible name: the test reveals a real accessibility problem. The fix benefits both.',
  },
  {
    question: 'Which test environment lets you use document and React components in Vitest?',
    choix: ["environment: 'node'", "environment: 'jsdom'", 'None, you need a real browser'],
    bonne: 1,
    explication: 'jsdom simulates the DOM in Node.js. It doesn’t do layout: for that, switch to browser mode or Playwright.',
  },
]

export default quiz
