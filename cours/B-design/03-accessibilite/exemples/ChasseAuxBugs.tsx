import { useState } from 'react'

// 🐞 Ce formulaire contient AU MOINS 7 problèmes d'accessibilité.
// Ton défi : les trouver et les corriger tous (solutions en bas du fichier).
export default function ChasseAuxBugs() {
  const [ouvert, setOuvert] = useState(false)
  const [envoye, setEnvoye] = useState(false)

  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 'bold' }}>Contact</div>

      <div onClick={() => setOuvert(!ouvert)} style={{ cursor: 'pointer', userSelect: 'none' }}>
        {ouvert ? '▼' : '▶'} Afficher le formulaire
      </div>

      {ouvert && (
        <div style={{ display: 'grid', gap: 8, maxWidth: 320, marginTop: 8 }}>
          <input placeholder="Votre e-mail" style={{ outline: 'none' }} />
          <textarea placeholder="Votre message" style={{ outline: 'none' }} />
          <p style={{ color: '#c4c4c4', fontSize: 12 }}>Tous les champs sont obligatoires.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <div
              onClick={() => setEnvoye(true)}
              style={{ background: '#6d4aff', color: 'white', padding: '6px 12px', borderRadius: 8, cursor: 'pointer' }}
            >
              Envoyer
            </div>
            <button onClick={() => setOuvert(false)}>✕</button>
          </div>
          {envoye && <div style={{ color: 'green' }}>Message envoyé !</div>}
        </div>
      )}
    </div>
  )
}

/* 🔍 Solutions (ne regarde pas trop vite !)
 1. Le titre est un <div> : utilise un vrai titre <h2>.
 2. Le bouton "Afficher le formulaire" est un <div> : impossible à atteindre au clavier.
    ➜ <button aria-expanded={ouvert}>, et la flèche en aria-hidden.
 3. Les champs n'ont pas de <label> (un placeholder n'est pas un libellé : il disparaît à la saisie).
 4. outline: 'none' supprime l'indicateur de focus : on ne sait plus où on est au clavier.
 5. Le texte d'aide #c4c4c4 sur fond blanc a un contraste d'environ 1,7:1 (il faut 4,5:1).
 6. "Envoyer" est un <div> : utilise <button type="submit"> dans un vrai <form>.
 7. Le bouton "✕" n'a pas de nom accessible : ajoute aria-label="Fermer".
 8. "Message envoyé !" n'est pas annoncé : ajoute role="status" (ou aria-live="polite").
 Bonus : les champs obligatoires devraient avoir l'attribut required.
*/
