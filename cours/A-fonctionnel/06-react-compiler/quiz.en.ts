import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'A parent re-renders. Do its children, whose props haven’t changed, re-render (without compiler or memo)?',
    choix: ['No, never', 'Yes, by default all children re-render', 'Only the first child'],
    bonne: 1,
    explication: 'That is the default behavior. It is usually fast; the problem appears with expensive children.',
  },
  {
    question: 'What does the React Compiler do?',
    choix: [
      'It compiles React to WebAssembly',
      'It automatically adds memoization (the equivalent of memo/useMemo/useCallback) at build time',
      'It replaces the virtual DOM',
    ],
    bonne: 1,
    explication: 'It is a Babel (or SWC/oxc) plugin that rewrites your components to avoid useless computations and renders.',
  },
  {
    question: 'What is the "use memo" directive for in annotation mode?',
    choix: [
      'To disable the compiler for this component',
      'To ask the compiler to optimize this component',
      'To cache the component in the browser',
    ],
    bonne: 1,
    explication: '"use no memo" does the opposite: it excludes a component.',
  },
  {
    question: 'What does the compiler do when it finds a component that mutates its props?',
    choix: ['It breaks the application', 'It skips (doesn’t compile) that component', 'It fixes the code automatically'],
    bonne: 1,
    explication: 'It takes no risk: the component works but isn’t optimized. The lint helps you spot it.',
  },
  {
    question: 'You are migrating an old project to the compiler. What should you do with existing useMemo calls?',
    choix: [
      'Delete them all right away',
      'Keep them: the compiler respects them, and removing them can change how effects behave',
      'Replace them with useRef',
    ],
    bonne: 1,
    explication: 'In new code you can skip them; in existing code, remove them carefully, backed by tests.',
  },
]

export default quiz
