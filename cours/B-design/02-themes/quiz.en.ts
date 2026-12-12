import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What is the simplest way to make an app "themeable"?',
    choix: [
      'Duplicate every component in a light and a dark version',
      'Use semantic CSS variables and change their values based on a data-theme attribute',
      'Reload the page with another stylesheet',
    ],
    bonne: 1,
    explication: 'Components don’t change: only the token values do.',
  },
  {
    question: 'Which choices should you offer the user?',
    choix: ['Light only', 'Light or dark', 'Light, dark, and "system" by default'],
    bonne: 2,
    explication: 'Many users set up their device once and for all; "system" respects that choice.',
  },
  {
    question: 'Why does a white flash appear if you apply the theme in a useEffect?',
    choix: [
      'Because useEffect is slow',
      'Because the HTML is displayed before React runs; you need a blocking script in <head>',
      'Because localStorage is empty',
    ],
    bonne: 1,
    explication: 'The inline script sets data-theme before the first paint.',
  },
  {
    question: 'What is the CSS property color-scheme: dark for?',
    choix: [
      'To invert all colors',
      'To tell the browser to render its native elements (fields, scrollbars) in their dark version',
      'To turn on the OS dark mode',
    ],
    bonne: 1,
    explication: 'Without it, you can end up with white fields on a dark page.',
  },
  {
    question: 'What is the minimum recommended contrast ratio (WCAG AA) for body text?',
    choix: ['2:1', '3:1', '4.5:1', '10:1'],
    bonne: 2,
    explication: '3:1 is enough for large text or graphical elements; 4.5:1 for normal text.',
  },
  {
    question: 'Why call flushSync inside document.startViewTransition(() => …)?',
    choix: [
      'To cancel the transition',
      'So that React updates the DOM immediately, letting the browser capture the new state',
      'To clear localStorage',
    ],
    bonne: 1,
    explication: 'Otherwise React would batch the update for later, after the capture. (React’s <ViewTransition> component avoids this detail, see module B-04.)',
  },
]

export default quiz
