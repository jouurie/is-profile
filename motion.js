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
  const layers = [...menu.querySelectorAll('.atlas-art img')];
  const main = document.getElementById('site-content');
  const portrait = document.querySelector('.scene');
  const hero = document.querySelector('.hero');
  const header = document.querySelector('.site-header');
  const starfield = document.getElementById('home-stars');
  const starFloor = document.getElementById('home-stars-floor');
  const sheet = document.createElement('div');
  sheet.className = 'route-print';
  sheet.hidden = true;
  sheet.setAttribute('aria-hidden', 'true');
  const sweep = document.createElement('div');
  sheet.append(sweep);
  document.body.append(sheet);
  const ease = 'cubic-bezier(.18,.72,.2,1)';
  let current = -1;
  let activeLayer = 0;
  let turn;
  let lastView = document.body.dataset.view;
  let titleAnimation;
  const menuArt = new Map();

  // Motion Prompt #015 · MIT License (c) 2026 Shohei Ohtaki · https://showheyohtaki.github.io/motion-prompt/#015
  // Keep independent phases and a fading tail while the stars drift upward.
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

  // A newly selected engraving appears in the direction of its carved strokes.
  const plate = document.getElementById('person-plate');
  let lastPlate = plate.getAttribute('src');
  let impression;
  new MutationObserver(() => {
    const nextPlate = plate.getAttribute('src');
    if (nextPlate === lastPlate) return;
    lastPlate = nextPlate;
    if (document.body.dataset.view !== 'people' || !nextPlate) return;
    impression?.cancel();
    impression = plate.animate([
      { clipPath: 'polygon(-8% -8%, 14% -8%, -8% 35%, -8% 35%)' },
      { clipPath: 'polygon(-8% -8%, 110% -8%, 110% 110%, -8% 110%)' }
    ], { duration: 550, easing: ease });
  }).observe(plate, { attributes: true, attributeFilter: ['src'] });
  function showMenuArt(item) {
    const path = window.characterSite.menuBlurBackgrounds[item.hash.slice(1)];
    if (!menuArt.has(path)) {
      const image = new Image();
      image.src = path;
      menuArt.set(path, image);
    }
    const image = menuArt.get(path);
    image.decode().then(() => {
      if (links[current] !== item || layers[activeLayer].getAttribute('src') === path) return;
      const incoming = 1 - activeLayer;
      layers[incoming].src = path;
      layers[incoming].classList.add('shown');
      layers[activeLayer].classList.remove('shown');
      activeLayer = incoming;
    }).catch(() => menuArt.delete(path));
  }
  new ResizeObserver(() => {
    root.style.setProperty('--header-height', header.offsetHeight + 'px');
  }).observe(header);
  new ResizeObserver(() => {
    menu.style.setProperty('--reader-gutter', (main.offsetWidth - main.clientWidth) + 'px');
  }).observe(main);

  let mouseX = null, wireFrame = 0, tracePending = false, traceAnimation;
  function drawWire() {
    wireFrame = 0;
    if (menu.hidden || menu.dataset.layout !== 'branch' || current < 0) return;
    const origin = wire.getBoundingClientRect();
    const tile = links[current].getBoundingClientRect();
    const title = destination.getBoundingClientRect();
    const vertical = links[1].offsetTop !== links[0].offsetTop;
    const x = vertical ? tile.right : Math.min(tile.right, Math.max(tile.left, mouseX ?? tile.left));
    const y = vertical ? tile.top + tile.height / 2 : tile.bottom - 4.5;
    const x1 = x - origin.left;
    const y1 = y - origin.top;
    const x2 = title.left - origin.left;
    const y2 = title.top - origin.top;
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
      { strokeDashoffset: '18', opacity: 0 },
      { opacity: .92, offset: .22 },
      { strokeDashoffset: '-100', opacity: 0 }
    ], { duration: 460, easing: 'linear' });
  }
  function queueWire() {
    if (!wireFrame) wireFrame = requestAnimationFrame(drawWire);
  }
  function alignBranches() {
    if (!menu.hidden) {
      const railBottom = rail.getBoundingClientRect().bottom - menu.getBoundingClientRect().top;
      menu.style.setProperty('--rail-end', (railBottom - 4.5) + 'px');
      queueWire();
    }
  }
  new ResizeObserver(alignBranches).observe(rail);
  new ResizeObserver(queueWire).observe(destination);

  function preview(index) {
    const item = links[index];
    if (!item || index === current) return;
    links[current]?.classList.remove('preview');
    current = index;
    item.classList.add('preview');
    showMenuArt(item);
    destination.href = item.hash;
    destination.firstElementChild.textContent = item.textContent;
    destination.lastElementChild.textContent = captions[item.hash.slice(1)];
    tracePending = true;
    queueWire();
    destination.setAttribute('aria-label', item.textContent + ' 열기');
    titleAnimation?.cancel();
    titleAnimation = destination.firstElementChild.animate([
      { opacity: .3, transform: 'translateY(.17em)' }, { opacity: 1, transform: 'none' }
    ], { duration: 310, easing: ease });
    menu.style.setProperty('--art-pan', (16 - 32 * index / (links.length - 1)) + 'px');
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
      tracePending = false;
      traceAnimation?.cancel();
      return;
    }
    mouseX = null;
    alignBranches();
    const view = document.body.dataset.view;
    if (previewedFrom !== view) {
      previewedFrom = view;
      preview(Math.max(0, links.findIndex(link => link.hash === '#' + view)));
    }
    menu.querySelector('.atlas-art').animate([
      { opacity: .6, transform: 'translateY(-5px)' }, { opacity: 1, transform: 'none' }
    ], { duration: 170, easing: ease });
  });

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const offset = (event.clientX / Math.max(1, main.clientWidth) - .5) * -16;
    portrait.style.setProperty('--portrait-x', offset.toFixed(1) + 'px');
  });
  hero.addEventListener('pointerleave', () => portrait.style.removeProperty('--portrait-x'));

  function enter(view, firstPaint = false) {
    const screen = main.querySelector('[data-screen="' + view + '"]');
    const parts = view === 'home'
      ? screen.querySelectorAll('.hero-epithet, .hero-latin, .hero-name, blockquote, #home-meta, .hero-actions')
      : [screen.querySelector('h1')];
    parts.forEach((part, i) => {
      part.getAnimations().forEach(animation => animation.cancel());
      if (firstPaint) {
        part.animate([
          { opacity: 0, clipPath: 'inset(0 0 90% 0)', transform: 'translateY(18px)' },
          { opacity: 1, clipPath: 'inset(-12%)', transform: 'translateY(0)' }
        ], { duration: 530, delay: 45 + i * 57, easing: ease, fill: 'backwards' });
      } else {
        part.animate([
          { opacity: .78, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 170, delay: i * 9, easing: ease, fill: 'backwards' });
      }
    });
  }
  main.addEventListener('scenechange', event => {
    const { view, transition } = event.detail;
    const from = links.findIndex(link => link.hash === '#' + lastView);
    const to = links.findIndex(link => link.hash === '#' + view);
    lastView = view;
    syncStars();
    if (transition && sweep.animate) {
      turn?.cancel();
      sheet.hidden = false;
      const direction = to < from ? -1 : 1;
      const animation = sweep.animate([
        { transform: 'translateX(' + (-65 * direction) + '%)' },
        { transform: 'translateX(' + (100 * direction) + '%)' }
      ], {duration: 210, easing: 'ease-out'});
      turn = animation;
      animation.onfinish = () => {
        if (turn === animation) { sheet.hidden = true; turn = null; }
      };
    }
    enter(view);
  });
  if (lastView === 'home') enter('home', true);
})();
