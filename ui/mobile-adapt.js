(() => {
  const isTouchDevice = () =>
    matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;

  const isMobilePortrait = () =>
    isTouchDevice() && window.innerHeight > window.innerWidth && window.innerWidth < 900;

  const dismissedKey = 'jiaozijin_portrait_dismissed';
  let dismissed = false;
  try { dismissed = sessionStorage.getItem(dismissedKey) === '1'; } catch {}

  const promptEl = document.createElement('div');
  promptEl.className = 'mobile-landscape-prompt';
  promptEl.setAttribute('role', 'dialog');
  promptEl.setAttribute('aria-label', '横屏游玩提示');
  promptEl.innerHTML = `
    <div class="mobile-landscape-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <rect x="6" y="3" width="12" height="18" rx="2"></rect>
        <line x1="11" y1="18" x2="13" y2="18"></line>
      </svg>
    </div>
    <h2 class="mobile-landscape-title">建议横屏游玩</h2>
    <p class="mobile-landscape-desc">本作品为 16:9 横屏沉浸式互动体验，旋转手机至横屏即可获得与测试版 App 一致的完整画面。</p>
    <div class="mobile-landscape-actions">
      <button type="button" class="mobile-landscape-btn" data-action="landscape">一键全屏横屏</button>
      <button type="button" class="mobile-landscape-btn secondary" data-action="dismiss">先以当前方向继续</button>
    </div>
  `;

  const fsBtn = document.createElement('button');
  fsBtn.type = 'button';
  fsBtn.className = 'mobile-fs-toggle';
  fsBtn.textContent = '全屏';
  fsBtn.setAttribute('aria-label', '切换全屏');

  async function enterLandscapeFullscreen() {
    try {
      const root = document.documentElement;
      if (!document.fullscreenElement && root.requestFullscreen) {
        await root.requestFullscreen();
      } else if (!document.webkitFullscreenElement && root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      }
    } catch {}
    try {
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape');
      }
    } catch {}
    updateUI();
  }

  function updateUI() {
    const showPrompt = isMobilePortrait() && !dismissed;
    promptEl.classList.toggle('is-visible', showPrompt);

    const canFs = Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
    const inFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    fsBtn.classList.toggle('is-available', isTouchDevice() && canFs && !inFs && !showPrompt);
  }

  promptEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'landscape') {
      enterLandscapeFullscreen();
    } else if (btn.dataset.action === 'dismiss') {
      dismissed = true;
      try { sessionStorage.setItem(dismissedKey, '1'); } catch {}
      updateUI();
    }
  });

  fsBtn.addEventListener('click', () => enterLandscapeFullscreen());

  function mount() {
    if (!document.body) return;
    document.body.append(promptEl, fsBtn);
    updateUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
  window.addEventListener('resize', updateUI);
  window.addEventListener('orientationchange', () => setTimeout(updateUI, 120));
  document.addEventListener('fullscreenchange', updateUI);
})();
