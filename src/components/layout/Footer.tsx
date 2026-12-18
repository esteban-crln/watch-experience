import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__brand">WATCH EXPERIENCE</p>
          <p className="muted">Explore. Test. Compare. Before you buy.</p>
        </div>
        <nav className="footer__links" aria-label="Pied de page">
          <Link to="/">Accueil</Link>
          <Link to="/garmin-forerunner-265">Garmin Forerunner 265</Link>
          <Link to="/coros-pace-4">COROS PACE 4</Link>
          <Link to="/comparateur">Comparateur</Link>
        </nav>
        <p className="footer__legal">
          Simulations logicielles indépendantes et non officielles, avec des données fictives. Aucune connexion à une vraie montre.
          Garmin, Forerunner, COROS et PACE sont des marques de leurs propriétaires respectifs, sans lien avec ce site.
        </p>
      </div>
    </footer>
  );
}
