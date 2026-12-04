'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('maintained source files stay readable rather than minified', () => {
  const files = [
    'app.js',
    'core.js',
    'disk.js',
    'content.js',
    'diagrams.js',
    'style.css',
    'index.html',
  ];
  files.push(
    ...fs
      .readdirSync(__dirname)
      .filter((x) => x.endsWith('.cjs'))
      .map((x) => `tests/${x}`),
  );
  for (const name of files) {
    const lines = fs.readFileSync(path.join(root, name), 'utf8').split(/\r?\n/);
    const limit = name.endsWith('.html') ? 250 : 160;
    assert.ok(lines.length >= 15, `${name}: unexpectedly compressed`);
    lines.forEach((line, i) =>
      assert.ok([...line].length <= limit, `${name}:${i + 1} exceeds ${limit}`),
    );
  }
});
