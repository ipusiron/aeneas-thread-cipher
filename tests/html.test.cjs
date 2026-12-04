'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('static entry keeps the offline CSP and declares only local scripts', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)[1];
  for (const rule of [
    "default-src 'none'",
    "script-src 'self'",
    "connect-src 'none'",
    "base-uri 'none'",
  ]) {
    assert.ok(csp.includes(rule), rule);
  }
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|frame-ancestors/);
  assert.match(html, /name="referrer" content="no-referrer"/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /rel="icon"/);
  assert.doesNotMatch(html, /\son\w+\s*=|\sstyle\s*=/i);
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"\s+defer><\/script>/g)];
  assert.equal(scripts.length, 5);
  for (const [, file] of scripts) {
    assert.ok(!file.includes('://'));
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
  assert.equal((html.match(/<script/g) || []).length, scripts.length);
  assert.match(
    html,
    /<noscript>[\s\S]*target="_blank" rel="noopener noreferrer"[\s\S]*<\/noscript>/,
  );
  for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card']) {
    assert.ok(html.includes(`"${key}"`), key);
  }
});
