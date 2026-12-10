import { useState } from 'react'
import { describe, expect, it, LanceurDeTests, render, screen, userEvent } from '../../../mini-vitest.tsx'

// The component under test
function Counter({ max = 5 }: { max?: number }) {
  const [value, setValue] = useState(0)
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => setValue((v) => v - 1)} disabled={value === 0} aria-label="Remove one">
        −
      </button>
      <output role="status" aria-label="Quantity" className="min-w-8 text-center text-xl font-bold">
        {value}
      </output>
      <button onClick={() => setValue((v) => v + 1)} disabled={value === max} aria-label="Add one">
        +
      </button>
      {value === max && <p role="alert">Maximum reached 🛑</p>}
    </div>
  )
}

function tests() {
  describe('<Counter />', () => {
    it('starts at zero, with "−" disabled', () => {
      render(<Counter />)
      expect(screen.getByRole('status', { name: 'Quantity' })).toHaveTextContent('0')
      expect(screen.getByRole('button', { name: 'Remove one' })).toBeDisabled()
    })

    it('goes up and down on click', async () => {
      const user = userEvent.setup()
      render(<Counter />)

      await user.click(screen.getByRole('button', { name: 'Add one' }))
      await user.click(screen.getByRole('button', { name: 'Add one' }))
      await user.click(screen.getByRole('button', { name: 'Remove one' }))

      expect(screen.getByRole('status')).toHaveTextContent('1')
    })

    it('warns when the maximum is reached', async () => {
      const user = userEvent.setup()
      render(<Counter max={2} />)
      // queryBy… to check an absence
      expect(screen.queryByRole('alert')).toBeNull()

      await user.click(screen.getByRole('button', { name: 'Add one' }))
      await user.click(screen.getByRole('button', { name: 'Add one' }))

      expect(screen.getByRole('alert')).toHaveTextContent('Maximum reached')
      expect(screen.getByRole('button', { name: 'Add one' })).toBeDisabled()
    })

    it('can also be driven by keyboard', async () => {
      const user = userEvent.setup()
      render(<Counter />)
      const plus = screen.getByRole('button', { name: 'Add one' })
      plus.focus() // in a real project: await user.tab() (here the playground has other focusable elements)
      expect(plus).toHaveFocus()
      await user.keyboard('{Enter}')
      await user.keyboard(' ') // the space bar also activates a button
      expect(screen.getByRole('status')).toHaveTextContent('2')
    })
  })
}

export default function PremierTestDeComposant() {
  return (
    <div>
      <p className="text-sm opacity-80">The component, as the user sees it:</p>
      <Counter />
      <LanceurDeTests titre="Counter.test.tsx" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Remove aria-label="Add one" from the "+" button: which tests fail? What would a screen reader understand?
// 2. Add a "Reset" button and its test.
// 3. Test that "−" becomes disabled again when you get back to zero with the keyboard.
