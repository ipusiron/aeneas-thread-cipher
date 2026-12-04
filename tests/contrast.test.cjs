'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '../style.css'), 'utf8');
function variables(block) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+)\s*:\s*(#[a-f\d]+)/gi)].map((m) => [m[1], m[2]]),
  );
}
function luminance(hex) {
  let raw = hex.slice(1);
  if (raw.length === 3) raw = [...raw].map((c) => c + c).join('');
  const values = raw
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}
function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
const light = variables(css.match(/:root\s*\{([^}]+)\}/)[1]);
const dark = {
  ...light,
  ...variables(css.match(/:root\[data-theme\s*=\s*["']?dark["']?\]\s*\{([^}]+)\}/)[1]),
};
for (const [theme, colors] of Object.entries({ light, dark })) {
  test(`${theme}: text, controls and focus indicators contrast with their backgrounds`, () => {
    const pairs = [];
    for (const background of ['bg', 'surface', 'soft', 'panel']) {
      for (const foreground of ['text', 'muted', 'accent', 'error'])
        pairs.push([foreground, background, 4.5]);
      for (const foreground of ['line', 'focus']) pairs.push([foreground, background, 3]);
    }
    pairs.push(['accent-text', 'accent', 4.5]);
    for (const [fg, bg, minimum] of pairs) {
      const ratio = contrast(colors[fg], colors[bg]);
      assert.ok(ratio >= minimum, `${theme} ${fg}/${bg}: ${ratio.toFixed(2)} < ${minimum}`);
    }
  });
}
