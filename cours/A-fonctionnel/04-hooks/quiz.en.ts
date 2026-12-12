import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'When does this effect run?',
    code: 'useEffect(() => {\n  console.log("hello")\n}, [userId])',
    choix: ['Only once', 'After every render', 'On mount, then every time userId changes'],
    bonne: 2,
    explication: 'The dependency array lists the values that re-run the effect when they change.',
  },
  {
    question: 'What is the function returned by an effect for?',
    choix: [
      'To return a value to the component',
      'To clean up (stop a timer, unsubscribe, cancel a request) before the next run and on unmount',
      'Nothing, it is optional and never called',
    ],
    bonne: 1,
    explication: 'Without cleanup, you pile up stale timers, subscriptions or requests.',
  },
  {
    question: 'What is the best way to get fullName?',
    code: 'const [firstName, setFirstName] = useState("Ada")\nconst [lastName, setLastName] = useState("Lovelace")',
    choix: [
      'A fullName state updated in a useEffect',
      'const fullName = `${firstName} ${lastName}` directly during render',
      'A useRef',
    ],
    bonne: 1,
    explication: 'A derived value is computed during render. An effect would add a useless render and possible bugs.',
  },
  {
    question: 'What happens when you change ref.current?',
    choix: ['The component re-renders', 'Nothing visible: the value is stored without a new render', 'An error is thrown'],
    bonne: 1,
    explication: 'That is the whole difference with state: a ref is a silent mutable box.',
  },
  {
    question: 'In React 19, how do you provide a context value?',
    choix: ['<MyContext value={v}>', '<MyContext.Consumer>', 'MyContext.set(v)'],
    bonne: 0,
    explication: 'The context is used directly as the provider component. .Provider is still accepted but no longer needed.',
  },
  {
    question: 'Why describe a reducer’s actions with a discriminated union?',
    code: "type Action =\n  | { type: 'add'; product: Product }\n  | { type: 'clear' }",
    choix: [
      'It is required by useReducer',
      'TypeScript knows which properties exist for each type, and checks that every case is handled',
      'It makes the code faster',
    ],
    bonne: 1,
    explication: 'In `case "add"`, TypeScript knows action.product exists; in `case "clear"`, it doesn’t.',
  },
  {
    question: 'Two components call useLocalStorage("key", 0). Do they share the same React state?',
    choix: ['Yes, a custom hook shares its data', 'No: each call has its own state; only the logic is shared'],
    bonne: 1,
    explication: 'To share data, lift the state up, use a context or a store.',
  },
]

export default quiz
