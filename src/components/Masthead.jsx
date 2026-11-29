import React from 'react';
import { Link } from 'react-router-dom';

export function Masthead({ soundOn, onToggleSound }) {
  return (
    <header className="masthead">
      <Link className="station" to="/">Radio Vayu 40.4</Link>
      <button id="sound" className="plain needs-js" type="button" aria-pressed={String(soundOn)} onClick={onToggleSound}>
        Sound: {soundOn ? 'on' : 'off'}
      </button>
    </header>
  );
}
