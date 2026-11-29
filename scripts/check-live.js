/* Checks the pass/fail gates on a deployed site:  npm run check -- https://your-site.netlify.app */
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https?:\/\//.test(base)) {
  console.error('Usage: npm run check -- https://your-site.example');
  process.exit(2);
}
const cases = [
  ...['/', '/schedule/', '/about/', '/assets/style.css', '/assets/routes.js', '/assets/audio.js',
    '/assets/receiver.js', '/assets/lettering.woff2', '/assets/typewriter.woff2', '/assets/ink.woff2',
    '/assets/favicon.svg', '/favicon.ico'].map((p) => [p, 200]),
  ...['/this-does-not-exist', '/a/b/c', '/schedual', '/deep/missing/route'].map((p) => [p, 404]),
];
(async () => {
  let failed = 0;
  for (const [path, expected] of cases) {
    const response = await fetch(base + path, { redirect: 'manual' });
    let ok = response.status === expected;
    if (ok && expected === 404) ok = (await response.text()).includes('A silent station is reading an address');
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${response.status} (wanted ${expected})  ${path}`);
  }
  console.log(failed ? `${failed} check(s) failed` : 'All checks passed');
  process.exit(failed ? 1 : 0);
})();
