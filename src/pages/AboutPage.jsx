import React from 'react';
import { Site } from '../Site.jsx';

export function AboutPage() {
  return (
    <Site
      title="About the station"
      nav={[['/', 'Go to the home page', true], ['/schedule', 'See the schedule', false]]}
    >
      <p>Vayu means wind. The station is imaginary, and so is its night operator. The wrong addresses are real.</p>
    </Site>
  );
}
