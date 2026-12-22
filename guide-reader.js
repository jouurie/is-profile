(() => {
  const platformTopics = new Set([
    '로어북 예산', '추천 설정값', '모델 추천', '출력 가이던스', '기억 지침',
    '명령어', '상태창', '채팅방 이전 안내', '상태창 복원 안내'
  ]);
  const selectedByTopic = new Map();
  const platforms = [['elyn', '엘린'], ['nody', '노디']];

  const nodyMemory = `Write Korean long-term memory within 300 characters. First identify the latest supported facts: who did or knows what, each condition and the action it limits, corrections, refusals and pending choices. Then compress them with the central stated emotional/relationship change. In every clause name the person explicitly when people differ. A later correction replaces the earlier claim: state the corrected fact, not merely that a misunderstanding was cleared. Retain consequential corrections and unresolved conditions before routine hospitality or scenery. Keep proposals, conditional intentions, confirmed agreements and completed actions distinct. Preserve uncertainty and negation. Do not join unrelated facts with an invented cause. For user feelings, follow the user's own words: relief need not mean trust; discomfort need not mean distrust or recovery. Omit unsupported motives. Merge repeats and omit minor details, dialogue and known background. Use the latest confirmed time and place.
Fill this template in Korean; output only these three lines:
[시간: ... | 장소: ...]
감정: ...
사건: ...`;

  const nodyModels = [
    ['가성비', 'Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ GLM 5.3'],
    ['일반', 'Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ Gemini 4 Argon / Gemini 2.5 Pro / Gemini 3.1 Pro / 별도 선택: GPT-6.1 Sol (SFW)'],
    ['고가', 'Claude Opus 5.5 ↔ Gemini 4 Argon / Gemini 4 Carbon / 별도 선택: GPT-5.6 Sol (SFW) · GPT-6.1 Sol (SFW)'],
    ['NSFW', 'Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon / Gemini 2.5 Pro / Gemini 3.1 Pro ↔ GLM 5.3 / Claude Opus 5.5']
  ];

  const nodyModelNotes = [
    ['Gemini 3.8 Flash', '대사가 자연스럽고 진행이 능동적입니다. 다소 부정적으로 전개하는 경향이 있습니다.'],
    ['Gemini 3 Flash', '비용이 낮은 선택지입니다. 3.8 Flash의 전개가 한쪽으로 치우칠 때 사용하세요.'],
    ['GLM 5.3', 'Opus와 비슷한 감정선을 더 가볍게 이어 갑니다.'],
    ['DeepSeek Flash', '저렴한 편이라 긴 대화에서도 비용 부담이 적습니다. 상태창 출력이 잘 되지 않습니다.'],
    ['Kimi 3', '차분하고 정돈된 문장을 씁니다. 답변이 길고 느린 편이라 실제 비용이 커질 수 있습니다.'],
    ['Gemini 2.5 Pro', '캐릭터 해석은 안정적이며 소유욕 · 집착이 강해질 수 있습니다.'],
    ['Gemini 3.1 Pro', 'NSFW로 빠르게 기울고 상황을 야릇하게 몰아가는 경향이 있습니다.'],
    ['Gemini 4 Argon', '생생한 인물별 상호작용과 풍부한 동작 · 감각 묘사에 강합니다.'],
    ['Gemini 4 Carbon', '누가 무엇을 보고 들었는지 짚어, 다음 행동을 자연스럽게 이어 갑니다.'],
    ['Gemini 4 Hydrogen', '가벼운 농담과 다정한 대사를 짧은 호흡으로 주고받습니다.'],
    ['Claude Opus', [
      'Claude Opus 4.6: 순애 · 감정선 복원에 강합니다.',
      'Claude Opus 4.8: 정돈된 문장과 자연스러운 장면 확장에 강합니다.',
      'Claude Opus 5: 캐릭터성과 관계를 유지하며 능동적으로 진행합니다.',
      'Claude Opus 5.5: 능동적인 진행과 4.6에 가까운 감정선이 장점입니다.'
    ]],
    ['GPT-5.6 Sol (SFW)', '밀도 있는 서술과 능동적인 진행이 특징입니다. 여러 인물의 대화 · 복잡한 관계에 강합니다.'],
    ['GPT-6.1 Sol (SFW)', '능동적인 진행과 여러 인물의 티키타카 · 관계 전개에 강합니다.']
  ];

  // The public NODY commands follow the ELYN guide order, with additional herb commands last.
  const nodyCommands = [
    ['이어서', '지금 장면을 이어갑니다.'],
    ['사건', '새 사건을 시작합니다.'],
    ['장면고조', '지금 장면의 긴장감을 높입니다.'],
    ['장면완화', '지금 장면의 긴장감을 낮춥니다.'],
    ['이벤트', '이졸데가 선물이나 장난 같은 일을 시작합니다. 이미 진행 중인 이벤트가 있다면 이어갑니다.'],
    ['회복', '장면은 이어가면서 문체와 서술을 바로잡습니다.'],
    ['스킵', '진행 중인 성인 장면을 줄여 마무리로 넘어갑니다.'],
    ['변신', '이졸데가 당신을 작은 동물로 바꾸거나 다시 사람으로 돌려놓습니다. 이졸데의 마법이 닿을 때만 변신할 수 있습니다.'],
    ['힌트', '지금 장면에서 다음에 무엇을 살펴보거나 시도할지 확인합니다.'],
    ['후일담', '판결과 뒷일을 마친 사건의 소식을 편지로 받습니다.'],
    ['증거추가', '지금 조사 중인 사건의 증거 하나를 보강합니다.'],
    ['누명증거추가', '이졸데의 첫 화형에 관한 누명 증거 중 아직 모으지 않은 조각 하나를 확인합니다.'],
    ['약초추가', '가장 좋은 등급의 약초 한 개를 얻습니다.'],
    ['누명증거', '지금까지 모은 누명 증거를 확인합니다.'],
    ['다음날', '하루 뒤의 상황으로 이어갑니다.'],
    ['다음달', '한 달 뒤의 상황으로 이어갑니다.'],
    ['약초찾기', '지금 있는 곳에서 약초 한 종류를 찾습니다.'],
    ['약초사용', '이미 가지고 있는 약초 한 개를 씁니다.']
  ];

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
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
    if (group.title === '사칭 플레이') {
      for (const line of group.lines) {
        const unit = element('div', 'is-guide-source-unit');
        unit.append(...guideParagraphs([line]));
        block.append(unit);
      }
      return;
    }
    block.append(...guideParagraphs(group.lines));
  }

  function rows(target, entries, { modelPairs = false, className = '', renderDescription = value => [element('p', '', value)] } = {}) {
    const list = element('dl', `isolde-guide-rows ${className}`);
    const sealGroups = modelPairs ? element('div', 'is-model-seal-groups') : null;
    let activeList = list;
    for (const [index, [name, values]] of entries.entries()) {
      if (sealGroups && index % 2 === 0) {
        const group = element('div', 'is-sigil-tag is-model-seal-group');
        activeList = element('dl', `isolde-guide-rows ${className}`);
        group.append(activeList);
        sealGroups.append(group);
      }
      const row = element('div');
      const label = element('dt', '', name);
      const description = element('dd');
      for (const value of [].concat(values)) {
        if (modelPairs) description.append(modelValue(value));
        else description.append(...renderDescription(value));
      }
      row.append(label, description);
      activeList.append(row);
    }
    target.append(sealGroups ?? list);
  }

  function commandTable(target, entries, guideParagraphs) {
    const table = element('table', 'isolde-guide-commands');
    const header = table.createTHead().insertRow();
    for (const label of ['플랫폼', '명령어', '효과']) {
      const cell = element('th', '', label);
      cell.scope = 'col';
      header.append(cell);
    }
    const body = table.createTBody();
    for (const [name, description] of entries) {
      const row = body.insertRow();
      row.insertCell().append(element('span', 'isolde-guide-command-platform', '엘린'), element('span', 'isolde-guide-command-platform', '노디'));
      row.insertCell().append(element('code', '', name));
      row.insertCell().append(...guideParagraphs(description));
    }
    target.append(table);
  }

  function modelValue(value) {
    if (!value.includes('↔')) return element('p', '', value);
    const [pairing, separate] = value.split(' / 별도 선택: ');
    const group = element('div');
    const flow = element('div', 'isolde-model-flow is-sigil-tag is-model-seal-entry');
    pairing.split('↔').forEach((part, index) => {
      if (index) flow.append(element('span', 'isolde-model-arrow', '↔'));
      flow.append(element('span', 'isolde-model-chip', part.trim()));
    });
    group.append(flow);
    if (separate) group.append(element('p', 'isolde-model-separate', '별도 선택: ' + separate));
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
    appendGuideText(pre, payload);
    const header = element('div', 'isolde-guide-copy-heading');
    const button = element('button', 'isolde-guide-copy-button');
    button.type = 'button';
    button.setAttribute('aria-live', 'polite');
    function label(text) {
      button.textContent = text;
      button.toggleAttribute('data-copied', text === '복사됨');
      button.setAttribute('aria-label', `${title} ${text}`);
    }
    label('복사');
    header.append(heading, button);
    block.prepend(header);
    let reset;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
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
  }

  function guideReference(target, title, description) {
    const line = element('p');
    const button = element('button', 'guide-reference', title);
    button.type = 'button';
    button.dataset.guideRef = title;
    line.append(description, button, '에서 확인할 수 있습니다.');
    target.append(line);
  }

  function modelOperation(target, groups, guideParagraphs) {
    for (const group of groups) {
      if (group.title === '운용') {
        const block = section(target, group.title);
        const [economy, economyNote, ...rest] = group.lines;
        const [name, choices] = splitRow(economy, ': ');
        rows(block, [[name, [choices, economyNote]], ...rest.map(line => splitRow(line, ': '))], { modelPairs: true });
      } else if (group.title === '모델별 특징 · 개별 추론') {
        const block = section(target, '모델별 특징과 추론 설정');
        const entries = [];
        for (const line of group.lines) {
          if (line.includes(': ') && !line.startsWith('Opus 4.') && !line.startsWith('Opus 5')) {
            const [name, reasoning] = splitRow(line, ': ');
            entries.push([name, [reasoning]]);
          } else {
            entries.at(-1)[1].push(line);
          }
        }
        rows(block, entries, { className: 'isolde-guide-models', renderDescription: guideParagraphs });
      } else if (group.title === '참고') {
        paragraphs(target, group, guideParagraphs);
      }
    }
    guideReference(target, '추천 설정값', '기본 설정과 장면별 추론 설정은 ');
  }

  function settings(target, groups, guideParagraphs) {
    const modelGroups = window.profileText?.guide?.find(item => item.title === '모델 추천')?.groups ?? [];
    const common = modelGroups.find(group => group.title === '공통 설정');
    const tuning = modelGroups.find(group => group.title === '추론 조절');
    if (common) {
      const block = section(target, '기본 설정');
      const pairs = common.lines.filter(line => line.includes(': ')).map(line => splitRow(line, ': '));
      rows(block, pairs);
      for (const line of common.lines.filter(line => !line.includes(': '))) {
        block.append(element('p', 'isolde-guide-note', line));
      }
    }
    groups.forEach(group => paragraphs(target, group, guideParagraphs));
    if (tuning) {
      const block = section(target, tuning.title);
      const scenarios = tuning.lines.filter(line => line.includes(': '));
      rows(block, scenarios.map(line => splitRow(line, ': ')));
      for (const line of tuning.lines.filter(line => !line.includes(': '))) {
        block.append(element('p', 'isolde-guide-note', line));
      }
    }
    guideReference(target, '모델 추천', '모델별 특징은 ');
  }

  function statusPreview(target, platform, details, appendStatusPreviews) {
    const previews = element('div');
    appendStatusPreviews(previews);
    const names = { elyn: '엘린 상태창 보기', nody: '노디 상태창 보기' };
    const preview = details.statusPreviews?.find(entry => entry.label === names[platform]);
    const link = [...previews.querySelectorAll('a')].find(anchor => anchor.textContent === preview?.label);
    if (!link) return;
    link.textContent = '상태창 미리보기';
    const block = section(target);
    block.classList.add('isolde-guide-preview');
    block.append(link, element('p', 'isolde-guide-note', '미리보기에서는 예시로 채운 상태창을 볼 수 있습니다.'));
  }

  function status(target, groups, platform, context) {
    const { details, guideParagraphs, appendStatusPreviews } = context;
    const overview = details.guide?.find(item => item.title === '상태창 읽기');
    if (overview) paragraphs(target, overview, guideParagraphs);
    statusPreview(target, platform, details, appendStatusPreviews);
    if (platform === 'nody') {
      const format = section(target, '출력 형식');
      format.append(element('p', '', '노디에서는 답변 끝의 status 코드 블록에 상태가 JSON 형식으로 기록됩니다.'));
      return;
    }
    for (const group of groups) {
      if (group.lines[0].startsWith('<Isolde')) {
        copyBlock(target, group.title, group.lines.join('\n'));
      } else {
        const block = section(target, group.title);
        rows(block, group.lines.map(line => splitRow(line, ': ')), { className: 'isolde-guide-fields', renderDescription: guideParagraphs });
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
    section(target).append(guideLocation(path));
  }

  function settingsRoute(target, path) {
    const route = element('section', 'isolde-settings-route');
    const heading = element('h3', 'isolde-settings-route-title');
    const [menu, tab] = splitRow(path, ' → ');
    heading.append(element('span', '', menu + ' › '), document.createTextNode(tab));
    route.append(heading);
    target.append(route);
    return route;
  }

  function settingsRows(target, title, values) {
    const block = section(target, title, 'h4');
    rows(block, values.map(value => splitRow(value, ': ')));
    return block;
  }

  function outputGuidance(target, groups, platform, guideParagraphs) {
    const [usage, ...blocks] = groups;
    const [location, ...notes] = usage.lines;
    const nody = platform === 'nody';
    const intro = section(target);
    intro.append(guideLocation(nody ? '채팅방 설정 → 대화 → 출력 가이던스' : location));
    const guidanceNotes = nody ? [
      '진행을 안정시키려면 아래 기본 가이던스 2개를 추가하세요. 분량과 리듬도 조절하려면 선택 가이던스를 함께 추가하세요.',
      '더 긴 답변과 일정한 문단 구성을 원할 때만 분량·리듬 가이던스를 추가하세요.'
    ] : notes;
    intro.append(...guideParagraphs(guidanceNotes));
    for (const block of nody ? blocks.slice(0, 3) : blocks) {
      const optional = nody ? block.title === '분량 · 리듬' : block.title === '소설식 진행 · 유저 대필';
      const payload = block.lines.filter(line => line !== '(선택 사항)').join('\n');
      copyBlock(target, block.title, payload, optional ? '(선택 사항)' : '');
    }
  }

  function nodySettings(target) {
    const conversation = settingsRoute(target, '채팅방 설정 → 대화');
    const response = settingsRows(conversation, '답변', [
      '출력량: 길게', '최대 출력량: 6,000토큰', '추론 조절: 최대 권장', '로어북 예산: 50,000자', '출력 속도: 즉시'
    ]);
    response.append(element('p', 'isolde-guide-note', '응답이 너무 느리거나 캐시 사용량이 부담되면 ‘꼼꼼히’로 낮춰 보세요.'));
    settingsRows(conversation, '추천 답변 문체', ['지문 표기: 안 씀', '인칭: 3인칭', '시제: 과거']);
    settingsRows(conversation, '문체', ['지문 별표 쓰기: 끔']);
    const output = section(conversation, '출력 가이던스', 'h4');
    rows(output, [['역할극 유지', '적용'], ['관계 진행', '적용'], ['분량 · 리듬', '선택 적용']]);
    guideReference(output, '출력 가이던스', '가이던스 내용과 입력 위치는 ');
    settingsRows(conversation, 'AI 연기 방식', ['이야기 전개: 차분하게 또는 적극적으로', '캐릭터 태도: 중립 또는 거칠게']);
    settingsRows(conversation, '기타', ['상태창 표시: 켬']);
    const memorySettings = settingsRoute(target, '채팅방 설정 → 기억');
    settingsRows(memorySettings, '대화 기억 범위', ['최근 대화: 5턴']);
    const memory = section(memorySettings, '장기기억 설정', 'h4');
    rows(memory, [['요약 주기', '5턴'], ['요약 글자수', '6,000자'], ['자동으로 요약하기', '켬']]);
    guideReference(memory, '기억 지침', '요약 방식과 입력 위치는 ');
  }

  function nodyGuide(target, title, groups, guideParagraphs) {
    if (title === '추천 설정값') {
      nodySettings(target);
    } else if (title === '로어북 예산') {
      paragraphs(target, { lines: [
        '로어북은 키워드가 나올 때만 꺼내 쓰는 설정입니다.',
        '로어북 예산은 한 번의 답변에 가져올 수 있는 로어북 내용의 글자수 한도이며, 캐시 금액이 아닙니다.',
        '내용이 예산 한도로 잘리지 않도록 최대로 설정하는 것을 권장합니다.\n\n예산을 높이면 더 많은 설정을 담는 대신 매 턴 캐시 사용량도 늘 수 있습니다.',
        '권장 예산은 ‘모델 추천’에서 확인할 수 있습니다.'
      ] }, guideParagraphs);
    } else if (title === '모델 추천') {
      rows(section(target, '운용'), nodyModels, { modelPairs: true });
      rows(section(target, '모델별 특징'), nodyModelNotes, { className: 'isolde-guide-models', renderDescription: guideParagraphs });
      paragraphs(target, { title: '참고', lines: [
        '최소 2개 모델을 번갈아 사용해 말투와 전개의 치우침을 줄이세요.',
        '표현과 전개가 반복되면 모델을 교체하세요.'
      ] }, guideParagraphs);
      guideReference(target, '추천 설정값', '기본 설정은 ');
    } else if (title === '출력 가이던스') {
      outputGuidance(target, groups, 'nody', guideParagraphs);
    } else if (title === '기억 지침') {
      settingsPath(target, '채팅방 설정 → 기억 → 장기기억 설정');
      copyBlock(target, '요약 방식', nodyMemory);
      paragraphs(target, { lines: [
        '요약 방식 입력란에 붙여 넣으세요.\n\n다음 요약부터 적용되며, 구간별 요약이 장기기억에 덧붙습니다.\n\n확정 사실은 별도 목록으로 쌓입니다.',
        '중요한 약속·기한·조건은 확정 사실이나 노트에도 남겨두세요.'
      ] }, guideParagraphs);
    } else if (title === '채팅방 이전 안내') {
      for (const group of groups) {
        paragraphs(target, { ...group, lines: group.lines.map(line =>
          line === 'https://rentry.co/rp-handoff-note' ? 'https://rentry.co/rp-handoff-note-nody' : line) }, guideParagraphs);
      }
    } else if (title === '상태창 복원 안내') {
      target.append(element('p', 'isolde-guide-empty', '준비 중'));
    }
  }

  function renderPlatformContent(target, platform, context) {
    const { title, topic, guideParagraphs } = context;
    const groups = topic.groups ?? [{ lines: topic.lines }];
    if (title === '상태창') {
      status(target, groups, platform, context);
      return;
    }
    if (title === '명령어') {
      const block = section(target);
      const commands = platform === 'nody'
        ? nodyCommands.map(([name, description]) => ['/' + name, description])
        : groups[0].lines.filter(line => line.startsWith('/')).map(line => splitRow(line, ' | '));
      commandTable(block, commands, guideParagraphs);
      return;
    }
    if (platform === 'nody') {
      nodyGuide(target, title, groups, guideParagraphs);
      return;
    }
    if (title === '추천 설정값') settings(target, groups, guideParagraphs);
    else if (title === '모델 추천') modelOperation(target, groups, guideParagraphs);
    else if (title === '출력 가이던스') outputGuidance(target, groups, platform, guideParagraphs);
    else if (title === '기억 지침') {
      const [location, ...payload] = groups[0].lines;
      section(target).append(guideLocation(location));
      copyBlock(target, '추가 요약 지침', payload.join('\n'));
    } else groups.forEach(group => paragraphs(target, group, guideParagraphs));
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
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next);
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
    platformBar.hidden = !platformTopics.has(title);
    if (!platformBar.hidden) {
      renderPlatformTabs(context);
      return true;
    }
    if (title !== '추천 플레이' && title !== '플레이 팁') return false;
    body.replaceChildren();
    let selectedCard = null;
    for (const group of topic.groups ?? [{ lines: topic.lines }]) {
      const block = section(body, group.title);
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
