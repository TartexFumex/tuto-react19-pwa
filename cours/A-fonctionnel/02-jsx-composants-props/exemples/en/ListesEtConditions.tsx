interface Task {
  id: number
  title: string
  done: boolean
  priority: 'low' | 'high'
}

const tasks: Task[] = [
  { id: 1, title: 'Learn JSX', done: true, priority: 'high' },
  { id: 2, title: 'Understand props', done: true, priority: 'high' },
  { id: 3, title: 'Discover state', done: false, priority: 'high' },
  { id: 4, title: 'Water the plants', done: false, priority: 'low' },
]

function TaskRow({ task }: { task: Task }) {
  return (
    <li style={{ textDecoration: task.done ? 'line-through' : 'none' }}>
      {task.done ? '✅' : '⬜'} {task.title}
      {task.priority === 'high' && !task.done && <strong> 🔥 urgent</strong>}
    </li>
  )
}

export default function ListesEtConditions() {
  const remaining = tasks.filter((t) => !t.done)

  return (
    <div>
      <h2>My list</h2>
      {remaining.length > 0 ? (
        <p>{remaining.length} task(s) left.</p>
      ) : (
        <p>🎉 All done!</p>
      )}
      <ul>
        {tasks.map((t) => (
          // The key identifies each element in a stable way.
          <TaskRow key={t.id} task={t} />
        ))}
      </ul>
    </div>
  )
}

// 🧪 Challenges
// 1. Set every task to "done: true" to see the victory message.
// 2. Show urgent tasks first (hint: sort a copy with toSorted).
// 3. Remove the key prop: which warning appears in the browser console?
// 4. Replace `remaining.length > 0 ? … : …` with `remaining.length && …` and an empty list.
//    What gets displayed?
