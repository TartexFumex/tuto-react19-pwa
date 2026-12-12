import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What is the main benefit of CSS Modules?',
    choix: [
      'They are faster than plain CSS',
      'Class names are scoped per component: no collision possible',
      'They replace JavaScript',
    ],
    bonne: 1,
    explication: 'Vite renames the classes of each .module.css file uniquely.',
  },
  {
    question: 'What does the Tailwind class hover:bg-violet-500 do?',
    choix: [
      'It applies a violet background all the time',
      'It applies a violet background only on hover',
      'It animates the background to violet on load',
    ],
    bonne: 1,
    explication: 'Prefixes (hover:, focus-visible:, dark:, md:…) are conditional variants.',
  },
  {
    question: 'Why isn’t inline style (style={{…}}) enough for everything?',
    choix: [
      'It is forbidden in React',
      'It handles neither :hover, nor media queries, nor pseudo-elements',
      'It doesn’t work with TypeScript',
    ],
    bonne: 1,
    explication: 'It remains perfect for a truly dynamic value (a position, a color picked by the user).',
  },
  {
    question: 'What is a semantic token?',
    choix: [
      'An authentication token',
      'A name that describes the role of a value (background, text, accent, danger) rather than the value itself',
      'A Tailwind class',
    ],
    bonne: 1,
    explication: 'Components use "accent", not "#6d4aff": you change the value in one place, for example for the dark theme.',
  },
  {
    question: 'What is clsx for?',
    code: "clsx('btn', active && 'btn-active', className)",
    choix: [
      'To compile CSS',
      'To join conditional classes into a single string, ignoring falsy values',
      'To sort Tailwind classes',
    ],
    bonne: 1,
    explication: 'If active is false and className is undefined, you simply get "btn".',
  },
  {
    question: 'In Tailwind 4, how do you declare a brand color usable as bg-brand?',
    choix: [
      'In tailwind.config.js only',
      'In the CSS with @theme { --color-brand: … }',
      'With a color prop on every component',
    ],
    bonne: 1,
    explication: 'Tailwind 4 is configured in CSS. The --color- prefix generates bg-, text-, border-…',
  },
]

export default quiz
