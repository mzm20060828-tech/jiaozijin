(() => {
  const game = document.querySelector('#game');
  const music = document.querySelector('#soundtrack');
  const gameOrigin = location.protocol === 'file:' ? 'null' : location.origin;
  const archiveVolume = .58;
  const storyVolume = .10;
  let stage = 'silent';
  let fadeFrame;
  let targetVolume = 0;
  let fadeDuration = 0;
  let playingRequest;
  music.volume = 0;

  function fadeToTarget() {
    cancelAnimationFrame(fadeFrame);
    const initialVolume = music.volume;
    const startTime = performance.now();
    function update(time) {
      const progress = Math.min(1, (time - startTime) / fadeDuration);
      const eased = progress * progress * (3 - 2 * progress);
      music.volume = initialVolume + (targetVolume - initialVolume) * eased;
      if (progress < 1) fadeFrame = requestAnimationFrame(update);
    }
    fadeFrame = requestAnimationFrame(update);
  }

  function play() {
    if (playingRequest) return;
    if (!music.paused) {
      if (stage !== 'silent') fadeToTarget();
      return;
    }
    playingRequest = music.play().then(() => {
      if (stage !== 'silent') fadeToTarget();
    }).catch(() => {
      // A blocked autoplay request is retried on the next game gesture.
    }).finally(() => { playingRequest = null; });
  }

  function signal(action) {
    if (action === 'gesture') {
      if (stage !== 'silent' && music.paused) play();
      return;
    }
    if (action === 'opening' && stage === 'silent') {
      stage = 'archive';
      targetVolume = archiveVolume;
      fadeDuration = 2400;
      music.currentTime = 0;
      play();
    } else if (action === 'story' && stage !== 'story') {
      const fromSilent = stage === 'silent';
      stage = 'story';
      targetVolume = storyVolume;
      fadeDuration = fromSilent ? 1300 : 1000;
      play();
    }
  }

  window.playSession = { signal };
  window.addEventListener('message', event => {
    if (event.source !== game.contentWindow || event.origin !== gameOrigin) return;
    if (event.data?.type === 'jiaozijin-soundtrack') signal(event.data.action);
  });
  window.addEventListener('pageshow', () => signal('gesture'));
  game.src = './档案袋动效-翻页版/档案袋动效-翻页版/index.html' + location.search;
})();
