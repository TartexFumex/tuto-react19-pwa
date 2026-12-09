import type { Quiz } from '../../types.ts'

const quiz: Quiz = [
  {
    question: 'Pourquoi ce compteur reste-t-il bloqué à 0 ?',
    code: 'function Compteur() {\n  let n = 0\n  return <button onClick={() => n++}>{n}</button>\n}',
    choix: [
      'Il faut écrire n += 1',
      'Une variable locale ne déclenche pas de nouveau rendu et repart de 0 à chaque rendu',
      'onClick ne fonctionne pas sur un bouton',
    ],
    bonne: 1,
    explication: 'Il faut un state (useState) : il persiste entre les rendus et son setter demande un nouveau rendu.',
  },
  {
    question: 'compte vaut 0. Que vaut-il après le clic ?',
    code: 'onClick={() => {\n  setCompte(compte + 1)\n  setCompte(compte + 1)\n}}',
    choix: ['0', '1', '2'],
    bonne: 1,
    explication: 'Dans ce rendu, `compte` vaut 0 : les deux appels demandent 0 + 1. Avec `setCompte(c => c + 1)` on obtiendrait 2.',
  },
  {
    question: 'Quelle écriture est correcte pour appeler supprimer(id) au clic ?',
    choix: ['onClick={supprimer(id)}', 'onClick={() => supprimer(id)}', 'onClick="supprimer(id)"'],
    bonne: 1,
    explication: 'La première version appelle supprimer pendant le rendu ! Il faut passer une fonction.',
  },
  {
    question: 'Quelle mise à jour de state est correcte pour ajouter un élément ?',
    choix: ['liste.push(x); setListe(liste)', 'setListe([...liste, x])', 'setListe(liste.push(x))'],
    bonne: 1,
    explication: 'On crée un nouveau tableau. push modifie le tableau existant (même référence) et renvoie la nouvelle longueur.',
  },
  {
    question: 'Qu’est-ce qu’un champ « contrôlé » ?',
    choix: [
      'Un champ validé par le navigateur',
      'Un champ dont la valeur vient du state et qui le met à jour via onChange',
      'Un champ en lecture seule',
    ],
    bonne: 1,
    explication: 'Le state est la source de vérité : value={state} et onChange={e => setState(e.target.value)}.',
  },
  {
    question: 'Deux composants frères ont besoin de la même donnée modifiable. Où placer le state ?',
    choix: ['Dans chacun des deux', 'Dans une variable globale', 'Dans leur parent commun, transmis en props'],
    bonne: 2,
    explication: 'On « remonte le state » pour garder une seule source de vérité.',
  },
  {
    question: 'Comment typer un state qui contiendra un utilisateur ou null ?',
    choix: ['useState(null)', 'useState<Utilisateur | null>(null)', 'useState<null>(Utilisateur)'],
    bonne: 1,
    explication: 'Sans paramètre de type, TypeScript déduirait le type `null` et refuserait ensuite un utilisateur.',
  },
]

export default quiz
