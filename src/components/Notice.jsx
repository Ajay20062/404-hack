import React from 'react';

/** The escape routes, visible before any tuning. */
export function Notice({ route }) {
  const suggestionHidden = !route || route.href === '/';
  const scheduleHidden = route && route.href === '/schedule/';
  const showBack = typeof window !== 'undefined' && window.history.length > 1;

  return (
    <section className="notice" aria-labelledby="headline">
      <h1 id="headline">A silent station is reading an address. It&rsquo;s yours.</h1>
      <p>Error 404: this page doesn&rsquo;t exist on Radio Vayu. The link may be mistyped or out of date.</p>

      <nav id="escape" className="escape" aria-label="Ways out" tabIndex={-1}>
        <a id="suggestion" className="button primary" href={route ? route.href : '/'} hidden={suggestionHidden}>
          {route ? 'Did you mean ' + route.name + '?' : ''}
        </a>
        <a id="home" className={suggestionHidden ? 'button primary' : 'button'} href="/">Go to the home page</a>
        {showBack && <button id="back" className="button" type="button" onClick={() => window.history.back()}>Go back</button>}
        <a id="schedule-link" className="button" href="/schedule/" hidden={scheduleHidden}>See the schedule</a>
      </nav>
    </section>
  );
}
