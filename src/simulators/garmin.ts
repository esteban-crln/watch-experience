import type { SimulatorDefinition } from './types';

/** Module Garmin Forerunner 265 : le code du simulateur est dans public/simulators/garmin/. */
export const garmin: SimulatorDefinition = {
  id: 'garmin',
  slug: 'garmin-forerunner-265',
  brand: 'Garmin',
  model: 'Forerunner 265',
  fullName: 'Garmin Forerunner 265',
  shortName: 'Garmin FR 265',
  tagline: 'Cinq boutons, écran tactile AMOLED et des verdicts clairs sur ton entraînement.',
  accent: '#2fa8ff',
  entry: 'simulators/garmin/index.html',
  preview: 'images/garmin-forerunner-265.webp',
  highlights: [
    'Cadran, résumés de widgets et menus de réglages',
    'Alertes de fréquence cardiaque, zones et profil',
    'Course et triathlon simulés, avec transitions, tours et résumé par segment',
    'Plus de 60 activités, objectifs, PacePro, intervalles et historique',
    'Statut d’entraînement, VO2 max, Body Battery, VFC, sommeil',
  ],
  controls: [
    { label: 'LIGHT', key: 'L', role: 'Écran, maintenir : menu des commandes' },
    { label: 'UP', key: '↑', role: 'Défiler, maintenir : menu' },
    { label: 'DOWN', key: '↓', role: 'Défiler, maintenir : musique' },
    { label: 'START·STOP', key: 'Entrée', role: 'Valider, démarrer, arrêter' },
    { label: 'BACK·LAP', key: 'Échap', role: 'Retour, circuit' },
  ],
};
