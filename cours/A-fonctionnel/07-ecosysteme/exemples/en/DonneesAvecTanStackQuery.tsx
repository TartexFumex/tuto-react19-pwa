import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

interface Task {
  id: number
  title: string
}

// --- A fake in-memory API ---
let db: Task[] = [
  { id: 1, title: 'Read the TanStack Query docs' },
  { id: 2, title: 'Understand queryKey' },
]
const api = {
  async list(): Promise<Task[]> {
    await new Promise((r) => setTimeout(r, 700))
    return [...db]
  },
  async add(title: string): Promise<Task> {
    await new Promise((r) => setTimeout(r, 700))
    if (title.includes('bug')) throw new Error('The server crashed 🐛')
    const t = { id: Date.now(), title }
    db = [...db, t]
    return t
  },
}

function TaskList() {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')

  const { data, isPending, isFetching, error } = useQuery({
    queryKey: ['tasks'],
    queryFn: api.list,
  })

  const addTask = useMutation({
    mutationFn: api.add,
    // On success, we invalidate the cache: the list is reloaded automatically.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })

  if (isPending) return <p>⏳ Initial loading…</p>
  if (error) return <p>Error: {error.message}</p>

  return (
    <div>
      <ul>
        {data.map((t) => (
          <li key={t.id}>{t.title}</li>
        ))}
        {addTask.isPending && <li style={{ opacity: 0.5 }}>{addTask.variables}</li>}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          addTask.mutate(title, { onSuccess: () => setTitle('') })
        }}
      >
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder='Type "bug" for an error' />{' '}
        <button disabled={!title || addTask.isPending}>Add</button>
      </form>
      {addTask.error && <p style={{ color: 'crimson' }}>{addTask.error.message}</p>}
      <p style={{ fontSize: 13 }}>
        {isFetching ? '🔄 Refreshing in the background…' : '✅ Data up to date (cached)'}
      </p>
    </div>
  )
}

export default function DataWithTanStackQuery() {
  const [client] = useState(() => new QueryClient())
  return (
    <QueryClientProvider client={client}>
      <TaskList />
    </QueryClientProvider>
  )
}

// 🧪 Challenges
// 1. Add a "Refresh" button that calls queryClient.invalidateQueries.
// 2. Set `staleTime: 10_000` in useQuery: when is the list reloaded now?
// 3. Add a delete button with a second mutation.
