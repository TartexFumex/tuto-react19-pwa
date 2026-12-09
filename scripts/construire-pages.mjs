// Construit le site GitHub Pages dans _site/ :
//   /            → le playground du cours
//   /courses/    → le projet final, en mode « local seulement » (Pages ne sert que des fichiers statiques)
// Usage : npm run pages            (BASE par défaut : /tuto-react19-pwa/)
//         BASE=/autre/ npm run pages
import { execSync } from 'node:child_process'
import { cpSync, rmSync } from 'node:fs'

const base = process.env.BASE ?? '/tuto-react19-pwa/'
const lancer = (commande, env) => execSync(commande, { stdio: 'inherit', env: { ...process.env, ...env } })

lancer('npm run build -w playground', { BASE: base, VITE_URL_PROJET: `${base}courses/` })
lancer('npm run build -w projet-final', { BASE: `${base}courses/`, VITE_SANS_SERVEUR: '1' })

rmSync('_site', { recursive: true, force: true })
cpSync('playground/dist', '_site', { recursive: true })
cpSync('projet-final/dist', '_site/courses', { recursive: true })
// Pages n'a pas de réécriture d'URL : un lien direct vers /courses/reglages
// tombe sur 404.html, qui recharge l'appli (le routeur prend le relais).
cpSync('_site/courses/index.html', '_site/404.html')
console.log(`\n✅ Site prêt dans _site/ (base ${base})`)
