/* "It knows the way back": pure functions, shared by the page and the unit tests. */
(function (root) {
  'use strict';

  // Add a page here when you add one to the site.
  const ROUTES = [
    { href: '/schedule/', name: 'the schedule', words: ['schedule', 'shows', 'programmes', 'programs', 'timetable', 'listings', 'tonight'] },
    { href: '/about/', name: 'About the station', words: ['about', 'station', 'team', 'contact', 'info'] },
    { href: '/', name: 'the home page', words: ['home', 'index'] },
  ];

  // Highest share of wrong letters that still counts as "you probably meant".
  const THRESHOLD = 0.34;

  /** Edit distance where swapping two neighbouring letters costs one. */
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }

  /** The closest real page for a missing path, or null if nothing is close. */
  function suggest(path) {
    const segments = path.toLowerCase().split('/')
      .map((s) => s.replace(/\.(html?|php|aspx?)$/, '').slice(0, 40))
      .filter((s) => s.length >= 3);
    let best = null;
    let bestScore = Infinity;
    for (const segment of segments) {
      for (const route of ROUTES) {
        for (const word of route.words) {
          const score = distance(segment, word) / Math.max(segment.length, word.length);
          if (score < bestScore) {
            best = route;
            bestScore = score;
          }
        }
      }
    }
    return bestScore <= THRESHOLD ? best : null;
  }

  /**
   * Red-pen marks that turn `asked` into `real`: each is 'keep', 'del' or 'ins'.
   * Small typos are corrected letter by letter. Anything further off is struck out whole.
   */
  function proofread(asked, real) {
    if (distance(asked, real) / Math.max(asked.length, real.length, 1) > THRESHOLD) {
      return [{ text: asked, type: 'del' }, { text: real, type: 'ins' }];
    }
    // Longest common subsequence: whatever both share stays, the rest is marked.
    const t = Array.from({ length: asked.length + 1 }, () => Array(real.length + 1).fill(0));
    for (let i = asked.length - 1; i >= 0; i--) {
      for (let j = real.length - 1; j >= 0; j--) {
        t[i][j] = asked[i] === real[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
      }
    }
    const marks = [];
    const add = (text, type) => {
      const last = marks[marks.length - 1];
      if (last && last.type === type) last.text += text;
      else marks.push({ text, type });
    };
    for (let i = 0, j = 0; i < asked.length || j < real.length;) {
      if (i < asked.length && j < real.length && asked[i] === real[j]) {
        add(asked[i++], 'keep');
        j++;
      } else if (i < asked.length && (j >= real.length || t[i + 1][j] >= t[i][j + 1])) {
        add(asked[i++], 'del');
      } else {
        add(real[j++], 'ins');
      }
    }
    return marks;
  }

  /** The two-digit group the station reads for one character. */
  function encode(char) {
    const c = char.toLowerCase();
    if (c === '/') return '00';
    if (c >= 'a' && c <= 'z') return String(c.charCodeAt(0) - 96).padStart(2, '0');
    if (c >= '0' && c <= '9') return '3' + c;
    return { '-': '27', _: '28', '.': '29' }[c] || '99';
  }

  const api = { ROUTES, distance, suggest, proofread, encode };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Vayu = api;
})(this);
