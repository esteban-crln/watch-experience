import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { ControlsList } from '../components/ui/ControlsList';
import { IconExternal, IconKeyboard } from '../components/ui/Icons';
import { Section } from '../components/ui/Section';
import { SCENARIOS, STAT_COMPARISONS } from '../data/comparison';
import { SIMULATORS } from '../simulators/registry';
import { SimulatorFrame } from '../simulators/SimulatorFrame';
import type { SimulatorDefinition, SimulatorId } from '../simulators/types';

function ComparePane({ sim, visible, focused, onFocusChange }: { sim: SimulatorDefinition; visible: boolean; focused: boolean; onFocusChange: (id: SimulatorId, f: boolean) => void }) {
  const handleFocus = useCallback((f: boolean) => onFocusChange(sim.id, f), [onFocusChange, sim.id]);
  return (
    <section
      className={`compare-pane ${visible ? '' : 'is-hidden'} ${focused ? 'is-focused' : ''}`}
      style={{ '--accent': sim.accent } as CSSProperties}
      aria-label={sim.fullName}
      data-testid={`pane-${sim.id}`}
    >
      <header className="compare-pane__head">
        <div>
          <p className="compare-pane__brand"><span className="dot" style={{ background: sim.accent }} />{sim.brand}</p>
          <h2 className="compare-pane__model">{sim.model}</h2>
        </div>
        <div className="compare-pane__meta">
          <span className={`badge ${focused ? 'badge--on' : ''}`} title="Les raccourcis clavier vont à la montre active">
            <IconKeyboard /> {focused ? 'Clavier actif' : 'Cliquer pour le clavier'}
          </span>
          <ButtonLink to={`/${sim.slug}`} variant="ghost" size="sm" icon={<IconExternal />}>Page complète</ButtonLink>
        </div>
      </header>
      <SimulatorFrame sim={sim} mode="compare" className="sim-frame--compare" onFocusChange={handleFocus} />
      <ControlsList sim={sim} compact />
    </section>
  );
}

/** Comparateur : deux simulateurs indépendants côte à côte (sélecteur sur mobile). */
export function ComparePage() {
  const [mobileChoice, setMobileChoice] = useState<SimulatorId>('garmin');
  const [focused, setFocused] = useState<SimulatorId | null>(null);
  const onFocusChange = useCallback((id: SimulatorId, f: boolean) => setFocused((cur) => (f ? id : cur === id ? null : cur)), []);

  useEffect(() => {
    document.title = 'Comparateur · WATCH EXPERIENCE';
  }, []);

  return (
    <div className="compare-page" data-testid="page-compare">
      <div className="container">
        <PageHeader eyebrow="Comparateur" title="Garmin Forerunner 265 vs COROS PACE 4">
          <p>
            Deux montres indépendantes, utilisables en même temps : boutons, réglages, écrans et données fictives séparés. Clique sur une montre pour lui donner le clavier, et fais défiler l’intérieur d’une montre pour atteindre son panneau de simulation.
          </p>
        </PageHeader>

        <div className="switcher" role="tablist" aria-label="Choisir la montre affichée">
          {SIMULATORS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={mobileChoice === s.id}
              aria-label={s.fullName}
              className="switcher__btn"
              style={{ '--accent': s.accent } as CSSProperties}
              onClick={() => setMobileChoice(s.id)}
            >
              <span className="dot" style={{ background: s.accent }} />
              {s.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="compare-grid">
        {SIMULATORS.map((s) => (
          <ComparePane key={s.id} sim={s} visible={mobileChoice === s.id} focused={focused === s.id} onFocusChange={onFocusChange} />
        ))}
      </div>

      <Section eyebrow="À tester sur les deux montres" title="Mêmes gestes, deux ergonomies" intro="Refais ces parcours sur chaque montre pour sentir la différence entre cinq boutons et une molette.">
        <div className="scenarios">
          {SCENARIOS.map((sc) => (
            <article key={sc.title} className="scenario reveal">
              <h3>{sc.title}</h3>
              <p className="muted">{sc.goal}</p>
              <dl>
                <div><dt><span className="dot dot--garmin" />Garmin</dt><dd>{sc.garmin}</dd></div>
                <div><dt><span className="dot dot--coros" />COROS</dt><dd>{sc.coros}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Lisibilité des statistiques" title="Huit statistiques, deux façons de les montrer" intro="Verdicts tirés des captures des deux simulateurs. Un match serré : Garmin explique, COROS montre.">
        <div className="table-wrap reveal">
          <table className="ctable">
            <thead>
              <tr><th scope="col">Statistique</th><th scope="col">Garmin Forerunner 265</th><th scope="col">COROS PACE 4</th><th scope="col">Plus lisible</th></tr>
            </thead>
            <tbody>
              {STAT_COMPARISONS.map((r) => (
                <tr key={r.stat}>
                  <th scope="row">{r.stat}</th>
                  <td data-label="Garmin">{r.garmin}</td>
                  <td data-label="COROS">{r.coros}</td>
                  <td data-label="Plus lisible"><span className={`verdict verdict--${r.verdict}`}>{r.verdictLabel}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
