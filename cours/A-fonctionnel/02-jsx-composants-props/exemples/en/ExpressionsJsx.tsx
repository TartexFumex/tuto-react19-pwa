const user = { firstName: 'Grace', lastName: 'Hopper', born: 1906 }

function fullName(u: typeof user) {
  return `${u.firstName} ${u.lastName}`
}

export default function ExpressionsJsx() {
  const age = new Date().getFullYear() - user.born
  const color = age > 100 ? 'crimson' : 'seagreen'

  // A fragment <>…</> groups several elements without adding a <div>.
  return (
    <>
      <h2>{fullName(user)}</h2>
      <p style={{ color, fontWeight: 'bold' }}>
        She would be {age} years old today.
      </p>
      <p className="note">
        Live calculation: 21 × 2 = {21 * 2}. Booleans, null and undefined render nothing: [{true}
        {null}
        {undefined}].
      </p>
      <label htmlFor="field">A label linked to a field:</label> <input id="field" />
    </>
  )
}

// 🧪 Challenges
// 1. Add a "job" property to the user object and display it.
// 2. Set the birth year to 1950: does the color change? Why?
// 3. Try writing `class="note"` instead of className: what does the editor say?
