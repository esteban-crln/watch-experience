import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from './Footer';
import { NavBar } from './NavBar';

/** Mise en page commune : navigation, contenu de la page, pied de page. */
export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <a className="skip" href="#contenu">Aller au contenu</a>
      <NavBar />
      <main id="contenu" className="shell__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
