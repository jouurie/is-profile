(() => {
  const platformTopics = new Set([
    '로어북 예산', '추천 설정값', '모델 추천', '출력 가이던스', '기억 지침',
    '명령어', '상태창', '채팅방 이전 안내', '상태창 복원 안내'
  ]);
  const selectedByTopic = new Map();
  const platforms = [['elyn', '엘린']];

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
    section(target, group.title).append(...guideParagraphs(group.lines));
  }

  function rows(target, entries, { commands = false, modelPairs = false, className = '', renderDescription = value => [element('p', '', value)] } = {}) {
    const list = element('dl', `isolde-guide-rows ${className}`);
    for (const [name, values] of entries) {
      const row = element('div');
      const label = element('dt');
      if (commands) label.append(element('span', 'isolde-guide-command-platform', '엘린'), element('span', 'isolde-guide-command-platform', '노디'), element('code', '', name));
      else label.textContent = name;
      const description = element('dd');
      for (const value of [].concat(values)) {
        if (modelPairs) description.append(modelValue(value));
        else description.append(...renderDescription(value));
      }
      row.append(label, description);
      list.append(row);
    }
    target.append(list);
  }

  function modelValue(value) {
    if (!value.includes('↔')) return element('p', '', value);
    const [pairing, separate] = value.split(' / 별도 선택: ');
    const group = element('div');
    const flow = element('div', 'isolde-model-flow');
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
    block.classList.add('isolde-guide-copy');
    if (note) block.append(element('p', 'isolde-guide-note', note));
    const pre = element('pre', 'isolde-guide-code', payload);
    const header = element('div', 'isolde-guide-copy-heading');
    const button = element('button', 'isolde-guide-copy-button');
    button.type = 'button';
    button.setAttribute('aria-live', 'polite');
    function label(text) {
      button.textContent = text;
      button.setAttribute('aria-label', `${title} ${text}`);
    }
    label('복사');
    header.append(block.querySelector('.isolde-guide-subtitle'), button);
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
    const names = { elyn: '엘린 상태창 보기' };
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
    for (const group of groups) {
      if (group.lines[0].startsWith('<Isolde')) {
        copyBlock(target, group.title, group.lines.join('\n'));
      } else {
        const block = section(target, group.title);
        rows(block, group.lines.map(line => splitRow(line, ': ')), { className: 'isolde-guide-fields', renderDescription: guideParagraphs });
      }
    }
  }

  function settingsPath(target, path) {
    section(target).append(element('p', 'isolde-guide-location', path));
  }

  function settingsRoute(target, path) {
    const route = element('section', 'isolde-settings-route');
    const heading = element('h3', 'isolde-settings-route-title');
    const [menu, tab] = splitRow(path, ' → ');
    heading.append(element('span', '', menu + ' → '), document.createTextNode(tab));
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
    const intro = section(target);
    intro.append(element('p', 'isolde-guide-location', location));
    intro.append(...guideParagraphs(notes));
    for (const block of blocks) {
      const optional = block.title === '소설식 진행 · 유저 대필';
      const payload = block.lines.filter(line => line !== '(선택 사항)').join('\n');
      copyBlock(target, block.title, payload, optional ? '(선택 사항)' : '');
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
      const commands = groups[0].lines.filter(line => line.startsWith('/')).map(line => splitRow(line, ' | '));
      rows(block, commands, { commands: true, className: 'isolde-guide-commands', renderDescription: guideParagraphs });
      return;
    }
    if (title === '추천 설정값') settings(target, groups, guideParagraphs);
    else if (title === '모델 추천') modelOperation(target, groups, guideParagraphs);
    else if (title === '출력 가이던스') outputGuidance(target, groups, platform, guideParagraphs);
    else if (title === '기억 지침') {
      const [location, ...payload] = groups[0].lines;
      section(target).append(element('p', 'isolde-guide-location', location));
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
    const unavailable = element('span', 'isolde-guide-platform-tab isolde-guide-platform-unavailable', '노디');
    bar.append(unavailable);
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
        const next = { ArrowLeft: 0, ArrowRight: 0, Home: 0, End: 0 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next);
        buttons[next].focus({ preventScroll: true });
      });
    });
    body.replaceChildren(panel);
    select(selectedByTopic.get(title));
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
