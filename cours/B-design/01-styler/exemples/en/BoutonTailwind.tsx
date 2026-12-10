import clsx from 'clsx'
import { useState, type ComponentProps } from 'react'

const VARIANTS = {
  primary: 'bg-violet-600 text-white hover:bg-violet-500 shadow-lg shadow-violet-600/30',
  secondary: 'bg-violet-100 text-violet-800 hover:bg-violet-200 dark:bg-violet-900/40 dark:text-violet-200',
  ghost: 'bg-transparent text-violet-600 ring-2 ring-inset ring-violet-600 hover:bg-violet-600/10',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/30',
} as const

const SIZES = {
  sm: 'px-3 py-1 text-sm',
  md: 'px-5 py-2',
  lg: 'px-7 py-3 text-lg',
} as const

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  loading?: boolean
}

function Button({ variant = 'primary', size = 'md', loading, className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center gap-2 rounded-full font-semibold transition duration-200',
        'hover:-translate-y-0.5 active:translate-y-0 active:scale-95',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-400',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  )
}

export default function ButtonTailwind() {
  const [loading, setLoading] = useState(false)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {(Object.keys(VARIANTS) as (keyof typeof VARIANTS)[]).map((v) => (
          <Button key={v} variant={v}>
            {v}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
        <Button
          variant="secondary"
          loading={loading}
          onClick={() => {
            setLoading(true)
            setTimeout(() => setLoading(false), 1500)
          }}
        >
          {loading ? 'Sending…' : 'Click to load'}
        </Button>
      </div>
    </div>
  )
}

// 🧪 Challenges
// 1. Add a green "success" variant (emerald).
// 2. Pass className="w-full" to a button: it takes the full width. That's the point of clsx's last argument.
// 3. Add an `icon?: React.ReactNode` prop displayed before the text.
