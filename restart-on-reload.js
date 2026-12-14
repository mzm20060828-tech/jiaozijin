(() => {
  const [navigation] = performance.getEntriesByType('navigation');
  if (window.top !== window) return;
  const script = document.currentScript;
  if (navigation?.type === 'reload') {
    location.replace(new URL('index.html', script.src));
  } else if (script.hasAttribute('data-play-session')) {
    location.replace(new URL('play.html' + location.search, script.src));
  }
})();
