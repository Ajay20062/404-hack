import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage.jsx';
import { SchedulePage } from './pages/SchedulePage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { LostPage } from './pages/LostPage.jsx';

/**
 * The whole site as one React app. Every unknown address falls through to the
 * receiver page, which is the station's 404.
 */
export default function App() {
  const { pathname } = useLocation();

  // Bring the scroll back to the top on navigation, like a multi-page site would.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/schedule" element={<SchedulePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<LostPage />} />
    </Routes>
  );
}
