/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';

  const menu = document.getElementById('site-menu');
  const rail = menu.querySelector('.atlas-rail');
  const links = [...rail.querySelectorAll('a')];
  const destination = document.getElementById('atlas-destination');
  const wire = menu.querySelector('.atlas-wire');
  const line = wire.querySelector('line');
  const wireTrace = wire.querySelector('.atlas-wire-trace');
  const dot = wire.querySelector('circle');
  const root = document.documentElement;
  const captions = {
    home: 'Home', intro: 'First Meeting', profile: 'Profile', world: 'World',
    openings: 'Prologues', people: 'Characters', guide: 'Guide', music: 'Playlist'
  };
  const atlasArt = menu.querySelector('.atlas-art');
  const layers = [...atlasArt.querySelectorAll('img')];
  const main = document.getElementById('site-content');
  const header = document.querySelector('.site-header');
  const starfield = document.getElementById('home-stars');
  const starFloor = document.getElementById('home-stars-floor');
  function addScrollCue(parent) {
    const cue = document.createElement('div');
    cue.className = 'scroll-cue';
    cue.setAttribute('aria-hidden', 'true');
    cue.innerHTML = '<svg viewBox="0 0 12 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 1v12m-4-4 4 4 4-4"/></svg>';
    parent.append(cue);
  }

  addScrollCue(document.body);
  addScrollCue(main.querySelector('[data-screen="profile"] > .reading-content'));
  addScrollCue(document.getElementById('guide-panel'));

  const verticalScrollports = [main, ...main.querySelectorAll(
    '.profile-record, #guide-tabs, #guide-body, #world-terms .chapter-index, #world-terms .chapter-entry'
  )];
  const horizontalStrips = main.querySelectorAll('#people-list, #world-terms-list');
  let scrollFrame = 0;

  function setScrollHint(node, direction, visible) {
    const attribute = 'data-can-scroll-' + direction;
    if (visible) {
      if (node.getAttribute(attribute) !== 'true') node.setAttribute(attribute, 'true');
    } else {
      node.removeAttribute(attribute);
    }
  }

  const stripWidths = new WeakMap();
  const stripTimers = new WeakMap();
  const touchedStrips = new WeakSet();
  const stripEdgeTolerance = 2;

  function clearPartialStripItems(list) {
    for (const item of list.children) item.removeAttribute('data-rail-partial');
  }

  function markPartialStripItems(list) {
    const bounds = list.getBoundingClientRect();
    for (const item of list.children) {
      const rect = item.getBoundingClientRect();
      const partial = rect.right > bounds.left && rect.left < bounds.right && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1);
      item.toggleAttribute('data-rail-partial', partial);
    }
  }

  function settleStrip(list) {
    if (!list.parentElement.hasAttribute('data-overflow')) {
      clearPartialStripItems(list);
      return;
    }
    const bounds = list.getBoundingClientRect();
    const items = [...list.children];
    const complete = items.map(item => item.getBoundingClientRect()).filter(item => item.left >= bounds.left - 1 && item.right <= bounds.right + 1);
    const max = list.scrollWidth - list.clientWidth;
    if (list.scrollLeft <= stripEdgeTolerance) {
      list.scrollLeft = 0;
    } else if (list.scrollLeft >= max - stripEdgeTolerance) {
      list.scrollLeft = max;
    } else if (complete.length) {
      const center = (complete[0].left + complete.at(-1).right) / 2;
      const delta = center - (bounds.left + bounds.right) / 2;
      if (Math.abs(delta) > 2) list.scrollLeft += delta;
    }
    markPartialStripItems(list);
    syncHorizontalStrip(list);
  }

  function queueStripSettle(list) {
    clearTimeout(stripTimers.get(list));
    if (!touchedStrips.has(list)) stripTimers.set(list, setTimeout(() => settleStrip(list), 120));
  }

  function revealStripButton(list, button) {
    if (!button || list.scrollWidth <= list.clientWidth) return;
    const bounds = list.getBoundingClientRect();
    const item = button.parentElement.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) list.scrollLeft += item.left - bounds.left;
  }

  function syncHorizontalStrip(list) {
    const strip = list.parentElement;
    const controls = strip.querySelectorAll('[data-strip-direction]');
    const horizontal = /auto|scroll/.test(getComputedStyle(list).overflowX) && list.clientWidth > 0;
    const available = strip.hasAttribute('data-overflow') ? strip.clientWidth : list.clientWidth;
    const items = [...list.children].map(item => item.getBoundingClientRect());
    const extent = items.length ? items.at(-1).right - items[0].left : 0;
    const overflowing = horizontal && extent > available + 1;
    if (overflowing) {
      strip.dataset.overflow = 'true';
      if (stripWidths.get(list) !== list.clientWidth && items.length) {
        const firstGroup = items.filter(item => item.right - items[0].left <= list.clientWidth + 1);
        const lastGroup = items.filter(item => items.at(-1).right - item.left <= list.clientWidth + 1);
        const space = width => Math.max(0, Math.round((list.clientWidth - width) / 8) * 4) + 'px';
        if (firstGroup.length) list.style.setProperty('--rail-start-space', space(firstGroup.at(-1).right - items[0].left));
        if (lastGroup.length) list.style.setProperty('--rail-end-space', space(items.at(-1).right - lastGroup[0].left));
        queueStripSettle(list);
      }
    } else {
      delete strip.dataset.overflow;
      // A hidden chapter loses its end padding. Refit the selected item on return
      // even if the window width has stayed the same.
      if (!list.clientWidth) stripWidths.delete(list);
      list.style.removeProperty('--rail-start-space');
      list.style.removeProperty('--rail-end-space');
      clearPartialStripItems(list);
    }
    if (list.clientWidth && stripWidths.get(list) !== list.clientWidth) {
      stripWidths.set(list, list.clientWidth);
      revealStripButton(list, list.querySelector('button[aria-pressed="true"]'));
    }
    if (overflowing && !touchedStrips.has(list)) markPartialStripItems(list);
    const limit = list.scrollWidth - list.clientWidth;
    const canPrevious = overflowing && list.scrollLeft > stripEdgeTolerance;
    const canNext = overflowing && list.scrollLeft < limit - stripEdgeTolerance;
    controls[0].disabled = !canPrevious;
    controls[1].disabled = !canNext;
    setScrollHint(list, 'left', canPrevious);
    setScrollHint(list, 'right', canNext);
  }

  for (const list of horizontalStrips) {
    const strip = list.parentElement;
    strip.querySelectorAll('[data-strip-direction]').forEach(control => {
      control.addEventListener('click', () => {
        const bounds = list.getBoundingClientRect();
        const items = [...list.children].map(item => item.getBoundingClientRect());
        if (control.dataset.stripDirection === 'next') {
          const next = items.find(item => item.right > bounds.right + 1 && item.left > bounds.left + 1);
          list.scrollLeft += next ? next.left - bounds.left : list.clientWidth;
        } else {
          const previous = items.find(item => item.left >= bounds.left - list.clientWidth && item.left < bounds.left - 1);
          list.scrollLeft += previous ? previous.left - bounds.left : -list.clientWidth;
        }
        settleStrip(list);
      });
    });
    list.addEventListener('pointerdown', () => clearPartialStripItems(list), { passive: true });
    list.addEventListener('touchstart', () => {
      touchedStrips.add(list);
      clearTimeout(stripTimers.get(list));
    }, { passive: true });
    for (const eventName of ['touchend', 'touchcancel']) list.addEventListener(eventName, () => {
      touchedStrips.delete(list);
      queueStripSettle(list);
    }, { passive: true });
    list.addEventListener('scroll', () => queueStripSettle(list), { passive: true });
    list.addEventListener('focusin', event => {
      revealStripButton(list, event.target.closest('button'));
      settleStrip(list);
    });
  }

  const worldCard = main.querySelector('#world-term');
  const compactWorld = matchMedia('(max-width: 48rem)');
  let worldReadingTimer = 0;

  function settleWorldReading() {
    if (!compactWorld.matches || document.body.dataset.view !== 'world') return;
    const bottom = main.getBoundingClientRect().bottom;
    const lineBoundary = bottom - 4;
    const walker = document.createTreeWalker(worldCard, NodeFilter.SHOW_TEXT);
    let adjustment = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const line of range.getClientRects()) {
        if (line.width && line.height && line.top < bottom && line.bottom > lineBoundary) {
          adjustment = Math.max(adjustment, line.bottom - lineBoundary);
        }
      }
    }
    if (adjustment > 0.5) main.scrollTop += Math.ceil(adjustment);
  }

  function queueWorldReadingSettle() {
    clearTimeout(worldReadingTimer);
    if (compactWorld.matches && document.body.dataset.view === 'world') {
      worldReadingTimer = setTimeout(settleWorldReading, 120);
    }
  }

  main.addEventListener('scroll', queueWorldReadingSettle, { passive: true });
  main.addEventListener('click', event => {
    if (event.target.closest('#world-terms-list')) queueWorldReadingSettle();
  });
  window.addEventListener('resize', queueWorldReadingSettle);

  // 남은 스크롤이 빈 여백뿐이면 아래 표시를 켜지 않도록 가려진 글과 그림이 있는지 직접 본다
  function hidesContent(node, active) {
    const edge = node.getBoundingClientRect().bottom + 2;
    return [...active.querySelectorAll('p, li, dt, dd, h2, h3, img, button')].some(item => item.getClientRects().length && item.getBoundingClientRect().bottom > edge);
  }

  function queueScrollHints() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      for (const node of verticalScrollports) {
        const limit = node.scrollHeight - node.clientHeight;
        const active = node === main ? main.querySelector('[data-screen]:not([hidden])') : node;
        const bottomPad = active ? parseFloat(getComputedStyle(active).paddingBottom) || 0 : 0;
        const rest = limit - node.scrollTop;
        setScrollHint(node, 'down', rest > 48 || (rest > 4 && hidesContent(node, active || node)));
        if (node.id === 'guide-body') node.toggleAttribute('data-content-below', limit - node.scrollTop > bottomPad);
      }
      for (const node of horizontalStrips) {
        syncHorizontalStrip(node);
      }
    });
  }

  const scrollResize = new ResizeObserver(queueScrollHints);
  for (const node of [...verticalScrollports, ...horizontalStrips]) {
    node.addEventListener('scroll', queueScrollHints, { passive: true });
    scrollResize.observe(node);
  }
  for (const screen of main.querySelectorAll('[data-screen]')) scrollResize.observe(screen);
  for (const event of ['resize', 'hashchange']) window.addEventListener(event, queueScrollHints);
  for (const event of ['click', 'change', 'scenechange']) main.addEventListener(event, queueScrollHints);
  main.addEventListener('load', queueScrollHints, true);
  document.fonts.ready.then(queueScrollHints);
  new MutationObserver(queueScrollHints).observe(main, {
    subtree: true, childList: true, attributes: true,
    attributeFilter: ['hidden', 'open']
  });
  queueScrollHints();

  const ease = 'cubic-bezier(.182,.722,.202,1)';
  let current = -1;
  let titleAnimation;
  const menuArt = new Map();

  function seedHomeStars() {
    const fragment = document.createDocumentFragment();
    const floor = document.createDocumentFragment();
    const scatter = spread => (Math.random() + Math.random() - 1) * spread;
    for (let i = 0; i < 90; i++) {
      const star = document.createElement('i');
      const path = Math.random();
      const leftBank = i % 4 === 0;
      const core = i % 3 !== 0;
      const duration = 15 + Math.random() * 12;
      const phase = .12 + Math.random() * .77;
      const rise = 18 + Math.random() * 16;
      const sway = scatter(22);
      const x = (leftBank ? 10 + 11 * path : 55 + 15 * path) + scatter(9);
      const y = (leftBank ? 57 - 24 * path : 67 - 32 * path) + scatter(13);
      const mobileX = (i % 2 ? 94 - 5 * path : 6 + 12 * path) + scatter(4);
      const mobileY = (i % 2 ? 49 : 38) - 24 * path + scatter(9);
      star.className = 'home-star';
      star.style.setProperty('--star-x', x + '%');
      star.style.setProperty('--star-mobile-x', mobileX + '%');
      star.style.setProperty('--star-y', (y + phase * rise) + '%');
      star.style.setProperty('--star-mobile-y', (mobileY + phase * rise) + '%');
      star.style.setProperty('--star-size', (core ? 1.25 + Math.random() * .75 : 1 + Math.random() * .35) + 'px');
      star.style.setProperty('--star-opacity', core ? .45 + Math.random() * .31 : .27 + Math.random() * .23);
      star.style.setProperty('--star-duration', duration + 's');
      star.style.setProperty('--star-delay', -phase * duration + 's');
      star.style.setProperty('--star-rise', -rise + 'svh');
      star.style.setProperty('--star-sway', sway + 'px');
      if (core) floor.append(star.cloneNode());
      fragment.append(star);
    }
    starFloor.append(floor);
    starfield.append(fragment);
  }

  const menuStars = document.createElement('div');
  menuStars.className = 'menu-stars';
  menuStars.setAttribute('aria-hidden', 'true');
  menu.querySelector('.atlas-art').append(menuStars);

  function seedMenuStars() {
    if (menuStars.childElementCount) return;
    const stars = document.createDocumentFragment();
    const count = starfield.childElementCount;
    for (let i = 0; i < count; i++) {
      const star = starfield.children[i].cloneNode();
      // Stratify horizontally; stagger both height and time from the first open.
      const x = (i + Math.random()) * 100 / count;
      const duration = 25 + Math.random() * 12;
      star.style.setProperty('--star-x', x + '%');
      star.style.setProperty('--star-y', (101 + Math.random() * 7) + '%');
      star.style.setProperty('--star-rise', -(85 + Math.random() * 22) + 'cqh');
      star.style.setProperty('--star-duration', duration + 's');
      star.style.setProperty('--star-delay', -Math.random() * duration + 's');
      stars.append(star);
    }
    menuStars.append(stars);
  }

  function syncStars() {
    const visible = document.body.dataset.view === 'home' && !document.hidden && menu.hidden;
    starFloor.toggleAttribute('data-active', visible);
    starfield.toggleAttribute('data-active', visible);
    const menuVisible = !menu.hidden && !document.hidden;
    if (menuVisible && !menuStars.childElementCount) seedMenuStars();
    menuStars.toggleAttribute('data-active', menuVisible);
  }

  seedHomeStars();
  syncStars();
  requestAnimationFrame(() => setTimeout(seedMenuStars, 60));
  document.addEventListener('visibilitychange', syncStars);

  const worldPlate = document.querySelector('.world-plate');
  let worldVisible = false;
  function syncMarketRain() {
    worldPlate.classList.toggle('in-view', worldVisible && !document.hidden && menu.hidden);
  }
  new IntersectionObserver(([entry]) => {
    worldVisible = entry.isIntersecting;
    syncMarketRain();
  }, { root: main }).observe(worldPlate);
  document.addEventListener('visibilitychange', syncMarketRain);
  new MutationObserver(syncMarketRain).observe(menu, { attributes: true, attributeFilter: ['hidden'] });

  /* Menu and sub-page backdrops use pre-blurred WebPs directly, so zero runtime blur work runs on switch. */
  const menuWarmEntries = links.map((link, index) => {
    const image = layers[index] ?? document.createElement('img');
    image.alt = '';
    image.decoding = 'async';
    if (!layers[index]) atlasArt.append(image);
    layers[index] = image;
    const view = link.hash.slice(1);
    const path = window.characterSite.menuBlurBackgrounds?.[view] ?? window.characterSite.menuBackgrounds[view];
    const entry = { image, path };
    menuArt.set(path, entry);
    return entry;
  });
  const activeMenuIndex = () => Math.max(0, links.findIndex(link => link.hash === '#' + document.body.dataset.view));

  function decodeMenuArt(entry, priority) {
    if (!entry?.path) return Promise.resolve(false);
    if (priority || !entry.decoded) entry.image.fetchPriority = priority ? 'high' : 'low';
    if (!entry.decoded) {
      entry.image.src = entry.path;
      entry.decoded = entry.image.decode().then(() => true, () => {
        entry.decoded = null;
        return false;
      });
    }
    return entry.decoded;
  }

  function primeActiveMenuArt() {
    return decodeMenuArt(menuWarmEntries[activeMenuIndex()], true);
  }

  const menuButton = document.querySelector('.menu-button');
  for (const event of ['pointerenter', 'pointerdown', 'focus']) {
    menuButton.addEventListener(event, primeActiveMenuArt, { passive: true });
  }
  const onIdle = window.requestIdleCallback
    ? callback => requestIdleCallback(callback, { timeout: 150 })
    : callback => setTimeout(callback, 0);
  let menuWarmIndex = 0;
  async function warmMenuArt() {
    if (document.hidden) return;
    await primeActiveMenuArt();
    while (!document.hidden && menuWarmIndex < menuWarmEntries.length) {
      await decodeMenuArt(menuWarmEntries[menuWarmIndex++], false);
    }
  }
  window.firstSceneReady.then(() => onIdle(warmMenuArt));
  document.addEventListener('visibilitychange', warmMenuArt);
  menu.addEventListener('opticalmenuwarmup', event => {
    const entry = menuArt.get(event.detail.path);
    if (entry) event.detail.accept(decodeMenuArt(entry, entry === menuWarmEntries[activeMenuIndex()]));
  });

  let shownArt;
  async function showMenuArt(index) {
    const entry = menuWarmEntries[index];
    if (!await decodeMenuArt(entry, true) || index !== current || shownArt === entry.image) return;
    shownArt?.classList.remove('shown');
    entry.image.classList.add('shown');
    shownArt = entry.image;
  }
  new ResizeObserver(() => {
    root.style.setProperty('--header-height', header.offsetHeight + 'px');
  }).observe(header);
  new ResizeObserver(() => {
    menu.style.setProperty('--reader-gutter', (main.offsetWidth - main.clientWidth) + 'px');
  }).observe(main);

  let mouseX = null, wireFrame = 0, tracePending = false, traceAnimation;
  let geometry, alignmentFrame = 0;
  function drawWire() {
    wireFrame = 0;
    if (menu.hidden || menu.dataset.layout !== 'branch' || current < 0 || !geometry) return;
    const { toWire, linkRects, title, vertical } = geometry;
    const tile = linkRects[current];
    const x = vertical ? tile.right : Math.min(tile.right, Math.max(tile.left, mouseX ?? tile.left));
    const y = vertical ? tile.top + tile.height / 2 : tile.bottom;
    const start = new DOMPoint(x, y).matrixTransform(toWire);
    const x1 = start.x;
    const y1 = start.y - (vertical ? 0 : 4.5);
    const { x: x2, y: y2 } = new DOMPoint(title.left, title.top).matrixTransform(toWire);
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    dot.setAttribute('cx', x1);
    dot.setAttribute('cy', y1);
    wireTrace.setAttribute('d', `M ${x1} ${y1} L ${x2} ${y2}`);
    if (!tracePending) return;
    tracePending = false;
    traceAnimation?.cancel();
    traceAnimation = wireTrace.animate([
      { opacity: 0 },
      { opacity: .92, offset: .22 },
      { opacity: 0 }
    ], { duration: 80, easing: 'linear' });
  }
  function queueWire() {
    if (!wireFrame) wireFrame = requestAnimationFrame(drawWire);
  }
  function alignBranches() {
    alignmentFrame = 0;
    if (menu.hidden) return;
    const screen = wire.getScreenCTM();
    if (!screen) return;
    geometry = {
      toWire: screen.inverse(),
      // Measure where each name comes to rest, even while it is still sliding in.
      linkRects: links.map(link => {
        const rect = link.getBoundingClientRect();
        return new DOMRect(rect.x - (parseFloat(getComputedStyle(link).translate) || 0) * screen.a, rect.y, rect.width, rect.height);
      }),
      title: destination.getBoundingClientRect(),
      vertical: links[1].offsetTop !== links[0].offsetTop
    };
    if (wireFrame) cancelAnimationFrame(wireFrame);
    drawWire();
  }
  function queueAlignment() {
    if (!menu.hidden && !alignmentFrame) alignmentFrame = requestAnimationFrame(alignBranches);
  }
  const menuGeometry = new ResizeObserver(queueAlignment);
  for (const node of [menu, rail, destination, ...links]) menuGeometry.observe(node);
  window.addEventListener('resize', queueAlignment, { passive: true });
  document.fonts.ready.then(queueAlignment);

  function preview(index) {
    const item = links[index];
    if (!item || index === current) return;
    const previous = current;
    links[previous]?.classList.remove('preview');
    current = index;
    item.classList.add('preview');
    showMenuArt(index);
    destination.href = item.hash;
    destination.firstElementChild.textContent = item.textContent;
    destination.lastElementChild.textContent = captions[item.hash.slice(1)];
    tracePending = true;
    if (geometry) queueWire();
    destination.setAttribute('aria-label', item.textContent + ' 열기');
    titleAnimation?.cancel();
    titleAnimation = destination.firstElementChild.animate([
      { opacity: 0, transform: 'translateX(.35em)' }, { opacity: 1, transform: 'none' }
    ], { duration: 75, easing: ease });
    menu.style.setProperty('--art-pan', (48 - 96 * index / (links.length - 1)) + 'px');
  }
  links.forEach((link, i) => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') { mouseX = event.clientX; preview(i); queueWire(); }
    });
    link.addEventListener('focus', () => { mouseX = null; preview(i); queueWire(); });
  });
  rail.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') { mouseX = event.clientX; queueWire(); }
  }, { passive: true });
  let previewedFrom;
  menu.addEventListener('menuvisibility', event => {
    syncStars();
    if (!event.detail) {
      geometry = null;
      tracePending = false;
      traceAnimation?.cancel();
      return;
    }
    mouseX = null;
    queueAlignment();
    const view = document.body.dataset.view;
    if (previewedFrom !== view) {
      previewedFrom = view;
      preview(Math.max(0, links.findIndex(link => link.hash === '#' + view)));
    }
  });

  main.addEventListener('scenechange', () => {
    onIdle(primeActiveMenuArt);
    syncStars();
  });
})();
