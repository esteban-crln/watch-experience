import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { SIMULATORS } from '../../simulators/registry';
import { IconClose, IconMenu } from '../ui/Icons';

const LINKS = [
  { to: '/', label: 'Accueil', end: true },
  ...SIMULATORS.map((s) => ({ to: `/${s.slug}`, label: s.fullName, end: false, accent: s.accent })),
  { to: '/comparateur', label: 'Comparateur', end: false },
];

/** Barre de navigation commune à toutes les pages. */
export function NavBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="nav">
      <div className="nav__inner">
        <NavLink to="/" className="brand" aria-label="WATCH EXPERIENCE, accueil">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">WATCH<span> EXPERIENCE</span></span>
        </NavLink>
        <button
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="nav-links"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>
        <nav id="nav-links" className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Navigation principale">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
              {'accent' in l && <span className="dot" style={{ background: l.accent }} aria-hidden="true" />}
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
