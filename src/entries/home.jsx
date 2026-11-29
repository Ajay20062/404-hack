import React from 'react';
import { createRoot } from 'react-dom/client';
import { Site } from '../Site.jsx';
import '../styles/style.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Site
      title="Late radio for people still awake"
      nav={[['/schedule/', 'See the schedule', true], ['/about/', 'About the station', false]]}
    >
      <p>Radio Vayu is a fictional station, built for the haX.baby 404 Hackathon. It went silent, but its receiver still helps anyone who takes a wrong turn.</p>
      <h2>Lose yourself on purpose</h2>
      <p>Each of these links is broken. Each one reads differently.</p>
      <ul>
        <li><a href="/schedual">/schedual</a></li>
        <li><a href="/shows/final-broadcast">/shows/final-broadcast</a></li>
        <li><a href="/deep/lost/page">/deep/lost/page</a></li>
      </ul>
    </Site>
  </React.StrictMode>,
);
