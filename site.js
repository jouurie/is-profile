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
    if (label !== undefined) node.textContent = label;
    return node;
  }

  function proseSentences(line) {
    return line.split(/\r?\n\r?\n|(?<=[다요]\.) +(?=\S)/u);
  }

  function paragraphNodes(entries, render = line => element('p', line)) {
    const lines = Array.isArray(entries) ? entries : [entries];
    return lines.filter(Boolean).flatMap(line => proseSentences(line).map(render));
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

  function guideParagraph(line) {
    const resourceLabel = /^https:\/\/rentry\.co\/rp-handoff-note(?:-nody)?$/.test(line) ? 'RP 인계 방법'
      : line === 'https://rentry.co/rp-status-recovery-isolde' ? '상태창 복원 방법' : '';
    if (resourceLabel) {
      const link = element('a');
      const arrow = element('span', '↗');
      link.className = 'isolde-guide-external-row';
      link.href = line;
      arrow.setAttribute('aria-hidden', 'true');
      link.append(element('span', resourceLabel), arrow);
      return link;
    }
    const paragraph = element('p');
    const reference = /‘(플레이 팁|모델 추천|출력 가이던스)’/.exec(line);
    if (reference) {
      const topic = reference[1];
      const button = element('button', topic);
      button.type = 'button';
      button.className = 'guide-reference';
      button.dataset.guideRef = topic;
      paragraph.append(line.slice(0, reference.index), button, line.slice(reference.index + reference[0].length));
      return paragraph;
    }
    const links = line.matchAll(/https:\/\/(?:www\.)?rentry\.(?:co|org)\/[\w/-]+(?:#[\w-]+)?/gi);
    let end = 0;
    for (const match of links) {
      const slug = new URL(match[0]).pathname;
      const label = slug.startsWith('/rp-status-recovery') ? '상태창 복원 안내'
        : ['/rp-handoff-note', '/rp-handoff-note-nody'].includes(slug) ? '채팅방 이전 안내' : '자세한 안내';
      const link = element('a', label);
      link.href = match[0];
      paragraph.append(line.slice(end, match.index), link);
      end = match.index + match[0].length;
    }
    paragraph.append(line.slice(end));
    return paragraph;
  }

  const guideParagraphs = entries => paragraphNodes(entries, guideParagraph);

  function appendStatusPreviews(explanation) {
    const previews = element('ul');
    previews.className = 'status-previews';
    for (const preview of details.statusPreviews ?? []) {
      // Status previews are standalone HTML files shipped with the archive.
      if (!/^(?:\.{1,2}\/)*[\w-]+(?:\/[\w.-]+)*\.html(?:#[\w-]+)?$/i.test(preview.url)) continue;
      const item = element('li');
      const link = element('a', preview.label);
      link.href = preview.url;
      item.append(link);
      previews.append(item);
    }
    if (previews.childElementCount) explanation.append(previews);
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

  function renderEntryIndex({ entries, list, select, title, copy, role, illustration, portrait, labelFor = entry => entry.title ?? entry.name }) {
    let selectedIndex = -1;
    const navigableStrip = portrait || list.id === 'world-terms-list';
    const buttons = entries.map((entry, index) => {
      const label = labelFor(entry);
      const button = element('button');
      button.type = 'button';
      button.setAttribute('aria-controls', select.getAttribute('aria-controls'));
      button.append(element('span', label));
      if (portrait && entry.portraitId) {
        const sigil = element('span');
        sigil.className = 'witch-sigil';
        sigil.dataset.sigil = entry.portraitId;
        sigil.setAttribute('aria-hidden', 'true');
        button.prepend(sigil);
      }
      button.addEventListener('click', () => choose(index));
      const item = element('li');
      item.append(button);
      list.append(item);
      addOption(select, index, label);
      return button;
    });

    function choose(index) {
      if (index === selectedIndex) return;
      const previousIndex = selectedIndex;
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
        const seal = element('span');
        seal.className = 'witch-sigil person-title-sigil';
        seal.dataset.sigil = entry.portraitId;
        seal.setAttribute('aria-hidden', 'true');
        const id = entry.portraitId;
        if (id) signedHeading(title, title.textContent, id[0].toUpperCase() + id.slice(1));
        title.prepend(seal);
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
        const button = buttons[index];
        list.scrollLeft += button.getBoundingClientRect().left - list.getBoundingClientRect().left
          - (list.clientWidth - button.offsetWidth) / 2;
      }
      if (portrait && previousIndex >= 0) {
        const distance = index > previousIndex ? 14 : -14;
        for (const node of [byId('person-plate'), title, role, copy]) {
          node.getAnimations().forEach(animation => animation.cancel());
          node.animate([{opacity: .24, transform: 'translateX(' + distance + 'px)'}, {opacity: 1, transform: 'none'}],
            {duration: 320, easing: 'cubic-bezier(.2,.7,.25,1)'});
        }
      }
      select.selectedIndex = index;
      buttons.forEach((button, order) => button.setAttribute('aria-pressed', String(order === index)));
    }

    if (entries.length) {
      select.addEventListener('change', () => choose(select.selectedIndex));
      if (navigableStrip) list.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
        const next = (selectedIndex + step + buttons.length) % buttons.length;
        choose(next);
        buttons[next].focus({preventScroll: true});
      });
      choose(0);
    }
  }

  for (const token of ['accent', 'ink', 'muted', 'rule']) {
    if (character[token]) root.style.setProperty(`--${token}`, character[token]);
  }

  const artwork = byId('character-art');
  function loadScene(view) {
    const path = view === 'home' ? null : character.menuBackgrounds[view];
    artwork.hidden = !path;
    if (!path) artwork.removeAttribute('src');
    else if (artwork.getAttribute('src') !== path) artwork.src = path;
    if (view !== 'home') return;
    if (!character.homeBackground || !character.homePortrait) return;
    const background = byId('home-background');
    const figure = byId('home-portrait');
    if (figure.hasAttribute('src')) return;
    background.src = character.homeBackground;
    figure.src = character.homePortrait;
    artwork.parentElement.classList.add('scene--layered');
  }

  const portrait = document.querySelector('.profile-portrait');
  if (character.profileArt) {
    const image = portrait.querySelector('img');
    portrait.classList.add('profile-portrait--landscape');
    image.addEventListener('error', () => { portrait.hidden = true; }, { once: true });
    image.loading = 'lazy';
    image.src = character.profileArt;
    portrait.hidden = false;
  }

  const brandSigil = byId('brand-sigil');
  const requestedSigil = `sigil-${character.sigil}`;
  brandSigil.setAttribute('href', byId(requestedSigil) ? `#${requestedSigil}` : '#sigil-quill');
  byId('brand-name').textContent = `LORE OF ${character.latin}`;
  characterList.querySelector('.current-character').textContent = character.latin;
  byId('hero-epithet').textContent = character.epithet;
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
  function topicNavigation(prefix, groups, onSelect) {
    const nav = byId(prefix + '-tabs');
    const panel = byId(prefix + '-panel');
    const buttons = [];
    const compactMenus = [];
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
      byId(prefix + '-title').textContent = button.textContent;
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
          if (compact.value) choose(byId(compact.value));
        });
        compactMenus.push(compact);
      }
      for (const title of group.items) {
        const button = element('button', title);
        button.type = 'button';
        button.id = prefix + '-tab-' + (buttons.length + 1);
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-controls', panel.id);
        button.addEventListener('click', () => choose(button));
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
        if (sidebar.matches) nav.setAttribute('aria-orientation', 'vertical');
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
      choose(buttons[next]);
    });
    if (buttons.length) choose(buttons[0]);
    return buttons;
  }

  const profile = Array.isArray(character.profile) ? character.profile : [character.profile];
  const quote = profile.find(line => line?.startsWith('“'));
  const example = profile.filter(line => line && line !== quote);
  const intro = full?.intro ?? example;
  paragraphs(byId('intro-copy'), intro);
  if (full?.hook) {
    byId('intro-hook').textContent = full.hook;
    byId('intro-hook').hidden = false;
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
    signedHeading(byId('profile-title'), title, profileScripts[title]);
    const section = profileSections.find(s => s.title === title);
    const groups = section.groups ?? section.facts.map(([title, value]) => ({ title, lines: [value] }));
    writeGroups(byId('profile-body'), groups);
  });

  const worldEntries = full?.world ?? details.world ?? [];
  const storyTopics = worldEntries.find(term => term.title === '진행 소재');
  const worldTerms = worldEntries.filter(term => term !== storyTopics);
  paragraphs(byId('world-copy'), full?.worldIntro ?? character.world);
  if (worldTerms.length) {
    const image = byId('world-term-art');
    const frame = byId('world-term-frame');
    if (frame) {
      image.addEventListener('load', () => {
        image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      });
    }
    renderEntryIndex({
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
      button.setAttribute('aria-controls', back.id);
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') === 'false';
        button.setAttribute('aria-expanded', String(expanded));
        back.setAttribute('aria-hidden', String(!expanded));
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

    function updatePreview() {
      const wanted = mousePreview || touchPreview;
      if (wanted && person && preview.dataset.person !== person.portraitId) {
        const id = person.portraitId;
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
      if (entry.portraitId) plate.src = portraitImages[entry.portraitId].plate;
    };
  }

  if (details.people?.length) {
    if (full?.people?.length) {
      const introduction = byId('people-intro');
      paragraphs(introduction, full.people);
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
    { label: '시작 전 설정', items: ['로어북 예산', '추천 설정값', '모델 추천', '출력 가이던스', '기억 지침'] },
    { label: '명령어·상태창', items: ['명령어', '상태창'] },
    { label: '복원·이전', items: ['채팅방 이전 안내', '상태창 복원 안내'] }
  ].map(group => ({ ...group, items: group.items.filter(title => guideByTitle.has(title)) }))
    .filter(group => group.items.length);
  const listed = new Set(guideGroups.flatMap(group => group.items));
  const remaining = guideTopics.filter(topic => !listed.has(topic.title));
  if (remaining.length) guideGroups.push({ label: '이용 안내', items: remaining.map(topic => topic.title) });
  const guideButtons = topicNavigation('guide', guideGroups, title => {
    const topic = guideByTitle.get(title);
    const body = byId('guide-body');
    if (window.renderIsoldeGuide?.({ title, topic, body, writeGroups, appendStatusPreviews, guideParagraphs, details })) return;
    writeGroups(body, topic.groups ?? [{ lines: topic.lines }]);
    const companion = { '명령어': '엘린과 노디의 명령어', '상태창': '상태창 읽기' }[title];
    const extra = companion && details.guide?.find(item => item.title === companion);
    if (extra) body.prepend(...guideParagraphs(extra.lines));
    if (title === '상태창' || title === '상태창 읽기') appendStatusPreviews(body);
  });
  byId('guide-body').addEventListener('click', event => {
    const link = event.target.closest('[data-guide-ref]');
    if (!link) return;
    event.preventDefault();
    const button = guideButtons.find(item => item.textContent === link.dataset.guideRef);
    if (button) {
      const sourcePlatform = link.closest('.isolde-guide-platform-panel')?.getAttribute('aria-labelledby');
      button.click();
      if (sourcePlatform) byId(sourcePlatform)?.click();
      byId('guide-body').focus({ preventScroll: true });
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

  let closingMenu;
  function setMenu(open) {
    closingMenu?.cancel();
    closingMenu = null;
    if (menu.hidden !== open) return;
    menu.hidden = !open;
    characterList.hidden = !open;
    if (!open) characterList.open = false;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.querySelector('.menu-label').textContent = open ? '닫기' : '메뉴';
    content.inert = open;
    footer.inert = open;
    menu.dispatchEvent(new CustomEvent('menuvisibility', {detail: open}));
  }
  function dismissMenu() {
    if (closingMenu || menu.hidden) return;
    closingMenu = menu.animate([{opacity: 1}, {opacity: 0}], {duration: 140, easing: 'ease-out'});
    closingMenu.onfinish = () => setMenu(false);
    menuButton.focus({preventScroll: true});
  }

  function showOpening(index) {
    const opening = openings[index];
    byId('opening-entry').dataset.index = String(index);
    byId('opening-title').textContent = opening?.title ?? '';
    byId('opening-copy').textContent = proseSentences(opening?.excerpt ?? '').join('\n');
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
    while (warming && inFlight < 2 && (nearbyArt.size || queuedArt.size)) {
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
    for (const source of [firstArt, lead[view], character.menuBlurBackgrounds[view], character.menuBackgrounds[view]]) {
      queueArt(source, true);
    }
    loadQueuedArt();
  }

  function startShellWarmup() {
    const japanese = (details.tracks ?? []).map(track => track.label).join('').match(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー～]+/gu)?.join('');
    const faces = [
      ['500 1em ElegantSerif', '이졸데'], ['700 1em ElegantSerif', '도입부'],
      ['400 1em Allura', 'Lore'], ['500 1em "Cormorant Garamond"', 'Isolde'],
      ['600 1em "Cormorant Garamond"', 'Lore'], ['italic 600 1em "Cormorant Garamond"', 'ISOLDE'],
      ['400 1em "STIX Two Math"', '⌄'], ['400 1em "Noto Sans JP"', japanese],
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
    [character.menuBlurBackgrounds, character.menuBackgrounds, character, full, details, storyCardImages, portraitImages].forEach(collectArt);
    for (const item of details.statusPreviews ?? []) {
      if (!/^component-preview\/[\w-]+\.html$/.test(item.url)) continue;
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = item.url;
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

  function showSectionNavigation(view) {
    const index = sectionLinks.findIndex(link => link.hash === '#' + view);
    currentSection.textContent = sectionLinks[index].textContent.trim();
    setSectionLink(previousSection, sectionLinks[index - 1], '이전');
    setSectionLink(nextSection, sectionLinks[index + 1], '다음');
    if (index > 0) prioritizeSection(sectionLinks[index - 1].hash.slice(1));
    if (index + 1 < sectionLinks.length) prioritizeSection(sectionLinks[index + 1].hash.slice(1));
    footer.hidden = false;
  }

  let activeRoute;
  history.scrollRestoration = 'manual';
  function showRoute({ focus = true, destination = false } = {}) {
    const next = readRoute();
    const viewChanged = next.view !== activeRoute?.view;
    if (!destination && !viewChanged && next.opening === activeRoute.opening && next.entry === activeRoute.entry) return;
    activeRoute = next;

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
    if (viewChanged) content.dispatchEvent(new CustomEvent('scenechange', {detail: {view: next.view, transition: focus}}));
    if (next.view === 'world' && full?.worldArt && byId('world-art').hidden) {
      const image = byId('world-art');
      Object.assign(image, full.worldArt);
      image.hidden = false;
    }
    if (next.entry === 'story-topics') {
      byId('world-story-topics').scrollIntoView({block:'start'});
    }
    if (next.entry === 'settings') {
      const setting = guideButtons.find(button => button.textContent === '추천 설정값');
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

  menuButton.addEventListener('click', () => {
    if (menu.hidden || closingMenu) setMenu(true);
    else dismissMenu();
  });

  document.addEventListener('click', (event) => {
    if (!characterList.contains(event.target)) characterList.open = false;
    if (!menu.hidden && !event.target.closest('.menu, .brand-group')) setMenu(false);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    const url = link.hash;
    if (menu.contains(link) && url === '#' + activeRoute.view) {
      setMenu(false);
      menuButton.focus({preventScroll: true});
      return;
    }
    const destination = !link.hasAttribute('data-opening');
    if (window.location.hash !== url) history.pushState(null, '', url);
    showRoute({ destination });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.hidden) return;
    if (characterList.open) {
      characterList.open = false;
      characterList.querySelector('summary').focus({preventScroll: true});
      return;
    }
    dismissMenu();
  });
  characterList.addEventListener('focusout', event => {
    if (event.relatedTarget && !characterList.contains(event.relatedTarget)) characterList.open = false;
  });

  window.addEventListener('popstate', () => showRoute());
  window.addEventListener('hashchange', () => showRoute());

  header.hidden = false;
  showRoute({ focus: false });
  requestAnimationFrame(() => {
    if (window.requestIdleCallback) requestIdleCallback(startShellWarmup, {timeout: 400});
    else setTimeout(startShellWarmup, 0);
  });
})();
