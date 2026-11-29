import React from 'react';
import { Link } from 'react-router-dom';

/** Shared station footer: links to every real page, plus the station's sign-off. */
export function Footer() {
  return (
    <footer className="footer">
      <nav aria-label="Station pages">
        <Link to="/">Home</Link>
        <Link to="/schedule">Schedule</Link>
        <Link to="/about">About</Link>
      </nav>
      <p>Radio Vayu 40.4 — a fictional late-night station. Its 404 receiver still listens.</p>
    </footer>
  );
}
