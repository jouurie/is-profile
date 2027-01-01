/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';

  const resource = document.currentScript.src;
  const clips = {};
  // The page sound opens with 36 ms of silence, so it starts past it.
  for (const [kind, name, volume, start] of [
    ['click', 'click_001.ogg', 0.23, 0],
    ['page', 'bookFlip2.ogg', 0.28, 0.034]
  ]) {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = new URL('audio/' + name, resource).href;
    audio.volume = volume;
    audio.hidden = true;
    audio.setAttribute('aria-hidden', 'true');
    document.body.append(audio);
    if (start) audio.addEventListener('loadedmetadata', () => { audio.currentTime = start; }, { once: true });
    clips[kind] = { audio, start };
  }

  const views = new Set([...document.querySelectorAll('main [data-screen]')].map(screen => screen.dataset.screen));
  let active;
  const viewOf = hash => hash.slice(1).split('/')[0] || 'home';
  let heardView = viewOf(location.hash);
  function stop() {
    if (!active) return;
    active.audio.pause();
    active.audio.currentTime = active.start;
    active = undefined;
  }

  function play(kind) {
    if (document.hidden) return;
    stop();
    active = clips[kind];
    active.audio.play().catch(() => {});
  }

  function control(target, selector) {
    const element = target instanceof Element ? target.closest(selector) : null;
    if (!element || element.matches(':disabled') || element.closest('[hidden], [inert], [aria-disabled="true"]')) return null;
    return element;
  }

  // Sounds on the press itself: the scene change arrives later, after the turn has begun.
  function turnPage(view) {
    heardView = view;
    play('page');
  }

  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const element = control(event.target, 'button, a[href], summary, [role="button"]');
    if (!element) return;
    const destination = element.matches('a[href^="#"]') ? element.hash.slice(1).split('/')[0] : '';
    if (views.has(destination) && destination !== document.body.dataset.view) { turnPage(destination); return; }
    play('click');
  }, { capture: true });

  document.getElementById('site-content').addEventListener('scenechange', event => { heardView = event.detail.view; });

  window.addEventListener('popstate', event => {
    const view = viewOf(location.hash);
    if (event.isTrusted && views.has(view) && view !== heardView) turnPage(view);
  });

  document.addEventListener('change', event => {
    if (event.isTrusted && control(event.target, 'select')) play('click');
  });

  document.addEventListener('keydown', event => {
    if (!event.isTrusted || !event.defaultPrevented || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const tab = control(event.target, '[role="tab"]');
    const focused = document.activeElement;
    if (tab && focused !== tab && focused.matches('[role="tab"][aria-selected="true"]')) play('click');
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
})();
