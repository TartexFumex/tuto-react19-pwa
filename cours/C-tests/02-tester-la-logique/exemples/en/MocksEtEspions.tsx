import { afterEach, beforeEach, describe, expect, it, LanceurDeTests, vi, type Mock } from '../../../mini-vitest.tsx'

interface Item {
  name: string
  bought: boolean
  addedAt: number // timestamp
}

interface Dependencies {
  notify: (message: string) => void
  now?: number
}

const DAY = 24 * 60 * 60 * 1000

// The function under test receives its dependencies as parameters:
// in production we pass the real notification, in tests a vi.fn().
function sendReminder(items: Item[], { notify, now = Date.now() }: Dependencies) {
  const remaining = items.filter((a) => !a.bought)
  if (remaining.length === 0) return
  const old = remaining.filter((a) => now - a.addedAt > 7 * DAY)
  if (old.length > 0) console.warn(`${old.length} item(s) have been waiting for over a week`)
  notify(`${remaining.length} item${remaining.length > 1 ? 's' : ''} left to buy`)
}

const NOW = new Date('2026-12-24T10:00:00').getTime()

function tests() {
  describe('sendReminder', () => {
    let notify: Mock<(message: string) => void>
    let warning: Mock

    beforeEach(() => {
      notify = vi.fn()
      warning = vi.spyOn(console, 'warn').mockImplementation(() => {}) // we spy… and silence it
    })
    afterEach(() => warning.mockRestore())

    it('notifies the number of remaining items', () => {
      sendReminder(
        [
          { name: 'Apples', bought: false, addedAt: NOW },
          { name: 'Bread', bought: true, addedAt: NOW },
          { name: 'Milk', bought: false, addedAt: NOW },
        ],
        { notify, now: NOW },
      )
      expect(notify).toHaveBeenCalledTimes(1)
      expect(notify).toHaveBeenCalledWith('2 items left to buy')
    })

    it('doesn’t bother anyone when everything is bought', () => {
      sendReminder([{ name: 'Bread', bought: true, addedAt: NOW }], { notify, now: NOW })
      expect(notify).not.toHaveBeenCalled()
    })

    it('warns about items forgotten for over a week (injected clock)', () => {
      const tenDaysAgo = NOW - 10 * DAY
      sendReminder([{ name: 'Yeast', bought: false, addedAt: tenDaysAgo }], { notify, now: NOW })
      expect(warning).toHaveBeenCalledWith('1 item(s) have been waiting for over a week')
      expect(notify).toHaveBeenCalledWith('1 item left to buy')
    })
  })

  describe('vi.fn() can also answer', () => {
    it('mockReturnValue and mockResolvedValue', async () => {
      const priceOfTheDay = vi.fn().mockReturnValue(199)
      expect(priceOfTheDay('apples')).toBe(199)
      expect(priceOfTheDay).toHaveBeenCalledWith('apples')

      const load = vi.fn().mockResolvedValue({ items: 3 })
      await expect(load()).resolves.toEqual({ items: 3 })
    })

    it('mockRejectedValue to simulate a failure', async () => {
      const load = vi.fn().mockRejectedValue(new Error('network unavailable'))
      await expect(load()).rejects.toThrow('network')
    })
  })
}

export default function MocksEtEspions() {
  return (
    <div>
      <p>
        <code>sendReminder</code> calls a notification and <code>console.warn</code>. The tests replace the first with a{' '}
        <code>vi.fn()</code> and spy on the second with <code>vi.spyOn</code>. The time is <strong>injected</strong>: the tests work on
        any day.
      </p>
      <LanceurDeTests titre="reminder.test.ts" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Remove the .mockImplementation(() => {}) from the spyOn: what do you see in the browser console?
// 2. Add a "quiet between 10 pm and 8 am" parameter and test it with two values of now.
// 3. Inspect notify.mock.calls in a test: it's an array of the arguments of each call.
