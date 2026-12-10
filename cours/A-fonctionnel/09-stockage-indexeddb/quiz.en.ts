import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Where should you store the task list of an offline-first app?',
    choix: ['localStorage', 'IndexedDB', 'A cookie', 'Cache Storage'],
    bonne: 1,
    explication: 'IndexedDB is asynchronous, stores structured objects, supports indexes and is reachable from the service worker.',
  },
  {
    question: 'Why avoid localStorage for large data?',
    choix: [
      'It is encrypted and therefore slow',
      'It is synchronous (blocks the main thread), limited to ~5 MB, only stores strings and isn’t reachable from the service worker',
      'It is wiped on every reload',
    ],
    bonne: 1,
    explication: 'It remains perfect for small preferences such as the theme.',
  },
  {
    question: 'With idb, what must you do after adding a note to update the display?',
    choix: ['Nothing, it is automatic', 'Read the database again and update the state', 'Reload the page'],
    bonne: 1,
    explication: 'idb isn’t reactive. That is one of the big advantages of Dexie and useLiveQuery.',
  },
  {
    question: 'What does useLiveQuery from dexie-react-hooks do?',
    choix: [
      'It queries the server in real time',
      'It re-runs the query and re-renders the component as soon as the relevant data changes, even from another tab',
      'It caches the database in localStorage',
    ],
    bonne: 1,
    explication: 'During the very first load, it returns undefined.',
  },
  {
    question: 'Why store favorite: 0 | 1 rather than favorite: boolean?',
    choix: ['To save space', 'Because IndexedDB can’t index booleans', 'By convention'],
    bonne: 1,
    explication: 'Index keys must be numbers, strings, dates, arrays or binary data.',
  },
  {
    question: 'Why generate identifiers on the client with crypto.randomUUID()?',
    choix: [
      'Because it looks nicer',
      'An object created offline thus has its final identifier without waiting for the server',
      'Because IndexedDB doesn’t support auto-increment',
    ],
    bonne: 1,
    explication: 'With a local auto-increment, two devices could create two different objects with the same identifier.',
  },
  {
    question: 'How do you add a new index to a Dexie database already used by real users?',
    choix: [
      'Edit the db.version(1).stores(...) line',
      'Add db.version(2).stores(...) while keeping version 1',
      'Delete the database and recreate it',
    ],
    bonne: 1,
    explication: 'Dexie migrates existing databases version by version, with .upgrade() if the data must be transformed.',
  },
]

export default quiz
