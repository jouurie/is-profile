(() => {
  'use strict';

  const resource = document.currentScript.src;
  const clips = {};
  for (const [kind, name, volume] of [
    ['click', 'click_001.ogg', 0.23],
    ['page', 'bookFlip2.ogg', 0.28]
  ]) {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = new URL('audio/' + name, resource).href;
    audio.volume = volume;
    audio.hidden = true;
    audio.setAttribute('aria-hidden', 'true');
    document.body.append(audio);
    clips[kind] = audio;
  }

  const views = new Set([...document.querySelectorAll('main [data-screen]')].map(screen => screen.dataset.screen));
  let active;
  let pendingPage;
  let recentScene;
  function expectPage(view) {
    const pending = {view};
    pendingPage = pending;
    setTimeout(() => { if (pendingPage === pending) pendingPage = undefined; }, 0);
  }
  function stop() {
    if (!active) return;
    active.pause();
    active.currentTime = 0;
    active = undefined;
  }

  function play(kind) {
    if (document.hidden) return;
    stop();
    active = clips[kind];
    active.play().catch(() => {});
  }

  function control(target, selector) {
    const element = target instanceof Element ? target.closest(selector) : null;
    if (!element || element.matches(':disabled') || element.closest('[hidden], [inert], [aria-disabled="true"]')) return null;
    return element;
  }

  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const element = control(event.target, 'button, a[href], summary, [role="button"]');
    if (!element) return;
    const destination = element.matches('a[href^="#"]') ? element.hash.slice(1).split('/')[0] : '';
    if (views.has(destination) && destination !== document.body.dataset.view) { expectPage(destination); return; }
    play('click');
  }, { capture: true });

  document.getElementById('site-content').addEventListener('scenechange', event => {
    if (event.detail?.transition !== true) return;
    const scene = {view: event.detail.view, played: false};
    recentScene = scene;
    setTimeout(() => { if (recentScene === scene) recentScene = undefined; }, 0);
    if (pendingPage?.view === scene.view) {
      pendingPage = undefined;
      scene.played = true;
      play('page');
    }
  });

  window.addEventListener('popstate', event => {
    const view = location.hash.slice(1).split('/')[0] || 'home';
    if (!event.isTrusted || recentScene?.view !== view || recentScene.played) return;
    recentScene.played = true;
    play('page');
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
