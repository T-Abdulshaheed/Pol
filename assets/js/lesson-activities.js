/* =========================================================================
   6. SPIN WHEEL WITH UPRIGHT RADIAL TEXT & NO REPEATS (TOOL 2)
========================================================================= */
let wheelAngle = 0;
let isWheelSpinning = false;
let lastWheelWinnerId = null;
let currentWheelDpr = 1;

function getAvailableWheelStudents(cls) {
  const pickedSet = new Set(cls.pickedIds || []);
  return cls.students.filter(s => !pickedSet.has(s.id));
}

function renderWheelPanel() {
  const cls = getActiveClass();
  const total = cls.students.length;
  const available = getAvailableWheelStudents(cls);
  const pickedStudents = cls.students.filter(s => (cls.pickedIds || []).includes(s.id));

  document.getElementById('wheel-total-count').textContent = total;
  document.getElementById('wheel-remaining-count').textContent = available.length;
  document.getElementById('wheel-picked-badge').textContent = `${pickedStudents.length} کەس`;

  const spinBtn = document.getElementById('spin-wheel-btn');
  spinBtn.disabled = isWheelSpinning || available.length === 0;
  if (available.length === 0 && total > 0) {
    spinBtn.textContent = '✓ هەموو قوتابییان بەشدار بوون';
  } else {
    spinBtn.textContent = isWheelSpinning ? 'دەسووڕێتەوە...' : 'بسووڕێنە';
  }

  const pickedListEl = document.getElementById('wheel-picked-list');
  if (pickedStudents.length === 0) {
    pickedListEl.innerHTML = `<span class="text-xs sm:text-sm text-calm-muted font-semibold">هێشتا کەس هەڵنەبژێردراوە لەم گەڕەدا.</span>`;
  } else {
    pickedListEl.innerHTML = pickedStudents.map((s, idx) => `
      <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-calm-tealSoft text-calm-tealDark font-extrabold text-xs sm:text-sm border border-calm-teal/20">
        <span class="opacity-65">${idx + 1}.</span>
        <span>${escapeHtml(s.name)}</span>
      </span>
    `).join('');
  }

  resizeAndDrawWheel();
  if (typeof updateHomeWheelCard === 'function') updateHomeWheelCard();
}

function resizeAndDrawWheel() {
  const stage = document.getElementById('wheel-stage');
  const canvas = document.getElementById('wheel-canvas');
  if (!stage || !canvas) return;

  const rect = stage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const availSize = Math.max(190, Math.min(rect.width - 18, rect.height - 18));
  currentWheelDpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.style.width = `${availSize}px`;
  canvas.style.height = `${availSize}px`;
  canvas.width = Math.round(availSize * currentWheelDpr);
  canvas.height = Math.round(availSize * currentWheelDpr);

  drawWheel(canvas, currentWheelDpr);
}

/**
 * Draws slices and radial names from center toward outer edge.
 * Flips labels on the left half by 180 degrees so text is never upside-down.
 */
function drawWheel(canvas, dpr = 1) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(cx, cy) - 7 * dpr;

  ctx.clearRect(0, 0, w, h);

  const cls = getActiveClass();
  const items = getAvailableWheelStudents(cls);

  if (items.length === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#E5EAEB';
    ctx.fill();
    ctx.lineWidth = 5 * dpr;
    ctx.strokeStyle = '#9FB1B6';
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = `800 ${Math.max(14, Math.round(radius * 0.085))}px "Vazirmatn", "Noto Sans Arabic", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t(cls.students.length === 0 ? 'هیچ ناوێک نییە' : 'هەموویان بەشدار بوون'), cx, cy);
    return;
  }

  const sliceAngle = (Math.PI * 2) / items.length;

  for (let i = 0; i < items.length; i++) {
    const startA = wheelAngle + i * sliceAngle;
    const endA = startA + sliceAngle;
    const midA = startA + sliceAngle / 2;
    const color = WHEEL_COLORS[i % WHEEL_COLORS.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startA, endA);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    ctx.lineWidth = Math.max(2, 2.4 * dpr);
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // Upright radial text from center to rim
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(midA);

    const isLeftHalf = Math.cos(midA) < 0;
    const labelRadius = radius * 0.58;
    ctx.translate(labelRadius, 0);

    if (isLeftHalf) {
      ctx.rotate(Math.PI);
    }

    const fontSize = Math.max(
      11 * dpr,
      Math.min(20 * dpr, radius * 0.135, sliceAngle * radius * 0.56)
    );
    ctx.font = `800 ${fontSize}px "Vazirmatn", "Noto Sans Arabic", sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let label = items[i].name;
    const maxWidth = radius * 0.54;
    while (ctx.measureText(label).width > maxWidth && label.length > 2) {
      label = label.slice(0, -1);
    }
    if (label !== items[i].name) {
      label += '…';
    }

    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 3 * dpr;
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  // Refined outer ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 6 * dpr;
  ctx.strokeStyle = '#16252B';
  ctx.stroke();

  // Center hub
  const hubR = Math.max(20 * dpr, radius * 0.12);
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 4 * dpr;
  ctx.strokeStyle = '#1B5E63';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, hubR * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = '#1B5E63';
  ctx.fill();
}

function spinWheel() {
  if (isWheelSpinning) return;
  const cls = getActiveClass();
  const items = getAvailableWheelStudents(cls);
  if (items.length === 0) {
    showToast('هەموو قوتابییان بەشدار بوون؛ «لە سەرەتاوە دەستپێبکەوە» دابگرە');
    return;
  }

  ensureAudioContext();
  const canvas = document.getElementById('wheel-canvas');
  if (canvas.width === 0) resizeAndDrawWheel();

  isWheelSpinning = true;
  lastWheelWinnerId = null;
  document.getElementById('wheel-winner-actions').classList.add('hidden');
  document.getElementById('wheel-winner-name').textContent = 'دەسووڕێتەوە...';
  document.getElementById('spin-wheel-btn').disabled = true;
  document.getElementById('spin-wheel-btn').textContent = 'دەسووڕێتەوە...';

  const sliceAngle = (Math.PI * 2) / items.length;
  const extraSpins = 6 + Math.floor(Math.random() * 4);
  const randomOffset = Math.random() * Math.PI * 2;
  const startAngle = wheelAngle;
  const targetAngle = startAngle + extraSpins * Math.PI * 2 + randomOffset;
  const duration = 3600;
  const startTime = performance.now();

  let lastTickIndex = Math.floor(startAngle / sliceAngle);

  function step(now) {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    wheelAngle = startAngle + (targetAngle - startAngle) * eased;

    const currentTickIndex = Math.floor(wheelAngle / sliceAngle);
    if (currentTickIndex !== lastTickIndex) {
      lastTickIndex = currentTickIndex;
      playWheelTick();
    }

    drawWheel(canvas, currentWheelDpr);

    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      isWheelSpinning = false;
      const pointerAngle = (-Math.PI / 2 - wheelAngle) % (Math.PI * 2);
      const normalized = (pointerAngle + Math.PI * 2) % (Math.PI * 2);
      const winnerIdx = Math.floor(normalized / sliceAngle) % items.length;
      const winner = items[winnerIdx];

      lastWheelWinnerId = winner.id;
      cls.pickedIds.push(winner.id);
      winner.participations = (Number(winner.participations) || 0) + 1;
      saveState();

      document.getElementById('wheel-winner-name').textContent = winner.name;
      document.getElementById('wheel-winner-actions').classList.remove('hidden');
      playWinFanfare();
      renderWheelPanel();
    }
  }

  requestAnimationFrame(step);
}

function awardPointToWheelWinner() {
  if (!lastWheelWinnerId) return;
  const cls = getActiveClass();
  const stu = cls.students.find(s => s.id === lastWheelWinnerId);
  if (!stu) return;
  stu.points = (Number(stu.points) || 0) + 1;
  saveState();
  playUiClick('success');
  updateHeaderClassUI();
  renderPointsGrid();
  showToast(`+١ خاڵ درا بە ${stu.name} (کۆ: ${stu.points})`);
}

function resetWheelRound() {
  const cls = getActiveClass();
  cls.pickedIds = [];
  lastWheelWinnerId = null;
  document.getElementById('wheel-winner-name').textContent = 'ئامادەیە بۆ سووڕان';
  document.getElementById('wheel-winner-actions').classList.add('hidden');
  saveState();
  renderWheelPanel();
  showToast('گەڕی چەرخ لە سەرەتاوە دەستی پێکردەوە');
}


/* =========================================================================
   8. CLASSROOM NOISE METER WITH MICROPHONE (TOOL 4)
========================================================================= */
let micStream = null;
let micAudioCtx = null;
let micAnalyser = null;
let micRafId = null;
let noiseSensitivity = 1.5;
let currentNoiseLevel = 0;

function initNoiseSegments() {
  const container = document.getElementById('noise-segments');
  if (!container) return;
  container.innerHTML = Array.from({ length: 20 }, (_, i) =>
    `<div data-seg="${i}" class="rounded-md bg-slate-200/80 transition-colors duration-75"></div>`
  ).join('');
}

function updateNoiseSensitivity(val) {
  noiseSensitivity = Number(val) || 1.5;
  document.getElementById('noise-sensitivity-val').textContent = `${noiseSensitivity.toFixed(1)}x`;
}

function setManualNoiseLevel(pct) {
  document.getElementById('noise-demo-val').textContent = `${pct}%`;
  renderNoiseLevel(pct);
}

function renderNoiseLevel(rawPct) {
  const pct = Math.max(0, Math.min(100, Math.round(rawPct)));
  currentNoiseLevel = pct;

  const bar = document.getElementById('noise-bar-fill');
  const pctLabel = document.getElementById('noise-percent-label');
  const statusLabel = document.getElementById('noise-status-label');
  const statusDot = document.getElementById('noise-status-dot');
  const alertBanner = document.getElementById('noise-alert-banner');

  bar.style.width = `${pct}%`;
  pctLabel.textContent = `${pct}%`;

  if (pct >= 72) {
    bar.style.background = 'linear-gradient(90deg, #EAB308 0%, #DC2626 70%)';
    statusLabel.textContent = 'دەنگ زۆر بەرزە!';
    statusLabel.className = 'text-xl sm:text-2xl font-black text-red-600';
    statusDot.className = 'w-4 h-4 rounded-full bg-red-600 animate-ping';
    alertBanner.classList.remove('hidden');
  } else if (pct >= 42) {
    bar.style.background = 'linear-gradient(90deg, #16A34A 0%, #EAB308 80%)';
    statusLabel.textContent = 'دەنگی مامناوەند';
    statusLabel.className = 'text-xl sm:text-2xl font-black text-amber-600';
    statusDot.className = 'w-4 h-4 rounded-full bg-amber-500';
    alertBanner.classList.add('hidden');
  } else {
    bar.style.background = 'linear-gradient(90deg, #10B981 0%, #16A34A 100%)';
    statusLabel.textContent = 'هێواش و ئارام';
    statusLabel.className = 'text-xl sm:text-2xl font-black text-emerald-700';
    statusDot.className = 'w-4 h-4 rounded-full bg-emerald-500';
    alertBanner.classList.add('hidden');
  }

  const activeSegs = Math.round((pct / 100) * 20);
  document.querySelectorAll('#noise-segments [data-seg]').forEach((seg, idx) => {
    if (idx < activeSegs) {
      seg.style.backgroundColor = idx >= 14 ? '#DC2626' : idx >= 8 ? '#EAB308' : '#16A34A';
    } else {
      seg.style.backgroundColor = 'rgba(226, 232, 240, 0.85)';
    }
  });
}

async function toggleMicrophone() {
  playUiClick('action');
  if (micStream) {
    stopMicrophone();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('وێبگەڕ پشتگیریی مایکرۆفۆن ناکات؛ سلایدەری دەستی بەکاربهێنە');
    return;
  }

  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    micAudioCtx = new AudioCtx();
    const source = micAudioCtx.createMediaStreamSource(micStream);
    micAnalyser = micAudioCtx.createAnalyser();
    micAnalyser.fftSize = 256;
    source.connect(micAnalyser);

    const btn = document.getElementById('mic-toggle-btn');
    btn.textContent = 'ڕاگرتنی مایکرۆفۆن';
    btn.className = 'smart-btn px-6 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm sm:text-base shadow-md';

    const dataArray = new Uint8Array(micAnalyser.frequencyBinCount);

    function pollMic() {
      if (!micAnalyser) return;
      micAnalyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const avg = sum / dataArray.length;
      const levelPct = Math.min(100, (avg / 128) * 100 * noiseSensitivity);
      const smoothed = currentNoiseLevel * 0.55 + levelPct * 0.45;
      renderNoiseLevel(smoothed);
      micRafId = requestAnimationFrame(pollMic);
    }

    pollMic();
    updateHomeNoiseBadge(true);
    showToast('مایکرۆفۆن کارا کرا');
  } catch (err) {
    stopMicrophone();
    showToast('مۆڵەتی مایکرۆفۆن نەدرا؛ دەتوانیت سلایدەری تاقیکردنەوە بەکاربهێنیت');
  }
}

function stopMicrophone() {
  if (micRafId) {
    cancelAnimationFrame(micRafId);
    micRafId = null;
  }
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
  if (micAudioCtx) {
    micAudioCtx.close().catch(() => {});
    micAudioCtx = null;
  }
  micAnalyser = null;

  const btn = document.getElementById('mic-toggle-btn');
  if (btn) {
    btn.textContent = 'کاراکردنی مایکرۆفۆن';
    btn.className = 'smart-btn px-6 py-2.5 rounded-2xl bg-gradient-to-l from-calm-teal to-calm-tealDark hover:opacity-95 text-white font-black text-sm sm:text-base shadow-md shadow-calm-teal/20';
  }
  renderNoiseLevel(0);
  updateHomeNoiseBadge(false);
}


/* =========================================================================
   10. ACTIVITY COUNTDOWN TIMER (TOOL 6)
========================================================================= */
let totalTimerSeconds = 5 * 60;
let remainingTimerSeconds = 5 * 60;
let timerIntervalId = null;

function formatClock(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateTimerUI() {
  const formatted = formatClock(remainingTimerSeconds);
  document.getElementById('timer-display').textContent = formatted;
  document.getElementById('header-mini-timer-text').textContent = formatted;
  const homeTimerBadge = document.getElementById('home-card-timer-badge');
  const homeTimerMeta = document.getElementById('home-card-timer-meta');
  if (homeTimerBadge) homeTimerBadge.textContent = formatted;
  if (homeTimerMeta) {
    homeTimerMeta.textContent = timerIntervalId
      ? 'کاتژمێر کار دەکات...'
      : (remainingTimerSeconds === 0 ? 'کات تەواو بوو!' : 'ئامادەیە بۆ دەستپێکردن');
  }

  const pct = totalTimerSeconds > 0 ? Math.max(0, Math.min(100, (remainingTimerSeconds / totalTimerSeconds) * 100)) : 0;
  document.getElementById('timer-progress-bar').style.width = `${pct}%`;

  const startBtn = document.getElementById('timer-start-btn');
  const miniBadge = document.getElementById('header-mini-timer');
  const statusEl = document.getElementById('timer-status-text');

  if (timerIntervalId) {
    startBtn.textContent = '⏸ وەستاندن';
    statusEl.textContent = 'کاتژمێر کار دەکات...';
    miniBadge.classList.remove('hidden');
    miniBadge.classList.add('flex');
  } else {
    startBtn.textContent = '▶ دەستپێبکە';
    miniBadge.classList.add('hidden');
    miniBadge.classList.remove('flex');
    statusEl.textContent = remainingTimerSeconds === 0 ? 'کات تەواو بوو!' : 'ئامادەیە بۆ دەستپێکردن';
  }
}

function setTimerMinutes(mins) {
  pauseTimer();
  const clamped = Math.max(1, Math.min(180, Number(mins) || 1));
  totalTimerSeconds = clamped * 60;
  remainingTimerSeconds = totalTimerSeconds;
  updateTimerUI();
}

function startOrPauseTimer() {
  if (timerIntervalId) {
    playUiClick('action');
    pauseTimer();
    return;
  }
  if (remainingTimerSeconds <= 0) {
    remainingTimerSeconds = totalTimerSeconds;
  }
  playUiClick('success');
  timerIntervalId = setInterval(() => {
    remainingTimerSeconds -= 1;
    if (remainingTimerSeconds <= 0) {
      remainingTimerSeconds = 0;
      pauseTimer();
      playTimerAlarm();
      showToast('کاتی چالاکی تەواو بوو!');
    }
    updateTimerUI();
  }, 1000);
  updateTimerUI();
}

function pauseTimer() {
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  updateTimerUI();
}

function resetTimer() {
  pauseTimer();
  remainingTimerSeconds = totalTimerSeconds;
  updateTimerUI();
}
