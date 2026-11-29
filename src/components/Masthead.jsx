import React from 'react';

export function Masthead({ soundOn, onToggleSound }) {
  return (
    <header className="masthead">
      <a className="station" href="/">Radio Vayu 40.4</a>
      <button id="sound" className="plain needs-js" type="button" aria-pressed={String(soundOn)} onClick={onToggleSound}>
        Sound: {soundOn ? 'on' : 'off'}
      </button>
    </header>
  );
}
