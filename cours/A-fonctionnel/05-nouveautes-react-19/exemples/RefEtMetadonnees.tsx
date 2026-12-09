import { useRef, useState, type ComponentProps } from 'react'

// React 19 : `ref` est une prop comme les autres. Plus besoin de forwardRef !
function ChampStylise({ ref, label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label style={{ display: 'block', margin: '6px 0' }}>
      {label}
      <input ref={ref} {...props} style={{ display: 'block', padding: 6, borderRadius: 8, border: '2px solid #8b74ff' }} />
    </label>
  )
}

export default function RefEtMetadonnees() {
  const champ = useRef<HTMLInputElement>(null)
  const [titre, setTitre] = useState('Mon super article')

  return (
    <div>
      {/* Rendus ici, déplacés automatiquement dans <head> par React 19. Regarde l'onglet ! */}
      <title>{`📝 ${titre}`}</title>
      <meta name="description" content={`Article : ${titre}`} />

      <ChampStylise ref={champ} label="Titre de l'article" value={titre} onChange={(e) => setTitre(e.target.value)} />
      <button onClick={() => champ.current?.select()}>Sélectionner le titre</button>

      <p>
        Mesure avec une ref-callback et son nettoyage :{' '}
        <span
          ref={(noeud) => {
            if (!noeud) return
            const obs = new ResizeObserver(([e]) => (noeud.dataset.largeur = String(Math.round(e.contentRect.width))))
            obs.observe(noeud)
            return () => obs.disconnect() // React 19 : nettoyage de ref
          }}
          style={{ background: '#fde68a', padding: '2px 6px', borderRadius: 4 }}
        >
          {titre}
        </span>
      </p>
    </div>
  )
}

// 🧪 Défis
// 1. Ouvre l'inspecteur : trouve la balise <meta name="description"> dans le <head>.
// 2. Crée un composant <BoutonStylise> qui accepte une ref vers un <button>.
