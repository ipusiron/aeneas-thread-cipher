'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const disk = require('../disk.js');
const mapping = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const route = [7, 4, 11, -1, 11, 14];
const frame = (count, transition, extra = {}) =>
  disk.frame({ mapping, route, count, transition, ...extra }, 320, 320);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} differs from ${b}`);

test('every add/remove starts and ends at the matching stable geometry', () => {
  for (let low = 0; low < route.length; low++) {
    for (const [from, to] of [
      [low, low + 1],
      [low + 1, low],
    ]) {
      for (const progress of [0, 1]) {
        const actual = frame(from, { from, to, progress });
        const expected = frame(progress ? to : from);
        assert.deepEqual(actual.paths, expected.paths);
        assert.deepEqual(actual.freeEnd, expected.freeEnd);
        assert.equal(actual.committedCount, from);
      }
    }
  }
});

test('removal reverses identical physical schematic geometry at every fraction', () => {
  for (let low = 0; low < route.length; low++) {
    for (const progress of [0.1, 0.4, 0.6, 0.7, 0.8, 0.9]) {
      const added = frame(low, { from: low, to: low + 1, progress });
      const removed = frame(low + 1, { from: low + 1, to: low, progress: 1 - progress });
      near(added.freeEnd.x, removed.freeEnd.x);
      near(added.freeEnd.y, removed.freeEnd.y);
      near(added.freeEnd.size, removed.freeEnd.size);
      assert.equal(added.freeEnd.face, removed.freeEnd.face);
      assert.equal(added.phase, removed.phase);
    }
  }
});

test('tip approaches, disappears inside hole, and emerges on opposite face', () => {
  const from = 2,
    to = 3;
  const approach = frame(from, { from, to, progress: 0.3 });
  const entering = frame(from, { from, to, progress: 0.64 });
  const inside = frame(from, { from, to, progress: 0.7 });
  const emerging = frame(from, { from, to, progress: 0.76 });
  const settled = frame(from, { from, to, progress: 0.95 });
  assert.equal(approach.phase, 'approach');
  assert.equal(entering.phase, 'pass');
  assert.equal(entering.freeEnd.face, 0);
  near(inside.freeEnd.size, 0);
  assert.equal(emerging.freeEnd.face, 1);
  assert.equal(settled.phase, 'settle');
  for (const value of [approach, entering, inside, emerging, settled])
    assert.equal(value.committedCount, from);
});

test('thread terminals are distinct after the first hole and disappear after final removal', () => {
  const first = frame(1);
  assert.ok(Math.hypot(first.start.x - first.freeEnd.x, first.start.y - first.freeEnd.y) > 15);
  assert.equal(frame(1, { from: 1, to: 0, progress: 1 }).hasThread, false);
  assert.equal(frame(0).hasThread, false);
});

test('auxiliary crossing flips the face and is never a new letter', () => {
  const auxiliary = frame(3, { from: 3, to: 4, progress: 0.9 });
  assert.equal(auxiliary.activeHole, -1);
  assert.equal(auxiliary.freeEnd.face, 0);
  assert.equal(auxiliary.committedCount, 3);
  assert.deepEqual(
    frame(6)
      .paths.filter((p) => p.type === 'fixed')
      .map((p) => p.face),
    [0, 1, 0, 1, 0, 1],
  );
});

test('back view mirrors positions, preserves hole identity and changes visible face', () => {
  const front = frame(3, { from: 3, to: 4, progress: 0.44 });
  const back = frame(3, { from: 3, to: 4, progress: 0.44 }, { back: true });
  assert.equal(back.activeHole, front.activeHole);
  assert.equal(back.freeEnd.face, front.freeEnd.face);
  assert.equal(back.visibleFace, 1);
  for (let i = 0; i < mapping.length; i++) {
    near(front.holes[i].x + back.holes[i].x, 320);
    near(front.holes[i].y, back.holes[i].y);
  }
  near(front.freeEnd.x + back.freeEnd.x, 320);
  near(front.freeEnd.y, back.freeEnd.y);
});

test('inputs remain immutable and invalid transition jumps are rejected', () => {
  const state = {
    mapping: [...mapping],
    route: [...route],
    count: 2,
    transition: { from: 2, to: 3, progress: 0.6 },
  };
  const before = JSON.stringify(state);
  disk.frame(state);
  assert.equal(JSON.stringify(state), before);
  assert.throws(() => frame(2, { from: 2, to: 4, progress: 0.2 }), RangeError);
  assert.throws(() => frame(2, { from: 1, to: 2, progress: 0.2 }), RangeError);
});

test('user selection is independent of route progress, labels and viewing side', () => {
  for (const back of [false, true]) {
    for (const labels of [false, true]) {
      const selected = frame(3, null, { selected: 20, back, labels });
      assert.equal(selected.selectedHole, 20);
      assert.equal(selected.activeHole, 11);
      assert.equal(selected.committedCount, 3);
      assert.equal(selected.labels, labels);
    }
  }
  assert.equal(frame(3, null, { selected: 99 }).selectedHole, null);
});

test('one hole with 100 repetitions stays finite throughout 199 steps', () => {
  const longRoute = Array.from({ length: 199 }, (_, i) => (i % 2 ? -1 : 0));
  for (const back of [false, true]) {
    for (const count of [0, 1, 98, 198]) {
      const f = disk.frame(
        {
          mapping: ['A'],
          route: longRoute,
          count,
          back,
          transition: { from: count, to: count + 1, progress: 0.68 },
        },
        240,
        240,
      );
      for (const path of f.paths) {
        for (const p of [path.from, path.to, path.control].filter(Boolean)) {
          assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
        }
      }
    }
  }
});
