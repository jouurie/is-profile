(() => {
  'use strict';

  const main = document.querySelector('#site-content');
  const menu = document.querySelector('#site-menu');
  const root = document.documentElement;
  const body = document.body;
  const screens = [...main.querySelectorAll('section[data-screen]')];

  function decoration(className, parent, tag = 'div') {
    const node = document.createElement(tag);
    node.className = className;
    node.setAttribute('aria-hidden', 'true');
    parent.append(node);
    return node;
  }

  const frame = document.querySelector('.frame');
  const rail = decoration('optical-roman-rail', frame);
  const ticks = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'].map((roman) => {
    const tick = decoration('optical-roman-tick', rail);
    tick.dataset.roman = roman;
    return tick;
  });

  const scene = document.querySelector('.scene');
  decoration('optical-moon-aura', scene);
  const sheenAnimations = new WeakMap();
  for (const plate of main.querySelectorAll('.intro-plate, #world-term-frame, #person-portrait-button, #opening-list .opening-plate')) {
    decoration('optical-reticles', plate, 'span');
    const foil = decoration('optical-sheen', plate, 'span');
    decoration('optical-sheen-band', foil, 'span');
    plate.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') sweepPlate(plate);
    }, { passive: true });
  }

  function svgNode(tag, attributes, parent) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }

  function astrolabe(parent, className) {
    const svg = svgNode('svg', {
      class: className, viewBox: '0 0 240 240', 'aria-hidden': 'true',
      focusable: 'false', fill: 'none', stroke: 'currentColor'
    }, parent);
    const musicDeck = className === 'optical-music-disc';
    const outer = svgNode('g', { class: 'optical-rose-outer' + (musicDeck ? ' is-astrolabe-ring is-astrolabe-outer' : ''), 'stroke-width': musicDeck ? .75 : .6 }, svg);
    const inner = svgNode('g', { class: 'optical-rose-inner' + (musicDeck ? ' is-astrolabe-ring is-astrolabe-inner' : ''), 'stroke-width': musicDeck ? .75 : .65 }, svg);
    for (const radius of [114, 108, 98]) {
      const track = musicDeck && radius === 108 ? { class: 'is-astrolabe-progress', pathLength: 100 } : {};
      svgNode('circle', { cx: 120, cy: 120, r: radius, ...track }, outer);
    }
    for (let index = 0; index < 12; index++) {
      const spoke = svgNode('g', { transform: 'rotate(' + (index * 30) + ' 120 120)' }, outer);
      svgNode('path', { d: 'M120 6v10 M117 10h6 M120 23 C106 32 106 51 120 66 C134 51 134 32 120 23Z' }, spoke);
    }
    for (const radius of [65, 42, 13]) svgNode('circle', { cx: 120, cy: 120, r: radius }, inner);
    for (const angle of [0, 45, 90, 135]) {
      svgNode('path', { d: 'M120 53 146 120 120 187 94 120Z', transform: 'rotate(' + angle + ' 120 120)' }, inner);
    }
    return svg;
  }

  astrolabe(scene, 'optical-rose-halo');
  astrolabe(document.querySelector('#music-player'), 'optical-music-disc');

  // Reuse the selected keyword's actual illustration and the existing
  // astrolabe geometry. A motif appears only in a disjoint empty region.
  function attachReadingMotif(panel, copy, title, termImage) {
    if (!panel || !copy || !title) return;
    const motif = termImage ? decoration('is-stage-motif is-stage-term-motif', panel, 'img') : astrolabe(panel, 'is-stage-motif is-stage-guide-motif');
    if (termImage) motif.alt = '';
    let job = 0;
    const intersects = (a,b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const update = () => {
      job = 0;
      motif.hidden = false;
      if (!panel.getBoundingClientRect().width || !matchMedia('(min-width: 60rem)').matches) { motif.hidden = true; return; }
      if (termImage) {
        if (!termImage.getAttribute('src') || termImage.hidden) { motif.hidden = true; return; }
        if (motif.getAttribute('src') !== termImage.getAttribute('src')) motif.src = termImage.getAttribute('src');
      } else {
        const angle = [...title.textContent].reduce((sum, character) => sum + character.codePointAt(0), 0) % 90;
        motif.style.setProperty('--is-motif-angle', angle + 'deg');
      }
      const panelBox = panel.getBoundingClientRect();
      const regions = [];
      for (const node of panel.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,button,a,img')) {
        if (node === motif || node.contains(motif) || node.closest('[hidden]')) continue;
        const bounds = node.getBoundingClientRect();
        if (!bounds.width || !bounds.height || bounds.bottom <= panelBox.top || bounds.top >= panelBox.bottom) continue;
        if (node.matches('img,button,a')) regions.push(bounds);
        else { const range = document.createRange(); range.selectNodeContents(node); regions.push(...range.getClientRects()); }
      }
      const fits = () => {
        const r = motif.getBoundingClientRect();
        return r.width > 0 && r.left >= panelBox.left && r.right <= panelBox.right + 1 && r.top >= panelBox.top && r.bottom <= panelBox.bottom + 1
          && !regions.some(region => intersects(r,region));
      };
      motif.dataset.anchor = 'bottom';
      if (fits()) return;
      motif.dataset.anchor = 'top';
      if (!fits()) motif.hidden = true;
    };
    const schedule = () => { if (!job) job = requestAnimationFrame(update); };
    new MutationObserver(schedule).observe(copy,{childList:true,subtree:true});
    new ResizeObserver(schedule).observe(panel);
    copy.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('hashchange',schedule);
    schedule();
  }
  attachReadingMotif(document.querySelector('#world-term'), document.querySelector('#world-term-copy'), document.querySelector('#world-term-title'), document.querySelector('#world-term-art'));
  attachReadingMotif(document.querySelector('#guide-panel'), document.querySelector('#guide-body'), document.querySelector('#guide-title'));

  function sweepPlate(plate) {
    if (document.hidden || !menu.hidden) return;
    const band = plate?.querySelector('.optical-sheen-band');
    if (!band?.getClientRects().length) return;
    sheenAnimations.get(band)?.cancel();
    sheenAnimations.set(band, band.animate([
      { transform: 'translateX(-140%) skewX(-22deg)', opacity: 0 },
      { opacity: .95, offset: .43 },
      { transform: 'translateX(180%) skewX(-22deg)', opacity: 0 }
    ], { duration: 516, easing: 'ease-out' }));
  }
  function syncSuspension() {
    const suspended = document.hidden || !menu.hidden;
    root.toggleAttribute('data-optical-suspended', suspended);
  }

  menu.addEventListener('menuvisibility', syncSuspension);
  document.addEventListener('visibilitychange', syncSuspension);

  function enter(view) {
    const screen = screens.find((item) => item.dataset.screen === view);
    if (!screen) return;
    ticks.forEach((tick, index) => tick.toggleAttribute('data-active', screens[index] === screen));
    syncSuspension();
    if (document.hidden) return;

    sweepPlate(screen.querySelector('.intro-plate, #world-term-frame:not([hidden]), #person-portrait-button:not([hidden]), #opening-list > li[data-offset="0"] .opening-plate'));
  }

  const opening = document.querySelector('#opening-entry');
  let openingIndex = opening.dataset.index;
  new MutationObserver(() => {
    const index = opening.dataset.index;
    const previous = openingIndex;
    openingIndex = index;
    if (previous === undefined || index === previous || body.dataset.view !== 'openings' || document.hidden) return;
    const plate = document.querySelector('#opening-list > li[data-offset="0"] .opening-plate');
    sweepPlate(plate);
  }).observe(opening, { attributes: true, attributeFilter: ['data-index'] });

  const portrait = document.querySelector('#person-plate');
  new MutationObserver(() => {
    if (body.dataset.view === 'people') sweepPlate(portrait.parentElement);
  }).observe(portrait, { attributes: true, attributeFilter: ['src'] });

  const glossaryArt = document.querySelector('#world-term-art');
  new MutationObserver(() => {
    if (body.dataset.view === 'world') sweepPlate(glossaryArt.parentElement);
  }).observe(glossaryArt, { attributes: true, attributeFilter: ['src'] });

  main.addEventListener('scenechange', (event) => {
    enter(event.detail.view);
  });
  function startRouteWarmup() {
    const routes = ['home', 'intro', 'profile', 'world', 'openings', 'people', 'guide', 'music'];
    const character = window.characterSite;
    const details = window.characterDetails;
    const full = window.profileText;
    const roster = document.querySelector('[data-screen="people"]');
    const menuPaths = new Set(routes.map(route => character.menuBackgrounds[route]).filter(Boolean));
    const retained = [];
    const known = new Set();
    let queue = [];
    let inFlight = 0;
    let started = false;
    let boostedRoute;
    const status = { total: 0, done: 0, currentRoute: null };
    window.__isoldeWarmup = status;

    function queueImages(route, paths) {
      for (const path of paths) {
        if (!path || known.has(path)) continue;
        known.add(path);
        queue.push({ route, path });
        status.total++;
      }
    }

    function peopleArt() {
      return [...roster.querySelectorAll('img')].flatMap(image => [
        image.getAttribute('src'), image.currentSrc,
        ...image.srcset.split(',').map(candidate => candidate.trim().split(/\s+/)[0])
      ]);
    }

    const sigilSheet = document.querySelector('link[href="sigils/sigils.css"]')?.sheet;
    let sigilPaths = [];
    try {
      sigilPaths = Array.from(sigilSheet?.cssRules ?? []).flatMap(rule => {
        const image = rule.style?.getPropertyValue('--sigil-image');
        return image?.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1] ?? [];
      });
    } catch (error) {
      // A file preview can restrict stylesheet inspection while still rendering its images.
      if (error.name !== 'SecurityError') throw error;
    }
    const extras = {
      home: [character.homeBackground, character.homePortrait],
      intro: [document.querySelector('.intro-plate > img')?.getAttribute('src')],
      profile: [character.profileArt],
      world: [full?.worldArt?.src, ...Object.values(details?.worldIllustrations ?? {}).map(item => item.src)],
      openings: (details?.openingNotes ?? []).map(note => note.art?.src),
      people: [...peopleArt(), ...sigilPaths],
      guide: (full?.guide ?? []).flatMap(topic => (topic.groups ?? [])
        .flatMap(group => (group.cards ?? []).map(card => card.art))),
      music: []
    };
    for (const route of routes) queueImages(route, [character.menuBackgrounds[route]]);
    for (const route of routes) queueImages(route, [character.menuBackgrounds[route], ...extras[route]]);

    function decode(path) {
      if (menuPaths.has(path)) {
        let shared;
        menu.dispatchEvent(new CustomEvent('opticalmenuwarmup', {
          detail: { path, accept: result => { shared = result; } }
        }));
        if (shared) return shared;
      }
      const image = new Image();
      image.decoding = 'async';
      image.fetchPriority = 'low';
      image.src = path;
      return image.decode().then(() => {
        retained.push(image);
        if (retained.length > 12) retained.shift();
      }, () => {});
    }

    function pump() {
      if (!started || document.hidden) return;
      while (inFlight < 2 && queue.length) {
        const { route, path } = queue.shift();
        status.currentRoute = route;
        inFlight++;
        decode(path).finally(() => {
          inFlight--;
          status.done++;
          if (!inFlight && !queue.length) status.currentRoute = null;
          pump();
        });
      }
    }

    function boost(route) {
      if (!routes.includes(route)) return;
      boostedRoute = route;
      const prioritized = queue.filter(item => item.route === route);
      queue = prioritized.concat(queue.filter(item => item.route !== route));
      pump();
    }

    function addVisiblePeople() {
      const previousTotal = status.total;
      queueImages('people', peopleArt());
      if (status.total !== previousTotal && boostedRoute === 'people') boost('people');
      else pump();
    }
    const portraitDialog = document.querySelector('#person-portrait-dialog');
    const observedImages = new MutationObserver(addVisiblePeople);
    for (const element of [roster, portraitDialog]) {
      observedImages.observe(element, { subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] });
    }
    main.addEventListener('scenechange', event => boost(event.detail.view));
    for (const region of [menu, document.querySelector('#site-footer')]) {
      function boostLink(event) {
        const link = event.target.closest('#site-menu a[href^="#"], #site-footer a:is([rel="prev"], [rel="next"])[href^="#"]');
        if (link) boost(link.hash.slice(1).split('/')[0]);
      }
      region.addEventListener('pointerover', boostLink, { passive: true });
      region.addEventListener('focusin', boostLink);
    }
    document.addEventListener('visibilitychange', pump);
    requestAnimationFrame(() => setTimeout(() => {
      started = true;
      pump();
    }, 100));
  }

  startRouteWarmup();
  enter(body.dataset.view);
  root.setAttribute('data-optical-ready', '');
})();
