import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'What is a React Router route’s loader for?',
    choix: [
      'To display a spinner',
      'To load the data needed before showing the page',
      'To preload images',
    ],
    bonne: 1,
    explication: 'The component then reads that data with useLoaderData(). Meanwhile, useNavigation().state is "loading".',
  },
  {
    question: 'Which component displays the child page inside a layout?',
    choix: ['<Children />', '<Outlet />', '<Slot />', '<RouterView />'],
    bonne: 1,
    explication: 'The layout places <Outlet /> where the matching child route should appear.',
  },
  {
    question: 'Why write useStore((s) => s.cart) rather than useStore() with Zustand?',
    choix: [
      'It is required',
      'The component only re-renders when the selected part changes',
      'For TypeScript to work',
    ],
    bonne: 1,
    explication: 'Without a selector, the component subscribes to the whole store and re-renders on every change.',
  },
  {
    question: 'What does queryClient.invalidateQueries({ queryKey: ["tasks"] }) do?',
    choix: [
      'Permanently deletes the tasks',
      'Marks the cached data as stale and re-runs the matching active queries',
      'Cancels the running mutation',
    ],
    bonne: 1,
    explication: 'It is the classic way to refresh a list after a mutation.',
  },
  {
    question: 'In an offline-first application, what is the source of truth for the displayed data?',
    choix: ['The server', 'The local database (IndexedDB), synced in the background', 'localStorage'],
    bonne: 1,
    explication: 'The interface reads and writes locally, instantly, and a sync process takes care of the server.',
  },
  {
    question: 'What should you start with when testing an application with Vitest?',
    choix: [
      'End-to-end tests of the whole application',
      'Pure logic (reducers, utility functions), simple and fast to test',
      'CSS styles',
    ],
    bonne: 1,
    explication: 'Pure functions are tested without a DOM, without mocks, in a few milliseconds.',
  },
]

export default quiz
