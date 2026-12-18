import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { simulatorUrl, type SimulatorMode } from './registry';
import type { SimulatorDefinition } from './types';

interface Props {
  sim: SimulatorDefinition;
  mode?: SimulatorMode;
  /** Donne le focus clavier à la montre dès son chargement. */
  autoFocus?: boolean;
  className?: string;
  onFocusChange?: (focused: boolean) => void;
}

/**
 * Chaque simulateur tourne dans sa propre iframe : CSS, variables JavaScript,
 * minuteries, état et raccourcis clavier restent isolés. Le code d'origine
 * n'est pas réécrit.
 */
export function SimulatorFrame({ sim, mode = 'full', autoFocus = false, className, onFocusChange }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!onFocusChange) return;
    // Passer d'une iframe à l'autre ne redonne pas le focus à la page : on écoute
    // donc aussi la fenêtre du simulateur (même origine).
    const check = () => window.setTimeout(() => onFocusChange(document.activeElement === ref.current), 0);
    window.addEventListener('blur', check);
    window.addEventListener('focus', check);
    document.addEventListener('focusin', check);
    return () => {
      window.removeEventListener('blur', check);
      window.removeEventListener('focus', check);
      document.removeEventListener('focusin', check);
    };
  }, [onFocusChange]);

  const handleLoad = () => {
    setLoaded(true);
    const win = ref.current?.contentWindow;
    if (win && onFocusChange) {
      win.addEventListener('focus', () => onFocusChange(true));
      win.addEventListener('blur', () => onFocusChange(false));
    }
    if (autoFocus) win?.focus();
  };

  return (
    <div className={`sim-frame ${loaded ? 'is-loaded' : ''} ${className ?? ''}`} style={{ '--sim-accent': sim.accent } as CSSProperties}>
      {!loaded && (
        <div className="sim-frame__loading" aria-hidden="true">
          <span className="spinner" /> Chargement de la {sim.fullName}…
        </div>
      )}
      <iframe
        ref={ref}
        src={simulatorUrl(sim, mode)}
        title={`Simulateur ${sim.fullName}`}
        data-sim={sim.id}
        onLoad={handleLoad}
        allow="autoplay"
      />
    </div>
  );
}
