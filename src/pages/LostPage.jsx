import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { suggest, proofread, encode } from '../lib/routes.js';
import { audio } from '../lib/audio.js';
import { Masthead } from '../components/Masthead.jsx';
import { Notice } from '../components/Notice.jsx';
import { Receiver } from '../components/Receiver.jsx';
import { Slip } from '../components/Slip.jsx';
import { Log } from '../components/Log.jsx';
import { Footer } from '../components/Footer.jsx';

const STATION = 404;          // 40.4 MHz, stored in tenths to avoid rounding errors
const LOCK = 1;               // within 0.1 MHz counts as tuned
const RANGE = 12;             // signal is audible within 1.2 MHz
const START = 372;
const MAX_LENGTH = 48;
const STEP_MS = 140;
const STORE = 'vayu.lost';
const FRAGMENTS = [
  '…the wind advisory stands. If you can hear this, you are closer than you think.',
  '…closing the night programme. The porch lamp is on for whoever took the wrong road.',
  '…to the listener who stayed: the page is gone, but the way home is not.',
  '…we looked for it on every shelf. Take the front door, it still opens.',
  '…this is the last record of the evening. Play it, then go somewhere warm.',
  '…if the line drops, don’t wait for us. Head back to the start.',
];

// Storage can be blocked or full, so every access is allowed to fail.
function remember(current) {
  let list = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (Array.isArray(saved)) list = saved.filter((item) => typeof item === 'string');
  } catch (error) { /* start with an empty list */ }
  list = [current.slice(0, MAX_LENGTH), ...list.filter((p) => p !== current.slice(0, MAX_LENGTH))].slice(0, 6);
  try {
    localStorage.setItem(STORE, JSON.stringify(list));
  } catch (error) { /* the page works without memory */ }
  return list;
}

function hash(text) {
  let value = 0;
  for (const char of text) value = (value * 31 + char.codePointAt(0)) >>> 0;
  return value;
}

function operatorNote(count) {
  if (count <= 1) return 'Night operator: first time I’ve had you on this frequency.';
  if (count === 2) return 'Night operator: you again. I kept your last slip.';
  return 'Night operator: ' + count + ' lost addresses now. I’m starting to know your handwriting.';
}

function signalFor(value) {
  const offset = Math.abs(value - STATION);
  const locked = offset <= LOCK;
  const strength = locked ? 1 : Math.max(0, 1 - offset / RANGE);
  const text = locked ? 'Signal locked' : strength > 0.5 ? 'A voice, nearly clear' : strength > 0 ? 'Something faint' : 'Only static';
  return { locked, strength, text };
}

/** The station's 404 receiver, shown for any address nobody built a page for. */
export function LostPage() {
  const { pathname } = useLocation();
  const path = useMemo(() => {
    try {
      return decodeURIComponent(pathname);
    } catch (error) {
      return pathname; // malformed escapes such as /%E0%A4%A
    }
  }, [pathname]);
  const shown = path.length > MAX_LENGTH ? path.slice(0, MAX_LENGTH) : path;
  const characters = useMemo(() => Array.from(shown), [shown]);
  const groups = useMemo(() => characters.map(encode), [characters]);
  const route = useMemo(() => suggest(path), [path]);

  const [dial, setDial] = useState(START);
  const [soundOn, setSoundOn] = useState(false);
  const [decoded, setDecoded] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [lost, setLost] = useState([]);
  const timer = useRef(null);
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)'));
  const slipTitle = useRef(null);

  // Register the visit once, on mount.
  useEffect(() => setLost(remember(path)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const { locked, strength, text } = signalFor(dial);
  const complete = decoded >= groups.length;

  // The signal: strength drives the CSS variable, the eye and the sound.
  useEffect(() => {
    document.documentElement.style.setProperty('--signal', strength.toFixed(2));
    document.body.classList.toggle('locked', locked);
    audio.setSignal(strength);
    if (locked) {
      if (timer.current || decoded >= groups.length) return undefined;
      audio.recite(groups.slice(decoded));
      if (reduced.current.matches) {
        setDecoded(groups.length);
        return undefined;
      }
      timer.current = window.setInterval(() => {
        setDecoded((n) => {
          audio.blip(groups[n]);
          return n + 1;
        });
      }, STEP_MS);
      return () => window.clearInterval(timer.current);
    }
    window.clearInterval(timer.current);
    timer.current = null;
    audio.hush();
    return undefined;
  }, [locked, strength, decoded, groups]); // eslint-disable-line react-hooks/exhaustive-deps

  function retune(value) {
    setDial(value);
    setDecoded(0);
    setResetKey((k) => k + 1);
  }

  function reset() {
    audio.hush();
    retune(START);
    document.getElementById('dial')?.focus();
  }

  function forget() {
    try {
      localStorage.removeItem(STORE);
    } catch (error) { /* nothing was saved */ }
    setLost([]);
  }

  function toggleSound() {
    setSoundOn(audio.toggle());
  }

  function readForMe() {
    setDial(STATION);
    // On narrow screens the slip sits below the receiver, so bring it into view.
    if (window.matchMedia('(max-width: 59.99rem)').matches) {
      slipTitle.current?.scrollIntoView({ block: 'start', behavior: reduced.current.matches ? 'auto' : 'smooth' });
    }
  }

  const real = route ? route.href.replace(/(.)\/$/, '$1') : shown;
  const result = complete ? {
    title: route ? 'Your address, corrected' : 'Your address',
    marks: proofread(shown, real),
    stillOnAir: Boolean(route),
    href: route ? route.href : '/',
    fragment: FRAGMENTS[hash(path) % FRAGMENTS.length],
    operator: operatorNote(lost.length),
    announcement: 'Address recovered. You asked for ' + shown + '. ' +
      (route ? 'The closest page is ' + route.name + '. ' : 'No page is close to it. ') +
      'Last words recovered: ' + FRAGMENTS[hash(path) % FRAGMENTS.length],
  } : null;

  const metaText = complete ? 'Address recovered.' :
    groups.length + ' groups heard' +
    (path.length > MAX_LENGTH ? ', rest lost to static' : '') + '. Letters appear when the signal locks.';

  return (
    <>
      <a className="skip" href="#escape">Skip to the way out</a>
      <Masthead soundOn={soundOn} onToggleSound={toggleSound} />
      <main className="receiver-page">
        <Notice route={route} />
        <noscript>
          <p className="noscript">The receiver needs JavaScript. The links above work without it.</p>
        </noscript>
        <Receiver
          value={dial} signalText={text} strength={strength}
          onDial={(value) => setDial(value)}
          onStep={(delta) => retune(dial + delta)}
          onAuto={readForMe}
        />
        <span ref={slipTitle} id="slip-title" hidden>Intercept slip</span>
        <Slip
          key={resetKey}
          groups={groups} characters={characters} decoded={decoded}
          metaText={metaText} complete={complete} result={result} onReset={reset}
        />
        <Log lost={lost} onForget={forget} />
      </main>
      <Footer />
    </>
  );
}
