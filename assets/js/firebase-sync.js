import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  query,
  where,
  runTransaction,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyARX-VBOow64TBmcPwZoy48_UzAYtdp9Yc",
  authDomain: "pol-site.firebaseapp.com",
  projectId: "pol-site",
  storageBucket: "pol-site.firebasestorage.app",
  messagingSenderId: "485853055416",
  appId: "1:485853055416:web:02da55457aa9dea285274d",
  measurementId: "G-HWEW46MJMK"
};

const SECTION_COLORS = {
  teal: { bg: "#E4F1F2", text: "#13464A", dot: "#59449F" },
  emerald: { bg: "#ECFDF5", text: "#065F46", dot: "#10B981" },
  amber: { bg: "#FFFBEB", text: "#92400E", dot: "#D97706" },
  sienna: { bg: "#FEF2F2", text: "#7E2E22", dot: "#991B1B" },
  sky: { bg: "#F0F9FF", text: "#075985", dot: "#0284C7" },
  purple: { bg: "#FAF5FF", text: "#6B21A8", dot: "#9333EA" },
  slate: { bg: "#F1F5F9", text: "#334155", dot: "#64748B" }
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

/* =========================================================================
   15. USER EMAIL AUTHENTICATION, ANNUAL ACTIVATION CODES & CLOUD SYNC
========================================================================= */
const ADMIN_EMAIL = "shahidsenamoky@gmail.com";
const ANNUAL_DURATION_DAYS = 365;
const ANNUAL_DURATION_MS = ANNUAL_DURATION_DAYS * 24 * 60 * 60 * 1000;
const clientInstanceId = "dev_" + Math.random().toString(36).slice(2, 10);

let currentUser = null;
let currentSubscription = null;
let isSubscriptionUnlocked = false;
let unsubUserDoc = null;
let unsubSubDoc = null;
let syncDebounceTimer = null;
let hasPendingCloudWrite = false;
let authMode = "login"; // "login" | "signup"

const LAST_UID_KEY = "zhoori_kontroli_pol_last_uid";
const appShellEl = document.getElementById("app-shell");
const authGateEl = document.getElementById("auth-gate");
const authGateLoadingEl = document.getElementById("auth-gate-loading");
const authGateCardEl = document.getElementById("auth-gate-card");
const authActivationCardEl = document.getElementById("auth-activation-card");
const activationHeadingEl = document.getElementById("activation-heading");
const activationSubtitleEl = document.getElementById("activation-subtitle");
const activationUserEmailEl = document.getElementById("activation-user-email");
const activationNoticeBoxEl = document.getElementById("activation-notice-box");
const activationCodeForm = document.getElementById("activation-code-form");
const activationCodeInput = document.getElementById("activation-code-input");
const activationSubmitBtn = document.getElementById("activation-submit-btn");
const activationStatusEl = document.getElementById("activation-status");
const activationLogoutBtn = document.getElementById("activation-logout-btn");
const activationCopyEmailBtn = document.getElementById("activation-copy-email-btn");

const accountBtn = document.getElementById("account-btn");
const accountBtnLabel = document.getElementById("account-btn-label");
const accountSyncDot = document.getElementById("account-sync-dot");
const authLoggedInView = document.getElementById("auth-logged-in-view");
const userSubPlanBadge = document.getElementById("user-sub-plan-badge");
const userSubCodeRow = document.getElementById("user-sub-code-row");
const userSubCodeEl = document.getElementById("user-sub-code");
const userSubExpiryRow = document.getElementById("user-sub-expiry-row");
const userSubExpiryEl = document.getElementById("user-sub-expiry");
let authInitialized = false;

// Fallback in case network/Firebase Auth takes too long on a fresh offline visit
setTimeout(() => {
  if (!authInitialized && authGateLoadingEl && authGateCardEl) {
    authGateLoadingEl.classList.add("hidden");
    authGateCardEl.classList.remove("hidden");
  }
}, 6000);

const authTabLogin = document.getElementById("auth-tab-login");
const authTabSignup = document.getElementById("auth-tab-signup");
const userAuthForm = document.getElementById("user-auth-form");
const userAuthEmail = document.getElementById("user-auth-email");
const userAuthPassword = document.getElementById("user-auth-password");
const userAuthPasswordConfirm = document.getElementById("user-auth-password-confirm");
const userConfirmPwWrap = document.getElementById("user-confirm-pw-wrap");
const userAuthSubmitBtn = document.getElementById("user-auth-submit-btn");
const userAuthStatus = document.getElementById("user-auth-status");
const userForgotPwBtn = document.getElementById("user-forgot-pw-btn");
const userAccountEmail = document.getElementById("user-account-email");
const userSyncStatusBadge = document.getElementById("user-sync-status-badge");
const userLastSyncTime = document.getElementById("user-last-sync-time");
const userClassesSummary = document.getElementById("user-classes-summary");
const rosterSyncHintText = document.getElementById("roster-sync-hint-text");

function isAdminUser(user) {
  return Boolean(user && user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

function normalizeActivationCode(raw) {
  return String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
}

function translateAuthErr(err) {
  const code = err?.code || "";
  if (code === "auth/email-already-in-use") return "ئەم ئیمێڵە پێشتر تۆمار کراوە؛ بچۆ سەر بەشی چوونەژوورەوە.";
  if (code === "auth/invalid-email") return "شێوازی ئیمێڵەکە دروست نییە.";
  if (code === "auth/weak-password") return "وشەی نهێنی زۆر لاوازە (لانیکەم ٦ پیت یان ژمارە بنووسە).";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "ئیمێڵ یان وشەی نهێنی هەڵەیە.";
  }
  if (code === "auth/too-many-requests") return "هەوڵی زۆر دراوە؛ تکایە چەند خولەکێک بوەستە.";
  if (code === "auth/network-request-failed") return "پەیوەندی بە ئینتەرنێتەوە نییە.";
  if (code === "auth/unauthorized-domain") return "دۆمەینەکە لە Firebase Authorized domains زیاد نەکراوە.";
  if (code === "permission-denied") return "مۆڵەت لە Firestore Rules ڕێک نەخراوە؛ تکایە یاساکانی نوێ بڵاو بکەرەوە.";
  return err?.message || "هەڵەیەک ڕوویدا.";
}

function setSyncVisual(state, timeText = null) {
  if (!currentUser || !isSubscriptionUnlocked) {
    if (accountSyncDot) accountSyncDot.classList.add("hidden");
    if (rosterSyncHintText) rosterSyncHintText.textContent = "داتاکان خۆکارانە لە وێبگەڕ پاشەکەوت دەکرێن";
    return;
  }

  if (accountSyncDot) {
    accountSyncDot.classList.remove("hidden");
    accountSyncDot.className =
      state === "synced" ? "w-2 h-2 rounded-full bg-emerald-400 shrink-0" :
      state === "syncing" ? "w-2 h-2 rounded-full bg-amber-300 animate-ping shrink-0" :
      "w-2 h-2 rounded-full bg-rose-400 shrink-0";
  }

  if (userSyncStatusBadge) {
    if (state === "synced") {
      userSyncStatusBadge.textContent = "هاوکاتکراوە ✓";
      userSyncStatusBadge.className = "px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-black text-xs";
    } else if (state === "syncing") {
      userSyncStatusBadge.textContent = "خەریکی پاشەکەوتکردنە...";
      userSyncStatusBadge.className = "px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-black text-xs";
    } else {
      userSyncStatusBadge.textContent = "کێشە لە هاوکاتکردن";
      userSyncStatusBadge.className = "px-2.5 py-0.5 rounded-lg bg-rose-100 text-rose-800 font-black text-xs";
    }
  }

  if (timeText && userLastSyncTime) {
    userLastSyncTime.textContent = timeText;
  }
  if (userClassesSummary && window.__polBridge) {
    userClassesSummary.textContent = window.__polBridge.getSummary();
  }
  if (rosterSyncHintText) {
    rosterSyncHintText.textContent = state === "error"
      ? "لە وێبگەڕ پاشەکەوت کرا (کێشە لە پەیوەندیی هەوری)"
      : "داتاکان خۆکارانە لە هەژمارەکەت و هەموو ئامێرەکاندا هاوکات دەکرێن";
  }
}

function updateSubscriptionModalUI() {
  if (!currentUser) return;
  if (isAdminUser(currentUser)) {
    if (userSubPlanBadge) {
      userSubPlanBadge.textContent = "هەژماری بەڕێوەبەر (هەمیشەیی)";
      userSubPlanBadge.className = "px-2.5 py-0.5 rounded-lg bg-calm-tealSoft text-calm-tealDark font-black text-xs";
    }
    if (userSubCodeRow) userSubCodeRow.classList.add("hidden");
    if (userSubExpiryRow) userSubExpiryRow.classList.add("hidden");
    return;
  }

  if (userSubCodeRow) userSubCodeRow.classList.remove("hidden");
  if (userSubExpiryRow) userSubExpiryRow.classList.remove("hidden");

  if (currentSubscription && currentSubscription.expiresMs) {
    const remainingDays = Math.max(0, Math.ceil((currentSubscription.expiresMs - Date.now()) / (24 * 60 * 60 * 1000)));
    const expDateStr = new Date(currentSubscription.expiresMs).toLocaleDateString("en-GB");
    if (userSubPlanBadge) {
      userSubPlanBadge.textContent = `${getPlanTitleKu(currentSubscription.plan, currentSubscription.durationDays)} (${remainingDays} ڕۆژ ماوە)`;
      userSubPlanBadge.className = remainingDays <= 30
        ? "px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-black text-xs"
        : "px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-black text-xs";
    }
    if (userSubCodeEl) userSubCodeEl.textContent = currentSubscription.code || "—";
    if (userSubExpiryEl) userSubExpiryEl.textContent = expDateStr;
  } else {
    if (userSubPlanBadge) userSubPlanBadge.textContent = "چالاک نەکراوە";
    if (userSubCodeEl) userSubCodeEl.textContent = "—";
    if (userSubExpiryEl) userSubExpiryEl.textContent = "—";
  }
}

function showGateScreen(screen) {
  // screen: "loading" | "login" | "activation" | "app"
  if (screen === "app") {
    if (authGateEl) authGateEl.classList.add("hidden");
    if (appShellEl) appShellEl.classList.remove("hidden");
    if (window.__polBridge) window.__polBridge.onAppRevealed();
    return;
  }

  if (window.__polBridge) window.__polBridge.closeAuthModal();
  if (appShellEl) appShellEl.classList.add("hidden");
  if (authGateEl) authGateEl.classList.remove("hidden");
  if (authGateLoadingEl) authGateLoadingEl.classList.toggle("hidden", screen !== "loading");
  if (authGateCardEl) authGateCardEl.classList.toggle("hidden", screen !== "login");
  if (authActivationCardEl) authActivationCardEl.classList.toggle("hidden", screen !== "activation");
}

function setAuthMode(mode) {
  authMode = mode;
  userAuthStatus.textContent = "";
  if (mode === "signup") {
    authTabSignup.className = "py-2 rounded-xl text-xs sm:text-sm font-black bg-white text-calm-tealDark shadow-xs transition";
    authTabLogin.className = "py-2 rounded-xl text-xs sm:text-sm font-extrabold text-slate-600 hover:text-calm-ink transition";
    userConfirmPwWrap.classList.remove("hidden");
    userAuthPasswordConfirm.required = true;
    userAuthSubmitBtn.textContent = "دروستکردنی هەژماری نوێ";
    userForgotPwBtn.classList.add("hidden");
  } else {
    authTabLogin.className = "py-2 rounded-xl text-xs sm:text-sm font-black bg-white text-calm-tealDark shadow-xs transition";
    authTabSignup.className = "py-2 rounded-xl text-xs sm:text-sm font-extrabold text-slate-600 hover:text-calm-ink transition";
    userConfirmPwWrap.classList.add("hidden");
    userAuthPasswordConfirm.required = false;
    userAuthSubmitBtn.textContent = "چوونەژوورەوە";
    userForgotPwBtn.classList.remove("hidden");
  }
}

if (authTabLogin) authTabLogin.addEventListener("click", () => setAuthMode("login"));
if (authTabSignup) authTabSignup.addEventListener("click", () => setAuthMode("signup"));

const userTogglePw = document.getElementById("user-toggle-pw");
if (userTogglePw) {
  userTogglePw.addEventListener("click", () => {
    if (userAuthPassword.type === "password") {
      userAuthPassword.type = "text";
      userAuthPasswordConfirm.type = "text";
      userTogglePw.textContent = "شاردنەوە";
    } else {
      userAuthPassword.type = "password";
      userAuthPasswordConfirm.type = "password";
      userTogglePw.textContent = "پیشاندان";
    }
  });
}

if (activationCopyEmailBtn) {
  activationCopyEmailBtn.addEventListener("click", async () => {
    const email = currentUser?.email || "";
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      activationCopyEmailBtn.textContent = "کۆپی کرا ✓";
      setTimeout(() => { activationCopyEmailBtn.textContent = "کۆپی"; }, 1800);
    } catch (_) {}
  });
}

if (activationCodeInput) {
  activationCodeInput.addEventListener("input", () => {
    const pos = activationCodeInput.selectionStart;
    activationCodeInput.value = activationCodeInput.value.toUpperCase();
    try { activationCodeInput.setSelectionRange(pos, pos); } catch (_) {}
  });
}

window.__onAuthModalOpened = () => {
  userAuthStatus.textContent = "";
  updateSubscriptionModalUI();
  if (userClassesSummary && window.__polBridge) {
    userClassesSummary.textContent = window.__polBridge.getSummary();
  }
};

async function pushLocalStateToCloud(showSuccessToast = false) {
  if (!currentUser || !isSubscriptionUnlocked || !window.__polBridge || !window.__polBridge.isReady()) return;
  hasPendingCloudWrite = false;
  setSyncVisual("syncing");
  try {
    const payload = window.__polBridge.getSyncPayload();
    await setDoc(
      doc(db, "userData", currentUser.uid),
      {
        ...payload,
        email: currentUser.email || "",
        lastWriter: clientInstanceId,
        clientUpdatedAt: Date.now(),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    const nowStr = new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setSyncVisual("synced", nowStr);
    if (showSuccessToast) {
      window.__polBridge.showToast("هەموو داتاکانت بە سەرکەوتوویی هاوکات کران ✓");
    }
  } catch (err) {
    hasPendingCloudWrite = true;
    setSyncVisual("error");
    if (showSuccessToast || err?.code === "permission-denied") {
      window.__polBridge.showToast(translateAuthErr(err));
    }
  }
}

window.__onLocalStateChanged = () => {
  if (!currentUser || !isSubscriptionUnlocked) return;
  hasPendingCloudWrite = true;
  setSyncVisual("syncing");
  if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => {
    pushLocalStateToCloud(false);
  }, 700);
};

window.addEventListener("online", () => {
  if (currentUser && isSubscriptionUnlocked && hasPendingCloudWrite) {
    pushLocalStateToCloud(false);
  }
});

function stopUserCloudSync() {
  if (unsubUserDoc) { unsubUserDoc(); unsubUserDoc = null; }
  if (syncDebounceTimer) { clearTimeout(syncDebounceTimer); syncDebounceTimer = null; }
  hasPendingCloudWrite = false;
}

function startUserCloudSync(user) {
  stopUserCloudSync();

  const attachListener = () => {
    if (!currentUser || currentUser.uid !== user.uid || !isSubscriptionUnlocked) return;
    const userRef = doc(db, "userData", user.uid);
    let initialCheckDone = false;

    unsubUserDoc = onSnapshot(
      userRef,
      (snap) => {
        if (!snap.exists()) {
          if (!initialCheckDone) {
            initialCheckDone = true;
            let prevUid = "";
            try { prevUid = localStorage.getItem(LAST_UID_KEY) || ""; } catch (_) {}
            if (prevUid && prevUid !== user.uid) {
              window.__polBridge.resetLocalDataToDefault();
            }
            try { localStorage.setItem(LAST_UID_KEY, user.uid); } catch (_) {}
            pushLocalStateToCloud(false);
          }
          return;
        }
        try { localStorage.setItem(LAST_UID_KEY, user.uid); } catch (_) {}

        initialCheckDone = true;
        const data = snap.data();

        if (data.lastWriter === clientInstanceId && snap.metadata.hasPendingWrites) {
          return;
        }

        if (data.lastWriter !== clientInstanceId || !hasPendingCloudWrite) {
          const applied = window.__polBridge.applyCloudPayload(data);
          if (applied) {
            const timeStr = data.updatedAt && typeof data.updatedAt.toDate === "function"
              ? data.updatedAt.toDate().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" })
              : new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" });
            setSyncVisual("synced", timeStr);
          }
        }
      },
      (err) => {
        setSyncVisual("error");
        if (err?.code === "permission-denied" && window.__polBridge) {
          window.__polBridge.showToast("تکایە یاساکانی Firestore Rules بڵاو بکەرەوە.");
        }
      }
    );
  };

  if (window.__polBridge && window.__polBridge.isReady()) {
    attachListener();
  } else {
    window.addEventListener("pol-app-ready", attachListener, { once: true });
  }
}

function getPlanTitleKu(plan, days) {
  if (plan === "monthly" || Number(days) === 30) return "پلانی ١ مانگ";
  if (plan === "quarterly" || Number(days) === 90) return "پلانی ٣ مانگ";
  return "پلانی ١ ساڵ";
}

function unlockAppForUser(user) {
  const wasUnlocked = isSubscriptionUnlocked;
  isSubscriptionUnlocked = true;
  if (typeof window.applyFreemiumNavUI === "function") window.applyFreemiumNavUI(true);
  const pill = document.getElementById("panel-act-status-pill");
  if (pill) {
    pill.textContent = "هەژمار چالاکە ✓";
    pill.className = "self-start sm:self-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs shrink-0";
  }
  const notice = document.getElementById("panel-act-notice");
  if (notice) notice.classList.add("hidden");
  updateSubscriptionModalUI();
  showGateScreen("app");
  if (!wasUnlocked || !unsubUserDoc) {
    setSyncVisual("syncing");
    startUserCloudSync(user);
  }
}

function showActivationGateForUser(user, reason = "new", expiredDateStr = "") {
  // Suspended accounts remain blocked
  if (reason === "suspended") {
    isSubscriptionUnlocked = false;
    stopUserCloudSync();
    if (activationUserEmailEl) activationUserEmailEl.textContent = user.email || "";
    if (activationHeadingEl) activationHeadingEl.textContent = "هەژمارەکەت ڕاگیراوە";
    if (activationSubtitleEl) activationSubtitleEl.textContent = "ئەم هەژمارە لەلایەن بەڕێوەبەرەوە ڕاگیراوە. تکایە پەیوەندی بە بەڕێوەبەرەوە بکە.";
    if (activationNoticeBoxEl) {
      activationNoticeBoxEl.textContent = "دەستگەیشتن بەم هەژمارە بە کاتی ڕاگیراوە.";
      activationNoticeBoxEl.classList.remove("hidden");
    }
    if (activationCodeForm) activationCodeForm.classList.add("hidden");
    showGateScreen("activation");
    return;
  }

  // Freemium Mode: Unactivated or Expired users enter the app directly with Free Tier access!
  isSubscriptionUnlocked = false;
  stopUserCloudSync();
  if (typeof window.applyFreemiumNavUI === "function") window.applyFreemiumNavUI(false);

  const notice = document.getElementById("panel-act-notice");
  if (notice) {
    if (reason === "expired") {
      notice.textContent = expiredDateStr
        ? `ماوەی پلانەکەت لە ڕێکەوتی ${expiredDateStr} بەسەرچووە. کۆدێکی نوێ داخڵ بکە بۆ کردنەوەی هەموو بەشەکان.`
        : "ماوەی پلانەکەت تەواو بووە. کۆدێکی نوێ داخڵ بکە بۆ کردنەوەی هەموو بەشەکان.";
      notice.classList.remove("hidden");
    } else {
      notice.classList.add("hidden");
    }
  }

  updateSubscriptionModalUI();
  showGateScreen("app");
}

function startSubscriptionGuard(user) {
  if (unsubSubDoc) { unsubSubDoc(); unsubSubDoc = null; }

  // Admin bypasses activation gate automatically
  if (isAdminUser(user)) {
    currentSubscription = { plan: "admin", status: "active" };
    unlockAppForUser(user);
    return;
  }

  showGateScreen("loading");
  const subRef = doc(db, "subscriptions", user.uid);

  unsubSubDoc = onSnapshot(
    subRef,
    (snap) => {
      if (!currentUser || currentUser.uid !== user.uid) return;

      if (!snap.exists()) {
        currentSubscription = null;
        showActivationGateForUser(user, "new");
        return;
      }

      const data = snap.data();
      if (data.status === "suspended") {
        currentSubscription = data;
        showActivationGateForUser(user, "suspended");
        return;
      }

      const activatedMs = data.activatedAt && typeof data.activatedAt.toMillis === "function"
        ? data.activatedAt.toMillis()
        : (snap.metadata.hasPendingWrites ? Date.now() : 0);

      const durationDays = Number(data.durationDays) || ANNUAL_DURATION_DAYS;
      const expiresMs = activatedMs ? activatedMs + durationDays * 24 * 60 * 60 * 1000 : 0;

      if (data.status === "active" && expiresMs > Date.now()) {
        currentSubscription = { ...data, activatedMs, expiresMs };
        unlockAppForUser(user);
      } else {
        currentSubscription = { ...data, activatedMs, expiresMs };
        const expStr = expiresMs ? new Date(expiresMs).toLocaleDateString("en-GB") : "";
        showActivationGateForUser(user, "expired", expStr);
      }
    },
    (err) => {
      currentSubscription = null;
      showActivationGateForUser(user, "new");
      if (activationStatusEl) {
        activationStatusEl.textContent = translateAuthErr(err);
        activationStatusEl.style.color = "#dc2626";
      }
    }
  );
}

// Redeem single-use Annual Activation Code atomically via Firestore Transaction
if (activationCodeForm) {
  activationCodeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const code = normalizeActivationCode(activationCodeInput.value);
    if (!code || code.length < 4) {
      activationStatusEl.textContent = "تکایە کۆدێکی چالاککردنی دروست بنووسە.";
      activationStatusEl.style.color = "#dc2626";
      return;
    }

    activationSubmitBtn.disabled = true;
    activationStatusEl.textContent = "خەریکی پشکنین و چالاککردنی کۆدەکەیە...";
    activationStatusEl.style.color = "#59449F";

    try {
      const codeRef = doc(db, "activationCodes", code);
      const subRef = doc(db, "subscriptions", currentUser.uid);

      await runTransaction(db, async (tx) => {
        const codeSnap = await tx.get(codeRef);
        if (!codeSnap.exists()) {
          throw new Error("CODE_NOT_FOUND");
        }
        const cData = codeSnap.data();
        if (cData.revoked === true) {
          throw new Error("CODE_REVOKED");
        }
        if (cData.used === true) {
          if (cData.usedByUid === currentUser.uid) {
            throw new Error("CODE_USED_BY_SELF");
          }
          throw new Error("CODE_ALREADY_USED");
        }

        tx.update(codeRef, {
          used: true,
          usedByUid: currentUser.uid,
          usedByEmail: currentUser.email || "",
          usedAt: serverTimestamp()
        });

        const resolvedDays = Number(cData.durationDays) || ANNUAL_DURATION_DAYS;
        const resolvedPlan = cData.plan || (resolvedDays <= 31 ? "monthly" : resolvedDays <= 100 ? "quarterly" : "annual");
        tx.set(subRef, {
          uid: currentUser.uid,
          email: currentUser.email || "",
          code: cData.code || code,
          plan: resolvedPlan,
          durationDays: resolvedDays,
          status: "active",
          activatedAt: serverTimestamp()
        });
      });

      activationCodeForm.reset();
      activationStatusEl.textContent = "هەژمارەکەت بۆ ماوەی یەک ساڵ چالاک کرا ✓";
      activationStatusEl.style.color = "#16a34a";
      if (window.__polBridge) {
        window.__polBridge.showToast("بەخێربێیت! هەژمارەکەت بۆ یەک ساڵ چالاک کرا ✓");
      }
    } catch (err) {
      let msg = translateAuthErr(err);
      if (err?.message === "CODE_NOT_FOUND") msg = "ئەم کۆدە بوونی نییە یان بە هەڵە نووسراوە.";
      else if (err?.message === "CODE_REVOKED") msg = "ئەم کۆدە هەڵوەشێنراوەتەوە و کار ناکات.";
      else if (err?.message === "CODE_ALREADY_USED") msg = "ئەم کۆدە پێشتر بۆ هەژمارێکی تر بەکارهاتووە (هەر کۆدێک بۆ یەک ئەکاونتە).";
      else if (err?.message === "CODE_USED_BY_SELF") msg = "ئەم کۆدە پێشتر لەسەر ئەم هەژمارەت بەکارهێنراوە.";
      activationStatusEl.textContent = msg;
      activationStatusEl.style.color = "#dc2626";
    } finally {
      activationSubmitBtn.disabled = false;
    }
  });
}

if (activationLogoutBtn) {
  activationLogoutBtn.addEventListener("click", async () => {
    await signOut(auth);
  });
}

onAuthStateChanged(auth, (user) => {
  authInitialized = true;
  currentUser = user || null;
  if (user) {
    const shortName = (user.email || "هەژمار").split("@")[0];
    if (accountBtnLabel) accountBtnLabel.textContent = shortName;
    if (accountBtn) {
      accountBtn.className = "smart-btn flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-calm-tealSoft hover:bg-calm-teal/20 text-calm-tealDark border border-calm-teal/25 font-extrabold text-xs sm:text-sm";
    }
    if (userAccountEmail) userAccountEmail.textContent = user.email || "";

    const adminFlag = isAdminUser(user);
    const adminNavWrap = document.getElementById("admin-nav-wrap");
    const adminAccLink = document.getElementById("admin-account-link");
    if (adminNavWrap) adminNavWrap.classList.toggle("hidden", !adminFlag);
    if (adminAccLink) adminAccLink.classList.toggle("hidden", !adminFlag);

    startMyFeedbackListener(user);
    startSubscriptionGuard(user);
  } else {
    if (unsubSubDoc) { unsubSubDoc(); unsubSubDoc = null; }
    stopUserCloudSync();
    stopMyFeedbackListener();
    const adminNavWrap = document.getElementById("admin-nav-wrap");
    const adminAccLink = document.getElementById("admin-account-link");
    if (adminNavWrap) adminNavWrap.classList.add("hidden");
    if (adminAccLink) adminAccLink.classList.add("hidden");
    currentSubscription = null;
    isSubscriptionUnlocked = false;
    if (accountBtnLabel) accountBtnLabel.textContent = "چوونەژوورەوە";
    if (accountBtn) {
      accountBtn.className = "smart-btn flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-calm-teal hover:bg-calm-tealDark text-white font-extrabold text-xs sm:text-sm shadow-xs";
    }

    showGateScreen("login");
    setSyncVisual("offline");
  }
});

if (userAuthForm) {
  userAuthForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = userAuthEmail.value.trim();
    const password = userAuthPassword.value;

    if (authMode === "signup") {
      if (password.length < 6) {
        userAuthStatus.textContent = "وشەی نهێنی دەبێت لانیکەم ٦ پیت یان ژمارە بێت.";
        userAuthStatus.style.color = "#dc2626";
        return;
      }
      if (password !== userAuthPasswordConfirm.value) {
        userAuthStatus.textContent = "دوو وشە نهێنییەکە وەک یەک نین.";
        userAuthStatus.style.color = "#dc2626";
        return;
      }
    }

    userAuthSubmitBtn.disabled = true;
    userAuthStatus.textContent = authMode === "signup" ? "خەریکی دروستکردنی هەژمارە..." : "خەریکی چوونەژوورەوەیە...";
    userAuthStatus.style.color = "#59449F";

    try {
      if (authMode === "signup") {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      userAuthForm.reset();
      userAuthStatus.textContent = "";
    } catch (err) {
      userAuthStatus.textContent = translateAuthErr(err);
      userAuthStatus.style.color = "#dc2626";
    } finally {
      userAuthSubmitBtn.disabled = false;
    }
  });
}

if (userForgotPwBtn) {
  userForgotPwBtn.addEventListener("click", async () => {
    const email = userAuthEmail.value.trim();
    if (!email) {
      userAuthStatus.textContent = "سەرەتا ئیمێڵەکەت لە خانەی سەرەوە بنووسە.";
      userAuthStatus.style.color = "#d97706";
      userAuthEmail.focus();
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      userAuthStatus.textContent = "بەستەری گۆڕینی وشەی نهێنی نێردرا بۆ ئیمێڵەکەت (سەیری Spamـیش بکە).";
      userAuthStatus.style.color = "#16a34a";
    } catch (err) {
      userAuthStatus.textContent = translateAuthErr(err);
      userAuthStatus.style.color = "#dc2626";
    }
  });
}

const userSyncNowBtn = document.getElementById("user-sync-now-btn");
if (userSyncNowBtn) {
  userSyncNowBtn.addEventListener("click", () => pushLocalStateToCloud(true));
}

const userLogoutBtn = document.getElementById("user-logout-btn");
if (userLogoutBtn) {
  userLogoutBtn.addEventListener("click", async () => {
    if (hasPendingCloudWrite) await pushLocalStateToCloud(false);
    await signOut(auth);
    window.__polBridge.closeAuthModal();
    window.__polBridge.showToast("دەرچوویت لە هەژمارەکەت");
  });
}

const userLogoutClearBtn = document.getElementById("user-logout-clear-btn");
if (userLogoutClearBtn) {
  userLogoutClearBtn.addEventListener("click", async () => {
    if (hasPendingCloudWrite) await pushLocalStateToCloud(false);
    await signOut(auth);
    try { localStorage.removeItem(LAST_UID_KEY); } catch (_) {}
    window.__polBridge.resetLocalDataToDefault();
    window.__polBridge.closeAuthModal();
    window.__polBridge.showToast("دەرچوویت و داتاکانی ئەم ئامێرە پاک کرانەوە");
  });
}

const listEl = document.getElementById("live-posts-list");
const countEl = document.getElementById("posts-total-count");
const sectionsBarEl = document.getElementById("posts-sections-bar");
const searchInputEl = document.getElementById("posts-search-input");
const lightboxModal = document.getElementById("post-lightbox-modal");
const lightboxImg = document.getElementById("post-lightbox-img");
const lightboxClose = document.getElementById("post-lightbox-close");

let livePosts = [];
let liveSections = [];
let activeSectionId = "all";

function openLightbox(src) {
  if (!lightboxModal || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxModal.classList.remove("hidden");
}

function closeLightbox() {
  if (!lightboxModal) return;
  lightboxModal.classList.add("hidden");
  if (lightboxImg) lightboxImg.src = "";
}

if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
if (lightboxModal) {
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightboxModal && !lightboxModal.classList.contains("hidden")) {
    closeLightbox();
  }
});

function extractYoutubeId(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
      if (parsed.pathname.startsWith("/shorts/")) return parsed.pathname.split("/")[2] || null;
      if (parsed.pathname.startsWith("/embed/")) return parsed.pathname.split("/")[2] || null;
    }
  } catch (_) {}
  return null;
}

function getPostMs(post) {
  if (post.createdAt && typeof post.createdAt.toMillis === "function") {
    return post.createdAt.toMillis();
  }
  return 0;
}

function renderSectionPills() {
  if (!sectionsBarEl) return;
  sectionsBarEl.innerHTML = "";

  const publishedPosts = livePosts.filter((p) => p.status !== "draft");

  const makeBtn = (id, label, count, colorSpec = null) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = activeSectionId === id;
    btn.className = isActive
      ? "smart-btn shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-black bg-calm-teal text-white shadow-sm"
      : "smart-btn shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-700";

    if (!isActive && colorSpec) {
      const dot = document.createElement("span");
      dot.className = "w-2.5 h-2.5 rounded-full shrink-0";
      dot.style.backgroundColor = colorSpec.dot;
      btn.appendChild(dot);
    }

    const txt = document.createElement("span");
    txt.textContent = label;
    btn.appendChild(txt);

    const cnt = document.createElement("span");
    cnt.className = isActive ? "opacity-85 text-xs" : "text-slate-500 text-xs";
    cnt.textContent = `(${count})`;
    btn.appendChild(cnt);

    btn.addEventListener("click", () => {
      activeSectionId = id;
      renderSectionPills();
      renderPostsFeed();
    });
    return btn;
  };

  sectionsBarEl.appendChild(makeBtn("all", "هەمووی", publishedPosts.length));

  liveSections.forEach((sec) => {
    const count = publishedPosts.filter((p) => p.sectionId === sec.id).length;
    const spec = SECTION_COLORS[sec.color] || SECTION_COLORS.teal;
    sectionsBarEl.appendChild(makeBtn(sec.id, sec.name, count, spec));
  });
}

function renderPostsFeed() {
  if (!listEl) return;
  const publishedPosts = livePosts.filter((p) => p.status !== "draft");
  const queryText = (searchInputEl?.value || "").trim().toLowerCase();

  if (countEl) countEl.textContent = `${publishedPosts.length} پۆست`;

  window.__livePostsCount = publishedPosts.length;
  const homePostsBadge = document.getElementById("home-card-posts-badge");
  if (homePostsBadge) {
    homePostsBadge.textContent = `${publishedPosts.length} پۆست`;
  }

  const filtered = publishedPosts.filter((post) => {
    if (activeSectionId !== "all" && post.sectionId !== activeSectionId) return false;
    if (queryText) {
      const hay = `${post.title || ""} ${post.content || ""}`.toLowerCase();
      if (!hay.includes(queryText)) return false;
    }
    return true;
  });

  listEl.innerHTML = "";
  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="py-12 text-center text-calm-muted font-bold">
        ${publishedPosts.length === 0 ? "هێشتا هیچ پۆستێک بڵاونەکراوەتەوە." : "هیچ پۆستێک لەم بەشەدا نەدۆزرایەوە."}
      </div>
    `;
    return;
  }

  filtered.forEach((post) => {
    const sec = post.sectionId ? liveSections.find((s) => s.id === post.sectionId) : null;
    const secColor = sec ? (SECTION_COLORS[sec.color] || SECTION_COLORS.teal) : null;
    const imgs = Array.isArray(post.images) && post.images.length ? post.images : (post.image ? [post.image] : []);

    const card = document.createElement("article");
    card.className = post.isPinned
      ? "rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/45 to-white p-4 sm:p-5 transition shadow-xs"
      : "rounded-2xl border border-slate-200/90 bg-slate-50/75 hover:bg-white p-4 sm:p-5 transition shadow-xs";

    // Header Row (Badges + Title + Date)
    const topMeta = document.createElement("div");
    topMeta.className = "flex flex-wrap items-center justify-between gap-2 mb-2";

    const badgeGroup = document.createElement("div");
    badgeGroup.className = "flex flex-wrap items-center gap-1.5";

    if (post.isPinned) {
      const pinBadge = document.createElement("span");
      pinBadge.className = "px-2.5 py-0.5 rounded-lg bg-amber-400 text-stone-950 text-xs font-black";
      pinBadge.textContent = "★ جێگیرکراو";
      badgeGroup.appendChild(pinBadge);
    }

    if (sec) {
      const secBadge = document.createElement("span");
      secBadge.className = "px-2.5 py-0.5 rounded-lg text-xs font-black";
      secBadge.style.backgroundColor = secColor.bg;
      secBadge.style.color = secColor.text;
      secBadge.textContent = sec.name;
      badgeGroup.appendChild(secBadge);
    }

    topMeta.appendChild(badgeGroup);

    if (post.createdAt && typeof post.createdAt.toDate === "function") {
      const dateEl = document.createElement("span");
      dateEl.dir = "ltr";
      dateEl.className = "text-xs font-extrabold px-2.5 py-1 rounded-xl bg-calm-tealSoft text-calm-tealDark shrink-0";
      dateEl.textContent = post.createdAt.toDate().toLocaleString("ar-IQ", {
        dateStyle: "medium",
        timeStyle: "short"
      });
      topMeta.appendChild(dateEl);
    }

    const titleEl = document.createElement("h3");
    titleEl.className = "text-lg sm:text-xl font-black text-calm-ink pb-2 mb-2 border-b border-slate-200/70";
    if (post.title) titleEl.setAttribute("data-no-i18n", "1");
    titleEl.textContent = post.title || "بێ ناونیشان";

    const bodyEl = document.createElement("p");
    bodyEl.className = "text-sm sm:text-base font-semibold text-slate-700 leading-relaxed whitespace-pre-line";
    bodyEl.setAttribute("data-no-i18n", "1");
    bodyEl.textContent = post.content || "";

    if (badgeGroup.childNodes.length > 0 || topMeta.childNodes.length > 1) {
      card.appendChild(topMeta);
    }
    card.appendChild(titleEl);
    card.appendChild(bodyEl);

    // Compressed Images Gallery
    if (imgs.length > 0) {
      const gallery = document.createElement("div");
      gallery.className = imgs.length === 1
        ? "mt-3.5"
        : imgs.length === 2
          ? "mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          : "mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5";

      imgs.forEach((src) => {
        const imgEl = document.createElement("img");
        imgEl.src = src;
        imgEl.alt = post.title || "وێنەی پۆست";
        imgEl.loading = "lazy";
        imgEl.className = imgs.length === 1
          ? "w-full max-h-96 object-contain rounded-2xl border border-slate-200 bg-white cursor-zoom-in"
          : "w-full h-52 object-cover rounded-2xl border border-slate-200 bg-white cursor-zoom-in hover:opacity-95 transition";
        imgEl.addEventListener("click", () => openLightbox(src));
        gallery.appendChild(imgEl);
      });
      card.appendChild(gallery);
    }

    // External Attachment / YouTube Video
    if (post.linkUrl && /^https?:\/\//i.test(post.linkUrl)) {
      const ytId = extractYoutubeId(post.linkUrl);
      if (ytId) {
        const videoWrap = document.createElement("div");
        videoWrap.className = "mt-3.5 rounded-2xl overflow-hidden border border-slate-200 bg-black aspect-video max-w-2xl";
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(ytId)}`;
        iframe.title = post.title || "ڤیدیۆی یوتیوب";
        iframe.className = "w-full h-full";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        videoWrap.appendChild(iframe);
        card.appendChild(videoWrap);
      }

      const linkBtn = document.createElement("a");
      linkBtn.href = post.linkUrl;
      linkBtn.target = "_blank";
      linkBtn.rel = "noopener noreferrer";
      linkBtn.className = "smart-btn mt-3.5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-calm-teal hover:bg-calm-tealDark text-white font-extrabold text-xs sm:text-sm shadow-xs";
      linkBtn.textContent = post.linkLabel || (ytId ? "بینین لە YouTube" : "کردنەوەی بەستەری پاشکۆ");
      card.appendChild(linkBtn);
    }

    listEl.appendChild(card);
  });
}

if (searchInputEl) {
  searchInputEl.addEventListener("input", renderPostsFeed);
}

if (listEl) {
  onSnapshot(
    collection(db, "sections"),
    (snap) => {
      liveSections = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return ta - tb;
        });
      if (activeSectionId !== "all" && !liveSections.some((s) => s.id === activeSectionId)) {
        activeSectionId = "all";
      }
      renderSectionPills();
      renderPostsFeed();
    },
    () => {}
  );

  onSnapshot(
    collection(db, "posts"),
    (snap) => {
      livePosts = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const pinDiff = (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0);
          if (pinDiff !== 0) return pinDiff;
          return getPostMs(b) - getPostMs(a);
        });
      renderSectionPills();
      renderPostsFeed();
    },
    (error) => {
      listEl.innerHTML = `
        <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-bold text-sm">
          هەڵە لە خوێندنەوەی پۆستەکان: ${error.message}
        </div>
      `;
    }
  );
}

/* =========================================================================
   16. USER FEEDBACK SUBMISSION & LIVE HISTORY (FIRESTORE: feedback)
========================================================================= */
const feedbackForm = document.getElementById("feedback-form");
const feedbackTypeSelect = document.getElementById("feedback-type-select");
const feedbackSectionSelect = document.getElementById("feedback-section-select");
const feedbackMessageInput = document.getElementById("feedback-message-input");
const feedbackSubmitBtn = document.getElementById("feedback-submit-btn");
const feedbackStatusMsg = document.getElementById("feedback-status-msg");
const myFeedbackListEl = document.getElementById("my-feedback-list");
const myFeedbackCountEl = document.getElementById("my-feedback-count");

let unsubMyFeedback = null;

function stopMyFeedbackListener() {
  if (unsubMyFeedback) {
    unsubMyFeedback();
    unsubMyFeedback = null;
  }
  if (myFeedbackCountEl) myFeedbackCountEl.textContent = "0";
  if (myFeedbackListEl) {
    myFeedbackListEl.innerHTML = `<div class="py-10 text-center text-xs sm:text-sm font-bold text-calm-muted">هێشتا هیچ فیدباکێکت نەناردووە.</div>`;
  }
}

function getFeedbackTypeBadge(type) {
  if (type === "bug") return { label: "ناڕێکی / کێشەی تەکنیکی", cls: "bg-rose-50 text-rose-700 border-rose-200" };
  if (type === "suggestion") return { label: "پێشنیار بۆ باشترکردن", cls: "bg-calm-tealSoft text-calm-tealDark border-calm-teal/20" };
  return { label: "تێبینیی گشتی", cls: "bg-slate-100 text-slate-700 border-slate-200" };
}

function getFeedbackStatusBadge(status) {
  if (status === "resolved") return { label: "چارەسەرکراو", cls: "bg-emerald-100 text-emerald-800" };
  if (status === "read") return { label: "خوێندراوەتەوە", cls: "bg-sky-100 text-sky-800" };
  return { label: "نوێ", cls: "bg-amber-100 text-amber-900" };
}

function renderMyFeedbackItems(items) {
  if (myFeedbackCountEl) myFeedbackCountEl.textContent = String(items.length);
  if (!myFeedbackListEl) return;
  myFeedbackListEl.innerHTML = "";
  if (items.length === 0) {
    myFeedbackListEl.innerHTML = `<div class="py-10 text-center text-xs sm:text-sm font-bold text-calm-muted">هێشتا هیچ فیدباکێکت نەناردووە.</div>`;
    return;
  }
  items.forEach((item) => {
    const tInfo = getFeedbackTypeBadge(item.type);
    const sInfo = getFeedbackStatusBadge(item.status);
    const card = document.createElement("div");
    card.className = "rounded-2xl border border-[#EAE7F2] bg-[#FAF9FC] p-3.5 space-y-2";

    const top = document.createElement("div");
    top.className = "flex flex-wrap items-center justify-between gap-1.5";

    const badges = document.createElement("div");
    badges.className = "flex flex-wrap items-center gap-1.5";

    const tb = document.createElement("span");
    tb.className = `px-2.5 py-0.5 rounded-lg border text-[11px] font-black ${tInfo.cls}`;
    tb.textContent = tInfo.label;
    badges.appendChild(tb);

    const sb = document.createElement("span");
    sb.className = `px-2.5 py-0.5 rounded-lg text-[11px] font-black ${sInfo.cls}`;
    sb.textContent = sInfo.label;
    badges.appendChild(sb);
    top.appendChild(badges);

    if (item.createdAt && typeof item.createdAt.toDate === "function") {
      const dt = document.createElement("span");
      dt.dir = "ltr";
      dt.setAttribute("data-no-i18n", "1");
      dt.className = "text-[11px] font-bold text-calm-muted";
      dt.textContent = item.createdAt.toDate().toLocaleDateString("en-GB");
      top.appendChild(dt);
    }

    const msg = document.createElement("p");
    msg.setAttribute("data-no-i18n", "1");
    msg.className = "text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed whitespace-pre-line break-words";
    msg.textContent = item.message || "";

    card.appendChild(top);
    card.appendChild(msg);
    myFeedbackListEl.appendChild(card);
  });
}

function startMyFeedbackListener(user) {
  stopMyFeedbackListener();
  if (!user || !myFeedbackListEl) return;
  try {
    const q = query(collection(db, "feedback"), where("uid", "==", user.uid));
    unsubMyFeedback = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : Date.now();
            const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : Date.now();
            return tb - ta;
          });
        renderMyFeedbackItems(items);
      },
      () => {}
    );
  } catch (_) {}
}

if (feedbackForm) {
  feedbackForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const message = (feedbackMessageInput?.value || "").trim();
    if (message.length < 5) {
      if (feedbackStatusMsg) {
        feedbackStatusMsg.textContent = "تکایە لانیکەم ٥ پیت بنووسە.";
        feedbackStatusMsg.style.color = "#dc2626";
      }
      return;
    }

    if (feedbackSubmitBtn) feedbackSubmitBtn.disabled = true;
    if (feedbackStatusMsg) {
      feedbackStatusMsg.textContent = "خەریکی ناردنی فیدباکە...";
      feedbackStatusMsg.style.color = "#59449F";
    }

    try {
      const payload = window.__polBridge ? window.__polBridge.getSyncPayload() : {};
      const prof = payload.profile || {};
      await addDoc(collection(db, "feedback"), {
        uid: currentUser.uid,
        email: currentUser.email || "",
        teacherName: prof.name || "",
        school: prof.school || "",
        type: feedbackTypeSelect?.value || "suggestion",
        section: feedbackSectionSelect?.value || "general",
        message,
        lang: localStorage.getItem("polakam_lang") || "ckb",
        status: "new",
        createdAt: serverTimestamp()
      });

      if (feedbackMessageInput) feedbackMessageInput.value = "";
      if (feedbackStatusMsg) {
        feedbackStatusMsg.textContent = "سوپاس! فیدباکەکەت بە سەرکەوتوویی گەیشتە بەڕێوەبەر ✓";
        feedbackStatusMsg.style.color = "#16a34a";
      }
      if (window.__polBridge) {
        window.__polBridge.showToast("سوپاس! فیدباکەکەت بە سەرکەوتوویی گەیشتە بەڕێوەبەر ✓");
      }
    } catch (err) {
      if (feedbackStatusMsg) {
        feedbackStatusMsg.textContent = translateAuthErr(err);
        feedbackStatusMsg.style.color = "#dc2626";
      }
    } finally {
      if (feedbackSubmitBtn) feedbackSubmitBtn.disabled = false;
    }
  });
}

/* =========================================================================
   17. IN-APP ACTIVATION PANEL FORM HANDLER (3 PLANS: 30 / 90 / 365 DAYS)
========================================================================= */
const panelActForm = document.getElementById("panel-activation-form");
const panelActInput = document.getElementById("panel-activation-code-input");
const panelActBtn = document.getElementById("panel-activation-submit-btn");
const panelActStatus = document.getElementById("panel-activation-status");

if (panelActInput) {
  panelActInput.addEventListener("input", () => {
    const pos = panelActInput.selectionStart;
    panelActInput.value = panelActInput.value.toUpperCase();
    try { panelActInput.setSelectionRange(pos, pos); } catch (_) {}
  });
}

if (panelActForm) {
  panelActForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const code = normalizeActivationCode(panelActInput?.value);
    if (!code || code.length < 4) {
      if (panelActStatus) {
        panelActStatus.textContent = "تکایە کۆدێکی چالاککردنی دروست بنووسە.";
        panelActStatus.style.color = "#dc2626";
      }
      return;
    }

    if (panelActBtn) panelActBtn.disabled = true;
    if (panelActStatus) {
      panelActStatus.textContent = "خەریکی پشکنین و چالاککردنی کۆدەکەیە...";
      panelActStatus.style.color = "#59449F";
    }

    try {
      const codeRef = doc(db, "activationCodes", code);
      const subRef = doc(db, "subscriptions", currentUser.uid);

      await runTransaction(db, async (tx) => {
        const codeSnap = await tx.get(codeRef);
        if (!codeSnap.exists()) throw new Error("CODE_NOT_FOUND");
        const cData = codeSnap.data();
        if (cData.revoked === true) throw new Error("CODE_REVOKED");
        if (cData.used === true) {
          if (cData.usedByUid === currentUser.uid) throw new Error("CODE_USED_BY_SELF");
          throw new Error("CODE_ALREADY_USED");
        }

        const resolvedDays = Number(cData.durationDays) || ANNUAL_DURATION_DAYS;
        const resolvedPlan = cData.plan || (resolvedDays <= 31 ? "monthly" : resolvedDays <= 100 ? "quarterly" : "annual");

        tx.update(codeRef, {
          used: true,
          usedByUid: currentUser.uid,
          usedByEmail: currentUser.email || "",
          usedAt: serverTimestamp()
        });

        tx.set(subRef, {
          uid: currentUser.uid,
          email: currentUser.email || "",
          code: cData.code || code,
          plan: resolvedPlan,
          durationDays: resolvedDays,
          status: "active",
          activatedAt: serverTimestamp()
        });
      });

      panelActForm.reset();
      if (panelActStatus) {
        panelActStatus.textContent = "هەژمارەکەت بە سەرکەوتوویی چالاک کرا ✓";
        panelActStatus.style.color = "#16a34a";
      }
      if (window.__polBridge) {
        window.__polBridge.showToast("بەخێربێیت! هەژمارەکەت بە سەرکەوتوویی چالاک کرا ✓");
      }
    } catch (err) {
      let msg = translateAuthErr(err);
      if (err?.message === "CODE_NOT_FOUND") msg = "ئەم کۆدە بوونی نییە یان بە هەڵە نووسراوە.";
      else if (err?.message === "CODE_REVOKED") msg = "ئەم کۆدە هەڵوەشێنراوەتەوە و کار ناکات.";
      else if (err?.message === "CODE_ALREADY_USED") msg = "ئەم کۆدە پێشتر بۆ هەژمارێکی تر بەکارهاتووە (هەر کۆدێک بۆ یەک ئەکاونتە).";
      else if (err?.message === "CODE_USED_BY_SELF") msg = "ئەم کۆدە پێشتر لەسەر ئەم هەژمارەت بەکارهێنراوە.";
      if (panelActStatus) {
        panelActStatus.textContent = msg;
        panelActStatus.style.color = "#dc2626";
      }
    } finally {
      if (panelActBtn) panelActBtn.disabled = false;
    }
  });
}
