/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 첫 화면 인물 그림의 머리카락과 호흡을 움직인다. 좌표는 character.js의 homePortraitMotion에 있다.
   그림을 줄로 나눠 2D 캔버스에 옮겨 그리므로 CORS가 없는 그림 주소도 그대로 쓴다. 실패하면 원래 그림이 남는다. */
(() => {
  'use strict';
  const image = document.getElementById('home-portrait');
  const plan = window.characterSite?.homePortraitMotion;
  if (!image || !plan) return;
  plan.locks ??= [];

  const COLUMN = 8, EASE_IN = 1600, THIN = 3;
  // [한 장 간격 ms, 줄 높이 px, 그리는 데 써도 되는 ms]. 느린 기기에서는 아래 단계로 내려간다.
  const PACES = [[1000 / 30, 3, 14], [1000 / 20, 4, 20], [1000 / 15, 6, 28]];
  const canvas = document.createElement('canvas');
  const paint = canvas.getContext('2d');
  const patch = document.createElement('canvas');
  const patchPaint = patch.getContext('2d');
  if (!paint || !patchPaint) return;
  // 브라우저는 캔버스를 절반보다 작게 줄이면 가는 선을 계단처럼 거칠게 만든다. 그때만 보이는 크기로 곱게 줄인 view를 대신 보인다.
  const view = document.createElement('canvas');
  const viewPaint = view.getContext('2d');
  const half = document.createElement('canvas');
  const halfPaint = half.getContext('2d');
  let small = false;
  for (const node of [canvas, view]) {
    node.setAttribute('aria-hidden', 'true');
    node.className = 'portrait-motion';
    node.hidden = true;
  }

  let rows = [], columns = [], timer = 0, shown = false, began = 0, last = 0, cost = 0, heavy = 0, slow = 0, calm = 0, patience = 90, pace = 0, broken = false;

  // 머리카락(hair), 옷깃(cloth), 호흡(breath), 눈 깜빡임(blink)을 따로 끌 수 있다: plan.off = ['breath']
  const uses = part => !plan.off?.includes(part);
  const mix = (a, b, t) => a + (b - a) * t;
  const soft = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

  // 줄 사이의 흔들림을 넘침 없는 곡선(monotone cubic)으로 잇는다. 직선으로 이으면 줄마다 머리카락이 꺾인다.
  function sway(rows) {
    const steps = rows.slice(1).map((row, i) => (row[3] - rows[i][3]) / (row[0] - rows[i][0]));
    const lean = rows.map((_, i) => i === 0 || i === rows.length - 1 ? 0 : steps[i - 1] * steps[i] <= 0 ? 0 : 2 * steps[i - 1] * steps[i] / (steps[i - 1] + steps[i]));
    return (next, t) => {
      const tall = rows[next][0] - rows[next - 1][0], back = 1 - t;
      return rows[next - 1][3] * (1 + 2 * t) * back * back + tall * lean[next - 1] * t * back * back + rows[next][3] * t * t * (3 - 2 * t) - tall * lean[next] * t * t * back;
    };
  }
  // 다발마다 [y, 왼쪽, 오른쪽, 흔들림 px, 왼쪽 여백, 오른쪽 여백]을 줄 단위로 펴 둔다.
  function prepare() {
    const width = image.naturalWidth, height = image.naturalHeight;
    const sways = new Map(plan.locks.map(lock => [lock, sway(lock.rows)]));
    const strip = PACES[pace][1];
    rows = [];
    for (let y = 0; y < height; y += strip) {
      const parts = [];
      for (const lock of plan.locks) {
        if (!uses(lock.kind ?? 'hair')) continue;
        const next = lock.rows.findIndex(row => row[0] >= y);
        if (next < 1) continue;
        const from = lock.rows[next - 1], to = lock.rows[next], t = (y - from[0]) / (to[0] - from[0]);
        const size = sways.get(lock)(next, t);
        const blend = i => mix(from[i] ?? 40, to[i] ?? 40, t), left = blend(1), right = blend(2), before = blend(4), after = blend(5);
        if (size <= .05) continue;
        // 여백 끝을 정수로 바깥에 맞춘다. 반올림하면 그 바깥의 고정된 곳까지 조금씩 밀린다.
        // 그림 테두리에 닿은 끝은 제자리에 두고, 그쪽으로 갈수록 서서히 멈춘다. 그래야 잘리거나 '>'로 꺾이지 않는다.
        const calm = size * 6, a = Math.round(Math.min(Math.max(left, before, calm), Math.max(left, width - calm)));
        const b = Math.max(a, Math.round(Math.min(right, width - after, width - calm)));
        // 테두리에 붙은 가는 다발은 움직이는 중심이 안쪽으로 밀린다. 여백도 같이 밀어야 음수가 되지 않는다.
        const start = Math.max(0, Math.floor(Math.min(left, a) - before)), end = Math.min(width, Math.ceil(Math.max(right, b) + after));
        parts.push({ left: a, right: b, size, before: Math.max(1, a - start), after: Math.max(1, end - b), phase: lock.phase, y: y / height });
      }
      if (!parts.length) continue;
      const edges = parts.flatMap(p => [p.left - p.before, p.left, p.right, p.right + p.after]);
      const from = Math.max(0, Math.min(...edges)), to = Math.min(width, Math.max(...edges));
      // 너무 얇은 조각은 브라우저가 밝은 점으로 잘못 그린다. 가까운 경계는 하나로 합친다.
      const knots = [from];
      for (const x of edges.sort((a, b) => a - b)) if (x - knots[knots.length - 1] >= THIN && to - x >= THIN) knots.push(x);
      knots.push(to);
      rows.push({ y, height: Math.min(strip, height - y), parts, knots, from, to });
    }
    const breath = uses('breath') && plan.breath;
    columns = [];
    // 호흡은 세로줄마다 floor(손 윤곽 바로 위)에서 0이 되므로 손은 움직이지 않는다.
    const floor = x => {
      const next = breath.floor.findIndex(point => point[0] >= x);
      if (next < 1) return breath.floor.at(next)[1];
      const [from, to] = [breath.floor[next - 1], breath.floor[next]];
      return mix(from[1], to[1], (x - from[0]) / (to[0] - from[0]));
    };
    if (breath) for (let x = breath.left; x < breath.right; x += COLUMN) {
      const wide = Math.min(COLUMN, breath.right - x), t = (x + wide / 2 - breath.left) / (breath.right - breath.left);
      const bottom = Math.floor(Math.min(floor(x), floor(x + wide))) - 4, belly = Math.min(breath.belly, bottom - 50);
      const chest = Math.min(breath.chest, belly - 1), tall = bottom - breath.top;
      // 세로로 짧은 자리는 접히지 않게 움직임을 줄이고, 60px보다 짧으면 뺀다.
      if (tall > 60 && chest - breath.top > breath.size) columns.push({ x, width: wide, chest, belly, bottom, size: breath.size * soft(Math.min(t, 1 - t) * 3) * soft((tall - 60) / 50) });
    }
    canvas.width = width;
    canvas.height = height;
    if (columns.length) { patch.width = breath.right - breath.left; patch.height = Math.max(...columns.map(column => column.bottom)) - breath.top; }
  }

  const reach = (part, x) => x < part.left ? Math.max(0, 1 - (part.left - x) / part.before)
    : x > part.right ? Math.max(0, 1 - (x - part.right) / part.after) : 1;

  // 움직이는 띠만 지우고 다시 그린다. 조각 경계는 'lighter'로 양쪽 비율을 더해 이음매 없이 맞춘다.
  function rest() {
    paint.globalCompositeOperation = 'copy';
    paint.drawImage(image, 0, 0);
    paint.globalCompositeOperation = 'lighter';
  }
  // 눈 깜빡임(선택). 감은 눈 그림을 blink.mask 모양으로 오려 잠깐 겹친다. 그림이나 마스크가 없으면 아무 일도 하지 않는다.
  let lids = [], lidBox = null, lidOn = false;
  function prepareLids() {
    const { mask = [], frames = [], soft = 2 } = plan.blink ?? {}, points = mask.flat();
    lids = [];
    lidBox = null;
    if (!uses('blink') || points.length < 3 || !frames.length) return;
    const [xs, ys] = [points.map(point => point[0]), points.map(point => point[1])], edge = Math.ceil(soft * 3);
    const x = Math.max(0, Math.floor(Math.min(...xs)) - edge), y = Math.max(0, Math.floor(Math.min(...ys)) - edge);
    const box = lidBox = { x, y, width: Math.min(image.naturalWidth, Math.ceil(Math.max(...xs)) + edge) - x, height: Math.min(image.naturalHeight, Math.ceil(Math.max(...ys)) + edge) - y };
    const made = lids;
    frames.forEach((source, index) => {
      const frame = new Image();
      frame.onload = () => {
        const lid = Object.assign(document.createElement('canvas'), { width: box.width, height: box.height }), pen = lid.getContext('2d');
        pen.translate(-x, -y);
        pen.filter = `blur(${soft}px)`;
        for (const shape of mask) { pen.beginPath(); shape.forEach(point => pen.lineTo(...point)); pen.fill(); }
        pen.filter = 'none';
        pen.globalCompositeOperation = 'source-in';
        pen.drawImage(frame, 0, 0, image.naturalWidth, image.naturalHeight);
        made[index] = lid;
      };
      frame.src = source;
    });
  }
  // frames는 [반쯤 감은 눈, 감은 눈] 또는 [감은 눈]. 간격은 매번 조금씩 다르다.
  function lidAt(seconds) {
    const every = plan.blink?.every ?? 5, turn = Math.floor(seconds / every), late = (Math.sin(turn * 12.99) * 43758.5 % 1 + 1) % 1;
    const time = seconds - turn * every - every * (.35 + late * .5), closed = lids[lids.length - 1];
    if (time < 0 || time > .27) return null;
    return time > .07 && time < .17 ? closed : lids.length > 1 ? lids[0] : null;
  }
  // 얼굴 앞 머리카락(선택). back은 뒤를 채운 조각이고 투명도가 가닥 모양이다. 가닥은 원본에서 그 모양대로 오려 쓴다.
  let fronts = [];
  function prepareFronts() {
    fronts = [];
    if (!uses('front')) return;
    const made = fronts;
    for (const { x, y, back, phase, rows } of plan.front ?? []) {
      const patch = Object.assign(new Image(), { src: back });
      patch.decode().then(() => {
        const { naturalWidth: width, naturalHeight: height } = patch;
        const front = Object.assign(document.createElement('canvas'), { width, height }), pen = front.getContext('2d');
        pen.drawImage(image, x, y, width, height, 0, 0, width, height);
        pen.globalCompositeOperation = 'destination-in';
        pen.drawImage(patch, 0, 0);
        const room = Math.ceil(Math.max(...rows.map(row => row[1]))) + 2, start = Math.max(0, x - room);
        const zone = [start, y, Math.min(image.naturalWidth, x + width + room) - start, height];
        const curve = sway(rows.map(([at, size]) => [at, 0, 0, size]));
        made.push({ x, y, width, height, zone, back: patch, front, phase, size: at => {
          const next = rows.findIndex(row => row[0] >= at);
          return next < 0 ? rows.at(-1)[1] : next < 1 ? rows[0][1] : curve(next, (at - rows[next - 1][0]) / (rows[next][0] - rows[next - 1][0]));
        } });
      }, () => {});
    }
  }
  // 앞 장면의 가닥을 원본으로 지운다. 옆 머리카락과 호흡보다 먼저 지워야 그 움직임을 덮지 않는다. 흔들린 만큼 넓게 지워야 잔상이 남지 않는다.
  function clearFronts() {
    for (const { zone } of fronts) {
      paint.clearRect(...zone);
      paint.drawImage(image, ...zone, ...zone);
    }
  }
  function layFronts(seconds, strength) {
    const strip = PACES[pace][1];
    paint.globalCompositeOperation = 'source-over';
    for (const { x, y, width, height, back, front, phase, size } of fronts) {
      paint.drawImage(back, x, y);
      for (let top = 0; top < height; top += strip) {
        const tall = Math.min(strip, height - top), at = y + top + tall / 2;
        paint.drawImage(front, 0, top, width, tall, x + strength * size(at) * swing(seconds, at / image.naturalHeight, phase), y + top, width, tall);
      }
    }
    paint.globalCompositeOperation = 'lighter';
  }
  // 위아래로 물결치는 느린 흔들림. -1과 1 사이.
  const swing = (seconds, y, phase) => Math.sin(seconds * 1.25 - y * 3.4 + phase) * .72 + Math.sin(seconds * 2.2 - y * 5.6 + phase * 1.7) * .28;
  function strand(target, row) {
    target.clearRect(row.from, row.y, row.to - row.from, row.height);
    let x = row.from, moved = x;
    for (let i = 1; i < row.knots.length; i++) {
      // 마주 흔들린 두 다발이 겹치면 앞 조각 뒤에서 이어 그린다. 되돌아가 겹쳐 그리면 밝게 탄다.
      const end = row.knots[i], goal = Math.max(moved, row.goals[i]);
      if (goal > moved) target.drawImage(image, x, row.y, end - x, row.height, moved, row.y, goal - moved, row.height);
      x = end;
      moved = goal;
    }
  }
  function draw(seconds, strength) {
    const lid = lidBox && lidAt(seconds);
    if (lidOn && lidBox) {
      const { x, y, width, height } = lidBox;
      paint.clearRect(x, y, width, height);
      paint.drawImage(image, x, y, width, height, x, y, width, height);
    }
    lidOn = Boolean(lid);
    clearFronts();
    moveHair(seconds, strength);
    if (columns.length) breathe(seconds, strength);
    if (lid) {
      paint.globalCompositeOperation = 'source-over';
      paint.drawImage(lid, lidBox.x, lidBox.y);
      paint.globalCompositeOperation = 'lighter';
    }
    // 얼굴 앞 머리카락은 눈꺼풀보다 앞에 있다.
    if (fronts.length) layFronts(seconds, strength);
  }
  function moveHair(seconds, strength) {
    for (const row of rows) {
      for (const part of row.parts) {
        part.move = strength * part.size * swing(seconds, part.y, part.phase);
      }
      const shift = x => row.parts.reduce((sum, part) => sum + part.move * reach(part, x), 0);
      row.goals = row.knots.map(x => x + shift(x));
      strand(paint, row);
    }
  }
  function breathe(seconds, strength) {
    const { top, left } = plan.breath, { width, height } = patch;
    const lift = (.5 - .5 * Math.cos(seconds * 2 * Math.PI / plan.breath.seconds)) * strength;
    // 호흡은 작은 버퍼에 머리카락까지 그린 뒤 옮긴다. 큰 캔버스를 되읽으면 한 장에 5ms가 더 든다.
    patchPaint.setTransform(1, 0, 0, 1, 0, 0);
    patchPaint.globalCompositeOperation = 'copy';
    patchPaint.drawImage(image, left, top, width, height, 0, 0, width, height);
    patchPaint.globalCompositeOperation = 'lighter';
    patchPaint.setTransform(1, 0, 0, 1, -left, -top);
    for (const row of rows) {
      if (row.y + row.height > top && row.y < top + height && row.to > left && row.from < left + width) strand(patchPaint, row);
    }
    for (const column of columns) {
      const up = column.size * lift, x = column.x - left, { width: wide, chest, belly, bottom } = column;
      paint.clearRect(column.x, top, wide, bottom - top);
      paint.drawImage(patch, x, 0, wide, chest - top, column.x, top, wide, chest - top - up);
      paint.drawImage(patch, x, chest - top, wide, belly - chest, column.x, chest - up, wide, belly - chest);
      paint.drawImage(patch, x, belly - top, wide, bottom - belly, column.x, belly - up, wide, bottom - belly + up);
    }
  }

  // 원래 그림의 자리와 모양을 그대로 따른다.
  const LOOK = ['objectFit', 'objectPosition', 'transform', 'transformOrigin', 'opacity', 'filter', 'zIndex',
    'maskImage', 'maskSize', 'maskPosition', 'maskRepeat', 'maskComposite', 'mixBlendMode', 'clipPath'];
  function place() {
    const look = getComputedStyle(image);
    const { naturalWidth: width, naturalHeight: height } = image;
    const scale = Math.min(image.offsetWidth / width, image.offsetHeight / height) * devicePixelRatio;
    small = Boolean(viewPaint && halfPaint) && scale < .5;
    if (small) {
      view.width = Math.round(width * scale); view.height = Math.round(height * scale);
      half.width = width / 2; half.height = height / 2;
      viewPaint.imageSmoothingQuality = 'high';
      viewPaint.globalCompositeOperation = halfPaint.globalCompositeOperation = 'copy';
    }
    const seen = small ? view : canvas;
    for (const name of LOOK) seen.style[name] = look[name];
    Object.assign(seen.style, {
      position: look.position === 'fixed' ? 'fixed' : 'absolute', left: image.offsetLeft + 'px', top: image.offsetTop + 'px', width: image.offsetWidth + 'px', height: image.offsetHeight + 'px',
      margin: 0, maxWidth: 'none', maxHeight: 'none', pointerEvents: 'none', translate: image.style.translate
    });
    expose();
  }
  function expose() {
    // 정확히 절반으로 먼저 줄여야 네 점이 고르게 섞인다. 한 번에 줄이면 가는 선이 끊긴다.
    if (small && shown) {
      halfPaint.drawImage(canvas, 0, 0, half.width, half.height);
      viewPaint.drawImage(half, 0, 0, view.width, view.height);
    }
    canvas.hidden = !shown || small;
    view.hidden = !shown || !small;
  }
  const menu = document.getElementById('site-menu');
  const wanted = () => !broken && !document.hidden && document.body.dataset.view === 'home'
    && (!menu || menu.hidden)
    && image.complete && image.naturalWidth > 0 && image.offsetWidth > 0;
  // 첫 등장이 그림을 가려 둔 동안에도 기다린다. 그때 모양을 베끼면 투명한 채로 남는다.
  const entering = () => image.getAnimations().some(animation => animation.playState === 'running') || (!shown && +getComputedStyle(image).opacity < .5);

  function swap(on) {
    if (shown === on) return;
    shown = on;
    expose();
    image.style.visibility = on ? 'hidden' : '';
  }
  function tick(time) {
    timer = 0;
    if (!wanted()) { swap(false); return; }
    timer = requestAnimationFrame(tick);
    if (entering()) { swap(false); return; }
    if (shown && time - last < PACES[pace][0] - 2) return;
    const gap = time - last;
    last = time;
    const start = performance.now();
    try {
      if (!shown) { place(); rest(); began = time; }
      // 화면이 잠깐 멈췄다 이어질 때 머리카락이 건너뛰지 않게 그만큼 시계도 멈춘다.
      else if (gap > 100) began += gap - 100;
      draw((time - began) / 1000, soft((time - began) / EASE_IN));
    } catch {
      broken = true;
      swap(false);
      return;
    }
    cost = performance.now() - start;
    // 직접 그리는 데 오래 걸리면(heavy) 한 단계씩 낮추고, 끝 단계에서도 밀리면 멈춘 그림으로 돌아간다.
    // 갱신이 드문 것(slow)은 뒤에 있는 탭이나 바쁜 PC에서도 생긴다. 단계만 낮추고 끄지 않으며, 다시 고르면 되돌린다.
    if (shown) {
      const late = gap > PACES[pace][0] * 1.8;
      heavy = cost > PACES[pace][2] ? heavy + 1 : Math.max(0, heavy - 1);
      slow = late ? slow + 1 : Math.max(0, slow - 1);
      calm = late || heavy ? 0 : calm + 1;
      if (heavy > 30 && pace === PACES.length - 1) { broken = true; swap(false); return; }
      const before = pace;
      if (heavy > 30 || (slow > 30 && pace < PACES.length - 1)) { pace++; patience = Math.min(1800, patience * 2); }
      else if (pace && calm > patience) pace--;
      if (pace !== before) {
        slow = heavy = calm = 0;
        prepare();
        rest();
        draw((time - began) / 1000, soft((time - began) / EASE_IN));
      }
    }
    if (shown) { if (small) expose(); } else swap(true);
  }
  function wake() { if (!timer && wanted()) timer = requestAnimationFrame(tick); }

  function start() {
    prepare();
    prepareLids();
    prepareFronts();
    image.after(canvas, view);
    new MutationObserver(() => { canvas.style.translate = view.style.translate = image.style.translate; }).observe(image, { attributes: true, attributeFilter: ['style'] });
    new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
    menu?.addEventListener('menuvisibility', event => {
      if (event.detail) {
        if (timer) { cancelAnimationFrame(timer); timer = 0; }
        swap(false);
      } else {
        slow = heavy = 0;
        last = performance.now();
        wake();
      }
    });
    new ResizeObserver(() => { if (shown) place(); }).observe(image);
    addEventListener('resize', () => { if (shown) place(); });
    document.addEventListener('visibilitychange', () => { slow = heavy = 0; last = performance.now(); if (document.hidden) swap(false); wake(); });
    wake();
  }
  const later = window.requestIdleCallback ? work => requestIdleCallback(work, { timeout: 1500 }) : work => setTimeout(work, 300);
  const ready = () => image.decode().then(() => later(start), () => {});
  if (image.getAttribute('src')) ready();
  else image.addEventListener('load', ready, { once: true });

  // 좌표를 맞출 때 쓴다: portraitMotion.still(초)로 한 장면을 그려 본다.
  window.portraitMotion = { canvas, still(seconds, strength = 1) { cancelAnimationFrame(timer); timer = 0; place(); rest(); draw(seconds, strength); swap(true); expose(); },
    // 마지막으로 그린 장면에서 (x, y)가 옆으로 옮겨진 px. 꺾임 검사에 쓴다.
    at(x, y) { const row = rows.find(row => y >= row.y && y < row.y + row.height); return row ? row.parts.reduce((sum, part) => sum + part.move * reach(part, x), 0) : 0; },
    refresh(step) { if (PACES[step]) pace = step; prepare(); prepareLids(); prepareFronts(); rest(); }, play: wake, get state() { return { shown, broken, cost, slow, pace, fronts: fronts.length }; } };
})();
