import React from 'react';
import { createRoot } from 'react-dom/client';
import { Site } from '../Site.jsx';
import '../styles/style.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Site
      title="About the station"
      nav={[['/', 'Go to the home page', true], ['/schedule/', 'See the schedule', false]]}
    >
      <p>Vayu means wind. The station is imaginary, and so is its night operator. The wrong addresses are real.</p>
    </Site>
  </React.StrictMode>,
);
