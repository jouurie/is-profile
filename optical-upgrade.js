(() => {
  'use strict';

  const main = document.querySelector('#site-content');
  const menu = document.querySelector('#site-menu');
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
  const frontier = decoration('optical-frontier', scene);
  const rim = decoration('optical-frontier-rim', frontier);
  const slit = decoration('optical-slit', scene);
  const canvas = decoration('optical-seal', body, 'canvas');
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
    if (reducedMotion.matches || document.hidden || !menu.hidden) return;
    const band = plate?.querySelector('.optical-sheen-band');
    if (!band?.getClientRects().length) return;
    sheenAnimations.get(band)?.cancel();
    sheenAnimations.set(band, band.animate([
      { transform: 'translateX(-140%) skewX(-22deg)', opacity: 0 },
      { opacity: .68, offset: .43 },
      { transform: 'translateX(180%) skewX(-22deg)', opacity: 0 }
    ], { duration: 360, easing: 'ease-out' }));
  }
  const context = canvas.getContext('2d');
  const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
  let sceneAnimations = [];
  let captionAnimation;
  let frameRequest = 0;
  let burst = null;
  let sceneBounds = scene.getBoundingClientRect();
  const layerAnimations = new WeakMap();

  function updateSceneBounds() {
    sceneBounds = scene.getBoundingClientRect();
  }

  new ResizeObserver(updateSceneBounds).observe(scene);
  window.addEventListener('resize', updateSceneBounds, { passive: true });

  function syncSuspension() {
    const suspended = document.hidden || !menu.hidden;
    root.toggleAttribute('data-optical-suspended', suspended);
    if (suspended && burst) suspendCanvas();
  }

  menu.addEventListener('menuvisibility', syncSuspension);
  document.addEventListener('visibilitychange', syncSuspension);

  function resolve(node) {
    return node.animate([
      { opacity: .2, transform: node.id === 'intro-hook' ? 'none' : 'translateX(-4px)' },
      { opacity: 1, transform: 'translateX(0)' }
    ], { duration: reducedMotion.matches ? 0 : 180, easing: ease });
  }

  function animateLayer(layer, keyframes, timing) {
    layer.setAttribute('data-running', '');
    const animation = layer.animate(keyframes, reducedMotion.matches ? { ...timing, duration: 0 } : timing);
    layerAnimations.set(layer, animation);
    function hideLayer() {
      if (layerAnimations.get(layer) !== animation) return;
      layerAnimations.delete(layer);
      layer.removeAttribute('data-running');
    }
    animation.finished.then(hideLayer, hideLayer);
    return animation;
  }

  function diamond(x, y, radius) {
    return [[x, y - radius], [x + radius, y], [x, y + radius], [x - radius, y]]
      .map(([left, top]) => left + 'px ' + top + 'px');
  }

  function diamondRim(x, y, radius, thickness) {
    const outer = diamond(x, y, radius);
    const inner = diamond(x, y, radius - thickness * Math.SQRT2).reverse();
    return 'polygon(evenodd,' + [...outer, outer[0], inner[0], ...inner.slice(1), inner[0], outer[0]].join(',') + ')';
  }

  function showFrontier() {
    const sigil = document.querySelector('.brand-sigil').getBoundingClientRect();
    const viewport = sceneBounds;
    const x = (sigil.width ? sigil.left + sigil.width / 2 : innerWidth / 2) - viewport.left;
    const y = (sigil.height ? sigil.top + sigil.height / 2 : 0) - viewport.top;
    const cover = viewport.width + viewport.height + Math.abs(x) + Math.abs(y);
    if (reducedMotion.matches) return;
    const initialScale = 14 / cover;
    frontier.style.clipPath = "polygon(" + diamond(x, y, cover).join(",") + ")";
    frontier.style.transformOrigin = x + "px " + y + "px";
    rim.style.clipPath = diamondRim(x, y, cover, 2.5);
    sceneAnimations.push(animateLayer(frontier, [
      { transform: "scale(" + initialScale + ")", opacity: .72 },
      { transform: "scale(1)", opacity: 0 }
    ], { duration: 220, easing: ease }));
  }

  function openingCaption() {
    // The live #opening-title stays visually hidden. Resolve its visible card label.
    return document.querySelector('#opening-list > li[data-offset="0"] a > span:last-child');
  }

  function enter(view, transition) {
    sceneAnimations.forEach((animation) => animation.cancel());
    sceneAnimations = [];
    captionAnimation?.cancel();
    const screen = screens.find((item) => item.dataset.screen === view);
    if (!screen) return;
    ticks.forEach((tick, index) => tick.toggleAttribute('data-active', screens[index] === screen));
    syncSuspension();
    if (document.hidden) return;

    const heading = screen.querySelector('h1');
    const quote = screen.querySelector('#hero-quote');
    const lead = screen.querySelector('.profile-lead:not([hidden]), #intro-copy > p, #world-copy > p, #people-intro > p, #opening-copy');
    for (const node of [heading, quote, lead]) {
      if (node?.getClientRects().length) sceneAnimations.push(resolve(node));
    }
    const caption = view === 'openings' ? openingCaption() : null;
    if (caption) captionAnimation = resolve(caption);
    if (heading) {
      const rect = heading.getBoundingClientRect();
      const bounds = sceneBounds;
      slit.style.setProperty('--slit-top', (rect.top - bounds.top) + 'px');
      slit.style.setProperty('--slit-left', (rect.left - bounds.left) + 'px');
      slit.style.setProperty('--slit-distance', Math.min(rect.width, bounds.width) + 'px');
      sceneAnimations.push(animateLayer(slit, [
        { opacity: 0, transform: 'translateX(0)' },
        { opacity: .85, offset: .24 },
        { opacity: 0, transform: 'translateX(var(--slit-distance))' }
      ], { duration: 180, easing: ease }));
    }
    sweepPlate(screen.querySelector('.intro-plate, #world-term-frame:not([hidden]), #person-portrait-button:not([hidden]), #opening-list > li[data-offset="0"] .opening-plate'));
    if (transition) showFrontier();
  }

  const sprite = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(32, 32)
    : Object.assign(document.createElement('canvas'), { width: 32, height: 32 });
  const palette = getComputedStyle(root);
  const accent = palette.getPropertyValue('--accent').trim();
  const ink = palette.getPropertyValue('--ink').trim();
  const spriteContext = sprite.getContext('2d');
  if (spriteContext) {
    const glow = spriteContext.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, ink);
    glow.addColorStop(.22, 'rgba(176, 182, 247, .65)');
    glow.addColorStop(1, 'rgba(176, 182, 247, 0)');
    spriteContext.fillStyle = glow;
    spriteContext.fillRect(0, 0, 32, 32);

  }

  function paintDot(x, y, size, alpha) {
    context.globalAlpha = alpha;
    context.drawImage(sprite, x - size / 2, y - size / 2, size, size);
  }

  function suspendCanvas() {
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    burst = null;
    context?.clearRect(0, 0, canvas.width, canvas.height);
    canvas.hidden = true;
  }

  function queueBurst() {
    if (!burst || !context || document.hidden || !menu.hidden) {
      suspendCanvas();
      return;
    }
    if (frameRequest) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.ceil(innerWidth * dpr);
    canvas.height = Math.ceil(innerHeight * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvas.hidden = false;
    frameRequest = requestAnimationFrame(paintCanvas);
  }

  function paintCanvas(now) {
    frameRequest = 0;
    if (!burst || document.hidden || !menu.hidden) return suspendCanvas();
    const progress = (now - burst.start) / burst.duration;
    if (progress >= 1) return suspendCanvas();
    context.clearRect(0, 0, innerWidth, innerHeight);

    const step = Math.min((now - burst.last) / 16.67, 2);
    burst.last = now;
    const { x, y, particles, seal, radius } = burst;
    if (seal) {
      const expansion = radius * (.16 + .96 * Math.sin(progress * Math.PI * .75));
      context.globalAlpha = .78 * (1 - progress);
      for (const [extent, color, width] of [[expansion, accent, 1.5], [expansion * .81, ink, .8]]) {
        context.strokeStyle = color;
        context.lineWidth = width;
        context.beginPath();
        context.moveTo(x, y - extent);
        context.lineTo(x + extent, y);
        context.lineTo(x, y + extent);
        context.lineTo(x - extent, y);
        context.closePath();
        context.stroke();
      }
    }

    for (const particle of particles) {
      const curl = Math.sin(progress * 5 + particle.phase) * .16;
      const drag = Math.pow(.974, step);
      particle.vx = (particle.vx + (particle.ax - particle.vy * curl) * step) * drag;
      particle.vy = (particle.vy + (particle.ay + particle.vx * curl) * step) * drag;
      particle.x += particle.vx * step;
      particle.y += particle.vy * step;
      context.globalAlpha = particle.alpha * (1 - progress) ** 1.6;
      context.fillStyle = particle.glyph ? ink : accent;
      if (particle.glyph) {
        context.font = particle.size + 'px serif';
        context.fillText(particle.glyph, particle.x, particle.y);
      } else {
        paintDot(particle.x, particle.y, particle.size * 4, context.globalAlpha);
      }
    }
    context.globalAlpha = 1;
    frameRequest = requestAnimationFrame(paintCanvas);
  }

  function startBurst(rect, seal) {
    if (reducedMotion.matches) return;
    if (!context || !rect?.width || !rect.height || document.hidden || !menu.hidden) return;
    if (!seal && burst?.seal) return;
    const x = seal ? rect.left + rect.width / 2 : rect.right - 10;
    const y = seal ? rect.top + rect.height / 2 : rect.top + 10;
    const glyphs = ['✦', '◇', 'I', 'V', 'X'];
    const particles = Array.from({ length: seal ? 56 : 9 }, (_, index) => {
      const angle = Math.random() * Math.PI * 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const edge = Math.min(rect.width / (2 * Math.abs(dx)), rect.height / (2 * Math.abs(dy)));
      const distance = seal && index % 4 ? edge * (.94 + Math.random() * .06) : Math.random() * (seal ? edge * .18 : 7);
      const speed = (seal ? 1.7 : .75) + Math.random() * (seal ? 5 : 2);
      const glyph = index % 3 === 0 ? glyphs[index % glyphs.length] : '';
      return {
        x: x + dx * distance, y: y + dy * distance,
        vx: dx * speed, vy: dy * speed, ax: dx * .09, ay: dy * .09,
        phase: angle, alpha: .42 + Math.random() * .46, glyph,
        size: glyph ? 9 + Math.random() * 6 : 1 + Math.random() * 2
      };
    });
    const now = performance.now();
    burst = {
      start: now, last: now, duration: seal ? 680 : 260, seal, x, y, particles,
      radius: Math.hypot(rect.width, rect.height) * .57
    };
    queueBurst();
  }

  // opening-reader.js is deferred ahead of this script and appends its dialog synchronously.
  const reader = document.querySelector('#opening-reader');
  if (reader) {
    let lastRect;
    function cacheReaderRect() {
      if (!reader.open) return;
      const rect = reader.getBoundingClientRect();
      if (rect.width && rect.height) lastRect = rect;
    }

    new ResizeObserver(cacheReaderRect).observe(reader);
    new MutationObserver(cacheReaderRect).observe(reader, { attributes: true, attributeFilter: ['open'] });
    reader.addEventListener('click', cacheReaderRect, true);
    reader.addEventListener('cancel', cacheReaderRect);
    reader.addEventListener('close', () => {
      startBurst(lastRect, true);
      lastRect = null;
    });
  }

  const opening = document.querySelector('#opening-entry');
  let openingIndex = opening.dataset.index;
  new MutationObserver(() => {
    const index = opening.dataset.index;
    const previous = openingIndex;
    openingIndex = index;
    if (previous === undefined || index === previous || body.dataset.view !== 'openings' || document.hidden) return;
    const caption = openingCaption();
    captionAnimation?.cancel();
    if (caption) captionAnimation = resolve(caption);
    const plate = document.querySelector('#opening-list > li[data-offset="0"] .opening-plate');
    sweepPlate(plate);
    startBurst(plate?.getBoundingClientRect(), true);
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
    if (burst && !burst.seal) suspendCanvas();
    enter(event.detail.view, event.detail.transition);
  });
  window.addEventListener('resize', () => {
    if (burst) suspendCanvas();
  }, { passive: true });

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
  enter(body.dataset.view, false);
  root.setAttribute('data-optical-ready', '');
  canvas.hidden = true;
})();
