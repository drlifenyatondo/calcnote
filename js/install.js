const DISMISS_KEY = 'calcnote_install_dismissed_v1';

export function initInstallBanner() {
  // 1. Do not show if already installed as standalone PWA
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (isStandalone) return;

  // 2. Do not show if user already dismissed it recently (within 7 days)
  const dismissedAt = parseInt(localStorage.getItem(DISMISS_KEY) || '0', 10);
  if (dismissedAt && Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) {
    return;
  }

  let deferredPrompt = null;

  // Detect iOS Safari
  const ua = window.navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

  // Build Banner Element (Disguised as CalcNote offline shortcut)
  const banner = document.createElement('div');
  banner.id = 'pwa-install-banner';
  banner.className = 'install-banner hidden';

  function dismissBanner() {
    banner.classList.add('hidden');
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  }

  // Android / Chrome / Edge native install prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    banner.innerHTML = '';
    const textWrap = document.createElement('div');
    textWrap.className = 'install-text';

    const title = document.createElement('strong');
    title.textContent = 'Save CalcNote Offline';

    const desc = document.createElement('span');
    desc.textContent = 'Add to your home screen for quick, zero-data access.';

    textWrap.appendChild(title);
    textWrap.appendChild(desc);

    const actions = document.createElement('div');
    actions.className = 'install-actions';

    const installBtn = document.createElement('button');
    installBtn.type = 'button';
    installBtn.className = 'install-cta-btn';
    installBtn.textContent = 'Install';
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') {
        banner.classList.add('hidden');
      }
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'install-close-btn';
    closeBtn.setAttribute('aria-label', 'Dismiss');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', dismissBanner);

    actions.appendChild(installBtn);
    actions.appendChild(closeBtn);

    banner.appendChild(textWrap);
    banner.appendChild(actions);
    banner.classList.remove('hidden');
  });

  // Hide automatically once installed
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    banner.classList.add('hidden');
  });

  // iOS Safari manual instruction banner
  if (isIos && isSafari) {
    banner.innerHTML = '';
    const textWrap = document.createElement('div');
    textWrap.className = 'install-text';

    const title = document.createElement('strong');
    title.textContent = 'Save CalcNote to Home Screen';

    const desc = document.createElement('span');
    desc.textContent = 'Tap Share (⍐) at the bottom of Safari, then select "Add to Home Screen".';

    textWrap.appendChild(title);
    textWrap.appendChild(desc);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'install-close-btn';
    closeBtn.setAttribute('aria-label', 'Dismiss');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', dismissBanner);

    banner.appendChild(textWrap);
    banner.appendChild(closeBtn);
    banner.classList.remove('hidden');
  }

  document.body.appendChild(banner);
}
