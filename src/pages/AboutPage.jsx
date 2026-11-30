import React from 'react';
import { Site } from '../Site.jsx';

export function AboutPage() {
  return (
    <Site
      title="About the station"
      nav={[['/', 'Go to the home page', true], ['/schedule', 'See the schedule', false]]}
    >
      <p>
        Vayu means wind. The station is imaginary, and so is its night operator.
        The wrong addresses are real.
      </p>
      <h2>How the receiver works</h2>
      <p>
        Every missing address is read aloud as a number sequence on 40.4 MHz.
        The code printed on the slip turns those numbers back into letters, so a
        patient visitor can decode the address by hand. A red pen then corrects
        the spelling, points to the nearest real page, and recovers one line
        from the last broadcast.
      </p>
      <h2>Built for the haX.baby 404 Hackathon</h2>
      <p>
        This page was made for the haX.baby 404 Hackathon, world{' '}
        <strong>Haunted: The Last Transmission</strong>. The brief asked for a
        404 page that belongs to its world, so the error page is the station:
        Radio Vayu is the fiction, and your mistyped address is its last
        transmission.
      </p>
      <h2>Accessibility</h2>
      <p>
        The receiver works from the keyboard: drag the dial with the mouse,
        or step it with the arrow keys and buttons. The Home and suggested
        links appear before the receiver and work without JavaScript. Sound
        stays off until you switch it on, all animation stops under{' '}
        <code>prefers-reduced-motion</code>, and missed addresses are kept
        only in your own browser — nothing is sent anywhere.
      </p>
      <h2>Team</h2>
      <p>
        Ajay — concept, React app, receiver and cipher logic, unit tests,
        local server and live checker.
        {/* add each teammate here: what they chose, changed and tested */}
      </p>
      <h2>AI disclosure</h2>
      <p>
        Claude (Anthropic) was used during the sprint to read the brief,
        propose the concept, and help write the code, copy and tests. No
        AI-generated images or audio files are used. Fonts are Sofia Sans
        Extra Condensed, Courier Prime and Kalam, all under the SIL Open
        Font License.
      </p>
    </Site>
  );
}
