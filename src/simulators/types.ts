export type SimulatorId = 'garmin' | 'coros';

export interface SimulatorControl {
  /** Libellé du bouton ou du geste sur la montre. */
  label: string;
  /** Raccourci clavier quand la montre a le focus. */
  key?: string;
  /** Rôle du bouton. */
  role: string;
}

export interface SimulatorDefinition {
  id: SimulatorId;
  /** Segment d'URL de la page du simulateur (#/garmin-forerunner-265). */
  slug: string;
  brand: string;
  model: string;
  fullName: string;
  /** Nom court pour les petits écrans. */
  shortName: string;
  tagline: string;
  /** Couleur d'accent de la marque, utilisée seulement autour du simulateur. */
  accent: string;
  /** Chemin du simulateur d'origine, relatif à la racine du site (dossier public/). */
  entry: string;
  /** Capture du cadran pour les cartes produits. */
  preview: string;
  highlights: string[];
  controls: SimulatorControl[];
}
