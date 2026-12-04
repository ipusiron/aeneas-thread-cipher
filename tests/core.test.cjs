'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const C = require('../core.js');
const latin = C.createDisk();
const greek = C.createDisk('greek');
const normal = (text, disk = latin) => C.normalizeInput(text, disk);

test('HELLO has six passages; the third removed hole adds no character', () => {
  const route = C.buildRoute(Array.from('HELLO'), latin);
  assert.deepEqual(
    route.map((x) => x.holeId),
    [7, 4, 11, -1, 11, 14],
  );
  assert.deepEqual(
    route.map((x) => x.side),
    ['front', 'back', 'front', 'back', 'front', 'back'],
  );
  assert.deepEqual(C.collectRoute(route, latin, 0), []);
  assert.equal(C.collectRoute(route, latin, 2).join(''), 'OL');
  assert.equal(C.collectRoute(route, latin, 3).join(''), 'OL');
  const recovered = C.collectRoute(route, latin);
  assert.equal(recovered.join(''), 'OLLEH');
  assert.equal(C.reverseTokens(recovered).join(''), 'HELLO');
  assert.equal(recovered.join(''), 'OLLEH');
});

test('known route counts and all small binary messages round-trip from route alone', () => {
  for (const [text, steps, backward] of [
    ['AA', 3, 'AA'],
    ['AAA', 5, 'AAA'],
    ['ABA', 3, 'ABA'],
    ['BALLOON', 9, 'NOOLLAB'],
  ]) {
    const route = C.buildRoute(Array.from(text), latin);
    assert.equal(route.length, steps);
    assert.equal(C.collectRoute(route, latin).join(''), backward);
  }
  const disk = C.createDisk('custom', ['A', 'B'], ['B', 'A']);
  for (let length = 1; length <= 7; length++)
    for (let bits = 0; bits < 2 ** length; bits++) {
      const tokens = Array.from({ length }, (_, i) => ((bits >> i) & 1 ? 'A' : 'B'));
      const ids = C.buildRoute(tokens, disk).map((x) => x.holeId);
      assert.equal(C.validateRoute(ids, disk).ok, true);
      assert.deepEqual(C.reverseTokens(C.collectRoute(ids, disk)), tokens);
    }
});

test('input normalization exposes transformations, counts, and original offsets', () => {
  const result = normal('Ｈｅｌｌｏ, ２０２６!');
  assert.equal(result.ok, true);
  assert.equal(result.raw, 'Ｈｅｌｌｏ, ２０２６!');
  assert.equal(result.converted, 'HELLO, 2026!');
  assert.equal(result.text, 'HELLO');
  assert.deepEqual(result.counts, {
    whitespace: 1,
    digit: 4,
    symbol: 2,
    removed: 7,
    transformed: 9,
  });
  assert.equal(result.removals[0].index, 5);
  assert.equal(result.removals[0].sourcePosition, 6);
  assert.ok(result.transformations.some((x) => x.kind === 'fullwidth'));
  assert.ok(result.transformations.some((x) => x.kind === 'uppercase'));
  assert.equal(C.buildRoute(normal('A-1A').tokens, latin).length, 3);
  assert.equal(normal('A\r\n\tA').removals[0].name, 'newline');
  assert.equal(normal('A\r\n\tA').removals[1].name, 'tab');
});

test('unsupported letters and dangerous controls are errors, not quiet deletions', () => {
  for (const text of [
    'café',
    'ß',
    'Ⓐ',
    'あ',
    '\u0301',
    '\u001a',
    '\u0000',
    '\u202eA',
    '\u200bA',
    '\ud800',
    'A\u034f',
  ]) {
    assert.equal(normal(text).ok, false, JSON.stringify(text));
    assert.ok(normal(text).errors.length);
  }
  const cafe = normal('café');
  assert.equal(cafe.errors[0].sourcePosition, 4);
  assert.equal(cafe.errors[0].code, 'unregistered-letter');
  assert.equal(normal('1, !').errors[0].code, 'empty-message');
  assert.equal(normal('').ok, false);
});

test('Greek uses only specified case and acute/diaeresis normalization', () => {
  const result = normal('άλφα ς ΐ', greek);
  assert.equal(result.ok, true);
  assert.equal(result.text, 'ΑΛΦΑΣΙ');
  assert.ok(result.transformations.some((x) => x.kind === 'greek-marks'));
  assert.equal(normal('ι\u0308\u0301', greek).text, 'Ι');
  for (const text of ['ᾳ', 'ἁ', 'ὰ', 'Ａ', 'ϐ']) assert.equal(normal(text, greek).ok, false, text);
  assert.equal(C.buildRoute(normal('ΑΛΛΑ', greek).tokens, greek).length, 5);
});

test('custom symbols preserve case, width, registered numbers, punctuation and emoji', () => {
  const symbols = ['A', 'a', 'Ａ', '1', '。', 'あ', '👩‍💻', 'é', '○'];
  const disk = C.createDisk('custom', symbols);
  const result = normal('AaＡ1。あ👩‍💻e\u0301○', disk);
  assert.equal(result.ok, true);
  assert.deepEqual(result.tokens, symbols);
  assert.ok(result.transformations.some((x) => x.kind === 'nfc'));
  assert.equal(result.removals.length, 0);
  const route = C.buildRoute(['○', '○'], disk);
  assert.deepEqual(
    route.map((x) => x.holeId),
    [8, -1, 8],
  );
  assert.deepEqual(C.collectRoute(route, disk), ['○', '○']);
});

test('custom registration validates NFC duplicates, one grapheme and visibility', () => {
  assert.throws(() => C.createDisk('custom', ['é', 'e\u0301']), /unique/);
  for (const symbol of [
    '',
    'AB',
    ' ',
    '\n',
    '\u001a',
    '\u200d',
    '\u0301',
    '\ud800',
    'A\u202e',
    '\u3164',
    'A' + '\u0301'.repeat(33),
  ]) {
    assert.equal(
      C.validateDisk({ mode: 'custom', symbols: [symbol], order: [symbol] }).ok,
      false,
      JSON.stringify(symbol),
    );
  }
  assert.equal(C.createDisk('custom', ['A\u200c']).symbols[0], 'A\u200c');
  assert.throws(() => C.createDisk('latin', ['A']), /canonical/);
  assert.throws(() => C.createDisk('custom', ['A', 'B'], ['A', 'A']), /exactly once/);
  const unnormalized = { mode: 'custom', symbols: ['e\u0301'], order: ['e\u0301'] };
  assert.equal(normal('é', unnormalized).ok, true);
  assert.deepEqual(C.collectRoute([0], unnormalized), ['é']);
});

test('no input is silently truncated at the 64/100/199/2000 limits', () => {
  const symbols = Array.from({ length: 64 }, (_, i) => String.fromCodePoint(0x4e00 + i));
  const disk = C.createDisk('custom', symbols);
  assert.equal(disk.order.length, 64);
  assert.throws(() => C.createDisk('custom', symbols.concat('Z')), /1 to 64/);
  const result = normal('A'.repeat(100));
  assert.equal(result.ok, true);
  assert.equal(C.buildRoute(result.tokens, latin).length, 199);
  assert.equal(normal('A'.repeat(101)).tokens.length, 101);
  assert.equal(normal('A'.repeat(101)).ok, false);
  assert.equal(normal(' '.repeat(1999) + 'A').ok, true);
  assert.equal(normal(' '.repeat(2000) + 'A').errors[0].code, 'input-limit');
  assert.equal(C.validateRoute(Array(200).fill(0), latin).ok, false);
  const one = C.createDisk('custom', ['A']);
  assert.equal(C.buildRoute(['A', 'A', 'A'], one).length, 5);
});

test('shift uses canonical A-Z regardless of scrambled hole order', () => {
  const shuffled = C.createDisk('latin', undefined, C.LATIN.slice().reverse());
  const shifted = C.shiftTokens(Array.from('HELLO'), 3);
  assert.equal(shifted.join(''), 'KHOOR');
  const route = C.buildRoute(shifted, shuffled);
  assert.equal(route[0].holeId, 15);
  const collected = C.collectRoute(route, shuffled);
  assert.equal(collected.join(''), 'ROOHK');
  const restored = C.reverseTokens(collected);
  assert.equal(restored.join(''), 'KHOOR');
  assert.equal(C.shiftTokens(restored, -3).join(''), 'HELLO');
  assert.deepEqual(C.shiftTokens(['A', 'Z'], 26), ['A', 'Z']);
  assert.throws(() => C.shiftTokens(['α'], 3), /A-Z/);
  assert.throws(() => C.shiftTokens(['A'], 1.1), /integer/);
});

test('joined-string safety detects changing grapheme/NFC boundaries before export', () => {
  const regional = ['🇦', '🇧'];
  assert.equal(C.createDisk('custom', regional).symbols.length, 2);
  assert.equal(C.safeJoin(regional).ok, false);
  assert.equal(C.safeJoin(['ᄀ', 'ᅡ']).reason, 'normalization-boundary');
  const original = ['ᅡ', 'ᄀ'];
  assert.equal(C.safeJoin(original).ok, true);
  assert.equal(C.safeJoin(C.reverseTokens(original)).ok, false);
  assert.equal(C.safeJoin(['👩‍💻', 'é', 'A']).ok, true);
  assert.deepEqual(C.reverseTokens(['👩‍💻', 'é']), ['é', '👩‍💻']);
});

test('mapping round trip is strict, does not import text, and preserves token arrays', () => {
  const disk = C.createDisk('custom', ['é', '👩‍💻', 'A'], ['A', 'é', '👩‍💻']);
  const json = C.exportMapping(disk);
  assert.deepEqual(C.importMapping(json).disk, disk);
  const base = JSON.parse(json);
  for (const patch of [
    { version: 2 },
    { direction: 'counterclockwise' },
    { referenceHole: 2 },
    { plaintext: 'HELLO' },
    { order: ['A', 'A', 'é'] },
    { symbols: ['e\u0301', '👩‍💻', 'A'] },
    { order: ['AB', 'é', '👩‍💻'] },
  ]) {
    assert.equal(
      C.importMapping(JSON.stringify(Object.assign({}, base, patch))).ok,
      false,
      JSON.stringify(patch),
    );
  }
  assert.equal(C.importMapping('{').ok, false);
  assert.equal(C.importMapping('null').ok, false);
  assert.equal(C.importMapping(' '.repeat(30001)).ok, false);
});

test('malformed imported routes cannot create fake letters or auxiliary steps', () => {
  for (const route of [
    [],
    [-1, 0],
    [0, -1],
    [0, -1, 1],
    [0, 0],
    [0, -1, -1, 0],
    [26],
    [0.5],
    ['0'],
    [null],
  ]) {
    assert.equal(C.validateRoute(route, latin).ok, false, JSON.stringify(route));
  }
  assert.equal(C.validateRoute([0, -1, 0], latin).ok, true);
  assert.throws(() => C.collectRoute([0], latin, 2), /outside/);
  assert.throws(() => C.collectRoute([0, 0], latin), /auxiliary/);
});

test('classic browser export and Segmenter fallback keep presets usable, disable custom', () => {
  const source = fs.readFileSync(require.resolve('../core.js'), 'utf8');
  const context = vm.createContext({ Intl: {} });
  vm.runInContext(source, context);
  const fallback = context.AeneasCore;
  assert.equal(fallback.hasSegmenter, false);
  const disk = fallback.createDisk('greek');
  assert.equal(fallback.normalizeInput('άλφα ς ΐ', disk).text, 'ΑΛΦΑΣΙ');
  assert.equal(fallback.normalizeInput('ᾳ', disk).ok, false);
  assert.equal(fallback.normalizeInput('Hello, 2026!', fallback.createDisk()).text, 'HELLO');
  assert.throws(() => fallback.createDisk('custom', ['A']), /Intl.Segmenter/);
});
