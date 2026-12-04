/* Learning diagrams, not reconstructions of ancient manufacture. */
(function (global) {
  'use strict';

  function element(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }

  function token(value, lang, group, position) {
    const chip = element('span', 'diagram-token');
    if (group) chip.dataset.group = group;
    if (value === null) {
      chip.classList.add('diagram-auxiliary');
      chip.textContent = '○';
      chip.setAttribute('role', 'img');
      chip.setAttribute(
        'aria-label',
        lang === 'en' ? 'Auxiliary hole: no letter' : '補助穴：文字なし',
      );
    } else {
      chip.textContent = value;
    }
    if (position !== undefined) {
      const number = element('small', 'diagram-position', String(position));
      number.setAttribute('aria-hidden', 'true');
      chip.prepend(number);
      const label =
        lang === 'en' ? `Position ${position}: ${value}` : `${position}文字目：${value}`;
      chip.setAttribute('role', 'img');
      chip.setAttribute('aria-label', label);
    }
    return chip;
  }

  function tokens(values, lang, group, positions) {
    const row = element('div', 'diagram-tokens');
    values.forEach((value, index) => {
      const color = Array.isArray(group) ? group[index] : group;
      row.append(token(value, lang, color, positions ? positions[index] : undefined));
    });
    return row;
  }

  function figure(title, lang) {
    const result = element('figure', 'learning-diagram');
    const caption = element('figcaption', 'diagram-caption', title);
    const badge = element(
      'small',
      'diagram-kind',
      lang === 'en' ? 'Learning diagram' : '学習用の模式図',
    );
    caption.append(badge);
    result.append(caption);
    return result;
  }

  function note(parent, text) {
    parent.append(element('p', 'diagram-note', text));
  }

  function stage(list, title, values, lang, description, group, positions) {
    const item = element('li', 'diagram-stage');
    item.append(element('strong', 'diagram-label', title));
    if (values) item.append(tokens(values, lang, group, positions));
    if (description) item.append(element('span', 'diagram-description', description));
    list.append(item);
    return item;
  }

  function roundTrip(lang) {
    const en = lang === 'en';
    const result = figure(
      en ? 'Follow HELLO through the whole process' : 'HELLOを記録して、読み戻す',
      lang,
    );
    const steps = element('ol', 'diagram-stages');
    stage(steps, en ? 'Prepared message' : '整理済みの本文', [...'HELLO'], lang);
    stage(
      steps,
      en ? 'Pass through these holes' : 'この順で穴へ通す',
      ['H', 'E', 'L', null, 'L', 'O'],
      lang,
      en ? 'Six passages record five letters.' : '5文字を、6回の通過で記録します。',
    );
    stage(
      steps,
      en ? 'Read while unthreading' : 'ほどきながら穴を読む',
      ['O', 'L', null, 'L', 'E', 'H'],
      lang,
      en
        ? 'Start at the finishing end; ignore the auxiliary hole when collecting letters.'
        : '通し終わりの端から外し、補助穴では文字を追加しません。',
    );
    stage(
      steps,
      en ? 'Collected letters' : '読み取った文字列',
      [...'OLLEH'],
      lang,
      en ? 'This intermediate sequence is reversed.' : 'この中間状態は逆順です。',
    );
    stage(steps, en ? 'Restore letter order' : '文字の順序を戻す', [...'HELLO'], lang);
    result.append(steps);
    note(
      result,
      en
        ? '○ represents the auxiliary hole, not a character. Record letters while removing the thread.'
        : '○は補助穴で、文字ではありません。糸を外す途中で文字を記録します。',
    );
    return result;
  }

  function repeatedLetter(lang) {
    const en = lang === 'en';
    const result = figure(en ? 'AA uses one auxiliary visit' : 'AAは補助穴を1回経由する', lang);
    const steps = element('ol', 'diagram-stages');
    const rows = en
      ? [
          ['First A', 'A', 'Front to back', 'Record A'],
          ['Auxiliary visit', null, 'Back to front', 'No letter'],
          ['Second A', 'A', 'Front to back', 'Record A again'],
        ]
      : [
          ['1文字目のA', 'A', '表から裏へ', 'Aを記録'],
          ['補助穴を経由', null, '裏から表へ', '文字は追加しない'],
          ['2文字目のA', 'A', '表から裏へ', 'もう一度Aを記録'],
        ];
    rows.forEach(([title, value, face, read]) => {
      const item = stage(steps, title, [value], lang);
      const passage = element('div', 'diagram-passage');
      passage.append(element('span', 'diagram-face', face));
      passage.append(element('span', 'diagram-reading', read));
      item.append(passage);
    });
    result.append(steps);
    note(
      result,
      en
        ? 'The two A visits use the same letter hole. Every passage, including the auxiliary one, changes face.'
        : '2回のAは同じ文字穴です。補助穴も含め、穴を1回通るたびに出る面が変わります。',
    );
    note(
      result,
      en
        ? 'This example starts on the front. The starting face is a teaching convention, not an ancient specification.'
        : 'この例は表から始めます。最初の面は教材上の約束で、古代の設計を確定するものではありません。',
    );
    return result;
  }

  function strand(label, values, lang, group) {
    const row = element('div', 'diagram-strand');
    row.append(element('span', 'diagram-strand-label', label), tokens([...values], lang, group));
    return row;
  }

  function twoThreads(lang) {
    const en = lang === 'en';
    const result = figure(
      en ? 'Two threads: an odd/even extension idea' : '2本の糸へ奇数番・偶数番で分ける発展案',
      lang,
    );
    const steps = element('ol', 'diagram-stages');
    const groups = ['odd', 'even', 'odd', 'even', 'odd'];
    stage(
      steps,
      en ? 'Number the message positions' : '本文の文字に順番を付ける',
      [...'HELLO'],
      lang,
      undefined,
      groups,
      [1, 2, 3, 4, 5],
    );
    const split = stage(
      steps,
      en ? 'Split and thread separately' : '分けて、それぞれ通す',
      null,
      lang,
    );
    split.append(strand(en ? 'Thread 1: odd positions' : '糸1：奇数番', 'HLO', lang, 'odd'));
    split.append(strand(en ? 'Thread 2: even positions' : '糸2：偶数番', 'EL', lang, 'even'));
    const remove = stage(
      steps,
      en ? 'Read each from its finishing end' : 'それぞれ末尾からほどいて読む',
      null,
      lang,
    );
    remove.append(strand(en ? 'Thread 1' : '糸1', 'OLH', lang, 'odd'));
    remove.append(strand(en ? 'Thread 2' : '糸2', 'LE', lang, 'even'));
    const restore = stage(
      steps,
      en ? 'Reverse each collected sequence' : 'それぞれの文字順を戻す',
      null,
      lang,
    );
    restore.append(strand(en ? 'Thread 1' : '糸1', 'HLO', lang, 'odd'));
    restore.append(strand(en ? 'Thread 2' : '糸2', 'EL', lang, 'even'));
    stage(
      steps,
      en ? 'Interleave, starting with thread 1' : '糸1から交互に合わせる',
      [...'HELLO'],
      lang,
      undefined,
      groups,
      [1, 2, 3, 4, 5],
    );
    result.append(steps);
    note(
      result,
      en
        ? 'Colour helps distinguish the threads; the labels and position numbers carry the same information.'
        : '色は糸を見分ける補助です。糸の番号と文字の位置でも区別できます。',
    );
    note(
      result,
      en
        ? 'This is a modern extension idea, not a verified ancient two-thread method or secret sharing. ' +
            'Each thread reveals letters. Two-thread operation is not available in this version.'
        : '現代の発展案で、古代の2本方式を実証した図でも、秘密分散でもありません。' +
            '片方からも文字がわかります。この版に2本の実操作機能はありません。',
    );
    return result;
  }

  function mappingTable(labels, lang) {
    const en = lang === 'en';
    const table = element('table', 'diagram-mapping');
    const header = element('tr');
    const corner = element('th', '', en ? 'Hole' : '穴番号');
    corner.setAttribute('scope', 'row');
    header.append(corner);
    labels.forEach((_, index) => {
      const cell = element('th', '', String(index));
      cell.setAttribute('scope', 'col');
      header.append(cell);
    });
    const row = element('tr');
    const label = element('th', '', en ? 'Letter' : '対応文字');
    label.setAttribute('scope', 'row');
    row.append(label);
    labels.forEach((value) => row.append(element('td', '', value)));
    const body = element('tbody');
    body.append(header, row);
    table.append(body);
    return table;
  }

  function mappingAndShift(lang) {
    const en = lang === 'en';
    const result = figure(
      en
        ? 'Reference offset and extra shift: four-letter example'
        : '基準位置と追加シフト：4文字で比べる',
      lang,
    );
    note(
      result,
      en
        ? 'Use A, B, C, D in that order, always counting in the same direction. ' +
            'Hole and letter indices start at 0. This small example illustrates the rule; it is not the Latin preset.'
        : 'A・B・C・Dの4文字を通常順に並べ、数える方向を固定します。' +
            '穴と文字の番号は0からです。英字標準版ではなく、規則を見るための小さな例です。',
    );
    const steps = element('ol', 'diagram-stages');
    const first = stage(
      steps,
      en ? 'Reference at hole 1; extra shift +1' : 'Aの基準位置は穴1、追加シフトは+1',
      null,
      lang,
    );
    first.append(mappingTable(['D', 'A', 'B', 'C'], lang));
    first.append(
      element(
        'p',
        'diagram-description',
        en
          ? 'AB shifts to BC. B uses hole 2; C uses hole 3.'
          : 'ABをシフトするとBC。Bは穴2、Cは穴3へ通します。',
      ),
    );
    const second = stage(
      steps,
      en ? 'Reference at hole 2; no extra shift' : 'Aの基準位置は穴2、追加シフトは0',
      null,
      lang,
    );
    second.append(mappingTable(['C', 'D', 'A', 'B'], lang));
    second.append(
      element(
        'p',
        'diagram-description',
        en ? 'AB stays AB. A uses hole 2; B uses hole 3.' : 'ABのまま、Aは穴2、Bは穴3へ通します。',
      ),
    );
    stage(
      steps,
      en ? 'Both use the same hole sequence' : 'どちらも同じ穴の順序になる',
      ['2', '3'],
      lang,
      en
        ? 'A reference offset of 1 plus a shift of 1 equals an offset of 2 with no shift.'
        : '基準位置を1ずらして1シフトする場合と、基準位置を2ずらす場合は一致します。',
    );
    result.append(steps);
    note(
      result,
      en
        ? 'For fixed direction, these two offsets combine into one. ' +
            'For the 26-letter preset, they do not produce 26 × 26 distinct mappings.'
        : '方向を固定すると、この2種類のずれは一つにまとまります。' +
            '英字26字でも、26 × 26種類の異なる対応が生まれるわけではありません。',
    );
    return result;
  }

  const diagrams = {
    'theory-1': roundTrip,
    'theory-3': repeatedLetter,
    'theory-6': twoThreads,
    'theory-8': mappingAndShift,
  };

  global.AeneasDiagrams = Object.freeze({
    create(id, lang) {
      const build = Object.hasOwn(diagrams, id) ? diagrams[id] : null;
      return build ? build(lang === 'en' ? 'en' : 'ja') : null;
    },
  });
})(globalThis);
