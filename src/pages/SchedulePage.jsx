import React from 'react';
import { Site } from '../Site.jsx';

const PROGRAMME = [
  ['21:00', 'Rooftop weather', 'The sky over the city, read slowly.'],
  ['22:30', 'Letters from the late bus', 'Notes left on the night route.'],
  ['23:45', 'Records nobody requested', 'Whatever the shelf gives up.'],
  ['00:00', 'Close of transmission', 'The carrier drops. The receiver stays on.'],
];

export function SchedulePage() {
  return (
    <Site
      title="The last night’s schedule"
      nav={[['/', 'Go to the home page', true], ['/about', 'About the station', false]]}
    >
      <p>The station’s final evening, as logged by the night operator.</p>
      <table className="timetable">
        <thead>
          <tr><th scope="col">Time</th><th scope="col">Programme</th><th scope="col">Notes</th></tr>
        </thead>
        <tbody>
          {PROGRAMME.map(([time, show, note]) => (
            <tr key={time}>
              <th scope="row">{time}</th>
              <td>{show}</td>
              <td>{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Site>
  );
}
