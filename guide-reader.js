(() => {
  const platformTopics = new Set([
    '로어북 예산', '추천 설정값', '모델 추천', '출력 가이던스', '기억 지침',
    '상태창', '채팅방 이전 안내', '상태창 복원 안내'
  ]);
  const selectedByTopic = new Map();
  const platforms = [['elyn', '엘린'], ['nody', '노디']];

  const nodyMemory = `Write Korean long-term memory within 300 characters. First identify the latest supported facts: who did or knows what, each condition and the action it limits, corrections, refusals and pending choices. Then compress them with the central stated emotional/relationship change. In every clause name the person explicitly when people differ. A later correction replaces the earlier claim: state the corrected fact, not merely that a misunderstanding was cleared. Retain consequential corrections and unresolved conditions before routine hospitality or scenery. Keep proposals, conditional intentions, confirmed agreements and completed actions distinct. Preserve uncertainty and negation. Do not join unrelated facts with an invented cause. For user feelings, follow the user's own words: relief need not mean trust; discomfort need not mean distrust or recovery. Omit unsupported motives. Merge repeats and omit minor details, dialogue and known background. Use the latest confirmed time and place.
Fill this template in Korean; output only these three lines:
[시간: ... | 장소: ...]
감정: ...
사건: ...`;

  const nodyModels = [
    ['가성비', 'Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ GLM 5.3'],
    ['일반', 'Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ Gemini 4 Argon / Gemini 4 Neon / Gemini 2.5 Pro / 별도 선택: GPT-6.1 Sol (SFW)'],
    ['고가', 'Claude Opus 5.5 ↔ Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / 별도 선택: GPT-5.6 Sol (SFW) 또는 GPT-6.1 Sol (SFW)'],
    ['NSFW', 'Gemini Helium / Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / Gemini 2.5 Pro ↔ GLM 5.3 / Claude Opus 5.5']
  ];

  const nodyModelNotes = [
    ['Gemini Helium', '설정과 지시를 잘 따르고, 군더더기 없이 대사와 행동 위주로 깔끔하게 이어 갑니다.'],
    ['Gemini 3.8 Flash', '대사가 자연스럽고 진행이 능동적입니다. 다소 부정적으로 전개하는 경향이 있습니다.'],
    ['GLM 5.3', 'Opus와 비슷한 감정선을 더 가볍게 이어 갑니다.'],
    ['DeepSeek Flash', '저렴한 축이라 긴 대화의 비용 부담이 적습니다. 상태창 출력이 잘 되지 않습니다.'],
    ['Kimi 3', '차분하고 정돈된 문장을 씁니다. 답변이 길고 느린 편이라 실제 비용이 커질 수 있습니다.'],
    ['Gemini 2.5 Pro', '캐릭터 해석은 안정적이며 소유욕이나 집착이 강해질 수 있습니다.'],
    ['Gemini 4 Argon', '인물별 상호작용이 생생하며, 풍부한 동작과 감각 묘사에 강합니다.'],
    ['Gemini 4 Carbon', '누가 무엇을 보고 들었는지 짚어, 다음 행동을 자연스럽게 이어 갑니다.'],
    ['Gemini 4 Neon', '맥락과 지시를 안정적으로 챙기며, 담백하고 정돈된 문장으로 현장감 있게 장면을 그립니다.'],
    ['Gemini 4 Hydrogen', '가벼운 농담과 다정한 대사를 짧은 호흡으로 주고받습니다.'],
    ['Claude Opus', [
      'Claude Opus 4.6: 순애와 감정선 복원에 강합니다.',
      'Claude Opus 4.8: 정돈된 문장과 자연스러운 장면 확장에 강합니다.',
      'Claude Opus 5: 캐릭터성과 관계를 유지하며 능동적으로 진행합니다.',
      'Claude Opus 5.5: 능동적인 진행과 4.6에 가까운 감정선이 장점입니다.'
    ]],
    ['GPT-5.6 Sol (SFW)', '밀도 있게 서술하며 능동적으로 진행합니다. 여러 인물의 대화와 복잡한 관계에 강합니다.'],
    ['GPT-6.1 Sol (SFW)', '능동적으로 진행하며, 여러 인물의 티키타카와 관계 전개에 강합니다.']
  ];

  /* Every sentence starts its own line, so a line never breaks early and leaves half a sentence below. */
  window.sentenceLines = value => String(value).split(/(?<=[가-힣][.!?][”’"')]?)[ \n]+(?=\S)/u)
    .flatMap((sentence, index) => index ? [' ', document.createElement('br'), sentence] : [sentence]);

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.append(...(tag === 'p' ? window.sentenceLines(value) : [value]));
    return node;
  }

  function section(target, title, heading = 'h3') {
    const block = element('section', 'isolde-guide-section');
    if (title) block.append(element(heading, 'isolde-guide-subtitle', title));
    target.append(block);
    return block;
  }

  // A part opens a new subject inside one topic and carries the ornament rule.
  function part(block) {
    block.classList.add('isolde-guide-part');
    return block;
  }

  function paragraphs(target, group, guideParagraphs) {
    const block = section(target, group.title);
    block.append(...guideParagraphs(group.lines));
    return block;
  }

  // The three moments to use a guide share one window; the linked guide follows them.
  function usage(target, group, guideParagraphs) {
    const block = section(target, group.title);
    const moments = group.lines.filter(line => !line.startsWith('https://'));
    windowFrame(block, moments.map(line => textPane(guideParagraphs(line))), ['thirds'], 'ul', 'is-moments');
    block.append(...guideParagraphs(group.lines.filter(line => line.startsWith('https://'))));
  }

  /* A tier is named first, then its main models and the ones to alternate with. Plain advice reads as a name with its sentence below. */
  function rows(target, entries, { modelPairs = false, nody = false, form = 'isolde-guide-entries', renderDescription = value => [label(element('p'), value)] } = {}) {
    const list = element('ul', form);
    for (const [name, values] of entries) {
      const row = element('li');
      const description = element('div', 'guide-entry-copy');
      for (const [index, value] of [].concat(values).entries()) {
        const nodes = modelPairs ? [modelValue(value, nody)] : renderDescription(value);
        if (index > 0 && modelPairs) {
          for (const node of nodes) {
            node.classList.add('isolde-model-detail');
            node.setAttribute('role', 'note');
          }
        }
        description.append(...nodes);
      }
      row.append(label(element('strong', 'guide-entry-name'), name), description);
      list.append(row);
    }
    target.append(list);
  }

  /* One window, panes of different widths. The entry count decides the tracery; a knot sits where bars meet. */
  const traceries = {
    1: ['full'], 2: ['wide'], 3: ['tall'], 4: ['wide', 'narrow'], 5: ['tall', 'narrow'], 6: ['tall', 'thirds'],
    8: ['tall', 'thirds', 'narrow'], 9: ['tall', 'thirds', 'end'], 10: ['tall', 'thirds', 'wide', 'narrow']
  };
  const barSpans = { full: ['12'], wide: ['7', '5'], narrow: ['5', '7'], thirds: ['4', '4', '4'], tall: ['tall', '5', '5'], end: ['side', 'side', 'end'] };

  function windowFrame(target, panes, bars = traceries[panes.length], tag = 'ul', className = '') {
    const frame = element(tag, `guide-window ${className}`.trim());
    const queue = [...panes];
    bars.forEach((bar, row) => {
      const above = row > 0, below = row < bars.length - 1;
      barSpans[bar].forEach((span, index) => {
        const pane = queue.shift();
        pane.classList.add('guide-pane', `pane-${span}`);
        const inner = bar === 'end' ? span === 'end' : index > 0;
        if (inner && (above || (bar === 'tall' && index === 2))) pane.classList.add('knot-start');
        if (inner && (below || (bar === 'tall' && index === 1))) pane.classList.add('knot-end');
        if (bar === 'end' && index === 1) pane.classList.add('knot-side');
        frame.append(pane);
      });
    });
    target.append(frame);
    return frame;
  }

  function namedPane(name, nodes, nody) {
    const pane = element('li');
    const title = label(element('strong', 'guide-entry-name'), name);
    if (nody) highlightNodyModels(title);
    const copy = element('div', 'guide-entry-copy');
    copy.append(...nodes);
    pane.append(title, copy);
    return pane;
  }

  function textPane(nodes) {
    const pane = element('li');
    pane.append(...nodes);
    return pane;
  }

  /* A model with several versions sets them side by side across the whole window. */
  function modelWindow(target, entries, guideParagraphs, nody = false) {
    const versioned = [].concat(...entries.map(([name, values]) => [[name, [].concat(values).flatMap(value => value.split(/\n+/))]]));
    const panes = versioned.map(([name, lines]) => {
      if (lines.length === 1) return namedPane(name, guideParagraphs(lines[0]), nody);
      const versions = lines.map(line => {
        const [version, copy] = splitRow(line, ': ');
        const item = element('div', 'guide-version');
        item.append(element('strong', '', version), ...guideParagraphs(copy));
        return item;
      });
      return namedPane(name, versions, nody);
    });
    const middle = versioned.findIndex(([, lines]) => lines.length > 1);
    const after = panes.length - middle - 1;
    windowFrame(target, panes, [...traceries[middle], 'full', ...(after ? traceries[after] : [])]);
  }

  /* A setting is read by its value; the name sits small above it. */
  function settingValue([name, value], tag = 'div') {
    const item = element(tag);
    const term = label(element('dt'), name);
    const description = element('dd');
    const [, main, aside] = /^(.*?)( \([^)]*\))?$/su.exec(value);
    label(description, main);
    if (aside) description.append(element('small', '', aside));
    item.append(term, description);
    return item;
  }

  function valueWindow(target, entries, bars) {
    return windowFrame(target, entries.map(entry => settingValue(entry)), bars, 'dl', 'is-values');
  }

  function valueWall(target, entries) {
    const wall = element('dl', 'guide-values');
    wall.append(...entries.map(entry => settingValue(entry)));
    target.append(wall);
    return wall;
  }

  function pairUp(target, sections, form = '') {
    const pair = element('div', `guide-pair ${form}`.trim());
    pair.append(...sections);
    target.append(pair);
  }

  /* Scenes climb one shared scale from 1,024 to 4,096, so a higher budget stands further along. */
  function reasoningSteps(target, entries) {
    const steps = element('ol', 'guide-steps');
    const place = number => `${((Number(number.replace(',', '')) - 1024) / 30.72).toFixed(1)}%`;
    for (const [scene, value] of entries) {
      const [, from, to, level] = /^([\d,]+) - ([\d,]+) \/ (.+)$/.exec(value);
      const step = element('li');
      step.style.setProperty('--from', place(from));
      step.style.setProperty('--to', place(to));
      const head = element('div', 'guide-step-head');
      const grade = element('span', 'guide-step-level');
      grade.append(element('small', '', '추론 단계'), ' ', level);
      head.append(element('strong', 'guide-entry-name', scene), grade);
      const range = element('div', 'guide-step-range');
      range.append(element('small', '', '추론값'), ' ', `${from} - ${to}`);
      step.append(head, range);
      steps.append(step);
    }
    target.append(steps);
  }

  /* Another layer of content (a fallback, a caution, a reference) stands on its own leaf. */
  function leaf(target, nodes, title) {
    const aside = element('div', 'guide-leaf');
    if (title) aside.append(element('strong', 'guide-entry-name', title));
    aside.append(...nodes);
    target.append(aside);
    return aside;
  }

  /* Time runs on as a path, scenes stand open, turning points and cheats get their own surfaces. */
  const commandForms = ['is-path', 'is-open', 'is-window', 'is-open', 'is-window', 'is-leaf'];
  function commandList(target, group, guideParagraphs, order) {
    const block = section(target, group.title);
    const items = group.lines.map(line => {
      const [name, copy] = splitRow(line, ' | ');
      return namedPane(name, guideParagraphs(copy));
    });
    const form = commandForms[order] ?? 'is-open';
    if (form === 'is-window') windowFrame(block, items, items.length === 3 ? ['thirds'] : undefined);
    else {
      const list = element('ul', `isolde-guide-entries is-commands ${form}`);
      list.append(...items);
      block.append(list);
    }
  }

  /* The opening sentence leads; the two effects that answer each other share a window. */
  function budgetText(target, lines, guideParagraphs) {
    const block = section(target);
    const [lead, ...rest] = lines;
    const effects = rest.slice(0, 2), closing = rest.slice(2);
    const opening = element('div', 'guide-lead');
    opening.append(...guideParagraphs(lead));
    block.append(opening);
    windowFrame(block, effects.map(line => textPane(guideParagraphs(line))));
    if (closing.length) block.append(...guideParagraphs(closing));
  }

  function highlightNodyModels(node) {
    const text = node.textContent;
    let end = 0;
    node.textContent = '';
    for (const match of text.matchAll(/Gemini Helium|Gemini 4 (?:Argon|Carbon|Neon)|GPT-5\.6 Sol/g)) {
      node.append(text.slice(end, match.index), element('mark', '', match[0]));
      end = match.index + match[0].length;
    }
    node.append(text.slice(end));
    return node;
  }

  // Slash-separated names and values break only between entries; the pairing arrow opens the second side when it wraps.
  function wholeNames(target, names, nody) {
    const entries = names.trim().split(' / ');
    entries.forEach((entry, index) => {
      const [, name, aside] = /^(.*?)( \([^)]*\))?$/su.exec(entry);
      if (index) target.append(' ');
      const item = element('span', 'isolde-guide-whole', name);
      if (nody) highlightNodyModels(item);
      target.append(item, aside ?? '');
      if (index < entries.length - 1) (aside ? target : item).append(' /');
    });
  }

  function label(target, text) {
    if (text.includes(' / ')) wholeNames(target, text);
    else target.replaceChildren(...window.sentenceLines(text));
    return target;
  }

  function modelValue(value, nody) {
    if (!value.includes('↔')) return element('p', '', value);
    const [pairing, separate] = value.split(' / 별도 선택: ');
    const group = element('div');
    const flow = element('div', 'isolde-model-flow');
    pairing.split('↔').forEach((names, index) => {
      const chip = element('span', 'isolde-model-chip');
      if (index) chip.append(element('span', 'isolde-model-arrow', '↔'), ' ');
      wholeNames(chip, names, nody);
      flow.append(chip);
    });
    group.append(flow);
    if (separate) {
      const note = element('p', 'isolde-model-separate', '별도 선택: ');
      separate.split(' 또는 ').forEach((name, index) => {
        if (index) note.append(' 또는 ');
        wholeNames(note, name, nody);
      });
      note.setAttribute('role', 'note');
      group.append(note);
    }
    return group;
  }

  function splitRow(line, separator) {
    const split = line.indexOf(separator);
    return [line.slice(0, split), line.slice(split + separator.length)];
  }

  function copyBlock(target, title, payload, note, foldable = false) {
    const block = section(target, title);
    block.classList.add('isolde-guide-copy-block');
    const heading = block.querySelector('.isolde-guide-subtitle');
    if (note) heading.append(' ', element('span', 'isolde-guide-copy-option', note));
    const pre = element('pre', 'isolde-guide-code');
    pre.classList.toggle('has-initial', /^[A-Z][a-z ]/.test(payload));
    // The space after a one-letter word would push the first line past the second.
    const alone = /^[A-Z] /.test(payload);
    if (alone) pre.append(payload[0], element('span', 'guide-initial-space', ' '));
    appendGuideText(pre, alone ? payload.slice(2) : payload);
    const header = element('div', 'isolde-guide-copy-heading');
    const button = element('button', 'isolde-guide-copy-button');
    button.type = 'button';
    button.setAttribute('aria-live', 'polite');
    const quill = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    quill.setAttribute('class', 'guide-quill');
    quill.setAttribute('viewBox', '0 0 42 32');
    quill.setAttribute('aria-hidden', 'true');
    quill.append(document.createElementNS('http://www.w3.org/2000/svg', 'use'));
    quill.firstChild.setAttribute('href', '#sigil-quill');
    const caption = element('span', 'guide-copy-label');
    button.append(quill, caption);
    function label(text) {
      caption.textContent = text;
      button.toggleAttribute('data-copied', text === '복사됨');
      button.setAttribute('aria-label', `${title} ${text}`);
    }
    label('복사');
    header.append(heading, button);
    block.prepend(header);
    let reset;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      quill.animate([
        { transform: 'none' },
        { transform: 'translate(6px, 9px) rotate(-14deg) scale(.8)', offset: .2 },
        { transform: 'translate(22px, 8px) rotate(4deg) scale(.8)', offset: .42 },
        { transform: 'translate(38px, 9px) rotate(-12deg) scale(.8)', offset: .62 },
        { transform: 'none' }
      ], { duration: 620, easing: 'ease-in-out' });
      try {
        await navigator.clipboard.writeText(payload);
        label('복사됨');
      } catch {
        const fold = pre.closest('details');
        if (fold) fold.open = true;
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        label('직접 복사');
      }
      clearTimeout(reset);
      reset = setTimeout(() => label('복사'), 2200);
    });
    if (foldable) {
      const fold = element('details', 'memory-text');
      const summary = element('summary');
      fold.open = true;
      summary.append(heading);
      fold.append(summary, pre);
      header.replaceWith(fold, button);
    } else {
      block.append(pre);
    }
    return block;
  }

  function guideReference(target, title, description) {
    const line = element('p', 'isolde-guide-followup');
    const button = element('button', 'guide-reference');
    button.type = 'button';
    button.append(element('span', 'guide-reference-label', title));
    button.dataset.guideRef = title;
    line.append(description, button, '에서 확인할 수 있습니다.');
    target.append(line);
  }

  function modelOperation(target, groups, guideParagraphs) {
    target.append(guideLocation('채팅 설정 → 출력 → 채팅 모델'));
    for (const group of groups) {
      if (group.title === '운용') {
        const [economy, economyNote, ...rest] = group.lines;
        const [name, choices] = splitRow(economy, ': ');
        rows(section(target, group.title), [[name, [choices, economyNote]], ...rest.map(line => splitRow(line, ': '))], { modelPairs: true, form: 'isolde-guide-pairs' });
      } else if (group.title === '모델별 특징') {
        modelWindow(part(section(target, group.title)), group.lines.map(line => splitRow(line, ': ')), guideParagraphs);
      } else {
        leaf(section(target, group.title), guideParagraphs(group.lines));
      }
    }
    guideReference(target, '추천 설정값', '공통 기본값과 모델별 추론 조절은 ');
  }

  function settings(target, groups, guideParagraphs) {
    const find = title => groups.find(group => group.title === title);
    const notes = (block, lines) => block.append(...lines.map(line => element('p', 'isolde-guide-note', line)));
    const valued = line => line.includes(': ');

    const play = settingsRoute(target, '채팅 설정 → 출력');
    paragraphs(play, find('사칭 방지 플레이'), guideParagraphs);
    const authored = find('사칭 플레이');
    const block = section(play, authored.title);
    block.append(...guideParagraphs(authored.lines[0]));
    const [fallback, prompt] = splitRow(authored.lines[1], ': ');
    leaf(block, guideParagraphs([prompt, authored.lines[2]]), fallback);

    const values = settingsRoute(target);
    const group = title => {
      const { lines } = find(title);
      return [section(values, title), lines.filter(valued).map(line => splitRow(line, ': ')), lines.filter(line => !valued(line))];
    };
    const [common, commonValues, commonNotes] = group('공통 설정');
    valueWindow(common, commonValues);
    notes(common, commonNotes);

    // Token budgets and named levels are two different dials, so each has its own pane.
    const [models, modelValues] = group('모델별 추론값');
    const dials = [entry => /^\d/.test(entry[1]), entry => !/^\d/.test(entry[1])].map(kind => {
      const pane = element('li');
      valueWall(pane, modelValues.filter(kind));
      return pane;
    });
    windowFrame(models, dials, ['narrow']);

    // The defaults arrive as "기본 3,072 / 고가 기본 3,072 / …", with or without their own name.
    const [scenes, sceneValues, sceneNotes] = group('추론 조절');
    reasoningSteps(scenes, sceneValues.filter(([, value]) => /^[\d,]+ - /.test(value)));
    const isDefault = value => / \/ .*[\d,]+$/.test(value);
    const named = sceneValues.find(([, value]) => isDefault(value));
    const defaults = (named?.[1] ?? sceneNotes.find(isDefault)).split(' / ').map(value => [value.slice(0, value.lastIndexOf(' ')), value.slice(value.lastIndexOf(' ') + 1)]);
    const base = leaf(scenes, [], named?.[0]);
    valueWall(base, defaults);
    notes(base, sceneNotes.filter(line => !isDefault(line)));

    const [advice, adviceValues] = group('설정 참고');
    windowFrame(advice, adviceValues.map(([name, copy]) => namedPane(name, guideParagraphs(copy))), ['narrow']);
    guideReference(target, '모델 추천', '모델별 특징은 ');
  }

  /* The status window itself sits here, folded to its cover. A press on the cover unfolds it in place. */
  function statusPreview(target, platform, details) {
    const names = { elyn: '엘린 상태창 보기', nody: '노디 상태창 보기' };
    const preview = details.statusPreviews?.find(entry => entry.label === names[platform]);
    if (!preview) return;
    const block = section(target, '상태창 미리보기');
    block.classList.add('isolde-guide-preview');
    const frame = element('iframe');
    frame.title = names[platform];
    frame.src = preview.url;
    block.append(element('p', 'isolde-guide-note', '누르면 예시로 채운 상태창이 펼쳐집니다.'), frame);
  }
  window.addEventListener('message', event => {
    const height = Number(event.data?.isoldeStatusHeight);
    if (!(height > 0 && height < 8000)) return;
    const frame = [...document.querySelectorAll('.isolde-guide-preview iframe')].find(item => item.contentWindow === event.source);
    if (!frame) return;
    frame.style.blockSize = Math.ceil(height) + 'px';
    frame.dataset.ready = '';
  });

  function status(target, groups, platform, context) {
    const { details, guideParagraphs } = context;
    const overview = details.guide?.find(item => item.title === '상태창 읽기');
    if (overview) paragraphs(target, overview, guideParagraphs);
    statusPreview(target, platform, details);
    if (platform === 'nody') {
      const format = part(section(target, '출력 형식'));
      format.append(element('p', '', '노디에서는 답변 끝의 status 코드 블록에 상태가 JSON 형식으로 기록됩니다.'));
      return;
    }
    groups.forEach((group, index) => {
      if (group.lines[0].startsWith('<Isolde')) {
        const block = copyBlock(target, group.title, group.lines.join('\n'));
        if (index === 0 || group.title === '예시') part(block);
      } else {
        const block = part(section(target, group.title));
        // Fields that describe one thing stay in one pane: the people, the scene, the case, and what remains of it.
        const openers = ['mark', 'mode', 'herbSearch', 'userForm'];
        const panes = [];
        for (const [name, copy] of group.lines.map(line => splitRow(line, ': '))) {
          if (!panes.length || openers.includes(name)) {
            panes.push(element('li'));
            panes.at(-1).append(element('dl', 'guide-glossary'));
          }
          const entry = element('div');
          const term = element('dt');
          term.append(...name.split(/(?<=\/)/).flatMap(piece => [piece, element('wbr')]));
          const meaning = element('dd');
          meaning.append(...guideParagraphs(copy));
          entry.append(term, meaning);
          panes.at(-1).firstChild.append(entry);
        }
        windowFrame(block, panes, ['wide', 'full', 'narrow']);
      }
    });
  }

  function appendGuideText(target, text) {
    for (const part of text.split(/([›–])/u)) {
      if (!part) continue;
      target.append(part === '›' || part === '–' ? element('span', 'isolde-guide-latin-mark', part) : part);
    }
  }

  function guideLocation(path) {
    const line = element('p', 'isolde-guide-location');
    appendGuideText(line, path.replace(/\s+[→>]\s+/g, ' › '));
    return line;
  }

  function settingsPath(target, path) {
    target.append(guideLocation(path));
  }

  function settingsRoute(target, path) {
    const route = element('section', 'isolde-settings-route');
    if (path) route.append(guideLocation(path));
    target.append(route);
    return route;
  }

  function settingsRows(target, title, values) {
    const block = section(target, title);
    valueWall(block, values.map(value => splitRow(value, ': ')));
    return block;
  }

  function outputGuidance(target, groups, platform, guideParagraphs) {
    const [usage, ...blocks] = groups;
    const [location, ...notes] = usage.lines;
    const nody = platform === 'nody';
    const intro = section(target);
    intro.append(guideLocation(nody ? '채팅방 설정 → 대화 → 출력 가이던스' : location));
    const guidanceNotes = nody ? [
      '진행을 안정시키려면 아래 기본 가이던스 2개를 추가하세요.',
      '답변을 더 길게, 문단을 더 일정하게 받고 싶을 때만 선택 가이던스인 ‘분량과 리듬’도 추가하세요.'
    ] : notes;
    intro.append(...guidanceNotes.map(line => element('p', '', line)));
    for (const block of nody ? blocks.slice(0, 3) : blocks) {
      const optional = nody ? block.title === '분량과 리듬' : block.title === '소설식 진행과 유저 대필';
      const payload = block.lines.filter(line => line !== '(선택 사항)').join('\n');
      copyBlock(target, block.title, payload, optional ? '(선택 사항)' : '');
    }
  }

  function nodySettings(target) {
    const conversation = settingsRoute(target, '채팅방 설정 → 대화');
    const response = section(conversation, '답변');
    valueWindow(response, ['출력량: 길게', '최대 출력량: 6,000토큰', '추론 조절: 최대 권장', '로어북 예산: 50,000자', '출력 속도: 즉시'].map(value => splitRow(value, ': ')));
    response.append(element('p', 'isolde-guide-note', '응답 속도와 캐시 사용량이 부담되면 꼼꼼히로 낮춰 사용하세요.'));
    pairUp(conversation, [
      settingsRows(conversation, '추천 답변 문체', ['지문 표기: 안 씀', '인칭: 3인칭', '시제: 과거']),
      settingsRows(conversation, '문체', ['지문 별표 쓰기: 끔'])]);
    const output = section(conversation, '출력 가이던스');
    valueWindow(output, [['역할극 유지', '적용'], ['관계 진행', '적용'], ['분량과 리듬', '선택 적용']], ['thirds']);
    guideReference(output, '출력 가이던스', '가이던스 내용과 입력 위치는 ');
    const manner = settingsRows(conversation, 'AI 연기 방식', ['이야기 전개: 차분하게 또는 적극적으로', '캐릭터 태도: 중립 또는 거칠게']);
    const other = settingsRows(conversation, '기타', ['상태창 표시: 켬']);
    other.append(element('p', 'isolde-guide-note', '상태창과 연결된 로어북이 있으므로, 상태창 표시를 켜 주세요.'));
    pairUp(conversation, [manner, other]);
    const memorySettings = settingsRoute(target, '채팅방 설정 → 기억');
    const recent = settingsRows(memorySettings, '대화 기억 범위', ['최근 대화: 5턴']);
    const memory = section(memorySettings, '장기기억 설정');
    valueWall(memory, [['요약 주기', '5턴'], ['요약 글자수', '6,000자'], ['자동으로 요약하기', '켬']]);
    memory.append(
      element('p', 'isolde-guide-note', '원문 비용을 줄이려면 최근 대화부터 조절하세요.'),
      element('p', 'isolde-guide-note', '대화가 길어져 기억할 내용이 많아지면 요약 글자수를 늘리세요.')
    );
    guideReference(memory, '기억 지침', '요약 방식과 입력 위치는 ');
    pairUp(memorySettings, [recent, memory], 'is-late');
  }

  function nodyGuide(target, title, groups, guideParagraphs) {
    if (title === '추천 설정값') {
      nodySettings(target);
    } else if (title === '로어북 예산') {
      budgetText(target, [
        '로어북은 키워드가 나올 때만 꺼내 쓰는 설정입니다.',
        '로어북 예산은 한 번의 답변에 가져올 수 있는 로어북 내용의 글자수 한도이며, 캐시 금액이 아닙니다.',
        '내용이 예산 한도로 잘리지 않도록 최대로 설정하는 것을 권장합니다. 예산을 늘리면 더 많은 설정을 담는 대신 매 턴 캐시 사용량도 늘 수 있습니다.',
        '권장 예산은 ‘추천 설정값’에서 확인할 수 있습니다.'
      ], guideParagraphs);
    } else if (title === '모델 추천') {
      rows(section(target, '운용'), nodyModels, { modelPairs: true, nody: true, form: 'isolde-guide-pairs' });
      modelWindow(part(section(target, '모델별 특징')), nodyModelNotes, guideParagraphs, true);
      leaf(section(target, '참고'), guideParagraphs([
        '최소 2개 모델을 번갈아 사용해 말투와 전개의 치우침을 줄이세요.',
        '표현과 전개가 반복되면 모델을 교체하세요.'
      ]));
      guideReference(target, '추천 설정값', '기본 설정은 ');
    } else if (title === '출력 가이던스') {
      outputGuidance(target, groups, 'nody', guideParagraphs);
    } else if (title === '기억 지침') {
      settingsPath(target, '채팅방 설정 → 기억 → 장기기억 설정');
      const block = copyBlock(target, '요약 방식', nodyMemory, null, true);
      windowFrame(block, [
        ['적용', '요약 방식 입력란에 붙여 넣으세요. 다음 요약부터 적용됩니다. 구간별 요약이 장기기억에 덧붙고, 확정 사실은 별도 목록으로 쌓입니다.'],
        ['주의', '중요한 약속이나 기한, 조건은 확정 사실이나 노트에도 남겨두세요.']
      ].map(([name, copy]) => namedPane(name, guideParagraphs(copy))));
    } else if (title === '채팅방 이전 안내') {
      for (const group of groups) {
        usage(target, { ...group, lines: group.lines.map(line =>
          line === 'https://rentry.co/rp-handoff-note' ? 'https://rentry.co/rp-handoff-note-nody' : line) }, guideParagraphs);
      }
    } else if (title === '상태창 복원 안내') {
      for (const group of groups) {
        usage(target, { ...group, lines: group.lines.map(line =>
          line === 'https://rentry.co/rp-status-recovery-isolde' ? 'https://rentry.co/rp-status-recovery-isolde-nody' : line) }, guideParagraphs);
      }
    }
  }

  function renderPlatformContent(target, platform, context) {
    const { title, topic, guideParagraphs } = context;
    const groups = topic.groups ?? [{ lines: topic.lines }];
    if (title === '상태창') {
      status(target, groups, platform, context);
      return;
    }
    if (platform === 'nody') {
      nodyGuide(target, title, groups, guideParagraphs);
      return;
    }
    if (title === '추천 설정값') settings(target, groups, guideParagraphs);
    else if (title === '로어북 예산') budgetText(target, groups[0].lines, guideParagraphs);
    else if (title === '모델 추천') modelOperation(target, groups, guideParagraphs);
    else if (title === '출력 가이던스') outputGuidance(target, groups, platform, guideParagraphs);
    else if (title === '기억 지침') {
      const [location, ...payload] = groups[0].lines;
      settingsPath(target, location);
      copyBlock(target, '추가 요약 지침', payload.join('\n'), null, true);
    } else groups.forEach(group => (/^(?:채팅방 이전|상태창 복원) 안내$/.test(title) ? usage : paragraphs)(target, group, guideParagraphs));
  }

  function renderPlatformTabs(context) {
    const { body, title } = context;
    const bar = document.getElementById('guide-platform-tabs');
    bar.setAttribute('aria-label', `${title} 플랫폼`);
    const panel = element('div', 'isolde-guide-platform-panel');
    if (title === '추천 설정값') panel.classList.add('isolde-settings-panel');
    panel.id = 'isolde-guide-platform-body';
    panel.tabIndex = 0;
    panel.setAttribute('role', 'tabpanel');
    const buttons = platforms.map(([id, label]) => {
      const button = element('button', 'isolde-guide-platform-tab', label);
      button.type = 'button';
      button.id = `isolde-guide-platform-${id}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panel.id);
      bar.append(button);
      return button;
    });
    const select = index => {
      buttons.forEach((button, position) => {
        button.setAttribute('aria-selected', String(position === index));
        button.tabIndex = position === (index ?? 0) ? 0 : -1;
      });
      body.scrollTop = 0;
      panel.scrollTop = 0;
      panel.hidden = index === undefined;
      if (panel.hidden) return;
      const [id] = platforms[index];
      selectedByTopic.set(title, index);
      panel.setAttribute('aria-labelledby', buttons[index].id);
      panel.replaceChildren();
      renderPlatformContent(panel, id, context);
    };
    const turnTo = index => {
      if (index !== selectedByTopic.get(title)) window.stageCarry.turnRecord(() => select(index), index === 0, body);
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => turnTo(index));
      button.addEventListener('keydown', event => {
        const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        turnTo(next);
        buttons[next].focus({ preventScroll: true });
      });
    });
    body.replaceChildren(panel);
    select(selectedByTopic.get(title) ?? 0);
  }

  window.renderIsoldeGuide = context => {
    const { body, title, topic, guideParagraphs } = context;
    const platformBar = document.getElementById('guide-platform-tabs');
    platformBar.replaceChildren();
    if (title === '명령어') {
      platformBar.hidden = true;
      body.replaceChildren();
      topic.groups.forEach((group, order) => commandList(body, group, guideParagraphs, order));
      body.append(element('p', 'isolde-guide-followup isolde-guide-note', '명령어를 직접 입력하거나 상태창의 명령어 버튼을 사용합니다.'));
      return true;
    }
    platformBar.hidden = !platformTopics.has(title);
    if (!platformBar.hidden) {
      renderPlatformTabs(context);
      return true;
    }
    if (!['진행 안내', '플레이 팁', '추천 플레이'].includes(title)) return false;
    body.replaceChildren();
    let selectedCard = null;
    for (const [index, group] of (topic.groups ?? [{ lines: topic.lines }]).entries()) {
      const block = section(body, group.title);
      if (index) part(block);
      if (group.lines?.every(line => /^[^.‘]{2,12}: /.test(line))) {
        rows(block, group.lines.map(line => splitRow(line, ': ')), { form: 'isolde-guide-entries is-thread', renderDescription: guideParagraphs });
        continue;
      }
      const list = element('ul', 'isolde-guide-list');
      if (group.cards) {
        list.classList.add('play-suggestions');
        list.setAttribute('role', 'list');
        for (const card of group.cards) {
          const item = element('li');
          const image = element('img', 'play-card-art');
          image.src = card.art;
          image.alt = '';
          image.loading = 'lazy';
          image.decoding = 'async';
          const heading = element('h3', 'play-card-title');
          const toggle = element('button', 'play-card-toggle', card.title);
          toggle.type = 'button';
          toggle.setAttribute('aria-pressed', 'false');
          heading.append(toggle);
          item.append(image, heading, ...guideParagraphs(card.text));
          item.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' || event.pointerType === 'pen') item.setAttribute('data-play-hover', '');
          });
          item.addEventListener('pointerleave', event => {
            if (event.pointerType === 'mouse' || event.pointerType === 'pen') item.removeAttribute('data-play-hover');
          });
          item.addEventListener('click', event => {
            const control = event.target.closest('a[href], button');
            if (control && control !== toggle) return;
            const selection = window.getSelection();
            if (!control && selection && !selection.isCollapsed && item.contains(selection.anchorNode)) return;
            const wasSelected = selectedCard === toggle;
            selectedCard?.setAttribute('aria-pressed', 'false');
            selectedCard = wasSelected ? null : toggle;
            selectedCard?.setAttribute('aria-pressed', 'true');
          });
          list.append(item);
        }
      } else {
        windowFrame(block, group.lines.map(line => textPane(guideParagraphs(line))));
        continue;
      }
      block.append(list);
    }
    return true;
  };
})();
