/* =========================================================================
   12. EMBEDDED PWA MANIFEST & OFFICIAL APP ICON
========================================================================= */
let deferredInstallPrompt = null;
let icon192Url = '';
let icon512Url = '';

function createAppIconSvgString() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#614B82" />
          <stop offset="100%" stop-color="#463480" />
        </linearGradient>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FDE68A" />
          <stop offset="55%" stop-color="#C89236" />
          <stop offset="100%" stop-color="#7E2E22" />
        </linearGradient>
      </defs>
      <rect x="16" y="16" width="480" height="480" rx="110" fill="url(#bgGrad)" />
      <rect x="30" y="30" width="452" height="452" rx="96" fill="none" stroke="#FDE68A" stroke-opacity="0.35" stroke-width="5" />
      <rect x="88" y="120" width="336" height="215" rx="26" fill="#FCF7EC" stroke="#7E2E22" stroke-width="10" />
      <rect x="110" y="142" width="292" height="171" rx="14" fill="#FFFFFF" />
      <path d="M206 335 L182 396 M306 335 L330 396 M158 396 H354" stroke="#FDE68A" stroke-width="14" stroke-linecap="round" />
      <circle cx="182" cy="228" r="52" fill="#FCF7EC" stroke="url(#goldGrad)" stroke-width="7" />
      <path d="M182 188 L193 211 L218 214.5 L200 232 L204.5 257 L182 245 L159.5 257 L164 232 L146 214.5 L171 211 Z" fill="url(#goldGrad)" />
      <rect x="256" y="182" width="120" height="18" rx="9" fill="#59449F" />
      <rect x="256" y="218" width="102" height="14" rx="7" fill="#94A3B8" />
      <rect x="256" y="248" width="114" height="14" rx="7" fill="#CBD5E1" />
    </svg>
  `.trim();
}

function svgToPngDataUrl(svgString, size) {
  return new Promise(resolve => {
    const fallback = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, size, size);
          resolve(canvas.toDataURL('image/png'));
        } catch (e) {
          resolve(fallback);
        }
      };
      img.onerror = () => resolve(fallback);
      img.src = fallback;
    } catch (e) {
      resolve(fallback);
    }
  });
}

async function initPwaSupport() {
  const svgStr = createAppIconSvgString();
  icon192Url = await svgToPngDataUrl(svgStr, 192);
  icon512Url = await svgToPngDataUrl(svgStr, 512);

  const favicon = document.getElementById('pwa-favicon');
  const appleIcon = document.getElementById('pwa-apple-icon');
  const modalIcon = document.getElementById('pwa-modal-icon');
  if (favicon) favicon.href = icon192Url;
  if (appleIcon) appleIcon.href = icon192Url;
  if (modalIcon) modalIcon.src = icon512Url;

  try {
    const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const manifestData = {
      name: 'پۆلەکەم',
      short_name: 'پۆلەکەم',
      description: 'پۆلەکەم بۆ تەختەی زیرەک بە زمانی کوردی - مامۆستا عبدالشهید',
      start_url: isHttp ? window.location.href.split('#')[0] : './',
      scope: './',
      display: 'standalone',
      orientation: 'landscape',
      dir: 'rtl',
      lang: 'ckb',
      theme_color: '#59449F',
      background_color: '#F8F7FA',
      icons: [
        { src: icon192Url, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        { src: icon512Url, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
      ]
    };

    const manifestBlob = new Blob([JSON.stringify(manifestData)], { type: 'application/manifest+json' });
    const manifestUrl = URL.createObjectURL(manifestBlob);
    const manifestLink = document.getElementById('pwa-manifest-link');
    if (manifestLink) manifestLink.href = manifestUrl;
  } catch (err) {
    // Ignore manifest errors in restricted preview frames
  }

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone) {
    document.getElementById('pwa-installed-banner').classList.remove('hidden');
    document.getElementById('pwa-install-label').textContent = 'ئەپ دامەزراوە';
  }
}

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById('pwa-direct-install-btn').classList.remove('hidden');
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  document.getElementById('pwa-install-label').textContent = 'ئەپ دامەزراوە';
  document.getElementById('pwa-installed-banner').classList.remove('hidden');
  closePwaModal();
  showToast('پۆلەکەم وەک ئەپڵیکەیشن دامەزرا!');
});

function handleInstallClick() {
  if (deferredInstallPrompt) {
    triggerDeferredInstall();
    return;
  }
  document.getElementById('pwa-modal').classList.remove('hidden');
}

async function triggerDeferredInstall() {
  if (!deferredInstallPrompt) return;
  try {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    closePwaModal();
  } catch (err) {
    document.getElementById('pwa-modal').classList.remove('hidden');
  }
}

function closePwaModal() {
  document.getElementById('pwa-modal').classList.add('hidden');
}

/* =========================================================================
   13. UTILITIES, KEYBOARD SHORTCUTS & INITIALIZATION
========================================================================= */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.getElementById('class-modal-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitClassModal();
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeClassModal();
    closeConfirmModal();
    closePwaModal();
    closeAuthModal();
    closeNavDrawer();
    closeLangMenus();
    if (!document.getElementById('cert-fullscreen-overlay').classList.contains('hidden')) {
      closeFullscreenCertificate();
    }
  }
});

window.addEventListener('resize', () => {
  if (appState.activeTab === 'wheel') {
    resizeAndDrawWheel();
  }
});

initAppI18n();

window.onload = function () {
  loadState();
  initNoiseSegments();
  initPwaSupport();
  updateSoundUI();
  updateFullscreenUI();
  updateTimerUI();
  refreshActiveClassViews();
  if (currentAppLang !== 'ckb') {
    syncCertDefaultsForLanguage('ckb', currentAppLang);
    renderStarCertificatePreview();
  }
  syncPostsVisibilityForLang(true);
  switchTab(appState.activeTab || 'home');
  translateSubtree(document.body);
  window.dispatchEvent(new Event('pol-app-ready'));
};
