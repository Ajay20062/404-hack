import React from 'react';

/** Addresses lost here on earlier visits, kept only in this browser. */
export function Log({ lost, onForget }) {
  if (lost.length < 2) return null;
  return (
    <section id="log" className="log needs-js" aria-labelledby="log-title">
      <h2 id="log-title">Addresses you&rsquo;ve lost here</h2>
      <ul id="log-list">
        {lost.slice(1).map((p, i) => <li key={i}>{p}</li>)}
      </ul>
      <p>Saved only in this browser.</p>
      <button id="forget" className="plain" type="button" onClick={onForget}>Forget these addresses</button>
    </section>
  );
}
