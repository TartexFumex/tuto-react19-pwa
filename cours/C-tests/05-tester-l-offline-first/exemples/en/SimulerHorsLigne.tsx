import { useState, useSyncExternalStore } from 'react'
import { act, afterEach, describe, expect, it, LanceurDeTests, render, screen } from '../../../mini-vitest.tsx'

// The final project's hook (modules A-04 / B-06)
function subscribe(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}
function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}

// The component under test: a network status bar + a button that needs the network.
function NetworkBar({ pending }: { pending: number }) {
  const online = useOnline()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p role="status" className={online ? '' : 'font-semibold'}>
        {online ? '🟢 Online' : `📴 Offline · ${pending} change${pending > 1 ? 's' : ''} kept`}
      </p>
      <button disabled={!online}>Share the list</button>
    </div>
  )
}

// The test helper: replace navigator.onLine, then notify the page.
function simulateNetwork(online: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => online })
  window.dispatchEvent(new Event(online ? 'online' : 'offline'))
}
function restoreNetwork() {
  // the real property lives on Navigator.prototype: deleting our copy makes it reappear
  Reflect.deleteProperty(navigator, 'onLine')
  window.dispatchEvent(new Event(navigator.onLine ? 'online' : 'offline'))
}

function tests() {
  describe('<NetworkBar />', () => {
    afterEach(restoreNetwork)

    it('reassures when going offline', () => {
      render(<NetworkBar pending={2} />)
      act(() => simulateNetwork(false))
      expect(screen.getByRole('status')).toHaveTextContent('Offline · 2 changes kept')
    })

    it('disables what really needs the network, and only that', () => {
      render(<NetworkBar pending={0} />)
      act(() => simulateNetwork(false))
      expect(screen.getByRole('button', { name: 'Share the list' })).toBeDisabled()
      act(() => simulateNetwork(true))
      expect(screen.getByRole('button', { name: 'Share the list' })).toBeEnabled()
    })

    it('updates when the network comes back', () => {
      render(<NetworkBar pending={1} />)
      act(() => simulateNetwork(false))
      act(() => simulateNetwork(true))
      expect(screen.getByRole('status')).toHaveTextContent('Online')
    })
  })
}

export default function SimulerHorsLigne() {
  const [key, setKey] = useState(0)
  return (
    <div>
      <NetworkBar key={key} pending={3} />
      <p className="text-sm opacity-80">
        Try it for real too: DevTools › Network › "Offline". <button onClick={() => setKey((c) => c + 1)}>Refresh</button>
      </p>
      <LanceurDeTests titre="NetworkBar.test.tsx" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Remove act() around simulateNetwork(false): does the test still pass? Read the console.
// 2. Forget restoreNetwork in afterEach: what happens to the bar at the top of this example after the tests?
// 3. Test the singular: "1 change kept".
