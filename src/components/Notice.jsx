import React from 'react';
import { Link } from 'react-router-dom';

/** The escape routes, visible before any tuning. */
export function Notice({ route }) {
  const suggestionHidden = !route || route.href === '/';
  const scheduleHidden = route && route.href === '/schedule';
  const showBack = typeof window !== 'undefined' && window.history.length > 1;

  return (
    <section className="notice" aria-labelledby="headline">
      <h1 id="headline">A silent station is reading an address. It&rsquo;s yours.</h1>
      <p>Error 404: this page doesn&rsquo;t exist on Radio Vayu. The link may be mistyped or out of date.</p>

      <nav id="escape" className="escape" aria-label="Ways out" tabIndex={-1}>
        <Link id="suggestion" className="button primary" to={route ? route.href : '/'} hidden={suggestionHidden}>
          {route ? 'Did you mean ' + route.name + '?' : ''}
        </Link>
        <Link id="home" className={suggestionHidden ? 'button primary' : 'button'} to="/">Go to the home page</Link>
        {showBack && <button id="back" className="button" type="button" onClick={() => window.history.back()}>Go back</button>}
        <Link id="schedule-link" className="button" to="/schedule" hidden={scheduleHidden}>See the schedule</Link>
      </nav>
    </section>
  );
}
