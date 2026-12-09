import type { ReactNode } from 'react'

// Un composant "boîte" : il ne sait pas ce qu'il contient.
function Panneau({ titre, icone, children }: { titre: string; icone?: ReactNode; children: ReactNode }) {
  return (
    <section style={{ border: '2px solid #8b74ff', borderRadius: 12, padding: 16, margin: '8px 0' }}>
      <h3 style={{ display: 'flex', gap: 8, marginTop: 0 }}>
        {icone}
        {titre}
      </h3>
      {children}
    </section>
  )
}

// Une mise en page à deux "slots" nommés.
function DeuxColonnes({ gauche, droite }: { gauche: ReactNode; droite: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      <div>{gauche}</div>
      <div>{droite}</div>
    </div>
  )
}

export default function Composition() {
  return (
    <DeuxColonnes
      gauche={
        <Panneau titre="Recette" icone="🍝">
          <p>Des pâtes, de l'eau, du sel.</p>
        </Panneau>
      }
      droite={
        <Panneau titre="Astuce" icone={<span title="ampoule">💡</span>}>
          <ul>
            <li>Sale l'eau quand elle bout.</li>
            <li>Garde un peu d'eau de cuisson.</li>
          </ul>
        </Panneau>
      }
    />
  )
}

// 🧪 Défis
// 1. Ajoute un Panneau à l'intérieur d'un autre Panneau.
// 2. Ajoute une prop `pied?: ReactNode` au Panneau, affichée en bas si elle est fournie.
