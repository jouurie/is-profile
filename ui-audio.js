(() => {
  'use strict';

  const clips = {};
  for (const [kind, name, volume] of [
    ['click', 'https://cdn.jsdelivr.net/gh/manuel-palacio/brickstorm@90673e14473430ef16a3b163431dc03d6adc6fd0/public/audio/ui-click.ogg', 0.23],
    ['page', 'https://cdn.jsdelivr.net/gh/receptron/mulmocast-media@95ced27ff8e8e06b9e2f2341de40414d97c3a411/soundeffects/kenney/rpg-audio/bookFlip2.ogg', 0.28]
  ]) {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = name;
    audio.volume = volume;
    audio.hidden = true;
    audio.setAttribute('aria-hidden', 'true');
    document.body.append(audio);
    clips[kind] = audio;
  }

  const views = new Set([...document.querySelectorAll('main [data-screen]')].map(screen => screen.dataset.screen));
  let active;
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
    play(views.has(destination) && destination !== document.body.dataset.view ? 'page' : 'click');
  }, { capture: true });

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
