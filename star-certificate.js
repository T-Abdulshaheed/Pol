/* =========================================================================
   11. MODERN STAR OF THE LESSON CERTIFICATE STUDIO (TOOL 7)
========================================================================= */
function getStudentRank(cls, studentId) {
  const sorted = [...cls.students].sort((a, b) => (b.points || 0) - (a.points || 0));
  const idx = sorted.findIndex(s => s.id === studentId);
  return idx === -1 ? '١' : String(idx + 1);
}

function syncCertificateFormWithClass() {
  const cls = getActiveClass();
  const select = document.getElementById('cert-student-select');

  if (cls.students.length === 0) {
    select.innerHTML = `<option value="">قوتابییەک هەڵبژێرە</option>`;
    if (!appState.cert.name) {
      appState.cert.name = 'ناوی قوتابی';
    }
  } else {
    select.innerHTML = cls.students.map(s =>
      `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${s.points || 0} خاڵ)</option>`
    ).join('');

    const exists = cls.students.some(s => s.id === appState.cert.studentId);
    if (!exists) {
      autoPickTopStudentForCert(false);
    } else {
      select.value = appState.cert.studentId;
    }
  }

  setCertGender(appState.cert.gender || 'male', false);
  document.getElementById('cert-name-input').value = appState.cert.name || '';
  document.getElementById('cert-points-input').value = appState.cert.points ?? '0';
  document.getElementById('cert-part-input').value = appState.cert.participations ?? '0';
  document.getElementById('cert-rank-input').value = appState.cert.rank ?? '١';
  document.getElementById('cert-show-points').checked = appState.cert.showPoints !== false;
  document.getElementById('cert-show-part').checked = appState.cert.showParticipations !== false;
  document.getElementById('cert-show-rank').checked = appState.cert.showRank !== false;
  document.getElementById('cert-title-input').value = appState.cert.title || 'ئەستێرەی وانە';
  document.getElementById('cert-sentence-input').value = appState.cert.sentence || DEFAULT_CERT_SENTENCE_MALE;
  document.getElementById('cert-sig-input').value = appState.cert.signature || 'مامۆستا عبدالشهید';
  document.getElementById('cert-date-input').value = appState.cert.date || new Date().toLocaleDateString('ar-IQ');
}

function autoPickTopStudentForCert(notify = true) {
  const cls = getActiveClass();
  if (cls.students.length === 0) return;
  const sorted = [...cls.students].sort((a, b) => (b.points || 0) - (a.points || 0));
  const top = sorted[0];
  appState.cert.studentId = top.id;
  appState.cert.name = top.name;
  appState.cert.points = String(top.points || 0);
  appState.cert.participations = String(top.participations || 0);
  appState.cert.rank = '١';

  document.getElementById('cert-student-select').value = top.id;
  document.getElementById('cert-name-input').value = top.name;
  document.getElementById('cert-points-input').value = String(top.points || 0);
  document.getElementById('cert-part-input').value = String(top.participations || 0);
  document.getElementById('cert-rank-input').value = '١';
  renderStarCertificatePreview();
  if (notify) showToast(`بەرزترین خاڵ دیاری کرا: ${top.name}`);
}

function onCertStudentSelectChange(studentId) {
  playUiClick('action');
  const cls = getActiveClass();
  const stu = cls.students.find(s => s.id === studentId);
  if (!stu) return;
  appState.cert.studentId = stu.id;
  appState.cert.name = stu.name;
  appState.cert.points = String(stu.points || 0);
  appState.cert.participations = String(stu.participations || 0);
  appState.cert.rank = getStudentRank(cls, stu.id);

  document.getElementById('cert-name-input').value = appState.cert.name;
  document.getElementById('cert-points-input').value = appState.cert.points;
  document.getElementById('cert-part-input').value = appState.cert.participations;
  document.getElementById('cert-rank-input').value = appState.cert.rank;
  renderStarCertificatePreview();
}

function setCertGender(gender, updateSentence = true) {
  appState.cert.gender = gender === 'female' ? 'female' : 'male';
  const mBtn = document.getElementById('cert-gender-m');
  const fBtn = document.getElementById('cert-gender-f');
  const sentenceEl = document.getElementById('cert-sentence-input');
  const cur = (sentenceEl.value || '').trim();

  const langDef = CERT_DEFAULTS_BY_LANG[currentAppLang] || CERT_DEFAULTS_BY_LANG.ckb;
  const allDefSentences = Object.values(CERT_DEFAULTS_BY_LANG).flatMap(x => [x.male, x.female]);

  if (appState.cert.gender === 'female') {
    fBtn.className = 'py-1.5 rounded-lg text-xs font-black transition bg-calm-sienna text-white shadow-xs';
    mBtn.className = 'py-1.5 rounded-lg text-xs font-black transition text-slate-700 hover:bg-white';
    if (updateSentence && (!cur || allDefSentences.includes(cur))) {
      sentenceEl.value = langDef.female;
    }
  } else {
    mBtn.className = 'py-1.5 rounded-lg text-xs font-black transition bg-calm-sienna text-white shadow-xs';
    fBtn.className = 'py-1.5 rounded-lg text-xs font-black transition text-slate-700 hover:bg-white';
    if (updateSentence && (!cur || allDefSentences.includes(cur))) {
      sentenceEl.value = langDef.male;
    }
  }
  renderStarCertificatePreview();
}

/**
 * Builds the redesigned modern, luxury horizontal "Star of the Lesson" certificate
 * with subtle geometric watermark, layered gold/burnt-sienna star medal, modern header badge,
 * tapered underline, sleek glass stat capsules, and official seal footer.
 */
function buildCertificateHtml(large = false) {
  const cls = getActiveClass();
  const name = (document.getElementById('cert-name-input').value || '').trim() || 'ناوی قوتابی';
  const points = (document.getElementById('cert-points-input').value || '0').trim();
  const parts = (document.getElementById('cert-part-input').value || '0').trim();
  const rank = (document.getElementById('cert-rank-input').value || '١').trim();

  const showPoints = document.getElementById('cert-show-points').checked;
  const showPart = document.getElementById('cert-show-part').checked;
  const showRank = document.getElementById('cert-show-rank').checked;

  const title = (document.getElementById('cert-title-input').value || '').trim() || 'ئەستێرەی وانە';
  const sentence = (document.getElementById('cert-sentence-input').value || '').trim() || DEFAULT_CERT_SENTENCE_MALE;
  const signature = (document.getElementById('cert-sig-input').value || '').trim() || 'مامۆستا عبدالشهید';
  const dateStr = (document.getElementById('cert-date-input').value || '').trim();

  appState.cert = {
    ...appState.cert,
    name,
    points,
    participations: parts,
    rank,
    showPoints,
    showParticipations: showPart,
    showRank,
    title,
    sentence,
    signature,
    date: dateStr
  };
  saveState();

  const capsules = [];
  if (showPoints) {
    capsules.push(`
      <div class="cert-capsule inline-flex items-center gap-2 ${large ? 'px-5 py-2.5 text-lg sm:text-xl' : 'px-3.5 py-1.5 text-xs sm:text-sm'} rounded-full text-[#5C1F16] font-extrabold">
        <span class="${large ? 'w-7 h-7' : 'w-5 h-5'} rounded-full bg-amber-100 text-[#B45309] inline-flex items-center justify-center shrink-0">
          <svg class="${large ? 'w-4 h-4' : 'w-3 h-3'}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>
        </span>
        <span class="opacity-75">خاڵەکان:</span>
        <span class="font-black text-[#7E2E22]">${escapeHtml(points)}</span>
      </div>
    `);
  }
  if (showPart) {
    capsules.push(`
      <div class="cert-capsule inline-flex items-center gap-2 ${large ? 'px-5 py-2.5 text-lg sm:text-xl' : 'px-3.5 py-1.5 text-xs sm:text-sm'} rounded-full text-[#5C1F16] font-extrabold">
        <span class="${large ? 'w-7 h-7' : 'w-5 h-5'} rounded-full bg-emerald-100 text-emerald-700 inline-flex items-center justify-center shrink-0">
          <svg class="${large ? 'w-4 h-4' : 'w-3 h-3'}" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
        </span>
        <span class="opacity-75">بەشداری:</span>
        <span class="font-black text-[#7E2E22]">${escapeHtml(parts)}</span>
      </div>
    `);
  }
  if (showRank) {
    capsules.push(`
      <div class="cert-capsule inline-flex items-center gap-2 ${large ? 'px-5 py-2.5 text-lg sm:text-xl' : 'px-3.5 py-1.5 text-xs sm:text-sm'} rounded-full text-[#5C1F16] font-extrabold">
        <span class="${large ? 'w-7 h-7' : 'w-5 h-5'} rounded-full bg-[#7E2E22]/15 text-[#7E2E22] inline-flex items-center justify-center shrink-0">
          <svg class="${large ? 'w-4 h-4' : 'w-3 h-3'}" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 21h8m-4-4v4m-5-9a5 5 0 0010 0V5H7v7z"/></svg>
        </span>
        <span class="opacity-75">پلە:</span>
        <span class="font-black text-[#7E2E22]">${escapeHtml(rank)}</span>
      </div>
    `);
  }

  return `
    <div class="modern-cert-outer font-cert ${large ? 'w-full h-full flex flex-col' : ''}">
      <div class="modern-cert-inner ${large ? 'flex-1 min-h-0 w-full flex flex-col justify-between px-6 py-5 sm:px-14 sm:py-8' : 'px-5 py-6 sm:px-9 sm:py-7'} text-center">
        <!-- Subtle Modern Geometric Watermark Background -->
        <svg class="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.07]" viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" fill="none">
          <circle cx="450" cy="280" r="245" stroke="#7E2E22" stroke-width="1.5" stroke-dasharray="6 8" />
          <circle cx="450" cy="280" r="195" stroke="#C89236" stroke-width="1.5" />
          <circle cx="450" cy="280" r="300" stroke="#C89236" stroke-width="1" />
          <path d="M0 95 Q225 40 450 95 T900 95" stroke="#7E2E22" stroke-width="1.2" />
          <path d="M0 465 Q225 520 450 465 T900 465" stroke="#7E2E22" stroke-width="1.2" />
        </svg>

        <!-- Soft Modern Corner Brackets -->
        <div class="cert-bracket tr"></div>
        <div class="cert-bracket tl"></div>
        <div class="cert-bracket br"></div>
        <div class="cert-bracket bl"></div>

        <!-- Foreground Content -->
        <div class="relative z-10 flex flex-col items-center ${large ? 'flex-1 min-h-0 w-full justify-between' : ''}">
          <!-- Top Group: Medal + Class Tag + Title Badge -->
          <div class="flex flex-col items-center">
            <!-- Top Floating Modern Star Medal Emblem -->
            <div class="relative flex items-center justify-center ${large ? 'mb-2 sm:mb-3' : 'mb-2.5'}">
              <div class="absolute ${large ? 'w-32 h-1' : 'w-20 h-0.5'} bg-gradient-to-r from-transparent via-[#C89236]/70 to-transparent"></div>
              <div class="relative ${large ? 'w-16 h-16 sm:w-24 sm:h-24' : 'w-14 h-14'} rounded-full bg-gradient-to-br from-[#FDE68A] via-[#C89236] to-[#7E2E22] p-[3px] shadow-lg shadow-[#7E2E22]/25">
                <div class="w-full h-full rounded-full bg-gradient-to-b from-[#FFFDF8] to-[#F7EBD3] flex items-center justify-center">
                  <svg class="${large ? 'w-9 h-9 sm:w-14 sm:h-14' : 'w-7 h-7'} text-[#7E2E22] drop-shadow-xs" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.2l2.78 5.98 6.57.76-4.86 4.46 1.3 6.46L12 16.65l-5.79 3.21 1.3-6.46-4.86-4.46 6.57-.76L12 2.2z" />
                  </svg>
                </div>
              </div>
            </div>

            <!-- Subtle Subtitle Tag (Class Name) -->
            <div class="${large ? 'text-sm sm:text-lg mb-2' : 'text-[11px] sm:text-xs mb-2'} font-extrabold tracking-wide text-[#8B5A2B] uppercase">
              بڕوانامەی ڕێزلێنان • ${escapeHtml(cls.title)}
            </div>

            <!-- Modern Burnt-Sienna Title Badge with Gold Trim -->
            <div class="inline-flex items-center gap-3 bg-gradient-to-l from-[#7E2E22] via-[#8F3527] to-[#692319] text-[#FCF7EC] rounded-2xl border border-[#E5B869]/50 shadow-md shadow-[#7E2E22]/20 ${large ? 'px-10 sm:px-14 py-2 sm:py-3 font-black' : 'px-7 py-1.5 text-xl sm:text-3xl mb-3.5 font-black'}" ${large ? 'style="font-size: clamp(1.6rem, 3.6vw, 3.4rem);"' : ''}>
              <span class="w-2.5 h-2.5 rounded-full bg-[#FDE68A]"></span>
              <span>${escapeHtml(title)}</span>
              <span class="w-2.5 h-2.5 rounded-full bg-[#FDE68A]"></span>
            </div>
          </div>

          <!-- Middle Group: Student Name + Appreciation + Capsules -->
          <div class="flex flex-col items-center justify-center w-full ${large ? 'my-auto py-2' : ''}">
            <!-- Prominent Student Name + Modern Tapered Gold-Sienna Underline -->
            <div class="inline-flex flex-col items-center ${large ? 'my-1' : 'my-1'} max-w-full">
              <div class="${large ? 'px-6 pb-2' : 'text-2xl sm:text-4xl px-4 pb-1.5'} font-black text-[#26110B] tracking-tight break-words leading-tight" ${large ? 'style="font-size: clamp(2.1rem, 5.2vw, 4.75rem);"' : ''}>
                ${escapeHtml(name)}
              </div>
              <div class="cert-name-underline w-full ${large ? 'min-w-[280px] sm:min-w-[420px]' : 'min-w-[170px]'}"></div>
            </div>

            <!-- Appreciation Statement -->
            <p class="${large ? 'mt-3 sm:mt-5 mb-4 sm:mb-6 max-w-4xl' : 'text-sm sm:text-base mt-3 mb-4 max-w-xl'} font-bold text-[#4D261C] leading-relaxed" ${large ? 'style="font-size: clamp(1.05rem, 2vw, 1.75rem);"' : ''}>
              ${escapeHtml(sentence)}
            </p>

            <!-- Sleek Stat Capsules -->
            ${capsules.length > 0 ? `
              <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 ${large ? 'mb-2' : 'mb-5'}">
                ${capsules.join('')}
              </div>
            ` : ''}
          </div>

          <!-- Modern Footer: Signature | Seal | Date -->
          <div class="w-full pt-3 sm:pt-4 border-t border-[#7E2E22]/15 grid grid-cols-3 items-center gap-2 text-[#5C1F16] shrink-0">
            <div class="cert-footer-sig text-right">
              <div class="${large ? 'text-xs sm:text-base' : 'text-[10px] sm:text-xs'} font-bold text-[#8B5A2B]">واژۆی مامۆستا</div>
              <div class="${large ? 'text-lg sm:text-2xl mt-0.5' : 'text-xs sm:text-base'} font-black text-[#2C130D]">${escapeHtml(signature)}</div>
            </div>

            <!-- Minimalist Official Gold Seal -->
            <div class="flex justify-center">
              <div class="${large ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-10 h-10'} rounded-full border-2 border-dashed border-[#C89236] bg-[#FCF7EC] flex items-center justify-center text-[#7E2E22] shadow-inner">
                <svg class="${large ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-5 h-5'}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>

            <div class="cert-footer-date text-left">
              <div class="${large ? 'text-xs sm:text-base' : 'text-[10px] sm:text-xs'} font-bold text-[#8B5A2B]">ڕێکەوت</div>
              <div class="${large ? 'text-lg sm:text-2xl mt-0.5' : 'text-xs sm:text-base'} font-black text-[#2C130D]" dir="ltr">${escapeHtml(dateStr)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStarCertificatePreview() {
  document.getElementById('cert-live-preview').innerHTML = buildCertificateHtml(false);
}

/* Lightweight celebratory confetti animation for fullscreen certificate */
let confettiRafId = null;

function launchCelebrationConfetti() {
  const canvas = document.getElementById('cert-confetti-canvas');
  if (!canvas) return;
  if (confettiRafId) cancelAnimationFrame(confettiRafId);

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const palette = ['#FDE68A', '#F59E0B', '#1B5E63', '#E11D48', '#10B981', '#FFFFFF', '#C89236'];
  const particles = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.6,
    w: 6 + Math.random() * 7,
    h: 4 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 3.2,
    vy: 2.2 + Math.random() * 4.2,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.2,
    color: palette[Math.floor(Math.random() * palette.length)],
    opacity: 0.95
  }));

  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      if (elapsed > 2600) {
        p.opacity = Math.max(0, p.opacity - 0.018);
      }
      if (p.y < canvas.height + 30 && p.opacity > 0.02) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    if (alive && elapsed < 5200) {
      confettiRafId = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiRafId = null;
    }
  }

  confettiRafId = requestAnimationFrame(tick);
}

let certTriggeredBrowserFs = false;

function openFullscreenCertificate() {
  playWinFanfare();
  const stage = document.getElementById('cert-fullscreen-stage');
  stage.classList.remove('animate-pop');
  stage.innerHTML = buildCertificateHtml(true);
  const overlay = document.getElementById('cert-fullscreen-overlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');

  // Enter true browser fullscreen so the certificate + buttons fill 100% of the screen
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      certTriggeredBrowserFs = true;
      document.documentElement.requestFullscreen().catch(() => {
        certTriggeredBrowserFs = false;
      });
    } else {
      certTriggeredBrowserFs = false;
    }
  } catch (err) {
    certTriggeredBrowserFs = false;
  }

  requestAnimationFrame(() => launchCelebrationConfetti());
}

function closeFullscreenCertificate() {
  playUiClick('action');
  if (confettiRafId) {
    cancelAnimationFrame(confettiRafId);
    confettiRafId = null;
  }
  const overlay = document.getElementById('cert-fullscreen-overlay');
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');

  if (certTriggeredBrowserFs && document.fullscreenElement && document.exitFullscreen) {
    certTriggeredBrowserFs = false;
    document.exitFullscreen().catch(() => {});
  }
}

function printCertificate() {
  playUiClick('action');
  const overlay = document.getElementById('cert-fullscreen-overlay');
  const stage = document.getElementById('cert-fullscreen-stage');
  const wasOpen = !overlay.classList.contains('hidden');

  stage.classList.remove('animate-pop');
  stage.innerHTML = buildCertificateHtml(true);

  if (!wasOpen) {
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
  }

  const restoreAfterPrint = () => {
    if (!wasOpen) {
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
    }
  };

  window.addEventListener('afterprint', restoreAfterPrint, { once: true });

  // Wait briefly so Tailwind CDN compiles all large-certificate classes & browser paints before printing
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 180);
    });
  });
}
