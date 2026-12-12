import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'How do you write the HTML class attribute in JSX?',
    choix: ['class', 'className', 'cssClass', 'styleClass'],
    bonne: 1,
    explication: '`class` is a reserved word in JavaScript, so JSX uses `className`.',
  },
  {
    question: 'What can you put between curly braces { } in JSX?',
    choix: [
      'Any statement, including if and for',
      'Only variables',
      'Any JavaScript expression (variable, calculation, call, ternary…)',
    ],
    bonne: 2,
    explication: 'Only expressions (which produce a value) are allowed. For an if, compute before the return or use a ternary.',
  },
  {
    question: 'What does the ? mean in this interface?',
    code: 'interface Props {\n  title: string\n  subtitle?: string\n}',
    choix: [
      'subtitle can only be null',
      'subtitle is optional: the parent may leave it out',
      'subtitle is a private prop',
    ],
    bonne: 1,
    explication: 'An optional prop is `undefined` when not provided. You can give it a default value in the destructuring.',
  },
  {
    question: 'What does this code display if notifications is an empty array?',
    code: '{notifications.length && <Badge />}',
    choix: ['Nothing', 'The number 0', 'An error', 'The badge'],
    bonne: 1,
    explication: '`0 && …` evaluates to 0, and React renders numbers. Write `notifications.length > 0 && …` instead.',
  },
  {
    question: 'What is the best key for a list of products coming from an API?',
    choix: ['The index in the array', 'Math.random()', 'The product id (product.id)', 'The product name, even if it can be duplicated'],
    bonne: 2,
    explication: 'The key must be unique and stable. Math.random() changes on every render and the index changes when you sort or delete.',
  },
  {
    question: 'Which TypeScript type should you use for the children prop?',
    choix: ['string', 'JSX.Element[]', 'ReactNode', 'any'],
    bonne: 2,
    explication: '`ReactNode` accepts everything React can render: text, numbers, elements, arrays, null…',
  },
]

export default quiz
