import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Dans une application offline-first, où l’interface lit-elle les données ?',
    choix: ['Directement sur le serveur', 'Dans la base locale (IndexedDB)', 'Dans le cache HTTP du service worker'],
    bonne: 1,
    explication: 'La base locale est la source de vérité de l’interface ; le serveur est synchronisé en arrière-plan.',
  },
  {
    question: 'À quoi sert l’outbox ?',
    choix: [
      'À stocker les e-mails',
      'À garder la liste des modifications locales qui n’ont pas encore été envoyées au serveur',
      'À mettre en cache les réponses du serveur',
    ],
    bonne: 1,
    explication: 'Elle survit aux fermetures d’onglet et aux redémarrages, puisqu’elle est dans IndexedDB.',
  },
  {
    question: 'Pourquoi écrire l’article ET l’entrée d’outbox dans la même transaction ?',
    choix: [
      'Pour aller plus vite',
      'Pour ne jamais se retrouver avec l’un sans l’autre si quelque chose échoue au milieu',
      'Parce que Dexie l’impose',
    ],
    bonne: 1,
    explication: 'Une transaction est atomique : tout réussit, ou rien n’est écrit.',
  },
  {
    question: 'Comment synchroniser une suppression ?',
    choix: [
      'On supprime l’objet localement et le serveur le devine',
      'On marque l’objet comme supprimé (tombstone) et on synchronise cette modification',
      'On recharge toute la base depuis le serveur',
    ],
    bonne: 1,
    explication: 'Sans pierre tombale, les autres appareils ne peuvent pas savoir que l’objet a disparu.',
  },
  {
    question: 'Que fait la stratégie de conflit last-write-wins ?',
    choix: [
      'Le premier appareil synchronisé gagne toujours',
      'La modification la plus récente gagne',
      'Le serveur refuse les deux modifications',
    ],
    bonne: 1,
    explication: 'Simple et efficace pour beaucoup d’applications. Attention aux horloges d’appareils décalées.',
  },
  {
    question: 'Pourquoi ne pas compter uniquement sur la Background Sync API ?',
    choix: [
      'Elle est payante',
      'Elle n’existe que sur les navigateurs Chromium : il faut aussi synchroniser depuis la page (online, visibilité, intervalle)',
      'Elle ne fonctionne qu’en HTTP',
    ],
    bonne: 1,
    explication: 'C’est de l’amélioration progressive : un bonus là où c’est disponible.',
  },
  {
    question: 'À quoi sert le curseur envoyé avec chaque synchronisation ?',
    choix: [
      'À positionner la souris',
      'À ne récupérer que les changements survenus depuis la dernière synchro',
      'À chiffrer les données',
    ],
    bonne: 1,
    explication: 'C’est une synchronisation incrémentale (ou « delta sync »).',
  },
]

export default quiz
