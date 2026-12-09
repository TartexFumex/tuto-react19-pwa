import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quelle taille minimale pour une cible tactile ?',
    choix: ['16 × 16 px', '24 × 24 px', '44 × 44 px', '100 × 100 px'],
    bonne: 2,
    explication: 'C’est la recommandation d’Apple et du WCAG (critère 2.5.5) ; Android recommande 48 dp.',
  },
  {
    question: 'Quelle est la différence entre une media query et une requête de conteneur ?',
    choix: [
      'Aucune',
      'La media query dépend de la taille de l’écran ; la requête de conteneur, de la place dont dispose le composant',
      'La requête de conteneur ne marche que sur mobile',
    ],
    bonne: 1,
    explication: 'Un composant devient réutilisable partout : colonne étroite, page large, modale…',
  },
  {
    question: 'Pourquoi intercepter beforeinstallprompt ?',
    choix: [
      'Pour bloquer l’installation',
      'Pour proposer l’installation avec notre propre bouton, au moment le plus pertinent',
      'Pour installer automatiquement l’application',
    ],
    bonne: 1,
    explication: 'Par exemple après une première action réussie, pas dès l’arrivée sur le site.',
  },
  {
    question: 'Comment un utilisateur d’iPhone installe-t-il une PWA ?',
    choix: [
      'Via beforeinstallprompt, comme sur Android',
      'Avec Partager → Sur l’écran d’accueil dans Safari',
      'Depuis l’App Store',
    ],
    bonne: 1,
    explication: 'Safari n’émet pas beforeinstallprompt : affiche une aide illustrée pour ces utilisateurs.',
  },
  {
    question: 'Dans une application offline-first, comment présenter l’état hors ligne ?',
    choix: [
      'Une grande bannière rouge et des boutons désactivés',
      'Une information discrète et rassurante, tout restant utilisable',
      'Ne rien afficher du tout, jamais',
    ],
    bonne: 1,
    explication: 'Hors ligne est un état normal. On signale aussi le retour du réseau et la synchronisation.',
  },
  {
    question: 'Une nouvelle version de la PWA est disponible. Que faire ?',
    choix: [
      'Recharger la page immédiatement',
      'Afficher une carte discrète « Mettre à jour / Plus tard »',
      'Bloquer l’application jusqu’à la mise à jour',
    ],
    bonne: 1,
    explication: 'Un rechargement forcé peut faire perdre une saisie en cours.',
  },
  {
    question: 'Que permet env(safe-area-inset-bottom) ?',
    choix: [
      'De sécuriser les données',
      'D’éviter que le contenu passe sous la barre d’accueil ou l’encoche des téléphones',
      'De désactiver le défilement',
    ],
    bonne: 1,
    explication: 'À combiner avec viewport-fit=cover dans la balise meta viewport.',
  },
]

export default quiz
