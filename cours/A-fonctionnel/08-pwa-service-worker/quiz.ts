import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Quels sont les trois ingrédients d’une PWA ?',
    choix: [
      'React, Vite et Workbox',
      'HTTPS, un manifest et un service worker',
      'Un fichier APK, une icône et une base de données',
    ],
    bonne: 1,
    explication: 'Les frameworks sont facultatifs. Le navigateur a besoin d’une origine sécurisée, d’un manifest et d’un service worker.',
  },
  {
    question: 'Pourquoi un nouveau service worker reste-t-il en état « waiting » ?',
    choix: [
      'Il attend une connexion réseau',
      'Un ancien service worker contrôle encore des onglets : deux versions ne doivent pas tourner en même temps',
      'C’est un bug de Chrome',
    ],
    bonne: 1,
    explication: 'Il s’activera quand les onglets seront fermés, ou quand l’utilisateur acceptera la mise à jour (skipWaiting).',
  },
  {
    question: 'Quelle stratégie choisir pour des polices de caractères versionnées ?',
    choix: ['NetworkOnly', 'CacheFirst', 'NetworkFirst'],
    bonne: 1,
    explication: 'Elles ne changent jamais pour une URL donnée : inutile de solliciter le réseau.',
  },
  {
    question: 'Avec StaleWhileRevalidate, cache en v1 et serveur en v2, que voit l’utilisateur à la première requête ?',
    choix: ['v2', 'v1, et le cache passe en v2 pour la fois suivante', 'Une erreur'],
    bonne: 1,
    explication: 'Réponse immédiate depuis le cache, puis mise à jour en arrière-plan.',
  },
  {
    question: 'Quand faut-il passer de generateSW à injectManifest ?',
    choix: [
      'Jamais, generateSW suffit toujours',
      'Quand on a besoin de code personnalisé dans le service worker (Background Sync, push, synchronisation…)',
      'Quand l’application a plus de 10 pages',
    ],
    bonne: 1,
    explication: 'Avec injectManifest, tu écris ton sw.ts et le plugin y injecte la liste des fichiers à précacher.',
  },
  {
    question: 'À quoi sert une icône « maskable » ?',
    choix: [
      'À cacher l’icône sur iOS',
      'À fournir une icône avec une marge de sécurité, que le système peut découper en cercle ou en goutte',
      'À afficher une icône animée',
    ],
    bonne: 1,
    explication: 'Le contenu important doit rester dans la zone centrale (environ 80 %).',
  },
  {
    question: 'Pourquoi définir une expiration (maxEntries, maxAgeSeconds) sur un cache d’images ?',
    choix: ['Pour accélérer le site', 'Pour que le cache ne grossisse pas indéfiniment', 'C’est obligatoire pour l’installation'],
    bonne: 1,
    explication: 'Le stockage de l’appareil est limité ; le navigateur peut même tout effacer en cas de manque de place.',
  },
]

export default quiz
