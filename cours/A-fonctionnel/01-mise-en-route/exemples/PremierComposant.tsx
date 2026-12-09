// Les composants se combinent comme des briques de Lego.
function Avatar() {
  return <span style={{ fontSize: 48 }}>🦊</span>
}

function Presentation() {
  return (
    <p>
      Je suis un composant <strong>enfant</strong>, utilisé par un parent.
    </p>
  )
}

export default function PremierComposant() {
  return (
    <section>
      <Avatar />
      <Presentation />
      <Presentation />
    </section>
  )
}

// 🧪 Défis
// 1. Ajoute un troisième <Presentation />.
// 2. Crée un composant <Signature /> qui affiche ton nom, et utilise-le.
// 3. Renomme Avatar en avatar (minuscule) : pourquoi React ne l'affiche-t-il plus ?
//    (Indice : en JSX, une balise en minuscule est un élément HTML.)
