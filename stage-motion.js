/* One conductor for the first entrance, record changes, scrolling and the pointer. stage-carry.js turns the pages.
   Every entrance states only where a piece starts. With no script everything already rests in place. The motion always runs: the system animation setting is not read. */
(() => {
  'use strict';

  const main = document.getElementById('site-content');
  const menu = document.getElementById('site-menu');
  const scene = document.querySelector('.scene');
  const body = document.body;
  const settle = 'cubic-bezier(.164,1,.302,1)';
  const views = [...menu.querySelectorAll('.atlas-rail a')].map(link => link.hash.slice(1));
  const still = () => document.hidden;

  // A turning leaf arrives whole, so its pieces make no entrance of their own. Only its picture lies a little deeper.
  const turning = () => 'turn' in document.documentElement.dataset;
  function play(node, from, { duration = 200, delay = 0, easing = settle, within = false } = {}) {
    if (still() || !node || turning() && !within) return;
    for (const animation of node.getAnimations()) if (animation.id === 'stage') animation.cancel();
    // The piece can be read almost at once; only its way to its place takes the full time.
    const { opacity, ...way } = from;
    if (opacity !== undefined) node.animate([{ opacity, offset: 0 }], { id: 'stage', duration: duration * .25, delay, easing: 'ease-out', fill: 'backwards' });
    node.animate([{ ...way, offset: 0 }], { id: 'stage', duration, delay, easing, fill: 'backwards' });
  }

  const starts = {
    rise: () => ({ opacity: 0, translate: '0 44px' }),
    side: direction => ({ opacity: 0, translate: 64 * direction + 'px 0' }),
    tab: () => ({ opacity: 0, translate: '-56px 0' }),
    title: direction => ({ opacity: 0, translate: 96 * direction + 'px 0' }),
    plate: direction => ({ opacity: 0, translate: 90 * direction + 'px 0', scale: 1.14 }),
    lift: () => ({ opacity: 0, translate: '0 96px', scale: .86 }),
    disc: () => ({ opacity: 0, scale: .55, rotate: '-150deg' })
  };

  /* The softened copy sits beside its picture with the same box and crop. */
  const narrow = matchMedia('(max-width: 48rem)');
  function keepSoft(image, className) {
    const state = { view: image, refresh() {} };
    let run = 0;
    let copy = null;
    state.refresh = () => {
      const turn = ++run;
      if (copy) copy.style.visibility = 'hidden';
      delete image.dataset.softened;
      if (!image.getAttribute('src')) return;
      // On a narrow screen the page crop is smaller than the menu crop, so it needs its own, stronger blur.
      const source = narrow.matches ? Promise.resolve(null) : window.softMenuArt(image.getAttribute('src'));
      Promise.all([source, source.then(ready => ready || image.decode())]).then(([ready]) => {
        const box = image.getBoundingClientRect();
        if (turn !== run || !box.width) return;
        let next = copy ?? document.createElement('canvas');
        if (ready) {
          next.width = ready.width;
          next.height = ready.height;
          next.getContext('2d').drawImage(ready, 0, 0);
          next.style.filter = 'none';
          next.setAttribute('aria-hidden', 'true');
        } else next = window.softenImage(image, box.width, box.height, next);
        if (!next) return;
        if (!copy) {
          copy = next;
          copy.className = className;
          copy.style.translate = image.style.translate;
          image.after(copy);
          state.view = copy;
        }
        copy.style.visibility = '';
        image.dataset.softened = '';
        // The backdrop is ready a moment after its page, so it comes up out of the dark.
        copy.animate([{ opacity: 0 }, {}], { duration: 160, easing: 'ease-out' });
      }, () => {});
    };
    new MutationObserver(state.refresh).observe(image, { attributes: true, attributeFilter: ['src'] });
    narrow.addEventListener('change', state.refresh);
    state.refresh();
    return state;
  }
  const homeImage = document.getElementById('home-background');
  const homeSoft = keepSoft(homeImage, 'home-background-soft');
  const artSoft = keepSoft(document.getElementById('character-art'), 'character-art-soft');

  // Pieces below the fold wait for the reader to scroll to them.
  let waiting = new Map();
  const arrivals = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const kind = waiting.get(entry.target);
      arrivals.unobserve(entry.target);
      waiting.delete(entry.target);
      if (kind) play(entry.target, starts[kind](1), { delay: 8 * Math.min(order++, 4) });
    }
  });

  function clearWaiting(scope) {
    for (const node of waiting.keys()) {
      if (scope && !scope.contains(node)) continue;
      arrivals.unobserve(node);
      waiting.delete(node);
    }
  }

  function inSight(node) {
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    let bottom = innerHeight;
    for (const port of [main, node.closest('#guide-body, .profile-record')]) {
      if (port && port !== node) bottom = Math.min(bottom, port.getBoundingClientRect().bottom);
    }
    return rect.top < bottom && rect.bottom > 0;
  }

  function cascade(nodes, kind, { direction = 1, delay = 0, step = 5 } = {}) {
    if (still()) return;
    let order = 0;
    for (const node of nodes) {
      const seen = inSight(node);
      if (seen === null) continue;
      if (seen) {
        play(node, starts[kind](direction), { delay: delay + step * Math.min(order++, 6) });
      } else {
        waiting.set(node, kind);
        arrivals.observe(node);
      }
    }
  }

  /* The frame and the type already hold the sharpness, so this ink stays a faint breath behind them.
     It is drawn into the pressed point and settles as the verdict mark.
     On the home scene the same ink runs to the rose window and turns it. */
  function drawing(name, viewBox) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', name);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    if (viewBox) svg.setAttribute('viewBox', viewBox);
    svg.style.display = 'none';
    body.append(svg);
    return svg;
  }
  function stroke(svg, name, d) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', name);
    path.setAttribute('pathLength', '1');
    if (d) path.setAttribute('d', d);
    svg.append(path);
    return path;
  }
  const mark = drawing('ink-mark', '-60 -60 120 120');
  const strands = [0, 67, 139, 205, 288].map((turn, index) => {
    const strand = stroke(mark, 'ink-strand', index % 2 ? 'M54 -8C40 -34 6 -30 0 0' : 'M46 22C46 -14 20 -26 0 0');
    strand.setAttribute('transform', 'rotate(' + turn + ')');
    return strand;
  });
  const scar = stroke(mark, 'ink-scar', 'M0 -13 5 0 0 13 -5 0ZM0 -7V7');
  const trail = drawing('ink-trail');
  const lines = [stroke(trail, 'ink-line'), stroke(trail, 'ink-line ink-line-soft')];
  const quiet = svg => { for (const node of svg.children) for (const animation of node.getAnimations()) animation.cancel(); };

  function gatherInk(x, y) {
    quiet(mark);
    mark.style.display = '';
    mark.style.left = x + 'px';
    mark.style.top = y + 'px';
    for (const [index, strand] of strands.entries()) {
      strand.animate([{ strokeDashoffset: .75 }, { strokeDashoffset: -1.05 }], { duration: 220, delay: 8 * index, easing: 'cubic-bezier(.451,0,.752,.601)', fill: 'both' });
    }
    scar.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .4 }, { opacity: 0, transform: 'scale(1.25)' }],
      { duration: 240, delay: 0, easing: 'ease-out', fill: 'both' }).onfinish = () => { mark.style.display = 'none'; };
  }

  function runInk(from, to, length, duration = 560) {
    if (still()) return;
    quiet(trail);
    trail.style.display = '';
    let last;
    for (const [index, line] of lines.entries()) {
      // The wide stroke is the wet edge of the same line.
      line.setAttribute('d', 'M' + from.x + ' ' + from.y
        + 'C' + from.x + ' ' + (from.y + (to.y - from.y) * .6) + ' ' + (to.x - 96) + ' ' + (to.y + 64) + ' ' + to.x + ' ' + to.y
        + (length ? 'C' + (to.x + 42) + ' ' + (to.y - 28) + ' ' + (to.x + length * .5) + ' ' + (to.y + 7) + ' ' + (to.x + length) + ' ' + to.y : ''));
      last = line.animate([{ strokeDashoffset: .55 }, { strokeDashoffset: -1.05 }], { duration, delay: 30 * index, easing: 'cubic-bezier(.354,.102,.303,1)', fill: 'both' });
    }
    last.onfinish = () => { trail.style.display = 'none'; };
  }
  let press = null;
  document.addEventListener('pointerdown', event => {
    press = { x: event.clientX, y: event.clientY, time: performance.now() };
    if (still() || event.button || !event.target.closest?.('a, button, summary, select') || event.target.closest('.isolde-guide-copy-button')) return;
    gatherInk(press.x, press.y);
  }, { capture: true, passive: true });
  const corner = [...document.querySelectorAll('.frame-corner')];
  const all = (view, selector) => main.querySelectorAll('[data-screen="' + view + '"] ' + selector);
  const guideBlocks = () => {
    const holder = document.getElementById('guide-body');
    const blocks = [...holder.querySelectorAll(
      '.isolde-guide-subtitle, .isolde-guide-part, .isolde-settings-route-title, .play-suggestions > li, dl > div, tr, .isolde-guide-list > li, .isolde-guide-copy, pre, a'
    )].filter(node => !node.closest('.folio-sr') && !node.parentElement.closest('.play-suggestions > li, dl > div, tr, .isolde-guide-copy, pre'));
    const loose = [...holder.querySelectorAll('p')].filter(node => !blocks.some(block => block.contains(node)));
    return [...blocks, ...loose].sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  };

  const scores = {
    intro(direction, delay) {
      cascade(all('intro', '.intro-plate'), 'plate', { direction: -direction, delay });
      cascade(all('intro', ':is(#intro-hook, .is-intro-tabs > button, .is-intro-panel:not([hidden]) > *)'), 'side', { direction, delay: delay + 4 });
    },
    profile(direction, delay) {
      cascade(all('profile', '#profile-tabs button'), 'tab', { delay });
      cascade(all('profile', '.profile-portrait > img'), 'lift', { delay: delay + 2 });
      cascade(all('profile', ':is(#profile-title, #profile-body > *)'), 'side', { direction, delay: delay + 6 });
    },
    world(direction, delay) {
      cascade(all('world', '.world-plate'), 'plate', { direction: -direction, delay });
      cascade(all('world', '#world-copy > *'), 'side', { direction, delay: delay + 4 });
      cascade(all('world', '#world-terms-list button'), 'tab', { delay: delay + 6 });
      cascade(all('world', ':is(#world-terms-heading, #world-term-title, #world-term-copy > *, #world-story-topics-heading, .world-story-topic-card)'), 'rise', { delay: delay + 8 });
    },
    openings(direction, delay) {
      for (const link of all('openings', '#opening-list > li:not([inert]) > a')) {
        const offset = Number(link.parentElement.dataset.offset);
        play(link, offset ? { opacity: 0, translate: offset * 180 + 'px 0' } : { opacity: 0, scale: 1.16 }, { duration: 300, delay });
      }
      cascade(all('openings', ':is(.folio-controls, #opening-extra-title, #opening-copy, #opening-dialogue, #opening-notes > div)'), 'rise', { delay: delay + 8 });
    },
    people(direction, delay) {
      cascade(all('people', '#people-list button'), 'tab', { delay });
      flipCard(direction, delay);
      cascade(all('people', ':is(#person-role, #person-title, #person-copy > *)'), 'side', { direction, delay: delay + 8 });
    },
    guide(direction, delay) {
      cascade(all('guide', '#guide-tabs button'), 'tab', { delay, step: 4 });
      cascade(all('guide', ':is(#guide-title, #guide-platform-tabs > button)'), 'side', { direction, delay: delay + 4 });
      cascade(guideBlocks(), 'rise', { delay: delay + 6 });
    },
    music(direction, delay) {
      cascade(all('music', '.optical-music-disc'), 'disc', { delay });
      cascade(all('music', '#track-list > li'), 'side', { direction, delay: delay + 4, step: 4 });
    },
    home(direction, delay, first) {
      const duration = first ? 640 : 320;
      play(document.getElementById('home-portrait'), { opacity: 0, transform: 'translate(' + -110 * direction + 'px, 36px) scale(1.14)' }, { duration });
      play(homeSoft.view, { transform: 'scale(1.16)' }, { duration });
      spin += first ? 220 : 130;
      wake();
      for (const [index, node] of ['.hero-epithet', '.hero-latin', '.hero-name', '#hero-quote'].entries()) {
        play(main.querySelector(node), starts.title(1), { duration: first ? 460 : 260, delay: delay + (first ? 40 : 4) * index });
      }
      cascade(all('home', ':is(#work-tags > li, .tw-trigger, .hero-actions > *)'), 'rise', { delay: delay + (first ? 120 : 6) });
    }
  };

  let lastView = body.dataset.view;
  let enteredAt = 0;
  function enter(view, { transition = false, first = false } = {}) {
    clearWaiting();
    enteredAt = performance.now();
    const direction = views.indexOf(view) < views.indexOf(lastView) ? -1 : 1;
    lastView = view;
    if (view === 'home' && !('softened' in homeImage.dataset)) homeSoft.refresh();
    if (view !== 'home') play(main.querySelector('[data-screen="' + view + '"] h1'), starts.title(direction));
    corner.forEach((node, index) => play(node, { scale: .1, rotate: '90deg', opacity: 0 }, { duration: 300, delay: 10 * index }));
    scores[view]?.(direction, 0, first);
    const piece = turning() && [...main.querySelectorAll('[data-screen="' + view + '"] :is(.intro-plate, .world-plate, .profile-portrait, li[data-offset="0"] .opening-plate, #person-portrait-button, .optical-music-disc)')][0];
    if (piece) play(piece, piece.matches('.optical-music-disc') ? { rotate: -70 * direction + 'deg' } : { translate: 48 * direction + 'px 0' }, { duration: 280, easing: 'cubic-bezier(.2,.55,.4,1)', within: true });
    readScroll();
  }

  /* A newly chosen record comes in from the side it was chosen on. */
  function flipCard(direction, delay = 0) {
    play(document.getElementById('person-portrait-button'), {
      opacity: .2, transform: 'perspective(900px) rotateY(' + 105 * direction + 'deg) scale(.88)'
    }, { duration: 240, delay, within: turning() && performance.now() - enteredAt > 60 });
  }

  function watchRecord(id, choices, change) {
    const holder = document.getElementById(id);
    if (!holder) return;
    const chosen = () => [...document.querySelectorAll(choices)].findIndex(node => node.matches('[aria-selected="true"], [aria-pressed="true"]'));
    let index = chosen();
    let turn = 1;
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      // site.js marks the chosen tab after it writes the record.
      queueMicrotask(() => {
        queued = false;
        const next = chosen();
        if (next !== index) turn = next > index ? 1 : -1;
        index = next;
        if (performance.now() - enteredAt < 60 || !holder.getClientRects().length) return;
        clearWaiting(holder);
        change(turn);
      });
    }).observe(holder, { childList: true });
  }

  watchRecord('profile-body', '#profile-tabs button', direction => {
    play(document.getElementById('profile-title'), starts.title(direction));
    cascade(document.getElementById('profile-body').children, 'side', { direction, delay: 3 });
    play(document.querySelector('.profile-portrait > img'), { translate: 38 * direction + 'px 0', scale: 1.07 }, { duration: 260, within: true });
  });
  watchRecord('guide-body', '#guide-tabs button', direction => {
    play(document.getElementById('guide-title'), starts.title(direction));
    cascade(guideBlocks(), 'side', { direction, delay: 3 });
  });
  watchRecord('world-term-copy', '#world-terms-list button', direction => {
    play(document.getElementById('world-term-title'), starts.title(direction));
    cascade(document.getElementById('world-term-copy').children, 'side', { direction, delay: 3 });
    for (const art of document.querySelectorAll('#world-term .is-stage-term-motif, #world-term-frame')) {
      play(art, { opacity: 0, scale: .6, rotate: 24 * direction + 'deg' }, { duration: 260, within: true });
    }
  });
  watchRecord('person-copy', '#people-list button', direction => {
    flipCard(direction);
    cascade([document.getElementById('person-role'), document.getElementById('person-title'), ...document.getElementById('person-copy').children], 'side', { direction, delay: 6 });
  });

  const introPanels = [...document.querySelectorAll('.is-intro-panel')];
  for (const [index, panel] of introPanels.entries()) {
    new MutationObserver(() => {
      if (!panel.hidden) cascade(panel.children, 'side', { direction: index ? 1 : -1 });
    }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  }

  const opening = document.getElementById('opening-entry');
  let openingIndex = Number(opening.dataset.index ?? 0);
  new MutationObserver(() => {
    const index = Number(opening.dataset.index);
    if (index === openingIndex) return;
    const count = document.querySelectorAll('#opening-list > li').length;
    const direction = (index - openingIndex + count) % count <= count / 2 ? 1 : -1;
    openingIndex = index;
    if (body.dataset.view !== 'openings' || performance.now() - enteredAt < 60) return;
    const link = document.querySelector('#opening-list > li[data-offset="0"] > a');
    play(link.querySelector('.opening-plate'), { transform: 'perspective(1100px) rotateY(' + -48 * direction + 'deg) scale(.9)' }, { duration: 240 });
    play(link.querySelector('.opening-plate img'), { scale: 1.22 }, { duration: 260 });
    play(link.lastElementChild, starts.title(direction), { delay: 8 });
    cascade(all('openings', ':is(#opening-extra-title, #opening-copy, #opening-dialogue, #opening-notes > div)'), 'side', { direction, delay: 6 });
  }).observe(opening, { attributes: true, attributeFilter: ['data-index'] });

  menu.addEventListener('menuvisibility', event => {
    if (!event.detail) return;
    for (const [index, link] of menu.querySelectorAll('.atlas-rail a').entries()) {
      play(link, { opacity: 0, translate: '-40px 0' }, { duration: 140, delay: 2 * index });
    }
  });

  /* Depth: the scene leans with the pointer and drifts with the page. */
  const halo = scene.querySelector('.optical-rose-halo');
  // The rose window comes apart into its rim and its heart, which turn against each other.
  const heart = halo?.cloneNode(true);
  if (heart) {
    halo.querySelector('.optical-rose-inner').remove();
    heart.querySelector('.optical-rose-outer').remove();
    halo.after(heart);
  }
  const depths = [
    [homeSoft, 20, 12],
    [document.getElementById('home-portrait'), -26, -9],
    [document.getElementById('home-stars'), -44, -26],
    [document.getElementById('home-stars-floor'), -84, -48],
    [halo, 46, 28],
    [heart, 46, 28]
  ].filter(([node]) => node).map(([node, x, y]) => [node.view ? node : { view: node }, x, y]);
  const goal = { x: 0, y: 0, scroll: 0 };
  const now = { x: 0, y: 0, scroll: 0 };
  let spin = 0;
  let angle = 0;
  let frame = 0;
  let clock = 0;
  let tilt = null;
  const tilting = new Map();

  function wake() {
    if (!frame && !still()) { clock = performance.now(); frame = requestAnimationFrame(step); }
  }
  function step(time) {
    frame = 0;
    const pace = 1 - Math.exp(-Math.max(1, time - clock) / 130);
    clock = time;
    let moving = false;
    for (const key of ['x', 'y', 'scroll']) {
      now[key] += (goal[key] - now[key]) * pace;
      if (Math.abs(goal[key] - now[key]) > (key === 'scroll' ? .3 : .002)) moving = true;
      else now[key] = goal[key];
    }
    if (body.dataset.view === 'home') {
      for (const [layer, x, y] of depths) layer.view.style.translate = (now.x * x).toFixed(2) + 'px ' + (now.y * y).toFixed(2) + 'px';
      angle += spin * pace * .5;
      if (halo) halo.style.rotate = angle.toFixed(2) + 'deg';
      if (heart) heart.style.rotate = (angle * -1.5).toFixed(2) + 'deg';
    } else {
      artSoft.view.style.translate = (now.x * -34).toFixed(2) + 'px ' + (now.y * -18 - now.scroll).toFixed(2) + 'px';
    }
    spin *= 1 - pace * .5;
    if (Math.abs(spin) > .4) moving = true;
    for (const [node, state] of tilting) {
      const target = tilt?.node === node ? tilt : { x: 0, y: 0 };
      state.x += (target.x - state.x) * pace;
      state.y += (target.y - state.y) * pace;
      if (Math.abs(target.x - state.x) + Math.abs(target.y - state.y) > .004) moving = true;
      else if (tilt?.node !== node) { node.style.removeProperty('transform'); tilting.delete(node); continue; }
      node.style.transform = 'perspective(1000px) rotateX(' + (state.y * -11).toFixed(2) + 'deg) rotateY(' + (state.x * 13).toFixed(2) + 'deg) scale(1.02)';
    }
    if (moving) frame = requestAnimationFrame(step);
  }

  function readScroll() {
    const view = body.dataset.view;
    const inner = view === 'guide' ? document.getElementById('guide-body') : null;
    goal.scroll = Math.min(90, (main.scrollTop + (inner?.scrollTop ?? 0)) * .12);
    wake();
  }
  main.addEventListener('scroll', readScroll, { passive: true, capture: true });

  // A press on the open part of the home scene turns the rose.
  main.addEventListener('pointerup', event => {
    if (body.dataset.view !== 'home' || still() || event.button || !menu.hidden || !halo || event.target.closest('a, button, summary, select, details')) return;
    if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10 || getSelection().toString()) return;
    const box = halo.getBoundingClientRect();
    gatherInk(press.x, press.y);
    runInk(press, { x: box.left + box.width / 2, y: box.top + box.height / 2 }, 0, 520);
    spin += press.x < box.left + box.width / 2 ? 150 : -150;
    wake();
  }, { passive: true });

  const plates = '.intro-plate, .world-plate, .profile-portrait, #opening-list > li[data-offset="0"] .opening-plate';
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || still() || !menu.hidden) return;
    const x = event.clientX / innerWidth * 2 - 1;
    const y = event.clientY / innerHeight * 2 - 1;
    if (body.dataset.view === 'home') spin = Math.max(-90, Math.min(90, spin + (x - goal.x) * 40));
    goal.x = x;
    goal.y = y;
    const node = event.target.closest?.(plates);
    if (node) {
      // The untilted slot gives a steady reading while the plate itself leans.
      const rect = node.parentElement.getBoundingClientRect();
      const own = node.getBoundingClientRect();
      const clamp = value => Math.max(-1, Math.min(1, value));
      tilt = {
        node,
        x: clamp((event.clientX - (own.left + own.width / 2)) / (Math.min(own.width, rect.width) / 2)),
        y: clamp((event.clientY - (own.top + own.height / 2)) / (own.height / 2))
      };
      if (!tilting.has(node)) tilting.set(node, { x: 0, y: 0 });
    } else tilt = null;
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { goal.x = goal.y = 0; tilt = null; wake(); });

  main.addEventListener('scenechange', event => enter(event.detail.view, { transition: event.detail.transition }));
  enter(body.dataset.view, { first: true });
})();
