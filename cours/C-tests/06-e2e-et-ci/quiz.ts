import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Pourquoi les tests E2E du projet tournent-ils sur le build de production (vite preview) ?',
    choix: [
      'Parce que c’est plus rapide que le serveur de dev',
      'Parce que c’est lui qui a le vrai service worker et le vrai cache hors ligne',
      'Parce que Playwright ne sait pas lancer le serveur de dev',
    ],
    bonne: 1,
    explication: 'On teste ce que les utilisateurs recevront : le build final, avec son service worker de production.',
  },
  {
    question: 'Que remplacer par une assertion qui attend ?',
    code: "await page.waitForTimeout(2000)\nexpect(await page.getByRole('status').textContent()).toBe('À jour')",
    choix: [
      "await expect(page.getByRole('status')).toHaveText('À jour')",
      'await page.waitForTimeout(5000) pour être sûr',
      'Rien, c’est la bonne pratique',
    ],
    bonne: 0,
    explication: 'Les assertions web-first de Playwright réessaient jusqu’au délai : rapides quand l’appli l’est, fiables quand elle est lente.',
  },
  {
    question: 'Comment prouver que l’appli démarre sans réseau ?',
    choix: [
      'context.setOffline(true) puis page.reload(), et vérifier que l’interface s’affiche',
      'Couper le Wi-Fi de la CI',
      'Vérifier que navigator.onLine vaut false',
    ],
    bonne: 0,
    explication: 'Le rechargement hors ligne n’est possible que si le service worker sert l’appli depuis son cache.',
  },
  {
    question: 'Pourquoi déclarer un projet « mobile » (Pixel 7) en plus de l’ordinateur ?',
    choix: [
      'Pour tester plus vite',
      'Certains bugs n’existent que sur petit écran ou au tactile (débordement, élément hors de l’écran…)',
      'Parce que GitHub l’exige',
    ],
    bonne: 1,
    explication: 'Dans ce dépôt, un fieldset trop large ne cassait le parcours « annuler » que sur mobile.',
  },
  {
    question: 'Dans le workflow, que garantit « needs: verifier » sur le job de déploiement ?',
    choix: [
      'Que le déploiement tourne en parallèle des tests',
      'Que le déploiement n’a lieu que si les vérifications ont réussi',
      'Que les tests sont relancés après le déploiement',
    ],
    bonne: 1,
    explication: 'needs crée une dépendance : un job en échec bloque tous ceux qui en dépendent.',
  },
  {
    question: 'Un test E2E a échoué en CI. Quel est le meilleur outil pour comprendre pourquoi ?',
    choix: ['Relancer jusqu’à ce qu’il passe', 'La trace Playwright (show-trace) : DOM, réseau et console à chaque étape', 'Ajouter des console.log partout'],
    bonne: 1,
    explication: 'Avec trace: "retain-on-failure", chaque échec garde une trace rejouable étape par étape.',
  },
]

export default quiz
