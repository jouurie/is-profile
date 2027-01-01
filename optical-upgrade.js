/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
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

  /* The witch's halo behind the home portrait: a crown of blades, a band of runes and a rose window.
     Every motif is drawn as its right half and mirrored, then repeated around the circle. Only the runes and the three wanderers are uneven. */
  const RUNES = ['M-6 18V-18M-6-4 8-15M-6 6 8-5', 'M-7 18V-18L7-6V18', 'M-5 18V-18M-5-9 7 0-5 9', 'M-6 18V-18L7-8M-6-6 7 4', 'M-6 18V-18L6-9-6 0 7 18', 'M5-14-6 0 5 14',
    'M-8-16 8 16M8-16-8 16', 'M-5 18V-18L7-10-5-2', 'M-7 18V-18M7 18V-18M-7-6 7 6', 'M0 18V-18M-7-6 7 6', 'M0 18V-18', 'M-1-14-8-5-1 4M1-4 8 5 1 14',
    'M7-9 0-18V18L-7 9', 'M7-16 2-10-6-18V18L2 10 7 16', 'M0 18V-18M-8-18 0-6 8-18', 'M6-18-6-6 6 6-6 18', 'M0 18V-18M-8-8 0-18 8-8', 'M-6 18V-18L6-9-6 0 6 9Z',
    'M-8 18V-18L0-8 8-18V18', 'M-8 18V-18L8-2M8 18V-18L-8-2', 'M-4 18V-18L7-8', 'M0-13 10 0 0 13-10 0Z', 'M-8 18V-18L8 18V-18Z', 'M-8 18 7-4 0-16-7-4 8 18'];
  function witchHalo(parent) {
    const layer = name => svgNode('svg', { class: 'optical-rose-halo optical-halo-' + name, viewBox: '-500 -500 1000 1000', 'aria-hidden': 'true', focusable: 'false' }, parent);
    const circle = (target, r, name = '') => svgNode('circle', { r, class: name }, target);
    // A string of beads. Their number is a multiple of four, so the string mirrors on both axes.
    const beads = (target, r, count) => svgNode('circle', { r, pathLength: count, class: 'halo-beads' }, target);
    const around = (target, count, halves, start = 0) => {
      for (let index = 0; index < count; index++) {
        const motif = svgNode('g', { transform: 'rotate(' + (start + index * 360 / count) + ')' }, target);
        for (const [d, name = '', count = 1] of halves) for (const side of [1, -1]) svgNode('path', { d, class: name, pathLength: count, transform: 'scale(' + side + ' 1)' }, motif);
      }
    };

    const rose = layer('rose');
    circle(rose, 338); circle(rose, 330, 'halo-fine');
    around(rose, 12, [
      // Two lancets under one pointed arch, with a pierced eye above them.
      ['M46-209 62-282C62-306 28-320 0-330'],
      ['M5-206V-262C6-275 17-285 29-291C43-285 53-276 52-263L40-210', 'halo-fine'],
      ['M25-222C33-238 36-252 29-277C20-260 18-242 25-222Z', 'halo-solid'],
      ['M0-316A12 12 0 0 1 0-292', ''],
      ['M0-310C2-306 3-305 6-304C3-303 2-302 0-298Z', 'halo-solid']
    ]);
    around(rose, 12, [
      ['M0-326A9 9 0 0 1 0-308M0-302A6 6 0 0 1 0-290'],
      ['M0-321C1-318 2-317 4-317C2-317 1-316 0-313ZM0-284C3-268 3-250 0-216Z', 'halo-solid']
    ], 15);
    circle(rose, 204); circle(rose, 188, 'halo-fine'); beads(rose, 196, 72);
    around(rose, 12, [['M0-186 26-97'], ['M0-186V-98', 'halo-fine'], ['M181-47H76', 'halo-fine']]);
    around(rose, 12, [['M0-150C5-128 12-120 0-100', 'halo-fine']], 15);
    circle(rose, 92); circle(rose, 84, 'halo-fine');
    around(rose, 12, [['M0-80C4-60 9-52 0-34Z', 'halo-solid']]);
    around(rose, 12, [['M0-74V-48', 'halo-fine']], 15);
    circle(rose, 26); circle(rose, 12, 'halo-solid');

    const runes = layer('runes');
    circle(runes, 412); circle(runes, 350);
    RUNES.forEach((d, index) => svgNode('path', { d, class: 'halo-rune', transform: 'rotate(' + index * 15 + ') translate(0 -381) scale(.98)' }, runes));
    around(runes, 24, [['M0-390 4-381 0-372Z', 'halo-solid']], 7.5);
    for (const [angle, r] of [[38, 7], [171, 4.5], [262, 5.5]]) svgNode('circle', { r, cy: -350, class: 'halo-wanderer', transform: 'rotate(' + angle + ')' }, runes);

    const crown = layer('crown');
    circle(crown, 422, 'halo-fine'); beads(crown, 430, 120); circle(crown, 438);
    const rays = Array.from({ length: 144 }, (_, index) => index % 12 ? [index, index % 6 ? index % 3 ? 449 : 460 : 474] : null).filter(Boolean);
    svgNode('path', { class: 'halo-fine', d: rays.map(([index, r]) => {
      const x = Math.sin(index * Math.PI / 72), y = -Math.cos(index * Math.PI / 72);
      return 'M' + (x * 441).toFixed(1) + ' ' + (y * 441).toFixed(1) + 'L' + (x * r).toFixed(1) + ' ' + (y * r).toFixed(1);
    }).join('') }, crown);
    around(crown, 6, [
      ['M0-498C3-480 12-472 12-462C12-454 5-448 0-438'],
      ['M0-482C2-472 7-468 7-462C7-456 3-453 0-446Z', 'halo-solid'],
      ['M0-444C16-444 32-452 30-464C28-473 17-471 18-463C19-458 24-459 24-462', '']
    ]);
    around(crown, 6, [
      ['M0-448C10-448 17-456 17-466C17-473 14-478 10-482C11-470 7-462 0-462Z', 'halo-solid'],
      ['M0-486C1-480 3-478 6-476C3-474 1-472 0-467Z', 'halo-solid']
    ], 30);

    // Gothic gables strung with beads make the lace outside the crown.
    circle(crown, 508, 'halo-fine');
    around(crown, 24, [
      ['M0-564 67.4-511.6'],
      ['M0-540C9-536 14-526 26-527C36-528 40-518 52-516', 'halo-fine'],
      ['M0-540V-508', 'halo-fine'],
      ['M0-581 69.6-528', 'halo-beads', 7]
    ]);
    around(crown, 12, [['M0-606C1.5-598 4-596 9-594C4-592 1.5-590 0-582Z', 'halo-solid']]);

    // The halo sits behind her head, wherever the portrait's own box puts it.
    const portrait = document.getElementById('home-portrait');
    const seat = () => {
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = portrait;
      if (!width || !height) return;
      // [across, down, size] in the portrait's own pixels. A phone leaves less room on her right.
      const [across, down, size] = innerWidth > 768 ? [640, 500, 890] : [590, 490, 700];
      const scale = Math.min(width / 1024, height / 1536), [shift] = getComputedStyle(portrait).objectPosition.split(' ');
      parent.style.setProperty('--halo-x', (left + (width - 1024 * scale) * parseFloat(shift) / 100 + across * scale).toFixed(1) + 'px');
      parent.style.setProperty('--halo-y', (top + down * scale).toFixed(1) + 'px');
      parent.style.setProperty('--halo-size', (size * scale).toFixed(1) + 'px');
    };
    new ResizeObserver(seat).observe(portrait);
    seat();
  }

  witchHalo(scene);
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
    window.addEventListener('hashchange',schedule);
    schedule();
  }
  attachReadingMotif(document.querySelector('#world-term'), document.querySelector('#world-term-copy'), document.querySelector('#world-term-title'), document.querySelector('#world-term-art'));

  function sweepPlate(plate) {
    if (document.hidden || !menu.hidden) return;
    const band = plate?.querySelector('.optical-sheen-band');
    if (!band?.getClientRects().length) return;
    sheenAnimations.get(band)?.cancel();
    sheenAnimations.set(band, band.animate([
      { transform: 'translateX(-140%) skewX(-22deg)', opacity: 0 },
      { opacity: .9, offset: .42 },
      { transform: 'translateX(180%) skewX(-22deg)', opacity: 0 }
    ], { duration: 190, easing: 'ease-out' }));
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
  }

  main.addEventListener('scenechange', (event) => {
    enter(event.detail.view);
  });
  function startRouteWarmup() {
    const routes = ['home', 'intro', 'profile', 'world', 'openings', 'people', 'guide', 'music'];
    const character = window.characterSite;
    const details = window.characterDetails;
    const full = window.profileText;
    const roster = document.querySelector('[data-screen="people"]');
    const backdropFor = route => character.menuBlurBackgrounds?.[route] ?? character.menuBackgrounds[route];
    const menuPaths = new Set(routes.map(backdropFor).filter(Boolean));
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
      home: [character.homeBackgroundBlur ?? character.homeBackground, character.homePortrait],
      intro: [document.querySelector('.intro-plate > img')?.getAttribute('src')],
      profile: [character.profileArt],
      world: [full?.worldArt?.src, ...Object.values(details?.worldIllustrations ?? {}).map(item => item.src)],
      openings: (details?.openingNotes ?? []).map(note => note.art?.src),
      people: [...peopleArt(), ...sigilPaths],
      guide: (full?.guide ?? []).flatMap(topic => (topic.groups ?? [])
        .flatMap(group => (group.cards ?? []).map(card => card.art))),
      music: []
    };
    for (const route of routes) queueImages(route, [backdropFor(route)]);
    for (const route of routes) queueImages(route, [backdropFor(route), ...extras[route]]);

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
    window.firstSceneReady.then(() => {
      started = true;
      pump();
    });
  }

  startRouteWarmup();
  enter(body.dataset.view);
  root.setAttribute('data-optical-ready', '');
})();
