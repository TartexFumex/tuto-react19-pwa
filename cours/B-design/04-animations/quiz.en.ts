import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What is the main role of a good interface animation?',
    choix: ['To impress', 'To explain: feedback, continuity, orientation', 'To keep users busy while loading'],
    bonne: 1,
    explication: 'An animation that explains nothing just slows the user down.',
  },
  {
    question: 'Which properties should you animate first for smooth animations?',
    choix: ['width and height', 'top and left', 'transform and opacity', 'margin and padding'],
    bonne: 2,
    explication: 'They don’t force the browser to recompute layout on every frame.',
  },
  {
    question: 'Which easing for an element entering the screen?',
    choix: ['ease-in (slow then fast)', 'ease-out (fast then slow)', 'linear'],
    bonne: 1,
    explication: 'It arrives quickly and settles gently. ease-in suits things that leave.',
  },
  {
    question: 'Why doesn’t Motion’s exit animation play without <AnimatePresence>?',
    choix: [
      'Because exit is a paid option',
      'Because React removes the element from the DOM immediately; AnimatePresence keeps it for the duration of the animation',
      'Because you also need the layout prop',
    ],
    bonne: 1,
    explication: 'AnimatePresence detects removed children (thanks to their key) and delays their removal.',
  },
  {
    question: 'What does the layout prop do on a motion.li?',
    choix: [
      'It fixes the element’s size',
      'It automatically animates changes of position and size (sort, add, remove)',
      'It enables CSS grid',
    ],
    bonne: 1,
    explication: 'Motion measures the element before/after and animates the difference with transforms.',
  },
  {
    question: 'When does a React <ViewTransition> animate?',
    choix: [
      'On every render',
      'When the update happens inside a transition (startTransition, Action, navigation)',
      'Only on hover',
    ],
    bonne: 1,
    explication: 'A plain setState outside a transition doesn’t trigger a View Transition.',
  },
  {
    question: 'How do you link a thumbnail and a large image so they morph into each other?',
    choix: [
      'Give them the same key',
      'Wrap them in <ViewTransition>s with the same name',
      'Use the same CSS class',
    ],
    bonne: 1,
    explication: 'It’s a “shared element”: the browser animates position and size from one to the other.',
  },
  {
    question: 'How do you respect prefers-reduced-motion?',
    choix: [
      'Remove every animation on the site for everyone',
      'Replace movement with fades or remove it, only for those who asked',
      'Slow the animations down',
    ],
    bonne: 1,
    explication: 'The meaning stays (a panel appears), only the motion goes away.',
  },
]

export default quiz
