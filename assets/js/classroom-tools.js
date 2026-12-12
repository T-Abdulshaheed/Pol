/* =========================================================================
   5. MULTI-CLASS & ROSTER MANAGEMENT (TOOL 1)
========================================================================= */
let classModalMode = 'add';

function openAddClassModal() {
  if (!window.__isProAccount && appState.classes.length >= 1) {
    showToast('لە وەشانی خۆڕاییدا تەنها ١ پۆل ڕێگەپێدراوە — بۆ پۆلی زیاتر هەژمارەکەت چالاک بکە');
    switchTab('activate');
    return;
  }
  classModalMode = 'add';
  document.getElementById('class-modal-title').textContent = 'زیادکردنی پۆلی نوێ';
  const input = document.getElementById('class-modal-input');
  input.value = `پۆلی ${appState.classes.length + 1}`;
  document.getElementById('class-modal').classList.remove('hidden');
  input.focus();
  input.select();
}

function openRenameClassModal() {
  classModalMode = 'rename';
  const cls = getActiveClass();
  document.getElementById('class-modal-title').textContent = 'گۆڕینی ناوی پۆل';
  const input = document.getElementById('class-modal-input');
  input.value = cls.title;
  document.getElementById('class-modal').classList.remove('hidden');
  input.focus();
  input.select();
}

function closeClassModal() {
  document.getElementById('class-modal').classList.add('hidden');
}

function submitClassModal() {
  const input = document.getElementById('class-modal-input');
  const title = input.value.trim();
  if (!title) {
    showToast('تکایە ناوێک بۆ پۆلەکە بنووسە');
    return;
  }

  if (classModalMode === 'add') {
    const newCls = {
      id: 'cls_' + Math.random().toString(36).slice(2, 9),
      title,
      students: [],
      pickedIds: [],
      groups: [],
      groupCount: 4
    };
    appState.classes.push(newCls);
    appState.activeClassId = newCls.id;
    saveState();
    closeClassModal();
    refreshActiveClassViews();
    showToast(`پۆلی «${title}» زیاد کرا`);
  } else {
    const cls = getActiveClass();
    cls.title = title;
    saveState();
    closeClassModal();
    refreshActiveClassViews();
    showToast('ناوی پۆل نوێ کرایەوە');
  }
}

function switchClass(classId) {
  if (!classId || classId === appState.activeClassId) return;
  playUiClick('action');
  appState.activeClassId = classId;
  saveState();
  refreshActiveClassViews();
  showToast(`چوویتە ناو «${getActiveClass().title}»`);
}

function confirmDeleteCurrentClass() {
  if (appState.classes.length <= 1) {
    showToast('لانیکەم دەبێت یەک پۆل بمێنێتەوە');
    return;
  }
  const cls = getActiveClass();
  openConfirmModal(
    'سڕینەوەی پۆل',
    `دڵنیایت لە سڕینەوەی پۆلی «${cls.title}» لەگەڵ هەموو خاڵ و داتاکانی؟`,
    () => {
      appState.classes = appState.classes.filter(c => c.id !== cls.id);
      appState.activeClassId = appState.classes[0].id;
      saveState();
      refreshActiveClassViews();
      showToast('پۆلەکە سڕایەوە');
    }
  );
}

function renderRosterPanel() {
  const cls = getActiveClass();

  const pillsEl = document.getElementById('roster-class-pills');
  pillsEl.innerHTML = appState.classes.map(c => {
    const isActive = c.id === cls.id;
    return `
      <button onclick="switchClass('${escapeHtml(c.id)}');" class="smart-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border transition ${
        isActive
          ? 'bg-calm-teal text-white border-calm-teal shadow-sm'
          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
      }">
        ${escapeHtml(c.title)} <span class="opacity-80">(${c.students.length})</span>
      </button>
    `;
  }).join('');

  const textarea = document.getElementById('roster-textarea');
  textarea.value = cls.students.map(s => s.name).join('\n');
  updateRosterLineCount();

  const listEl = document.getElementById('roster-preview-list');
  document.getElementById('roster-badge-count').textContent = `${cls.students.length} کەس`;

  if (cls.students.length === 0) {
    listEl.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center text-calm-muted p-6">
        <div class="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3 text-slate-400">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
        </div>
        <div class="font-extrabold text-base text-calm-ink">هیچ قوتابییەک لەم پۆلەدا تۆمار نەکراوە</div>
        <div class="text-xs mt-1">ناوەکان لە خانەی لای ڕاست بنووسە و «پاشەکەوتکردنی لیست» دابگرە.</div>
      </div>
    `;
  } else {
    listEl.innerHTML = cls.students.map((stu, idx) => `
      <div class="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-slate-50/90 hover:bg-calm-tealSoft/30 border border-slate-200/70 transition">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-8 h-8 rounded-xl bg-calm-tealSoft text-calm-tealDark font-black text-xs flex items-center justify-center shrink-0">${idx + 1}</span>
          <span class="font-extrabold text-base text-calm-ink truncate">${escapeHtml(stu.name)}</span>
        </div>
        <span class="text-xs font-black px-3 py-1 rounded-xl bg-amber-100/90 text-amber-900 shrink-0">${stu.points} خاڵ</span>
      </div>
    `).join('');
  }
}

function updateRosterLineCount() {
  const raw = document.getElementById('roster-textarea').value;
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  document.getElementById('roster-line-count').textContent = lines.length;
}

document.getElementById('roster-textarea').addEventListener('input', updateRosterLineCount);

function saveRosterNames() {
  const cls = getActiveClass();
  const raw = document.getElementById('roster-textarea').value;
  let names = raw.split(/\r?\n/).map(n => n.trim()).filter(Boolean);
  if (!window.__isProAccount && names.length > 10) {
    names = names.slice(0, 10);
    document.getElementById('roster-textarea').value = names.join('\n');
    showToast('لە وەشانی خۆڕاییدا تەنها ١٠ قوتابی ڕێگەپێدراوە — بۆ زیاتر هەژمارەکەت چالاک بکە');
  }

  const existingPool = [...cls.students];
  const updatedStudents = names.map(name => {
    const matchIdx = existingPool.findIndex(s => s.name === name);
    if (matchIdx !== -1) {
      const matched = existingPool.splice(matchIdx, 1)[0];
      return { ...matched, name };
    }
    return createStudent(name, 0, 0);
  });

  const validIds = new Set(updatedStudents.map(s => s.id));
  cls.students = updatedStudents;
  cls.pickedIds = cls.pickedIds.filter(id => validIds.has(id));

  saveState();
  refreshActiveClassViews();
  showToast(`لیستی ${cls.title} بە ${updatedStudents.length} قوتابی پاشەکەوت کرا`);
}

function clearRosterNames() {
  const cls = getActiveClass();
  if (cls.students.length === 0 && !document.getElementById('roster-textarea').value.trim()) return;
  openConfirmModal(
    'پاککردنەوەی لیست',
    `دڵنیایت لە پاککردنەوەی هەموو ناوەکانی پۆلی «${cls.title}»؟`,
    () => {
      cls.students = [];
      cls.pickedIds = [];
      cls.groups = [];
      saveState();
      refreshActiveClassViews();
      showToast('لیست پاک کرایەوە');
    }
  );
}

function loadSampleNames() {
  const samples = [
    'ئارام کەریم', 'سارا محەمەد', 'دانا عەلی', 'لانا ئەحمەد',
    'بڕیار حەسەن', 'ژیار عومەر', 'کاروان قادر', 'نەرمین سەعید',
    'ڕێباز فایەق', 'تارا کەمال', 'هێمن جەمال', 'شنیار مەجید'
  ];
  document.getElementById('roster-textarea').value = samples.join('\n');
  updateRosterLineCount();
  showToast('لیستی نموونە دانرا؛ «پاشەکەوتکردنی لیست» دابگرە');
}


/* =========================================================================
   7. STUDENT POINTS SYSTEM (TOOL 3)
========================================================================= */
function renderPointsGrid() {
  const cls = getActiveClass();
  const grid = document.getElementById('points-grid');
  const sortBtn = document.getElementById('sort-points-btn');
  sortBtn.textContent = appState.sortPointsDesc ? 'ڕیزکردنی ئاسایی (لیست)' : 'ڕیزکردن بەپێی خاڵ';

  if (cls.students.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-calm-muted font-bold">
        هیچ قوتابییەک نییە؛ سەرەتا لە بەشی «لیستی قوتابییان» ناوەکان تۆمار بکە.
      </div>
    `;
    return;
  }

  const list = [...cls.students];
  if (appState.sortPointsDesc) {
    list.sort((a, b) => (b.points || 0) - (a.points || 0));
  }

  const maxPts = Math.max(...cls.students.map(s => Number(s.points) || 0));

  grid.innerHTML = list.map(stu => {
    const isTop = maxPts > 0 && Number(stu.points) === maxPts;
    return `
      <div class="rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 transition ${
        isTop
          ? 'bg-gradient-to-b from-amber-50/90 to-white border-amber-400 shadow-md shadow-amber-500/10'
          : 'bg-white border-slate-200/80 hover:border-calm-teal/40 shadow-xs'
      }">
        <div class="flex items-start justify-between gap-2">
          <div class="font-black text-lg sm:text-xl text-calm-ink leading-snug break-words">
            ${escapeHtml(stu.name)}
          </div>
          ${isTop ? '<span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-black text-xs shrink-0">★ پێشەنگ</span>' : ''}
        </div>

        <div class="flex items-center justify-between gap-2 pt-1">
          <button onclick="changeStudentPoints('${escapeHtml(stu.id)}', -1);" class="smart-btn w-12 h-12 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-black text-2xl flex items-center justify-center shrink-0" title="کەمکردنەوەی خاڵ">
            −
          </button>

          <div class="text-center">
            <div class="text-3xl font-black text-calm-teal tabular-nums leading-none">${Number(stu.points) || 0}</div>
            <div class="text-[11px] font-bold text-calm-muted mt-1">خاڵ</div>
          </div>

          <button onclick="changeStudentPoints('${escapeHtml(stu.id)}', 1);" class="smart-btn w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 hover:opacity-95 text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-sm shadow-emerald-600/25" title="زیادکردنی خاڵ">
            +
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function changeStudentPoints(studentId, delta) {
  const cls = getActiveClass();
  const stu = cls.students.find(s => s.id === studentId);
  if (!stu) return;
  stu.points = (Number(stu.points) || 0) + delta;
  if (delta > 0) {
    stu.participations = (Number(stu.participations) || 0) + 1;
    playTone(740, 0.08, 'triangle', 0.1, 0);
  } else {
    playTone(360, 0.08, 'sine', 0.09, 0);
  }
  saveState();
  updateHeaderClassUI();
  renderPointsGrid();
  renderHomeDashboard();
}

function toggleSortPoints() {
  appState.sortPointsDesc = !appState.sortPointsDesc;
  saveState();
  renderPointsGrid();
}

function resetClassPoints() {
  const cls = getActiveClass();
  if (cls.students.length === 0) return;
  openConfirmModal(
    'سفرکردنەوەی خاڵەکان',
    `دڵنیایت لە سفرکردنەوەی خاڵی هەموو قوتابییانی پۆلی «${cls.title}»؟`,
    () => {
      cls.students.forEach(s => {
        s.points = 0;
        s.participations = 0;
      });
      saveState();
      updateHeaderClassUI();
      renderPointsGrid();
      renderHomeDashboard();
      showToast('خاڵەکانی ئەم پۆلە سفر کرانەوە');
    }
  );
}


/* =========================================================================
   9. RANDOM COLORED GROUPS (TOOL 5)
========================================================================= */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateRandomGroups() {
  const cls = getActiveClass();
  const countSelect = document.getElementById('group-count-select');
  let numGroups = Math.max(2, Math.min(8, Number(countSelect.value) || 4));
  if (!window.__isProAccount && numGroups > 2) {
    numGroups = 2;
    countSelect.value = '2';
    showToast('لە وەشانی خۆڕاییدا تەنها ٢ گرووپ ڕێگەپێدراوە — بۆ زیاتر هەژمارەکەت چالاک بکە');
  }
  cls.groupCount = numGroups;

  if (cls.students.length === 0) {
    cls.groups = [];
    saveState();
    renderGroupsGrid();
    showToast('هیچ قوتابییەک لەم پۆلەدا نییە');
    return;
  }

  const shuffled = shuffleArray(cls.students);
  const buckets = Array.from({ length: numGroups }, () => []);
  shuffled.forEach((student, idx) => {
    buckets[idx % numGroups].push(student.name);
  });

  cls.groups = buckets;
  saveState();
  renderGroupsGrid();
  renderHomeDashboard();
  showToast(`قوتابییان بەسەر ${numGroups} گرووپدا دابەش کران`);
}

function awardPointToGroup(groupIdx) {
  const cls = getActiveClass();
  const members = cls.groups && cls.groups[groupIdx];
  if (!Array.isArray(members) || members.length === 0) return;

  const memberNames = new Set(members);
  cls.students.forEach(s => {
    if (memberNames.has(s.name)) {
      s.points = (Number(s.points) || 0) + 1;
      s.participations = (Number(s.participations) || 0) + 1;
    }
  });

  saveState();
  playUiClick('success');
  renderPointsGrid();
  renderHomeDashboard();
  const theme = GROUP_THEMES[groupIdx % GROUP_THEMES.length];
  showToast(`+١ خاڵ درا بە هەموو ئەندامانی ${theme.name}`);
}

function renderGroupsGrid() {
  const cls = getActiveClass();
  const grid = document.getElementById('groups-grid');
  const select = document.getElementById('group-count-select');
  const totalBadge = document.getElementById('groups-total-badge');
  const staleNotice = document.getElementById('groups-stale-notice');

  if (cls.groupCount) {
    select.value = String(cls.groupCount);
  }

  totalBadge.textContent = `${cls.students.length} قوتابی`;

  if (cls.students.length === 0) {
    staleNotice.classList.add('hidden');
    grid.className = 'flex-1 min-h-0 overflow-y-auto pt-4 pb-2 grid grid-cols-1 gap-3.5 auto-rows-max';
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-calm-muted font-bold">
        سەرەتا ناوی قوتابییان لە بەشی «لیستی قوتابییان» زیاد بکە.
      </div>
    `;
    return;
  }

  if (!Array.isArray(cls.groups) || cls.groups.length === 0) {
    staleNotice.classList.add('hidden');
    grid.className = 'flex-1 min-h-0 overflow-y-auto pt-4 pb-2 grid grid-cols-1 gap-3.5 auto-rows-max';
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-calm-muted font-bold">
        دوگمەی «دابەشکردنی هەڕەمەکی» دابگرە بۆ دابەشکردنی هەموو قوتابییان.
      </div>
    `;
    return;
  }

  const groupedTotal = cls.groups.reduce((acc, g) => acc + g.length, 0);
  staleNotice.classList.toggle('hidden', groupedTotal === cls.students.length);

  const gCount = cls.groups.length;
  const colClasses =
    gCount === 2 ? 'grid-cols-1 md:grid-cols-2' :
    gCount === 3 ? 'grid-cols-1 md:grid-cols-3' :
    'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4';

  grid.className = `flex-1 min-h-0 overflow-y-auto pt-4 pb-2 grid ${colClasses} gap-3.5 auto-rows-max`;

  const useTwoColMembers = gCount <= 2;

  grid.innerHTML = cls.groups.map((members, idx) => {
    const theme = GROUP_THEMES[idx % GROUP_THEMES.length];
    return `
      <div class="rounded-2xl border-2 ${theme.border} ${theme.bg} p-4 flex flex-col shadow-xs">
        <div class="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-black/10">
          <span class="px-3 py-1 rounded-xl ${theme.badge} font-black text-sm shadow-2xs">${theme.name}</span>
          <div class="flex items-center gap-1.5">
            <span class="text-xs font-black ${theme.text}">${members.length} کەس</span>
            <button onclick="awardPointToGroup(${idx});" class="smart-btn px-2.5 py-0.5 rounded-lg bg-white hover:bg-white/90 border border-black/10 text-xs font-black ${theme.text}" title="زیادکردنی خاڵێک بۆ هەموو گرووپەکە">+١</button>
          </div>
        </div>
        <ul class="${useTwoColMembers ? 'grid grid-cols-1 sm:grid-cols-2 gap-2' : 'space-y-2'}">
          ${members.map((m, mIdx) => `
            <li class="flex items-center gap-2 bg-white/95 px-3 py-2 rounded-xl font-extrabold text-sm sm:text-base ${theme.text} shadow-2xs border border-black/5">
              <span class="text-xs opacity-60 font-black shrink-0">${mIdx + 1}.</span>
              <span class="break-words">${escapeHtml(m)}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `;
  }).join('');
}
