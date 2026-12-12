import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What is the minimum size for a touch target?',
    choix: ['16 × 16 px', '24 × 24 px', '44 × 44 px', '100 × 100 px'],
    bonne: 2,
    explication: 'That’s Apple’s and WCAG’s recommendation (criterion 2.5.5); Android recommends 48 dp.',
  },
  {
    question: 'What is the difference between a media query and a container query?',
    choix: [
      'None',
      'A media query depends on the screen size; a container query, on the space available to the component',
      'Container queries only work on mobile',
    ],
    bonne: 1,
    explication: 'The component becomes reusable anywhere: narrow column, wide page, modal…',
  },
  {
    question: 'Why intercept beforeinstallprompt?',
    choix: [
      'To block installation',
      'To offer installation with our own button, at the most relevant moment',
      'To install the app automatically',
    ],
    bonne: 1,
    explication: 'For example after a first successful action, not as soon as the user lands on the site.',
  },
  {
    question: 'How does an iPhone user install a PWA?',
    choix: ['Via beforeinstallprompt, like on Android', 'With Share → Add to Home Screen in Safari', 'From the App Store'],
    bonne: 1,
    explication: 'Safari doesn’t fire beforeinstallprompt: show an illustrated guide for these users.',
  },
  {
    question: 'In an offline-first app, how should you present the offline state?',
    choix: [
      'A big red banner and disabled buttons',
      'Discreet, reassuring information, with everything still usable',
      'Never show anything at all',
    ],
    bonne: 1,
    explication: 'Offline is a normal state. You also report when the network returns and the sync.',
  },
  {
    question: 'A new version of the PWA is available. What should you do?',
    choix: ['Reload the page immediately', 'Show a discreet "Update / Later" card', 'Block the app until it’s updated'],
    bonne: 1,
    explication: 'A forced reload can lose input in progress.',
  },
  {
    question: 'What does env(safe-area-inset-bottom) let you do?',
    choix: [
      'Secure your data',
      'Keep content from going under the home bar or the notch of phones',
      'Disable scrolling',
    ],
    bonne: 1,
    explication: 'Combine it with viewport-fit=cover in the viewport meta tag.',
  },
]

export default quiz
