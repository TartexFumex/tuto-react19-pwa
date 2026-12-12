import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Which sentence best describes React?',
    choix: [
      'A full framework with a router, a database and a server',
      'A library for building user interfaces out of components',
      'A language that replaces JavaScript',
    ],
    bonne: 1,
    explication: 'React focuses on the interface. Routing, data fetching or storage come from its ecosystem.',
  },
  {
    question: 'Which tool should you use today to start a client-side React application?',
    choix: ['Create React App', 'Vite', 'An HTML file with a React <script>'],
    bonne: 1,
    explication: 'Create React App is no longer maintained. Vite is fast and has become the standard.',
  },
  {
    question: 'What does Vite do with TypeScript types when it compiles your code?',
    choix: [
      'It checks them and stops the build on error',
      'It strips them without checking; checking happens in the editor or with tsc',
      'It sends them to the browser, which checks them',
    ],
    bonne: 1,
    explication: 'Vite simply strips the types to stay fast. Run `tsc` (or trust your editor) to check them.',
  },
  {
    question: 'Why does a console.log placed in a component show up twice in development?',
    choix: [
      'It is a React bug',
      '<StrictMode> deliberately renders some components twice to detect side effects',
      'Vite loads every file twice',
    ],
    bonne: 1,
    explication: 'This double render only happens in development, never in production.',
  },
  {
    question: 'Why must a component name start with a capital letter?',
    code: '<avatar />  vs  <Avatar />',
    choix: [
      'It is just a style convention',
      'In JSX, a lowercase tag is an HTML element; a capital letter means a component',
      'TypeScript requires it',
    ],
    bonne: 1,
    explication: '<avatar /> creates an unknown HTML <avatar> element, whereas <Avatar /> calls your function.',
  },
]

export default quiz
