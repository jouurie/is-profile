/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';

  const storyCardImages = {
    "trial": "https://cdn.imgchest.com/files/1af2d1949139.webp",
    "village": "https://cdn.imgchest.com/files/5f03e5e9c4e3.webp",
    "stain": "https://cdn.imgchest.com/files/8373cc2ae61c.webp",
    "inquisitors": "https://cdn.imgchest.com/files/da18bd406cca.webp",
    "isolde": "https://cdn.imgchest.com/files/c603d74266cd.webp",
    "epilogue": "https://cdn.imgchest.com/files/bd35d2cdc58b.webp"
  };
  const portraitImages = {
    "morwen": {
      "preview": "https://cdn.imgchest.com/files/c260605f014c.webp",
      "small": "https://cdn.imgchest.com/files/4b28fc3b7251.webp",
      "full": "https://cdn.imgchest.com/files/2ac346ee9d62.webp",
      "plate": "https://cdn.imgchest.com/files/5f132ca0c9a3.webp"
    },
    "mirelle": {
      "preview": "https://cdn.imgchest.com/files/6a9b1be4c095.webp",
      "small": "https://cdn.imgchest.com/files/82ee9663ce8e.webp",
      "full": "https://cdn.imgchest.com/files/acd2ecd4f741.webp",
      "plate": "https://cdn.imgchest.com/files/f22bd4b60fbd.webp"
    },
    "seraphine": {
      "preview": "https://cdn.imgchest.com/files/e24a4e641ce5.webp",
      "small": "https://cdn.imgchest.com/files/95e2ec0e1e0e.webp",
      "full": "https://cdn.imgchest.com/files/feccd028da28.webp",
      "plate": "https://cdn.imgchest.com/files/30c75f0ce48b.webp"
    },
    "orsel": {
      "preview": "https://cdn.imgchest.com/files/6c729ff6756c.webp",
      "small": "https://cdn.imgchest.com/files/b0b667bb7979.webp",
      "full": "https://cdn.imgchest.com/files/e1973cb4fe5b.webp",
      "plate": "https://cdn.imgchest.com/files/f76d50622664.webp"
    },
    "risara": {
      "preview": "https://cdn.imgchest.com/files/8a8cee8fb783.webp",
      "small": "https://cdn.imgchest.com/files/0ca5ad00db91.webp",
      "full": "https://cdn.imgchest.com/files/3dc662701d51.webp",
      "plate": "https://cdn.imgchest.com/files/41ce99e0b782.webp"
    },
    "inquisitor": {
      "preview": "https://cdn.imgchest.com/files/1c168990685b.webp",
      "small": "https://cdn.imgchest.com/files/443d6d4e957a.webp",
      "full": "https://cdn.imgchest.com/files/6cd96926efca.webp",
      "plate": "https://cdn.imgchest.com/files/39c82bbdbc43.webp"
    }
  };
  const character = window.characterSite;
  if (!character) {
    document.getElementById('data-error').hidden = false;
    return;
  }

  const byId = (id) => document.getElementById(id);
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const content = byId('site-content');
  const menu = byId('site-menu');
  const footer = byId('site-footer');
  const sectionLinks = [...menu.querySelectorAll('.atlas-rail a')];
  const previousSection = footer.querySelector('[rel="prev"]');
  const nextSection = footer.querySelector('[rel="next"]');
  const currentSection = footer.querySelector('[aria-current="page"] span');
  const menuButton = document.querySelector('.menu-button');
  const characterList = header.querySelector('.other-characters');
  const details = window.characterDetails ?? {};
  const full = window.profileText;
  const screens = new Map(
    [...content.querySelectorAll('[data-screen]')].map((screen) => [screen.dataset.screen, screen])
  );

  function element(tag, label) {
    const node = document.createElement(tag);
    if (label !== undefined) node.append(...(tag === 'p' ? window.sentenceLines(label) : [label]));
    return node;
  }

  function proseSentences(line) {
    return line.split(/\r?\n\r?\n|(?<=[다요]\.) +(?=\S)/u);
  }

  function paragraphNodes(entries, render = line => element('p', line)) {
    const lines = Array.isArray(entries) ? entries : [entries];
    return lines.filter(Boolean).flatMap(line => line.split(/\r?\n\r?\n/u).map(render));
  }

  function paragraphs(target, entries) {
    target.replaceChildren(...paragraphNodes(entries));
  }

  function secureLink(candidate) {
    try {
      const destination = new URL(candidate);
      if (destination.protocol === 'https:') return destination.href;
    } catch {
      // Require a valid absolute address for external links.
    }
  }

  function addOption(select, index, label) {
    const option = element('option', label);
    option.value = String(index);
    select.append(option);
  }

  function openOutside(link, href) {
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
  }

  function guideParagraph(line) {
    const resourceLabel = /^https:\/\/rentry\.co\/rp-handoff-note(?:-nody)?$/.test(line) ? 'RP 인계 방법'
      : /^https:\/\/rentry\.co\/rp-status-recovery-isolde(?:-nody)?$/.test(line) ? '상태창 복원 방법' : '';
    if (resourceLabel) {
      const link = element('a');
      link.className = 'isolde-guide-external-row';
      openOutside(link, line);
      link.append(element('span', resourceLabel));
      link.firstElementChild.className = 'guide-reference-label';
      return link;
    }
    const paragraph = element('p');
    const reference = /‘(플레이 팁|꼭 유지할 설정|모델 추천|출력 가이던스)’/.exec(line);
    if (reference) {
      const topic = reference[1];
      const button = element('button');
      button.type = 'button';
      button.className = 'guide-reference';
      const label = element('span', topic);
      label.className = 'guide-reference-label';
      button.append(label);
      button.dataset.guideRef = topic;
      paragraph.append(...window.sentenceLines(line.slice(0, reference.index)), button, line.slice(reference.index + reference[0].length));
      return paragraph;
    }
    const links = line.matchAll(/https:\/\/(?:www\.)?rentry\.(?:co|org)\/[\w/-]+(?:#[\w-]+)?/gi);
    let end = 0;
    for (const match of links) {
      const slug = new URL(match[0]).pathname;
      const label = slug.startsWith('/rp-status-recovery') ? '상태창 복원 안내'
        : ['/rp-handoff-note', '/rp-handoff-note-nody'].includes(slug) ? '채팅방 이전 안내' : '자세한 안내';
      const link = element('a', label);
      openOutside(link, match[0]);
      paragraph.append(...window.sentenceLines(line.slice(end, match.index)), link);
      end = match.index + match[0].length;
    }
    paragraph.append(...window.sentenceLines(line.slice(end)));
    return paragraph;
  }

  const guideParagraphs = entries => {
    const nodes = paragraphNodes(entries, guideParagraph);
    if (nodes.length < 4 || !nodes.every(node => node.localName === 'p' && !node.querySelector(':scope > :not(br)'))) return nodes;
    const combined = [];
    for (let index = 0; index < nodes.length; index += 2) {
      const paragraph = nodes[index];
      if (nodes[index + 1]) paragraph.append(' ', element('br'), ...nodes[index + 1].childNodes);
      combined.push(paragraph);
    }
    return combined;
  };

  function appendStatusPreview(explanation) {
    const preview = details.statusPreview;
    if (!preview || !/^component-preview\/[\w-]+\.html$/.test(preview.url)) return;
    const previews = element('ul');
    previews.className = 'status-previews';
    const item = element('li');
    const link = element('a', preview.label);
    openOutside(link, preview.url);
    item.append(link);
    previews.append(item);
    explanation.append(previews);
  }

  function writeGroups(target, groups) {
    target.replaceChildren();
    for (const group of groups) {
      const block = element('div');
      block.className = 'source-group';
      if (group.title) block.append(element('h4', group.title));
      for (const line of group.lines) {
        if (/^(<Isolde|[A-Z][a-z]+ .{80})/.test(line)) {
          block.append(element('pre', line));
        } else {
          block.append(...guideParagraphs(line));
        }
      }
      // Keep the source group's ordered prose together instead of producing a run of isolated sentences.
      const prose = [...block.children].filter(child => child.localName === 'p');
      if (prose.length >= 4 && (target.id === 'profile-body' || prose.every(child => !child.querySelector(':scope > :not(br)')))) {
        for (let index = 0; index + 1 < prose.length; index += 2) {
          if (prose[index].nextElementSibling !== prose[index + 1]) continue;
          prose[index].append(' ', element('br'), ...prose[index + 1].childNodes);
          prose[index + 1].remove();
        }
      }
      if (target.id === 'profile-body') {
        for (const paragraph of block.querySelectorAll(':scope > p')) {
          if (paragraph.querySelector(':scope > :not(br)')) continue;
          const lines = [element('span')];
          for (const node of [...paragraph.childNodes]) {
            if (node.nodeName === 'BR') lines.push(element('span'));
            else lines[lines.length - 1].append(node);
          }
          for (const line of lines) line.className = 'profile-line';
          paragraph.replaceChildren(...lines);
        }
      }
      target.append(block);
    }
  }

  function signedHeading(heading, korean, english) {
    if (!english) return;
    const name = element('span', korean);
    name.className = 'heading-ink';
    const script = element('span', english);
    script.className = 'heading-script';
    script.setAttribute('aria-hidden', 'true');
    script.lang = 'en';
    const stack = element('span');
    stack.className = 'heading-signature';
    stack.append(name, script);
    heading.replaceChildren(stack);
  }

  // stage-carry.js is loaded after this file; the first record is written before it and needs no turn.
  const turnRecord = (change, back, ...leaves) => window.stageCarry ? window.stageCarry.turnRecord(change, back, ...leaves) : change();

  function renderEntryIndex({ entries, list, select, title, copy, role, illustration, portrait, labelFor = entry => entry.title ?? entry.name }) {
    let selectedIndex = -1;
    const navigableStrip = portrait || list.id === 'world-terms-list';
    const buttons = entries.map((entry, index) => {
      const label = labelFor(entry);
      const button = element('button');
      button.type = 'button';
      button.classList.add('is-side-tab');
      if (!portrait) button.dataset.choiceIndex = choiceOrdinals[index];
      button.setAttribute('aria-controls', select.getAttribute('aria-controls'));
      button.append(element('span', label));
      if (portrait && entry.portraitId) {
        const sigil = element('span');
        sigil.className = 'witch-sigil';
        sigil.dataset.sigil = entry.portraitId;
        sigil.setAttribute('aria-hidden', 'true');
        button.prepend(sigil);
      }
      button.addEventListener('click', () => turnTo(index));
      const item = element('li');
      item.append(button);
      list.append(item);
      addOption(select, index, label);
      return button;
    });

    function turnTo(index) {
      if (index !== selectedIndex) turnRecord(() => choose(index), index < selectedIndex, title.closest('.is-person-notes') ?? title.closest('article'));
    }
    function choose(index) {
      if (index === selectedIndex) return;
      selectedIndex = index;
      const entry = entries[index];
      title.closest('article').scrollTop = 0;
      title.textContent = entry.title ?? entry.name;
      if (illustration) {
        const art = illustration.items?.[entry.title];
        if (illustration.frame) illustration.frame.hidden = !art;
        illustration.image.hidden = !art;
        illustration.image.alt = art?.alt ?? '';
        if (art) illustration.image.src = art.src;
        else illustration.image.removeAttribute('src');
      }
      if (portrait) {
        portrait(entry);
        const id = entry.portraitId;
        if (id) signedHeading(title, title.textContent, id[0].toUpperCase() + id.slice(1));
        byId('people-picker-sigil').dataset.sigil = entry.portraitId ?? '';
      }
      if (role) {
        role.textContent = entry.role ?? '';
        role.hidden = !entry.role;
      }
      if (entry.groups) writeGroups(copy, entry.groups);
      else paragraphs(copy, entry.body);
      if (entry.related) {
        const link = element('a', entry.related.label);
        link.className = 'entry-related';
        link.href = entry.related.href;
        copy.append(link);
      }
      if (navigableStrip && list.clientWidth && list.scrollWidth > list.clientWidth) {
        const bounds = list.getBoundingClientRect();
        // The entering button slides inside its stationary list item.
        const item = buttons[index].parentElement.getBoundingClientRect();
        if (item.left < bounds.left || item.right > bounds.right) list.scrollLeft += item.left - bounds.left;
      }
      select.selectedIndex = index;
      buttons.forEach((button, order) => button.setAttribute('aria-pressed', String(order === index)));
    }

    if (entries.length) {
      select.addEventListener('change', () => turnTo(select.selectedIndex));
      if (navigableStrip) list.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
        const next = (selectedIndex + step + buttons.length) % buttons.length;
        turnTo(next);
        buttons[next].focus({preventScroll: true});
      });
      choose(0);
    }
    return choose;
  }

  for (const token of ['accent', 'ink', 'muted', 'rule']) {
    if (character[token]) root.style.setProperty(`--${token}`, character[token]);
  }

  const artwork = byId('character-art');
  function loadScene(view) {
    const path = view === 'home' ? null : (character.menuBlurBackgrounds?.[view] ?? character.menuBackgrounds[view]);
    artwork.hidden = !path;
    if (!path) artwork.removeAttribute('src');
    else if (artwork.getAttribute('src') !== path) artwork.src = path;
    if (view !== 'home') return;
    if (!(character.homeBackgroundBlur || character.homeBackground) || !character.homePortrait) return;
    const background = byId('home-background');
    const figure = byId('home-portrait');
    if (figure.hasAttribute('src')) return;
    background.src = character.homeBackgroundBlur ?? character.homeBackground;
    // 반쯤 받은 인물이 잘려 보이지 않게, 다 받은 뒤 한 번에 드러낸다.
    figure.style.opacity = 0;
    figure.src = character.homePortrait;
    figure.decode().catch(() => {}).then(() => {
      figure.style.opacity = '';
      figure.animate([{ opacity: 0 }, {}], { duration: 219, easing: 'ease-out' });
    });
    artwork.parentElement.classList.add('scene--layered');
  }

  const portrait = document.querySelector('.profile-portrait');
  if (character.profileArt) {
    const image = portrait.querySelector('img');
    portrait.classList.add('profile-portrait--landscape');
    image.addEventListener('error', () => { portrait.hidden = true; }, { once: true });
    const fitProfileArtwork = () => {
      if (!image.naturalHeight) return;
      portrait.style.setProperty('--is-profile-native-height', image.naturalHeight + 'px');
      portrait.toggleAttribute('data-native-limited', image.naturalHeight < innerHeight * .75);
    };
    image.addEventListener('load', fitProfileArtwork);
    window.addEventListener('resize', fitProfileArtwork, { passive: true });
    image.loading = 'lazy';
    image.src = character.profileArt;
    if (image.complete) fitProfileArtwork();
    portrait.hidden = false;
  }

  const brandSigil = byId('brand-sigil');
  const requestedSigil = `sigil-${character.sigil}`;
  brandSigil.setAttribute('href', byId(requestedSigil) ? `#${requestedSigil}` : '#sigil-quill');
  byId('brand-name').textContent = `LORE OF ${character.latin}`;
  characterList.querySelector('.current-character').textContent = character.latin;
  byId('hero-epithet').firstElementChild.textContent = character.epithet;
  byId('hero-latin').textContent = character.latin;
  byId('hero-name').textContent = character.name;
  byId('hero-quote').textContent = character.quote;
  const chatPicker = document.querySelector('.chat-picker');
  const elynLink = byId('chat-elyn');
  const elynDestination = secureLink(character.link);
  if (elynDestination) elynLink.href = elynDestination;
  else elynLink.hidden = true;
  document.addEventListener('click', event => {
    if (!chatPicker.contains(event.target) || elynLink.contains(event.target)) chatPicker.open = false;
  });
  chatPicker.addEventListener('keydown', event => {
    if (event.key === 'Escape' && chatPicker.open) {
      chatPicker.open = false;
      byId('character-link').focus();
    }
  });
  const workMeta = byId('work-meta');
  const triggerWarning = byId('tw-dialog');
  const tags = byId('work-tags');
  for (const tag of full?.tags ?? []) {
    const item = element('li');
    item.append(element('span', tag));
    tags.append(item);
  }
  byId('tw-copy').textContent = full?.warnings ?? '';
  byId('tw-open').hidden = !full?.warnings;
  workMeta.hidden = !(full?.tags?.length || full?.warnings);
  byId('tw-open').addEventListener('click', () => triggerWarning.showModal());

  // Each tab owns one panel. Selecting a topic leaves the page's navigation and scroll owner in place.
  const profileOrdinals = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const choiceOrdinals = [...profileOrdinals, 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function topicNavigation(prefix, groups, onSelect) {
    const nav = byId(prefix + '-tabs');
    const panel = byId(prefix + '-panel');
    const buttons = [];
    const compactMenus = [];
    function turnTo(button) {
      const current = buttons.findIndex(item => item.getAttribute('aria-selected') === 'true');
      const next = buttons.indexOf(button);
      if (next === current) return;
      // Topic changes replace the platform controls. Commit them together with
      // the selection so rapid input never targets the outgoing panel.
      if (prefix === 'guide') choose(button);
      else turnRecord(() => choose(button), next < current, byId('profile-title').parentElement);
    }
    function choose(button) {
      if (button.getAttribute('aria-selected') === 'true') return;
      for (const item of buttons) {
        const active = item === button;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      }
      for (const select of compactMenus) {
        select.value = [...select.options].some(option => option.value === button.id) ? button.id : '';
        select.closest('.topic-group').classList.toggle('current-group', Boolean(select.value));
      }
      panel.setAttribute('aria-labelledby', button.id);
      const heading = byId(prefix + '-title');
      heading.textContent = button.textContent;
      if (prefix === 'guide' && button.dataset.choiceIndex) heading.dataset.choiceIndex = button.dataset.choiceIndex;
      onSelect(button.textContent);
      const scroller = prefix === 'guide' ? byId('guide-body') : panel.closest('.profile-record');
      scroller.scrollTop = 0;
    }
    for (const group of groups) {
      const section = element('div');
      section.className = 'topic-group';
      section.setAttribute('role', 'presentation');
      if (group.label) section.append(element('p', group.label));
      const options = element('div');
      options.className = 'topic-options';
      let compact;
      if (prefix === 'guide' && group.label) {
        compact = element('select');
        compact.className = 'compact-topic-menu';
        compact.setAttribute('aria-label', group.label);
        compact.setAttribute('aria-controls', panel.id);
        const label = element('option', group.label);
        label.value = '';
        label.disabled = true;
        compact.append(label);
        compact.addEventListener('change', () => {
          if (compact.value) turnTo(byId(compact.value));
        });
        compactMenus.push(compact);
      }
      for (const title of group.items) {
        const button = element('button', title);
        button.type = 'button';
        button.classList.add('is-side-tab');
        if (prefix === 'profile') button.dataset.profileIndex = profileOrdinals[buttons.length];
        else button.dataset.choiceIndex = choiceOrdinals[buttons.length];
        button.id = prefix + '-tab-' + (buttons.length + 1);
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-controls', panel.id);
        button.addEventListener('click', () => turnTo(button));
        buttons.push(button);
        options.append(button);
        if (compact) addOption(compact, button.id, title);
      }
      section.append(options);
      if (compact) section.append(compact);
      nav.append(section);
    }
    {
      const narrow = matchMedia('(max-width: 40rem), (max-width: 59.99rem) and (max-height: 40rem)');
      const sidebar = matchMedia('(min-width: 60rem)');
      const setRole = () => {
        nav.setAttribute('role', compactMenus.length && narrow.matches ? 'group' : 'tablist');
        if (sidebar.matches || prefix === 'profile') nav.setAttribute('aria-orientation', 'vertical');
        else nav.removeAttribute('aria-orientation');
      };
      narrow.addEventListener('change', setRole);
      sidebar.addEventListener('change', setRole);
      setRole();
    }
    nav.addEventListener('keydown', event => {
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      const vertical = nav.getAttribute('aria-orientation') === 'vertical';
      const next = { [vertical ? 'ArrowDown' : 'ArrowRight']: (index + 1) % buttons.length,
        [vertical ? 'ArrowUp' : 'ArrowLeft']: (index + buttons.length - 1) % buttons.length,
        Home: 0, End: buttons.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus({ preventScroll: true });
      if (vertical) buttons[next].scrollIntoView({block: 'nearest'});
      turnTo(buttons[next]);
    });
    if (buttons.length) choose(buttons[0]);
    return buttons;
  }

  const profile = Array.isArray(character.profile) ? character.profile : [character.profile];
  const quote = profile.find(line => line?.startsWith('“'));
  const example = profile.filter(line => line && line !== quote);
  const intro = full?.intro ?? example;
  // Preserve every supplied source paragraph. The authored six groups have
  // separate scene/relationship and investigation roles; no text is rewritten.
  const sceneGroups = intro.length === 6 ? [intro[1], intro[3], intro[5]] : intro.slice(0, Math.ceil(intro.length / 2));
  const clueGroups = intro.length === 6 ? [intro[0], intro[2], intro[4]] : intro.slice(Math.ceil(intro.length / 2));
  for (const [panelId, groups] of [['intro-copy', sceneGroups], ['intro-clues', clueGroups]]) {
    const panel = byId(panelId);
    for (const group of groups) {
      const unit = element('div');
      unit.className = 'is-intro-source-unit';
      paragraphs(unit, group);
      panel.append(unit);
    }
  }
  const syncIntroScrollEdge = panel => {
    panel.dataset.scrollEnd = panel.scrollHeight - panel.clientHeight - panel.scrollTop > 1 ? 'pending' : 'reached';
  };
  for (const panel of [byId('intro-copy'), byId('intro-clues')]) {
    panel.addEventListener('scroll', () => syncIntroScrollEdge(panel), {passive:true});
    const scrollObserver = new ResizeObserver(() => syncIntroScrollEdge(panel));
    scrollObserver.observe(panel);
  }
  const introTabs = [byId('intro-story-tab'), byId('intro-clue-tab')];
  const passage = byId('intro-passage');
  const accounts = passage.querySelectorAll('.passage-lines > div');
  byId('elder-statement').textContent = character.openings[0].dialogue;
  let introTop = 0;
  const selectIntroTab = (index, focus = false) => {
    introTabs.forEach((button, i) => {
      const active = i === index;
      accounts[i].setAttribute('aria-hidden', String(!active));
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      const panel = byId(button.getAttribute('aria-controls'));
      panel.hidden = !active;
      if (active) { panel.scrollTop = 0; syncIntroScrollEdge(panel); }
    });
    if (focus) introTabs[index].focus({preventScroll:true});
    if (matchMedia('(max-width: 59.99rem)').matches) {
      const clipped = passage.getBoundingClientRect().bottom - content.getBoundingClientRect().bottom;
      if (clipped > 0) content.scrollTop += clipped;
    }
  };
  const turnIntroTab = (index, focus) => {
    if (introTabs[index].getAttribute('aria-selected') === 'true') return;
    selectIntroTab(index, focus);
  };
  introTabs.forEach((button, index) => {
    button.addEventListener('click', () => turnIntroTab(index));
    button.addEventListener('keydown', event => {
      const target = {ArrowLeft:1-index, ArrowRight:1-index, Home:0, End:1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      turnIntroTab(target, true);
    });
  });
  if (full?.hook) {
    const hook = byId('intro-hook');
    const connective = '그러다 저주가 닥치면';
    const quotation = '‘마녀의 신부’라';
    const phraseNode = text => { const span = element('span', text); span.className = 'is-hook-phrase'; return span; };
    const breakAt = full.hook.indexOf(' ' + connective);
    if (breakAt < 0) {
      hook.textContent = full.hook;
    } else {
      const first = full.hook.slice(0, breakAt + 1);
      const quoteAt = first.indexOf(quotation);
      const firstNodes = quoteAt < 0 ? [document.createTextNode(first)] : [
        document.createTextNode(first.slice(0, quoteAt)),
        phraseNode(quotation),
        document.createTextNode(first.slice(quoteAt + quotation.length))
      ];
      hook.replaceChildren(...firstNodes, document.createElement('br'),
        phraseNode(connective),
        document.createTextNode(' '),
        phraseNode(full.hook.slice(breakAt + 1 + connective.length).trimStart()));
    }
    hook.hidden = false;
  }

  const traits = full?.traits ?? [];
  const profileSections = full ? [
    { title: '기본 정보', facts: ['이름', '나이 · 성별', '관계', '소지품'].map((label, i) => [label, full.basic[i]]) },
    { title: '외형', groups: [{ lines: full.appearance }] },
    { title: '성격 · 버릇', groups: traits.filter(t => t.title === '성격' || t.title === '버릇')
      .flatMap(t => t.groups.map(group => ({ ...group, title: t.title }))) },
    ...traits.filter(t => t.title !== '성격' && t.title !== '버릇')
  ] : [{ title: '기본 정보', facts: details.profileFacts ?? [] }];
  const profileScripts = {
    '기본 정보': 'Profile', '외형': 'Appearance', '성격 · 버릇': 'Character & Habits',
    '말투': 'Voice', '특징': 'Traits', '취향': 'Preferences'
  };
  topicNavigation('profile', [{ items: profileSections.map(s => s.title) }], title => {
    const heading = byId('profile-title');
    heading.dataset.profileIndex = profileOrdinals[profileSections.findIndex(s => s.title === title)];
    signedHeading(heading, title, profileScripts[title]);
    const section = profileSections.find(s => s.title === title);
    const groups = section.groups ?? section.facts.map(([title, value]) => ({ title, lines: [value] }));
    const body = byId('profile-body');
    const basic = section.title === '기본 정보' && section.facts?.length === 4;
    body.classList.toggle('profile-basic-facts', basic);
    writeGroups(body, groups);
    if (basic) {
      heading.querySelector('.heading-script')?.removeAttribute('aria-hidden');
      const [identity, age, relation, items] = body.children;
      [identity, age, relation, items].forEach((field, index) => {
        field.classList.add('profile-fact', ['profile-fact--identity', 'profile-fact--age', 'profile-fact--relation', 'profile-fact--items'][index]);
      });
      const value = identity.querySelector('p');
      const match = value?.textContent.match(/^(.*?) \(([^()]+)\)$/);
      if (match) {
        const name = element('span', match[1]);
        name.className = 'profile-name-kr';
        const latin = element('span', `(${match[2]})`);
        latin.className = 'profile-name-latin';
        latin.lang = 'en';
        value.replaceChildren(name, document.createTextNode(' '), latin);
      }
      const itemValue = items.querySelector('p');
      if (itemValue) {
        const fragments = itemValue.textContent.split(/(\s+\/\s+)/).map((part, index) => {
          const token = element('span', part);
          token.className = index % 2 ? 'profile-item-separator' : 'profile-item-tag';
          return token;
        });
        itemValue.replaceChildren(...fragments);
      }
      body.append(items, relation);
    }
  });

  const worldEntries = full?.world ?? details.world ?? [];
  const storyTopics = worldEntries.find(term => term.title === '진행 소재');
  const worldTerms = worldEntries.filter(term => term !== storyTopics);
  const passageTerms = new Map([['world/parchment', '판결문'], ['world/mark', '판결흔']]);
  let selectWorldTerm;
  paragraphs(byId('world-copy'), full?.worldIntro ?? character.world);
  if (worldTerms.length) {
    const image = byId('world-term-art');
    const frame = byId('world-term-frame');
    selectWorldTerm = renderEntryIndex({
      entries: worldTerms.map(term => term.title === '다른 마녀들'
        ? { ...term, related: { label: '주변 인물', href: '#people/witches' } }
        : term),
      list: byId('world-terms-list'),
      select: byId('world-terms-select'),
      title: byId('world-term-title'),
      copy: byId('world-term-copy'),
      illustration: { image, frame, items: details.worldIllustrations }
    });
    byId('world-terms').hidden = false;
  }
  if (storyTopics) {
    const copy = byId('world-story-topics-copy');
    const storyReader = byId('world-story-topic-reader');
    const storyReaderTitle = byId('world-story-topic-reader-title');
    const storyReaderCopy = byId('world-story-topic-reader-copy');
    let activeStory = null;
    storyReader.addEventListener('close', () => {
      if (!activeStory) return;
      const {button, back} = activeStory;
      back.replaceChildren(...storyReaderCopy.childNodes);
      button.setAttribute('aria-expanded', 'false');
      activeStory = null;
      button.focus({preventScroll: true});
    });
    window.addEventListener('hashchange', () => { if (storyReader.open) storyReader.close(); });
    const groups = storyTopics.groups ?? [{ lines: [storyTopics.body] }];
    const artwork = {'재판': 'trial', '마을': 'village', '오염': 'stain', '적대자': 'inquisitors', '이졸데': 'isolde', '후일담': 'epilogue'};
    for (const [index, group] of groups.entries()) {
      const title = group.title ?? storyTopics.title;
      const card = element('article');
      card.className = 'world-story-topic-card';
      const front = element('span');
      const art = document.createElement('img');
      art.src = storyCardImages[artwork[title]];
      art.alt = '';
      art.loading = 'lazy';
      art.decoding = 'async';
      const caption = element('span', title);
      caption.className = 'story-card-caption';
      front.append(art, caption);
      front.className = 'world-story-topic-front';
      front.setAttribute('aria-hidden', 'true');
      const back = element('div');
      back.className = 'world-story-topic-back prose source-group';
      back.id = `world-story-topic-copy-${index}`;
      back.setAttribute('aria-hidden', 'true');
      paragraphs(back, group.lines);

      const button = element('button');
      button.type = 'button';
      button.className = 'world-story-topic-toggle';
      button.setAttribute('aria-label', title);
      button.setAttribute('aria-controls', storyReader.id);
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        if (storyReader.open) return;
        activeStory = {button, back};
        storyReaderTitle.textContent = title;
        storyReaderCopy.replaceChildren(...back.childNodes);
        button.setAttribute('aria-expanded', 'true');
        storyReader.showModal();
        storyReaderCopy.scrollTop = 0;
      });
      card.append(button, front, back);
      copy.append(card);
    }
    byId('world-story-topics').hidden = false;
  }


  function createPersonPortraitViewer() {
    const trigger = byId('person-portrait-button');
    const plate = byId('person-plate');
    const preview = byId('person-preview');
    const dialog = byId('person-portrait-dialog');
    const expanded = byId('person-portrait-original');
    const viewerTitle = byId('person-portrait-dialog-title');
    let person;
    let mousePreview = false;
    let touchPreview = false;
    let previewReady = false;
    let pendingPointer = '';

    function warmPreview(entry) {
      if (!entry?.portraitId) return;
      const id = entry.portraitId;
      const source = portraitImages[id].preview;
      preview.dataset.person = id;
      preview.srcset = portraitImages[id].small + ' 195w, ' + source + ' 416w';
      preview.src = source;
      preview.decode().then(() => {
        if (person?.portraitId !== id || preview.dataset.person !== id) return;
        previewReady = true;
        updatePreview();
      }, () => {});
    }

    function updatePreview() {
      const wanted = mousePreview || touchPreview;
      if (wanted && person && preview.dataset.person !== person.portraitId) warmPreview(person);
      trigger.classList.toggle('show-color', wanted && previewReady);
    }

    function resetPreview() {
      mousePreview = false;
      touchPreview = false;
      pendingPointer = '';
      updatePreview();
    }

    trigger.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      mousePreview = true;
      updatePreview();
    });
    trigger.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      mousePreview = false;
      updatePreview();
    });
    trigger.addEventListener('pointerdown', event => {
      pendingPointer = event.pointerType;
    });
    trigger.addEventListener('pointercancel', () => { pendingPointer = ''; });
    trigger.addEventListener('click', event => {
      if (!person?.portraitId || dialog.open) return;
      const pointer = event.detail === 0 ? '' : event.pointerType || pendingPointer;
      pendingPointer = '';
      if ((pointer === 'touch' || pointer === 'pen') && !touchPreview) {
        touchPreview = true;
        updatePreview();
        return;
      }
      viewerTitle.textContent = person.name;
      expanded.alt = person.name + ' \uCEEC\uB7EC \uCD08\uC0C1';
      // The small print already on the card stands in until the large one has loaded.
      expanded.style.backgroundImage = 'url("' + portraitImages[person.portraitId].preview + '")';
      expanded.src = portraitImages[person.portraitId].full;
      trigger.focus({preventScroll: true});
      dialog.showModal();
    });
    dialog.addEventListener('close', () => {
      if (!dialog.open) expanded.removeAttribute('src');
    });
    if (!('closedBy' in dialog)) {
      dialog.addEventListener('click', event => {
        const {left, right, top, bottom} = dialog.getBoundingClientRect();
        const outside = event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
        if (event.target === dialog && outside) dialog.close();
      });
    }
    window.addEventListener('hashchange', () => {
      if (dialog.open) dialog.close();
      resetPreview();
    });

    return entry => {
      person = entry;
      trigger.hidden = !entry.portraitId;
      trigger.setAttribute('aria-label', entry.name + ' \uCEEC\uB7EC \uCD08\uC0C1 \uD655\uB300 \uBCF4\uAE30');
      previewReady = false;
      delete preview.dataset.person;
      preview.removeAttribute('src');
      preview.removeAttribute('srcset');
      resetPreview();
      if (entry.portraitId) {
        plate.src = portraitImages[entry.portraitId].plate;
        warmPreview(entry);
      }
    };
  }

  if (details.people?.length) {
    if (full?.people?.length) {
      const introduction = byId('people-intro');
      const [firstParagraph, ...remainingParagraphs] = full.people;
      const [lead, ...bodySentences] = proseSentences(firstParagraph ?? '');
      paragraphs(introduction, [lead, bodySentences.join(' '), ...remainingParagraphs]);
      byId('people-directory').after(introduction);
      introduction.hidden = false;
    }
    renderEntryIndex({
      entries: details.people.map(person => {
        if (full?.world.some(entry => entry.title === '이단심문관') && person.name === '이단심문관') {
          return { ...person, related: { label: '세계관 사전에서 이단심문관 읽기', href: '#world/inquisition' } };
        }
        return person;
      }),
      labelFor: person => person.name === '이단심문관' ? person.name : person.role ?? person.name,
      list: byId('people-list'),
      select: byId('people-select'),
      title: byId('person-title'),
      copy: byId('person-copy'),
      role: byId('person-role'),
      portrait: createPersonPortraitViewer()
    });
    byId('people-directory').hidden = false;
  }

  const guideTopics = full?.guide ?? details.guide ?? [];
  const guideByTitle = new Map(guideTopics.map(topic => [topic.title, topic]));
  const guideGroups = [
    { label: '플레이 방법', items: ['진행 안내', '플레이 팁', '추천 플레이'] },
    { label: '시작 전 설정', items: ['꼭 유지할 설정', '모델 추천', '출력 가이던스', '기억 지침'] },
    { label: '명령어와 상태창', items: ['명령어', '상태창'] },
    { label: '복원과 이전', items: ['채팅방 이전 안내', '상태창 복원 안내'] },
    { label: '라이선스 안내', items: ['소재와 서체'] }
  ].map(group => ({ ...group, items: group.items.filter(title => guideByTitle.has(title)) }))
    .filter(group => group.items.length);
  const listed = new Set(guideGroups.flatMap(group => group.items));
  const remaining = guideTopics.filter(topic => !listed.has(topic.title));
  if (remaining.length) guideGroups.push({ label: '이용 안내', items: remaining.map(topic => topic.title) });
  const guideButtons = topicNavigation('guide', guideGroups, title => {
    const topic = guideByTitle.get(title);
    const body = byId('guide-body');
    if (window.renderIsoldeGuide?.({ title, topic, body, writeGroups, guideParagraphs, details })) return;
    writeGroups(body, topic.groups ?? [{ lines: topic.lines }]);
    const companion = title === '상태창' ? '상태창 읽기' : null;
    const extra = companion && details.guide?.find(item => item.title === companion);
    if (extra) body.prepend(...guideParagraphs(extra.lines));
    if (title === '상태창' || title === '상태창 읽기') appendStatusPreview(body);
  });
  byId('guide-body').addEventListener('click', event => {
    const link = event.target.closest('[data-guide-ref]');
    if (!link) return;
    event.preventDefault();
    const button = guideButtons.find(item => item.textContent === link.dataset.guideRef);
    if (button) {
      const sourcePlatform = link.closest('.isolde-guide-platform-panel')?.getAttribute('aria-labelledby');
      turnRecord(() => {
        button.click();
        if (sourcePlatform) byId(sourcePlatform)?.click();
        byId('guide-body').focus({ preventScroll: true });
      }, false, byId('guide-panel'));
    }
  });

  const openings = character.openings;
  const openingList = byId('opening-list');
  const openingLinks = openings.map((opening, index) => {
    const item = element('li');
    const link = element('a');
    link.href = index === 0 ? '#openings' : `#openings/${index + 1}`;
    link.dataset.opening = '';
    link.setAttribute('aria-controls', 'opening-entry');
    const plate = element('span');
    plate.className = 'opening-plate';
    plate.setAttribute('data-illustration-edge', '');
    const art = details.openingNotes?.[index]?.art;
    if (art) {
      const image = element('img');
      Object.assign(image, {loading: 'lazy', decoding: 'async', alt: '', width: art.width, height: art.height, src: art.src});
      plate.append(image);
    }
    link.append(plate, element('span', opening.title));
    item.append(link);
    openingList.append(item);
    return link;
  });

  function closeCharacterList() {
    characterList.open = false;
    menu.inert = false;
  }
  let closingMenu;
  function setMenu(open) {
    closingMenu?.cancel();
    closingMenu = null;
    if (menu.hidden !== open) return;
    menu.hidden = !open;
    characterList.hidden = !open;
    if (!open) closeCharacterList();
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.querySelector('.menu-label').textContent = open ? '닫기' : '메뉴';
    content.inert = open;
    footer.inert = open;
    menu.dispatchEvent(new CustomEvent('menuvisibility', {detail: open}));
  }
  function dismissMenu() {
    if (menu.hidden) return;
    setMenu(false);
    menuButton.focus({preventScroll: true});
  }

  function showOpening(index) {
    const opening = openings[index];
    byId('opening-entry').dataset.index = String(index);
    byId('opening-title').textContent = opening?.title ?? '';
    byId('opening-copy').replaceChildren(...window.sentenceLines(opening?.excerpt ?? ''));
    const dialogue = byId('opening-dialogue');
    dialogue.textContent = opening?.dialogue ?? '';
    dialogue.hidden = !dialogue.textContent;
    const note = details.openingNotes?.[index];
    byId('opening-position').textContent = (index + 1) + ' / ' + openings.length;
    byId('opening-notes').hidden = !note?.clue;
    byId('opening-place').textContent = note?.place ?? '';
    paragraphs(byId('opening-clue'), note?.clue);
    const premise = full?.starts[index] ?? '';
    paragraphs(byId('opening-premise'), premise);
    byId('opening-premise-row').hidden = !full?.starts[index];
    byId('opening-place').hidden = !note?.place;
    openingLinks.forEach((link, linkIndex) => {
      const count = openingLinks.length;
      const half = Math.floor(count / 2);
      const offset = (linkIndex - index + count + half) % count - half;
      link.parentElement.dataset.offset = String(offset);
      link.parentElement.style.setProperty('--offset', offset);
      link.parentElement.inert = Math.abs(offset) > 1;
      link.tabIndex = offset === 0 ? 0 : -1;
      link.setAttribute('aria-label', openings[linkIndex].title + (offset === 0 ? ' 전문 보기' : ' 선택'));
      if (offset === 0) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function turnOpening(step) {
    const index = Number(byId('opening-entry').dataset.index);
    openingLinks[(index + step + openings.length) % openings.length].click();
  }
  for (const button of openingList.parentElement.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => turnOpening(Number(button.dataset.step)));
  }
  openingList.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    turnOpening(event.key === 'ArrowLeft' ? -1 : 1);
    openingList.querySelector('[aria-current]').focus({preventScroll: true});
  });
  let touchStart = null;
  let ignoreClickUntil = 0;
  openingList.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  openingList.addEventListener('touchcancel', () => { touchStart = null; });
  openingList.addEventListener('touchend', event => {
    if (!touchStart) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    turnOpening(dx < 0 ? 1 : -1);
    ignoreClickUntil = performance.now() + 420;
  }, {passive: true});
  openingList.addEventListener('click', event => {
    if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    if (event.isTrusted && performance.now() < ignoreClickUntil) {
      event.preventDefault();
    } else if (event.target.closest('a[aria-current]')) {
      event.preventDefault();
      byId('opening-read-button').click();
    }
  });

  function readRoute() {
    const fragment = window.location.hash.slice(1);
    if (passageTerms.has(fragment)) return { view: 'world', opening: 0, entry: fragment };
    if (fragment === 'guide/settings') return { view: 'guide', opening: 0, entry: 'settings' };
    if (fragment === 'people/witches') return { view: 'people', opening: 0, entry: 'witches' };
    if (fragment === 'world/inquisition') return { view: 'world', opening: 0, entry: 'inquisition' };
    if (fragment === 'world/story-topics') return { view: 'world', opening: 0, entry: 'story-topics' };
    if (screens.has(fragment)) return { view: fragment, opening: 0 };
    const openingMatch = /^openings\/([1-9]\d*)$/.exec(fragment);
    if (openingMatch) {
      const index = Number(openingMatch[1]) - 1;
      return { view: 'openings', opening: index < openings.length ? index : 0 };
    }
    return { view: 'home', opening: 0 };
  }

  function setSectionLink(link, section, direction) {
    link.hidden = !section;
    if (!section) {
      link.removeAttribute('href');
      return;
    }
    const label = section.textContent.trim();
    link.href = section.hash;
    link.querySelector('span').textContent = label;
    link.setAttribute('aria-label', direction + ' 섹션 · ' + label);
  }

  // This queue belongs to the document shell and survives every menu and section change.
  const queuedArt = new Set();
  const nearbyArt = new Set();
  const requestedArt = new Set();
  let warming = false;
  let inFlight = 0;

  function queueArt(source, first = false) {
    if (!source || requestedArt.has(source)) return;
    if (first) {
      queuedArt.delete(source);
      nearbyArt.delete(source);
      nearbyArt.add(source);
    } else if (!nearbyArt.has(source)) {
      queuedArt.add(source);
    }
  }

  function loadQueuedArt() {
    while (warming && inFlight < 4 && (nearbyArt.size || queuedArt.size)) {
      const queue = nearbyArt.size ? nearbyArt : queuedArt;
      // The most recent destination intent takes precedence over the background sweep.
      const source = queue === nearbyArt ? [...queue].pop() : queue.values().next().value;
      queue.delete(source);
      requestedArt.add(source);
      inFlight++;
      const image = new Image();
      image.fetchPriority = 'low';
      image.decoding = 'async';
      image.onload = image.onerror = () => {
        inFlight--;
        loadQueuedArt();
      };
      image.src = source;
    }
  }

  function prioritizeSection(view) {
    if (!screens.has(view)) return;
    const firstArt = screens.get(view).querySelector('img[src]')?.getAttribute('src');
    const lead = {world: full?.worldArt?.src, home: character.homePortrait, profile: character.profileArt};
    for (const source of [firstArt, lead[view], character.menuBlurBackgrounds?.[view] ?? character.menuBackgrounds[view]]) {
      queueArt(source, true);
    }
    loadQueuedArt();
  }

  function startShellWarmup() {
    const faces = [
      ['500 1em ElegantSerif', '이졸데'], ['700 1em ElegantSerif', '도입부'],
      ['400 1em "Great Vibes"', 'Lore'], ['500 1em "Cormorant Garamond"', 'Isolde'],
      ['600 1em "Cormorant Garamond"', 'Lore'], ['italic 600 1em "Cormorant Garamond"', 'ISOLDE'],
      ['400 1em "STIX Two Math"', '⌄'], ['400 1em "Noto Serif JP"', (details.tracks ?? []).map(track => track.label).join('')],
    ];
    for (const [font, glyphs] of faces) {
      if (glyphs) document.fonts?.load(font, glyphs).catch(() => {});
    }
    function collectArt(value) {
      if (typeof value === 'string') {
        if (/^(?:https:\/\/cdn\.imgchest\.com\/files\/|(?:\.\/)?[\w-]+\/)[\w./-]+\.webp$/i.test(value)) queueArt(value);
      } else if (value && typeof value === 'object') {
        Object.values(value).forEach(collectArt);
      }
    }
    for (const img of content.querySelectorAll('img[src]')) queueArt(img.getAttribute('src'));
    // The world emblem is drawn by a stylesheet, so no data lists it.
    queueArt('https://cdn.imgchest.com/files/bffc56bf6370.webp');
    const { menuBackgrounds, homeBackground, ...warmCharacter } = character;
    [character.menuBlurBackgrounds, warmCharacter, full, details, storyCardImages, portraitImages].forEach(collectArt);
    const preview = details.statusPreview;
    if (preview && /^component-preview\/[\w-]+\.html$/.test(preview.url)) {
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = preview.url;
      hint.fetchPriority = 'low';
      document.head.append(hint);
    }
    warming = true;
    loadQueuedArt();
  }

  for (const region of [menu, footer]) {
    function warmDestination(event) {
      const link = event.target.closest('a[href^="#"]');
      if (link) prioritizeSection(link.hash.slice(1));
    }
    region.addEventListener('pointerover', warmDestination);
    region.addEventListener('focusin', warmDestination);
  }

  // Keep the return shortcut outside the scrolling rail.
  const strip = footer.querySelector('.section-strip');
  const rail = strip.querySelector('.strip-rail');
  const [stripBack, stripOn] = [strip.querySelector('.strip-back'), strip.querySelector('.strip-on')];
  // 크롬은 윈도우 애니메이션이 꺼져 있으면 behavior: 'smooth'를 건너뛴다. 그래서 직접 옮긴다.
  const glides = new WeakMap();
  function glide(scroller, { top, left }) {
    glides.get(scroller)?.();
    const from = { top: scroller.scrollTop, left: scroller.scrollLeft };
    const within = (value, most, now) => value === undefined ? now : Math.max(0, Math.min(most, value));
    const to = { top: within(top, scroller.scrollHeight - scroller.clientHeight, from.top), left: within(left, scroller.scrollWidth - scroller.clientWidth, from.left) };
    const far = Math.max(Math.abs(to.top - from.top), Math.abs(to.left - from.left));
    if (far < 1) return;
    const { scrollBehavior, scrollSnapType } = scroller.style;
    const touches = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange', 'popstate'];
    const duration = Math.min(760, 340 + far * .15), start = performance.now();
    let next = 0;
    const stop = () => {
      cancelAnimationFrame(next);
      Object.assign(scroller.style, { scrollBehavior, scrollSnapType });
      for (const type of touches) removeEventListener(type, stop, true);
      glides.delete(scroller);
    };
    Object.assign(scroller.style, { scrollBehavior: 'auto', scrollSnapType: 'none' });
    glides.set(scroller, stop);
    for (const type of touches) addEventListener(type, stop, { capture: true, passive: true });
    next = requestAnimationFrame(function step(time) {
      const share = Math.max(0, Math.min(1, (time - start) / duration)), eased = 1 - (1 - share) ** 4;
      scroller.scrollTop = from.top + (to.top - from.top) * eased;
      scroller.scrollLeft = from.left + (to.left - from.left) * eased;
      if (share < 1) next = requestAnimationFrame(step); else stop();
    });
  }
  rail.append(...sectionLinks.map(link => {
    const item = document.createElement('a');
    item.href = link.hash;
    item.textContent = link.textContent.trim();
    return item;
  }));
  function syncStrip() {
    stripBack.disabled = rail.scrollLeft < 2;
    stripOn.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 2;
  }
  function pageScrollers() {
    return [content, ...content.querySelectorAll('*')].filter(node => node.scrollTop > 0 && node.clientHeight > content.clientHeight * .4);
  }
  function syncReading() {
    document.body.toggleAttribute('data-reading', content.scrollTop > 24);
  }
  rail.addEventListener('scroll', syncStrip, { passive: true });
  stripBack.addEventListener('click', () => glide(rail, { left: rail.scrollLeft - rail.clientWidth * .8 }));
  stripOn.addEventListener('click', () => glide(rail, { left: rail.scrollLeft + rail.clientWidth * .8 }));
  const topShortcut = strip.querySelector('.strip-top');
  let hideShortcut;
  topShortcut.addEventListener('click', () => {
    for (const node of pageScrollers()) glide(node, { top: 0 });
  });
  let readingFrame = 0;
  content.addEventListener('scroll', event => {
    const scroller = event.target;
    if (scroller === content || scroller.clientHeight > content.clientHeight * .4) {
      clearTimeout(hideShortcut);
      topShortcut.toggleAttribute('data-show', scroller.scrollTop > 24);
      hideShortcut = setTimeout(() => topShortcut.removeAttribute('data-show'), 1450);
    }
    readingFrame ||= requestAnimationFrame(() => { readingFrame = 0; syncReading(); });
  }, { passive: true, capture: true });
  new ResizeObserver(() => {
    root.style.setProperty('--header-room', `${header.offsetHeight}px`);
    syncStrip();
  }).observe(header);
  function showStrip(view) {
    for (const item of rail.children) {
      const here = item.hash === '#' + view;
      item.toggleAttribute('aria-current', here);
      if (here) item.setAttribute('aria-current', 'page');
      if (here) rail.scrollTo({ left: item.offsetLeft - rail.offsetLeft - (rail.clientWidth - item.offsetWidth) / 2 });
    }
    syncStrip();
  }

  function showSectionNavigation(view) {
    const index = sectionLinks.findIndex(link => link.hash === '#' + view);
    currentSection.textContent = sectionLinks[index].textContent.trim();
    setSectionLink(previousSection, sectionLinks[index - 1], '이전');
    setSectionLink(nextSection, sectionLinks[index + 1], '다음');
    if (index > 0) prioritizeSection(sectionLinks[index - 1].hash.slice(1));
    if (index + 1 < sectionLinks.length) prioritizeSection(sectionLinks[index + 1].hash.slice(1));
    footer.hidden = false;
    showStrip(view);
  }

  function readyWorldArt() {
    const image = byId('world-art');
    if (!full?.worldArt || !image.hidden) return;
    Object.assign(image, full.worldArt);
    image.hidden = false;
  }
  // Pages not opened yet are put in order beforehand, so nothing shuffles into place while a picture arrives.
  content.addEventListener('carryready', () => {
    readyWorldArt();
    if (!byId('opening-entry').dataset.index) showOpening(0);
  });

  let activeRoute;
  history.scrollRestoration = 'manual';
  function showRoute({ focus = true, destination = false } = {}) {
    const next = readRoute();
    const viewChanged = next.view !== activeRoute?.view;
    if (!destination && !viewChanged && next.opening === activeRoute.opening && next.entry === activeRoute.entry) return;
    const from = activeRoute?.view;
    const fromEntry = activeRoute?.entry;
    if (from === 'intro' && viewChanged) introTop = content.scrollTop;
    activeRoute = next;
    const change = () => {
      if (next === activeRoute) openRoute(next, { viewChanged, focus, destination, fromEntry });
    };
    if (viewChanged && focus && !passageTerms.has(next.entry) && !passageTerms.has(fromEntry)) window.stageCarry.turn(change, from, next.view);
    else change();
  }

  function openRoute(next, { viewChanged, focus, destination, fromEntry }) {
    if (viewChanged || destination) {
      chatPicker.open = false;
      document.body.dataset.view = next.view;
      loadScene(next.view);
      if (viewChanged) showSectionNavigation(next.view);
      for (const [view, screen] of screens) screen.hidden = view !== next.view;
      for (const link of menu.querySelectorAll('a')) {
        if (link.hash === `#${next.view}`) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      setMenu(false);
      content.scrollTop = 0;
      const panel = next.view === 'guide' ? byId('guide-body') : screens.get(next.view).querySelector('.topic-panel');
      if (panel) panel.scrollTop = 0;
      if (focus) screens.get(next.view).querySelector('h1').focus({ preventScroll: true });
    }

    if (next.view === 'openings') showOpening(next.opening);
    if (next.view === 'world') readyWorldArt();
    if (viewChanged) content.dispatchEvent(new CustomEvent('scenechange', {detail: {view: next.view, transition: focus}}));
    if (next.view === 'intro') {
      content.scrollTop = introTop;
      if (passageTerms.has(fromEntry)) passage.querySelector('a[href="#' + fromEntry + '"]').focus({preventScroll:true});
    }
    if (next.view === 'world') {
      const index = worldTerms.findIndex(term => term.title === passageTerms.get(next.entry));
      byId('passage-return').hidden = index < 0;
      if (index >= 0) {
        selectWorldTerm(index);
        const title = byId('world-term-title');
        title.tabIndex = -1;
        title.focus({preventScroll:true});
        byId('world-terms').scrollIntoView({block:'start'});
      }
    }
    if (next.entry === 'story-topics') {
      byId('world-story-topics').scrollIntoView({block:'start'});
    }
    if (next.entry === 'settings') {
      const setting = guideButtons.find(button => button.textContent === '꼭 유지할 설정');
      setting?.click();
    }
    if (next.entry === 'witches' || next.entry === 'inquisition') {
      const isWorld = next.entry === 'inquisition';
      const select = byId(isWorld ? 'world-terms-select' : 'people-select');
      const index = isWorld ? [...select.options].findIndex(option => option.text === '이단심문관') : 0;
      if (index >= 0) {
        select.selectedIndex = index;
        select.dispatchEvent(new Event('change'));
        byId(isWorld ? 'world-terms' : 'people-directory').scrollIntoView({block:'start'});
      }
    }
  }

  characterList.addEventListener('toggle', () => { menu.inert = characterList.open && !menu.hidden; });
  let menuPressPointer = null;
  function clearMenuPress(event) {
    if (event.pointerId !== undefined && event.pointerId !== menuPressPointer) return;
    menuPressPointer = null;
    delete menuButton.dataset.pressed;
  }
  menuButton.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    menuPressPointer = event.pointerId;
    menuButton.dataset.pressed = 'true';
  });
  window.addEventListener('pointerup', clearMenuPress);
  window.addEventListener('pointercancel', clearMenuPress);
  window.addEventListener('blur', clearMenuPress);
  document.addEventListener('visibilitychange', event => { if (document.hidden) clearMenuPress(event); });
  menuButton.addEventListener('click', () => {
    if (menu.hidden || closingMenu) setMenu(true);
    else dismissMenu();
  });

  document.addEventListener('click', (event) => {
    if (!characterList.contains(event.target)) closeCharacterList();
    if (!menu.hidden && !event.target.closest('.menu, .brand-group')) setMenu(false);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    const url = link.hash;
    if (link.id === 'passage-return' && history.state?.fromPassage) {
      history.back();
      return;
    }
    if (menu.contains(link) && url === '#' + activeRoute.view) {
      setMenu(false);
      menuButton.focus({preventScroll: true});
      return;
    }
    const destination = !link.hasAttribute('data-opening');
    if (window.location.hash !== url) history.pushState(passage.contains(link) ? {fromPassage:true} : null, '', url);
    showRoute({ destination });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.hidden) return;
    if (characterList.open) {
      closeCharacterList();
      characterList.querySelector('summary').focus({preventScroll: true});
      return;
    }
    dismissMenu();
  });
  characterList.addEventListener('focusout', event => {
    if (event.relatedTarget && !characterList.contains(event.relatedTarget)) closeCharacterList();
  });

  window.addEventListener('popstate', () => showRoute());
  window.addEventListener('hashchange', () => showRoute());

  // One mirrored, tapered gothic ornament for the actual reading hierarchy.
  const dividerArt = '<svg class="is-role-divider" viewBox="0 0 700 48" fill="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
    '<path fill="currentColor" opacity=".52" d="M0 24 234 23.25H268V24.75H234ZM700 24 466 23.25H432V24.75H466Z"/>' +
    '<path stroke="currentColor" stroke-width="1.05" vector-effect="non-scaling-stroke" opacity=".82" d="M278 24C310 23 337 9 350 2C363 9 390 23 422 24C390 25 363 39 350 46C337 39 310 25 278 24Z M316 24Q323 16 331 15Q334 5 350 8Q366 5 369 15Q377 16 384 24Q377 32 369 33Q366 43 350 40Q334 43 331 33Q323 32 316 24Z M333 24C339 19 341 13 350 10C359 13 361 19 367 24C361 29 359 35 350 38C341 35 339 29 333 24Z M331 15Q337 21 331 24Q337 27 331 33M369 15Q363 21 369 24Q363 27 369 33"/>' +
    '<path fill="currentColor" d="M350 15Q352 22 359 24Q352 26 350 33Q348 26 341 24Q348 22 350 15ZM265 18Q266 23 271 24Q266 25 265 30Q264 25 259 24Q264 23 265 18ZM435 18Q436 23 441 24Q436 25 435 30Q434 25 429 24Q434 23 435 18Z"/></svg>';
  const worldDividerArt = '<svg class="is-role-divider is-world-divider" viewBox="0 0 460 40" fill="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
    '<path fill="currentColor" opacity=".52" d="M0 20 170 19H192V21H170ZM460 20 290 19H268V21H290Z"/>' +
    '<path stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke" opacity=".8" d="M192 20Q203 20 211 13Q218 13 221 6L230 1 239 6Q242 13 249 13Q257 20 268 20Q257 20 249 27Q242 27 239 34L230 39 221 34Q218 27 211 27Q203 20 192 20Z M216 20C217 14 223 13 226 15C221 9 230 7 230 12C230 7 239 9 234 15C237 13 243 14 244 20C243 26 237 27 234 25C239 31 230 33 230 28C230 33 221 31 226 25C223 27 217 26 216 20Z M187 20L192 16 197 20 192 24ZM263 20L268 16 273 20 268 24Z"/>' +
    '<path fill="currentColor" d="M230 13Q231 19 237 20Q231 21 230 27Q229 21 223 20Q229 19 230 13Z"/></svg>';
  const dividerSelectors = new Map([
    ['#intro-hook:not([hidden])', dividerArt],
    ['#world-copy:has(> p + p) > p:first-child', worldDividerArt]
  ]);
  const addReadingDividers = () => {
    for (const [selector, ornament] of dividerSelectors) {
      for (const heading of document.querySelectorAll(selector)) {
        if (heading.nextElementSibling?.matches('.is-role-divider')) continue;
        heading.insertAdjacentHTML('afterend', ornament);
      }
    }
  };
  addReadingDividers();
  new MutationObserver(addReadingDividers).observe(document.getElementById('site-content'), {
    childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']
  });

  header.hidden = false;
  showRoute({ focus: false });
  // 다른 화면의 그림은 첫 화면 그림이 다 온 뒤에 미리 받는다. 그림이 멈춰 오지 않아도 20초 뒤에는 시작한다.
  window.firstSceneReady = Promise.race([
    Promise.allSettled([byId('home-portrait'), byId('home-background')].filter(image => image.hasAttribute('src')).map(image => image.decode())),
    new Promise(resolve => setTimeout(resolve, 20000))
  ]);
  requestAnimationFrame(() => {
    window.firstSceneReady.then(() => {
      if (window.requestIdleCallback) requestIdleCallback(startShellWarmup, {timeout: 400});
      else setTimeout(startShellWarmup, 0);
    });
  });
})();
