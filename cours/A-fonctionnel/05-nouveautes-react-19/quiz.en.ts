import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What is an "Action" in React 19?',
    choix: [
      'A kind of server component',
      'A (often async) function run inside a transition, for example via <form action>',
      'A Redux event',
    ],
    bonne: 1,
    explication: 'Actions handle the pending state, errors and submission order for you.',
  },
  {
    question: 'What does the function passed to <form action={…}> receive?',
    choix: ['A SubmitEvent', 'A FormData object with the form fields', 'Nothing'],
    bonne: 1,
    explication: 'You read the fields with formData.get("name"). So every field needs a name attribute.',
  },
  {
    question: 'What does useActionState return?',
    code: 'const [a, b, c] = useActionState(fn, initial)',
    choix: [
      '[state, action to pass to the form, isPending]',
      '[isPending, state, error]',
      '[data, setData, reload]',
    ],
    bonne: 0,
    explication: 'The state is the last result returned by fn; the action goes to <form action> or to a button’s formAction.',
  },
  {
    question: 'Why does this button always show pending = false?',
    code: 'function Form() {\n  const { pending } = useFormStatus()\n  return (\n    <form action={send}>\n      <button disabled={pending}>OK</button>\n    </form>\n  )\n}',
    choix: [
      'useFormStatus only works with useActionState',
      'useFormStatus must be called in a component rendered INSIDE the <form>',
      'useFormStatus must be imported from react',
    ],
    bonne: 1,
    explication: 'It reads the parent form’s status. Here, Form is the parent of the <form>, not a child.',
  },
  {
    question: 'What happens to a value added with useOptimistic if the request fails?',
    choix: [
      'It stays on screen forever',
      'It disappears when the action ends: the display goes back to the real value',
      'React throws an error',
    ],
    bonne: 1,
    explication: 'The optimistic value only exists during the action. That’s why we update the real state on success.',
  },
  {
    question: 'Why does this code cause a loop?',
    code: 'function Page() {\n  const user = use(fetch("/api/me").then(r => r.json()))\n  return <p>{user.name}</p>\n}',
    choix: [
      'use() doesn’t read promises',
      'A new promise is created on every render: the component suspends forever',
      'An await is missing',
    ],
    bonne: 1,
    explication: 'The promise must be created outside of render (event, loader, cache) or memoized.',
  },
  {
    question: 'What is the difference between {visible && <Panel />} and <Activity mode="hidden">?',
    choix: [
      'None',
      'Activity hides the panel while keeping its state; && destroys it',
      'Activity is slower',
    ],
    bonne: 1,
    explication: 'Activity keeps the tree in memory (effects paused): ideal for tabs.',
  },
  {
    question: 'In React 19, how does a function component receive a ref?',
    choix: ['Only through forwardRef', 'As a regular prop named ref', 'It is impossible'],
    bonne: 1,
    explication: 'forwardRef is no longer needed and will eventually be deprecated.',
  },
]

export default quiz
