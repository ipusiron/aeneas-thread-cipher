/* Aeneas Thread Cipher — browser-local educational tool. */
(() => {
  'use strict';
  const C = window.AeneasCore;
  const D = window.AeneasDisk;
  const root = document.getElementById('app');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const colorQuery = matchMedia('(prefers-color-scheme: dark)');
  const saved = (key, fallback) => {
    try {
      return localStorage.getItem(`aeneas-${key}`) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const requestedLang = new URLSearchParams(window.location.search).get('lang');
  const initialLang = ['ja', 'en'].includes(requestedLang) ? requestedLang : saved('lang', 'ja');
  const state = {
    lang: initialLang === 'en' ? 'en' : 'ja',
    theme: saved('theme', colorQuery.matches ? 'dark' : 'light'),
    labels: saved('labels', 'true') !== 'false',
    animation: true,
    speed: 1,
    tab: 'encrypt',
    back: false,
    selected: -2,
    playing: false,
    running: false,
    open: new Set(),
    disk: C.createDisk('latin'),
    raw: 'HELLO',
    advancedRaw: 'HELLO',
    key: 3,
    source: 'plain',
    draft: null,
    draftCustom: '',
    draftMode: 'latin',
    swapA: 0,
    swapB: 1,
    draftError: null,
    importJson: '',
    intake: '',
    intakeStage: 'plain',
    intakeError: null,
    message: null,
    copyFallback: null,
    copyRevision: 0,
    received: null,
    encoder: null,
    decoder: null,
    advanced: null,
    normalized: null,
    advancedNormalized: null,
  };
  let raf = 0,
    lastTime = null,
    renderer = null;
  const t = (ja, en) => (state.lang === 'ja' ? ja : en);
  // Status messages survive re-renders, including language changes.
  const notice = (ja, en) => ({ ja, en });
  function errorText(e) {
    const messages = {
      'unregistered-letter':
        'この文字に対応する穴がありません。入力を直すか、カスタム円盤に登録してください。',
      'latin-required': '先に円盤を英字26字へ変更してください。',
      'empty-message': '糸に記録する文字がありません。',
      'message-limit': '整理後の文は100文字以下にしてください。',
      'input-limit': '入力が長すぎます。文を短くしてください。',
      'hole-limit': '文字穴は1〜64個にしてください。',
      'duplicate-symbol':
        '同じ文字が重複しています。アクセントの表し方が違っても同じ文字として扱う場合があります。',
      'symbol-type': '各行に1文字を入力してください。空行は文字穴にできません。',
      'symbol-grapheme': '1つの穴には1文字だけを登録してください。',
      'symbol-invisible': '空白や見えない文字だけの穴は作れません。',
      'symbol-too-long': '結合記号が多すぎる文字があります。',
      'segmenter-unavailable':
        'このブラウザーではカスタム文字の区切りを扱えません。標準の円盤を使ってください。',
      'unpaired-surrogate': '壊れた文字データがあります。入力を直してください。',
      'control-character': '使用できない制御文字があります。',
      'invisible-control': '使用できない不可視文字があります。',
      'order-length': '配列には登録したすべての文字を1回ずつ含めてください。',
      'order-permutation': '配列に文字の重複または欠落があります。',
      'mapping-json': 'JSONの形式を読み取れません。コピーした配列を確認してください。',
      'mapping-size': '配列データが空か、長すぎます。',
      'mapping-contract': 'この配列の版や穴の向きには対応していません。',
    };
    const body =
      state.lang === 'ja' ? messages[e.code] || '文字や配列の形式を確認してください。' : e.message;
    return `${e.sourcePosition ? t(`${e.sourcePosition}文字目：`, `Character ${e.sourcePosition}: `) : ''}${body}`;
  }
  function remember(key, value) {
    try {
      localStorage.setItem(`aeneas-${key}`, String(value));
    } catch {
      /* Optional preferences. */
    }
  }
  function node(tag, attrs = {}, ...children) {
    const n = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (key.startsWith('on')) n.addEventListener(key.slice(2), value);
      else if (key === 'class') n.className = value;
      else if (key === 'value') n.value = value;
      else if (key === 'checked' || key === 'disabled') n[key] = value;
      else if (value != null) n.setAttribute(key, String(value));
    }
    for (const child of children.flat(Infinity))
      if (child != null)
        n.append(child instanceof Node ? child : document.createTextNode(String(child)));
    return n;
  }
  const p = (text, cls = '') => node('p', { class: cls }, text);
  const btn = (text, run, id, disabled = false, primary = false) =>
    node(
      'button',
      { type: 'button', id, disabled, class: primary ? 'primary' : '', onclick: run },
      text,
    );
  function themeButton() {
    const dark = state.theme === 'dark';
    const label = dark
      ? t('ライトモードに切り替える', 'Switch to light mode')
      : t('ダークモードに切り替える', 'Switch to dark mode');
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({
      viewBox: '0 0 24 24',
      width: 24,
      height: 24,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    }))
      icon.setAttribute(key, value);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      dark
        ? 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42'
        : 'M20.9 13.1A9 9 0 0 1 10.9 3.1 9 9 0 1 0 20.9 13.1Z',
    );
    icon.append(path);
    return node(
      'button',
      {
        type: 'button',
        id: 'theme',
        class: 'icon-button',
        'aria-label': label,
        title: label,
        onclick: () => {
          state.theme = dark ? 'light' : 'dark';
          remember('theme', state.theme);
          render();
        },
      },
      icon,
    );
  }
  const link = (text, url) =>
    node('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text);
  const field = (text, control) =>
    node('label', { class: 'field' }, node('span', {}, text), control);
  function select(id, value, choices, onChange) {
    const n = node(
      'select',
      { id, onchange: (e) => onChange(e.target.value) },
      choices.map(([v, s]) => node('option', { value: v }, s)),
    );
    n.value = value;
    return n;
  }
  function check(text, checked, onChange, id) {
    return node(
      'label',
      { class: 'switch' },
      node('input', { type: 'checkbox', id, checked, onchange: (e) => onChange(e.target.checked) }),
      node('span', {}, text),
    );
  }
  function details(id, title, children, defaultOpen = false) {
    if (defaultOpen && !state.open.has(`seen:${id}`)) {
      state.open.add(id);
      state.open.add(`seen:${id}`);
    }
    const n = node('details', { id }, node('summary', { id: `${id}-summary` }, title), children);
    n.open = state.open.has(id);
    n.addEventListener('toggle', () => {
      if (n.isConnected) n.open ? state.open.add(id) : state.open.delete(id);
    });
    return n;
  }
  const cloneDisk = (disk) => C.createDisk(disk.mode, [...disk.symbols], [...disk.order]);
  function player(tokens, disk, kind = 'thread') {
    const route = C.buildRoute(tokens, disk);
    return {
      disk: cloneDisk(disk),
      tokens: [...tokens],
      route,
      count: kind === 'thread' ? 0 : route.length,
      kind,
      transition: null,
      reversed: null,
      plain: null,
    };
  }
  function clearFeedback() {
    state.message = null;
    state.copyFallback = null;
    state.copyRevision++;
  }
  function updateInput(advanced = false) {
    stop(true);
    clearFeedback();
    if (advanced) {
      state.received = null;
      state.advancedNormalized = C.normalizeInput(state.advancedRaw, state.disk);
      const n = state.advancedNormalized;
      state.advanced =
        n.ok && state.disk.mode === 'latin'
          ? player(
              state.source === 'cipher' ? n.tokens : C.shiftTokens(n.tokens, state.key),
              state.disk,
            )
          : null;
    } else {
      clearDraftError('message-input');
      state.normalized = C.normalizeInput(state.raw, state.disk);
      state.encoder = state.normalized.ok ? player(state.normalized.tokens, state.disk) : null;
    }
  }
  function applyDisk(disk) {
    state.disk = disk;
    state.draft = null;
    state.draftError = null;
    state.intakeError = null;
    state.selected = -2;
    updateInput();
    updateInput(true);
  }
  function changeKey(value) {
    state.key = Number(value);
    stop();
    clearFeedback();
    if (state.received) {
      if (state.received.stage === 'ordered') {
        state.received.plain = null;
        state.message = notice(
          '受け取った文字列は保持しています。新しい鍵でシフトを戻してください。',
          'The received text is unchanged. Undo its shift with the new key.',
        );
      } else
        state.message = notice(
          '受け取った平文は処理済みのため、鍵を変えても変更しません。',
          'The received plaintext is already complete and is unchanged by this key.',
        );
    } else if (
      state.advanced &&
      (state.advanced.kind === 'unthread' || state.source === 'cipher')
    ) {
      state.advanced.plain = null;
      state.message = notice(
        '記録した文字列と現在の手順を保持し、逆シフトに使う鍵を変更しました。',
        'The recorded text and current step are unchanged. The key for undoing the shift has changed.',
      );
    } else {
      updateInput(true);
      state.message = notice(
        '新しい鍵でシフトし直しました。糸を通す手順は最初から始めます。',
        'The text has been shifted with the new key. Threading starts again from the beginning.',
      );
    }
    render();
  }
  function active() {
    return state.tab === 'encrypt'
      ? state.encoder
      : state.tab === 'decrypt'
        ? state.decoder
        : state.tab === 'advanced'
          ? state.advanced
          : null;
  }
  function reduced() {
    return !state.animation || motionQuery.matches;
  }
  function stop(cancel = false) {
    cancelAnimationFrame(raf);
    raf = 0;
    lastTime = null;
    state.playing = false;
    state.running = false;
    if (cancel)
      for (const x of [state.encoder, state.decoder, state.advanced]) if (x) x.transition = null;
  }
  function changeTab(tab) {
    stop();
    clearFeedback();
    state.tab = tab;
    render();
  }
  function applyCompletedDisk() {
    const x = state.encoder;
    if (!x || x.count !== x.route.length || x.transition) return;
    stop(true);
    state.decoder = {
      disk: cloneDisk(x.disk),
      tokens: [...x.tokens],
      route: x.route.map((step) => ({ ...step })),
      count: x.route.length,
      kind: 'unthread',
      transition: null,
      reversed: null,
      plain: null,
      source: 'encryption',
    };
    changeTab('decrypt');
    const destination = document.getElementById('decoder-source');
    destination.focus({ preventScroll: true });
    destination.scrollIntoView({ block: 'start' });
  }
  function commit(x) {
    clearFeedback();
    x.count = x.transition.to;
    x.transition = null;
    x.reversed = null;
    x.plain = null;
  }
  function showPlayback() {
    const disk = document.getElementById('disk');
    const control = document.getElementById('step-next');
    if (!disk || !control) return;
    const top = disk.getBoundingClientRect().top;
    const bottom = control.getBoundingClientRect().bottom;
    if (bottom - top <= innerHeight - 24 && (top < 12 || bottom > innerHeight - 12)) {
      window.scrollTo(scrollX, scrollY + top - 12);
    }
  }
  function startMove(direction, autoplay = false) {
    const x = active();
    if (!x) return;
    stop();
    clearFeedback();
    state.playing = autoplay;
    if (!x.transition) {
      const delta = (x.kind === 'thread' ? 1 : -1) * direction;
      const target = x.count + delta;
      if (target < 0 || target > x.route.length) {
        state.playing = false;
        render();
        return;
      }
      x.transition = { from: x.count, to: target, progress: 0 };
      x.reversed = null;
      x.plain = null;
    } else {
      // Paused partway through a step: going the other way undoes the
      // part already moved (back to where the step started).
      const sign = x.transition.to > x.transition.from ? 1 : -1;
      x.transition.rewind = sign !== (x.kind === 'thread' ? 1 : -1) * direction;
    }
    if (x.transition.rewind && (reduced() || x.transition.progress <= 0)) {
      x.transition = null;
      state.playing = false;
      render();
      showPlayback();
      return;
    }
    if (reduced() && !autoplay) {
      commit(x);
      render();
      showPlayback();
      return;
    }
    state.running = true;
    render();
    showPlayback();
    raf = requestAnimationFrame(tick);
  }
  function tick(time) {
    const x = active();
    if (!x || !x.transition) return;
    const dt = lastTime === null ? 0 : (Math.min(100, time - lastTime) * state.speed) / 1000;
    lastTime = time;
    if (x.transition.rewind) {
      x.transition.progress = Math.max(0, x.transition.progress - dt);
      if (x.transition.progress <= 0) {
        x.transition = null;
        state.playing = false;
        state.running = false;
        lastTime = null;
        raf = 0;
        render();
      } else {
        draw();
        raf = requestAnimationFrame(tick);
      }
      return;
    }
    x.transition.progress = Math.min(1, x.transition.progress + dt);
    if (x.transition.progress >= 1) {
      commit(x);
      const more = x.kind === 'thread' ? x.count < x.route.length : x.count > 0;
      if (!more) state.playing = false;
      if (!state.playing) state.running = false;
      if (state.playing && more) {
        x.transition = { from: x.count, to: x.count + (x.kind === 'thread' ? 1 : -1), progress: 0 };
        lastTime = time;
        render();
        raf = requestAnimationFrame(tick);
      } else {
        lastTime = null;
        raf = 0;
        render();
      }
    } else {
      draw();
      raf = requestAnimationFrame(tick);
    }
  }
  function jump(end) {
    const x = active();
    if (!x) return;
    stop(true);
    clearFeedback();
    x.count = x.kind === 'thread' ? (end ? x.route.length : 0) : end ? 0 : x.route.length;
    x.reversed = null;
    x.plain = null;
    render();
    showPlayback();
  }
  function animateToggle(value) {
    stop(true);
    state.animation = value;
    render();
  }
  function draw() {
    const x = active(),
      canvas = document.getElementById('disk');
    if (!x || !canvas) return;
    renderer ||= D.create(canvas);
    const frame = renderer.draw({
      mapping: x.disk.order,
      route: x.route.map((s) => s.holeId),
      count: x.count,
      back: state.back,
      labels: state.labels,
      lang: state.lang,
      dark: state.theme === 'dark',
      selected: state.selected,
      transition: reduced() ? null : x.transition,
    });
    canvas.dataset.count = String(x.count);
    canvas.dataset.progress = String(x.transition?.progress ?? 0);
    const phase = document.getElementById('motion-phase');
    if (phase) {
      const adding = x.transition && x.transition.to > x.transition.from;
      const labels = adding
        ? {
            approach: t(
              '糸の端を次の穴へ近づけています。',
              'Moving the free end toward the next hole.',
            ),
            pass: t('糸を穴の向こう側へ通しています。', 'Passing the thread through the hole.'),
            settle: t(
              '糸を引いて、この1手を終えます。',
              'Drawing the thread through to finish this step.',
            ),
          }
        : {
            settle: t('糸をゆるめて引き戻します。', 'Loosening and drawing back the thread.'),
            pass: t('穴から糸を抜いています。', 'Pulling the thread out of the hole.'),
            approach: t(
              '糸を引き戻しています。抜き終わると文字を記録します。',
              'Retracting the thread. The letter is recorded when removal finishes.',
            ),
          };
      if (
        x.transition &&
        !adding &&
        x.route[Math.min(x.transition.from, x.transition.to)]?.holeId === -1
      )
        labels.approach = t(
          '補助穴から糸を引き戻します。文字は増えません。',
          'Retracting from the auxiliary hole. No letter is added.',
        );
      phase.textContent = x.transition?.rewind
        ? t('この1手を、動かし始めた位置へ戻しています。', 'Undoing this step, back to where it started.')
        : x.transition
        ? reduced()
          ? t('1手ずつ表示を更新します。', 'Updating one step at a time.')
          : labels[frame.phase] || t('糸を動かしています。', 'Moving the thread.')
        : t(
            '糸の通し方を示す模式的なアニメーションです。',
            'A schematic animation of threading and unthreading.',
          );
    }
  }
  function errorList(n) {
    return node(
      'div',
      { class: 'error', role: 'alert' },
      p(
        t(
          '入力を確認してください。古い手順では再生しません。',
          'Check the input. Previous steps cannot be played.',
        ),
      ),
      n.errors.map((e) =>
        p(`${e.token ? t(`「${e.token}」 `, `“${e.token}” `) : ''}${errorText(e)}`),
      ),
    );
  }
  function tokensResult(title, tokens, id) {
    const joined = C.safeJoin(tokens);
    return node(
      'div',
      { class: 'result' },
      p(title, 'small'),
      joined.ok
        ? node('output', { id }, joined.text || t('まだありません', 'No letters yet'))
        : node(
            'div',
            { id, class: 'tokens' },
            tokens.map((s) => node('span', { class: 'token' }, s)),
          ),
      !joined.ok
        ? p(
            t(
              '文字の境界が変わるため、1文字ずつ表示します。文字列のコピーと直接連携はできません。',
              'Joining changes character boundaries. Tokens are shown separately; copying and direct transfer are unavailable.',
            ),
            'small',
          )
        : null,
    );
  }
  async function copy(tokens, labelJa, labelEn) {
    const hadFeedback = state.message || state.copyFallback;
    clearFeedback();
    if (hadFeedback) render();
    const revision = state.copyRevision;
    const joined = Array.isArray(tokens) ? C.safeJoin(tokens) : { ok: true, text: tokens };
    if (!joined.ok) {
      state.message = notice(
        '文字の境界を保持できないためコピーできません。',
        'Cannot copy without changing character boundaries.',
      );
      render();
      return;
    }
    try {
      await navigator.clipboard.writeText(joined.text);
      if (revision !== state.copyRevision) return;
      state.message = notice(`${labelJa}をコピーしました。`, `${labelEn} copied.`);
    } catch {
      if (revision !== state.copyRevision) return;
      state.message = notice(
        'コピーできませんでした。下の文字列を選択し、手動でコピーしてください。',
        'Copy was unavailable. Select the text below and copy it manually.',
      );
      state.copyFallback = joined.text;
    }
    render();
  }
  function mirrorLink(tokens) {
    const joined = C.safeJoin(tokens);
    if (
      !joined.ok ||
      !C.safeJoin(C.reverseTokens(tokens)).ok ||
      tokens.some((s) => Array.from(s).length !== 1)
    )
      return p(
        t(
          'この文字の組合せは、逆順ツールとの区切りの一致を未確認のため直接連携できません。',
          'Direct transfer is unavailable: matching character boundaries with the reverse tool has not been verified.',
        ),
        'small',
      );
    const bytes = new TextEncoder().encode(
      JSON.stringify({ t: joined.text, r: 'all', m: 'none', f: 'system-ui' }),
    );
    const encoded = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    const url = `https://ipusiron.github.io/mirror-cipherlab/?lang=${state.lang}#${encoded}`;
    if (url.length > 2000)
      return link(
        t('逆順ツールを開く（手動で貼り付け）', 'Open reverse tool (paste manually)'),
        `https://ipusiron.github.io/mirror-cipherlab/?lang=${state.lang}`,
      );
    return node(
      'div',
      {},
      link(t('逆順ツールで開く', 'Open in reverse tool'), url),
      p(
        t(
          '文字列を含むURLで開きます。自動では戻ってきません。',
          'Opens a URL containing this text. Results are not sent back automatically.',
        ),
        'small',
      ),
    );
  }
  function normalization(n, advanced = false) {
    if (!n.ok) return errorList(n);
    const removed = n.removals.length;
    return node(
      'div',
      {},
      tokensResult(
        advanced
          ? t('入力整理後の文字列', 'Prepared input text')
          : t('糸に記録する文字列', 'Text to thread'),
        n.tokens,
        'normalized-text',
      ),
      p(
        t(
          `${n.tokens.length}文字。短い練習は20文字以下がおすすめです。`,
          `${n.tokens.length} characters. Use up to 20 for a short exercise.`,
        ),
        'small',
      ),
      p(
        t(
          `形を変えた文字：${n.counts.transformed}個。除いた文字：${removed}個（空白${n.counts.whitespace}・数字${n.counts.digit}・記号${n.counts.symbol}）。`,
          `Converted: ${n.counts.transformed}. Removed: ${removed} (whitespace ${n.counts.whitespace}, digits ${n.counts.digit}, symbols ${n.counts.symbol}).`,
        ),
        'small',
      ),
      p(
        t(
          '除いた文字や変換前の形は、復号しても戻りません。',
          'Removed characters and original forms cannot be recovered by decryption.',
        ),
        'small',
      ),
      details(
        'normalization-details',
        t('変換・除去した箇所を見る', 'See conversion and removal details'),
        [
          p(t('変換後：', 'After conversion: ') + n.converted, 'history'),
          node(
            'ul',
            { class: 'history' },
            n.transformations.map((r) =>
              node(
                'li',
                {},
                `${r.sourcePosition}: ${JSON.stringify(r.from)} → ${JSON.stringify(r.to)}`,
              ),
            ),
            n.removals.map((r) =>
              node('li', {}, `${r.sourcePosition}: ${JSON.stringify(r.token)} (${r.name})`),
            ),
          ),
          p(
            t(
              '変換と除去の規則は選んだ文字集合によって変わります。カスタム円盤に登録した数字や記号は残します。',
              'Conversion and removal depend on the selected alphabet. Digits and symbols registered on a custom disk are retained.',
            ),
          ),
        ],
      ),
    );
  }
  function inputPanel(advanced = false) {
    const n = advanced ? state.advancedNormalized : state.normalized;
    const unthreading = advanced && state.advanced?.kind === 'unthread';
    const id = advanced ? 'advanced-input' : 'message-input';
    const input = node('textarea', { id, rows: 2, 'aria-describedby': 'input-tip' });
    input.value = advanced ? state.advancedRaw : state.raw;
    const changed = (e) => {
      if (e.isComposing) return;
      advanced ? (state.advancedRaw = input.value) : (state.raw = input.value);
      updateInput(advanced);
      render();
    };
    input.addEventListener('input', changed);
    input.addEventListener('compositionend', changed);
    const preset = select(
      'preset',
      state.disk.mode,
      [
        ['latin', t('英字26字（A〜Z）', 'Latin 26 (A–Z)')],
        ['greek', t('ギリシャ24字', 'Greek 24')],
        ['custom', t('カスタム（発展で編集）', 'Custom (edit in Advanced)')],
      ],
      (value) => {
        if (value === 'custom') {
          state.open.add('disk-editor');
          changeTab('advanced');
          const editor = document.querySelector('#disk-editor summary');
          editor.focus({ preventScroll: true });
          editor.scrollIntoView({ block: 'start' });
          return;
        }
        applyDisk(C.createDisk(value));
        render();
      },
    );
    return node(
      'section',
      { class: 'card' },
      node(
        'h2',
        {},
        advanced
          ? unthreading || state.received
            ? t('入力と復号の鍵', 'Input and decryption key')
            : t('シフトしてから糸を通す', 'Shift, then thread')
          : t('記録する文', 'Message to record'),
      ),
      !advanced
        ? field(t('円盤の文字', 'Disk alphabet'), preset)
        : p(
            t(
              '英字26字でシフトを試します。配置を変えても、文字のシフトはA〜Z順です。',
              'Shifts use A–Z order, even when hole labels are rearranged.',
            ),
          ),
      field(t('入力した文', 'Input text'), input),
      node(
        'p',
        { id: 'input-tip', class: 'small' },
        t(
          '空白や数字などを除く前の文も、この欄に残ります。入力は2,000 UTF-16コード単位、整理後は100文字までです。',
          'The original input stays in this field. Input is limited to 2,000 UTF-16 code units and prepared text to 100 characters.',
        ),
      ),
      advanced
        ? field(
            t('入力の段階', 'Input stage'),
            select(
              'source-stage',
              state.source,
              [
                ['plain', t('平文（ここでシフトする）', 'Plaintext (apply shift here)')],
                [
                  'cipher',
                  t('すでにシフト済み（重ねない）', 'Already shifted (do not shift again)'),
                ],
              ],
              (v) => {
                state.source = v;
                updateInput(true);
                render();
              },
            ),
          )
        : null,
      advanced
        ? field(
            unthreading || state.received || state.source === 'cipher'
              ? t('逆シフトに使う鍵', 'Key for undoing the shift')
              : t('シフト量', 'Shift key'),
            select(
              'shift-key',
              String(state.key),
              Array.from({ length: 26 }, (_, i) => [
                String(i),
                `+${i}${i === 3 ? t('（シーザー暗号の例）', ' (Caesar example)') : ''}`,
              ]),
              changeKey,
            ),
          )
        : null,
      !advanced
        ? btn(
            t('この円盤の例文を使う', 'Use an example'),
            () => {
              state.raw =
                state.disk.mode === 'greek'
                  ? 'ΑΛΛΑ'
                  : state.disk.mode === 'latin'
                    ? 'HELLO'
                    : state.disk.order.slice(0, 3).join('');
              updateInput();
              render();
            },
            'use-example',
          )
        : null,
      !advanced
        ? details(
            'input-letters',
            t('文字ボタンから追加する', 'Add using character buttons'),
            node(
              'div',
              { class: 'mapping' },
              state.disk.order.map((s, i) =>
                btn(
                  s,
                  () => {
                    state.raw += s;
                    updateInput();
                    render();
                  },
                  `add-${i}`,
                ),
              ),
            ),
          )
        : null,
      n ? normalization(n, advanced) : null,
      advanced && state.received
        ? p(
            t(
              '現在は受け取った結果を表示しています。入力文や入力の段階を変更すると、新しい糸通しを始めます。',
              'The imported result is currently displayed. Editing the input or its stage starts a new threading task.',
            ),
            'notice',
          )
        : null,
      unthreading
        ? p(
            t(
              'この円盤は記録済みです。鍵は逆シフトに使います。入力文や入力の段階を変更すると、新しい糸通しを始めます。',
              'This disk is already recorded. The key is used to undo the shift. Editing the input or its stage starts a new threading task.',
            ),
            'notice',
          )
        : null,
      advanced &&
        n?.ok &&
        !state.received &&
        state.source === 'plain' &&
        state.disk.mode === 'latin'
        ? tokensResult(
            unthreading
              ? t('円盤に記録したシフト暗号文', 'Shifted text recorded on this disk')
              : t('シフト後、糸に記録する文字列', 'Shifted text to thread'),
            unthreading ? state.advanced.tokens : C.shiftTokens(n.tokens, state.key),
            'shifted-text',
          )
        : null,
      p(
        t(
          '文字と穴の対応、糸を読む順番がわかれば読めます。',
          'Anyone who knows the hole mapping and reading order can read this.',
        ),
        'small',
      ),
      advanced && n?.ok && !unthreading && !state.received
        ? node(
            'div',
            {},
            p(
              t(
                `シフト暗号ツールでは${state.source === 'plain' ? '暗号化' : '復号'}・鍵${state.key}を選び、コピーした文字列を貼り付けてください。`,
                `In the shift tool, select ${state.source === 'plain' ? 'encryption' : 'decryption'} and key ${state.key}, then paste the copied text.`,
              ),
              'small',
            ),
            node(
              'div',
              { class: 'button-row' },
              btn(
                t('入力整理後の文字列をコピー', 'Copy prepared text'),
                () => copy(n.tokens, '文字列', 'Text'),
                'copy-prepared',
                !C.safeJoin(n.tokens).ok,
              ),
              link(
                t('シフト暗号ツールを開く', 'Open shift tool'),
                `https://ipusiron.github.io/caesar-cipher-wheel/?lang=${state.lang}`,
              ),
            ),
          )
        : null,
    );
  }
  // The step being moved or the next one to move: unthreading removes count - 1.
  function currentStepIndex(x) {
    return x.transition
      ? Math.min(x.transition.from, x.transition.to)
      : x.kind === 'thread'
        ? x.count
        : x.count - 1;
  }
  function nextText(x) {
    const i = currentStepIndex(x);
    const threading = x.transition ? x.transition.to > x.transition.from : x.kind === 'thread';
    const step = x.route[i];
    if (!step) return t('手順が完了しました。', 'All steps complete.');
    if (step.holeId === -1)
      return threading
        ? t(
            '同じ文字が続くので、補助穴へ糸を通します。',
            'Repeated letter: pass the thread through the auxiliary hole.',
          )
        : t(
            '次は補助穴から抜きます。回収する文字は増えません。',
            'Next, remove the thread from the auxiliary hole. No letter is added.',
          );
    return threading
      ? t(
          `「${step.symbol}」の穴（${step.holeId + 1}番）に糸を通します。`,
          `Thread “${step.symbol}” (hole ${step.holeId + 1}).`,
        )
      : t(
          `「${step.symbol}」の穴（${step.holeId + 1}番）から糸を抜きます。`,
          `Remove the thread from “${step.symbol}” (hole ${step.holeId + 1}).`,
        );
  }
  function playerPanel(x, advanced = false) {
    if (!x)
      return node(
        'section',
        { class: 'card' },
        node('h2', {}, t('円盤', 'Disk')),
        p(
          t('入力を確認すると、ここで糸を通せます。', 'Correct the input to thread the disk here.'),
        ),
      );
    const decrypt = x.kind === 'unthread',
      done = decrypt ? x.count === 0 : x.count === x.route.length,
      start = decrypt ? x.count === x.route.length : x.count === 0;
    const busy = !!x.transition;
    const collected = C.collectRoute(x.route, x.disk, x.route.length - x.count);
    const count = decrypt ? x.route.length - x.count : x.count;
    const canvas = node('canvas', {
      id: 'disk',
      class: 'disk',
      width: 560,
      height: 560,
      role: 'img',
      'aria-label': t(
        '文字穴と補助穴を持つ円盤。現在の手順と文字は図の下に表示します。',
        'Disk with letter holes and an auxiliary hole. The current step is described below.',
      ),
    });
    return node(
      'section',
      { class: 'card' },
      node(
        'h2',
        {},
        decrypt
          ? t('円盤から糸をほどく', 'Unthread the disk')
          : t('円盤に糸を通す', 'Thread the disk'),
      ),
      node(
        'div',
        { class: 'row' },
        btn(
          state.back ? t('正面に戻す', 'Show front') : t('裏から見る', 'Show back'),
          () => {
            state.back = !state.back;
            render();
          },
          'view-back',
        ),
        check(
          t('円盤上の文字', 'Letter labels'),
          state.labels,
          (v) => {
            state.labels = v;
            remember('labels', v);
            render();
          },
          'show-labels',
        ),
      ),
      canvas,
      p(
        t(
          '破線は向こう側の糸を透かして示す、学習用の表示です。',
          'Dashed lines show the opposite face through the disk as a learning aid.',
        ),
        'legend',
      ),
      p(
        t(
          '「始」は通し始めた端、「端」は動かす端です。交差する線は穴ではありません。',
          '“S” marks the start; “E” is the free end. Crossings are not holes.',
        ),
        'figure-caption',
      ),
      p(`${count} / ${x.route.length}${t('手', ' steps')}`, 'progress'),
      node('p', { class: 'current', id: 'current-step', 'aria-live': 'polite' }, nextText(x)),
      node('p', { class: 'phase', id: 'motion-phase' }),
      decrypt
        ? tokensResult(t('ほどいた順の文字列', 'Letters in removal order'), collected, 'collected')
        : null,
      node(
        'div',
        { class: 'button-row' },
        // Paused partway through a step, both work: back undoes that step, next finishes it.
        btn(t('1手戻る', 'Back one'), () => startMove(-1), 'step-back', state.running || (start && !busy)),
        btn(t('1手進む', 'Next step'), () => startMove(1), 'step-next', state.running || (done && !busy), true),
        btn(
          state.running
            ? t('一時停止', 'Pause')
            : busy
              ? t('続きから再生', 'Resume')
              : t('再生', 'Play'),
          () => {
            if (state.running) {
              stop();
              render();
            } else startMove(1, true);
          },
          'play',
          done && !busy,
        ),
      ),
      node(
        'div',
        { class: 'button-row' },
        btn(t('最初へ', 'Start'), () => jump(false), 'jump-start', start && !busy),
        btn(t('最後まで', 'Finish'), () => jump(true), 'jump-end', done && !busy),
      ),
      decrypt
        ? node(
            'div',
            {},
            node(
              'div',
              { class: 'button-row' },
              btn(
                t('文字順を戻す', 'Restore text order'),
                () => {
                  clearFeedback();
                  x.reversed = C.reverseTokens(collected);
                  render();
                  document.getElementById('restored').scrollIntoView({ block: 'nearest' });
                },
                'reverse',
                !done || busy || !!x.reversed,
                true,
              ),
              btn(
                t('中間文字列をコピー', 'Copy intermediate text'),
                () => copy(collected, '中間文字列', 'Intermediate text'),
                'copy-collected',
                !done || busy || !C.safeJoin(collected).ok,
              ),
            ),
            done && !busy ? mirrorLink(collected) : null,
            x.reversed
              ? tokensResult(
                  advanced
                    ? t('文字順を戻したシフト暗号文', 'Shifted text in original order')
                    : t('復元した文', 'Restored text'),
                  x.reversed,
                  'restored',
                )
              : null,
            advanced && x.reversed
              ? node(
                  'div',
                  {},
                  btn(
                    t(`−${state.key}でシフトを戻す`, `Undo shift by ${state.key}`),
                    () => {
                      clearFeedback();
                      x.plain = C.shiftTokens(x.reversed, -state.key);
                      render();
                      document.getElementById('plaintext').scrollIntoView({ block: 'nearest' });
                    },
                    'unshift',
                    !!x.plain,
                    true,
                  ),
                  node(
                    'div',
                    { class: 'button-row' },
                    btn(
                      t('シフト暗号文をコピー', 'Copy shifted text'),
                      () => copy(x.reversed, 'シフト暗号文', 'Shifted text'),
                      'copy-shifted',
                    ),
                    link(
                      t('シフト暗号ツールを開く', 'Open shift tool'),
                      `https://ipusiron.github.io/caesar-cipher-wheel/?lang=${state.lang}`,
                    ),
                  ),
                  p(
                    t(
                      `開いたツールで復号・鍵${state.key}を選び、貼り付けてください。`,
                      `Select decryption and key ${state.key} in the other tool, then paste.`,
                    ),
                    'small',
                  ),
                )
              : null,
            x.plain
              ? tokensResult(
                  t('シフトを戻した平文', 'Plaintext after undoing the shift'),
                  x.plain,
                  'plaintext',
                )
              : null,
          )
        : null,
      !decrypt && advanced
        ? btn(
            t('この円盤をほどく', 'Unthread this disk'),
            () => {
              stop(true);
              clearFeedback();
              state.advanced = player(x.tokens, x.disk, 'unthread');
              render();
            },
            'advanced-unthread',
            !done || busy,
            true,
          )
        : null,
      !decrypt && !advanced
        ? node(
            'div',
            { class: 'notice' },
            btn(
              t('完成した円盤を復号タブに適用', 'Apply completed disk to Decrypt'),
              applyCompletedDisk,
              'send-decode',
              !done || busy,
              true,
            ),
            p(
              done && !busy
                ? t(
                    '現在の文字配置と糸の通過記録を渡し、復号タブで最初からほどける状態にします。',
                    'Transfer this hole mapping and threading record, ready to unthread from the beginning in Decrypt.',
                  )
                : t(
                    '糸を最後まで通すと適用できます。すぐに完成形を見るには「最後まで」を押してください。',
                    'Available after all steps are complete. Choose Finish to go directly to the completed disk.',
                  ),
              'small',
            ),
          )
        : null,
      node(
        'div',
        { class: 'speed' },
        node('label', { for: 'speed' }, t('再生速度', 'Speed')),
        select(
          'speed',
          String(state.speed),
          [
            ['0.5', t('ゆっくり（0.5倍）', 'Slow (0.5×)')],
            ['1', t('標準（1倍）', 'Normal (1×)')],
            ['2', t('速い（2倍）', 'Fast (2×)')],
          ],
          (v) => {
            state.speed = Number(v);
          },
        ),
      ),
      check(
        t('通す・外す動きを表示', 'Animate threading and removal'),
        state.animation,
        animateToggle,
        'animate',
      ),
      motionQuery.matches
        ? p(
            t(
              '端末の「動きを減らす」設定に従い、移動を省いて1手ずつ表示します。',
              'Your reduced-motion preference is active: movement is skipped, with discrete steps.',
            ),
            'small',
          )
        : null,
      details(
        'all-steps',
        t('全手順を見る', 'View all steps'),
        node(
          'ol',
          { class: 'route-list' },
          x.route.map((s, i) =>
            node(
              'li',
              {
                class: (i < x.count ? 'done ' : '') + (i === currentStepIndex(x) ? 'active' : ''),
              },
              `${i + 1}. ${s.holeId === -1 ? t('補助', 'Aux') : s.symbol}`,
            ),
          ),
        ),
      ),
      details(
        'hole-map',
        t('穴番号と文字の対応', 'Hole numbers and letters'),
        node(
          'div',
          { class: 'mapping' },
          x.disk.order.map((s, i) =>
            btn(
              `${i + 1}: ${s}`,
              () => {
                state.selected = i;
                draw();
              },
              `hole-${i}`,
            ),
          ),
        ),
        x.disk.order.length > 32 || !state.labels,
      ),
      p(
        t(
          '文字は、穴との対応を示す学習用ラベルです。古代の刻印を再現したものではありません。',
          'Letters are learning labels showing the hole mapping, not a reproduction of ancient engravings.',
        ),
        'small',
      ),
      btn(
        t('刻印についての調査を読む', 'Read about historical engravings'),
        () => {
          changeTab('theory');
          requestAnimationFrame(() =>
            document.getElementById('theory-7').scrollIntoView({ block: 'start' }),
          );
        },
        'engraving',
      ),
    );
  }
  function beginDraft() {
    if (!state.draft) state.draft = cloneDisk(state.disk);
  }
  function draftChange(disk) {
    stop();
    clearFeedback();
    state.draft = disk;
    state.draftError = null;
    render();
  }
  function clearDraftError(field) {
    if (state.draftError?.field !== field) return;
    state.draftError = null;
    // Keep the live text area and its selection intact while typing.
    document.getElementById('draft-error')?.remove();
  }
  function draftErrorText({ missing, errors }) {
    if (!missing) return [...new Set(errors.map(errorText))].join(' / ');
    return (
      t(
        '入力中の文字が新しい集合にありません：',
        'Current message contains characters missing from the new set: ',
      ) +
      missing.join(t('・', ', ')) +
      t(
        '。暗号化タブの入力文を先に変更してから、もう一度適用してください。',
        '. Edit the message in Encrypt first, then apply this layout again.',
      )
    );
  }
  function showDraftError(issue) {
    clearFeedback();
    state.draftError = issue;
    render();
    const error = document.getElementById('draft-error');
    error?.focus({ preventScroll: true });
    error?.scrollIntoView({ block: 'nearest' });
  }
  function editorPanel() {
    const d = state.draft || state.disk;
    const opts = d.order.map((s, i) => [String(i), `${i + 1}: ${s}`]);
    const json = node('textarea', {
      id: 'mapping-json',
      rows: 4,
      oninput: (e) => {
        state.importJson = e.target.value;
        clearDraftError('mapping-json');
      },
    });
    json.value = state.importJson;
    const custom = node('textarea', {
      id: 'custom-letters',
      rows: 3,
      oninput: (e) => {
        state.draftCustom = e.target.value;
        clearDraftError('custom-letters');
      },
    });
    custom.value = state.draftCustom;
    return details(
      'disk-editor',
      t('円盤の文字・配置を編集する', 'Edit disk characters and layout'),
      [
        p(
          t(
            '変更は編集案に残り、「この配置を使う」で確定します。確定すると暗号化の手順が最初に戻ります。復号中の円盤は維持します。',
            'Changes remain a draft until applied. Applying resets threading; a disk already being decoded is preserved.',
          ),
        ),
        node(
          'div',
          { class: 'button-row' },
          btn(
            t('英字26字を編集案に', 'Draft Latin 26'),
            () => draftChange(C.createDisk('latin')),
            'draft-latin',
          ),
          btn(
            t('ギリシャ24字を編集案に', 'Draft Greek 24'),
            () => draftChange(C.createDisk('greek')),
            'draft-greek',
          ),
        ),
        field(
          t('カスタム文字（1行に1文字、1〜64個）', 'Custom characters (one per line, 1–64)'),
          custom,
        ),
        btn(
          t('この文字で編集案を作る', 'Create a draft with these characters'),
          () => {
            try {
              draftChange(C.createDisk('custom', state.draftCustom.split(/\r?\n/)));
            } catch (e) {
              showDraftError({ field: 'custom-letters', errors: e.errors || [e] });
            }
          },
          'build-custom',
        ),
        state.draftError
          ? node(
              'p',
              { id: 'draft-error', class: 'error', role: 'alert', tabindex: '-1' },
              draftErrorText(state.draftError),
            )
          : null,
        p(
          t(
            `編集対象：${d.order.length}穴。番号は正面で上から時計回りです。`,
            `Editing ${d.order.length} holes, clockwise from the top in the front view.`,
          ),
        ),
        node(
          'div',
          { class: 'row' },
          field(
            t('交換する穴1', 'Swap hole 1'),
            select('swap-a', String(Math.min(state.swapA, d.order.length - 1)), opts, (v) => {
              state.swapA = Number(v);
            }),
          ),
          field(
            t('交換する穴2', 'Swap hole 2'),
            select('swap-b', String(Math.min(state.swapB, d.order.length - 1)), opts, (v) => {
              state.swapB = Number(v);
            }),
          ),
        ),
        node(
          'div',
          { class: 'button-row' },
          btn(
            t('2つの文字を交換', 'Swap labels'),
            () => {
              beginDraft();
              const order = [...state.draft.order],
                a = Math.min(state.swapA, order.length - 1),
                b = Math.min(state.swapB, order.length - 1);
              [order[a], order[b]] = [order[b], order[a]];
              draftChange(C.createDisk(state.draft.mode, state.draft.symbols, order));
            },
            'swap',
            d.order.length < 2,
          ),
          btn(
            t('配置を混ぜる', 'Shuffle layout'),
            () => {
              beginDraft();
              const order = [...state.draft.order];
              for (let i = order.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [order[i], order[j]] = [order[j], order[i]];
              }
              const same = order.every((s, i) => s === state.draft.order[i]);
              draftChange(C.createDisk(state.draft.mode, state.draft.symbols, order));
              if (same) {
                state.message = notice(
                  '混ぜた結果は元の順と同じでした。',
                  'The shuffled order happened to be unchanged.',
                );
                render();
              }
            },
            'shuffle',
            d.order.length < 2,
          ),
          btn(
            t('標準配置に戻す', 'Reset draft order'),
            () => draftChange(C.createDisk(d.mode, d.symbols)),
            'reset-mapping',
          ),
        ),
        node(
          'div',
          { class: 'mapping' },
          d.order.map((s, i) => node('span', { class: 'token' }, `${i + 1}: ${s}`)),
        ),
        node(
          'div',
          { class: 'button-row' },
          btn(
            t('この配置を使う', 'Apply this layout'),
            () => {
              if (!state.draft) return;
              // Input rules depend on the disk mode (e.g. Latin uppercases), so
              // check the current message with the draft's own rules.
              const next = state.normalized?.ok ? C.normalizeInput(state.raw, state.draft) : null;
              const missing = [
                ...new Set(
                  (next?.errors || [])
                    .filter((e) => e.code === 'unregistered-letter')
                    .map((e) => e.converted),
                ),
              ];
              if (missing.length) {
                showDraftError({ field: 'message-input', missing });
                return;
              }
              applyDisk(cloneDisk(state.draft));
              state.message = notice(
                '配置を適用しました。入力した文は保持しています。',
                'Layout applied. Input text was kept.',
              );
              render();
            },
            'apply-layout',
            !state.draft,
            true,
          ),
          btn(
            t('編集を取り消す', 'Cancel edit'),
            () => {
              state.draft = null;
              state.draftError = null;
              render();
            },
            'cancel-layout',
            !state.draft,
          ),
        ),
        btn(
          t('適用済みの配列をコピー', 'Copy applied mapping'),
          () => copy(C.exportMapping(state.disk), '配列', 'Mapping'),
          'copy-mapping',
          !!state.draft,
        ),
        state.draft
          ? p(
              t(
                '編集案を適用するか取り消すと、配列をコピーできます。',
                'Apply or cancel the draft before copying the mapping.',
              ),
              'small',
            )
          : null,
        field(t('配列のJSONを貼り付ける', 'Paste mapping JSON'), json),
        btn(
          t('配列を確認して編集案にする', 'Validate and load as draft'),
          () => {
            const r = C.importMapping(state.importJson);
            if (r.ok) draftChange(r.disk);
            else showDraftError({ field: 'mapping-json', errors: r.errors });
          },
          'load-mapping',
        ),
        p(
          t(
            '配列共有に本文や糸の記録は含まれません。',
            'Mapping data does not include the message or threading record.',
          ),
          'small',
        ),
      ],
    );
  }
  function intakePanel() {
    const input = node('textarea', {
      id: 'intake',
      rows: 2,
      oninput: (e) => {
        state.intake = e.target.value;
        state.intakeError = null;
        document.getElementById('intake-error')?.remove();
        updateIntakePreview();
      },
    });
    input.value = state.intake;
    const n = C.normalizeInput(state.intake, C.createDisk('latin'));
    const stages = [
      ['plain', t('平文（これからシフト）', 'Plaintext (shift next)')],
      ['cipher', t('シフト済み（そのまま通す）', 'Already shifted (thread directly)')],
      ['ordered', t('文字順を戻した文（逆シフトだけ）', 'Order restored (undo shift only)')],
      ['restored', t('シフトを戻した平文（処理済み）', 'Shift undone (already plaintext)')],
    ];
    return details('external-intake', t('他ツールの結果を使う', 'Use a result from another tool'), [
      p(
        t(
          '貼り付けただけでは現在の状態を変えません。段階と鍵を指定してから適用します。',
          'Pasting does not change the current work. Select the stage and key before applying.',
        ),
      ),
      field(t('受け取った文字列', 'Received text'), input),
      field(
        t('処理済みの段階', 'Completed stage'),
        select('intake-stage', state.intakeStage, stages, (v) => {
          state.intakeStage = v;
          render();
        }),
      ),
      p(
        t(
          `復号に使う鍵：${state.key}（上のシフト量で変更）`,
          `Decryption key: ${state.key} (change the key above)`,
        ),
      ),
      node(
        'p',
        { id: 'intake-preview', class: 'notice' },
        n.ok
          ? t(`適用する文字列：${n.tokens.join('')}`, `Prepared text: ${n.tokens.join('')}`)
          : t('英字の文字列を入力するとプレビューします。', 'Enter Latin text to preview.'),
      ),
      btn(
        t('この文字列を使う', 'Use this text'),
        () => {
          clearFeedback();
          const result = C.normalizeInput(state.intake, C.createDisk('latin'));
          if (!result.ok) {
            state.intakeError = result.errors;
            render();
            return;
          }
          if (state.disk.mode !== 'latin') {
            state.intakeError = [{ code: 'latin-required', message: 'Change the disk to Latin 26 first.' }];
            render();
            return;
          }
          stop(true);
          state.intakeError = null;
          if (state.intakeStage === 'plain' || state.intakeStage === 'cipher') {
            state.advancedRaw = state.intake;
            state.source = state.intakeStage;
            updateInput(true);
          } else {
            state.advanced = null;
            state.received = {
              tokens: result.tokens,
              stage: state.intakeStage,
              plain: state.intakeStage === 'restored' ? result.tokens : null,
            };
          }
          state.message = notice(
            '文字列を取り込みました。同じ処理を重ねません。',
            'Text imported without repeating completed transformations.',
          );
          render();
        },
        'apply-intake',
        false,
        true,
      ),
      state.intakeError
        ? node(
            'p',
            { id: 'intake-error', class: 'error', role: 'alert' },
            state.intakeError.map(errorText).join(' / '),
          )
        : null,
    ]);
  }
  function updateIntakePreview() {
    const n = C.normalizeInput(state.intake, C.createDisk('latin'));
    const out = document.getElementById('intake-preview');
    if (out)
      out.textContent = n.ok
        ? t(`適用する文字列：${n.tokens.join('')}`, `Prepared text: ${n.tokens.join('')}`)
        : t('英字の文字列を入力するとプレビューします。', 'Enter Latin text to preview.');
  }
  function theoryPanel() {
    const cards = window.AeneasContent.theory[state.lang];
    const nav = node(
      'nav',
      { class: 'theory-nav', 'aria-label': t('座学の目次', 'Theory contents') },
      cards.map((c, i) => node('a', { href: `#theory-${i + 1}` }, `${i + 1}. ${c.title}`)),
    );
    const articles = cards.map((c, i) =>
      node(
        'article',
        { class: 'card', id: `theory-${i + 1}` },
        node('h2', {}, `${i + 1}. ${c.title}`),
        p(c.answer),
        window.AeneasDiagrams.create(`theory-${i + 1}`, state.lang),
        details(
          `theory-details-${i}`,
          t('例と説明を読む', 'Read examples and explanation'),
          c.paragraphs.map((s) => p(s)),
          i === 0,
        ),
        c.questions.map((q, j) => details(`question-${i}-${j}`, q.q, p(q.a))),
        node(
          'ul',
          { class: 'sources' },
          c.sources.map((s) => node('li', {}, link(s.title, s.url))),
        ),
      ),
    );
    return node('div', {}, nav, node('div', { class: 'theory-grid' }, articles));
  }
  function decoderIntro() {
    const x = state.decoder;
    return node(
      'section',
      { class: 'card' },
      node('h2', {}, t('ほどいて読む', 'Read by unthreading')),
      node(
        'p',
        { id: 'decoder-source', class: 'notice', tabindex: '-1' },
        x.source === 'encryption'
          ? t(
              `暗号化タブから受け取った円盤です（文字穴${x.disk.order.length}個・全${x.route.length}手）。`,
              `Disk received from Encrypt (${x.disk.order.length} letter holes, ${x.route.length} steps).`,
            )
          : t(
              '現在の復号対象は、完成例HELLOの円盤です。',
              'The current disk is the completed HELLO example.',
            ),
      ),
      p(
        t(
          '動かす端から1手ずつ外します。穴から抜き終わったときに文字を記録し、最後に文字順を戻します。',
          'Remove one step at a time from the free end. Record each letter after removal, then restore the original order.',
        ),
      ),
      p(
        t(
          '補助穴を外しても、文字は増えません。',
          'Removing the thread from the auxiliary hole adds no letter.',
        ),
      ),
      btn(
        t('完成例HELLOを読み込む', 'Load completed HELLO example'),
        () => {
          stop(true);
          clearFeedback();
          state.decoder = player(['H', 'E', 'L', 'L', 'O'], C.createDisk('latin'), 'unthread');
          render();
        },
        'decode-example',
      ),
      p(
        t(
          '暗号化タブの「完成した円盤を復号タブに適用」で、自分が通した円盤へ切り替えられます。',
          'Use “Apply completed disk to Decrypt” in Encrypt to replace this example with your own completed disk.',
        ),
        'small',
      ),
    );
  }
  function help() {
    stop();
    render();
    const closeLabel = t('ヘルプを閉じる（Esc）', 'Close Help (Escape)');
    const close = node(
      'button',
      {
        type: 'button',
        id: 'close-help',
        class: 'help-close',
        'aria-label': closeLabel,
        title: closeLabel,
        autofocus: '',
        onclick: () => dialog.close(),
      },
      node('span', { 'aria-hidden': 'true' }, '×'),
    );
    const sections = window.AeneasContent.help[state.lang].map((section, i) =>
      node(
        'section',
        { 'aria-labelledby': `help-section-${i}`, class: 'help-section' },
        node('h3', { id: `help-section-${i}` }, section.title),
        node(
          section.ordered ? 'ol' : 'ul',
          {},
          section.items.map((item) => node('li', {}, item)),
        ),
      ),
    );
    const dialog = node(
      'dialog',
      { 'aria-labelledby': 'help-title', class: 'help-dialog' },
      node(
        'div',
        { class: 'help-header' },
        node('h2', { id: 'help-title' }, t('使い方と図の見方', 'How to use the tool')),
        close,
      ),
      node('div', { class: 'help-body' }, sections),
    );
    document.body.append(dialog);
    dialog.addEventListener('close', () => {
      dialog.remove();
      document.getElementById('help').focus({ preventScroll: true });
    });
    dialog.showModal();
  }
  function render() {
    const focus = document.activeElement;
    const focusId = focus?.id;
    const selection =
      focus && 'selectionStart' in focus ? [focus.selectionStart, focus.selectionEnd] : null;
    const scroll = [scrollX, scrollY];
    renderer = null;
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.theme = state.theme;
    let main;
    if (state.tab === 'theory') main = theoryPanel();
    else if (state.tab === 'encrypt')
      main = node('div', { class: 'layout' }, inputPanel(), playerPanel(state.encoder));
    else if (state.tab === 'decrypt')
      main = node('div', { class: 'layout' }, decoderIntro(), playerPanel(state.decoder));
    else {
      const gated = state.disk.mode !== 'latin';
      const left = node(
        'div',
        { class: 'stack' },
        gated
          ? node(
              'section',
              { class: 'card' },
              node('h2', {}, t('シフト暗号は英字26字で試します', 'Shifts use Latin 26')),
              p(
                t(
                  'カスタム円盤は暗号化・復号タブで使えます。ここでは配列を編集できます。',
                  'Custom disks work in the encryption and decryption tabs. Their layouts can be edited here.',
                ),
              ),
              btn(
                t('英字26字へ変更', 'Switch to Latin 26'),
                () => {
                  applyDisk(C.createDisk('latin'));
                  render();
                },
                'switch-latin',
              ),
            )
          : inputPanel(true),
        node('section', { class: 'card' }, editorPanel(), intakePanel()),
      );
      let right = playerPanel(state.advanced, true);
      if (state.received)
        right = node(
          'section',
          { class: 'card' },
          node('h2', {}, t('取り込んだ結果', 'Imported result')),
          tokensResult(
            state.received.stage === 'ordered'
              ? t('文字順を戻したシフト暗号文', 'Order-restored shifted text')
              : t('処理済みの平文', 'Completed plaintext'),
            state.received.tokens,
            'received-text',
          ),
          state.received.stage === 'ordered'
            ? btn(
                t(`−${state.key}でシフトを戻す`, `Undo shift by ${state.key}`),
                () => {
                  clearFeedback();
                  state.received.plain = C.shiftTokens(state.received.tokens, -state.key);
                  render();
                },
                'unshift-received',
                !!state.received.plain,
                true,
              )
            : null,
          state.received.plain
            ? tokensResult(t('平文', 'Plaintext'), state.received.plain, 'received-plain')
            : null,
        );
      main = node('div', { class: 'layout' }, left, right);
    }
    const names = [
      ['encrypt', '暗号化', 'Encrypt'],
      ['decrypt', '復号', 'Decrypt'],
      ['advanced', '発展', 'Advanced'],
      ['theory', '座学', 'Theory'],
    ];
    const tabs = node(
      'nav',
      { class: 'tabs', role: 'tablist', 'aria-label': t('学習する内容', 'Learning sections') },
      names.map(([key, ja, en], i) => {
        const b = btn(t(ja, en), () => changeTab(key), `tab-${key}`);
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(state.tab === key));
        b.setAttribute('aria-controls', 'tabpanel');
        b.tabIndex = state.tab === key ? 0 : -1;
        b.addEventListener('keydown', (e) => {
          let j;
          if (e.key === 'ArrowRight') j = (i + 1) % 4;
          else if (e.key === 'ArrowLeft') j = (i + 3) % 4;
          else if (e.key === 'Home') j = 0;
          else if (e.key === 'End') j = 3;
          else return;
          e.preventDefault();
          changeTab(names[j][0]);
          document.getElementById(`tab-${names[j][0]}`).focus();
        });
        return b;
      }),
    );
    root.replaceChildren(
      node(
        'div',
        { class: 'wrap' },
        node(
          'header',
          { class: 'site-header' },
          node('h1', {}, 'Aeneas Thread Cipher'),
          p(t('アイネイアスの暗号円盤', 'Learn the ancient thread cipher'), 'muted'),
          node(
            'div',
            { class: 'header-actions' },
            btn(
              state.lang === 'ja' ? 'EN' : 'JA',
              () => {
                state.lang = state.lang === 'ja' ? 'en' : 'ja';
                remember('lang', state.lang);
                render();
              },
              'language',
            ),
            themeButton(),
            btn(t('ヘルプ', 'Help'), help, 'help'),
          ),
        ),
        node(
          'div',
          { class: 'intro' },
          p(
            t(
              '文字に対応する穴へ糸を通してメッセージを記録し、ほどいて読み戻す、古代の秘密通信を体験します。',
              'Explore an ancient method of secret communication: record a message by threading letter holes, then unthread it to read it.',
            ),
          ),
          p(
            t(
              '1手ずつの操作とアニメーションで、補助穴の役割、逆順になる理由、シフト暗号との組合せを確かめられます。',
              'Use single steps or animation to explore auxiliary holes, reversed reading order, and an added letter shift.',
            ),
          ),
        ),
        tabs,
        node(
          'main',
          { id: 'tabpanel', role: 'tabpanel', 'aria-labelledby': `tab-${state.tab}` },
          main,
        ),
        node('div', { class: 'status', role: 'status', id: 'status' }, state.message?.[state.lang]),
        state.copyFallback
          ? field(
              t('手動コピー用', 'Text for manual copy'),
              node('textarea', {
                id: 'copy-fallback',
                class: 'copy-fallback',
                readonly: '',
                value: state.copyFallback,
              }),
            )
          : null,
        node(
          'footer',
          { class: 'site-footer' },
          p(
            t(
              '入力した文と糸の通過記録は、このページの中で処理します。他ツールへの受け渡しは、連携操作をしたときだけ行います。',
              'Messages and threading records are processed on this page. Data is transferred to another tool only when you choose a transfer action.',
            ),
          ),
          p(
            link(
              t(
                'GitHub（ipusiron/aeneas-thread-cipher）',
                'GitHub (ipusiron/aeneas-thread-cipher)',
              ),
              'https://github.com/ipusiron/aeneas-thread-cipher',
            ),
            'small',
          ),
        ),
      ),
    );
    draw();
    const newFocus = focusId ? document.getElementById(focusId) : null;
    if (newFocus) {
      newFocus.focus({ preventScroll: true });
      if (selection && typeof newFocus.setSelectionRange === 'function')
        try {
          newFocus.setSelectionRange(...selection);
        } catch {}
    }
    window.scrollTo(...scroll);
  }
  updateInput();
  updateInput(true);
  state.decoder = player(['H', 'E', 'L', 'L', 'O'], C.createDisk('latin'), 'unthread');
  window.addEventListener('resize', draw);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
      render();
    }
  });
  motionQuery.addEventListener('change', () => {
    stop(true);
    render();
  });
  render();
})();
