import React from 'react';
import { Link } from 'react-router-dom';
import { Site } from '../Site.jsx';

const BROKEN_LINKS = [
  ['/schedual', 'A misspelling of the schedule page — the receiver can fix a typo.'],
  ['/shows/final-broadcast', 'A nested path for a show that has its own page below the schedule.'],
  ['/deep/lost/page', 'Three levels deep and real to no one — the farthest a guess has to travel.'],
];

export function HomePage() {
  return (
    <Site
      title="Late radio for people still awake"
      nav={[['/schedule', 'See the schedule', true], ['/about', 'About the station', false]]}
    >
      <p>
        Radio Vayu is a fictional station, built for the haX.baby 404 Hackathon.
        It went silent, but its receiver still helps anyone who takes a wrong turn.
      </p>
      <h2>Lose yourself on purpose</h2>
      <p>Each of these links is broken. Each one reads differently at the receiver.</p>
      <ul>
        {BROKEN_LINKS.map(([href, why]) => (
          <li key={href}>
            <Link to={href}>{href}</Link>
            <span className="li-note">{why}</span>
          </li>
        ))}
      </ul>
    </Site>
  );
}
