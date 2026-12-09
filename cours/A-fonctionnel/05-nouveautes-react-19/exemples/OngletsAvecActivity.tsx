import { Activity, useState } from 'react'

function Brouillon() {
  const [texte, setTexte] = useState('')
  return (
    <textarea
      value={texte}
      onChange={(e) => setTexte(e.target.value)}
      placeholder="Écris quelque chose puis change d'onglet…"
      rows={4}
      style={{ width: '100%' }}
    />
  )
}

function Compteur() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>Cliqué {n} fois</button>
}

type Onglet = 'brouillon' | 'compteur'

export default function OngletsAvecActivity() {
  const [onglet, setOnglet] = useState<Onglet>('brouillon')
  const [avecActivity, setAvecActivity] = useState(true)

  const bouton = (o: Onglet, label: string) => (
    <button onClick={() => setOnglet(o)} style={{ fontWeight: onglet === o ? 'bold' : undefined }}>
      {label}
    </button>
  )

  return (
    <div>
      <label>
        <input type="checkbox" checked={avecActivity} onChange={(e) => setAvecActivity(e.target.checked)} /> Utiliser
        &lt;Activity&gt;
      </label>
      <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}>
        {bouton('brouillon', '📝 Brouillon')}
        {bouton('compteur', '🔢 Compteur')}
      </div>
      {avecActivity ? (
        <>
          <Activity mode={onglet === 'brouillon' ? 'visible' : 'hidden'}>
            <Brouillon />
          </Activity>
          <Activity mode={onglet === 'compteur' ? 'visible' : 'hidden'}>
            <Compteur />
          </Activity>
        </>
      ) : (
        <>
          {onglet === 'brouillon' && <Brouillon />}
          {onglet === 'compteur' && <Compteur />}
        </>
      )}
      <p style={{ fontSize: 13 }}>
        {avecActivity
          ? '✅ Avec <Activity>, le texte et le compteur survivent au changement d’onglet.'
          : '❌ Sans <Activity>, le composant caché est détruit : son state est perdu.'}
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Décoche la case, écris un brouillon, change d'onglet et reviens : que reste-t-il ?
// 2. Ajoute un troisième onglet.
