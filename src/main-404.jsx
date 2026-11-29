import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LostPage } from './pages/LostPage.jsx';
import './styles/style.css';

// The 404 shell: served by the host with a real 404 status for unknown paths.
// It renders the same receiver the SPA shows for unknown routes.
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LostPage />
    </BrowserRouter>
  </React.StrictMode>,
);
