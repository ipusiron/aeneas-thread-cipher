'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const root = path.join(__dirname, '..');
const docs = ['README.md', 'README.en.md'].map((name) =>
  fs.readFileSync(path.join(root, name), 'utf8'),
);

test('both READMEs contain seven independently checked examples', () => {
  const latin = C.createDisk('latin');
  const cases = [
    { input: 'HELLO', disk: latin, prepared: 'HELLO', steps: 6, collected: 'OLLEH' },
    { input: 'AA', disk: latin, prepared: 'AA', steps: 3, collected: 'AA' },
    { input: 'ABA', disk: latin, prepared: 'ABA', steps: 3, collected: 'ABA' },
    { input: 'A-1A', disk: latin, prepared: 'AA', steps: 3, collected: 'AA' },
    {
      input: 'HELLO',
      disk: C.createDisk('custom', [...'HELO']),
      prepared: 'HELLO',
      steps: 6,
      collected: 'OLLEH',
    },
    { input: 'ΑΛΛΑ', disk: C.createDisk('greek'), prepared: 'ΑΛΛΑ', steps: 5, collected: 'ΑΛΛΑ' },
    { input: 'HELLO', disk: latin, prepared: 'HELLO', key: 3, steps: 6, collected: 'ROOHK' },
  ];
  assert.equal(cases.length, 7);
  for (const example of cases) {
    const normalized = C.normalizeInput(example.input, example.disk);
    assert.equal(normalized.text, example.prepared);
    const tokens = example.key ? C.shiftTokens(normalized.tokens, example.key) : normalized.tokens;
    const route = C.buildRoute(tokens, example.disk);
    assert.equal(route.length, example.steps);
    const collected = C.collectRoute(route, example.disk);
    assert.equal(collected.join(''), example.collected);
    const reversed = C.reverseTokens(collected);
    const restored = example.key ? C.shiftTokens(reversed, -example.key) : reversed;
    assert.equal(restored.join(''), example.prepared);
    for (const doc of docs) {
      assert.ok(doc.includes(example.input), example.input);
      assert.ok(doc.includes(example.collected), example.collected);
    }
  }
  assert.equal(C.normalizeInput('A-1A', latin).counts.digit, 1);
  assert.equal(C.normalizeInput('A-1A', latin).counts.symbol, 1);
});

test('the six-row process tables match the computed basic and shifted sequences', () => {
  const latin = C.createDisk('latin');
  const plain = [...'HELLO'];
  const shifted = C.shiftTokens(plain, 3);
  const routes = [plain, shifted].map((tokens) => C.buildRoute(tokens, latin));
  const collected = routes.map((route) => C.collectRoute(route, latin).join(''));
  const pairs = [
    ['HELLO', 'HELLO'],
    ['HELLO', shifted.join('')],
    [String(routes[0].length), String(routes[1].length)],
    collected,
    [C.reverseTokens([...collected[0]]).join(''), C.reverseTokens([...collected[1]]).join('')],
  ];
  for (const doc of docs) {
    const rows = doc
      .split(/\r?\n/)
      .filter((line) => /^\| [^|]+ \| (HELLO|6|OLLEH|不要|Not needed) \|/.test(line));
    assert.equal(rows.length, 6);
    pairs.forEach((pair, i) =>
      assert.deepEqual(
        rows[i]
          .split('|')
          .slice(2, 4)
          .map((x) => x.trim()),
        pair,
      ),
    );
    assert.equal(rows[5].split('|')[3].trim(), C.shiftTokens(shifted, -3).join(''));
  }
});

test('README metadata, local links, screenshots and directory inventories are complete', () => {
  {
    const doc = docs[0];
    assert.match(doc, /id: day132/);
    assert.match(doc, /slug: aeneas-thread-cipher/);
    assert.match(doc, /repo_url: "https:\/\/github.com\/ipusiron\/aeneas-thread-cipher"/);
    assert.match(doc, /demo_url: "https:\/\/ipusiron.github.io\/aeneas-thread-cipher\/"/);
    assert.match(doc, /hub: true/);
    for (const key of ['category_ja', 'category_en', 'tags'])
      assert.match(doc, new RegExp(`${key}:\\r?\\n  - `));
  }
  for (const doc of docs) {
    for (const [, target] of doc.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:|^#/.test(target)) continue;
      assert.ok(fs.existsSync(path.join(root, target.split('#')[0])), target);
    }
    const tree = doc
      .match(/```text\r?\n([\s\S]*?)```/)[1]
      .trim()
      .split(/\r?\n/);
    assert.ok(tree.length > 20);
    for (const line of tree) assert.match(line, / # \S/, line);
    const walk = (directory) =>
      fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        if (entry.name === '.git' || entry.name === 'node_modules') return [];
        return entry.isDirectory() ? walk(path.join(directory, entry.name)) : [entry.name];
      });
    for (const name of walk(root))
      assert.ok(
        tree.some((line) => line.includes(name)),
        `Missing from tree: ${name}`,
      );
  }
  assert.equal((docs[0].match(/^## /gm) || []).length, (docs[1].match(/^## /gm) || []).length);
});
