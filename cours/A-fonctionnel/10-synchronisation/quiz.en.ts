import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'In an offline-first app, where does the interface read its data?',
    choix: ['Directly from the server', 'From the local database (IndexedDB)', 'From the service worker’s HTTP cache'],
    bonne: 1,
    explication: 'The local database is the interface’s source of truth; the server is synced in the background.',
  },
  {
    question: 'What is the outbox for?',
    choix: [
      'To store emails',
      'To keep the list of local changes that haven’t been sent to the server yet',
      'To cache the server’s responses',
    ],
    bonne: 1,
    explication: 'It survives closed tabs and restarts, since it lives in IndexedDB.',
  },
  {
    question: 'Why write the item AND the outbox entry in the same transaction?',
    choix: [
      'To go faster',
      'To never end up with one without the other if something fails halfway',
      'Because Dexie requires it',
    ],
    bonne: 1,
    explication: 'A transaction is atomic: everything succeeds, or nothing is written.',
  },
  {
    question: 'How do you sync a deletion?',
    choix: [
      'Delete the object locally and the server guesses it',
      'Mark the object as deleted (tombstone) and sync that change',
      'Reload the whole database from the server',
    ],
    bonne: 1,
    explication: 'Without a tombstone, other devices can’t know that the object is gone.',
  },
  {
    question: 'What does the last-write-wins conflict strategy do?',
    choix: [
      'The first device to sync always wins',
      'The most recent change wins',
      'The server rejects both changes',
    ],
    bonne: 1,
    explication: 'Simple and effective for many apps. Beware of devices whose clocks are off.',
  },
  {
    question: 'Why not rely only on the Background Sync API?',
    choix: [
      'It is a paid API',
      'It only exists in Chromium browsers: you must also sync from the page (online, visibility, interval)',
      'It only works over HTTP',
    ],
    bonne: 1,
    explication: 'This is progressive enhancement: a bonus where it is available.',
  },
  {
    question: 'What is the cursor sent with each sync for?',
    choix: [
      'To position the mouse',
      'To fetch only the changes that happened since the last sync',
      'To encrypt the data',
    ],
    bonne: 1,
    explication: 'This is an incremental sync (or "delta sync").',
  },
]

export default quiz
