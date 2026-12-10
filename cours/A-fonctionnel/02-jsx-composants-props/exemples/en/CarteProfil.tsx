// We describe the props with a TypeScript interface.
interface ProfileCardProps {
  name: string
  job: string
  emoji: string
  /** Optional thanks to the "?" */
  available?: boolean
  /** A union of strings: only these values are accepted. */
  size?: 'small' | 'large'
}

function ProfileCard({ name, job, emoji, available = false, size = 'small' }: ProfileCardProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: size === 'large' ? 24 : 12,
        margin: 6,
        border: '1px solid #ccc',
        borderRadius: 12,
        minWidth: 140,
      }}
    >
      <span style={{ fontSize: size === 'large' ? 56 : 32 }}>{emoji}</span>
      <strong>{name}</strong>
      <small>{job}</small>
      <small>{available ? '🟢 Available' : '⚪ Busy'}</small>
    </div>
  )
}

export default function Demo() {
  return (
    <div>
      <ProfileCard name="Ada" job="Mathematician" emoji="🧮" available />
      <ProfileCard name="Linus" job="Developer" emoji="🐧" />
      <ProfileCard name="Margaret" job="Apollo engineer" emoji="🚀" size="large" available />
    </div>
  )
}

// 🧪 Challenges
// 1. Remove the "emoji" prop from a card: read the TypeScript error.
// 2. Add an optional prop `skills?: string[]` and display them as a list.
// 3. Pass size="medium": why is it rejected? Add this value to the union and handle it.
