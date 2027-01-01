/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Lightweight home halo entrance spin only.
   Backdrops are pre-blurred static WebPs with zero runtime canvas blur, zero mouse parallax, and zero 3D plate tilt. */
(() => {
  'use strict';

  const main = document.getElementById('site-content');
  const menu = document.getElementById('site-menu');
  const scene = document.querySelector('.scene');
  const body = document.body;
  const still = () => document.hidden;

  const [halo, roseWindow, runeBand] = ['crown', 'rose', 'runes'].map(name => scene.querySelector('.optical-halo-' + name));
  let turned = 0;
  let angle = 0;
  let settling = 0;
  let frame = 0;
  let clock = 0;

  function stopHalo() {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    clearTimeout(settling);
  }
  function wake() {
    if (!frame && !still() && body.dataset.view === 'home' && menu.hidden) {
      clock = performance.now();
      frame = requestAnimationFrame(step);
    }
  }
  function spin(by) {
    if (body.dataset.view !== 'home' || !menu.hidden) return;
    turned += by;
    clearTimeout(settling);
    settling = setTimeout(() => { turned = Math.round(turned / 60) * 60; wake(); }, 220);
    wake();
  }
  function step(time) {
    frame = 0;
    if (still() || body.dataset.view !== 'home' || !menu.hidden) return;
    const pace = 1 - Math.exp(-Math.max(1, time - clock) / 90);
    clock = time;
    angle += (turned - angle) * pace * .38;
    const moving = Math.abs(turned - angle) > .08;
    if (!moving) angle = turned;
    if (halo) halo.style.rotate = angle.toFixed(2) + 'deg';
    if (roseWindow) roseWindow.style.rotate = (angle * -.5).toFixed(2) + 'deg';
    if (runeBand) runeBand.style.rotate = (angle * -1.25).toFixed(2) + 'deg';
    if (moving) frame = requestAnimationFrame(step);
  }

  menu.addEventListener('menuvisibility', event => {
    if (event.detail) stopHalo();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopHalo();
  });
  main.addEventListener('scenechange', event => {
    if (event.detail.view === 'home') spin(90);
    else stopHalo();
  });
  if (body.dataset.view === 'home') spin(120);
})();
