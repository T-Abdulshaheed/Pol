/* =========================================================================
   4. TAB NAVIGATION & HEADER SYNC
========================================================================= */
const TAB_TITLES = {
  home: 'پەڕەی سەرەکی',
  roster: 'لیستی قوتابییان',
  wheel: 'چەرخی هەڵبژاردن',
  points: 'خاڵی قوتابییان',
  noise: 'پێوەری دەنگەدەنگ',
  groups: 'گرووپەکان',
  timer: 'کاتژمێری چالاکی',
  star: 'ئەستێرەی وانە',
  posts: 'پۆستە ڕۆژانەکان',
  arena: 'مەیدانی پێشبڕکێ',
  feedback: 'فیدباک',
  activate: 'چالاککردن'
};

function openNavDrawer() {
  const backdrop = document.getElementById('nav-drawer-backdrop');
  const drawer = document.getElementById('nav-drawer');
  if (!backdrop || !drawer) return;
  backdrop.classList.remove('hidden');
  requestAnimationFrame(() => {
    backdrop.classList.remove('opacity-0');
    drawer.classList.remove('drawer-closed');
  });
}

function closeNavDrawer() {
  const backdrop = document.getElementById('nav-drawer-backdrop');
  const drawer = document.getElementById('nav-drawer');
  if (!backdrop || !drawer) return;
  drawer.classList.add('drawer-closed');
  backdrop.classList.add('opacity-0');
  setTimeout(() => {
    if (drawer.classList.contains('drawer-closed')) {
      backdrop.classList.add('hidden');
    }
  }, 240);
}

const FREE_ALLOWED_TABS = new Set(['roster', 'points', 'groups', 'activate']);

window.__isProAccount = true; // Updated dynamically by firebase-sync.js

function applyFreemiumNavUI(isPro) {
  window.__isProAccount = Boolean(isPro);
  const banner = document.getElementById('free-activation-banner');
  const navActWrap = document.getElementById('nav-activate-wrap');
  if (banner) banner.classList.toggle('hidden', Boolean(isPro));
  if (navActWrap) navActWrap.classList.toggle('hidden', Boolean(isPro));

  // Add subtle lock style on locked nav drawer items
  document.querySelectorAll('.nav-tab[data-tab]').forEach(btn => {
    const t = btn.dataset.tab;
    const locked = !isPro && !FREE_ALLOWED_TABS.has(t);
    btn.classList.toggle('opacity-55', locked);
  });

  // Restrict group count dropdown options > 2 when on Free Tier
  const grpSel = document.getElementById('group-count-select');
  if (grpSel) {
    Array.from(grpSel.options).forEach(opt => {
      const val = Number(opt.value);
      opt.disabled = !isPro && val > 2;
    });
    if (!isPro && Number(grpSel.value) > 2) {
      grpSel.value = '2';
    }
  }

  // If currently on a locked tab while not Pro, move to roster
  if (!isPro && typeof appState !== 'undefined' && !FREE_ALLOWED_TABS.has(appState.activeTab)) {
    switchTab('roster');
  }
}
window.applyFreemiumNavUI = applyFreemiumNavUI;

function switchTab(tabName) {
  if (!TAB_TITLES[tabName]) tabName = window.__isProAccount ? 'home' : 'roster';
  if (tabName === 'posts' && currentAppLang !== 'ckb') tabName = window.__isProAccount ? 'home' : 'roster';
  if (!window.__isProAccount && !FREE_ALLOWED_TABS.has(tabName)) {
    showToast('ئەم بەشە تەنها بۆ هەژماری چالاککراوە — تکایە هەژمارەکەت چالاک بکە');
    tabName = 'activate';
  }
  appState.activeTab = tabName;
  saveState();

  const headerTitle = document.getElementById('header-active-title');
  if (headerTitle) {
    headerTitle.textContent = TAB_TITLES[tabName];
  }

  document.querySelectorAll('.nav-tab').forEach(btn => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('nav-tab-active', active);
  });

  const directMobileTabs = new Set(['home', 'wheel', 'points', 'timer']);
  document.querySelectorAll('.mobile-nav-item').forEach(btn => {
    const mTab = btn.dataset.mobileTab;
    const isActive = directMobileTabs.has(tabName) ? mTab === tabName : mTab === 'more';
    btn.classList.toggle('mobile-nav-active', isActive);
  });

  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === 'panel-' + tabName);
  });

  if (tabName === 'home') {
    renderHomeDashboard();
  } else if (tabName === 'wheel') {
    requestAnimationFrame(() => resizeAndDrawWheel());
  } else if (tabName === 'points') {
    renderPointsGrid();
  } else if (tabName === 'groups') {
    renderGroupsGrid();
  } else if (tabName === 'star') {
    syncCertificateFormWithClass();
    renderStarCertificatePreview();
  } else if (tabName === 'arena') {
    requestAnimationFrame(() => ensureArenaLoaded());
  }
}

const ARENA_PAGE_URL = './arena.html';
let __arenaLoaded = false;

function syncArenaLanguage() {
  const iframe = document.getElementById('arena-iframe');
  if (!__arenaLoaded || !iframe || !iframe.contentWindow) return;
  try {
    iframe.contentWindow.postMessage({ type: 'arena-set-lang', lang: currentAppLang }, '*');
  } catch (err) {}
}

function ensureArenaLoaded() {
  const iframe = document.getElementById('arena-iframe');
  if (!iframe) return;
  if (!__arenaLoaded) {
    iframe.onload = () => {
      syncArenaLanguage();
    };
    iframe.src = ARENA_PAGE_URL;
    __arenaLoaded = true;
  } else {
    syncArenaLanguage();
    try {
      if (iframe.contentWindow) {
        iframe.contentWindow.dispatchEvent(new Event('resize'));
      }
    } catch (err) {}
  }
}

function unloadArenaIframe() {
  const iframe = document.getElementById('arena-iframe');
  if (iframe) {
    iframe.removeAttribute('src');
    iframe.removeAttribute('srcdoc');
  }
  __arenaLoaded = false;
}

window.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'arena-saved') {
    if (!__suppressCloudSync && typeof window.__onLocalStateChanged === 'function') {
      window.__onLocalStateChanged();
    }
  }
});

function updateHeaderClassUI() {
  const select = document.getElementById('header-class-select');
  select.innerHTML = appState.classes.map(c =>
    `<option value="${escapeHtml(c.id)}" ${c.id === appState.activeClassId ? 'selected' : ''}>${escapeHtml(c.title)}</option>`
  ).join('');

  const activeCls = getActiveClass();
  document.getElementById('header-student-count').textContent = `${activeCls.students.length} قوتابی`;
}

function refreshActiveClassViews() {
  updateHeaderClassUI();
  renderRosterPanel();
  renderWheelPanel();
  renderPointsGrid();
  renderGroupsGrid();
  syncCertificateFormWithClass();
  renderStarCertificatePreview();
  renderHomeDashboard();
}
