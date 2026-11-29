const test = require('node:test');
const assert = require('node:assert');
const { suggest, proofread, encode } = require('../public/assets/routes.js');

test('guesses the page behind a typo or nested path', () => {
  assert.equal(suggest('/schedual').href, '/schedule/');
  assert.equal(suggest('/shedule.html').href, '/schedule/');
  assert.equal(suggest('/schedule/monday/late').href, '/schedule/');
  assert.equal(suggest('/abuot').href, '/about/');
});

test('admits when nothing is close', () => {
  for (const path of ['/nope', '/deep/missing/route', '/', '/%%%', '/x']) assert.equal(suggest(path), null, path);
});

test('proofreading turns a typo into the real address', () => {
  const marks = proofread('/schedual', '/schedule');
  const without = (type) => marks.filter((m) => m.type !== type).map((m) => m.text).join('');
  assert.equal(without('ins'), '/schedual');
  assert.equal(without('del'), '/schedule');
});

test('proofreading strikes out an unrelated address whole', () => {
  assert.deepEqual(proofread('/shows/final-broadcast', '/schedule').map((m) => m.type), ['del', 'ins']);
});

test('encodes the station cipher', () => {
  assert.deepEqual(['/', 'a', 'Z', '0', '9', '-', '_', '.', 'é'].map(encode), ['00', '01', '26', '30', '39', '27', '28', '29', '99']);
});
