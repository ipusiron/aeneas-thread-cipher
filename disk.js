/* Aeneas Thread Cipher: schematic geometry, not a rope-physics simulation. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AeneasDisk = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const AUX = -1;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const point = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
  const ease = (t) => t * t * (3 - 2 * t);
  const quadratic = (a, b, c, t) => ({
    x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
    y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
  });

  function geometry(mapping, width, height, back) {
    const cx = width / 2;
    const cy = (height - 30) / 2;
    const radius = Math.max(30, Math.min(width / 2 - 30, (height - 44) / 2 - 13));
    const mirror = back ? -1 : 1;
    const holes = mapping.map((symbol, id) => {
      const angle = -Math.PI / 2 + (id * 2 * Math.PI) / mapping.length;
      return {
        id,
        symbol,
        angle,
        x: cx + mirror * Math.cos(angle) * radius * 0.79,
        y: cy + Math.sin(angle) * radius * 0.79,
        labelX: cx + mirror * Math.cos(angle) * (radius + 13),
        labelY: cy + Math.sin(angle) * (radius + 13),
      };
    });
    const auxiliary = { id: AUX, symbol: '', x: cx, y: cy, angle: 0 };
    function hole(id) {
      return id === AUX ? auxiliary : holes[id];
    }
    function tail(id, order) {
      const p = hole(id);
      // Exit tails point inwards, avoiding the external character labels.
      // An auxiliary-hole tail points down and right instead.
      const angle = id === AUX ? 0.72 : p.angle + Math.PI;
      const length = Math.min(29, radius * 0.24);
      const side = order % 2 ? 1 : -1;
      return {
        x: p.x + mirror * (Math.cos(angle) * length - Math.sin(angle) * 9 * side),
        y: p.y + Math.sin(angle) * length + Math.cos(angle) * 9 * side,
      };
    }
    return { width, height, cx, cy, radius, mirror, holes, auxiliary, hole, tail };
  }

  /** Pure frame calculation. Confirmed count is never advanced by interpolation. */
  function frame(state, width = 400, height = width) {
    const mapping = Array.isArray(state.mapping) ? state.mapping.slice() : [];
    const route = Array.isArray(state.route) ? state.route.slice() : [];
    if (route.some((id) => !Number.isInteger(id) || id < AUX || id >= mapping.length)) {
      throw new RangeError('The route contains an unknown hole.');
    }
    const count = clamp(Math.trunc(Number(state.count) || 0), 0, route.length);
    const geo = geometry(mapping, Math.max(160, width), Math.max(160, height), !!state.back);
    const first = route.length ? geo.hole(route[0]) : geo.auxiliary;
    const start = route.length ? geo.tail(route[0], 0) : { x: geo.cx, y: geo.cy };
    const paths = [];
    const addPath = (a, b, face, order, type = 'fixed', control = null) => {
      paths.push({ from: { x: a.x, y: a.y }, to: { x: b.x, y: b.y }, control, face, order, type });
    };
    function fixed(n) {
      for (let i = 0; i < n; i++)
        addPath(i ? geo.hole(route[i - 1]) : start, geo.hole(route[i]), i % 2, i);
    }
    function stable(n) {
      fixed(n);
      if (!n) return { x: start.x, y: start.y, face: 0, size: 0 };
      const tip = geo.tail(route[n - 1], n);
      addPath(geo.hole(route[n - 1]), tip, n % 2, n, 'tail');
      return { ...tip, face: n % 2, size: 1 };
    }

    let tip,
      phase = 'idle',
      direction = 0,
      activeHole = count ? route[count - 1] : null;
    let passing = false,
      progress = null;
    const transition = state.transition;
    if (transition) {
      const from = transition.from,
        to = transition.to;
      if (
        !Number.isInteger(from) ||
        !Number.isInteger(to) ||
        Math.abs(to - from) !== 1 ||
        from < 0 ||
        to < 0 ||
        from > route.length ||
        to > route.length ||
        from !== count
      ) {
        throw new RangeError(
          'An animated step must start at the confirmed count and cross one hole.',
        );
      }
      direction = to > from ? 1 : -1;
      progress = clamp(Number(transition.progress) || 0, 0, 1);
      const low = Math.min(from, to);
      const q = direction > 0 ? progress : 1 - progress;
      activeHole = route[low];
      if (q <= 0 || q >= 1) {
        tip = stable(q <= 0 ? low : low + 1);
        phase = q <= 0 ? 'approach' : 'settle';
      } else {
        fixed(low);
        const anchor = low ? geo.hole(route[low - 1]) : start;
        const oldTip = low ? geo.tail(route[low - 1], low) : start;
        const target = geo.hole(activeHole);
        const exit = geo.tail(activeHole, low + 1);
        const face = low % 2;
        if (q < 0.58) {
          phase = 'approach';
          const t = ease(q / 0.58);
          const dx = target.x - oldTip.x,
            dy = target.y - oldTip.y;
          const distance = Math.hypot(dx, dy) || 1;
          const bend = Math.min(25, distance * 0.2) * geo.mirror;
          const control = {
            x: (oldTip.x + target.x) / 2 - (dy / distance) * bend,
            y: (oldTip.y + target.y) / 2 + (dx / distance) * bend,
          };
          const end = quadratic(oldTip, control, target, t);
          const curve = {
            x: (anchor.x + end.x) / 2 - (dy / distance) * bend * Math.sin(Math.PI * t),
            y: (anchor.y + end.y) / 2 + (dx / distance) * bend * Math.sin(Math.PI * t),
          };
          addPath(anchor, end, face, low, 'moving', curve);
          tip = { ...end, face, size: low ? 1 : Math.min(1, q / 0.1) };
        } else if (q < 0.82) {
          phase = 'pass';
          passing = true;
          addPath(anchor, target, face, low, 'moving');
          const t = (q - 0.58) / 0.24;
          // The tip enters the hole, disappears at the middle, then emerges on
          // the other face. The remaining path is already attached to the hole.
          const exitT = t < 0.5 ? 0 : (t - 0.5) * 0.5;
          const end = point(target, exit, exitT);
          if (t >= 0.5) addPath(target, end, 1 - face, low + 1, 'tail');
          tip = { ...end, face: t < 0.5 ? face : 1 - face, size: Math.abs(1 - 2 * t) };
        } else {
          phase = 'settle';
          addPath(anchor, target, face, low, 'fixed');
          const t = 0.25 + 0.75 * ease((q - 0.82) / 0.18);
          const end = point(target, exit, t);
          addPath(target, end, 1 - face, low + 1, 'tail');
          tip = { ...end, face: 1 - face, size: 1 };
        }
      }
    } else tip = stable(count);
    const visibleFace = state.back ? 1 : 0;
    const selectedHole =
      Number.isInteger(state.selected) && state.selected >= AUX && state.selected < mapping.length
        ? state.selected
        : null;
    return {
      ...geo,
      paths,
      start,
      freeEnd: tip,
      first,
      mapping,
      route,
      committedCount: count,
      direction,
      progress,
      phase,
      passing,
      activeHole,
      visibleFace,
      selectedHole,
      labels: state.labels !== false,
      lang: state.lang === 'en' ? 'en' : 'ja',
      hasThread: paths.length > 0,
      transition: transition ? { ...transition } : null,
    };
  }

  function create(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function')
      throw new TypeError('A canvas is required.');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available.');
    let last = null;
    function draw(state) {
      const bounds = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : {};
      const width = canvas.clientWidth || bounds.width || 400;
      const height = canvas.clientHeight || bounds.height || width;
      const dpr = clamp(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, 1, 3);
      if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr);
      if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      last = frame(state, width, height);
      paint(ctx, last, !!state.dark);
      return last;
    }
    return { draw, getFrame: () => last };
  }

  function paint(ctx, f, dark) {
    const c = dark
      ? {
          text: '#f2eada',
          muted: '#bec8cc',
          disk: '#393c38',
          rim: '#90988c',
          hole: '#111a21',
          thread: '#ffbe70',
          far: '#90b5ca',
          halo: '#393c38',
          active: '#5de1c5',
          selected: '#d0b2ff',
          panel: '#172630',
        }
      : {
          text: '#193b43',
          muted: '#526b74',
          disk: '#f6eedc',
          rim: '#c8b990',
          hole: '#263e46',
          thread: '#b54a19',
          far: '#56798a',
          halo: '#f6eedc',
          active: '#087b72',
          selected: '#7953a8',
          panel: '#ffffff',
        };
    const en = f.lang === 'en';
    function circle(x, y, r, fill, stroke, lineWidth = 1) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    }
    function text(value, x, y, color = c.text, fontSize = 14, weight = 500, backed = false) {
      ctx.font = weight + ' ' + fontSize + 'px Meiryo, "Yu Gothic", sans-serif';
      if (backed) {
        // Role labels sit over the schematic. Mask only the small area beneath
        // their glyphs so a crossing thread cannot be mistaken for part of a letter.
        const labelWidth = ctx.measureText(String(value)).width;
        ctx.fillStyle = c.disk;
        ctx.fillRect(x - labelWidth / 2 - 2, y - fontSize / 2 - 2, labelWidth + 4, fontSize + 4);
      }
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(value), x, y);
    }
    function stroke(path, color, thickness, dashed) {
      ctx.beginPath();
      ctx.moveTo(path.from.x, path.from.y);
      if (path.control) ctx.quadraticCurveTo(path.control.x, path.control.y, path.to.x, path.to.y);
      else ctx.lineTo(path.to.x, path.to.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash(dashed ? [5, 5] : []);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    circle(f.cx, f.cy + 4, f.radius, dark ? '#222d30' : '#e1d7bf');
    circle(f.cx, f.cy, f.radius, c.disk, c.rim, 2);
    circle(f.cx, f.cy, f.radius * 0.94, null, dark ? '#53594c' : '#e8ddc4', 1);
    // Opposite-face dashes remain visible as a teaching convention, as though
    // looking through the disk. Later same-face strokes cover earlier ones.
    for (const face of [1 - f.visibleFace, f.visibleFace]) {
      for (const path of f.paths.filter((p) => p.face === face)) {
        const far = face !== f.visibleFace;
        // The halo produces a gap beneath a crossing on the same surface.
        stroke(path, c.halo, far ? 5.5 : 8, far);
        stroke(path, far ? c.far : c.thread, far ? 2 : 3.6, far);
        if (!far) stroke(path, dark ? '#ffd499' : '#f5b583', 0.8, false);
      }
    }
    const current = f.activeHole;
    for (const hole of [...f.holes, f.auxiliary]) {
      if (hole.id === f.selectedHole) {
        // A square denotes a user-selected hole; the moving/current hole uses
        // a ring, so the two roles remain distinguishable without colour.
        ctx.strokeStyle = c.selected;
        ctx.lineWidth = 2;
        const side = hole.id === current ? 15 : 11;
        ctx.strokeRect(hole.x - side, hole.y - side, side * 2, side * 2);
      }
      if (hole.id === current) {
        circle(hole.x, hole.y, f.passing ? 12 : 9.5, null, c.active, 2.5);
      }
      circle(
        hole.x,
        hole.y,
        hole.id === AUX ? 5 : f.mapping.length > 32 ? 2.6 : 4,
        c.hole,
        c.disk,
        1,
      );
    }
    // Draw the emerging free tail and moving tip above the hole rim. The fixed
    // line still ends in the hole, rather than seeming to pass over it.
    const tail = f.paths.find((p) => p.type === 'tail');
    if (tail)
      stroke(tail, tail.face === f.visibleFace ? c.thread : c.far, 3, tail.face !== f.visibleFace);
    if (f.hasThread && f.freeEnd.size > 0.03) {
      const tip = f.freeEnd;
      circle(
        tip.x,
        tip.y,
        4.5 * tip.size,
        tip.face === f.visibleFace ? c.thread : c.far,
        c.panel,
        1.5,
      );
    }
    for (const hole of f.holes) {
      const dense = f.mapping.length > 32;
      const selected = hole.id === f.selectedHole;
      if (dense && hole.id % 4 !== 0 && hole.id !== current && !selected) continue;
      let label =
        !f.labels || (dense && hole.id !== current && !selected)
          ? String(hole.id + 1)
          : hole.symbol;
      ctx.font = '600 14px Meiryo, "Yu Gothic", sans-serif';
      // A long emoji grapheme must not force a tiny font or cover neighbours.
      // Its complete text remains in the external mapping/current-step UI.
      if (ctx.measureText(label).width > Math.max(30, f.radius * 0.24)) label = String(hole.id + 1);
      text(
        label,
        hole.labelX,
        hole.labelY,
        hole.id === current ? c.active : selected ? c.selected : c.text,
        14,
        hole.id === current || selected ? 700 : 500,
      );
    }
    // Auxiliary is a role label, not an alphabet symbol: it remains on labels OFF.
    text(en ? 'AUX' : '補助穴', f.cx, f.cy + 21, c.muted, 14, 500, true);
    if (f.hasThread) {
      const startY = clamp(f.start.y - 13, 18, f.height - 42);
      text(en ? 'S' : '始', f.start.x, startY, c.text, 14, 700, true);
      const end = f.freeEnd;
      if (end.size > 0.2) {
        const dx = end.x - f.start.x,
          dy = end.y - f.start.y;
        const offset = Math.hypot(dx, dy) < 26 ? 17 : -15;
        const endY = clamp(end.y + offset, 18, f.height - 42);
        text(en ? 'E' : '端', end.x, endY, c.thread, 14, 700, true);
      }
    }
    const legendY = f.height - 12;
    const left = Math.max(12, f.width / 2 - (en ? 125 : 135));
    stroke(
      { from: { x: left, y: legendY }, to: { x: left + 24, y: legendY } },
      c.thread,
      3.2,
      false,
    );
    text(en ? 'Near face' : '見ている面', left + (en ? 68 : 67), legendY, c.muted, 14);
    const right = f.width / 2 + 10;
    stroke({ from: { x: right, y: legendY }, to: { x: right + 24, y: legendY } }, c.far, 2, true);
    text(en ? 'Far face' : '反対の面', right + (en ? 62 : 62), legendY, c.muted, 14);
  }
  return { AUX, create, frame };
});
