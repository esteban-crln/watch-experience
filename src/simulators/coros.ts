import type { SimulatorDefinition } from './types';

/** Module COROS PACE 4 : le code du simulateur est dans public/simulators/coros/. */
export const coros: SimulatorDefinition = {
  id: 'coros',
  slug: 'coros-pace-4',
  brand: 'COROS',
  model: 'PACE 4',
  fullName: 'COROS PACE 4',
  shortName: 'COROS PACE 4',
  tagline: 'Molette digitale, deux boutons et des écrans très graphiques en pleine course.',
  accent: '#ff5a36',
  entry: 'simulators/coros/index.html',
  preview: 'images/coros-pace-4.webp',
  highlights: [
    'Cadran, widgets, boîte à outils et centre de contrôle',
    'Alertes d’activité : plage de fréquence cardiaque',
    'Six pages de données réglables depuis l’app compagnon',
    'Forme de course, charge, récupération, VFC, sommeil',
  ],
  controls: [
    { label: 'Molette', key: '↑ ↓', role: 'Tourner pour défiler' },
    { label: 'Appui molette', key: 'Entrée', role: 'Valider, activités, pause ; maintenir : déverrouiller, terminer' },
    { label: 'Retour / Tour', key: 'Échap', role: 'Retour, tour ; maintenir : boîte à outils' },
    { label: 'Action', key: 'A', role: 'Centre de contrôle ; en course : changer de vue' },
  ],
};
