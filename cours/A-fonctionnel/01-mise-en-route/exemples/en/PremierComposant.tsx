// Components fit together like Lego bricks.
function Avatar() {
  return <span style={{ fontSize: 48 }}>🦊</span>
}

function Introduction() {
  return (
    <p>
      I am a <strong>child</strong> component, used by a parent.
    </p>
  )
}

export default function PremierComposant() {
  return (
    <section>
      <Avatar />
      <Introduction />
      <Introduction />
    </section>
  )
}

// 🧪 Challenges
// 1. Add a third <Introduction />.
// 2. Create a <Signature /> component that displays your name, and use it.
// 3. Rename Avatar to avatar (lowercase): why does React no longer display it?
//    (Hint: in JSX, a lowercase tag is an HTML element.)
