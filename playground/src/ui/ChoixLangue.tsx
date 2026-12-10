import { LANGUES, useLangue, useTextes } from '../i18n.ts'
import { TEXTES } from '../textes.ts'

export function ChoixLangue() {
  const t = useTextes()
  const { langue, choisir } = useLangue()
  return (
    <div className="pg-selecteur" role="radiogroup" aria-label={t.langue.choix}>
      {LANGUES.map((l) => (
        <button key={l} role="radio" aria-checked={langue === l} lang={l} title={TEXTES[l].langue.nom} onClick={() => choisir(l)}>
          <span aria-hidden>{TEXTES[l].langue.court}</span>
          <span className="sr-only">{TEXTES[l].langue.nom}</span>
        </button>
      ))}
    </div>
  )
}
