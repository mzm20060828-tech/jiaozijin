const sceneMotion = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(0.23, 1, 0.32, 1)';
  let departure;

  function fade(element, from, to, duration, fill = 'none') {
    return element.animate([{ opacity: from }, { opacity: to }], {
      duration: reduced.matches ? Math.min(100, duration) : duration,
      easing,
      fill
    });
  }

  function navigate(element, destination, replace = false) {
    if (departure) return;
    const go = () => {
      if (replace) window.location.replace(destination);
      else window.location.assign(destination);
    };
    if (reduced.matches) {
      go();
      return;
    }
    departure = fade(element, 1, 0, 200, 'forwards');
    departure.finished.then(go, () => {});
  }

  window.addEventListener('pageshow', event => {
    if (!event.persisted || !departure) return;
    departure.cancel();
    departure = null;
  });

  return { fade, navigate };
})();
