import Markdown, { type Components } from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import 'highlight.js/styles/github-dark.css'
import type { Module } from '../contenu.ts'
import { useTextes } from '../i18n.ts'
import { useProgression } from '../progression.ts'
import { lien } from '../routeur.ts'

// Les leçons sont écrites pour être lisibles sur GitHub, avec des liens
// relatifs (exemples/Compteur.tsx, ../04-hooks/README.md…). On les
// transforme ici en liens internes du playground.
function convertirLien(href: string, module: Module) {
  if (/^https?:/.test(href) || href.startsWith('#')) return href
  const { pathname } = new URL(href, `http://depot.local/cours/${module.id}/README.md`)
  // Les versions anglaises pointent vers exemples/en/Nom.tsx et README.en.md / quiz.en.ts.
  const [racine, partie, dossier, fichier, ...reste] = pathname.slice(1).split('/')
  const nom = reste.at(-1)
  const id = `${partie}/${dossier}`
  if (racine === 'cours' && dossier && !dossier.includes('.')) {
    if (fichier === 'exemples' && nom?.endsWith('.tsx')) return lien.module(id, 'exemples', nom.replace(/\.tsx$/, ''))
    if (fichier === 'quiz.ts' || fichier === 'quiz.en.ts') return lien.module(id, 'quiz')
    if (fichier === 'README.md' || fichier === 'README.en.md' || !fichier) return lien.module(id)
  }
  // Autre fichier du dépôt (projet final, workflow…) : on renvoie vers GitHub.
  return `https://github.com/TartexFumex/tuto-react19-pwa/blob/main${pathname}`
}

export function Lecon({ module, lecon }: { module: Module; lecon: string }) {
  const t = useTextes()
  const lue = useProgression((s) => !!s.leconsLues[module.id])
  const marquerLecon = useProgression((s) => s.marquerLecon)

  const composants: Components = {
    a: ({ href = '', children }) => {
      const cible = convertirLien(href, module)
      const externe = cible.startsWith('http')
      return (
        <a href={cible} {...(externe && { target: '_blank', rel: 'noreferrer' })}>
          {children}
        </a>
      )
    },
  }

  // On retire le titre H1 : il est déjà affiché dans l'en-tête du module.
  const contenu = lecon.replace(/^#.*\n/, '')

  return (
    <div className="pg-lecon">
      <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={composants}>
        {contenu}
      </Markdown>
      <div className="pg-lecon-fin">
        {lue ? (
          <p>★ {t.lecon.lue}</p>
        ) : (
          <button className="pg-bouton pg-bouton-principal" onClick={() => marquerLecon(module.id)}>
            {t.lecon.marquer}
          </button>
        )}
        <a className="pg-bouton" href={lien.module(module.id, 'exemples')}>
          {t.lecon.versExemples} ▸
        </a>
      </div>
    </div>
  )
}
