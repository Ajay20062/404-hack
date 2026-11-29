/* The receiver: reads the missing address, decodes it when tuned, and shows the way back. */
(function () {
  'use strict';

  const { suggest, proofread, encode } = window.Vayu;
  const audio = window.VayuAudio;
  const $ = (id) => document.getElementById(id);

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

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dial = $('dial');
  const path = readPath();
  const shown = path.length > MAX_LENGTH ? path.slice(0, MAX_LENGTH) : path;
  const characters = Array.from(shown);
  const groups = characters.map(encode);
  const route = suggest(path);

  let decoded = 0;
  let timer = null;
  const lost = remember(path);

  function readPath() {
    try {
      return decodeURIComponent(window.location.pathname);
    } catch (error) {
      return window.location.pathname; // malformed escapes such as /%E0%A4%A
    }
  }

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

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text; // never innerHTML: the path is visitor input
    return node;
  }

  function hash(text) {
    let value = 0;
    for (const char of text) value = (value * 31 + char.codePointAt(0)) >>> 0;
    return value;
  }

  /* Escape routes: visible before any tuning. */
  function setUpEscape() {
    if (route && route.href !== '/') {
      const link = $('suggestion');
      link.href = route.href;
      link.textContent = 'Did you mean ' + route.name + '?';
      link.hidden = false;
      $('home').classList.remove('primary');
      if (route.href === '/schedule/') $('schedule-link').hidden = true;
    }
    // "Back" only appears when there is somewhere on record to return to.
    if (window.history.length > 1) {
      const back = $('back');
      back.hidden = false;
      back.addEventListener('click', () => window.history.back());
    }
  }

  function buildSlip() {
    $('slip-meta').textContent = groups.length + ' groups heard' +
      (path.length > MAX_LENGTH ? ', rest lost to static' : '') + '. Letters appear when the signal locks.';
    const board = $('groups');
    board.replaceChildren(...groups.map((group, i) => {
      const cell = element('span', 'cell');
      cell.style.setProperty('--order', i);
      cell.append(element('span', 'digits', group), element('span', 'letter', '·'));
      return cell;
    }));
  }

  function revealNext() {
    const cell = $('groups').children[decoded];
    cell.classList.add('heard');
    cell.lastChild.textContent = groups[decoded] === '99' ? '?' : characters[decoded];
    audio.blip(groups[decoded]);
    decoded++;
    if (decoded === groups.length) finish();
  }

  function startDecoding() {
    if (timer || decoded === groups.length) return;
    audio.recite(groups.slice(decoded));
    if (reduced.matches) {
      while (decoded < groups.length) revealNext();
      return;
    }
    timer = window.setInterval(revealNext, STEP_MS);
  }

  function stopDecoding() {
    window.clearInterval(timer);
    timer = null;
  }

  function finish() {
    stopDecoding();
    const real = route ? route.href.replace(/(.)\/$/, '$1') : shown;
    const tags = { keep: 'span', del: 'del', ins: 'ins' };
    if (route) $('asked-title').textContent = 'Your address, corrected';
    $('asked').replaceChildren(...proofread(shown, real).map((mark) => element(tags[mark.type], '', mark.text)));

    const correction = $('correction');
    const link = element('a', '', route ? route.href : '/');
    link.href = route ? route.href : '/';
    correction.replaceChildren(
      route ? 'Still on air: ' : 'Nothing here sounds like that. Start again at ',
      link,
    );

    $('fragment').textContent = FRAGMENTS[hash(path) % FRAGMENTS.length];
    $('operator').textContent = operatorNote(lost.length);
    $('result').hidden = false;
    $('slip-meta').textContent = 'Address recovered.';
    document.querySelector('.slip').classList.add('complete');
    $('announce').textContent = 'Address recovered. You asked for ' + shown + '. ' +
      (route ? 'The closest page is ' + route.name + '. ' : 'No page is close to it. ') +
      'Last words recovered: ' + $('fragment').textContent;
  }

  function operatorNote(count) {
    if (count <= 1) return 'Night operator: first time I’ve had you on this frequency.';
    if (count === 2) return 'Night operator: you again. I kept your last slip.';
    return 'Night operator: ' + count + ' lost addresses now. I’m starting to know your handwriting.';
  }

  /* The magic eye: its dark wedge closes as the signal gets stronger. */
  function drawEye(strength) {
    const half = (4 + 56 * (1 - strength)) * Math.PI / 180;
    const x = (40 * Math.sin(half)).toFixed(2);
    const y = (40 * Math.cos(half)).toFixed(2);
    $('eye-shadow').setAttribute('d', `M0 0 L${-x} ${y} A40 40 0 0 0 ${x} ${y} Z`);
  }

  function tune() {
    const value = Number(dial.value);
    const offset = Math.abs(value - STATION);
    const locked = offset <= LOCK;
    const strength = locked ? 1 : Math.max(0, 1 - offset / RANGE);
    const text = locked ? 'Signal locked' : strength > 0.5 ? 'A voice, nearly clear' : strength > 0 ? 'Something faint' : 'Only static';
    const megahertz = (value / 10).toFixed(1);

    $('frequency').textContent = megahertz;
    dial.setAttribute('aria-valuetext', megahertz + ' megahertz, ' + text.toLowerCase());
    if ($('signal').textContent !== text) $('signal').textContent = text;
    document.documentElement.style.setProperty('--signal', strength.toFixed(2));
    document.body.classList.toggle('locked', locked);
    drawEye(strength);
    audio.setSignal(strength);

    if (locked) startDecoding();
    else {
      stopDecoding();
      audio.hush();
    }
  }

  function setDial(value) {
    dial.value = value;
    tune();
  }

  function reset() {
    stopDecoding();
    audio.hush();
    decoded = 0;
    $('result').hidden = true;
    $('announce').textContent = 'Slip cleared.';
    document.querySelector('.slip').classList.remove('complete');
    buildSlip();
    setDial(START);
    dial.focus();
  }

  function showLog() {
    if (lost.length < 2) return;
    $('log-list').replaceChildren(...lost.slice(1).map((p) => element('li', '', p)));
    $('log').hidden = false;
  }

  dial.addEventListener('input', tune);
  $('down').addEventListener('click', () => setDial(Number(dial.value) - 1));
  $('up').addEventListener('click', () => setDial(Number(dial.value) + 1));
  $('auto').addEventListener('click', () => {
    setDial(STATION);
    // On narrow screens the slip sits below the receiver, so bring it into view.
    if (window.matchMedia('(max-width: 59.99rem)').matches) {
      $('slip-title').scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' });
    }
  });
  $('reset').addEventListener('click', reset);
  $('forget').addEventListener('click', () => {
    try {
      localStorage.removeItem(STORE);
    } catch (error) { /* nothing was saved */ }
    $('log').hidden = true;
    $('announce').textContent = 'Saved addresses forgotten.';
  });
  $('sound').addEventListener('click', () => {
    const on = audio.toggle();
    $('sound').setAttribute('aria-pressed', String(on));
    $('sound').textContent = on ? 'Sound: on' : 'Sound: off';
  });

  setUpEscape();
  buildSlip();
  showLog();
  setDial(START);
})();
