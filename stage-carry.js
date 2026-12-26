/* Pages turn like the leaves of one book: the old leaf and the new one move together, in one stroke.
   A pressed card opens out into its dialog and folds back into the card. */
(() => {
  'use strict';

  const main = document.getElementById('site-content');
  const menu = document.getElementById('site-menu');
  const still = () => document.hidden;
  const time = 240;
  const layer = document.createElement('div');
  layer.className = 'carry-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  // Fast from the first frame, so a press is answered at once.
  const ease = value => 1 - (1 - value) ** 4;
  const mix = (from, to, share) => from + (to - from) * share;
  const steps = Array.from({ length: 21 }, (_, index) => index / 20);
  const path = 'cubic-bezier(.05,.8,.2,1)';
  const seen = box => box && box.width > 8 && box.height > 8 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;

  function clear() {
    layer.replaceChildren();
    for (const animation of document.getAnimations()) if (animation.id === 'carry') animation.cancel();
  }

  /* The real piece waits unseen until its double arrives. */
  function hold(node, share = .8, duration = time) {
    node?.animate([{ opacity: 0 }, { opacity: 0 }], { id: 'carry', duration: duration * share });
  }

  /* --- Pictures --- */
  function picture(image) {
    if (!image?.naturalWidth || !image.complete) return null;
    const look = getComputedStyle(image);
    const box = image.getBoundingClientRect();
    if (look.display === 'none' || look.visibility === 'hidden' || !seen(box)) return null;
    const [x, y] = look.objectPosition.split(' ').map(value => parseFloat(value) / 100);
    return { image, src: image.currentSrc || image.src, width: image.naturalWidth, height: image.naturalHeight, box, x, y, edge: { maskImage: look.maskImage, maskSize: look.maskSize, maskPosition: look.maskPosition, maskRepeat: look.maskRepeat, maskComposite: look.maskComposite, clipPath: look.clipPath }, contain: look.objectFit === 'contain', turned: /^matrix\(-/.test(look.transform) };
  }
  // Where the whole picture lies when a box shows it. Focus overrides the crop: [left, top, width] of the source.
  function placed(view, box, focus) {
    const { width, height } = view;
    if (focus) {
      const scale = box.width / (width * focus[2]);
      return { scale, x: -width * focus[0] * scale, y: -height * focus[1] * scale };
    }
    const scale = view.contain && box === view.box ? Math.min(box.width / width, box.height / height) : Math.max(box.width / width, box.height / height);
    const x = view.turned ? 1 - view.x : view.x;
    return { scale, x: (box.width - width * scale) * x, y: (box.height - height * scale) * view.y };
  }

  /* One frame travels from box to box while the picture inside it changes.
     The frame is stretched by a transform and the picture is counter-stretched, so nothing is laid out again on the way. */
  function frame(from, to, { views, round = [0, 0], duration = time }) {
    const outer = document.createElement('div');
    outer.className = 'carry-frame';
    Object.assign(outer.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px' });
    const timing = { id: 'carry', duration, easing: 'linear', fill: 'both' };
    const sizes = steps.map(share => {
      const at = ease(share);
      return { at, x: mix(from.left - to.left, 0, at), y: mix(from.top - to.top, 0, at), wide: mix(from.width, to.width, at) / to.width, tall: mix(from.height, to.height, at) / to.height };
    });
    for (const { view, start, end, fade } of views) {
      const copy = document.createElement('img');
      copy.src = view.src;
      copy.alt = '';
      copy.decoding = 'sync';
      const { width, height } = view;
      copy.style.width = width * end.scale + 'px';
      copy.style.height = height * end.scale + 'px';
      const flip = view.turned ? ' translateX(' + width * end.scale + 'px) scaleX(-1)' : '';
      // Each picture keeps the edge it has on its own page, so neither end of the way shows a cut.
      const pane = document.createElement('div');
      pane.className = 'carry-pane';
      if (!round[0] && !round[1]) Object.assign(pane.style, view.edge);
      pane.append(copy);
      outer.append(pane);
      copy.animate(sizes.map(({ at, wide, tall }) => {
        const scale = mix(start.scale, end.scale, at) / end.scale;
        return { transform: 'translate(' + mix(start.x, end.x, at) / wide + 'px,' + mix(start.y, end.y, at) / tall + 'px) scale(' + scale / wide + ',' + scale / tall + ')' + flip };
      }), timing);
      pane.animate(fade, timing);
    }
    layer.append(outer);
    outer.animate(sizes.map(({ x, y, wide, tall }) => ({ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + wide + ',' + tall + ')' })), timing);
    if (round[0] !== round[1]) outer.animate([{ borderRadius: round[0] + '%' }, { borderRadius: round[0] + '%', offset: .25 }, { borderRadius: round[1] + '%', offset: .75 }, { borderRadius: round[1] + '%' }], timing);
    outer.animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], timing).onfinish = () => outer.remove();
    return outer;
  }

  /* --- Between pages --- */
  const screen = view => main.querySelector('[data-screen="' + view + '"]');
  const holders = {
    intro: () => screen('intro').querySelector('.intro-plate'),
    profile: () => screen('profile').querySelector('.profile-portrait'),
    world: () => screen('world').querySelector('.world-plate'),
    openings: () => screen('openings').querySelector('li[data-offset="0"] .opening-plate'),
    people: () => document.getElementById('person-portrait-button')
  };
  const shown = holder => {
    const image = [...holder?.querySelectorAll('img') ?? []].find(node => !node.hidden && Number(getComputedStyle(node).opacity) > .5);
    return picture(image);
  };
  /* The first picture of every page is fetched early, so it is there when a frame arrives. */
  setTimeout(() => {
    main.dispatchEvent(new CustomEvent('carryready'));
    for (const holder of Object.values(holders)) for (const image of holder()?.querySelectorAll('img[src]') ?? []) {
      image.loading = 'eager';
      image.decode().catch(() => {});
    }
    setTimeout(warm, 100);
  }, 900);

  /* The graphics card needs a moment for the first drawing of each page. Every page is drawn once beforehand, too faint to be seen,
     so that moment is over before the page is opened. */
  let warming = null;
  const cold = ['world', 'intro', 'profile', 'openings', 'music', 'people', 'guide'];
  function cool() {
    if (!warming) return;
    warming.removeAttribute('style');
    warming.inert = false;
    warming.hidden = warming.dataset.screen !== document.body.dataset.view;
    warming = null;
  }
  function warm() {
    cool();
    if (document.hidden || last) { setTimeout(warm, 400); return; }
    const node = screen(cold.shift());
    if (!node) return;
    if (node.hidden) {
      warming = node;
      node.inert = true;
      node.style.cssText = 'position:fixed;inset:0;opacity:.01;pointer-events:none';
      node.hidden = false;
    }
    setTimeout(warm, 180);
  }

  /* The browser keeps the old leaf as a picture, so nothing vanishes or pops up before the new one is there.
     stage-motion.css holds the stroke itself. */
  const root = document.documentElement;
  const order = [...menu.querySelectorAll('.atlas-rail a')].map(link => link.hash.slice(1));
  let last = null;
  let changing = false;
  // A captured leaf ignores the scrolling box around it, so the part that may show is stated here.
  function reach(node) {
    if (!node) return 'none';
    const box = node.getBoundingClientRect();
    let { top, bottom } = main.getBoundingClientRect();
    for (let port = node.parentElement; port !== main; port = port.parentElement) {
      if (getComputedStyle(port).overflowY === 'visible') continue;
      const own = port.getBoundingClientRect();
      top = Math.max(top, own.top);
      bottom = Math.min(bottom, own.bottom);
    }
    const gutter = node.id === 'guide-panel' ? '0px' : '-4vw';
    return 'inset(' + (top - box.top) + 'px ' + gutter + ' ' + (box.bottom - bottom) + 'px ' + gutter + ')';
  }
  /* The graphics card may freeze for a moment when it first draws a page.
     The stroke waits out the freeze and goes on from where it stopped, instead of jumping to its end. */
  function steady(leaf) {
    let before = performance.now();
    const step = now => {
      if (last !== leaf) return;
      const lost = now - before - 17;
      before = now;
      if (lost > 24) for (const animation of document.getAnimations()) {
        if (animation.playState === 'running' && animation.effect?.getComputedTiming().endTime < 2000) animation.currentTime = Math.max(0, animation.currentTime - lost);
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function stroke(change, kind, back, leaves) {
    // A change inside a running change belongs to the same stroke.
    if (changing || still() || !document.startViewTransition) { change(); return; }
    clear();
    cool();
    for (const node of document.querySelectorAll('.turning-leaf')) node.classList.remove('turning-leaf');
    for (const node of leaves) node.classList.add('turning-leaf');
    root.dataset.turn = back ? 'back' : 'next';
    root.dataset.turnKind = kind;
    const leaf = document.startViewTransition(() => {
      changing = true;
      try { change(); } finally { changing = false; }
      if (kind === 'record') root.style.setProperty('--turn-clip', reach(leaves.find(node => node.getClientRects().length)));
    });
    last = leaf;
    leaf.ready.then(() => steady(leaf)).catch(() => {});
    leaf.finished.catch(() => {}).then(() => {
      if (last !== leaf) return;
      last = null;
      for (const node of leaves) node.classList.remove('turning-leaf');
      delete root.dataset.turn;
      delete root.dataset.turnKind;
      root.style.removeProperty('--turn-clip');
    });
  }
  const turn = (change, from, to) => stroke(change, menu.hidden ? 'page' : 'menu', order.indexOf(to) < order.indexOf(from), [main]);
  // One record inside a page. Only the leaf that carries its words moves.
  const turnRecord = (change, back, ...leaves) => stroke(change, 'record', back, leaves);

  /* --- A pressed card opens out into its dialog and the dialog folds back into the card. --- */
  function unfold(dialog, card, inside) {
    let last = null;
    const remember = () => {
      const view = dialog.open && picture(inside());
      if (view) last = view;
    };
    dialog.addEventListener('click', remember, true);
    dialog.addEventListener('keydown', remember, true);
    dialog.addEventListener('cancel', remember);
    new MutationObserver(() => {
      if (!dialog.open || still()) return;
      const from = shown(card())?.box;
      const image = inside();
      const show = () => {
        const to = image.getBoundingClientRect();
        const whole = dialog.getBoundingClientRect();
        if (!dialog.open || !seen(from) || !to.width) return;
        const scale = Math.max(from.width / to.width, from.height / to.height);
        const x = from.left + from.width / 2 - (whole.left + (to.left + to.width / 2 - whole.left) * scale);
        const y = from.top + from.height / 2 - (whole.top + (to.top + to.height / 2 - whole.top) * scale);
        const crop = [(to.top - whole.top) + Math.max(0, to.height - from.height / scale) / 2, (whole.right - to.right) + Math.max(0, to.width - from.width / scale) / 2, (whole.bottom - to.bottom) + Math.max(0, to.height - from.height / scale) / 2, (to.left - whole.left) + Math.max(0, to.width - from.width / scale) / 2].map(value => Math.max(0, value) + 'px').join(' ');
        dialog.animate([
          { transformOrigin: '0 0', transform: 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')', clipPath: 'inset(' + crop + ')' },
          { transformOrigin: '0 0', transform: 'none', clipPath: 'inset(0px)' }
        ], { id: 'carry', duration: 220, easing: path });
      };
      if (image) show();
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    dialog.addEventListener('close', () => {
      const view = last;
      last = null;
      const home = shown(card());
      if (!view || !home || still()) return;
      frame(view.box, home.box, { duration: 240, views: [
        { view, start: placed(view, view.box), end: placed({ ...view, x: home.x, y: home.y }, home.box), fade: [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .8 }, { opacity: 0 }] },
        { view: home, start: placed(home, view.box), end: placed(home, home.box), fade: [{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1, offset: .7 }, { opacity: 1 }] }
      ] });
      hold(card(), .8, 240);
    });
  }
  /* A story card turns over: its picture is the front, the reading page is the back. */
  function turnOver(dialog, list) {
    let card = null;
    const way = (from, to, share) => {
      const at = ease(share);
      const x = (from.left + from.width / 2 - to.left - to.width / 2) * (1 - at);
      const y = (from.top + from.height / 2 - to.top - to.height / 2) * (1 - at);
      return 'translate(' + x + 'px,' + y + 'px) perspective(1600px) rotateY(' + -180 * (1 - at) + 'deg) scale(' + mix(from.width / to.width, 1, at) + ',' + mix(from.height / to.height, 1, at) + ')';
    };
    const art = image => {
      const face = document.createElement('img');
      face.src = image.currentSrc || image.src;
      face.alt = '';
      face.className = 'carry-face';
      return face;
    };
    let page = null;
    new MutationObserver(() => {
      if (!dialog.open) return;
      page = dialog.getBoundingClientRect();
      card = list.querySelector('[aria-expanded="true"]')?.closest('.world-story-topic-card')?.querySelector('img');
      const from = card?.getBoundingClientRect();
      if (still() || !seen(from)) return;
      const face = art(card);
      dialog.append(face);
      dialog.animate(steps.map(share => ({ transform: way(from, page, share) })), { id: 'carry', duration: 260, easing: 'linear' }).finished.catch(() => {}).then(() => face.remove());
      // The card stands on its edge when 16% of the time has passed.
      face.animate([{ opacity: 1 }, { opacity: 1, offset: .16 }, { opacity: 0, offset: .16 }, { opacity: 0 }], { id: 'carry', duration: 260, easing: 'linear', fill: 'both' });
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    dialog.addEventListener('close', () => {
      const to = card?.getBoundingClientRect();
      if (still() || !page || !seen(to)) return;
      const back = document.createElement('div');
      back.className = 'carry-card';
      Object.assign(back.style, { left: page.left + 'px', top: page.top + 'px', width: page.width + 'px', height: page.height + 'px' });
      const face = art(card);
      face.style.transform = 'rotateY(180deg)';
      back.append(face);
      layer.append(back);
      back.animate(steps.map(share => ({ transform: way(to, page, 1 - share) })), { id: 'carry', duration: 240, easing: 'linear', fill: 'both' }).onfinish = () => back.remove();
      hold(card.parentElement, 1, 240);
    });
  }
  const story = document.getElementById('world-story-topic-reader');
  if (story) turnOver(story, document.getElementById('world-story-topics-copy'));
  const reader = document.getElementById('opening-reader');
  if (reader) unfold(reader, holders.openings, () => reader.querySelector('.reader-plate'));
  const portrait = document.getElementById('person-portrait-dialog');
  if (portrait) unfold(portrait, holders.people, () => [...portrait.querySelectorAll('img')].find(image => image.getClientRects().length));

  window.stageCarry = { turn, turnRecord };
})();
