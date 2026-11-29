import React from 'react';
import { Link } from 'react-router-dom';
import { Site } from '../Site.jsx';

export function HomePage() {
  return (
    <Site
      title="Late radio for people still awake"
      nav={[['/schedule', 'See the schedule', true], ['/about', 'About the station', false]]}
    >
      <p>Radio Vayu is a fictional station, built for the haX.baby 404 Hackathon. It went silent, but its receiver still helps anyone who takes a wrong turn.</p>
      <h2>Lose yourself on purpose</h2>
      <p>Each of these links is broken. Each one reads differently.</p>
      <ul>
        <li><Link to="/schedual">/schedual</Link></li>
        <li><Link to="/shows/final-broadcast">/shows/final-broadcast</Link></li>
        <li><Link to="/deep/lost/page">/deep/lost/page</Link></li>
      </ul>
    </Site>
  );
}
