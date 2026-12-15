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

// Exercise the page's real event handlers with a small in-memory tree, without a canvas.
function advancedPage(writeText) {
  class Element {
    children = [];
    events = {};
    dataset = {};
    append(item) {
      this.children.push(item);
      item.parent = this;
    }
    remove() {
      this.parent.children = this.parent.children.filter((c) => c !== this);
    }
    replaceChildren(...items) {
      this.children = items;
    }
    addEventListener(name, handler) {
      this.events[name] = handler;
    }
    setAttribute(name, value) {
      this[name] = value;
    }
    find(id) {
      if (this.id === id) return this;
      for (const item of this.children) {
        const found = item.find(id);
        if (found) return found;
      }
    }
    focus() {}
    scrollIntoView() {}
  }
  const app = new Element();
  const get = (id) => (id === 'app' ? app : app.find(id));
  const noop = () => {};
  const document = {
    getElementById: get,
    createElement: () => new Element(),
    createElementNS: () => new Element(),
    createTextNode: (textContent) => Object.assign(new Element(), { textContent }),
    documentElement: new Element(),
    addEventListener: noop,
  };
  require('node:vm').runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), {
    window: {
      location: { search: '?lang=en' },
      AeneasCore: require('../core.js'),
      AeneasDisk: { create: () => ({ draw: noop }) },
      scrollTo: noop,
      addEventListener: noop,
    },
    Node: Element,
    document,
    navigator: { clipboard: { writeText } },
    URLSearchParams,
    matchMedia: () => ({ addEventListener: noop }),
    cancelAnimationFrame: noop,
    scrollX: 0,
    scrollY: 0,
  });
  const click = (id) => get(id).events.click();
  const input = (id, value) => {
    const target = get(id);
    target.value = value;
    target.events.input({ target });
  };
  const text = (id) => get(id).children.map((c) => c.textContent).join('');
  click('tab-advanced');
  return { get, click, input, text };
}

test('a rejected layout can be applied after correcting the original message', () => {
  const { get, click, input, text } = advancedPage();
  input('custom-letters', 'H\nE');
  click('build-custom');
  click('apply-layout');
  assert.match(text('draft-error'), /missing.*L, O/);
  click('language');
  assert.match(text('draft-error'), /ありません.*L・O/);
  click('tab-encrypt');
  input('message-input', 'HE');
  click('tab-advanced');
  assert.ok(!get('draft-error'));
  click('apply-layout');
  assert.match(text('status'), /配置を適用/);
  assert.ok(!get('draft-error'));
  click('language');
  assert.match(text('status'), /Layout applied/);
});

test('editing an import clears its own error without replacing the focused text area', () => {
  const { get, click, input, text } = advancedPage();
  input('mapping-json', '{');
  click('load-mapping');
  assert.match(text('draft-error'), /JSON/);
  input('custom-letters', 'A\nB');
  assert.ok(get('draft-error'));
  const json = get('mapping-json');
  input('mapping-json', '{}');
  assert.ok(!get('draft-error'));
  assert.equal(get('mapping-json'), json);
  input('intake', '123');
  click('apply-intake');
  assert.ok(get('intake-error'));
  const intake = get('intake');
  input('intake', 'TEST');
  assert.equal(get('intake'), intake);
  assert.ok(!get('intake-error'));
  assert.equal(get('advanced-input').value, 'HELLO');
  click('apply-intake');
  assert.equal(get('advanced-input').value, 'TEST');
});

test('copy retry clears old manual text and uses the current language on completion', async () => {
  const requests = [];
  const { get, click, text } = advancedPage(() => new Promise((resolve, reject) => requests.push({ resolve, reject })));
  const first = click('copy-prepared');
  requests[0].reject();
  await first;
  assert.equal(get('copy-fallback').value, 'HELLO');
  const retry = click('copy-prepared');
  assert.ok(!get('copy-fallback'));
  assert.equal(text('status'), '');
  click('language');
  requests[1].resolve();
  await retry;
  assert.equal(text('status'), '文字列をコピーしました。');
  click('language');
  assert.equal(text('status'), 'Text copied.');
});
