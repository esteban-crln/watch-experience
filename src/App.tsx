import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ComparePage } from './pages/ComparePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SimulatorPage } from './pages/SimulatorPage';

/**
 * HashRouter : les URL ont la forme …/#/comparateur. GitHub Pages ne sert que
 * index.html, donc une actualisation ou un lien direct fonctionne toujours, sans 404.
 */
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="garmin-forerunner-265" element={<SimulatorPage id="garmin" />} />
          <Route path="coros-pace-4" element={<SimulatorPage id="coros" />} />
          <Route path="comparateur" element={<ComparePage />} />
          {/* Alias courts */}
          <Route path="garmin" element={<Navigate to="/garmin-forerunner-265" replace />} />
          <Route path="coros" element={<Navigate to="/coros-pace-4" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
