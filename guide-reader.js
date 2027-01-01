/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  const platformTopics = new Set([
    '꼭 유지할 설정', '모델 추천', '출력 가이던스', '기억 지침',
    '채팅방 이전 안내', '상태창 복원 안내'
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

  const nodySettingGroups = [
    {
      "title": "답변",
      "lines": [
        "출력량: 길게",
        "최대 출력량: 6,000토큰 이상",
        "로어북 예산: 최대",
        "답변이 중간에 잘리면 맨 끝에 나오는 상태창이 빠질 수 있습니다.",
        "로어북 예산은 한 번에 불러올 설정의 글자수 한도이며, 캐시 금액이 아닙니다. 예산을 줄이면 필요한 설정이 빠질 수 있습니다."
      ]
    },
    {
      "title": "출력 가이던스",
      "lines": [
        "역할극 유지: 적용",
        "관계 진행: 적용",
        "분량과 리듬: 적용",
        "넣을 내용: [ 가이던스 보기 ]"
      ]
    },
    {
      "title": "화면과 연기",
      "lines": [
        "상태창 표시: 켬",
        "지문 별표 쓰기: 끔",
        "캐릭터 태도: 중립 또는 거칠게",
        "상태창과 연결된 로어북이 있으므로, 상태창 표시를 켜 주세요."
      ]
    },
    {
      "title": "대화 기억과 요약",
      "lines": [
        "최근 대화: 5턴",
        "요약 주기: 최소",
        "요약 글자수: 6,000자 이상",
        "자동으로 요약하기: 켬",
        "요약 방식: [ 기억 지침 보기 ]",
        "원문 비용을 줄이려면 최근 대화부터 조절하세요.",
        "대화가 길어져 기억할 내용이 많아지면 요약 글자수를 늘리세요."
      ]
    }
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

  function paragraphs(target, group, guideParagraphs) {
    const block = section(target, group.title);
    block.append(...guideParagraphs(group.lines));
    return block;
  }

  // Timing lists stay as items; the linked guide follows them.
  function usage(target, group, guideParagraphs) {
    const block = section(target, group.title);
    const list = element('ul', 'isolde-guide-list');
    for (const line of group.lines.filter(line => !line.startsWith('https://'))) {
      const item = element('li');
      item.append(...guideParagraphs(line));
      list.append(item);
    }
    block.append(list, ...guideParagraphs(group.lines.filter(line => line.startsWith('https://'))));
  }

  /* A tier is named first, then its main models and the ones to alternate with. Plain advice reads as a name with its sentence below. */
  function rows(target, entries, { modelPairs = false, nody = false, form = 'isolde-guide-entries', renderDescription = value => [label(element('p'), value)] } = {}) {
    const list = element('ul', form);
    for (const [name, values] of entries) {
      const row = element('li');
      const description = element('div');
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
      row.append(label(element('strong'), name), description);
      list.append(row);
    }
    target.append(list);
  }

  /* The one framed group of a topic. The values that decide most come first; the others follow on one line each. */
  function valueFrame(target, items, lead = items.length) {
    const frame = element('dl', 'guide-window is-values');
    items.slice(0, lead).forEach(item => item.classList.add('is-main'));
    frame.append(...items);
    target.append(frame);
  }

  /* Two answers to one question stand side by side with a rule between them. */
  function columns(target, panes) {
    const list = element('ul', 'guide-columns');
    list.append(...panes);
    target.append(list);
  }

  function entryList(target, items, form) {
    const list = element('ul', `isolde-guide-entries ${form}`);
    list.append(...items);
    target.append(list);
  }

  function namedPane(name, nodes, nody) {
    const pane = element('li');
    const title = label(element('strong'), name);
    if (nody) highlightNodyModels(title);
    const copy = element('div');
    copy.append(...nodes);
    pane.append(title, copy);
    return pane;
  }

  /* A list too long to read down shows its names; one entry is open at a time. */
  function fold(group, name, nodes, open) {
    const entry = element('details');
    entry.name = group;
    entry.open = open;
    const page = element('div', 'guide-page');
    page.append(...nodes);
    entry.append(element('summary', '', name), page);
    return entry;
  }

  /* Advice under a list hangs from one pin. */
  function notes(target, lines) {
    if (!lines.length) return;
    const group = element('div', 'guide-notes');
    group.append(...lines.map(line => element('p', 'isolde-guide-note', line)));
    target.append(group);
  }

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

  /* Another layer of content (a fallback, a caution, a reference) stands on its own leaf. */
  function leaf(target, nodes, title) {
    const aside = element('div', 'guide-leaf');
    if (title) aside.append(element('strong', '', title));
    aside.append(...nodes);
    target.append(aside);
    return aside;
  }

  function commandGroup(group, guideParagraphs, order) {
    const list = element('div');
    entryList(list, group.lines.map(line => {
      const [name, copy] = splitRow(line, ' | ');
      return namedPane(name, guideParagraphs(copy));
    }), 'is-commands');
    return fold('guide-command', group.title, list.childNodes, order === 0);
  }

  /* The opening sentence leads; the two effects answer each other. */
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
      if (index) flow.append(element('span', 'isolde-model-arrow', '↔'));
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

  function copyBlock(target, title, payload, note) {
    const block = section(target, title);
    block.classList.add('isolde-guide-copy-block');
    const heading = block.querySelector('.isolde-guide-subtitle');
    if (note) heading.append(' ', element('span', 'isolde-guide-copy-option', note));
    const pre = element('pre', 'isolde-guide-code');
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', title);
    pre.classList.toggle('has-initial', /^[A-Z][a-z ]/.test(payload));
    // The space after a one-letter word would push the first line past the second.
    const alone = /^[A-Z] /.test(payload);
    if (alone) pre.append(payload[0], element('span', 'guide-initial-space', ' '));
    const prose = alone ? payload.slice(2) : payload;
    if (payload === nodyMemory) {
      const split = prose.lastIndexOf('\n[');
      const sample = element('span', 'guide-format-example');
      appendGuideText(pre, prose.slice(0, split));
      appendGuideText(sample, prose.slice(split));
      pre.append(sample);
    } else if (pre.classList.contains('has-initial') && prose.includes('\n')) {
      // Keep the original separators in textContent and the copied payload.
      for (const run of prose.split(/(\n+)/)) {
        if (run.startsWith('\n')) pre.append(element('span', 'guide-paragraph-gap', run));
        else appendGuideText(pre, run);
      }
    } else appendGuideText(pre, prose);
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
    block.append(pre);
    const syncOverflow = () => pre.toggleAttribute('data-overflows', pre.scrollHeight > pre.clientHeight + 2);
    if (typeof ResizeObserver === 'function') new ResizeObserver(syncOverflow).observe(pre);
    requestAnimationFrame(syncOverflow);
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
      } else {
        leaf(section(target, group.title), guideParagraphs(group.lines));
      }
    }
  }

  function settings(target, groups, paths) {
    const routes = paths.map(path => settingsRoute(target, path));
    const links = { '[ 가이던스 보기 ]': ['출력 가이던스', '가이던스 보기'], '[ 기억 지침 보기 ]': ['기억 지침', '기억 지침 보기'] };
    groups.forEach((group, index) => {
      const block = section(index === groups.length - 1 ? routes[1] : routes[0], group.title);
      const values = group.lines.filter(line => line.includes(': ')).map(line => splitRow(line, ': '));
      const items = values.map(([name, value]) => {
        const item = settingValue([name, value]);
        if (links[value]) {
          const [ref, caption] = links[value];
          const button = element('button', 'guide-reference');
          button.type = 'button';
          button.dataset.guideRef = ref;
          button.append(element('span', 'guide-reference-label', caption));
          item.lastElementChild.replaceChildren(button);
        }
        return item;
      });
      if (index === 0) valueFrame(block, items);
      else {
        const wall = element('dl', 'guide-values');
        wall.append(...items);
        block.append(wall);
      }
      notes(block, group.lines.filter(line => !line.includes(': ')));
    });
  }

  /* The status window itself sits here, folded to its cover. A press on the cover unfolds it in place. */
  function statusPreview(target, preview) {
    if (!preview) return;
    const block = section(target, '상태창 미리보기');
    block.classList.add('isolde-guide-preview');
    const frame = element('iframe');
    frame.title = preview.label;
    const direct = element('a', 'preview-direct isolde-guide-external-row', preview.label);
    direct.href = preview.url;
    direct.target = '_blank';
    direct.rel = 'noopener';
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      const style = doc.createElement('style');
      style.textContent = '@media (min-width: 680px) { #root { zoom: 1.18; } }';
      doc.head.append(style);
    });
    frame.fetchPriority = 'high';
    frame.src = preview.url;
    block.append(element('p', 'isolde-guide-note', '누르면 예시로 채운 상태창이 펼쳐집니다.'), direct, frame);
  }
  window.addEventListener('message', event => {
    const height = Number(event.data?.isoldeStatusHeight);
    if (!(height > 0 && height < 8000)) return;
    const frame = [...document.querySelectorAll('.isolde-guide-preview iframe')].find(item => item.contentWindow === event.source);
    if (!frame) return;
    frame.style.blockSize = Math.ceil(height) + 'px';
    frame.dataset.ready = '';
  });

  function status(target, groups, context) {
    const { details, guideParagraphs } = context;
    const overview = details.guide?.find(item => item.title === '상태창 읽기');
    if (overview) paragraphs(target, overview, guideParagraphs);
    statusPreview(target, details.statusPreview);
    let desk;
    for (const group of groups) {
      if (group.title === '값 고치는 법') {
        desk = element('div', 'guide-desk');
        paragraphs(target, group, guideParagraphs).append(desk);
      } else if (group.title === '예시') {
        copyBlock(target, group.title, group.lines.join('\n'));
      } else if (group.lines[0].startsWith('<Isolde')) {
        const block = copyBlock(element('div'), group.title, group.lines.join('\n'));
        desk.append(fold('guide-form', group.title, block.querySelectorAll('.isolde-guide-copy-button, pre'), !desk.childElementCount));
      } else {
        // Fields that describe one thing stay in one group: the people, the scene, the case, and what remains of it.
        const openers = ['mark', 'mode', 'herbSearch', 'userForm'];
        const names = element('div', 'guide-names');
        group.lines.map(line => splitRow(line, ': ')).forEach(([name, copy], index) => {
          if (!index || openers.includes(name)) names.append(element('div'));
          const entry = fold('guide-field', name, [element('strong', '', name), ...guideParagraphs(copy)], !index);
          // Long names take more than one slot so every slate keeps its name on as few lines as possible.
          if (name.length > 16) entry.className = name.length > 24 ? 'is-long' : 'is-wide';
          // A joined name may only break after its slashes.
          entry.firstElementChild.replaceChildren(...name.split(/(?<=\/)/).flatMap((part, at) => at ? [element('wbr'), part] : [part]));
          names.lastElementChild.append(entry);
        });
        const sheet = element('div', 'guide-lexicon');
        sheet.append(names);
        section(target, group.title).append(sheet);
      }
    }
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

  function outputGuidance(target, groups, platform, guideParagraphs) {
    const [usage, ...blocks] = groups;
    const [location, ...notes] = usage.lines;
    const nody = platform === 'nody';
    const intro = section(target);
    intro.append(guideLocation(nody ? '채팅방 설정 → 대화 → 출력 가이던스' : location));
    const guidanceNotes = nody ? [
      '진행을 안정시키려면 아래 가이던스 3개를 추가하세요.'
    ] : notes;
    intro.append(...guidanceNotes.map(line => element('p', '', line)));
    for (const block of nody ? blocks.slice(0, 3) : blocks) {
      const optional = block.title === '소설식 진행과 유저 대필';
      copyBlock(target, block.title, block.lines.join('\n'), optional ? '(선택 사항)' : '');
    }
  }

  function nodySettings(target) {
    settings(target, nodySettingGroups, ['채팅방 설정 → 대화', '채팅방 설정 → 기억']);
  }

  function nodyGuide(target, title, groups, guideParagraphs) {
    if (title === '꼭 유지할 설정') {
      nodySettings(target);
    } else if (title === '모델 추천') {
      rows(section(target, '운용'), nodyModels, { modelPairs: true, nody: true, form: 'isolde-guide-pairs' });
      leaf(section(target, '참고'), guideParagraphs([
        '최소 2개 모델을 번갈아 사용해 말투, 전개의 치우침을 줄이세요.',
        '표현과 전개가 반복되면 모델을 교체하세요.',
        'DeepSeek Flash는 상태창 출력이 잘 되지 않습니다.'
      ]));
    } else if (title === '출력 가이던스') {
      outputGuidance(target, groups, 'nody', guideParagraphs);
    } else if (title === '기억 지침') {
      settingsPath(target, '채팅방 설정 → 기억 → 장기기억 설정');
      const block = copyBlock(target, '요약 방식', nodyMemory);
      columns(block, [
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
    if (platform === 'nody') {
      nodyGuide(target, title, groups, guideParagraphs);
      return;
    }
    if (title === '꼭 유지할 설정') settings(target, groups, ['채팅 설정 → 출력', '채팅 설정 → 기억']);
    else if (title === '모델 추천') modelOperation(target, groups, guideParagraphs);
    else if (title === '출력 가이던스') outputGuidance(target, groups, platform, guideParagraphs);
    else if (title === '기억 지침') {
      const [location, ...payload] = groups[0].lines;
      settingsPath(target, location);
      copyBlock(target, '추가 요약 지침', payload.join('\n'));
    } else groups.forEach(group => (/^(?:채팅방 이전|상태창 복원) 안내$/.test(title) ? usage : paragraphs)(target, group, guideParagraphs));
  }

  function renderPlatformTabs(context) {
    const { body, title } = context;
    const bar = document.getElementById('guide-platform-tabs');
    bar.setAttribute('aria-label', `${title} 플랫폼`);
    const panel = element('div', 'isolde-guide-platform-panel');
    if (title === '꼭 유지할 설정') panel.classList.add('isolde-settings-panel');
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
      if (index !== selectedByTopic.get(title)) select(index);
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
    body.classList.toggle('is-short', ['진행 안내', '채팅방 이전 안내', '상태창 복원 안내', '소재와 서체'].includes(title));
    const platformBar = document.getElementById('guide-platform-tabs');
    platformBar.replaceChildren();
    if (title === '명령어') {
      platformBar.hidden = true;
      body.replaceChildren();
      const index = element('div', 'guide-index');
      index.append(...topic.groups.map((group, order) => commandGroup(group, guideParagraphs, order)));
      body.append(index, element('p', 'isolde-guide-followup isolde-guide-note', '명령어를 직접 입력하거나 상태창의 명령어 버튼을 사용합니다.'));
      return true;
    }
    if (title === '상태창') {
      platformBar.hidden = true;
      body.replaceChildren();
      status(body, topic.groups ?? [{ lines: topic.lines }], context);
      return true;
    }
    platformBar.hidden = !platformTopics.has(title);
    if (!platformBar.hidden) {
      renderPlatformTabs(context);
      return true;
    }
    if (!['진행 안내', '플레이 팁', '추천 플레이', '소재와 서체'].includes(title)) return false;
    body.replaceChildren();
    for (const group of topic.groups ?? [{ lines: topic.lines }]) {
      const block = section(body, group.title);
      if (group.lines?.every(line => /^[^.‘]{2,12}: /.test(line))) {
        rows(block, group.lines.map(line => splitRow(line, ': ')), { form: `isolde-guide-entries is-thread${title === '플레이 팁' ? '' : ' is-chapters'}`, renderDescription: guideParagraphs });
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
          const face = element('summary');
          face.append(image, element('h3', 'play-card-title', card.title));
          const scene = element('details');
          scene.name = 'play-card';
          scene.open = !list.childElementCount;
          scene.append(face, ...guideParagraphs(card.text));
          item.append(scene);
          list.append(item);
        }
      } else {
        for (const line of group.lines) {
          const item = element('li');
          item.append(...guideParagraphs(line));
          list.append(item);
        }
      }
      block.append(list);
    }
    return true;
  };
})();
