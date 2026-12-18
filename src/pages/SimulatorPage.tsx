import { useEffect } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { ButtonAnchor, ButtonLink } from '../components/ui/Button';
import { ControlsList } from '../components/ui/ControlsList';
import { IconCompare, IconExternal } from '../components/ui/Icons';
import { getSimulator, simulatorUrl } from '../simulators/registry';
import { SimulatorFrame } from '../simulators/SimulatorFrame';
import type { SimulatorId } from '../simulators/types';

/** Page d'un simulateur : l'application d'origine, complète, dans son module isolé. */
export function SimulatorPage({ id }: { id: SimulatorId }) {
  const sim = getSimulator(id);
  useEffect(() => {
    document.title = `${sim.fullName} · WATCH EXPERIENCE`;
  }, [sim]);

  return (
    <div className="sim-page" data-testid={`page-${sim.id}`}>
      <div className="container">
        <PageHeader
          eyebrow={`Simulateur ${sim.brand}`}
          title={sim.fullName}
          actions={
            <>
              <ButtonLink to="/comparateur" variant="secondary" size="sm" icon={<IconCompare />}>Comparer</ButtonLink>
              <ButtonAnchor href={simulatorUrl(sim)} variant="ghost" size="sm" icon={<IconExternal />}>Plein écran</ButtonAnchor>
            </>
          }
        >
          <ControlsList sim={sim} compact />
        </PageHeader>
      </div>
      <SimulatorFrame key={sim.id} sim={sim} autoFocus className="sim-frame--page" />
    </div>
  );
}
