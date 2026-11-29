import React from 'react';
import { createRoot } from 'react-dom/client';
import { Site } from '../Site.jsx';
import '../styles/style.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Site
      title="The last night’s schedule"
      nav={[['/', 'Go to the home page', true], ['/about/', 'About the station', false]]}
    >
      <ul>
        <li>21:00, Rooftop weather</li>
        <li>22:30, Letters from the late bus</li>
        <li>23:45, Records nobody requested</li>
        <li>00:00, Close of transmission</li>
      </ul>
    </Site>
  </React.StrictMode>,
);
