/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';

  const panel = document.getElementById('music-player');
  const list = document.getElementById('track-list');
  const engine = document.getElementById('music-engine');
  const tracks = window.characterDetails?.tracks ?? [];
  if (!panel || !list || !engine || !tracks.length) return;

  const videoIds = new Map([
    ['https://h1.nu/1vP7W', 'fa5sHdkPCyU'],
    ['https://h1.nu/1qqWn', 'oInhjPokHU4'],
    ['https://h1.nu/1qufK', 'hvDBWw2C3Hg'],
    ['https://h1.nu/1vPDz', 'IuKZpVLxfBM'],
    ['https://h1.nu/1vPi0', 'QD-4hEQhplE'],
    ['https://h1.nu/1vPbL', 'sVitQbHjC24'],
    ['https://h1.nu/1qufd', '9XpVFyK63Sg'],
    ['https://h1.nu/1vUSH', 'V5EXmRJ-RJw'],
    ['https://h1.nu/1vPxw', 'cMGsMKNMHso'],
    ['https://h1.nu/1vPaJ', 'hcoOltUM1D4'],
    ['https://www.youtube.com/watch?v=E52rxz2sjRs', 'E52rxz2sjRs'],
    ['https://www.youtube.com/watch?v=-EX0xJ-Wch8', '-EX0xJ-Wch8']
  ]);

  panel.innerHTML = [
    '<div class="music-bar">',
    '<p class="music-position"></p>',
    '<p class="music-current" role="status" aria-live="polite"><span class="music-roll"><span></span><span aria-hidden="true"></span></span></p>',
    '<div class="music-transport" role="group" aria-label="재생 제어">',
    '<button type="button" data-component="transport-secondary" data-repeat aria-label="한 곡 반복" aria-pressed="false" title="한 곡 반복"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 3 4 4-4 4M4 11V9a2 2 0 0 1 2-2h14M8 21l-4-4 4-4m12 0v2a2 2 0 0 1-2 2H4"/></svg></button>',
    '<button type="button" data-component="transport-secondary" data-prev aria-label="이전 곡" title="이전 곡"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14m13-14-10 7 10 7z"/></svg></button>',
    '<button type="button" data-component="transport-primary" data-play aria-label="재생" title="재생"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button>',
    '<button type="button" data-component="transport-secondary" data-next aria-label="다음 곡" title="다음 곡"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 5l10 7-10 7z"/></svg></button>',
    '<a data-original target="_blank" rel="noopener noreferrer" title="YouTube에서 원곡 열기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14 14 10M7.5 16.5a4 4 0 0 1 0-5.66l2.12-2.12a4 4 0 0 1 5.66 0M16.5 7.5a4 4 0 0 1 0 5.66l-2.12 2.12a4 4 0 0 1-5.66 0"/></svg></a>',
    '</div>',
    '<div class="music-timeline"><span data-elapsed>0:00</span>',
    '<input type="range" data-seek min="0" max="100" step="0.1" value="0" aria-label="재생 위치" disabled>',
    '<span data-duration>0:00</span></div>',
    '<div class="music-volume">',
    '<button type="button" data-mute aria-label="음소거" aria-pressed="false" aria-controls="music-volume" title="음소거"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="music-sound-waves" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/><path class="music-sound-off" d="m16 9 5 6m0-6-5 6"/></svg></button>',
    '<input type="range" id="music-volume" min="0" max="100" step="1" value="70" aria-label="음량">',
    '<span data-volume-level>70%</span></div></div>'
  ].join('');

  const current = panel.querySelector('.music-current');
  const titlePart = current.querySelector('.music-roll > span');
  const positionLabel = panel.querySelector('.music-position');
  const repeat = panel.querySelector('[data-repeat]');
  const play = panel.querySelector('[data-play]');
  const original = panel.querySelector('[data-original]');
  const elapsed = panel.querySelector('[data-elapsed]');
  const seek = panel.querySelector('[data-seek]');
  const duration = panel.querySelector('[data-duration]');
  const volume = panel.querySelector('#music-volume');
  const volumeLevel = panel.querySelector('[data-volume-level]');
  const mute = panel.querySelector('[data-mute]');
  let selected = Math.max(0, tracks.findIndex(track => videoIds.get(track.url) === 'oInhjPokHU4'));
  let player;
  let sdkScript;
  let loadedId;
  let loadedStarted = false;
  let ready = false;
  let requested = false;
  let playing = false;
  let waitingForTrack = false;
  let repeatOne = false;
  let trackLength = 0;
  let audibleVolume = Number(volume.value);
  let muted = false;
  let connectTimer;
  let requestTimer;
  let progressTimer;

  function videoId(index = selected) {
    return videoIds.get(tracks[index].url);
  }

  function setOriginalLink(link, track) {
    const id = videoIds.get(track.url);
    link.href = id ? 'https://www.youtube.com/watch?v=' + id : track.url;
    link.setAttribute('aria-label', track.label + ' · YouTube에서 원곡 열기');
  }

  const displayLabel = track => track.label;

  const titles = tracks.map((track, index) => {
    const row = document.createElement('li');
    const title = document.createElement('button');
    title.className = 'music-track';
    title.type = 'button';
    title.textContent = displayLabel(track);
    if (/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(track.label)) title.lang = "ja";
    title.setAttribute('aria-label', track.label);
    title.addEventListener('click', () => selectTrack(index));
    const live = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    live.setAttribute('class', 'is-track-playing');
    live.setAttribute('viewBox', '0 0 12 12');
    live.setAttribute('aria-hidden', 'true');
    live.setAttribute('focusable', 'false');
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    node.setAttribute('cx', '6'); node.setAttribute('cy', '6'); node.setAttribute('r', '2.6'); node.setAttribute('fill','currentColor'); live.append(node);
    const rowOriginal = document.createElement('a');
    rowOriginal.className = 'music-original';
    rowOriginal.target = '_blank';
    rowOriginal.rel = 'noopener noreferrer';
    rowOriginal.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6.5 9.5 9.5 6.5M5.2 10.8a2.6 2.6 0 0 1 0-3.7l1.4-1.4a2.6 2.6 0 0 1 3.7 0M10.8 5.2a2.6 2.6 0 0 1 0 3.7l-1.4 1.4a2.6 2.6 0 0 1-3.7 0" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>';
    rowOriginal.title = original.title;
    setOriginalLink(rowOriginal, track);
    row.append(title, rowOriginal, live);
    list.append(row);
    return title;
  });

  function formatTime(seconds) {
    const time = Math.max(0, Math.floor(seconds));
    return Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0');
  }

  function drawTimeline(position = 0, length = 0) {
    trackLength = length;
    elapsed.textContent = formatTime(position);
    duration.textContent = formatTime(length);
    seek.value = length > 0 ? Math.min(100, Math.max(0, position / length * 100)) : 0;
    seek.style.setProperty('--range-progress', seek.value + '%');
    panel.style.setProperty('--is-track-progress', String(Number(seek.value)));
    seek.setAttribute('aria-valuetext', elapsed.textContent + ' / ' + duration.textContent);
    seek.disabled = !ready || waitingForTrack || !length;
  }

  function syncTimeline() {
    if (!ready || waitingForTrack) return;
    const length = player.getDuration();
    const position = player.getCurrentTime();
    if (Number.isFinite(length) && Number.isFinite(position)) drawTimeline(position, length);
  }

  function drawVolume() {
    volume.value = muted ? 0 : audibleVolume;
    volume.style.setProperty('--range-progress', volume.value + '%');
    volumeLevel.textContent = volume.value + '%';
    volume.setAttribute('aria-valuetext', muted ? '음소거' : volumeLevel.textContent);
    mute.setAttribute('aria-pressed', String(muted));
    mute.title = muted ? '음소거 해제' : '음소거';
  }

  function applyVolume() {
    if (!ready) return;
    player.setVolume(audibleVolume);
    if (muted) player.mute();
    else player.unMute();
  }

  function setVolume(level) {
    level = Math.min(100, Math.max(0, level));
    muted = level === 0;
    if (!muted) audibleVolume = level;
    applyVolume();
    drawVolume();
  }

  function drawTransport() {
    const active = requested || playing;
    panel.toggleAttribute('data-playing', active && !document.hidden);
    if (active && !document.hidden) panel.setAttribute('data-playing', playing ? 'true' : '');
    if (active && !panel.hasAttribute('data-marquee')) {
      panel.setAttribute('data-marquee', '');
      current.style.setProperty('--roll-time', Math.max(8, titlePart.getBoundingClientRect().width / 32) + 's');
    }
    const label = active ? '일시정지' : '재생';
    play.querySelector('path').setAttribute('d', active ? 'M9 5v14m6-14v14' : 'm8 5 11 7-11 7z');
    play.setAttribute('aria-label', label);
    play.title = label;
  }

  function drawSelection() {
    titles.forEach((title, index) => {
      if (index === selected) title.setAttribute('aria-current', 'true');
      else title.removeAttribute('aria-current');
    });
    panel.removeAttribute('data-marquee');
    const track = tracks[selected];
    current.setAttribute('aria-label', track.label);
    for (const part of current.querySelector('.music-roll').children) part.textContent = displayLabel(track);
    positionLabel.textContent = String(selected + 1).padStart(2, '0') + ' / ' + tracks.length;
    setOriginalLink(original, tracks[selected]);
  }

  function cancelPlayback() {
    clearTimeout(requestTimer);
    clearInterval(progressTimer);
    requested = false;
    playing = false;
    waitingForTrack = false;
    drawTimeline();
    drawTransport();
  }

  function waitForPlayback() {
    clearTimeout(requestTimer);
    requestTimer = setTimeout(() => {
      if (requested) cancelPlayback();
    }, 10000);
  }

  function start() {
    const id = videoId();
    if (!id) {
      cancelPlayback();
      return;
    }
    waitForPlayback();
    if (id !== loadedId || !loadedStarted) {
      loadedId = id;
      loadedStarted = false;
      waitingForTrack = true;
      player.loadVideoById(id);
    } else player.playVideo();
  }

  function connectionFailed(script) {
    if (sdkScript !== script) return;
    clearTimeout(connectTimer);
    script?.remove();
    sdkScript = undefined;
    if (player) {
      player.destroy();
      player = undefined;
    }
    ready = false;
    loadedStarted = false;
    cancelPlayback();
  }

  function prepare() {
    if (sdkScript || player) return;
    const script = document.createElement('script');
    sdkScript = script;
    const mount = () => {
      if (sdkScript !== script || player) return;
      const target = document.createElement('div');
      engine.replaceChildren(target);
      loadedId = videoId();
      const origin = /^https?:$/.test(location.protocol) ? { origin: location.origin } : {};
      player = new YT.Player(target, {
        width: 200,
        height: 200,
        videoId: loadedId,
        playerVars: { playsinline: 1, autoplay: 0, controls: 1, ...origin },
        events: {
          onReady(event) {
            if (sdkScript !== script) return;
            clearTimeout(connectTimer);
            ready = true;
            event.target.getIframe().tabIndex = -1;
            applyVolume();
            if (requested) start();
            else player.cueVideoById(loadedId);
          },
          onStateChange(event) {
            if (sdkScript !== script) return;
            const state = event.data;
            if (state === YT.PlayerState.PLAYING) {
              if (!requested && !playing) {
                player.pauseVideo();
                return;
              }
              clearTimeout(requestTimer);
              waitingForTrack = false;
              loadedStarted = true;
              requested = false;
              playing = true;
              clearInterval(progressTimer);
              progressTimer = setInterval(syncTimeline, 350);
              syncTimeline();
            } else if (state === YT.PlayerState.ENDED) {
              if (!playing || waitingForTrack) return;
              playing = false;
              clearInterval(progressTimer);
              if (repeatOne) {
                requested = true;
                drawTimeline(0, trackLength);
                drawTransport();
                waitForPlayback();
                player.seekTo(0, true);
                player.playVideo();
              } else moveTrack(1);
              return;
            } else if (state === YT.PlayerState.PAUSED) {
              if (requested) return;
              playing = false;
              clearInterval(progressTimer);
              syncTimeline();
            } else return;
            drawTransport();
          },
          onAutoplayBlocked() {
            if (sdkScript !== script || !requested) return;
            cancelPlayback();
          },
          onError() {
            if (sdkScript !== script || !requested && !playing) return;
            loadedId = undefined;
            loadedStarted = false;
            cancelPlayback();
          }
        }
      });
      const iframe = player.getIframe();
      if (iframe) iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    };
    connectTimer = setTimeout(() => connectionFailed(script), 12000);
    if (window.YT?.Player) {
      mount();
      return;
    }
    window.onYouTubeIframeAPIReady = mount;
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => connectionFailed(script);
    document.head.append(script);
  }

  function selectTrack(index) {
    if (index === selected && (requested || playing)) return;
    if (index !== selected) {
      selected = index;
      playing = false;
      waitingForTrack = true;
      clearInterval(progressTimer);
      drawSelection();
      drawTimeline();
    }
    requested = true;
    drawTransport();
    if (ready) start();
    else prepare();
  }

  function pausePlayback() {
    requested = false;
    playing = false;
    clearTimeout(requestTimer);
    clearInterval(progressTimer);
    syncTimeline();
    if (ready) player.pauseVideo();
    drawTransport();
  }

  function togglePlayback() {
    if (requested || playing) pausePlayback();
    else selectTrack(selected);
  }

  function moveTrack(offset) {
    selectTrack((selected + offset + tracks.length) % tracks.length);
  }

  panel.querySelector('[data-prev]').addEventListener('click', () => moveTrack(-1));
  panel.querySelector('[data-next]').addEventListener('click', () => moveTrack(1));
  play.addEventListener('click', togglePlayback);
  repeat.addEventListener('click', () => {
    repeatOne = !repeatOne;
    repeat.setAttribute('aria-pressed', String(repeatOne));
  });
  seek.addEventListener('input', () => {
    if (seek.disabled) return;
    const position = Number(seek.value) / 100 * trackLength;
    player.seekTo(position, true);
    drawTimeline(position, trackLength);
  });
  volume.addEventListener('input', () => setVolume(Number(volume.value)));
  volume.addEventListener('wheel', event => {
    if (event.ctrlKey || !event.deltaY) return;
    event.preventDefault();
    setVolume(Number(volume.value) + (event.deltaY < 0 ? 5 : -5));
  }, { passive: false });
  mute.addEventListener('click', () => {
    muted = !muted;
    applyVolume();
    drawVolume();
  });
  document.addEventListener('visibilitychange', drawTransport);

  drawSelection();
  drawTimeline();
  drawVolume();
  drawTransport();
})();
