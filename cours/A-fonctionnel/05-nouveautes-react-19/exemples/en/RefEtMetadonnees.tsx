import { useRef, useState, type ComponentProps } from 'react'

// React 19: `ref` is a prop like any other. No more forwardRef!
function StyledField({ ref, label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label style={{ display: 'block', margin: '6px 0' }}>
      {label}
      <input ref={ref} {...props} style={{ display: 'block', padding: 6, borderRadius: 8, border: '2px solid #8b74ff' }} />
    </label>
  )
}

export default function RefAndMetadata() {
  const field = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('My great article')

  return (
    <div>
      {/* Rendered here, automatically moved into <head> by React 19. Look at the tab! */}
      <title>{`📝 ${title}`}</title>
      <meta name="description" content={`Article: ${title}`} />

      <StyledField ref={field} label="Article title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <button onClick={() => field.current?.select()}>Select the title</button>

      <p>
        Measuring with a ref callback and its cleanup:{' '}
        <span
          ref={(node) => {
            if (!node) return
            const obs = new ResizeObserver(([e]) => (node.dataset.width = String(Math.round(e.contentRect.width))))
            obs.observe(node)
            return () => obs.disconnect() // React 19: ref cleanup
          }}
          style={{ background: '#fde68a', padding: '2px 6px', borderRadius: 4 }}
        >
          {title}
        </span>
      </p>
    </div>
  )
}

// 🧪 Challenges
// 1. Open the inspector: find the <meta name="description"> tag in the <head>.
// 2. Create a <StyledButton> component that accepts a ref to a <button>.
