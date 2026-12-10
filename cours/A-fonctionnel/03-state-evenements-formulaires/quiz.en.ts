import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Why is this counter stuck at 0?',
    code: 'function Counter() {\n  let n = 0\n  return <button onClick={() => n++}>{n}</button>\n}',
    choix: [
      'You must write n += 1',
      'A local variable doesn’t trigger a new render and starts again from 0 on every render',
      'onClick doesn’t work on a button',
    ],
    bonne: 1,
    explication: 'You need state (useState): it persists between renders and its setter requests a new render.',
  },
  {
    question: 'count is 0. What is it after the click?',
    code: 'onClick={() => {\n  setCount(count + 1)\n  setCount(count + 1)\n}}',
    choix: ['0', '1', '2'],
    bonne: 1,
    explication: 'In this render, `count` is 0: both calls ask for 0 + 1. With `setCount(c => c + 1)` you would get 2.',
  },
  {
    question: 'Which code correctly calls remove(id) on click?',
    choix: ['onClick={remove(id)}', 'onClick={() => remove(id)}', 'onClick="remove(id)"'],
    bonne: 1,
    explication: 'The first version calls remove during render! You must pass a function.',
  },
  {
    question: 'Which state update correctly adds an item?',
    choix: ['list.push(x); setList(list)', 'setList([...list, x])', 'setList(list.push(x))'],
    bonne: 1,
    explication: 'We create a new array. push modifies the existing array (same reference) and returns the new length.',
  },
  {
    question: 'What is a "controlled" field?',
    choix: [
      'A field validated by the browser',
      'A field whose value comes from state and that updates it via onChange',
      'A read-only field',
    ],
    bonne: 1,
    explication: 'State is the source of truth: value={state} and onChange={e => setState(e.target.value)}.',
  },
  {
    question: 'Two sibling components need the same editable data. Where should the state live?',
    choix: ['In each of them', 'In a global variable', 'In their common parent, passed down as props'],
    bonne: 2,
    explication: 'We "lift state up" to keep a single source of truth.',
  },
  {
    question: 'How do you type a state that will hold a user or null?',
    choix: ['useState(null)', 'useState<User | null>(null)', 'useState<null>(User)'],
    bonne: 1,
    explication: 'Without a type parameter, TypeScript would infer the type `null` and later reject a user.',
  },
]

export default quiz
