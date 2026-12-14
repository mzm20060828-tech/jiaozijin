(() => {
  const parentOrigin = location.protocol === 'file:' ? '*' : location.origin;
  function signal(action) {
    try {
      if (window.parent.playSession) {
        window.parent.playSession.signal(action);
        return;
      }
    } catch {
      // Local file URLs can be isolated even when both pages are local.
    }
    window.parent.postMessage({ type: 'jiaozijin-soundtrack', action }, parentOrigin);
  }

  window.gameSoundtrack = { signal };
  for (const gesture of ['pointerup', 'keydown']) {
    document.addEventListener(gesture, () => signal('gesture'), true);
  }
})();
