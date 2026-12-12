import { useState } from 'react'
import { beforeEach, describe, expect, it, LanceurDeTests } from '../../../mini-vitest.tsx'

// A small "stateful" object: this is where test isolation matters.
class Cart {
  items: { name: string; price: number }[] = []
  add(name: string, price: number) {
    this.items.push({ name, price })
  }
  get total() {
    return this.items.reduce((t, a) => t + a.price, 0)
  }
}

export default function AnatomieDUnTest() {
  const [withBeforeEach, setWithBeforeEach] = useState(true)

  function tests() {
    describe('Cart', () => {
      // A cart shared by every test in the block…
      let cart = new Cart()

      // …but recreated before EACH test: every test starts from a clean slate.
      if (withBeforeEach) {
        beforeEach(() => {
          cart = new Cart()
        })
      }

      it('is empty when created', () => {
        expect(cart.items).toHaveLength(0)
        expect(cart.total).toBe(0)
      })

      it('adds up the item prices', () => {
        // Arrange
        cart.add('Apples', 300)
        cart.add('Bread', 150)
        // Act
        const total = cart.total
        // Assert
        expect(total).toBe(450)
      })

      it('keeps items in the order they were added', () => {
        cart.add('Milk', 120)
        cart.add('Coffee', 450)
        expect(cart.items.map((a) => a.name)).toEqual(['Milk', 'Coffee'])
      })
    })
  }

  return (
    <div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={withBeforeEach} onChange={(e) => setWithBeforeEach(e.target.checked)} />
        Recreate the cart before each test (<code>beforeEach</code>)
      </label>
      <p className="text-sm opacity-80">
        Untick and run again: the tests start depending on each other. Yet each one, on its own, is correct!
      </p>
      <LanceurDeTests titre="cart.test.ts" tests={tests} langue="en" />
    </div>
  )
}

// 🧪 Challenges
// 1. Without beforeEach, why does "is empty when created" stay green? Reverse the order of the tests to make it fail.
// 2. Add a remove(name) method and its test, following Arrange / Act / Assert.
// 3. Write a test checking that total doesn't change when you read the property twice.
