import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quel est le rôle principal d’une bonne animation d’interface ?',
    choix: ['Impressionner', 'Expliquer : feedback, continuité, orientation', 'Faire patienter pendant les chargements'],
    bonne: 1,
    explication: 'Une animation qui n’explique rien ralentit l’utilisateur.',
  },
  {
    question: 'Quelles propriétés animer en priorité pour des animations fluides ?',
    choix: ['width et height', 'top et left', 'transform et opacity', 'margin et padding'],
    bonne: 2,
    explication: 'Elles n’obligent pas le navigateur à recalculer la mise en page (layout) à chaque image.',
  },
  {
    question: 'Quel easing pour un élément qui entre à l’écran ?',
    choix: ['ease-in (lent puis rapide)', 'ease-out (rapide puis lent)', 'linear'],
    bonne: 1,
    explication: 'Il arrive vite et se pose en douceur. ease-in convient mieux à ce qui sort.',
  },
  {
    question: 'Pourquoi l’animation exit de Motion ne se joue-t-elle pas sans <AnimatePresence> ?',
    choix: [
      'Parce que exit est une option payante',
      'Parce que React retire l’élément du DOM immédiatement ; AnimatePresence le garde le temps de l’animation',
      'Parce qu’il faut aussi la prop layout',
    ],
    bonne: 1,
    explication: 'AnimatePresence détecte les enfants retirés (grâce à leur key) et retarde leur suppression.',
  },
  {
    question: 'Que fait la prop layout sur un motion.li ?',
    choix: [
      'Elle fixe la taille de l’élément',
      'Elle anime automatiquement les changements de position et de taille (tri, ajout, suppression)',
      'Elle active la grille CSS',
    ],
    bonne: 1,
    explication: 'Motion mesure l’élément avant/après et anime la différence avec des transform.',
  },
  {
    question: 'Quand un <ViewTransition> de React s’anime-t-il ?',
    choix: [
      'À chaque rendu',
      'Quand la mise à jour a lieu dans une transition (startTransition, Action, navigation)',
      'Uniquement au survol',
    ],
    bonne: 1,
    explication: 'Un simple setState hors transition ne déclenche pas de View Transition.',
  },
  {
    question: 'Comment relier une vignette et une grande image pour qu’elles se transforment l’une en l’autre ?',
    choix: [
      'Leur donner la même key',
      'Les envelopper dans des <ViewTransition> ayant le même name',
      'Utiliser la même classe CSS',
    ],
    bonne: 1,
    explication: 'C’est un « élément partagé » : le navigateur anime position et taille de l’un vers l’autre.',
  },
  {
    question: 'Comment respecter prefers-reduced-motion ?',
    choix: [
      'Supprimer toutes les animations du site pour tout le monde',
      'Remplacer les déplacements par des fondus ou les supprimer, uniquement pour ceux qui l’ont demandé',
      'Ralentir les animations',
    ],
    bonne: 1,
    explication: 'Le sens doit rester (un panneau apparaît), seul le mouvement disparaît.',
  },
]

export default quiz
