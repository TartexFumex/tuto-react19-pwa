import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Why does this test fail?',
    code: 'expect({ name: "Bread" }).toBe({ name: "Bread" })',
    choix: [
      'It shouldn’t fail',
      'toBe compares references: these are two different objects. You need toEqual',
      'Objects can’t be tested',
    ],
    bonne: 1,
    explication: 'toBe uses Object.is. To compare the contents of objects or arrays, use toEqual.',
  },
  {
    question: 'How do you check that a reducer didn’t mutate the old state?',
    choix: [
      'expect(after).toEqual(before)',
      'expect(after).not.toBe(before), and check that the old state kept its values',
      'It can’t be tested',
    ],
    bonne: 1,
    explication: 'A new object (not.toBe) lets React detect the change. We also check that the old object is intact.',
  },
  {
    question: 'How do you test that a function throws an error?',
    choix: ["expect(validate('')).toThrow()", "expect(() => validate('')).toThrow()", "expect(validate).toThrow('')"],
    bonne: 1,
    explication: 'You must pass a function that expect will call itself. Otherwise the error is thrown before expect can catch it.',
  },
  {
    question: 'What is vi.fn() for?',
    choix: [
      'Creating a fake function that records its calls and can return whatever you want',
      'Declaring a test',
      'Measuring a function’s performance',
    ],
    bonne: 0,
    explication: 'You pass it instead of a real dependency, then check with toHaveBeenCalledWith(…).',
  },
  {
    question: 'Your code uses setTimeout(save, 500). How do you test it without waiting 500 ms?',
    choix: ['Increase the test’s maximum timeout', 'vi.useFakeTimers() then vi.advanceTimersByTime(500)', 'Remove the setTimeout'],
    bonne: 1,
    explication: 'Fake timers move time forward on demand: the test is instant and deterministic.',
  },
  {
    question: 'What’s the advantage of a table of cases (it.each)?',
    choix: [
      'Tests run faster',
      'Adding a case becomes one line, and each case shows up as a separate test in the report',
      'You no longer need assertions',
    ],
    bonne: 1,
    explication: 'Ideal for a rule applied to many inputs: the table reads like a specification.',
  },
]

export default quiz
