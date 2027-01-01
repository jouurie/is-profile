/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 활판처럼 조각이 맞물리는 움직임. 홈 첫 등장, 메뉴 제목, 판화 그림에만 쓴다. */
(() => {
  'use strict';
  const snap = 'cubic-bezier(.164,1,.302,1)', leave = 'cubic-bezier(.703,0,.843,0)';
  const $ = selector => document.querySelector(selector);
  const make = (name, parent) => { const node = document.createElement('div'); node.className = name; node.setAttribute('aria-hidden', 'true'); parent?.append(node); return node; };
  /* 첫 등장 전에는 이름을 숨긴다. 그림이나 글꼴이 늦으면 1.5초 뒤에 그냥 보여 준다. */
  const root = document.documentElement;
  const ready = () => { delete root.dataset.kx; };
  setTimeout(ready, 1500);
  const running = new Map();
  function begin(key) {
    running.get(key)?.();
    let stop; const list = [];
    const end = () => { if (running.get(key) === end) running.delete(key); for (const a of list) a.cancel(); stop?.(); };
    running.set(key, end);
    return { list, onEnd: f => { stop = f; }, end };
  }
  const go = (run, node, frames, options) => { const a = node.animate(frames, { fill: 'both', easing: snap, ...options }); run.list.push(a); return a; };

  const cutsFor = size => size > 200 ? 9 : size > 70 ? 7 : 5;

  /* 글자를 가로띠로 나눈다. 띠를 모두 맞대면 온전한 글자가 된다. */
  function pieces(host, fill, n) {
    return Array.from({ length: n }, (_, i) => {
      const piece = make('', host);
      piece.style.clipPath = `inset(${i ? i / n * 100 : -40}% -20% ${i < n - 1 ? 100 - (i + 1) / n * 100 - .15 : -40}% -20%)`;
      fill(piece);
      return piece;
    });
  }
  function typeIn(run, list, { travel, delay = 0, time, gap, way = 1 }) {
    list.forEach((piece, i) => {
      const reach = travel * (1 - .09 * (i * 5 % 4)) * (i % 2 ? -1 : 1) * way;
      go(run, piece, [{ opacity: 0, transform: `translateX(${reach}px)` }, { opacity: 1, offset: .25 }, { opacity: 1, transform: 'none' }], { duration: time, delay: delay + (i * 3 % list.length) * gap * .5 });
    });
  }
  function typeOut(run, list, { travel, delay = 0, time, gap, way = 1 }) {
    return list.map((piece, i) => go(run, piece, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${travel * (i % 2 ? 1 : -1) * way}px)` }], { duration: time, easing: leave, delay: delay + (i * 3 % list.length) * gap, fill: 'forwards' }));
  }

  /* 화면에 이미 놓인 글자 위에 같은 글자를 조각내어 올린다. 끝나면 원래 글자만 남는다. */
  function setInPlace(run, el, { travel, delay, time, gap, way = 1 }) {
    const box = el.getBoundingClientRect();
    if (!box.width) return;
    const host = make('kx', document.body), look = getComputedStyle(el), size = parseFloat(look.fontSize), zoom = (el.currentCSSZoom || 1) / (document.body.currentCSSZoom || 1), all = el.currentCSSZoom || 1;
    host.style.cssText = `position:fixed;z-index:3;zoom:${zoom};left:${box.left / all}px;top:${box.top / all}px;width:${box.width / all}px;height:${box.height / all}px;`;
    const list = pieces(host, piece => {
      for (const p of ['font', 'padding', 'letterSpacing', 'wordSpacing', 'color', 'whiteSpace', 'wordBreak', 'overflowWrap', 'textWrap', 'lineBreak', 'textShadow', 'textAlign', 'fontFeatureSettings', 'fontKerning']) piece.style[p] = look[p];
      piece.append(...el.cloneNode(true).childNodes);
    }, cutsFor(size));
    typeIn(run, list, { travel, delay, time, gap, way });
    const hide = go(run, el, [{ opacity: 0 }, { opacity: 0 }], { duration: delay + time + gap * 4, fill: 'none' });
    hide.finished.then(() => host.remove(), () => host.remove());
  }

  /* 화면 폭에 맞춘 큰 글자 */
  function bigType(host, text, { font, spacing, width, height, align, color }) {
    const block = make('kx kx-type', host);
    block.style.cssText = `font:${font.style} ${font.weight} 100px ${font.family};line-height:1;letter-spacing:${spacing}em;--kx-ink:${color};visibility:hidden;`;
    const probe = document.createElement('span'); probe.textContent = text; block.append(probe); probe.style.cssText = 'position:static;';
    const word = window.inkWord?.(text), natural = word ? word.width * 100 : probe.getBoundingClientRect().width / (host.getBoundingClientRect().width / host.offsetWidth || 1);
    probe.remove();
    const pen = document.createElement('canvas').getContext('2d'); pen.font = `${font.style} ${font.weight} 100px ${font.family}`;
    const ink = pen.measureText(text), base = (100 - ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) / 2 + ink.fontBoundingBoxAscent;
    const top = word ? 0 : (base - ink.actualBoundingBoxAscent) / 100, tall = word ? word.height : (ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent) / 100;
    const size = Math.min(100 * width / natural, height / tall);
    block.style.fontSize = size + 'px';
    const w = natural * size / 100;
    Object.assign(block.style, { width: w + 'px', height: (word ? tall * size : size) + 'px', left: align.x(w) + 'px', top: align.y(tall * size) - top * size + 'px', visibility: '' });
    return { block, size, list: pieces(block, piece => { if (word) piece.append(word.draw()); else piece.textContent = text; }, cutsFor(size)) };
  }

  /* ── 홈 첫 등장 ──
     움직임은 짧게, 멈춤은 길게. 다음 것은 앞의 것이 멈춘 뒤에 움직인다. 값은 시작부터의 밀리초다. */
  const beat = { field: 360, word: 1180, figure: 2760, leave: 4160, name: 4760, quote: 5760, call: 6860 };
  let played = false;
  function home(late) {
    const view = document.body.dataset.view;
    if (played || view !== 'home' || !$('#site-menu').hidden) { ready(); return; }
    played = true;
    const run = begin('home'), scene = $('.scene'), portrait = $('#home-portrait'), W = innerWidth, H = innerHeight, narrow = W < 768;
    const stage = make('kx kx-home', scene); scene.insertBefore(stage, portrait);
    const timers = [], at = (time, step) => timers.push(setTimeout(() => { try { step(); } catch (error) { run.end(); reportError(error); } }, time));
    /* 누르거나 굴리면 바로 완성된 화면이 된다. */
    const skip = () => run.end(), cues = ['pointerdown', 'keydown', 'wheel'];
    for (const cue of cues) addEventListener(cue, skip, { capture: true, passive: true });
    run.onEnd(() => { stage.remove(); timers.forEach(clearTimeout); for (const cue of cues) removeEventListener(cue, skip, { capture: true }); });
    const latin = getComputedStyle($('#hero-latin'));
    const cover = node => go(run, node, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 });
    /* 인물이 이미 보인 뒤라면 도로 숨기지 않는다. */
    const veil = +getComputedStyle(portrait).opacity < .5 && cover(portrait);
    const names = late ? [] : ['#hero-latin', '#hero-name', '#hero-quote'].map(id => cover($(id)));
    ready();
    /* 연보라 배경이 천천히 깔리고, 검은 글자가 그 앞에서 맞물린 채 멈춘다. */
    const field = make('kx-field', stage);
    go(run, field, [{ opacity: 0 }, { opacity: 1 }], { duration: 640, delay: beat.field, easing: 'ease-in-out' });
    const big = bigType(stage, 'ISOLDE', {
      font: { style: latin.fontStyle, weight: latin.fontWeight, family: latin.fontFamily }, spacing: -.05,
      width: W * (narrow ? 1.08 : .98), height: H * .72, color: '#07070b',
      align: { x: w => (W - w) / 2, y: s => narrow ? H * .2 : (H - s) / 2 }
    });
    typeIn(run, big.list, { travel: W * .5, delay: beat.word, time: 300, gap: 34 });
    /* 이름을 다 읽은 뒤에 인물이 그 앞에 선다. */
    if (veil) at(beat.figure, () => { veil.cancel(); go(run, portrait, [{ opacity: 0 }, { opacity: 1 }], { duration: 460, easing: 'ease-out', fill: 'none' }); });
    typeOut(run, big.list, { travel: W * .55, delay: beat.leave, time: 240, gap: 22 });
    go(run, field, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: beat.leave + 60, easing: 'ease-in-out', fill: 'forwards' });
    if (late) { at(beat.name, run.end); return; }
    at(beat.name, () => {
      names[0].cancel(); names[1].cancel();
      setInPlace(run, $('#hero-latin'), { travel: narrow ? 90 : 200, delay: 0, time: 280, gap: 26 });
      setInPlace(run, $('#hero-name'), { travel: narrow ? 70 : 150, delay: 0, time: 280, gap: 22, way: -1 });
    });
    /* 이름이 맞물리면 저울이 기울었다가 수평을 찾는다. */
    const arm = $('.balance-arm');
    if (arm) at(beat.name + 280, () => { for (const [node, sign] of [[arm, 1], ...[...arm.querySelectorAll('.left-pan,.right-pan')].map(p => [p, -1])]) {
      go(run, node, [{ rotate: '0deg' }, { rotate: `${-17 * sign}deg`, offset: .2 }, { rotate: `${7 * sign}deg`, offset: .55 }, { rotate: `${-2.5 * sign}deg`, offset: .8 }, { rotate: '0deg' }], { duration: 757, easing: 'ease-in-out', fill: 'none' });
    } });
    at(beat.quote, () => { names[2].cancel(); speak(run, $('#hero-quote')); });
    at(beat.call + 500, run.end);
  }
  /* “내 일행이야.” 다음에 “이리 와.”가 한 박자 늦게 온다. */
  function speak(run, quote) {
    const walker = document.createTreeWalker(quote, NodeFilter.SHOW_TEXT);
    let node; while ((node = walker.nextNode())) { const at = node.data.indexOf('이리 와'); if (at > 0) { const range = document.createRange(); range.setStart(node, at); range.setEnd(node, node.data.length); const mark = document.createElement('span'); mark.style.display = 'inline-block'; mark.dataset.beat = ''; range.surroundContents(mark); break; } }
    const call = quote.querySelector('[data-beat]');
    go(run, quote, [{ opacity: 0 }, { opacity: 1 }], { duration: 380, fill: 'none', easing: 'ease-out' });
    if (call) go(run, call, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: beat.call - beat.quote, fill: 'backwards' });
  }

  /* ── 메뉴: 고른 이름이 빈 공간에 크게 짜인다 ── */
  const menu = $('#site-menu'), chosen = $('#atlas-destination > span');
  let menuHost, menuNow, menuIndex = -1;
  function menuWord() {
    if (menu.hidden || !chosen.textContent) return;
    menuHost ??= make('kx kx-menu', menu);
    if (menuNow?.text === chosen.textContent) return;
    const links = [...menu.querySelectorAll('.atlas-rail a')], index = links.findIndex(a => a.textContent === chosen.textContent);
    const way = index >= menuIndex ? 1 : -1; menuIndex = index;
    const run = begin('menu'), W = menu.clientWidth, H = (innerHeight - menu.getBoundingClientRect().top) / (menu.currentCSSZoom || 1), narrow = W < 768, old = menuNow, look = getComputedStyle(chosen);
    for (const node of [...menuHost.children]) if (node !== old?.block) node.remove();
    const big = bigType(menuHost, chosen.textContent, {
      font: { style: look.fontStyle, weight: look.fontWeight, family: look.fontFamily }, spacing: -.035,
      width: W * (narrow ? .9 : .92), height: H * (narrow ? .2 : .4), color: '#aab8ff',
      align: { x: w => narrow ? W - w - W * .05 : W - w - W * .035, y: s => H * (narrow ? .95 : .93) - s }
    });
    menuNow = { text: chosen.textContent, block: big.block };
    if (old) typeOut(run, [...old.block.children], { travel: W * .16, time: 110, gap: 0, way });
    typeIn(run, big.list, { travel: W * .2, time: 210, gap: 14, way, delay: old ? 30 : 0 });
    run.onEnd(() => old?.block.remove());
  }
  new MutationObserver(menuWord).observe(chosen, { childList: true, characterData: true, subtree: true });
  menu.addEventListener('menuvisibility', event => { if (event.detail) { running.get('home')?.();  menuNow?.block.remove(); menuNow = null; menuWord(); } });

  /* ── 판화 ── */
  function plate(key, holder, image, { from, way = 1 }) {
    const art = image?.srcset ? image.currentSrc : image?.src;
    if (!holder || !art) return;
    const run = begin(key), box = image.getBoundingClientRect(), frame = holder.getBoundingClientRect(), look = getComputedStyle(image);
    if (!box.width) return;
    const fills = Math.abs(box.width - frame.width) < 4 && Math.abs(box.height - frame.height) < 4;
    const place = (parent, src) => { const copy = new Image(); copy.alt = ''; copy.src = src; copy.decoding = 'sync';
      const at = fills ? 'inset:0;width:100%;height:100%;' : `left:${image.offsetLeft}px;top:${image.offsetTop}px;width:${image.offsetWidth}px;height:${image.offsetHeight}px;`;
      copy.style.cssText = `${at}object-fit:${look.objectFit};object-position:${look.objectPosition};filter:${look.filter};`; parent.append(copy); };
    const host = make('kx kx-plate', null); image.after(host);
    const under = make('', host); place(under, from || art); if (!from) under.style.opacity = .3;
    const n = innerWidth < 768 ? 6 : 10;
    for (let i = 0; i < n; i++) {
      const piece = make('', host);
      place(piece, art);
      piece.style.clipPath = `inset(0 ${100 - (i + 1) / n * 100 - (i < n - 1 ? .1 : 0)}% 0 ${i / n * 100}%)`;
      go(run, piece, [{ transform: `translateY(${(i % 2 ? -1 : 1) * 101}%)` }, { transform: 'none' }], { duration: 188, delay: (way > 0 ? i : n - 1 - i) * 9 });
    }
    const hide = go(run, image, [{ opacity: 0 }, { opacity: 0 }], { duration: 285, fill: 'none' });
    run.onEnd(() => host.remove());
    hide.finished.then(run.end, () => {});
  }
  const shownPerson = () => $('#person-plate').getClientRects().length ? $('#person-plate') : null;
  const spots = {
    intro: () => ['.intro-plate', '.intro-plate img'], world: () => ['.world-plate', '.world-plate img'],
    openings: () => ['#opening-list li[data-offset="0"] .opening-plate', '#opening-list li[data-offset="0"] img']
  };
  function sceneIn(view) {
    if (spots[view]) { const [h, i] = spots[view](); plate('plate', $(h), $(i), {}); }
    if (view === 'people') { const i = shownPerson(); plate('plate', i?.parentElement, i, {}); }
  }
  $('#site-content').addEventListener('scenechange', event => { if (event.detail.view !== 'home') { played = true; begin('home').end(); sceneIn(event.detail.view); } });

  const entry = $('#opening-entry'); let lastOpening = entry.dataset.index, lastSrc;
  new MutationObserver(() => {
    const now = entry.dataset.index, before = lastOpening; if (now === before) return; lastOpening = now;
    const image = $(spots.openings()[1]), from = lastSrc; lastSrc = image?.src;
    if (document.body.dataset.view !== 'openings' || before === undefined) return;
    const step = (now - before + 5) % 5;
    for (const a of image.closest('li').getAnimations({ subtree: true })) a.finish();
    plate('plate', $(spots.openings()[0]), image, { from, way: step <= 2 ? 1 : -1 });
  }).observe(entry, { attributes: true, attributeFilter: ['data-index'] });
  lastSrc = $(spots.openings()[1])?.src;

  const portrait = $('#person-plate');
  new MutationObserver(records => {
    const before = records[0].oldValue; if (!before || document.body.dataset.view !== 'people' || portrait.getAttribute('src') === before) return;
    plate('plate', portrait.parentElement, portrait, { from: new URL(before, document.baseURI).href });
  }).observe(portrait, { attributes: true, attributeFilter: ['src'], attributeOldValue: true });

  /* 이름에 쓰는 글꼴과 인물 그림이 온 뒤에 시작한다. 이름이 이미 나왔으면 다시 숨기지 않고 큰 글자만 보인다. */
  const heroType = ['#hero-latin', '#hero-name'].map(id => { const look = getComputedStyle($(id)); return document.fonts.load(`${look.fontStyle} ${look.fontWeight} 40px ${look.fontFamily.split(',')[0]}`, $(id).textContent).catch(() => {}); });
  Promise.all([window.firstSceneReady, ...heroType]).then(() => home(!root.dataset.kx)).catch(error => { running.get('home')?.(); ready(); reportError(error); });
})();
