import type { Partie } from './contenu.ts'

// Tous les textes de l'interface du playground, en français et en anglais.
// `en` a le type de `fr` : TypeScript signale toute traduction manquante.
const fr = {
  langue: { nom: 'Français', court: 'FR', choix: 'Langue' },
  nav: {
    aria: 'Modules du cours',
    ouvrir: 'Ouvrir le menu',
    fermer: 'Fermer le menu',
    niveau: (n: number) => `NIV. ${n}`,
    progression: 'Progression vers le niveau suivant',
    prochain: (nom: string, xp: number) => `Prochain : ${nom} (${xp} XP)`,
    compteur: (valides: number, total: number) => `${valides}/${total} niveaux`,
    etats: { valide: 'validé', commence: 'commencé', afaire: 'à faire' },
  },
  niveaux: ['Curieux du DOM', 'Apprenti JSX', 'Dompteur de state', 'Sorcier des hooks', 'Architecte offline', 'Légende React'],
  parties: {
    'A-fonctionnel': { court: 'Monde A', titre: 'Fonctionnel', sousTitre: 'React 19, TypeScript, écosystème et PWA offline-first' },
    'B-design': { court: 'Monde B', titre: 'Design', sousTitre: 'Styles, thèmes, accessibilité, animations et UX' },
    'C-tests': { court: 'Monde C', titre: 'Tests', sousTitre: 'Vitest, Testing Library, Playwright et intégration continue' },
  } satisfies Record<Partie, { court: string; titre: string; sousTitre: string }>,
  theme: { aria: 'Thème', clair: 'Clair', systeme: 'Système', sombre: 'Sombre' },
  accueil: {
    surtitre: 'Cours interactif · TypeScript · en français et en anglais',
    titreAvant: 'Apprends ',
    titreApres: ' en construisant une PWA qui marche même sans réseau',
    intro:
      'Chaque module est un niveau : une leçon courte, des exemples vivants à modifier dans ton éditeur, puis un boss (le quiz). Bats-le avec au moins 80 % de bonnes réponses pour valider le niveau.',
    commencer: 'Commencer',
    continuer: (n: string) => `Continuer · niveau ${n}`,
    start: 'Appuie sur Start',
    statut: (xp: number, valides: number, total: number) => `${xp} XP · ${valides}/${total} niveaux validés`,
    meta: (exemples: number, questions: number) =>
      `${exemples} exemple${exemples > 1 ? 's' : ''} · boss ${questions} Q`,
    meilleur: (score: number, total: number) => `meilleur ${score}/${total}`,
    etats: { valide: 'Clear', courant: 'Go !', afaire: 'Nouveau' },
    projetTitre: 'Niveau bonus · Projet final',
    projetTexte:
      'Une liste de courses installable qui fonctionne hors ligne et se synchronise toute seule. Elle se trouve dans le dossier projet-final/ : lance-la avec npm run projet.',
    projetBouton: 'Essayer la version en ligne',
    reinitialiser: 'Réinitialiser ma progression',
    confirmer: 'Effacer toute ta progression ?',
  },
  module: {
    surtitre: (partie: string, n: string) => `${partie} · niveau ${n}`,
    valide: 'Clear !',
    onglets: { lecon: 'Leçon', exemples: (n: number) => `Exemples (${n})`, duo: (n: number) => `Leçon + exemples (${n})`, quiz: (n: number) => `Boss (${n})` },
    pasTraduit: 'Ce module n’est pas encore traduit : il s’affiche dans sa langue d’origine.',
  },
  lecon: {
    lue: 'Leçon lue (+10 XP). Passe aux exemples puis au boss !',
    marquer: 'J’ai lu cette leçon (+10 XP)',
    versExemples: 'Voir les exemples',
  },
  exemples: {
    aucun: 'Ce module n’a pas d’exemple exécutable : tout se passe dans la leçon.',
    aria: 'Exemples du module',
    resultat: 'Résultat',
    code: 'Code',
    remonter: 'Remonter le composant (remet son state à zéro)',
    chargement: 'Chargement…',
    chargementCode: 'Chargement du code…',
    astuce:
      'Ouvre ce fichier dans ton éditeur et modifie-le : le résultat se met à jour instantanément. Les défis sont en bas du fichier.',
    erreur: 'Erreur :',
    reessayer: 'Réessayer',
  },
  quiz: {
    aucun: 'Pas de quiz pour ce module.',
    avancement: 'Avancement du quiz',
    question: (i: number, total: number) => `Boss · question ${i}/${total}`,
    reponses: 'Réponses possibles',
    bravo: ['Coup critique !', 'Exact !', 'Parfait !', 'En plein dans le mille !', 'Bonne réponse !'],
    oups: ['Aïe ! Raté.', 'Pas tout à fait…', 'Presque !'],
    suivante: 'Question suivante',
    score: 'Voir mon score',
    sansFaute: 'Sans faute !',
    valide: 'Niveau terminé !',
    effort: 'Game over… on retente ?',
    gain: (xp: number) => `Tu gagnes ${xp} XP.`,
    seuil: (n: number) => `Il faut ${n} bonnes réponses pour valider. Relis la leçon et retente ta chance !`,
    meilleur: (score: number, total: number) => ` Meilleur score : ${score}/${total}.`,
    recommencer: 'Rejouer',
    relire: 'Relire la leçon',
  },
}

export type Textes = typeof fr

const en: Textes = {
  langue: { nom: 'English', court: 'EN', choix: 'Language' },
  nav: {
    aria: 'Course modules',
    ouvrir: 'Open menu',
    fermer: 'Close menu',
    niveau: (n) => `LVL ${n}`,
    progression: 'Progress to the next level',
    prochain: (nom, xp) => `Next: ${nom} (${xp} XP)`,
    compteur: (valides, total) => `${valides}/${total} levels`,
    etats: { valide: 'cleared', commence: 'started', afaire: 'to do' },
  },
  niveaux: ['DOM Curious', 'JSX Apprentice', 'State Tamer', 'Hooks Wizard', 'Offline Architect', 'React Legend'],
  parties: {
    'A-fonctionnel': { court: 'World A', titre: 'Fundamentals', sousTitre: 'React 19, TypeScript, the ecosystem and offline-first PWAs' },
    'B-design': { court: 'World B', titre: 'Design', sousTitre: 'Styling, themes, accessibility, animations and UX' },
    'C-tests': { court: 'World C', titre: 'Testing', sousTitre: 'Vitest, Testing Library, Playwright and continuous integration' },
  },
  theme: { aria: 'Theme', clair: 'Light', systeme: 'System', sombre: 'Dark' },
  accueil: {
    surtitre: 'Interactive course · TypeScript · French & English',
    titreAvant: 'Learn ',
    titreApres: ' by building a PWA that works even offline',
    intro:
      'Each module is a level: a short lesson, live examples you can edit in your code editor, then a boss (the quiz). Beat it with at least 80% correct answers to clear the level.',
    commencer: 'Start',
    continuer: (n) => `Continue · level ${n}`,
    start: 'Press Start',
    statut: (xp, valides, total) => `${xp} XP · ${valides}/${total} levels cleared`,
    meta: (exemples, questions) => `${exemples} example${exemples > 1 ? 's' : ''} · boss ${questions} Q`,
    meilleur: (score, total) => `best ${score}/${total}`,
    etats: { valide: 'Clear', courant: 'Go!', afaire: 'New' },
    projetTitre: 'Bonus level · Final project',
    projetTexte:
      'An installable shopping list that works offline and syncs by itself. It lives in the projet-final/ folder: run it with npm run projet.',
    projetBouton: 'Try the online version',
    reinitialiser: 'Reset my progress',
    confirmer: 'Erase all your progress?',
  },
  module: {
    surtitre: (partie, n) => `${partie} · level ${n}`,
    valide: 'Clear!',
    onglets: { lecon: 'Lesson', exemples: (n) => `Examples (${n})`, duo: (n) => `Lesson + examples (${n})`, quiz: (n) => `Boss (${n})` },
    pasTraduit: 'This module has not been translated yet: it is shown in French.',
  },
  lecon: {
    lue: 'Lesson read (+10 XP). On to the examples, then the boss!',
    marquer: 'I read this lesson (+10 XP)',
    versExemples: 'See the examples',
  },
  exemples: {
    aucun: 'This module has no runnable example: everything happens in the lesson.',
    aria: 'Module examples',
    resultat: 'Result',
    code: 'Code',
    remonter: 'Remount the component (resets its state)',
    chargement: 'Loading…',
    chargementCode: 'Loading code…',
    astuce:
      'Open this file in your editor and change it: the result updates instantly. The challenges are at the bottom of the file.',
    erreur: 'Error:',
    reessayer: 'Retry',
  },
  quiz: {
    aucun: 'No quiz for this module.',
    avancement: 'Quiz progress',
    question: (i, total) => `Boss · question ${i}/${total}`,
    reponses: 'Possible answers',
    bravo: ['Critical hit!', 'Correct!', 'Perfect!', 'Bullseye!', 'Right answer!'],
    oups: ['Ouch! Missed.', 'Not quite…', 'Almost!'],
    suivante: 'Next question',
    score: 'See my score',
    sansFaute: 'Flawless!',
    valide: 'Level cleared!',
    effort: 'Game over… try again?',
    gain: (xp) => `You earn ${xp} XP.`,
    seuil: (n) => `You need ${n} correct answers to clear it. Reread the lesson and try again!`,
    meilleur: (score, total) => ` Best score: ${score}/${total}.`,
    recommencer: 'Play again',
    relire: 'Reread the lesson',
  },
}

export const TEXTES: Record<'fr' | 'en', Textes> = { fr, en }
