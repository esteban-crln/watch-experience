import type { CSSProperties } from 'react';
import { assetUrl } from '../../simulators/registry';
import type { SimulatorDefinition } from '../../simulators/types';
import { ButtonLink } from './Button';
import { IconCompare, IconPlay } from './Icons';

/** Carte produit d'une montre avec accès direct au simulateur et au comparateur. */
export function WatchCard({ sim }: { sim: SimulatorDefinition }) {
  return (
    <article className="watch-card reveal" style={{ '--accent': sim.accent } as CSSProperties} data-testid={`card-${sim.id}`}>
      <div className="watch-card__visual">
        <div className="watch-card__glow" />
        <img src={assetUrl(sim.preview)} alt={`Cadran du simulateur ${sim.fullName}`} loading="lazy" width={360} height={360} />
      </div>
      <div className="watch-card__body">
        <p className="watch-card__brand">{sim.brand}</p>
        <h3 className="watch-card__model">{sim.model}</h3>
        <p className="watch-card__tagline">{sim.tagline}</p>
        <ul className="checklist">
          {sim.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <div className="watch-card__actions">
          <ButtonLink to={`/${sim.slug}`} icon={<IconPlay />}>Lancer le simulateur</ButtonLink>
          <ButtonLink to="/comparateur" variant="secondary" icon={<IconCompare />}>Comparer</ButtonLink>
        </div>
      </div>
    </article>
  );
}
