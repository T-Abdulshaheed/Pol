/* =========================================================================
   4B. HOME DASHBOARD, TEACHER PROFILE & CLASS REPORTS
========================================================================= */
const PROFILE_AVATARS = ['👨‍🏫', '👩‍🏫', '🎓', '📚', '✏️', '🌟', '🏛️'];
let selectedProfileAvatar = '👨‍🏫';
let currentReportScope = 'active';

function updateHomeNoiseBadge(isActive) {
  const badge = document.getElementById('home-card-noise-badge');
  if (!badge) return;
  if (isActive) {
    badge.textContent = 'چالاک';
    badge.className = 'px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-black shrink-0';
  } else {
    badge.textContent = 'ئامادە';
    badge.className = 'px-2 py-0.5 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-black shrink-0';
  }
}

function updateHomeWheelCard() {
  const cls = getActiveClass();
  if (!cls) return;
  const total = cls.students.length;
  const avail = getAvailableWheelStudents(cls).length;
  const badge = document.getElementById('home-card-wheel-badge');
  if (badge) badge.textContent = `${avail} / ${total}`;
}

function renderHomeDashboard() {
  if (!appState || !Array.isArray(appState.classes) || appState.classes.length === 0) return;
  const cls = getActiveClass();
  const prof = appState.profile || {};

  // 1. Teacher Profile Banner
  const avEl = document.getElementById('home-profile-avatar');
  const nameEl = document.getElementById('home-profile-name');
  const schoolEl = document.getElementById('home-profile-school');
  const subjectEl = document.getElementById('home-profile-subject');
  const noteEl = document.getElementById('home-profile-note');
  const dateEl = document.getElementById('home-today-date');

  if (avEl) avEl.textContent = prof.avatar || '👨‍🏫';
  if (nameEl) {
    const hasName = Boolean((prof.name || '').trim());
    nameEl.textContent = hasName ? prof.name.trim() : t('مامۆستا');
  }
  if (schoolEl) {
    const hasSchool = Boolean((prof.school || '').trim());
    schoolEl.textContent = hasSchool ? prof.school.trim() : t('قوتابخانەکەت زیاد بکە');
  }
  if (subjectEl) {
    const hasSubj = Boolean((prof.subject || '').trim());
    subjectEl.textContent = hasSubj ? prof.subject.trim() : t('وانە / پسپۆڕی');
  }
  if (noteEl) {
    const noteTxt = (prof.note || '').trim();
    noteEl.textContent = noteTxt;
    noteEl.classList.toggle('hidden', !noteTxt);
  }
  if (dateEl) {
    const locale = currentAppLang === 'en' ? 'en-GB' : 'ar-IQ';
    dateEl.textContent = new Date().toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  // 2. Global KPIs across all classes
  let totalStudents = 0;
  let totalPoints = 0;
  let totalParts = 0;
  appState.classes.forEach(c => {
    const stus = c.students || [];
    totalStudents += stus.length;
    stus.forEach(s => {
      totalPoints += Number(s.points) || 0;
      totalParts += Number(s.participations) || 0;
    });
  });

  const kpiClasses = document.getElementById('home-kpi-classes');
  const kpiStudents = document.getElementById('home-kpi-students');
  const kpiPoints = document.getElementById('home-kpi-points');
  const kpiParts = document.getElementById('home-kpi-parts');
  if (kpiClasses) kpiClasses.textContent = String(appState.classes.length);
  if (kpiStudents) kpiStudents.textContent = String(totalStudents);
  if (kpiPoints) kpiPoints.textContent = String(totalPoints);
  if (kpiParts) kpiParts.textContent = String(totalParts);

  // 3. Live Section Cards
  const activeChip = document.getElementById('home-active-class-chip');
  if (activeChip) activeChip.textContent = cls.title;

  const rosterBadge = document.getElementById('home-card-roster-badge');
  const rosterMeta = document.getElementById('home-card-roster-meta');
  if (rosterBadge) rosterBadge.textContent = `${cls.students.length} قوتابی`;
  if (rosterMeta) rosterMeta.textContent = `${appState.classes.length} پۆل • ${totalStudents} قوتابی`;

  updateHomeWheelCard();

  const activeClassPoints = cls.students.reduce((acc, s) => acc + (Number(s.points) || 0), 0);
  const sortedActive = [...cls.students].sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));
  const topStudent = sortedActive.length > 0 && (Number(sortedActive[0].points) || 0) > 0 ? sortedActive[0] : null;

  const ptsBadge = document.getElementById('home-card-points-badge');
  const ptsMeta = document.getElementById('home-card-points-meta');
  if (ptsBadge) ptsBadge.textContent = `${activeClassPoints} خاڵ`;
  if (ptsMeta) {
    ptsMeta.textContent = topStudent
      ? `پێشەنگ: ${topStudent.name} (${topStudent.points} خاڵ)`
      : 'هێشتا هیچ خاڵێک لەم پۆلەدا تۆمار نەکراوە.';
  }

  const grpBadge = document.getElementById('home-card-groups-badge');
  const grpMeta = document.getElementById('home-card-groups-meta');
  const activeGroupsCount = Array.isArray(cls.groups) ? cls.groups.length : 0;
  if (grpBadge) grpBadge.textContent = activeGroupsCount > 0 ? `${activeGroupsCount} گرووپ` : 'ئامادە';
  if (grpMeta) grpMeta.textContent = activeGroupsCount > 0 ? `${cls.students.length} قوتابی` : 'دابەشکردنی هەڕەمەکیی پۆل';

  const starMeta = document.getElementById('home-card-star-meta');
  if (starMeta) {
    starMeta.textContent = (appState.cert && appState.cert.name) || (topStudent ? topStudent.name : '—');
  }

  const postsBadge = document.getElementById('home-card-posts-badge');
  if (postsBadge && typeof window.__livePostsCount === 'number') {
    postsBadge.textContent = `${window.__livePostsCount} پۆست`;
  }

  // 4. Active Class Top 3 Podium
  const podiumClassEl = document.getElementById('home-podium-class-name');
  if (podiumClassEl) podiumClassEl.textContent = cls.title;

  const top3El = document.getElementById('home-top3-list');
  if (top3El) {
    const top3 = sortedActive.slice(0, 3);
    if (top3.length === 0) {
      top3El.innerHTML = `<div class="py-8 text-center text-xs sm:text-sm font-bold text-calm-muted">هیچ قوتابییەک لەم پۆلەدا تۆمار نەکراوە</div>`;
    } else {
      const medals = ['🥇', '🥈', '🥉'];
      const rowStyles = [
        'bg-gradient-to-l from-amber-50/95 to-white border-amber-300',
        'bg-slate-50/90 border-slate-200',
        'bg-orange-50/45 border-orange-200/80'
      ];
      top3El.innerHTML = top3.map((stu, idx) => `
        <div class="rounded-2xl border-2 ${rowStyles[idx] || 'bg-white border-slate-200'} px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-xl shrink-0" data-no-i18n="1">${medals[idx]}</span>
            <div class="min-w-0">
              <div class="font-black text-sm sm:text-base text-calm-ink truncate" data-no-i18n="1">${escapeHtml(stu.name)}</div>
              <div class="text-[11px] font-bold text-calm-muted">${Number(stu.participations) || 0} بەشداری</div>
            </div>
          </div>
          <span class="px-3 py-1 rounded-xl bg-calm-tealSoft text-calm-tealDark font-black text-xs sm:text-sm shrink-0">${Number(stu.points) || 0} خاڵ</span>
        </div>
      `).join('');
    }
  }

  // 5. All Classes Comparison
  const compEl = document.getElementById('home-classes-comparison');
  if (compEl) {
    const stats = appState.classes.map(c => {
      const stus = c.students || [];
      const pts = stus.reduce((acc, s) => acc + (Number(s.points) || 0), 0);
      const avg = stus.length > 0 ? (pts / stus.length).toFixed(1) : '0.0';
      return { cls: c, count: stus.length, pts, avg };
    });
    const maxClassPts = Math.max(1, ...stats.map(x => x.pts));

    compEl.innerHTML = stats.map(item => {
      const isCurrent = item.cls.id === cls.id;
      const pct = Math.round((item.pts / maxClassPts) * 100);
      return `
        <button type="button" onclick="switchClass('${escapeHtml(item.cls.id)}');"
          class="smart-btn w-full text-start rounded-2xl border-2 p-3.5 transition ${
            isCurrent
              ? 'border-calm-teal bg-calm-tealSoft/30 shadow-xs'
              : 'border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-calm-teal/40'
          }">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div class="flex items-center gap-2 min-w-0">
              <span class="font-black text-sm sm:text-base text-calm-ink truncate" data-no-i18n="1">${escapeHtml(item.cls.title)}</span>
              ${isCurrent ? '<span class="px-2 py-0.5 rounded-md bg-calm-teal text-white text-[10px] font-black shrink-0">پۆلی چالاک</span>' : ''}
            </div>
            <div class="flex items-center gap-2 text-xs font-extrabold shrink-0">
              <span class="text-calm-muted">${item.count} قوتابی</span>
              <span class="px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-black">${item.pts} خاڵ</span>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex-1 h-2 rounded-full bg-slate-200/85 overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-l from-calm-teal to-emerald-500 transition-all duration-300" style="width: ${item.pts > 0 ? Math.max(6, pct) : 0}%;"></div>
            </div>
            <span class="text-[11px] font-bold text-calm-muted shrink-0">تێکڕا: ${item.avg} خاڵ</span>
          </div>
        </button>
      `;
    }).join('');
  }
}

function renderProfileAvatarPicker() {
  const wrap = document.getElementById('profile-avatar-picker');
  if (!wrap) return;
  wrap.innerHTML = PROFILE_AVATARS.map(av => {
    const active = av === selectedProfileAvatar;
    return `
      <button type="button" onclick="selectProfileAvatar('${av}');"
        class="smart-btn w-11 h-11 rounded-2xl text-2xl flex items-center justify-center border-2 transition ${
          active
            ? 'border-calm-teal bg-calm-tealSoft scale-105 shadow-xs'
            : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
        }">${av}</button>
    `;
  }).join('');
}

function selectProfileAvatar(av) {
  playUiClick('action');
  selectedProfileAvatar = av;
  renderProfileAvatarPicker();
}

function openProfileModal() {
  const prof = appState.profile || {};
  selectedProfileAvatar = prof.avatar || '👨‍🏫';
  renderProfileAvatarPicker();
  document.getElementById('profile-name-input').value = prof.name || '';
  document.getElementById('profile-school-input').value = prof.school || '';
  document.getElementById('profile-subject-input').value = prof.subject || '';
  document.getElementById('profile-note-input').value = prof.note || '';
  document.getElementById('profile-sync-sig-checkbox').checked = prof.syncSignature !== false;
  document.getElementById('profile-modal').classList.remove('hidden');
  document.getElementById('profile-name-input').focus();
}

function closeProfileModal() {
  const modal = document.getElementById('profile-modal');
  if (modal) modal.classList.add('hidden');
}

function saveTeacherProfile(e) {
  if (e) e.preventDefault();
  const name = document.getElementById('profile-name-input').value.trim() || 'مامۆستا';
  const school = document.getElementById('profile-school-input').value.trim();
  const subject = document.getElementById('profile-subject-input').value.trim();
  const note = document.getElementById('profile-note-input').value.trim();
  const syncSignature = document.getElementById('profile-sync-sig-checkbox').checked;

  appState.profile = {
    name,
    school,
    subject,
    note,
    avatar: selectedProfileAvatar,
    syncSignature
  };

  if (syncSignature) {
    appState.cert.signature = name;
    const sigEl = document.getElementById('cert-sig-input');
    if (sigEl) sigEl.value = name;
  }

  saveState();
  closeProfileModal();
  renderHomeDashboard();
  renderStarCertificatePreview();
  playUiClick('success');
  showToast('زانیارییەکانی مامۆستا پاشەکەوت کران ✓');
}

function setReportScope(scope) {
  currentReportScope = scope === 'all' ? 'all' : 'active';
  const actBtn = document.getElementById('report-scope-active-btn');
  const allBtn = document.getElementById('report-scope-all-btn');
  if (actBtn && allBtn) {
    const isAll = currentReportScope === 'all';
    actBtn.className = !isAll
      ? 'px-3 py-1.5 rounded-lg text-xs font-black bg-white text-calm-tealDark shadow-xs transition'
      : 'px-3 py-1.5 rounded-lg text-xs font-extrabold text-slate-600 hover:text-calm-ink transition';
    allBtn.className = isAll
      ? 'px-3 py-1.5 rounded-lg text-xs font-black bg-white text-calm-tealDark shadow-xs transition'
      : 'px-3 py-1.5 rounded-lg text-xs font-extrabold text-slate-600 hover:text-calm-ink transition';
  }
  renderFullReportContent();
}

function openReportModal(scope = 'active') {
  document.getElementById('report-modal').classList.remove('hidden');
  setReportScope(scope);
}

function closeReportModal() {
  const modal = document.getElementById('report-modal');
  if (modal) modal.classList.add('hidden');
}

function getPerformanceLabel(points, maxPts) {
  const p = Number(points) || 0;
  if (p <= 0) return { label: 'پێویستی بە هاندانە', cls: 'bg-slate-100 text-slate-600' };
  const ratio = maxPts > 0 ? p / maxPts : 0;
  if (ratio >= 0.75) return { label: 'نایاب', cls: 'bg-emerald-100 text-emerald-800' };
  if (ratio >= 0.45) return { label: 'زۆر باش', cls: 'bg-calm-tealSoft text-calm-tealDark' };
  return { label: 'باش', cls: 'bg-amber-100 text-amber-900' };
}

function renderFullReportContent() {
  const container = document.getElementById('report-printable-content');
  if (!container) return;

  const prof = appState.profile || {};
  const activeCls = getActiveClass();
  const isAll = currentReportScope === 'all';
  const targetClasses = isAll ? appState.classes : [activeCls];

  const rows = [];
  targetClasses.forEach(c => {
    (c.students || []).forEach(s => {
      rows.push({
        classTitle: c.title,
        name: s.name,
        points: Number(s.points) || 0,
        participations: Number(s.participations) || 0
      });
    });
  });

  rows.sort((a, b) => b.points - a.points || b.participations - a.participations);
  const totalStus = rows.length;
  const totalPts = rows.reduce((acc, r) => acc + r.points, 0);
  const totalParts = rows.reduce((acc, r) => acc + r.participations, 0);
  const avgPts = totalStus > 0 ? (totalPts / totalStus).toFixed(1) : '0.0';
  const maxPts = rows.length > 0 ? Math.max(...rows.map(r => r.points)) : 0;

  const locale = currentAppLang === 'en' ? 'en-GB' : 'ar-IQ';
  const todayStr = new Date().toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });

  container.innerHTML = `
    <div class="space-y-5">
      <!-- Official Report Header -->
      <div class="rounded-2xl border-2 border-calm-teal/25 bg-gradient-to-l from-calm-tealSoft/45 via-white to-calm-beige/40 p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="text-xs font-black text-calm-teal mb-1">پۆلەکەم</div>
            <h2 class="text-xl sm:text-2xl font-black text-calm-ink">${isAll ? 'ڕاپۆرتی گشتیی هەموو پۆلەکان' : 'ڕاپۆرتی فەرمیی پۆل'}</h2>
            ${!isAll ? `<div class="text-sm sm:text-base font-black text-calm-sienna mt-0.5" data-no-i18n="1">${escapeHtml(activeCls.title)}</div>` : ''}
          </div>
          <div class="text-xs font-bold text-slate-600 space-y-1">
            <div><span>مامۆستا:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(prof.name || t('مامۆستا'))}</strong></div>
            ${prof.school ? `<div><span>قوتابخانە:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(prof.school)}</strong></div>` : ''}
            ${prof.subject ? `<div><span>وانە:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(prof.subject)}</strong></div>` : ''}
            <div><span>ڕێکەوت:</span> <strong class="text-calm-ink" dir="ltr" data-no-i18n="1">${escapeHtml(todayStr)}</strong></div>
          </div>
        </div>
      </div>

      <!-- Summary Metrics -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">کۆی قوتابییان</div>
          <div class="text-2xl font-black text-calm-ink mt-0.5">${totalStus}</div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">کۆی خاڵەکان</div>
          <div class="text-2xl font-black text-calm-teal mt-0.5">${totalPts}</div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">تێکڕای خاڵ</div>
          <div class="text-2xl font-black text-amber-600 mt-0.5">${avgPts}</div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">کۆی بەشدارییەکان</div>
          <div class="text-2xl font-black text-emerald-600 mt-0.5">${totalParts}</div>
        </div>
      </div>

      <!-- Ranked Student Table -->
      <div class="rounded-2xl border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm border-collapse">
            <thead>
              <tr class="bg-calm-teal text-white text-xs sm:text-sm font-black">
                <th class="py-3 px-3 text-center w-16">ڕیزبەندی</th>
                <th class="py-3 px-3 text-start">ناوی قوتابی</th>
                ${isAll ? '<th class="py-3 px-3 text-start">پۆل</th>' : ''}
                <th class="py-3 px-3 text-center">خاڵەکان</th>
                <th class="py-3 px-3 text-center">بەشداری</th>
                <th class="py-3 px-3 text-center">ئاست</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.length === 0 ? `
                <tr>
                  <td colspan="${isAll ? 6 : 5}" class="py-8 text-center text-calm-muted font-bold">هیچ قوتابییەک لەم پۆلەدا تۆمار نەکراوە</td>
                </tr>
              ` : rows.map((r, idx) => {
                const perf = getPerformanceLabel(r.points, maxPts);
                return `
                  <tr class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}">
                    <td class="py-2.5 px-3 text-center font-black text-calm-muted tabular-nums">${idx + 1}</td>
                    <td class="py-2.5 px-3 font-extrabold text-calm-ink" data-no-i18n="1">${escapeHtml(r.name)}</td>
                    ${isAll ? `<td class="py-2.5 px-3 font-bold text-slate-600 text-xs" data-no-i18n="1">${escapeHtml(r.classTitle)}</td>` : ''}
                    <td class="py-2.5 px-3 text-center font-black text-calm-teal tabular-nums">${r.points}</td>
                    <td class="py-2.5 px-3 text-center font-bold text-slate-700 tabular-nums">${r.participations}</td>
                    <td class="py-2.5 px-3 text-center">
                      <span class="inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-black ${perf.cls}">${perf.label}</span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function printClassReport() {
  document.body.classList.add('printing-report');
  const cleanup = () => document.body.classList.remove('printing-report');
  window.addEventListener('afterprint', cleanup, { once: true });
  requestAnimationFrame(() => {
    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1000);
    }, 120);
  });
}

function exportClassReportCsv(scope = 'active') {
  const isAll = scope === 'all';
  const activeCls = getActiveClass();
  const targetClasses = isAll ? appState.classes : [activeCls];

  const rows = [];
  targetClasses.forEach(c => {
    (c.students || []).forEach(s => {
      rows.push({
        classTitle: c.title,
        name: s.name,
        points: Number(s.points) || 0,
        participations: Number(s.participations) || 0
      });
    });
  });

  rows.sort((a, b) => b.points - a.points || b.participations - a.participations);
  const maxPts = rows.length > 0 ? Math.max(...rows.map(r => r.points)) : 0;

  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = isAll
    ? [t('ڕیزبەندی'), t('ناوی قوتابی'), t('پۆل'), t('خاڵەکان'), t('بەشداری'), t('ئاست')]
    : [t('ڕیزبەندی'), t('ناوی قوتابی'), t('خاڵەکان'), t('بەشداری'), t('ئاست')];

  const lines = [headers.map(csvEsc).join(',')];
  rows.forEach((r, idx) => {
    const perf = t(getPerformanceLabel(r.points, maxPts).label);
    const cols = isAll
      ? [idx + 1, r.name, r.classTitle, r.points, r.participations, perf]
      : [idx + 1, r.name, r.points, r.participations, perf];
    lines.push(cols.map(csvEsc).join(','));
  });

  // UTF-8 BOM ensures Excel opens Kurdish/Arabic text cleanly
  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = isAll ? `polakam-all-classes-${dateTag}.csv` : `polakam-class-report-${dateTag}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('ڕاپۆرت بە فۆرماتی Excel (CSV) دابەزێنرا ✓');
}
