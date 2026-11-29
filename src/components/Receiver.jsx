import React from 'react';

/** The magic eye: its dark wedge closes as the signal gets stronger. */
function eyePath(strength) {
  const half = (4 + 56 * (1 - strength)) * Math.PI / 180;
  const x = (40 * Math.sin(half)).toFixed(2);
  const y = (40 * Math.cos(half)).toFixed(2);
  return `M0 0 L${-x} ${y} A40 40 0 0 0 ${x} ${y} Z`;
}

export function Receiver({ value, signalText, strength, onDial, onStep, onAuto }) {
  const megahertz = (value / 10).toFixed(1);
  return (
    <section className="receiver needs-js" aria-labelledby="receiver-title">
      <h2 id="receiver-title">Tune to the worn mark to read it</h2>

      <div className="cabinet">
        <svg className="eye" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
          <circle r="48" className="eye-rim" />
          <circle r="40" className="eye-glow" />
          <path className="eye-shadow" d={eyePath(strength)} />
          <circle r="13" className="eye-cap" />
        </svg>

        <div className="readout">
          <output id="frequency" htmlFor="dial">{megahertz}</output> <span>MHz</span>
          <p id="signal" role="status">{signalText}</p>
        </div>

        <div className="scale">
          <div className="wear" aria-hidden="true"></div>
          <div className="marks" aria-hidden="true">
            <span style={{ '--at': 0 }}>36</span><span style={{ '--at': .2 }}>38</span>
            <span style={{ '--at': .4 }}>40</span><span style={{ '--at': .6 }}>42</span>
            <span style={{ '--at': .8 }}>44</span><span style={{ '--at': 1 }}>46</span>
          </div>
          <label className="sr-only" htmlFor="dial">Frequency. The signal is at the worn mark, 40.4 megahertz.</label>
          <input
            id="dial" type="range" min="360" max="460" step="1" value={value} autoComplete="off"
            aria-valuetext={megahertz + ' megahertz, ' + signalText.toLowerCase()}
            onChange={(event) => onDial(Number(event.target.value))}
          />
        </div>

        <div className="controls">
          <button id="down" className="knob" type="button" aria-label="Tune down 0.1 megahertz" onClick={() => onStep(-1)}>−</button>
          <button id="auto" className="button" type="button" onClick={onAuto}>Read it for me</button>
          <button id="up" className="knob" type="button" aria-label="Tune up 0.1 megahertz" onClick={() => onStep(1)}>+</button>
        </div>
      </div>
    </section>
  );
}
