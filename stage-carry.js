/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Commit page and record switches immediately in the same input turn without View Transition stalls or 3D dialog flips. */
(() => {
  'use strict';

  const main = document.getElementById('site-content');
  const screen = view => main.querySelector('[data-screen="' + view + '"]');
  const holders = {
    intro: () => screen('intro')?.querySelector('.intro-plate'),
    profile: () => screen('profile')?.querySelector('.profile-portrait'),
    world: () => screen('world')?.querySelector('.world-plate'),
    openings: () => screen('openings')?.querySelector('li[data-offset="0"] .opening-plate'),
    people: () => document.getElementById('person-portrait-button')
  };

  /* Warm each page's lead picture as soon as the first scene settles, without a fixed 900ms delay. */
  const primeCarry = () => {
    main.dispatchEvent(new CustomEvent('carryready'));
    for (const holder of Object.values(holders)) {
      for (const image of holder()?.querySelectorAll('img[src]') ?? []) {
        image.loading = 'eager';
        image.decode().catch(() => {});
      }
    }
  };
  window.firstSceneReady.then(() => {
    if (window.requestIdleCallback) requestIdleCallback(primeCarry, { timeout: 120 });
    else setTimeout(primeCarry, 0);
  });

  const turn = change => { change(); };
  const turnRecord = change => { change(); };

  window.stageCarry = { turn, turnRecord };
})();
