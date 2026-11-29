import React from 'react';
import { Link } from 'react-router-dom';

/** The intercept slip: cipher groups, then the decoded address. */
export function Slip({
  groups, characters, decoded, metaText, complete, result, onReset,
}) {
  const tags = { keep: 'span', del: 'del', ins: 'ins' };
  return (
    <section className={'slip needs-js' + (complete ? ' complete' : '')} aria-labelledby="slip-title">
      <h2 id="slip-title">Intercept slip</h2>
      <p id="slip-meta" className="slip-meta">{metaText}</p>

      <div id="groups" className="groups" aria-hidden="true">
        {groups.map((group, i) => {
          const heard = i < decoded;
          return (
            <span key={i} className={'cell' + (heard ? ' heard' : '')} style={{ '--order': i }}>
              <span className="digits">{group}</span>
              <span className="letter">{heard ? (group === '99' ? '?' : characters[i]) : '·'}</span>
            </span>
          );
        })}
      </div>
      <p className="code-key">Code: 01 to 26 are a to z. 00 is /. 27 is a hyphen. 30 to 39 are 0 to 9.</p>

      {result && (
        <div id="result" className="result">
          <h3>{result.title}</h3>
          <p className="asked">
            {result.marks.map((mark, i) => {
              const Tag = tags[mark.type];
              return <Tag key={i}>{mark.text}</Tag>;
            })}
          </p>
          <p className="correction">
            {result.stillOnAir ? 'Still on air: ' : 'Nothing here sounds like that. Start again at '}
            <Link to={result.href}>{result.href}</Link>
          </p>
          <h3>Last words recovered</h3>
          <blockquote id="fragment">{result.fragment}</blockquote>
          <p className="operator">{result.operator}</p>
          <button id="reset" className="plain" type="button" onClick={onReset}>Clear the slip and retune</button>
        </div>
      )}

      <p id="announce" className="sr-only" aria-live="polite">{result ? result.announcement : ''}</p>
    </section>
  );
}
