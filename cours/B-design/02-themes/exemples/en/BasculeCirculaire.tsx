import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

// A theme switch with a circle growing from the button,
// thanks to the browser's View Transitions API.
export default function CircularToggle() {
  const [dark, setDark] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  function toggle() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduced) {
      setDark((s) => !s) // unsupported browser or reduced motion: simple switch
      return
    }
    const transition = document.startViewTransition(() => {
      // flushSync forces React to update the DOM immediately,
      // so the browser captures the "new" state.
      flushSync(() => setDark((s) => !s))
    })
    transition.ready.then(() => {
      const { left, top, width, height } = button.current!.getBoundingClientRect()
      const x = left + width / 2
      const y = top + height / 2
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <div
      style={{
        background: dark ? '#0f0d1f' : '#fff7ed',
        color: dark ? '#ece9ff' : '#431407',
        borderRadius: 16,
        padding: 24,
        minHeight: 180,
      }}
    >
      <button
        ref={button}
        onClick={toggle}
        aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        style={{ fontSize: 32, border: 0, background: 'transparent', cursor: 'pointer' }}
      >
        {dark ? '🌙' : '☀️'}
      </button>
      <h3>{dark ? 'Good night 🌌' : 'Good morning ☕'}</h3>
      <p>Click the sun or moon: the new theme is revealed in a circle from the button.</p>
    </div>
  )
}

// 🧪 Challenges
// 1. Change the duration (600) and the easing of the animation.
// 2. Make the circle start from the bottom-right corner instead of the button.
// 3. Turn on "reduce motion" in your system: the switch becomes instant.
