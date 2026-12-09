import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Un parent se re-rend. Ses enfants, dont les props n’ont pas changé, se re-rendent-ils (sans compilateur ni memo) ?',
    choix: ['Non, jamais', 'Oui, par défaut tous les enfants se re-rendent', 'Seulement le premier enfant'],
    bonne: 1,
    explication: 'C’est le comportement par défaut. En général c’est rapide ; le problème survient avec des enfants coûteux.',
  },
  {
    question: 'Que fait le React Compiler ?',
    choix: [
      'Il compile React en WebAssembly',
      'Il ajoute automatiquement la mémoïsation (équivalent de memo/useMemo/useCallback) au build',
      'Il remplace le DOM virtuel',
    ],
    bonne: 1,
    explication: 'C’est un plugin Babel (ou SWC/oxc) qui réécrit tes composants pour éviter les calculs et rendus inutiles.',
  },
  {
    question: 'À quoi sert la directive "use memo" en mode annotation ?',
    choix: [
      'À désactiver le compilateur pour ce composant',
      'À demander au compilateur d’optimiser ce composant',
      'À mettre le composant en cache dans le navigateur',
    ],
    bonne: 1,
    explication: '"use no memo" fait l’inverse : exclure un composant.',
  },
  {
    question: 'Que fait le compilateur s’il rencontre un composant qui mute ses props ?',
    choix: ['Il casse l’application', 'Il ignore (ne compile pas) ce composant', 'Il corrige le code automatiquement'],
    bonne: 1,
    explication: 'Il ne prend pas de risque : le composant fonctionne mais n’est pas optimisé. Le lint t’aide à le repérer.',
  },
  {
    question: 'Tu migres un vieux projet vers le compilateur. Que faire des useMemo existants ?',
    choix: [
      'Les supprimer tous immédiatement',
      'Les laisser : le compilateur les respecte, et les retirer peut changer le comportement d’effets',
      'Les remplacer par des useRef',
    ],
    bonne: 1,
    explication: 'Dans le nouveau code, on peut s’en passer ; dans l’existant, on les retire prudemment, tests à l’appui.',
  },
]

export default quiz
