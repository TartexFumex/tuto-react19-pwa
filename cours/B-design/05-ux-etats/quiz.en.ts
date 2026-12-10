import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Which screen states are most often forgotten in mockups?',
    choix: ['The ideal state', 'The empty, error and loading states', 'None'],
    bonne: 1,
    explication: 'Yet users run into all of them, often on their very first visit (empty state).',
  },
  {
    question: 'What should a good empty state contain?',
    choix: ['The text "No data"', 'A friendly explanation and the action to get started', 'Nothing, so as not to distract'],
    bonne: 1,
    explication: 'The empty state is an invitation: it’s often the first screen a new user sees.',
  },
  {
    question: 'Why wait about 300 ms before showing a spinner?',
    choix: [
      'To save battery',
      'If the response arrives quickly, the user sees no flicker',
      'Because the spinner takes 300 ms to load',
    ],
    bonne: 1,
    explication: 'And once shown, you keep it for a minimum time for the same reason.',
  },
  {
    question: 'Which error message is best?',
    choix: [
      '"Error 503"',
      '"You made a mistake"',
      '"The server isn’t responding. Your changes are kept and will be sent later."',
    ],
    bonne: 2,
    explication: 'It says what happened, what it means, and reassures. No jargon, no blame.',
  },
  {
    question: 'To delete an item from a shopping list, what should you prefer?',
    choix: ['An "Are you sure?" dialog', 'Delete right away and offer "Undo" in a toast', 'Forbid deletion'],
    bonne: 1,
    explication: 'The action is reversible: you avoid an interruption and leave the user in control.',
  },
  {
    question: 'What do you never put in a toast?',
    choix: [
      'A "Saved ✓" confirmation',
      'Essential information or an error that requires a complex action',
      'An Undo button',
    ],
    bonne: 1,
    explication: 'A toast disappears on its own: the user may miss it.',
  },
  {
    question: 'Why is a skeleton often better than a spinner?',
    choix: [
      'It loads faster',
      'It has the shape of the upcoming content: the page feels faster and doesn’t "jump" when data arrives',
      'It’s mandatory in React 19',
    ],
    bonne: 1,
    explication: 'It also reduces layout shifts (CLS).',
  },
]

export default quiz
