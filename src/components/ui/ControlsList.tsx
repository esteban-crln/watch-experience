import type { SimulatorDefinition } from '../../simulators/types';
import { Kbd } from './Kbd';

/** Rappel des commandes physiques et de leurs raccourcis clavier. */
export function ControlsList({ sim, compact = false }: { sim: SimulatorDefinition; compact?: boolean }) {
  return (
    <ul className={`controls ${compact ? 'controls--compact' : ''}`}>
      {sim.controls.map((c) => (
        <li key={c.label}>
          {c.key && <Kbd>{c.key}</Kbd>}
          <span>
            <b>{c.label}</b> {!compact && <span className="muted">· {c.role}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
