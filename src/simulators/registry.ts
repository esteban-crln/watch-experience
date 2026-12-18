import { coros } from './coros';
import { garmin } from './garmin';
import type { SimulatorDefinition, SimulatorId } from './types';

/** Ajouter une montre = créer son module ici et déposer son simulateur dans public/simulators/<id>/. */
export const SIMULATORS: readonly SimulatorDefinition[] = [garmin, coros];

export const getSimulator = (id: SimulatorId): SimulatorDefinition =>
  SIMULATORS.find((s) => s.id === id) as SimulatorDefinition;

/** URL d'un fichier du dossier public/, compatible avec la base relative de GitHub Pages. */
export const assetUrl = (path: string): string => `${import.meta.env.BASE_URL}${path}`;

export type SimulatorMode = 'full' | 'compare';

export const simulatorUrl = (sim: SimulatorDefinition, mode: SimulatorMode = 'full'): string =>
  assetUrl(mode === 'compare' ? `${sim.entry}?embed=compare` : sim.entry);
