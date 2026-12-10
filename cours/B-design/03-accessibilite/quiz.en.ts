import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Why is <div onClick={…}> a bad button?',
    choix: [
      'It is slower',
      'It is neither keyboard-focusable, nor activatable with Enter/Space, nor announced as a button',
      'React doesn’t support onClick on a div',
    ],
    bonne: 1,
    explication: '<button> gives you all of this for free. The first rule: the right HTML element.',
  },
  {
    question: 'Can a placeholder replace a <label>?',
    choix: ['Yes', 'No: it disappears when typing, often has low contrast and isn’t always read as a label'],
    bonne: 1,
    explication: 'Keep a real <label>, and use a placeholder only for a format example.',
  },
  {
    question: 'Why prefer :focus-visible over :focus for the focus ring?',
    choix: [
      'It looks nicer',
      ':focus-visible shows the ring for keyboard navigation, but not after a simple mouse click',
      ':focus doesn’t work on buttons',
    ],
    bonne: 1,
    explication: 'No more reason to remove the outline: keyboard users need it.',
  },
  {
    question: 'A button only contains a 🗑️ icon. How do you give it an accessible name?',
    choix: ['title="bin"', 'aria-label="Delete the item"', 'role="icon"'],
    bonne: 1,
    explication: 'The screen reader will announce "Delete the item, button".',
  },
  {
    question: 'What is aria-live="polite" for?',
    choix: [
      'To make an element polite',
      'To have screen readers announce content changes in an area, without moving the focus',
      'To update the element in real time',
    ],
    bonne: 1,
    explication: 'Ideal for "Item added", "3 results", "Synced".',
  },
  {
    question: 'What must an accessible modal do?',
    choix: [
      'Show above the content, that’s all',
      'Receive focus, keep it, close with Escape and return focus to the original button',
      'Only block scrolling',
    ],
    bonne: 1,
    explication: 'That’s why we use a primitive like Radix Dialog, or the native <dialog> element.',
  },
  {
    question: 'Which React hook generates unique identifiers to link a label and its field?',
    choix: ['useRef', 'useId', 'useMemo', 'crypto.randomUUID'],
    bonne: 1,
    explication: 'useId is stable between renders and compatible with server rendering.',
  },
]

export default quiz
