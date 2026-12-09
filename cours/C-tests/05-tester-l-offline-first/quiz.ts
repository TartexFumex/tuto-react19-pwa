import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quel est l’étage le plus rentable à tester dans une appli offline-first ?',
    choix: [
      'Le service worker',
      'La fusion des données : une fonction pure où une erreur fait perdre des données',
      'Les animations de la bannière hors ligne',
    ],
    bonne: 1,
    explication: 'Les conflits sont la partie la plus risquée, et une fonction pure se teste en quelques millisecondes.',
  },
  {
    question: 'Comment Dexie peut-il fonctionner dans Vitest avec jsdom ?',
    choix: ["En ajoutant 'fake-indexeddb/auto' aux setupFiles", 'Il ne peut pas', 'En lançant Chrome en arrière-plan'],
    bonne: 0,
    explication: 'fake-indexeddb implémente IndexedDB en mémoire. Dexie l’utilise comme la vraie.',
  },
  {
    question: 'L’envoi de l’outbox échoue (réseau coupé). Que doit-il se passer ?',
    choix: ['Vider l’outbox pour ne pas bloquer', 'Garder l’outbox pour réessayer plus tard', 'Supprimer les articles locaux'],
    bonne: 1,
    explication: 'Vider avant d’être sûr de l’envoi est un bug classique : les modifications faites hors ligne sont perdues.',
  },
  {
    question: 'Pourquoi écrire l’article et l’entrée d’outbox dans la même transaction ?',
    choix: [
      'C’est plus rapide',
      'Pour que ce soit tout ou rien : jamais d’article sans outbox, ni d’outbox sans article',
      'Dexie l’impose',
    ],
    bonne: 1,
    explication: 'Une écriture à moitié faite serait une modification qui ne partirait jamais au serveur. Le test d’atomicité le vérifie.',
  },
  {
    question: 'Comment simuler une perte de réseau dans un test de composant ?',
    code: 'act(() => simulerReseau(false))',
    choix: [
      'Débrancher le câble pendant le test',
      'Redéfinir navigator.onLine puis envoyer l’événement offline, dans un act()',
      'Appeler navigator.setOffline(true)',
    ],
    bonne: 1,
    explication: 'Le composant lit navigator.onLine et écoute online/offline. On remplace les deux, puis on restaure la vraie propriété.',
  },
  {
    question: 'Où tester qu’un rechargement hors ligne affiche bien l’appli (service worker) ?',
    choix: ['Dans Vitest avec jsdom', 'Dans un test de bout en bout Playwright avec context.setOffline(true)', 'Ce n’est pas testable'],
    bonne: 1,
    explication: 'jsdom n’a pas de service worker. Playwright pilote un vrai navigateur, avec un vrai cache et un vrai mode hors ligne.',
  },
]

export default quiz
