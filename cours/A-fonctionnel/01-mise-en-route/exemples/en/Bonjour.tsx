// A React component is a function:
//  - whose name starts with a capital letter,
//  - that returns JSX (the description of what to display).
export default function Bonjour() {
  const name: string = 'Ada'
  const time = new Date().toLocaleTimeString('en-GB')

  return (
    <div>
      <h2>Hello {name} 👋</h2>
      <p>This component was rendered at {time}.</p>
      <p>Welcome to React 19 with TypeScript!</p>
    </div>
  )
}

// 🧪 Challenges
// 1. Replace "Ada" with your own name and watch the page update by itself.
// 2. Display the result of 6 * 7 in a new paragraph.
// 3. Write `const name: string = 42`: what does your editor tell you?
