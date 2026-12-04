/* Aeneas Thread Cipher: pure, dependency-free educational cipher engine.
 * UMD: AeneasCore in the browser; module.exports in Node.
 * Disk: { mode, symbols: canonical tokens, order: hole-position -> token }.
 * Hole IDs and step indices are zero-based; AUX = -1. Error sourcePosition is
 * one-based grapheme position and index is the original UTF-16 input offset.
 * normalizeInput does not throw for invalid input. Its candidate tokens may
 * be displayed on error, but callers MUST require ok before recording them.
 * createDisk/buildRoute/shiftTokens/exportMapping throw on invalid arguments.
 * validateDisk/importMapping/validateRoute return { ok, errors, ... } instead.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AeneasCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LATIN = Object.freeze(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
  const GREEK = Object.freeze(Array.from('ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'));
  const AUX = -1;
  const LIMITS = Object.freeze({
    holes: 64,
    tokens: 100,
    steps: 199,
    inputUnits: 2000,
    tokenCodePoints: 32,
    mappingUnits: 30000,
  });
  const segmenter =
    typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      : null;
  const hasSegmenter = Boolean(segmenter);
  const alphaOrMark = /[\p{Alphabetic}\p{M}]/u;
  const visibleBase = /[\p{L}\p{N}\p{P}\p{S}]/u;
  const greekLower = Array.from('αβγδεζηθικλμνξοπρστυφχψω');
  const greekMap = new Map(GREEK.map((s, i) => [greekLower[i], s]));
  GREEK.forEach((s) => greekMap.set(s, s));
  greekMap.set('ς', 'Σ');

  function issue(code, message, extra) {
    return Object.assign({ code, message }, extra || {});
  }
  function fail(errors) {
    const error = new Error(errors[0].message);
    error.code = errors[0].code;
    error.errors = errors;
    throw error;
  }
  function equalTokens(a, b) {
    return a.length === b.length && a.every((x, i) => x === b[i]);
  }

  // The fallback is intentionally restricted to the two documented presets.
  // It groups a base with following marks to preserve their validation; it is
  // NOT exposed as a general Unicode grapheme segmenter.
  function entries(text) {
    if (segmenter)
      return Array.from(segmenter.segment(text), (x) => ({ segment: x.segment, index: x.index }));
    const out = [];
    let offset = 0;
    for (const cp of text) {
      if (/\p{M}/u.test(cp) && out.length) out[out.length - 1].segment += cp;
      else if (cp === '\n' && out.length && out[out.length - 1].segment === '\r')
        out[out.length - 1].segment += cp;
      else out.push({ segment: cp, index: offset });
      offset += cp.length;
    }
    return out;
  }
  function splitGraphemes(text) {
    if (!segmenter)
      fail([issue('segmenter-unavailable', 'Custom Unicode characters require Intl.Segmenter.')]);
    if (typeof text !== 'string') fail([issue('input-type', 'Input must be a string.')]);
    return entries(text).map((x) => x.segment);
  }
  function invalidCharacter(token, allowTextWhitespace) {
    for (const cp of token) {
      const n = cp.codePointAt(0);
      if (n >= 0xd800 && n <= 0xdfff) return 'unpaired-surrogate';
      if (/\p{Cc}/u.test(cp)) {
        if (allowTextWhitespace && /[\t\n\r]/.test(cp)) continue;
        return 'control-character';
      }
      const variation = (n >= 0xfe00 && n <= 0xfe0f) || (n >= 0xe0100 && n <= 0xe01ef);
      const joiner = n === 0x200c || n === 0x200d;
      if (
        (/\p{Cf}/u.test(cp) || /\p{Default_Ignorable_Code_Point}/u.test(cp)) &&
        !variation &&
        !joiner
      )
        return 'invisible-control';
    }
    if (!visibleBase.test(token) && /[\p{M}\u200c\u200d]/u.test(token))
      return 'missing-visible-base';
    return null;
  }
  function validateSymbol(token, requireNFC) {
    if (typeof token !== 'string' || !token)
      return issue('symbol-type', 'Each hole must contain one visible character.');
    if (Array.from(token).length > LIMITS.tokenCodePoints)
      return issue('symbol-too-long', 'A character may contain at most 32 code points.');
    const unsafe = invalidCharacter(token, false);
    if (unsafe)
      return issue(unsafe, 'This character contains an unsupported control or invisible sequence.');
    if (!visibleBase.test(token) || /\s/u.test(token))
      return issue('symbol-invisible', 'Whitespace-only or invisible characters cannot be holes.');
    if (requireNFC && token.normalize('NFC') !== token)
      return issue('symbol-not-nfc', 'Imported characters must already be NFC-normalized.');
    if (segmenter && entries(token).length !== 1)
      return issue('symbol-grapheme', 'Each hole must contain exactly one grapheme.');
    return null;
  }
  function validateDisk(candidate, options) {
    const errors = [];
    const strict = Boolean(options && options.strict);
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate))
      return { ok: false, errors: [issue('disk-type', 'A disk object is required.')] };
    const mode = candidate.mode;
    if (!['latin', 'greek', 'custom'].includes(mode))
      errors.push(issue('disk-mode', 'Unknown disk mode.'));
    if (mode === 'custom' && !segmenter)
      errors.push(
        issue('segmenter-unavailable', 'Custom Unicode characters require Intl.Segmenter.'),
      );
    const source = candidate.symbols;
    const placement = candidate.order === undefined ? source : candidate.order;
    if (!Array.isArray(source) || !Array.isArray(placement))
      return {
        ok: false,
        errors: errors.concat(issue('disk-arrays', 'Symbols and hole order must be arrays.')),
      };
    if (source.length < 1 || source.length > LIMITS.holes)
      errors.push(issue('hole-limit', 'A disk must have 1 to 64 character holes.'));
    if (source.length !== placement.length)
      errors.push(
        issue('order-length', 'Hole order must contain every registered character once.'),
      );
    if (source.length > LIMITS.holes || placement.length > LIMITS.holes)
      return { ok: false, errors };
    const normalize = (list, kind) =>
      list.map((token, i) => {
        const invalid = validateSymbol(token, strict);
        if (invalid) errors.push(Object.assign(invalid, { collection: kind, index: i, token }));
        return typeof token === 'string' ? token.normalize('NFC') : token;
      });
    const symbols = normalize(source, 'symbols');
    const order = normalize(placement, 'order');
    if (new Set(symbols).size !== symbols.length)
      errors.push(
        issue('duplicate-symbol', 'Registered characters must be unique after NFC normalization.'),
      );
    if (new Set(order).size !== order.length || order.some((x) => !symbols.includes(x)))
      errors.push(
        issue(
          'order-permutation',
          'Hole order must contain every registered character exactly once.',
        ),
      );
    if (mode === 'latin' && !equalTokens(symbols, LATIN))
      errors.push(issue('latin-alphabet', 'The Latin preset requires the canonical A-Z alphabet.'));
    if (mode === 'greek' && !equalTokens(symbols, GREEK))
      errors.push(
        issue('greek-alphabet', 'The Greek preset requires the canonical 24-letter alphabet.'),
      );
    if (
      !segmenter &&
      mode !== 'custom' &&
      symbols.some((x) => !LATIN.includes(x) && !GREEK.includes(x))
    )
      errors.push(
        issue('segmenter-unavailable', 'Only basic preset characters are supported here.'),
      );
    return {
      ok: errors.length === 0,
      errors,
      disk: errors.length ? null : { mode, symbols, order },
    };
  }
  function createDisk(mode, symbols, order) {
    mode = mode || 'latin';
    const base =
      symbols === undefined ? (mode === 'greek' ? GREEK : mode === 'latin' ? LATIN : []) : symbols;
    const result = validateDisk({ mode, symbols: base, order: order === undefined ? base : order });
    if (!result.ok) fail(result.errors);
    return result.disk;
  }
  function safeJoin(tokens) {
    if (!Array.isArray(tokens) || tokens.some((x) => typeof x !== 'string'))
      return { ok: false, text: null, reason: 'invalid-tokens' };
    const text = tokens.join('');
    if (text.normalize('NFC') !== text)
      return { ok: false, text: null, reason: 'normalization-boundary' };
    if (!segmenter) {
      if (!tokens.every((x) => LATIN.includes(x) || GREEK.includes(x)))
        return { ok: false, text: null, reason: 'segmenter-unavailable' };
      return { ok: true, text, reason: null };
    }
    if (
      !equalTokens(
        entries(text).map((x) => x.segment),
        tokens,
      )
    )
      return { ok: false, text: null, reason: 'grapheme-boundary' };
    return { ok: true, text, reason: null };
  }
  function normalizeInput(raw, disk) {
    const result = {
      ok: false,
      raw,
      normalized: '',
      converted: '',
      tokens: [],
      text: null,
      transformations: [],
      removals: [],
      counts: { whitespace: 0, digit: 0, symbol: 0, removed: 0, transformed: 0 },
      errors: [],
      join: null,
      limitedSegmentation: !segmenter,
    };
    const checked = validateDisk(disk);
    if (!checked.ok) {
      result.errors = checked.errors;
      return result;
    }
    disk = checked.disk;
    if (typeof raw !== 'string') {
      result.errors.push(issue('input-type', 'Input must be a string.'));
      return result;
    }
    if (raw.length > LIMITS.inputUnits) {
      result.errors.push(issue('input-limit', 'Input may contain at most 2000 UTF-16 code units.'));
      return result;
    }
    result.normalized = raw.normalize('NFC');
    const converted = [];
    entries(raw).forEach((entry, ordinal) => {
      const location = { index: entry.index, sourcePosition: ordinal + 1, token: entry.segment };
      let token = entry.segment;
      function transform(next, kind) {
        if (next !== token)
          result.transformations.push(Object.assign({ kind, from: token, to: next }, location));
        token = next;
      }
      transform(token.normalize('NFC'), 'nfc');
      const unsafe = invalidCharacter(token, true);
      if (unsafe) {
        result.errors.push(
          issue(unsafe, 'Input contains an unsupported control or invisible sequence.', location),
        );
        converted.push(token);
        return;
      }
      if (Array.from(token).length > LIMITS.tokenCodePoints) {
        result.errors.push(
          issue('symbol-too-long', 'A character may contain at most 32 code points.', location),
        );
        converted.push(token);
        return;
      }
      if (disk.mode !== 'custom')
        transform(
          token.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (x) => String.fromCharCode(x.charCodeAt(0) - 0xfee0)),
          'fullwidth',
        );
      if (disk.mode === 'latin')
        transform(
          token.replace(/[a-z]/g, (x) => x.toUpperCase()),
          'uppercase',
        );
      if (disk.mode === 'greek') {
        const decomposed = Array.from(token.normalize('NFD'));
        if (
          greekMap.has(decomposed[0]) &&
          decomposed.slice(1).every((x) => x === '\u0301' || x === '\u0308')
        ) {
          if (decomposed.length > 1) transform(decomposed[0], 'greek-marks');
          transform(greekMap.get(decomposed[0]), 'greek-uppercase');
        }
      }
      converted.push(token);
      if (disk.symbols.includes(token)) {
        result.tokens.push(token);
        return;
      }
      if (alphaOrMark.test(token)) {
        result.errors.push(
          issue(
            'unregistered-letter',
            'This letter is not registered. Correct it or use a custom disk.',
            Object.assign({}, location, { converted: token }),
          ),
        );
        return;
      }
      const kind = /^\s+$/u.test(token)
        ? 'whitespace'
        : /^\p{N}+$/u.test(token)
          ? 'digit'
          : 'symbol';
      const name =
        token === '\t'
          ? 'tab'
          : /^[\r\n]+$/.test(token)
            ? 'newline'
            : kind === 'whitespace'
              ? 'space'
              : token;
      result.removals.push(Object.assign({ kind, name, converted: token }, location));
      result.counts[kind]++;
    });
    result.converted = converted.join('');
    result.counts.removed = result.removals.length;
    result.counts.transformed = new Set(result.transformations.map((x) => x.index)).size;
    if (!result.tokens.length && !result.errors.length)
      result.errors.push(issue('empty-message', 'There are no characters to record.'));
    if (result.tokens.length > LIMITS.tokens)
      result.errors.push(issue('message-limit', 'A message may contain at most 100 graphemes.'));
    result.join = safeJoin(result.tokens);
    result.text = result.join.ok ? result.join.text : null;
    result.ok = result.errors.length === 0;
    return result;
  }
  function checkedDisk(disk) {
    const checked = validateDisk(disk);
    if (!checked.ok) fail(checked.errors);
    return checked.disk;
  }
  function buildRoute(tokens, disk) {
    disk = checkedDisk(disk);
    if (!Array.isArray(tokens) || !tokens.length || tokens.length > LIMITS.tokens)
      fail([issue('message-limit', 'A message must contain 1 to 100 registered tokens.')]);
    if (tokens.some((x) => !disk.symbols.includes(x)))
      fail([issue('unregistered-letter', 'Every message token must be registered.')]);
    const route = [];
    function append(holeId, tokenIndex) {
      const index = route.length;
      route.push({
        index,
        holeId,
        kind: holeId === AUX ? 'aux' : 'letter',
        symbol: holeId === AUX ? null : disk.order[holeId],
        tokenIndex,
        side: index % 2 ? 'back' : 'front',
      });
    }
    tokens.forEach((token, i) => {
      if (i > 0 && token === tokens[i - 1]) append(AUX, i);
      append(disk.order.indexOf(token), i);
    });
    return route;
  }
  function validateRoute(route, disk) {
    const checked = validateDisk(disk);
    if (!checked.ok) return checked;
    disk = checked.disk;
    if (!Array.isArray(route) || !route.length || route.length > LIMITS.steps)
      return { ok: false, errors: [issue('route-limit', 'A route must contain 1 to 199 steps.')] };
    const ids = route.map((x) => (typeof x === 'number' ? x : x && x.holeId));
    const errors = [];
    ids.forEach((id, index) => {
      if (!Number.isInteger(id) || id < AUX || id >= disk.order.length)
        errors.push(issue('hole-id', 'Unknown hole ID.', { index }));
      if (
        id === AUX &&
        (index === 0 ||
          index === ids.length - 1 ||
          ids[index - 1] === AUX ||
          ids[index - 1] !== ids[index + 1])
      )
        errors.push(
          issue(
            'aux-placement',
            'An auxiliary hole must separate two visits to the same character hole.',
            { index },
          ),
        );
      if (index > 0 && id !== AUX && id === ids[index - 1])
        errors.push(
          issue('missing-aux', 'Repeated character holes require an auxiliary step.', { index }),
        );
    });
    const tokens = ids.filter((x) => x !== AUX).map((id) => disk.order[id]);
    if (tokens.length > LIMITS.tokens)
      errors.push(issue('message-limit', 'The route exceeds 100 message characters.'));
    return { ok: errors.length === 0, errors, holeIds: ids, tokens: errors.length ? [] : tokens };
  }
  function collectRoute(route, disk, removedCount) {
    disk = checkedDisk(disk);
    const checked = validateRoute(route, disk);
    if (!checked.ok) fail(checked.errors);
    if (removedCount === undefined) removedCount = route.length;
    if (!Number.isInteger(removedCount) || removedCount < 0 || removedCount > route.length)
      fail([issue('step-range', 'Removed step count is outside this route.')]);
    return checked.holeIds
      .slice(route.length - removedCount)
      .reverse()
      .filter((x) => x !== AUX)
      .map((id) => disk.order[id]);
  }
  function reverseTokens(tokens) {
    if (!Array.isArray(tokens) || tokens.some((x) => typeof x !== 'string'))
      fail([issue('token-array', 'A token array is required.')]);
    return tokens.slice().reverse();
  }
  function shiftTokens(tokens, key) {
    if (!Array.isArray(tokens) || tokens.some((x) => !LATIN.includes(x)))
      fail([issue('shift-alphabet', 'Shifting is limited to uppercase A-Z.')]);
    if (!Number.isSafeInteger(key))
      fail([issue('shift-key', 'The shift key must be a safe integer.')]);
    const k = ((key % 26) + 26) % 26;
    return tokens.map((x) => LATIN[(LATIN.indexOf(x) + k) % 26]);
  }
  function exportMapping(disk) {
    disk = checkedDisk(disk);
    return JSON.stringify(
      {
        type: 'aeneas-disk',
        version: 1,
        mode: disk.mode,
        symbols: disk.symbols,
        order: disk.order,
        referenceHole: 0,
        direction: 'clockwise',
        inputRule: disk.mode + '-v1',
      },
      null,
      2,
    );
  }
  function importMapping(json) {
    if (typeof json !== 'string' || json.length > LIMITS.mappingUnits)
      return {
        ok: false,
        errors: [issue('mapping-size', 'Mapping JSON is missing or exceeds 30000 UTF-16 units.')],
      };
    let data;
    try {
      data = JSON.parse(json);
    } catch (_) {
      return { ok: false, errors: [issue('mapping-json', 'Invalid mapping JSON.')] };
    }
    if (!data || typeof data !== 'object' || Array.isArray(data))
      return { ok: false, errors: [issue('mapping-format', 'A mapping object is required.')] };
    const keys = [
      'type',
      'version',
      'mode',
      'symbols',
      'order',
      'referenceHole',
      'direction',
      'inputRule',
    ];
    if (
      Object.keys(data).some((x) => !keys.includes(x)) ||
      keys.some((x) => !Object.prototype.hasOwnProperty.call(data, x))
    )
      return {
        ok: false,
        errors: [issue('mapping-fields', 'Unexpected or missing mapping fields.')],
      };
    if (
      data.type !== 'aeneas-disk' ||
      data.version !== 1 ||
      data.referenceHole !== 0 ||
      data.direction !== 'clockwise' ||
      data.inputRule !== data.mode + '-v1'
    )
      return {
        ok: false,
        errors: [issue('mapping-contract', 'Unsupported version, orientation, or input rules.')],
      };
    return validateDisk(data, { strict: true });
  }

  return Object.freeze({
    LATIN,
    GREEK,
    AUX,
    LIMITS,
    hasSegmenter,
    splitGraphemes,
    createDisk,
    validateDisk,
    normalizeInput,
    safeJoin,
    buildRoute,
    validateRoute,
    collectRoute,
    reverseTokens,
    shiftTokens,
    exportMapping,
    importMapping,
  });
});
