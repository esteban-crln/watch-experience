/** Contenu éditorial du comparateur. Verdicts repris du deck comparatif (captures des deux simulateurs). */

export type Verdict = 'garmin' | 'coros' | 'tie' | 'both';

export interface StatComparison {
  stat: string;
  garmin: string;
  coros: string;
  verdict: Verdict;
  verdictLabel: string;
}

export const STAT_COMPARISONS: StatComparison[] = [
  { stat: 'Fréquence cardiaque', garmin: 'Chiffre et courbe des 4 dernières heures', coros: 'Chiffre, courbe, max, min et moyenne', verdict: 'tie', verdictLabel: 'Égalité' },
  { stat: 'Pendant la course', garmin: 'Champs blancs nommés, zone FC en couleur', coros: 'Une couleur et une icône par donnée', verdict: 'coros', verdictLabel: 'COROS' },
  { stat: 'VO2 max et niveau', garmin: 'Jauge colorée et niveau « Supérieur »', coros: 'Score et profil sur 4 barres', verdict: 'both', verdictLabel: 'Chacun son point fort' },
  { stat: 'Charge d’entraînement', garmin: '« Productif » et une phrase d’explication', coros: 'Jauge à aiguille « Optimisé »', verdict: 'tie', verdictLabel: 'Égalité' },
  { stat: 'Récupération', garmin: 'Jauge 76 et facteurs détaillés', coros: 'Arc 82 % et conseil', verdict: 'garmin', verdictLabel: 'Garmin, de peu' },
  { stat: 'VFC', garmin: 'Statut « Équilibré » et valeurs', coros: 'Repère sur la plage de référence', verdict: 'tie', verdictLabel: 'Égalité' },
  { stat: 'Sommeil', garmin: 'Score 82 dans un anneau', coros: 'Durée et barre colorée des phases', verdict: 'tie', verdictLabel: 'Égalité' },
  { stat: 'Effet de la séance', garmin: 'Deux anneaux notés', coros: 'Chiffres et libellés', verdict: 'garmin', verdictLabel: 'Garmin, de peu' },
];

export interface Scenario {
  title: string;
  goal: string;
  garmin: string;
  coros: string;
}

/** Parcours à refaire sur les deux montres pour comparer leur ergonomie. */
export const SCENARIOS: Scenario[] = [
  {
    title: 'Parcourir les widgets',
    goal: 'Voir ses statistiques du jour depuis le cadran.',
    garmin: 'UP ou DOWN depuis le cadran, START pour ouvrir un résumé.',
    coros: 'Tourner la molette depuis le cadran, appui molette pour le détail.',
  },
  {
    title: 'Régler une alerte cardiaque 145–155 bpm',
    goal: 'Être prévenu quand on sort de sa plage de FC.',
    garmin: 'START › Course › maintenir UP › Paramètres de l’activité › Alarmes › Fréquence cardiaque.',
    coros: 'Appui molette › Course › Alertes d’activité › Fréquence cardiaque.',
  },
  {
    title: 'Lancer, mettre en pause et terminer une course',
    goal: 'Suivre une séance de bout en bout jusqu’au résumé.',
    garmin: 'START › Course › START pour démarrer, START pour arrêter le chrono, puis Enregistrer.',
    coros: 'Appui molette › Course › Démarrer, appui molette pour la pause, puis Terminer en maintenant la molette 3 s.',
  },
  {
    title: 'Changer les pages de données',
    goal: 'Choisir les valeurs affichées pendant l’effort.',
    garmin: 'Sur la montre : Paramètres de l’activité › Écrans de données.',
    coros: 'Dans l’app compagnon (onglet App COROS, sous la montre) › Pages de données.',
  },
];
