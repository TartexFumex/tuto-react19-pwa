import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Which level pays off most to test in an offline-first app?',
    choix: [
      'The service worker',
      'Data merging: a pure function where a mistake loses data',
      'The offline banner animations',
    ],
    bonne: 1,
    explication: 'Conflicts are the riskiest part, and a pure function is tested in a few milliseconds.',
  },
  {
    question: 'How can Dexie work in Vitest with jsdom?',
    choix: ["By adding 'fake-indexeddb/auto' to setupFiles", 'It can’t', 'By running Chrome in the background'],
    bonne: 0,
    explication: 'fake-indexeddb implements IndexedDB in memory. Dexie uses it like the real one.',
  },
  {
    question: 'Sending the outbox fails (network down). What should happen?',
    choix: ['Empty the outbox so it doesn’t get stuck', 'Keep the outbox to retry later', 'Delete the local items'],
    bonne: 1,
    explication: 'Emptying before you’re sure it was sent is a classic bug: changes made offline are lost.',
  },
  {
    question: 'Why write the item and the outbox entry in the same transaction?',
    choix: [
      'It’s faster',
      'So it’s all or nothing: never an item without an outbox entry, nor an outbox entry without an item',
      'Dexie requires it',
    ],
    bonne: 1,
    explication: 'A half-done write would be a change that never reaches the server. The atomicity test checks it.',
  },
  {
    question: 'How do you simulate a network loss in a component test?',
    code: 'act(() => simulateNetwork(false))',
    choix: [
      'Unplug the cable during the test',
      'Redefine navigator.onLine then dispatch the offline event, inside an act()',
      'Call navigator.setOffline(true)',
    ],
    bonne: 1,
    explication: 'The component reads navigator.onLine and listens to online/offline. We replace both, then restore the real property.',
  },
  {
    question: 'Where do you test that an offline reload still shows the app (service worker)?',
    choix: ['In Vitest with jsdom', 'In a Playwright end-to-end test with context.setOffline(true)', 'It can’t be tested'],
    bonne: 1,
    explication: 'jsdom has no service worker. Playwright drives a real browser, with a real cache and a real offline mode.',
  },
]

export default quiz
