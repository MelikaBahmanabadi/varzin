(() => {
  'use strict';

  const S = window.VarzinScience;
  const A = window.VarzinArt;
  const X = window.VarzinExtraScreens;
  const Repo = window.VarzinRepo;
  const C = window.VarzinCoachUI;

  const I18N = {
    EN: {
      nav_today: 'Today',
      nav_progress: 'Progress',
      nav_library: 'Library',
      nav_profile: 'Profile',
      today_focus: "TODAY'S FOCUS",
      start_workout: 'Start workout',
      resume_workout: 'Resume session',
      this_week: 'This week',
      volume: 'VOLUME',
      sets: 'SETS',
      prs: 'PRS',
      activity: 'Activity',
      recommended: 'Recommended',
      routines: 'Routines',
      tools: 'Tools',
      journal: 'Journal',
      nutrition: 'Nutrition',
      smart_coach: 'Smart Science Coach',
      body_map: 'Train & Focus',
      recovery: 'Recovery',
      routes: 'Routes',
      settings: 'Settings',
      progress: 'Progress',
      library: 'Exercise Library',
      profile: 'Profile'
    },
    FA: {
      nav_today: 'امروز',
      nav_progress: 'پیشرفت',
      nav_library: 'حرکات',
      nav_profile: 'پروفایل',
      today_focus: 'تمرکز امروز',
      start_workout: 'شروع تمرین',
      resume_workout: 'ادامه تمرین',
      this_week: 'این هفته',
      volume: 'حجم کل',
      sets: 'ست‌ها',
      prs: 'رکوردها',
      activity: 'فعالیت ۱۶ هفته',
      recommended: 'پیشنهادی',
      routines: 'برنامه‌ها',
      tools: 'ابزارها',
      journal: 'یادداشت',
      nutrition: 'تغذیه و ریزمغذی‌ها',
      smart_coach: 'مربی هوشمند علمی',
      body_map: 'انتخاب تمرکز',
      recovery: 'ریکاوری',
      routes: 'مسیرها',
      settings: 'تنظیمات',
      progress: 'گزارش پیشرفت',
      library: 'بانک حرکات',
      profile: 'پروفایل'
    },
    AR: {
      nav_today: 'اليوم',
      nav_progress: 'التقدم',
      nav_library: 'التمارين',
      nav_profile: 'الملف',
      today_focus: 'تركيز اليوم',
      start_workout: 'ابدأ التمرين',
      resume_workout: 'استئناف الجلسة',
      this_week: 'هذا الأسبوع',
      volume: 'الحجم',
      sets: 'المجموعات',
      prs: 'الأرقام',
      activity: 'النشاط',
      recommended: 'مقترح',
      routines: 'الروتين',
      tools: 'الأدوات',
      journal: 'المذكرات',
      nutrition: 'التغذية والمغذيات',
      smart_coach: 'المدرب الذكي العلمي',
      body_map: 'اختر التركيز',
      recovery: 'الاستشفاء',
      routes: 'المسارات',
      settings: 'الإعدادات',
      progress: 'التقدم',
      library: 'مكتبة التمارين',
      profile: 'الملف الشخصي'
    },
    DE: {
      nav_today: 'Heute',
      nav_progress: 'Fortschritt',
      nav_library: 'Bibliothek',
      nav_profile: 'Profil',
      today_focus: 'HEUTIGER FOKUS',
      start_workout: 'Training starten',
      resume_workout: 'Sitzung fortsetzen',
      this_week: 'Diese Woche',
      volume: 'VOLUMEN',
      sets: 'SÄTZE',
      prs: 'PRS',
      activity: 'Aktivität',
      recommended: 'Empfohlen',
      routines: 'Routinen',
      tools: 'Tools',
      journal: 'Tagebuch',
      nutrition: 'Ernährung',
      smart_coach: 'Smarter Wissenschafts-Coach',
      body_map: 'Fokus wählen',
      recovery: 'Erholung',
      routes: 'Routen',
      settings: 'Einstellungen',
      progress: 'Fortschritt',
      library: 'Übungsbibliothek',
      profile: 'Profil'
    }
  };

  function localDateStr(ms) {
    const d = ms != null ? new Date(ms) : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function todayStr() {
    return localDateStr();
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let state = Repo.defaultAthleteAppState();
  let meta = Repo.defaultMeta();
  let accounts = [];
  let activeAccount = null;
  let coachProfiles = [];
  let clients = [];
  let programs = [];
  let assignments = [];
  let coachNotes = [];
  let storageInfo = null;
  let pendingZipInspection = null;
  const exShowCustomPhoto = {};

  let exercisesCatalog = [];
  let foodsCatalog = [];

  // UI View State
  let authMode = 'login';
  let authError = '';
  let authDraft = { name: '', username: '', password: '', extra: '', loginUser: '', loginPass: '' };

  function captureAuthDraft() {
    const rName = document.getElementById('auth-reg-name');
    const rUser = document.getElementById('auth-reg-user');
    const rPass = document.getElementById('auth-reg-pass');
    const rExtra = document.getElementById('auth-reg-extra');
    const lUser = document.getElementById('auth-login-user');
    const lPass = document.getElementById('auth-login-pass');
    if (rName) authDraft.name = rName.value;
    if (rUser) authDraft.username = rUser.value;
    if (rPass) authDraft.password = rPass.value;
    if (rExtra) authDraft.extra = rExtra.value;
    if (lUser) authDraft.loginUser = lUser.value;
    if (lPass) authDraft.loginPass = lPass.value;
  }
  let coachClientQuery = '';
  let currentTab = 'today';
  let navStack = []; // history of { tab, subRoute }
  let subRoute = null;
  let coachTab = 'plan';
  let trainTab = 'focus';
  let toolId = null;
  let libQuery = '';
  let libMuscle = 'ALL';
  let libEq = 'ALL';
  let libFavOnly = false;
  let pickSelected = new Set();
  let selectedMuscles = new Set();
  let trainDeload = false;
  let progMapMode = 'WEEK';
  let progSelectedMuscle = null;
  let settingsQuery = '';
  let modalExQuery = '';
  let modalExMuscle = 'ALL';
  let progDraft = { editingProgramId: '', assignClientId: '', title: '', goal: 'Hypertrophy', weeks: 6, activeDayIdx: 0, days: [{ title: 'Day 1 — Push / Full', slugs: [] }] };
  let dietDraft = { editingDietId: '', clientId: '', title: '', goal: 'RECOMPOSITION', targetCalories: 2200, targetProteinG: 155, targetCarbsG: 230, targetFatG: 70, waterLiters: 2.5, guidelines: '', activeMealIdx: 0, cuisineFilter: 'ALL', foodQuery: '', meals: [] };
  let shareDraft = { clientId: '', programId: '', dietId: '', scope: 'BOTH', phone: '' };
  let routineDraft = { name: '', desc: '', slugs: [] };

  const toolVars = { weightKg: 80, reps: 8, pct: 80, bodyWeightKg: 75, heightCm: 178, age: 28, goalIdx: 1, waistCm: 82, neckCm: 38, bodyFatPct: 16, rpe: 8, runKm: 5, runMinutes: 26 };
  const nutrState = { dayOffset: 0, activeSlot: 'Lunch', microSlot: null, microCat: 'ALL' };
  const assessState = { cat: 'ALL', testType: 'RESTING_HR', primaryVal: '', secondaryVal: '' };
  let foodPickerState = { query: '', cuisine: 'ALL', filterBySlot: true, selectedId: null, stateMode: 'COOKED', grams: 150, subsFor: null };
  let recipeBuilder = { name: '', servings: 2, items: [] };
  let recoveryModalTimer = { interval: null, totalSec: 900, leftSec: 900, running: false, tempC: 85, rounds: 1 };
  let breathState = { interval: null, pattern: 'BOX', durationMin: 5, elapsedSec: 0, running: false };
  let exStopwatch = { interval: null, running: false, ms: 0 };

  // Session Rest Timer State
  let restTimerSec = 0;
  let restTotalSec = 90;
  let restPaused = false;
  let sessionPaused = false;

  function applyRepoSnap(snap) {
    if (!snap) return;
    meta = snap.meta || Repo.defaultMeta();
    state = Object.assign(Repo.defaultAthleteAppState(), snap.appState || {}, {
      prefs: Object.assign(Repo.defaultAthleteAppState().prefs, (snap.appState && snap.appState.prefs) || {})
    });
    state.dietPlans = Array.isArray(state.dietPlans) ? state.dietPlans : [];
    accounts = snap.accounts || [];
    activeAccount = snap.activeAccount || null;
    coachProfiles = snap.coachProfiles || [];
    clients = snap.clients || [];
    programs = snap.programs || [];
    assignments = snap.assignments || [];
    coachNotes = snap.notes || [];

    if (activeAccount) {
      const isCoach = activeAccount.role === 'COACH';
      const validCoachTabs = ['coach-clients', 'coach-programs', 'coach-diets', 'library'];
      const validUserTabs = ['today', 'progress', 'library', 'profile'];
      if (isCoach && !validCoachTabs.includes(currentTab)) currentTab = 'coach-clients';
      if (!isCoach && !validUserTabs.includes(currentTab)) currentTab = 'today';
    }
  }

  function refreshStorageInfo() {
    Repo.getStorageBreakdown().then((info) => {
      storageInfo = info;
      const el = document.getElementById('settings-storage-summary');
      if (el) {
        el.textContent = `Data: ${Repo.formatBytes(info.dataBytes)} · Media (${info.mediaCount}): ${Repo.formatBytes(info.mediaBytes)}${info.quotaBytes ? ` · Device Quota: ${Repo.formatBytes(info.quotaBytes)}` : ''}`;
      }
    }).catch(() => {});
  }

  function saveState() {
    Repo.saveAppState(state).catch((err) => {
      toast(err && err.message ? err.message : 'Storage write failed');
    });
    refreshStorageInfo();
  }

  function isRtl() { return state.prefs.lang === 'FA' || state.prefs.lang === 'AR'; }
  function isFa() { return state.prefs.lang === 'FA'; }
  function tr4(en, fa, ar, de) {
    const l = state.prefs.lang || 'FA';
    if (l === 'FA') return fa;
    if (l === 'AR') return ar;
    if (l === 'DE') return de;
    return en;
  }
  function nextLangCode(cur) {
    const order = ['EN', 'FA', 'AR', 'DE'];
    const i = order.indexOf(cur || 'EN');
    return order[(i + 1) % order.length];
  }
  function t(k) { return (I18N[state.prefs.lang] || I18N.EN)[k] || k; }
  function effectiveIsDark() {
    if (state.prefs.theme === 'light') return false;
    if (state.prefs.theme === 'dark') return true;
    return !window.matchMedia || window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function formatWeight(kg) {
    const v = Number(kg) || 0;
    if (state.prefs.unit === 'lb') return `${(v * 2.20462).toFixed(1)} lb`;
    return `${v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)} kg`;
  }

  function formatVolume(kg) {
    const v = state.prefs.unit === 'lb' ? (kg * 2.20462) : kg;
    if (v >= 1000) return `${(v / 1000).toFixed(1)} t`;
    return `${Math.round(v)} ${state.prefs.unit}`;
  }

  function toast(msg) {
    const el = document.getElementById('toast-pill');
    el.textContent = window.VarzinI18N ? window.VarzinI18N.translateText(msg, state.prefs.lang) : msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function playRestOverAlert() {
    if (state.prefs.soundEnabled !== false) {
      try {
        const audio = new Audio('./assets/audio/rest_over.wav');
        audio.volume = 0.8;
        audio.play().catch(() => {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          const ctx = new Ctx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.18);
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.35);
        });
      } catch { /* ignore */ }
    }
    if (state.prefs.vibrationEnabled !== false && navigator.vibrate) {
      try { navigator.vibrate([120, 60, 120]); } catch { /* ignore */ }
    }
  }

  function applyThemeAndLang() {
    const html = document.documentElement;
    const isDark = effectiveIsDark();
    html.setAttribute('data-theme', isDark ? 'dark' : 'light');
    html.setAttribute('dir', isRtl() ? 'rtl' : 'ltr');
    html.setAttribute('lang', state.prefs.lang === 'FA' ? 'fa' : state.prefs.lang === 'AR' ? 'ar' : state.prefs.lang === 'DE' ? 'de' : 'en');
    document.body.classList.toggle('snow-on', !!state.prefs.snow);
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#050505' : '#F4F6F3');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
    if (window.VarzinI18N) window.VarzinI18N.apply(state.prefs.lang);
  }

  function navigateTo(route, tab) {
    navStack.push({ tab: currentTab, subRoute });
    if (tab) currentTab = tab;
    subRoute = route || null;
    if (route !== 'tools') toolId = null;
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function goBack() {
    if (subRoute === 'tools' && toolId) { toolId = null; render(); return; }
    const prev = navStack.pop();
    if (prev) {
      currentTab = prev.tab;
      subRoute = prev.subRoute;
    } else {
      subRoute = null;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function allExercises() {
    return exercisesCatalog.concat(state.customExercises || []);
  }

  function activeGymEquipmentSet() {
    if (!state.prefs.activeGymPlaceId) return null;
    const gp = (state.gymPlaces || []).find((g) => g.id === state.prefs.activeGymPlaceId);
    return gp ? new Set(gp.equipment || []) : null;
  }

  function computeCoachSnapshot() {
    const recentKcal = (() => {
      const cut = Date.now() - 7 * 86400000;
      const done = state.workouts.filter((w) => w.finishedAt >= cut);
      if (!done.length) return 0;
      const total = done.reduce((s, w) => s + Math.round(((w.durationSec || 0) / 60) * 6.5), 0);
      return Math.round(total / 7);
    })();
    const p = Object.assign({}, state.prefs, { medicalFlags: state.prefs.medicalFlags || [] });
    const energy = S.calculateEnergyAndTargets(p, recentKcal, state.bodyMetrics);
    const protocols = S.evaluateProtocols(p, energy.targetDailyKcal, state.bodyMetrics);
    const activeProtoEval = protocols.find((e) => e.spec.id === p.protocolId) || protocols[0];
    const macros = activeProtoEval ? activeProtoEval.macroPreview : S.calculateMacroTargets(p, energy.targetDailyKcal);
    const evaluatedAssessments = (state.assessments || []).map((a) => S.evaluateFitnessTest(a.type, a.primaryVal, a.secondaryVal, p));
    const latestAssessTs = state.assessments.length ? Math.max(...state.assessments.map((a) => a.ts || 0)) : null;
    const plan = S.buildTrainingPlan(p, evaluatedAssessments, p.targetDaysPerWeek || p.weeklyGoal, activeGymEquipmentSet(), allExercises(), latestAssessTs);
    const progression = S.evaluateProgression(state.workouts, state.bodyMetrics, 10);
    const auditTrail = S.buildAuditTrail(p, energy, macros, activeProtoEval, evaluatedAssessments, plan);
    return { p, energy, protocols, activeProtoEval, macros, plan, progression, auditTrail };
  }

  function workoutVolume(w) {
    return (w.exercises || []).reduce((s, e) => s + (e.sets || []).filter((st) => st.done).reduce((s2, st) => s2 + (Number(st.kg) || 0) * (Number(st.reps) || 0), 0), 0);
  }
  function workoutSetsCount(w) {
    return (w.exercises || []).reduce((s, e) => s + (e.sets || []).filter((st) => st.done).length, 0);
  }

  function bestHistoricalEpley(slug) {
    let best = 0;
    state.workouts.forEach((w) => (w.exercises || []).forEach((e) => {
      if (e.slug !== slug) return;
      (e.sets || []).filter((st) => st.done).forEach((st) => {
        const est = S.epley1Rm(st.kg, st.reps);
        if (est > best) best = est;
      });
    }));
    return best;
  }

  function previousSetsForSlug(slug) {
    const sorted = state.workouts.slice().sort((a, b) => (b.finishedAt || 0) - (a.finishedAt || 0));
    for (const w of sorted) {
      const ex = (w.exercises || []).find((e) => e.slug === slug);
      if (ex && ex.sets && ex.sets.length) return ex.sets;
    }
    return [];
  }

  function computeMuscleMetrics() {
    const allMuscles = ['CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'FOREARMS', 'CORE', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES'];
    const weekSets = {}, monthSets = {}, lastTrainedMs = {};
    allMuscles.forEach((m) => { weekSets[m] = 0; monthSets[m] = 0; lastTrainedMs[m] = 0; });
    const catalog = allExercises();
    const now = Date.now();
    const weekCut = now - 7 * 86400000;
    const monthCut = now - 30 * 86400000;

    state.workouts.forEach((w) => {
      const ts = w.finishedAt || w.startedAt || 0;
      (w.exercises || []).forEach((ex) => {
        const setsDone = (ex.sets || []).filter((s) => s.done).length;
        if (!setsDone) return;
        const def = catalog.find((c) => c.slug === ex.slug);
        const pm = def ? def.primaryMuscle : 'CHEST';
        const sec = def && Array.isArray(def.secondaryMuscles) ? def.secondaryMuscles : [];
        if (pm in monthSets) {
          if (ts >= weekCut) weekSets[pm] += setsDone;
          if (ts >= monthCut) monthSets[pm] += setsDone;
          if (ts > lastTrainedMs[pm]) lastTrainedMs[pm] = ts;
        }
        sec.forEach((sm) => {
          if (sm in monthSets) {
            if (ts >= weekCut) weekSets[sm] += setsDone * 0.5;
            if (ts >= monthCut) monthSets[sm] += setsDone * 0.5;
            if (ts > lastTrainedMs[sm]) lastTrainedMs[sm] = ts;
          }
        });
      });
    });

    const mapValues = {};
    let recSum = 0;
    allMuscles.forEach((m) => {
      const hrs = lastTrainedMs[m] ? (now - lastTrainedMs[m]) / 3600000 : 999;
      const rec = Math.max(0.1, Math.min(1, hrs / 72));
      recSum += rec;
      if (progMapMode === 'WEEK') mapValues[m] = Math.min(1, weekSets[m] / 12);
      else if (progMapMode === 'THIRTY_DAYS') mapValues[m] = Math.min(1, monthSets[m] / 40);
      else if (progMapMode === 'RECOVERY') mapValues[m] = rec;
      else mapValues[m] = weekSets[m] > 0 ? Math.max(0, 1 - weekSets[m] / 10) : 1;
    });
    return { weekSets, monthSets, lastTrainedMs, mapValues, avgRecoveryPct: Math.round((recSum / allMuscles.length) * 100) };
  }

  function startWorkout(title, slugs, opts) {
    const o = opts || {};
    const catalog = allExercises();
    const mult = o.deload ? 0.7 : 1;
    const list = (slugs && slugs.length ? slugs : ['pull-up', 'barbell-bent-over-row', 'barbell-curl']).map((slug) => {
      const ex = catalog.find((e) => e.slug === slug);
      const prev = previousSetsForSlug(slug);
      const meta = state.exerciseMeta[slug] || {};
      const setsCount = prev.length ? Math.min(4, Math.max(2, prev.length)) : 3;
      const sets = Array.from({ length: setsCount }, (_, idx) => {
        const ps = prev[idx] || prev[0];
        const w = ps ? Math.round((ps.kg * mult) / 2.5) * 2.5 : (ex && ex.equipment === 'BODYWEIGHT' ? 0 : (o.deload ? 27.5 : 40));
        return { kg: w, reps: ps ? ps.reps : 10, kind: 'NORMAL', done: false };
      });
      return {
        slug,
        name: ex ? ex.name : slug,
        restSec: meta.restSec || state.prefs.defaultRestSec || 90,
        supersetGroup: null,
        sets
      };
    });

    state.activeSession = {
      id: `ws_${Date.now()}`,
      title: o.deload ? `${title} (Deload 70%)` : title,
      scheduledId: o.scheduledId || null,
      startedAt: Date.now(),
      exercises: list
    };
    sessionPaused = false;
    restTimerSec = 0;
    restPaused = false;
    saveState();
    navigateTo('session');
  }

  function updateBottomNav() {
    const bottomNav = document.getElementById('bottom-nav');
    const inSession = subRoute === 'session';
    if (!activeAccount || inSession) {
      bottomNav.classList.add('hidden');
      return;
    }
    bottomNav.classList.remove('hidden');
    const isCoach = activeAccount.role === 'COACH';
    const tabs = isCoach
      ? [
          { tab: 'coach-clients', ico: 'clients', label: tr4('Clients', 'شاگردان', 'المتدربون', 'Klienten') },
          { tab: 'coach-programs', ico: 'programs', label: tr4('Workouts', 'تمرین', 'التمارين', 'Training') },
          { tab: 'coach-diets', ico: 'diet', label: tr4('Diet', 'رژیم', 'حمية', 'Diät') },
          { tab: 'library', ico: 'dumbbell', label: t('nav_library') }
        ]
      : [
          { tab: 'today', ico: 'home', label: t('nav_today') },
          { tab: 'progress', ico: 'trending', label: t('nav_progress') },
          { tab: 'library', ico: 'dumbbell', label: t('nav_library') },
          { tab: 'profile', ico: 'person', label: t('nav_profile') }
        ];

    tabs.forEach((cfg, idx) => {
      const btn = document.getElementById(`nav-tab-${idx}`);
      if (!btn) return;
      btn.setAttribute('data-tab', cfg.tab);
      btn.dataset.tab = cfg.tab;
      btn.setAttribute('aria-label', cfg.label);
      btn.querySelector('.nav-ico').innerHTML = A.icon(cfg.ico);
      btn.querySelector('.nav-lbl').textContent = cfg.label;
      btn.classList.toggle('active', !subRoute && currentTab === cfg.tab);
    });

    const fab = document.getElementById('nav-start-btn');
    if (fab) {
      fab.innerHTML = A.icon(isCoach ? 'plus' : 'play');
      fab.setAttribute('aria-label', isCoach ? 'Quick Coach Action' : 'Start Workout');
    }
  }

  // ===================== MAIN RENDER LOOP =====================
  function render() {
    applyThemeAndLang();
    updateBottomNav();

    const activeBar = document.getElementById('active-session-bar');
    const inSession = subRoute === 'session';
    if (activeAccount && state.activeSession && !inSession) {
      activeBar.classList.remove('hidden');
      document.getElementById('active-session-title').textContent = state.activeSession.title;
    } else {
      activeBar.classList.add('hidden');
    }

    const main = document.getElementById('main-content');
    if (!activeAccount) {
      main.innerHTML = C.renderAuthScreen({
        authMode,
        authError,
        authDraft,
        accounts,
        meta,
        appState: state
      });
      bindDynamicEvents();
      if (window.VarzinI18N) window.VarzinI18N.apply(state.prefs.lang);
      return;
    }

    const coachSnap = computeCoachSnapshot();
    const ctx = {
      state,
      appState: state,
      meta,
      accounts,
      activeAccount,
      coachProfiles,
      clients,
      programs,
      assignments,
      notes: coachNotes,
      storageInfo,
      coachClientQuery,
      toolId,
      toolVars,
      nutrState,
      assessState,
      coachTab,
      coachSnap,
      foodsCatalog,
      exercisesCatalog: allExercises()
    };

    if (subRoute === 'tools') main.innerHTML = X.renderToolsScreen(ctx);
    else if (subRoute === 'nutrition') main.innerHTML = X.renderNutritionScreen(ctx);
    else if (subRoute === 'coach') main.innerHTML = X.renderCoachScreen(ctx);
    else if (subRoute === 'gym-hub') main.innerHTML = X.renderGymHubScreen(ctx);
    else if (subRoute === 'recovery') main.innerHTML = X.renderRecoveryScreen(ctx);
    else if (subRoute === 'routes') main.innerHTML = X.renderRoutesScreen(ctx);
    else if (subRoute === 'journal') main.innerHTML = X.renderJournalScreen(ctx);
    else if (subRoute === 'train') main.innerHTML = renderTrainScreen(coachSnap);
    else if (subRoute === 'pick-workout') main.innerHTML = renderPickWorkoutScreen();
    else if (subRoute === 'session') main.innerHTML = renderSessionScreen();
    else if (subRoute === 'settings') main.innerHTML = renderSettingsScreen();
    else if (subRoute && subRoute.startsWith('exercise:')) main.innerHTML = renderExerciseDetailScreen(subRoute.slice(9));
    else if (subRoute && subRoute.startsWith('coach-client:')) main.innerHTML = C.renderCoachClientDetail(subRoute.slice(13), ctx);
    else if (currentTab === 'coach-clients') main.innerHTML = C.renderCoachClients(ctx);
    else if (currentTab === 'coach-programs') main.innerHTML = C.renderCoachPrograms(ctx);
    else if (currentTab === 'coach-diets') main.innerHTML = C.renderCoachDietPlans(ctx);
    else if (currentTab === 'today') main.innerHTML = renderTodayScreen(coachSnap);
    else if (currentTab === 'progress') main.innerHTML = renderProgressScreen();
    else if (currentTab === 'library') main.innerHTML = renderLibraryScreen();
    else if (currentTab === 'profile') main.innerHTML = renderProfileScreen();

    bindDynamicEvents();
    if (window.VarzinI18N) window.VarzinI18N.apply(state.prefs.lang);
  }

  // ===================== TODAY SCREEN =====================
  function renderTodayScreen(snap) {
    const fa = isFa();
    const today = todayStr();
    const streak = S.computeStreak(state.workouts, state.prefs.restDays);
    const loc = window.VarzinI18N ? window.VarzinI18N.locale(state.prefs.lang) : (fa ? 'fa-IR' : 'en-US');
    const dateLabel = new Date().toLocaleDateString(loc, { weekday: 'long', month: 'short', day: 'numeric' });
    const dow = (new Date().getDay() + 6) % 7;
    const focusRoutine = state.routines[dow % Math.max(1, state.routines.length)] || { id: 'free', name: 'Full Body', desc: 'Compound strength session', slugs: ['squat', 'barbell-bench-press', 'barbell-bent-over-row'] };

    const weekAgo = Date.now() - 7 * 86400000;
    const weekWorkouts = state.workouts.filter((w) => (w.finishedAt || 0) >= weekAgo);
    const weekVolume = weekWorkouts.reduce((s, w) => s + workoutVolume(w), 0);
    const weekSets = weekWorkouts.reduce((s, w) => s + workoutSetsCount(w), 0);
    const weekPrs = weekWorkouts.reduce((s, w) => s + (w.prsCount || 0), 0);
    const goalPct = Math.min(1, weekWorkouts.length / Math.max(1, state.prefs.weeklyGoal || 4));
    const wr = 20, wc = 2 * Math.PI * wr;

    const lang = state.prefs.lang || 'FA';
    const tr4 = (en, faTxt, arTxt, deTxt) => (window.VarzinI18N ? window.VarzinI18N.tr4(lang, en, faTxt, arTxt, deTxt) : (fa ? faTxt : en));
    const focusNameMap = {
      'full body': ['فول‌بادی (کل بدن)', 'كامل الجسم', 'Ganzkörper'],
      'pull day': ['روز کششی (پشت و جلو بازو)', 'يوم السحب', 'Pull-Tag'],
      'push day': ['روز فشاری (سینه و سرشانه)', 'يوم الدفع', 'Push-Tag'],
      'leg day': ['روز پا', 'يوم الأرجل', 'Beintag'],
      'upper body': ['بالاتنه', 'الجزء العلوي', 'Oberkörper'],
      'lower body': ['پایین‌تنه', 'الجزء السفلي', 'Unterkörper']
    };
    const localizedRoutineName = (n) => {
      const k = String(n || '').trim().toLowerCase();
      const row = focusNameMap[k];
      if (!row) return n;
      return tr4(n, row[0], row[1], row[2]);
    };
    const focusDesc = focusRoutine.desc === 'Compound strength session'
      ? tr4('Compound strength session', 'تمرین قدرتی چندمفصلی', 'جلسة قوة مركبة', 'Komplexes Krafttraining')
      : (focusRoutine.desc || '');
    const workoutDays = new Set(state.workouts.map((w) => localDateStr(w.startedAt)));
    const dayLabels = lang === 'FA'
      ? ['د', 'س', 'چ', 'پ', 'ج', 'ش', 'ی']
      : lang === 'AR'
        ? ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح']
        : lang === 'DE'
          ? ['M', 'D', 'M', 'D', 'F', 'S', 'S']
          : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const stripHtml = dayLabels.map((lbl, idx) => {
      const d = new Date();
      d.setDate(d.getDate() + (idx - dow));
      const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const done = workoutDays.has(ds);
      return `<div class="day-dot-col"><span class="eyebrow">${lbl}</span><div class="day-circle ${done ? 'done' : idx === dow ? 'today' : ''}">${done ? '✓' : d.getDate()}</div></div>`;
    }).join('');

    const recSlugs = ['barbell-bent-over-row', 'barbell-curl', 'squat', 'barbell-bench-press', 'romanian-deadlift'];
    const catalog = allExercises();
    const recCards = recSlugs.map((slug) => {
      const ex = catalog.find((e) => e.slug === slug) || { slug, name: slug, equipment: 'BARBELL' };
      return `<div class="card card-interactive ex-mini-card" data-action="open-ex" data-slug="${slug}">
        ${A.exerciseArtHtml(slug, { animate: true })}
        <strong style="font-size:13px;line-height:1.25">${esc(ex.name)}</strong>
        <span class="muted" style="font-size:11px">${esc(ex.equipment)}</span>
      </div>`;
    }).join('');

    const todayFoods = state.foodLogs[today] || [];
    const todayKcal = Math.round(todayFoods.reduce((s, f) => s + (f.kcal || 0), 0));
    const kcalGoal = state.prefs.calorieGoal || snap.energy.targetDailyKcal;
    const todayWater = state.waterLogs[today] || 0;
    const waterGoal = state.prefs.waterGoalMl || snap.macros.waterMl;

    const linkedClientId = (activeAccount && activeAccount.linkedProfileId) || (clients[0] && clients[0].id) || null;
    const myAsgn = assignments.filter((a) => a.status === 'ACTIVE' && (!linkedClientId || a.clientId === linkedClientId));
    const myNotes = coachNotes.filter((n) => !linkedClientId || n.clientId === linkedClientId).slice(0, 3);
    const mySched = (state.scheduledSessions || []).filter((s) => s.status === 'SCHEDULED' && (!linkedClientId || s.clientId === linkedClientId));

    return `
      <div class="row-between">
        <div>
          <div class="eyebrow">${t('nav_today')}</div>
          <h1 class="h1">${esc(dateLabel)}</h1>
        </div>
        <div class="row-gap">
          <button type="button" class="streak-pill" data-action="jump-tab" data-tab="progress">${A.icon('flame')}<span>${streak}</span></button>
          <button type="button" class="circle-icon-btn" data-action="nav" data-route="settings" aria-label="Settings">${A.icon('settings')}</button>
        </div>
      </div>

      ${state.activeSession ? `
        <div class="card card-interactive row-between" style="border-color:var(--peach);background:rgba(168,238,45,0.12)" data-action="nav" data-route="session">
          <div><span class="badge-pill warn">${tr4('LIVE WORKOUT', 'تمرین فعال', 'تمرين مباشر', 'LAUFENDES TRAINING')}</span> <strong style="margin-inline-start:6px">${esc(state.activeSession.title)}</strong></div>
          <span class="pill-btn small peach-btn">${t('resume_workout')}</span>
        </div>
      ` : ''}

      ${(myAsgn.length || mySched.length || myNotes.length) ? `
        <div class="card col-gap" style="border-color:rgba(143,163,119,0.45)">
          <span class="eyebrow" style="color:var(--sage)">${tr4('COACH PLAN & NOTES', 'برنامه و نکات مربی', 'خطة وملاحظات المدرب', 'TRAINERPLAN & NOTIZEN')}</span>
          ${myAsgn.map((a) => {
            const prog = programs.find((p) => p.id === a.programId);
            if (!prog) return '';
            return `<div class="sub-box col-gap">
              <strong>${esc(prog.title)}</strong>
              <div class="muted">${esc(a.notes || prog.goal)}</div>
              <div class="chip-row">${(prog.days || []).map((d) => `
                <button type="button" class="chip active" data-action="start-program-day" data-pid="${esc(prog.id)}" data-did="${esc(d.id)}" data-cid="${esc(a.clientId)}">▶ ${esc(d.title)}</button>
              `).join('')}</div>
            </div>`;
          }).join('')}
          ${mySched.map((s) => `
            <div class="sub-box row-between">
              <div><strong>${esc(s.title)}</strong><div class="muted">${new Date(s.scheduledForMs).toLocaleDateString(loc)}</div></div>
              <button type="button" class="pill-btn small peach-btn" data-action="start-scheduled" data-id="${esc(s.id)}">${tr4('Start', 'شروع', 'بدء', 'Start')}</button>
            </div>
          `).join('')}
          ${myNotes.map((n) => `
            <div class="muted" style="font-size:12px">• <strong>${esc(n.title)}:</strong> ${esc(n.body)}</div>
          `).join('')}
        </div>
      ` : ''}

      <div class="card focus-hero-card col-gap">
        <div class="focus-runner-bg">${A.icon('runner')}</div>
        <span class="eyebrow" style="color:var(--peach)">${t('today_focus')}</span>
        <h2 class="h1" style="${(lang === 'FA' || lang === 'AR') ? 'letter-spacing:0' : 'text-transform:uppercase;letter-spacing:-0.02em'}">${esc(localizedRoutineName(focusRoutine.name))}</h2>
        <div class="muted">${esc(focusDesc)} · ${tr4(`${focusRoutine.slugs.length} exercises`, `${focusRoutine.slugs.length} حرکت`, `${focusRoutine.slugs.length} تمرين`, `${focusRoutine.slugs.length} Übungen`)}</div>
        <button type="button" class="pill-btn white-btn full" data-action="open-start-sheet">${A.icon('play')} <span>${t('start_workout')}</span></button>
      </div>

      <div class="card">
        <div class="week-strip">${stripHtml}</div>
      </div>

      <div class="card row-between">
        <div class="row-gap">
          <svg width="52" height="52" viewBox="0 0 52 52">
            <circle cx="26" cy="26" r="${wr}" fill="none" stroke="var(--card-elevated)" stroke-width="5"/>
            <circle cx="26" cy="26" r="${wr}" fill="none" stroke="var(--peach)" stroke-width="5" stroke-linecap="round"
              stroke-dasharray="${wc.toFixed(1)}" stroke-dashoffset="${(wc * (1 - goalPct)).toFixed(1)}" transform="rotate(-90 26 26)"/>
            <text x="26" y="30" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="900">${weekWorkouts.length}/${state.prefs.weeklyGoal}</text>
          </svg>
          <div>
            <div class="h3">${t('this_week')}</div>
            <div class="muted">${weekWorkouts.length >= state.prefs.weeklyGoal ? tr4('Goal met!', 'هدف هفته تکمیل شد!', 'تحقق الهدف!', 'Ziel erreicht!') : tr4(`${state.prefs.weeklyGoal - weekWorkouts.length} sessions left`, `${state.prefs.weeklyGoal - weekWorkouts.length} جلسه باقیمانده`, `${state.prefs.weeklyGoal - weekWorkouts.length} جلسات متبقية`, `${state.prefs.weeklyGoal - weekWorkouts.length} Einheiten offen`)}</div>
          </div>
        </div>
        <div class="row-gap" style="gap:14px">
          <div style="text-align:center"><div class="eyebrow">${t('volume')}</div><strong class="mono">${formatVolume(weekVolume)}</strong></div>
          <div style="text-align:center"><div class="eyebrow">${t('sets')}</div><strong class="mono">${weekSets}</strong></div>
          <div style="text-align:center"><div class="eyebrow">${t('prs')}</div><strong class="mono">${weekPrs}</strong></div>
        </div>
      </div>

      <div class="bento-3">
        <div class="card card-interactive bento-folder-card" data-action="nav" data-route="train">
          ${A.bentoFolderHeader('routines')}
          <div><div class="h3">${t('routines')}</div><div class="muted">${tr4(`${state.routines.length} saved`, `${state.routines.length} ذخیره شده`, `${state.routines.length} محفوظ`, `${state.routines.length} gespeichert`)}</div></div>
        </div>
        <div class="card card-interactive bento-folder-card" data-action="nav" data-route="tools">
          ${A.bentoFolderHeader('tools')}
          <div><div class="h3">${t('tools')}</div><div class="muted">${tr4('12 calculators', '۱۲ ماشین‌حساب', '12 حاسبة', '12 Rechner')}</div></div>
        </div>
        <div class="card card-interactive bento-folder-card" data-action="nav" data-route="journal">
          ${A.bentoFolderHeader('journal')}
          <div><div class="h3">${t('journal')}</div><div class="muted">${state.journal.length ? tr4(`${state.journal.length} entries`, `${state.journal.length} یادداشت`, `${state.journal.length} إدخالات`, `${state.journal.length} Einträge`) : tr4('No notes', 'بدون یادداشت', 'لا توجد ملاحظات', 'Keine Notizen')}</div></div>
        </div>
      </div>

      <!-- Coach Connection (Invite Code) -->
      ${(() => {
        const linkedCoach = activeAccount && activeAccount.linkedCoachId ? coachProfiles.find((c) => c.id === activeAccount.linkedCoachId) : null;
        return `
          <div class="card col-gap" style="border-color:rgba(143,163,119,0.45)">
            <div class="row-between">
              <span class="eyebrow" style="color:var(--sage)">${tr4('COACH CONNECTION', 'اتصال به مربی (محلی)', 'الربط بالمدرب', 'TRAINERVERBINDUNG')}</span>
              ${linkedCoach ? `<span class="badge-pill good">${esc(linkedCoach.inviteCode || 'LINKED')}</span>` : ''}
            </div>
            ${linkedCoach ? `
              <div class="row-between">
                <div>
                  <strong>${esc(linkedCoach.displayName)}</strong>
                  <div class="muted">${esc(linkedCoach.specialty || '')}</div>
                </div>
                <button type="button" class="pill-btn small danger-btn" data-action="unlink-coach">${tr4('Unlink', 'قطع اتصال', 'فصل', 'Trennen')}</button>
              </div>
            ` : `
              <div class="row-gap">
                <input id="coach-link-code-in" class="input mono" placeholder="${tr4('Enter code e.g. VRZ-4821', 'مثلاً VRZ-4821', 'مثال VRZ-4821', 'z.B. VRZ-4821')}" style="flex:1;text-transform:uppercase"/>
                <button type="button" class="pill-btn small peach-btn" data-action="link-coach-code">${tr4('Link', 'اتصال', 'ربط', 'Link')}</button>
              </div>
            `}
          </div>
        `;
      })()}

      <!-- Gym Hub Bento -->
      <div class="card card-interactive row-between" data-action="nav" data-route="gym-hub">
        <div>
          <div class="h3">${tr4('Gym Hub · Group Classes', 'باشگاه و کلاس‌های گروهی', 'النادي · الحصص الجماعية', 'Studio · Gruppenkurse')}</div>
          <div class="muted">${tr4(`${(state.gymClasses || []).length} classes available · browse & enroll`, `${(state.gymClasses || []).length} کلاس برنامه‌ریزی‌شده · مشاهده و ثبت‌نام`, `${(state.gymClasses || []).length} حصص متاحة · تصفح وتسجيل`, `${(state.gymClasses || []).length} Kurse verfügbar`)}</div>
        </div>
        ${A.icon('chevron')}
      </div>

      <!-- Smart Science Coach Bento -->
      <div class="card card-interactive col-gap" data-action="nav" data-route="coach" style="border-color:rgba(168,238,45,0.45)">
        <div class="row-between">
          <div class="row-gap">
            <span class="circle-icon-btn" style="color:var(--peach);pointer-events:none">${A.icon('brain')}</span>
            <div>
              <div class="h3">${t('smart_coach')}</div>
              <div class="muted">${esc(snap.plan.periodization[fa ? 'fa' : 'en'])} · ${snap.energy.targetDailyKcal} ${tr4('kcal/day', 'کالری/روز', 'سعرة/يوم', 'kcal/Tag')}</div>
            </div>
          </div>
          <span class="badge-pill ${snap.plan.reassessmentRecommended ? 'warn' : 'good'}">${snap.plan.reassessmentRecommended ? tr4('TEST DUE', 'ارزیابی', 'اختبار مستحق', 'TEST FÄLLIG') : tr4('ACTIVE', 'فعال', 'نشط', 'AKTIV')}</span>
        </div>
        <div class="muted">${tr4('P', 'پ', 'ب', 'P')} ${snap.macros.proteinG}g · ${tr4('C', 'ک', 'ك', 'KH')} ${snap.macros.carbsG}g · ${tr4('F', 'چ', 'د', 'F')} ${snap.macros.totalFatG}g · ${esc(snap.activeProtoEval ? (fa ? snap.activeProtoEval.spec.titleFa : snap.activeProtoEval.spec.titleEn) : '')}</div>
      </div>

      ${state.prefs.showNutritionOnHome !== false ? `
        <div class="card card-interactive col-gap" data-action="nav" data-route="nutrition">
          <div class="row-between">
            <div>
              <div class="h3">${t('nutrition')}</div>
              <div class="muted">${todayKcal} / ${kcalGoal} ${tr4('kcal', 'کالری', 'سعرة', 'kcal')} · ${todayWater} / ${waterGoal} ${tr4('ml water', 'میلی‌لیتر آب', 'مل ماء', 'ml Wasser')}</div>
            </div>
            <button type="button" class="pill-btn small" data-action="add-water" data-ml="250" data-day="${today}">+250 ${tr4('ml', 'مل', 'مل', 'ml')}</button>
          </div>
          ${A.nutritionBannerArt()}
          <div class="bar-track" style="height:6px"><div class="bar-fill" style="width:${Math.min(100, (todayKcal / Math.max(1, kcalGoal)) * 100)}%"></div></div>
        </div>
      ` : ''}

      <div class="row-between">
        <h3 class="h2">${t('recommended')}</h3>
        <button type="button" class="pill-btn small" data-action="jump-tab" data-tab="library">${tr4(`See all (${catalog.length})`, `مشاهده همه (${catalog.length})`, `عرض الكل (${catalog.length})`, `Alle anzeigen (${catalog.length})`)}</button>
      </div>
      <div class="h-scroll">${recCards}</div>

      <div class="card col-gap">
        <div class="row-between">
          <h3 class="h3">${t('activity')}</h3>
          <button type="button" class="pill-btn small" data-action="jump-tab" data-tab="progress">${tr4('See all', 'مشاهده همه', 'عرض الكل', 'Alle anzeigen')}</button>
        </div>
        ${renderHeatmapHtml()}
      </div>

      <div class="bento-2">
        <div class="card card-interactive col-gap" data-action="nav" data-route="recovery">
          <div class="row-between"><span class="h3">${t('recovery')}</span><span class="badge-pill beta">${tr4('BETA', 'آزمایشی', 'تجريبي', 'BETA')}</span></div>
          <div class="muted">${tr4('Sauna · Cold · Breathing', 'سونا · آب سرد · تنفس', 'ساونا · برد · تنفس', 'Sauna · Kälte · Atmung')}</div>
        </div>
        <div class="card card-interactive col-gap" data-action="nav" data-route="routes">
          <div class="row-between"><span class="h3">${t('routes')}</span><span class="badge-pill beta">${tr4('BETA', 'آزمایشی', 'تجريبي', 'BETA')}</span></div>
          <div class="muted">${tr4('GPX & outdoor routes', 'مسیرهای GPX و فضای باز', 'مسارات GPX الخارجية', 'GPX & Outdoor-Routen')}</div>
        </div>
      </div>
    `;
  }

  function renderHeatmapHtml() {
    const counts = {};
    state.workouts.forEach((w) => {
      const ds = new Date(w.startedAt).toISOString().slice(0, 10);
      counts[ds] = (counts[ds] || 0) + 1;
    });
    const today = new Date();
    const monthsRow = [];
    let lastM = -1;
    const cols = [];
    for (let w = 15; w >= 0; w--) {
      const colDate = new Date(today);
      colDate.setDate(today.getDate() - w * 7);
      const m = colDate.getMonth();
      const loc = window.VarzinI18N ? window.VarzinI18N.locale(state.prefs.lang) : 'en-US';
      monthsRow.push(`<span>${m !== lastM ? colDate.toLocaleDateString(loc, { month: 'short' }) : ''}</span>`);
      lastM = m;
      const cells = [];
      for (let d = 0; d < 7; d++) {
        const dt = new Date(today);
        dt.setDate(today.getDate() - (w * 7 + (6 - d)));
        const ds = dt.toISOString().slice(0, 10);
        const c = counts[ds] || 0;
        const lvl = c >= 2 ? 'l3' : c === 1 ? 'l2' : '';
        cells.push(`<div class="heat-cell ${lvl}" title="${ds}: ${c}"></div>`);
      }
      cols.push(`<div class="heat-col">${cells.join('')}</div>`);
    }
    return `<div class="heatmap-month-row">${monthsRow.join('')}</div><div class="heatmap-grid">${cols.join('')}</div>`;
  }

  // ===================== TRAIN & PICK EXERCISES =====================
  function renderTrainScreen(coachSnap) {
    const lang = state.prefs.lang || 'FA';
    const tr4 = (en, faTxt, arTxt, deTxt) => (window.VarzinI18N ? window.VarzinI18N.tr4(lang, en, faTxt, arTxt, deTxt) : en);
    const dayShortList = lang === 'FA'
      ? ['دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه', 'یکشنبه']
      : lang === 'AR'
        ? ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد']
        : lang === 'DE'
          ? ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const catalog = allExercises();
    const eqSet = activeGymEquipmentSet();
    const activePlace = (state.gymPlaces || []).find((g) => g.id === state.prefs.activeGymPlaceId);

    if (trainTab === 'routines') {
      return `
        <div class="row-between">
          <div class="row-gap">
            <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tr4('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
            <h1 class="h2">${t('routines')}</h1>
          </div>
          <button type="button" class="pill-btn small peach-btn" data-action="open-create-routine">${tr4('+ Routine', '+ روتین جدید', '+ روتين جديد', '+ Routine')}</button>
        </div>
        <div class="seg-pills" style="width:100%">
          <button type="button" class="seg-pill" style="flex:1" data-action="train-tab" data-tab="focus">${tr4('Choose a focus', 'انتخاب تمرکز عضلانی', 'اختر التركيز العضلي', 'Fokus wählen')}</button>
          <button type="button" class="seg-pill active" style="flex:1" data-action="train-tab" data-tab="routines">${tr4(`Routines (${state.routines.length})`, `برنامه‌ها (${state.routines.length})`, `الروتين (${state.routines.length})`, `Routinen (${state.routines.length})`)}</button>
        </div>
        ${state.routines.map((r) => `
          <div class="card col-gap">
            <div class="row-between">
              <div>
                <div class="h3">${esc(r.name)}</div>
                <div class="muted">${esc(r.desc || '')}</div>
              </div>
              <button type="button" class="circle-icon-btn" data-action="del-routine" data-id="${r.id}">${A.icon('trash')}</button>
            </div>
            <div class="chip-row">
              <span class="badge-pill">${tr4(`${r.slugs.length} exercises`, `${r.slugs.length} حرکت`, `${r.slugs.length} تمرين`, `${r.slugs.length} Übungen`)}</span>
              ${(r.days || []).map((d) => `<span class="badge-pill">${dayShortList[d-1] || ''}</span>`).join('')}
            </div>
            <div class="row-gap">
              <button type="button" class="pill-btn peach-btn" style="flex:1" data-action="start-routine" data-id="${r.id}">${A.icon('play')} ${tr4('Start', 'شروع', 'بدء', 'Start')}</button>
              <button type="button" class="pill-btn small" data-action="start-deload" data-id="${r.id}">${tr4('70% Deload', 'دیلود ۷۰٪', 'تخفيف 70%', '70% Deload')}</button>
            </div>
          </div>
        `).join('')}
      `;
    }

    const matched = selectedMuscles.size
      ? catalog.filter((e) => selectedMuscles.has(e.primaryMuscle) && (!eqSet || eqSet.has(e.equipment))).slice(0, 8)
      : [];

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tr4('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
          <h1 class="h2">${t('body_map')}</h1>
        </div>
        <button type="button" class="pill-btn small" data-action="nav" data-route="settings">${activePlace ? esc(activePlace.name) : tr4('All Equipment', 'همه تجهیزات', 'جميع المعدات', 'Alle Geräte')}</button>
      </div>
      <div class="seg-pills" style="width:100%">
        <button type="button" class="seg-pill active" style="flex:1" data-action="train-tab" data-tab="focus">${tr4('Choose a focus', 'انتخاب تمرکز عضلانی', 'اختر التركيز العضلي', 'Fokus wählen')}</button>
        <button type="button" class="seg-pill" style="flex:1" data-action="train-tab" data-tab="routines">${tr4(`Routines (${state.routines.length})`, `برنامه‌ها (${state.routines.length})`, `الروتين (${state.routines.length})`, `Routinen (${state.routines.length})`)}</button>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <div class="h3">${tr4('Tap muscles on front or back', 'روی عضلات جلو یا پشت بدن ضربه بزنید', 'اضغط على العضلات الأمامية أو الخلفية', 'Muskeln vorne oder hinten antippen')}</div>
          <label class="row-gap" style="font-size:12px;font-weight:700;cursor:pointer">
            <input type="checkbox" ${trainDeload ? 'checked' : ''} data-action="toggle-train-deload"/>
            ${tr4('70% Deload', 'دیلود ۷۰٪', 'تخفيف 70%', '70% Deload')}
          </label>
        </div>
        ${A.dualBodyMapHtml({ mode: 'WEEK', values: {}, selected: selectedMuscles, isDark: effectiveIsDark(), action: 'toggle-focus-muscle' })}
        <div class="chip-row">
          ${selectedMuscles.size ? [...selectedMuscles].map((m) => `<span class="badge-pill good">${m}</span>`).join('') : `<span class="muted">${tr4('Tap any muscle region above to auto-build a targeted session.', 'برای ساخت خودکار جلسه، روی یکی از عضلات بالا ضربه بزنید.', 'اضغط على أي عضلة أعلاه لبناء جلسة مستهدفة.', 'Tippe oben auf einen Muskel für ein gezieltes Training.')}</span>`}
        </div>
        ${matched.length ? `<button type="button" class="pill-btn peach-btn full" data-action="start-focus-muscles">${A.icon('play')} ${tr4(`Start ${trainDeload ? 'Deload ' : ''}Session (${matched.length} exercises)`, `شروع تمرین${trainDeload ? ' دیلود' : ''} (${matched.length} حرکت)`, `ابدأ جلسة${trainDeload ? ' تخفيف' : ''} (${matched.length} تمرين)`, `${trainDeload ? 'Deload-' : ''}Einheit starten (${matched.length} Übungen)`)}</button>` : ''}
      </div>

      <div class="card row-between card-interactive" data-action="nav" data-route="pick-workout">
        <div>
          <div class="h3">${tr4('Pick custom exercises', 'انتخاب حرکات دلخواه', 'اختر تمارين مخصصة', 'Eigene Übungen wählen')}</div>
          <div class="muted">${tr4(`Browse all ${catalog.length} exercises & build a freestyle workout`, `مشاهده همه ${catalog.length} حرکت و ساخت تمرین آزاد`, `تصفح كل ${catalog.length} تمرينًا وبناء جلسة حرة`, `Alle ${catalog.length} Übungen durchsuchen`)}</div>
        </div>
        ${A.icon('chevron')}
      </div>
    `;
  }

  function renderPickWorkoutScreen() {
    const catalog = allExercises();
    const muscles = ['ALL', 'CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CORE', 'CALVES'];
    const filtered = catalog.filter((ex) => {
      if (libMuscle !== 'ALL' && ex.primaryMuscle !== libMuscle) return false;
      if (libQuery.trim() && !ex.name.toLowerCase().includes(libQuery.trim().toLowerCase())) return false;
      return true;
    }).slice(0, 60);

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back">${A.icon('back')}</button>
          <h1 class="h2">Pick Exercises</h1>
        </div>
        <button type="button" class="pill-btn small peach-btn" data-action="start-picked" ${pickSelected.size ? '' : 'disabled'}>Start (${pickSelected.size})</button>
      </div>
      <input id="pick-search" class="input" type="search" placeholder="Search ${catalog.length} exercises..." value="${esc(libQuery)}"/>
      <div class="h-scroll">
        ${muscles.map((m) => `<button type="button" class="chip ${libMuscle === m ? 'active' : ''}" data-action="lib-muscle" data-m="${m}">${m}</button>`).join('')}
      </div>
      <div class="col-gap">
        ${filtered.map((ex) => {
          const chk = pickSelected.has(ex.slug);
          return `<div class="card card-interactive row-between" style="${chk ? 'border-color:var(--peach)' : ''}" data-action="toggle-pick-ex" data-slug="${ex.slug}">
            <div class="row-gap">
              <div style="width:48px;height:48px;flex-shrink:0">${A.exerciseArtHtml(ex.slug)}</div>
              <div>
                <strong>${esc(ex.name)}</strong>
                <div class="muted">${esc(ex.primaryMuscle)} · ${esc(ex.equipment)}</div>
              </div>
            </div>
            <span class="set-done-btn ${chk ? 'done' : ''}">${chk ? A.icon('check') : '+'}</span>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  // ===================== LIVE WORKOUT SESSION SCREEN =====================
  function renderSessionScreen() {
    const sess = state.activeSession;
    if (!sess) { goBack(); return ''; }
    const elapsedSec = Math.max(0, Math.floor((Date.now() - sess.startedAt) / 1000));
    const unit = state.prefs.unit || 'kg';

    return `
      <div class="row-between">
        <button type="button" class="circle-icon-btn" data-action="minimize-session" title="Minimize">${A.icon('back')}</button>
        <div style="text-align:center">
          <strong class="mono h2" id="sess-live-clock">${formatClock(elapsedSec)}</strong>
          <div class="muted" style="font-size:11px">${esc(sess.title)}</div>
        </div>
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="discard-session" title="Discard">${A.icon('trash')}</button>
          <button type="button" class="pill-btn small sage-btn" data-action="finish-session">Finish</button>
        </div>
      </div>

      ${restTimerSec > 0 ? `
        <div class="session-rest-banner" id="rest-banner">
          <div class="row-between">
            <div class="row-gap">
              <span class="eyebrow" style="color:var(--peach)">REST TIMER</span>
              <strong class="h2 mono" id="rest-clock">${formatClock(restTimerSec)}</strong>
            </div>
            <div class="row-gap" style="gap:6px">
              <button type="button" class="pill-btn small" data-action="rest-adj" data-delta="-15">-15s</button>
              <button type="button" class="pill-btn small" data-action="rest-adj" data-delta="15">+15s</button>
              <button type="button" class="pill-btn small" data-action="rest-pause">${restPaused ? 'Resume' : 'Pause'}</button>
              <button type="button" class="pill-btn small peach-btn" data-action="rest-skip">Skip</button>
            </div>
          </div>
          <div class="rest-prog-track"><div class="rest-prog-fill" id="rest-fill" style="width:${Math.min(100, (restTimerSec / Math.max(1, restTotalSec)) * 100)}%"></div></div>
        </div>
      ` : ''}

      ${sess.exercises.map((ex, ei) => {
        const prevSets = previousSetsForSlug(ex.slug);
        let bestEst = 0;
        ex.sets.forEach((st) => {
          if (st.done && st.kg > 0 && st.reps > 0) bestEst = Math.max(bestEst, S.epley1Rm(st.kg, st.reps));
        });
        const topKg = Math.max(0, ...ex.sets.map((s) => Number(s.kg) || 0));

        return `<div class="card col-gap">
          <div class="row-between">
            <div class="row-gap" style="flex:1;min-width:0">
              <div style="width:52px;height:52px;flex-shrink:0;cursor:pointer" data-action="open-ex" data-slug="${ex.slug}">${A.exerciseArtHtml(ex.slug, { animate: true })}</div>
              <div style="min-width:0">
                <div class="h3" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ex.name)}</div>
                <div class="row-gap" style="gap:6px;margin-top:4px;flex-wrap:wrap">
                  <button type="button" class="badge-pill ${ex.supersetGroup ? 'good' : ''}" data-action="toggle-ss" data-ei="${ei}">${ex.supersetGroup ? `SS ${ex.supersetGroup}` : '+ Superset'}</button>
                  <button type="button" class="badge-pill" data-action="cycle-ex-rest" data-ei="${ei}">⏱ ${ex.restSec || 90}s</button>
                  ${topKg >= 20 ? `<button type="button" class="badge-pill" data-action="show-plates" data-kg="${topKg}">Plates</button>` : ''}
                </div>
              </div>
            </div>
            <button type="button" class="circle-icon-btn" data-action="rm-sess-ex" data-ei="${ei}">${A.icon('close')}</button>
          </div>

          <div class="set-row-6 muted" style="font-size:10px;font-weight:900;text-align:center">
            <span>SET</span><span>PREV</span><span>${unit.toUpperCase()}</span><span>REPS</span><span>✓</span>
          </div>

          ${ex.sets.map((st, si) => {
            const pv = prevSets[si];
            const prevTxt = pv ? `${pv.kg}×${pv.reps}` : '—';
            const kind = st.kind || 'NORMAL';
            const kLbl = kind === 'WARMUP' ? 'W' : kind === 'DROPSET' ? 'D' : kind === 'FAILURE' ? 'F' : kind === 'REST_PAUSE' ? 'RP' : String(si + 1);
            const kCls = kind === 'WARMUP' ? 'kind-w' : kind === 'DROPSET' ? 'kind-d' : kind === 'FAILURE' ? 'kind-f' : kind === 'REST_PAUSE' ? 'kind-rp' : '';
            return `<div class="set-row-6">
              <button type="button" class="set-type-pill ${kCls}" data-action="cycle-set-kind" data-ei="${ei}" data-si="${si}" title="Tap to change set type">${kLbl}</button>
              <span class="muted mono" style="font-size:12px;text-align:center">${prevTxt}</span>
              <input class="input mono set-kg-in" type="number" step="0.5" data-ei="${ei}" data-si="${si}" value="${st.kg}"/>
              <input class="input mono set-rep-in" type="number" step="1" data-ei="${ei}" data-si="${si}" value="${st.reps}"/>
              <button type="button" class="set-done-btn ${st.done ? 'done' : ''}" data-action="toggle-set-done" data-ei="${ei}" data-si="${si}">${A.icon('check')}</button>
            </div>`;
          }).join('')}

          <div class="row-between">
            <div class="row-gap">
              <button type="button" class="pill-btn small" data-action="add-set" data-ei="${ei}">+ Add Set</button>
              ${ex.sets.length > 1 ? `<button type="button" class="pill-btn small" data-action="del-set" data-ei="${ei}">- Set</button>` : ''}
            </div>
            ${bestEst > 0 ? `<span class="badge-pill good mono">Est 1RM: ${bestEst.toFixed(1)} ${unit}</span>` : ''}
          </div>
        </div>`;
      }).join('')}

      <button type="button" class="pill-btn full" data-action="open-add-ex-sess">+ Add Exercise</button>
    `;
  }

  // ===================== PROGRESS SCREEN =====================
  function renderProgressScreen() {
    const workouts = state.workouts;
    const totalVol = workouts.reduce((s, w) => s + workoutVolume(w), 0);
    const totalSets = workouts.reduce((s, w) => s + workoutSetsCount(w), 0);
    const totalHrs = workouts.reduce((s, w) => s + (w.durationSec || 0), 0) / 3600;
    const thirtyVol = workouts.filter((w) => w.finishedAt >= Date.now() - 30 * 86400000).reduce((s, w) => s + workoutVolume(w), 0);

    const mm = computeMuscleMetrics();
    const curModeVals = mm.mapValues;
    const tapM = progSelectedMuscle;

    // 4-step Onboarding Checklist (hides automatically once all complete)
    const hasW = workouts.length >= 1;
    const hasR = state.routines.length >= 4 || state.routines.some((r) => !['r_pull', 'r_push', 'r_leg'].includes(r.id));
    const hasBm = state.bodyMetrics.length > 1;
    const hasFuel = Object.values(state.foodLogs).some((arr) => arr && arr.length > 0);
    const onboardDone = hasW && hasR && hasBm && hasFuel;

    return `
      <div class="row-between">
        <div>
          <span class="eyebrow">ANALYTICS</span>
          <h1 class="h1">${t('progress')}</h1>
        </div>
        <button type="button" class="circle-icon-btn" data-action="share-progress" aria-label="Share">${A.icon('share')}</button>
      </div>

      ${!onboardDone ? `
        <div class="card col-gap">
          <span class="eyebrow" style="color:var(--peach)">GETTING STARTED</span>
          <div class="row-between"><span>${hasW ? '✓' : '○'} Log your first workout</span><span class="badge-pill ${hasW ? 'good' : ''}">${hasW ? 'Done' : 'Pending'}</span></div>
          <div class="row-between"><span>${hasR ? '✓' : '○'} Create a custom routine</span><span class="badge-pill ${hasR ? 'good' : ''}">${hasR ? 'Done' : 'Pending'}</span></div>
          <div class="row-between"><span>${hasBm ? '✓' : '○'} Update weight / measurements</span><span class="badge-pill ${hasBm ? 'good' : ''}">${hasBm ? 'Done' : 'Pending'}</span></div>
          <div class="row-between"><span>${hasFuel ? '✓' : '○'} Log nutrition fuel</span><span class="badge-pill ${hasFuel ? 'good' : ''}">${hasFuel ? 'Done' : 'Pending'}</span></div>
        </div>
      ` : ''}

      <div class="bento-2">
        <div class="card col-gap">
          <span class="eyebrow">VOLUME · 30D</span>
          <div class="h1 mono">${formatVolume(thirtyVol)}</div>
          <div class="muted">${workouts.filter((w) => w.finishedAt >= Date.now() - 30 * 86400000).length} sessions</div>
        </div>
        <div class="card card-interactive col-gap" data-action="open-weight-modal">
          <span class="eyebrow">WEIGHT</span>
          <div class="h1 mono">${formatWeight(state.prefs.weightKg)}</div>
          <div style="color:var(--peach);font-size:12px;font-weight:700">+ Log / Measurements</div>
        </div>
      </div>

      ${(() => {
        const bestMatch = (matchers) => {
          let best = 0;
          workouts.forEach((w) => (w.exercises || []).forEach((e) => {
            const s = (e.slug || '').toLowerCase();
            const n = (e.name || '').toLowerCase();
            if (!matchers.some((m) => s.includes(m) || n.includes(m))) return;
            (e.sets || []).filter((st) => st.done).forEach((st) => {
              best = Math.max(best, S.epley1Rm(st.kg, st.reps));
            });
          }));
          return Math.round(best);
        };
        const sq = bestMatch(['squat']);
        const bp = bestMatch(['bench-press', 'bench press']);
        const dl = bestMatch(['deadlift']);
        const tot = sq + bp + dl;
        return `
          <div class="card col-gap" style="border-color:rgba(168,238,45,0.4)">
            <div class="row-between">
              <span class="eyebrow" style="color:var(--peach)">BIG-3 ESTIMATED 1RM (EPLEY)</span>
              <span class="badge-pill good mono">Total: ${formatWeight(tot)}</span>
            </div>
            <div class="bento-3" style="text-align:center">
              <div class="stat-mini"><strong class="mono">${sq ? formatWeight(sq) : '—'}</strong><span>Squat</span></div>
              <div class="stat-mini"><strong class="mono">${bp ? formatWeight(bp) : '—'}</strong><span>Bench</span></div>
              <div class="stat-mini"><strong class="mono">${dl ? formatWeight(dl) : '—'}</strong><span>Deadlift</span></div>
            </div>
          </div>
        `;
      })()}

      <div class="card col-gap">
        <span class="eyebrow">CONSISTENCY (16 WEEKS)</span>
        ${renderHeatmapHtml()}
      </div>

      <div class="bento-2">
        <div class="card"><span class="eyebrow">SESSIONS</span><div class="h2 mono">${workouts.length}</div></div>
        <div class="card"><span class="eyebrow">SETS</span><div class="h2 mono">${totalSets}</div></div>
        <div class="card"><span class="eyebrow">TIME</span><div class="h2 mono">${totalHrs.toFixed(1)}h</div></div>
        <div class="card"><span class="eyebrow">LIFTED</span><div class="h2 mono">${formatVolume(totalVol)}</div></div>
      </div>

      <!-- Interactive Muscle Map with 4 Modes -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow" style="color:var(--peach)">MUSCLE MAP</span>
          <span class="badge-pill good">Recovery ${mm.avgRecoveryPct}%</span>
        </div>
        <div class="seg-pills" style="width:100%">
          ${[['WEEK','Week'],['THIRTY_DAYS','30D'],['RECOVERY','Recovery'],['UNTRAINED','Untrained']].map(([id, lbl]) => `
            <button type="button" class="seg-pill ${progMapMode === id ? 'active' : ''}" style="flex:1;padding:6px 4px;font-size:11px" data-action="prog-map-mode" data-mode="${id}">${lbl}</button>
          `).join('')}
        </div>
        <div class="row-gap" style="font-size:11px">
          <span class="muted">${progMapMode === 'RECOVERY' ? 'Fatigued' : progMapMode === 'UNTRAINED' ? 'Trained' : '0 sets'}</span>
          <div class="legend-gradient" style="background:${progMapMode === 'RECOVERY' ? 'linear-gradient(90deg,#D95C4A,#DFB95A,#8FA377)' : progMapMode === 'UNTRAINED' ? 'linear-gradient(90deg,#7D9468,#B69A58,#D45A38)' : 'linear-gradient(90deg,#474747,#B06635,#F0BE59)'}"></div>
          <span class="muted">${progMapMode === 'RECOVERY' ? 'Recovered' : progMapMode === 'UNTRAINED' ? 'Neglected' : 'High vol'}</span>
        </div>
        ${A.dualBodyMapHtml({
          mode: progMapMode,
          values: curModeVals,
          selected: tapM ? new Set([tapM]) : new Set(),
          isDark: effectiveIsDark(),
          action: 'prog-tap-muscle'
        })}
        ${tapM ? `
          <div class="sub-box row-between">
            <div>
              <strong>${tapM === 'BACK' ? 'Back / Lats' : tapM}</strong>
              <div class="muted"><span>Week: ${(mm.weekSets[tapM] || 0).toFixed(1)} sets</span> · <span>30D: ${(mm.monthSets[tapM] || 0).toFixed(1)} sets</span></div>
            </div>
            <span class="badge-pill">${mm.lastTrainedMs[tapM] ? `${Math.round((Date.now() - mm.lastTrainedMs[tapM]) / 3600000)}h ago` : 'Never logged'}</span>
          </div>
        ` : '<div class="muted" style="text-align:center">Tap any muscle region for detailed recovery &amp; set volume</div>'}
      </div>

      <span class="eyebrow">RECENT SESSIONS</span>
      ${workouts.length ? workouts.slice().reverse().slice(0, 15).map((w) => `
        <div class="card row-between">
          <div>
            <strong>${esc(w.title)}</strong>
            <div class="muted">${new Date(w.startedAt).toLocaleDateString()} · ${formatClock(w.durationSec)} · ${workoutSetsCount(w)} sets · ${formatVolume(workoutVolume(w))}</div>
          </div>
          <div class="row-gap">
            <button type="button" class="pill-btn small peach-btn" data-action="repeat-workout" data-id="${w.id}">Repeat</button>
            <button type="button" class="circle-icon-btn" data-action="del-workout" data-id="${w.id}">${A.icon('trash')}</button>
          </div>
        </div>
      `).join('') : '<div class="card muted">Complete your first workout to unlock volume curves, recovery maps, and PR tracking.</div>'}
    `;
  }

  // ===================== LIBRARY & EXERCISE DETAIL =====================
  function renderLibraryScreen() {
    const catalog = allExercises();
    const muscles = ['ALL', 'CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'FOREARMS', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES', 'CORE', 'CARDIO'];
    const eqs = ['ALL', 'BARBELL', 'DUMBBELL', 'MACHINE', 'CABLE', 'KETTLEBELL', 'BODYWEIGHT', 'BAND'];
    const favSet = new Set(state.favourites || []);

    const filtered = catalog.filter((ex) => {
      if (libFavOnly && !favSet.has(ex.slug)) return false;
      if (libMuscle !== 'ALL' && ex.primaryMuscle !== libMuscle) return false;
      if (libEq !== 'ALL' && ex.equipment !== libEq) return false;
      if (libQuery.trim() && !ex.name.toLowerCase().includes(libQuery.trim().toLowerCase())) return false;
      return true;
    }).slice(0, 80);

    // Group by primaryMuscle
    const groups = new Map();
    filtered.forEach((ex) => {
      if (!groups.has(ex.primaryMuscle)) groups.set(ex.primaryMuscle, []);
      groups.get(ex.primaryMuscle).push(ex);
    });

    const isCoach = activeAccount && activeAccount.role === 'COACH';
    return `
      ${isCoach ? C.renderCoachHeaderBar({ appState: state }, tr4('EXERCISE CATALOG', 'بانک حرکات', 'دليل التمارين', 'ÜBUNGSKATALOG'), t('library'), `${catalog.length} ${tr4('movements', 'حرکت', 'تمرين', 'Übungen')}`) : `
      <div class="row-between">
        <div>
          <span class="eyebrow">CATALOG · ${catalog.length} MOVEMENTS</span>
          <h1 class="h1">${t('library')}</h1>
        </div>
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="toggle-lib-fav" style="${libFavOnly ? 'color:var(--amber);border-color:var(--amber)' : ''}" title="Favourites">${libFavOnly ? A.icon('star') : A.icon('starOutline')}</button>
          <button type="button" class="circle-icon-btn" data-action="open-create-ex" title="Create Exercise">${A.icon('plus')}</button>
        </div>
      </div>`}

      <div class="row-gap">
        <input id="lib-search-in" class="input" style="flex:1" type="search" placeholder="${tr4('Search exercises...', 'جستجوی حرکت...', 'ابحث عن تمرين...', 'Übungen suchen...')}" value="${esc(libQuery)}"/>
        ${isCoach ? `<button type="button" class="circle-icon-btn" data-action="toggle-lib-fav" style="${libFavOnly ? 'color:var(--amber);border-color:var(--amber)' : ''}" title="Favourites">${libFavOnly ? A.icon('star') : A.icon('starOutline')}</button>
        <button type="button" class="circle-icon-btn" data-action="open-create-ex" title="Create Exercise">${A.icon('plus')}</button>` : ''}
      </div>

      <div class="h-scroll">
        ${muscles.map((m) => `<button type="button" class="chip ${libMuscle === m ? 'active' : ''}" data-action="lib-muscle" data-m="${m}">${m === 'BACK' ? 'Back / Lats' : m}</button>`).join('')}
      </div>
      <div class="h-scroll">
        ${eqs.map((q) => `<button type="button" class="chip ${libEq === q ? 'active' : ''}" data-action="lib-eq" data-eq="${q}">${q === 'ALL' ? 'All Equipment' : q}</button>`).join('')}
      </div>

      ${[...groups.entries()].map(([m, list]) => `
        <div class="col-gap">
          <span class="eyebrow" style="color:var(--peach)">${m === 'BACK' ? 'Back / Lats' : m} (${list.length})</span>
          ${list.map((ex) => `
            <div class="card card-interactive row-between" data-action="open-ex" data-slug="${ex.slug}">
              <div class="row-gap" style="flex:1;min-width:0">
                <div style="width:52px;height:52px;flex-shrink:0">${A.exerciseArtHtml(ex.slug)}</div>
                <div style="min-width:0">
                  <div class="h3" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ex.name)}</div>
                  <div class="muted">${esc(ex.equipment)} · ${esc(ex.difficulty || 'INTERMEDIATE')}</div>
                </div>
              </div>
              <div class="row-gap">
                ${favSet.has(ex.slug) ? `<span style="color:var(--amber)">${A.icon('star')}</span>` : ''}
                ${A.icon('chevron')}
              </div>
            </div>
          `).join('')}
        </div>
      `).join('')}
    `;
  }

  function renderExerciseDetailScreen(slug) {
    const catalog = allExercises();
    const ex = catalog.find((e) => e.slug === slug) || { slug, name: slug, primaryMuscle: 'CHEST', secondaryMuscles: [], equipment: 'BARBELL', difficulty: 'INTERMEDIATE' };
    const isFav = (state.favourites || []).includes(slug);
    const meta = state.exerciseMeta[slug] || { restSec: state.prefs.defaultRestSec || 90, logBy: 'REPS', note: '' };
    const steps = S.getExerciseSteps(slug, ex.primaryMuscle, state.prefs.lang);
    const mDisp = (m) => (m === 'BACK' ? 'Back / Lats' : m);
    const history = [];
    state.workouts.slice().reverse().forEach((w) => {
      const f = (w.exercises || []).find((e) => e.slug === slug);
      if (f) history.push({ date: w.startedAt, sets: (f.sets || []).filter((s) => s.done) });
    });
    const similar = catalog.filter((e) => e.slug !== slug && e.primaryMuscle === ex.primaryMuscle).slice(0, 6);

    return `
      <div class="row-between">
        <button type="button" class="circle-icon-btn" data-action="back">${A.icon('back')}</button>
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="share-ex" data-slug="${slug}">${A.icon('share')}</button>
          <button type="button" class="circle-icon-btn" data-action="toggle-ex-fav" data-slug="${slug}" style="${isFav ? 'color:var(--amber)' : ''}">${isFav ? A.icon('star') : A.icon('starOutline')}</button>
        </div>
      </div>

      <div class="card col-gap" style="text-align:center">
        ${(() => {
          const customUrl = meta.mediaId ? Repo.getMediaUrl(meta.mediaId) : null;
          if (customUrl && exShowCustomPhoto[slug] !== false) {
            return `<img src="${customUrl}" alt="${esc(ex.name)}" class="ex-custom-photo-hero"/>`;
          }
          return A.exerciseArtHtml(slug, { animate: true, cls: 'ex-detail-hero' });
        })()}
        <div class="ex-frame-dots" data-ex-frame-dots="1"><span class="active"></span><span></span><span></span></div>
        <div class="row-gap" style="justify-content:center;flex-wrap:wrap">
          <button type="button" class="pill-btn small" data-action="toggle-ex-anim" data-slug="${slug}">${A.isArtPaused(slug) ? `${A.icon('play')} <span>Play Animation</span>` : `${A.icon('pause')} <span>Pause Animation</span>`}</button>
          <label class="pill-btn small" style="cursor:pointer">
            <span>${meta.mediaId ? 'Replace Photo' : '+ Media Photo'}</span>
            <input type="file" accept="image/*" style="display:none" data-action="upload-ex-media" data-slug="${slug}"/>
          </label>
          ${meta.mediaId ? `
            <button type="button" class="pill-btn small" data-action="toggle-ex-photo" data-slug="${slug}">${exShowCustomPhoto[slug] !== false ? 'Show 3D Art' : 'Show Photo'}</button>
            <button type="button" class="pill-btn small danger-btn" data-action="del-ex-media" data-slug="${slug}">✕</button>
          ` : ''}
        </div>
        <h1 class="h2">${esc(ex.name)}</h1>
        <div class="ex-3col">
          <div><div class="eyebrow">PRIMARY</div><strong>${esc(mDisp(ex.primaryMuscle))}</strong></div>
          <div><div class="eyebrow">SECONDARY</div><strong>${esc((ex.secondaryMuscles || []).map(mDisp).join(', ') || '—')}</strong></div>
          <div><div class="eyebrow">EQUIPMENT</div><strong>${esc(ex.equipment)}</strong></div>
        </div>
        <div class="row-gap">
          <button type="button" class="pill-btn peach-btn" style="flex:1" data-action="start-single-ex" data-slug="${slug}">${A.icon('play')} Start Session</button>
          <button type="button" class="pill-btn" data-action="open-add-to-routine" data-slug="${slug}">+ Routine</button>
        </div>
      </div>

      <div class="card col-gap">
        <span class="eyebrow">SETTINGS FOR THIS EXERCISE</span>
        <div class="row-between">
          <span>Rest Timer</span>
          <strong class="mono">${meta.restSec}s</strong>
        </div>
        <input type="range" min="30" max="240" step="15" value="${meta.restSec}" data-action="ex-rest-slider" data-slug="${slug}"/>
        <div class="row-between">
          <span>Log by</span>
          <div class="seg-pills">
            <button type="button" class="seg-pill ${meta.logBy !== 'TIME' ? 'active' : ''}" data-action="ex-logby" data-slug="${slug}" data-val="REPS">Reps</button>
            <button type="button" class="seg-pill ${meta.logBy === 'TIME' ? 'active' : ''}" data-action="ex-logby" data-slug="${slug}" data-val="TIME">Time</button>
          </div>
        </div>
      </div>

      <div class="card col-gap">
        <details open>
          <summary class="h3" style="cursor:pointer">How to perform (${steps.length} steps)</summary>
          <ol class="bullet-list" style="margin-top:8px">
            ${steps.map((s) => `<li>${esc(s)}</li>`).join('')}
          </ol>
        </details>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">EXERCISE STOPWATCH</span>
          <strong class="h2 mono" id="ex-sw-clock">${formatClock(Math.floor(exStopwatch.ms / 1000))}</strong>
        </div>
        <div class="row-gap">
          <button type="button" class="pill-btn small peach-btn" data-action="ex-sw-toggle">${exStopwatch.running ? 'Pause' : 'Start'}</button>
          <button type="button" class="pill-btn small" data-action="ex-sw-reset">Reset</button>
        </div>
      </div>

      <div class="card col-gap">
        <span class="eyebrow">PERSONAL FORM NOTES</span>
        <textarea id="ex-note-in" rows="2" placeholder="Seat pin #3, grip width, tempo cues..." data-action="ex-note" data-slug="${slug}">${esc(meta.note || '')}</textarea>
      </div>

      <div class="card col-gap">
        <span class="eyebrow">HISTORY (${history.length})</span>
        ${history.length ? history.slice(0, 8).map((h) => `
          <div class="sub-box row-between">
            <span class="muted">${new Date(h.date).toLocaleDateString()}</span>
            <strong class="mono" style="font-size:12px">${h.sets.map((s) => `${s.kg}×${s.reps}`).join(' · ')}</strong>
          </div>
        `).join('') : '<div class="muted">No sets logged for this exercise yet.</div>'}
      </div>

      ${similar.length ? `
        <div class="card col-gap">
          <details>
            <summary class="h3" style="cursor:pointer">Similar ${esc(mDisp(ex.primaryMuscle))} exercises (${similar.length})</summary>
            <div class="col-gap" style="margin-top:8px">
              ${similar.map((s) => `<div class="sub-box row-between card-interactive" data-action="open-ex" data-slug="${s.slug}"><span>${esc(s.name)}</span><span class="muted">${esc(s.equipment)}</span></div>`).join('')}
            </div>
          </details>
        </div>
      ` : ''}
    `;
  }

  // ===================== PROFILE SCREEN =====================
  function renderProfileScreen() {
    const workouts = state.workouts;
    const totalVol = workouts.reduce((s, w) => s + workoutVolume(w), 0);
    const totalHrs = workouts.reduce((s, w) => s + (w.durationSec || 0), 0) / 3600;
    const foodCount = Object.values(state.foodLogs).reduce((s, a) => s + (a ? a.length : 0), 0);
    const waterDays = Object.values(state.waterLogs).filter((v) => v > 0).length;
    const badges = S.evaluateBadges(workouts, state.routines.length, foodCount, waterDays, state.prefs.restDays);
    const level = Math.max(1, Math.floor(workouts.length / 4) + 1);
    const initial = (state.prefs.displayName || 'A').charAt(0).toUpperCase();

    // Annual 12-month bar chart
    const yr = new Date().getFullYear();
    const mCounts = Array(12).fill(0);
    let yrVol = 0, yrW = 0;
    workouts.forEach((w) => {
      const d = new Date(w.startedAt);
      if (d.getFullYear() === yr) {
        mCounts[d.getMonth()]++;
        yrW++;
        yrVol += workoutVolume(w);
      }
    });
    const maxM = Math.max(1, ...mCounts);
    const activeMonths = mCounts.filter((c) => c > 0).length;

    return `
      <div class="profile-hero-wrap">
        <div class="profile-banner-bg">${state.prefs.snow ? A.stringLightsSvg() : ''}</div>
        <div style="padding:0 16px 16px">
          <div class="row-between">
            <div class="profile-avatar-wrap">
              ${esc(initial)}
              ${state.prefs.snow ? A.santaHatSvg() : ''}
            </div>
            <div class="row-gap" style="margin-top:8px">
              <button type="button" class="pill-btn small" data-action="open-edit-profile">Edit profile</button>
              <button type="button" class="circle-icon-btn" data-action="auth-logout" title="Switch Account">${A.icon('logout')}</button>
              <button type="button" class="circle-icon-btn" data-action="nav" data-route="settings">${A.icon('settings')}</button>
            </div>
          </div>
          <div class="row-gap" style="margin-top:8px;gap:6px">
            <h1 class="h2">${esc(state.prefs.displayName || 'Athlete')}</h1>
            <span style="color:var(--peach)">${A.icon('verified')}</span>
          </div>
          <div class="muted">@${esc(state.prefs.username || 'varzin')} · ${esc(state.prefs.goal.replace(/_/g, ' '))}</div>
          <div class="bento-2" style="grid-template-columns:repeat(4,1fr);margin-top:12px;text-align:center">
            <div class="stat-mini"><strong class="mono">${workouts.length}</strong><span>Workouts</span></div>
            <div class="stat-mini"><strong class="mono">${totalHrs.toFixed(1)}h</strong><span>Time</span></div>
            <div class="stat-mini"><strong class="mono">${formatVolume(totalVol)}</strong><span>Lifted</span></div>
            <div class="stat-mini"><strong class="mono">Lv ${level}</strong><span>Level</span></div>
          </div>
        </div>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">MEDALS (${badges.filter((b) => b.unlocked).length}/21)</span>
          <button type="button" class="pill-btn small" data-action="open-all-badges">See all (21)</button>
        </div>
        <div class="h-scroll">
          ${badges.map((b) => `
            <div class="sub-box medal-card card-interactive" data-action="inspect-badge" data-id="${b.id}">
              ${A.badgeImgHtml(b.key, b.unlocked)}
              <strong style="font-size:12px">${esc(b.title)}</strong>
              <span class="muted" style="font-size:10px">${esc(b.prog)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">PROGRESS PHOTOS</span>
          <label class="pill-btn small" style="cursor:pointer">
            + Upload
            <input type="file" accept="image/*" style="display:none" data-action="upload-photo"/>
          </label>
        </div>
        <div class="photo-grid-4">
          ${state.photos.map((ph) => {
            const url = Repo.getMediaUrl(ph.mediaId) || ph.dataUrl;
            if (!url) return '';
            return `<div class="photo-slot" data-action="inspect-photo-id" data-id="${esc(ph.id)}"><img src="${url}" alt="Progress"/></div>`;
          }).join('')}
          ${Array.from({ length: Math.max(1, 4 - state.photos.length) }).map(() => `<label class="photo-slot" style="cursor:pointer">${A.icon('camera')}<span>${isFa() ? 'عکس' : 'Photo'}</span><input type="file" accept="image/*" style="display:none" data-action="upload-photo"/></label>`).join('')}
        </div>
      </div>

      <div class="gym-pass-card col-gap">
        <div class="row-between">
          <div class="row-gap">
            <span style="color:var(--peach)">${A.icon('qr')}</span>
            <div>
              <div class="h3">Gym pass</div>
              <div class="muted">${state.gymPasses.length ? `${state.gymPasses[0].gym} · ${state.gymPasses[0].code}` : 'Save membership barcode / QR offline'}</div>
            </div>
          </div>
          <button type="button" class="pill-btn small" data-action="open-gym-pass">${state.gymPasses.length ? 'View' : '+ Add'}</button>
        </div>
      </div>

      <div class="card col-gap">
        <span class="eyebrow">ANNUAL HISTORY · ${yr}</span>
        <div class="bento-3" style="text-align:center">
          <div><div class="h3 mono">${yrW}</div><span class="muted">WORKOUTS</span></div>
          <div><div class="h3 mono">${formatVolume(yrVol)}</div><span class="muted">LIFTED</span></div>
          <div><div class="h3 mono">${activeMonths}/12</div><span class="muted">MONTHS</span></div>
        </div>
        <div class="annual-bars">
          ${mCounts.map((c, i) => `
            <div class="annual-bar-col">
              <div class="annual-bar-fill" style="height:${Math.round((c / maxM) * 66)}px;opacity:${c ? 1 : 0.18}"></div>
              <span class="muted" style="font-size:10px">${(state.prefs.lang === 'FA'
                ? ['ژان','فور','مار','آور','مه','ژوئ','ژوئ','اوت','سپت','اکت','نوا','دسا']
                : state.prefs.lang === 'AR'
                  ? ['ين','فب','مر','أب','مي','ين','يل','أغ','سب','أك','نف','دي']
                  : ['J','F','M','A','M','J','J','A','S','O','N','D'])[i]}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ===================== SETTINGS SCREEN =====================
  function renderSettingsScreen() {
    const p = state.prefs;
    const eqList = ['BARBELL', 'DUMBBELL', 'MACHINE', 'CABLE', 'KETTLEBELL', 'BAND', 'RINGS', 'BODYWEIGHT'];
    const matchQ = (txt) => !settingsQuery.trim() || txt.toLowerCase().includes(settingsQuery.trim().toLowerCase());

    return `
      <div class="row-gap">
        <button type="button" class="circle-icon-btn" data-action="back">${A.icon('back')}</button>
        <h1 class="h2">${t('settings')}</h1>
      </div>

      <input id="settings-search" class="input" type="search" placeholder="Filter settings..." value="${esc(settingsQuery)}"/>

      <div class="card col-gap">
        <span class="eyebrow">LOCAL ACCOUNT</span>
        <div class="row-between">
          <div>
            <strong>${esc(activeAccount ? activeAccount.displayName : 'Guest')}</strong>
            <div class="muted">@${esc(activeAccount ? activeAccount.username : '')} · ${activeAccount && activeAccount.role === 'COACH' ? 'Coach Studio' : 'Athlete'}</div>
          </div>
          <button type="button" class="pill-btn small" data-action="auth-logout">Switch / Logout</button>
        </div>
        ${activeAccount && activeAccount.role === 'COACH' ? `
          <button type="button" class="pill-btn small full" data-action="open-edit-coach-profile">Edit Coach Profile</button>
        ` : ''}
      </div>

      ${matchQ('christmas snow theme برف زمستان') ? `
        <div class="card row-between">
          <div class="row-gap">${A.icon('snowflake')}<div><strong>Christmas Snowfall &amp; Caps</strong><div class="muted">Festive snow animation &amp; Santa hat</div></div></div>
          <input type="checkbox" ${p.snow ? 'checked' : ''} data-action="toggle-pref" data-key="snow" style="width:20px;height:20px"/>
        </div>
      ` : ''}

      ${matchQ('general language theme dark light unit kg lb عمومی زبان پوسته واحد') ? `
        <div class="card col-gap">
          <span class="eyebrow">GENERAL</span>
          <div class="row-between">
            <div>
              <div>Language</div>
              <div class="muted" style="font-size:12px" data-no-i18n>${esc(p.lang === 'FA' ? 'فارسی (FA)' : p.lang === 'AR' ? 'العربية (AR)' : p.lang === 'DE' ? 'Deutsch (DE)' : 'English (EN)')}</div>
            </div>
            <button type="button" class="circle-icon-btn lang-icon-btn" data-action="open-lang-menu" aria-label="Select language" title="${esc(p.lang)}">${A.icon('globe')}</button>
          </div>
          <div class="row-between">
            <span>Appearance</span>
            <div class="seg-pills">
              <button type="button" class="seg-pill ${p.theme === 'system' ? 'active' : ''}" data-action="set-pref" data-key="theme" data-val="system">Auto</button>
              <button type="button" class="seg-pill ${p.theme === 'dark' ? 'active' : ''}" data-action="set-pref" data-key="theme" data-val="dark">Dark</button>
              <button type="button" class="seg-pill ${p.theme === 'light' ? 'active' : ''}" data-action="set-pref" data-key="theme" data-val="light">Light</button>
            </div>
          </div>
          <div class="row-between">
            <span>Weight Unit</span>
            <div class="seg-pills">
              <button type="button" class="seg-pill ${p.unit === 'kg' ? 'active' : ''}" data-action="set-pref" data-key="unit" data-val="kg">kg</button>
              <button type="button" class="seg-pill ${p.unit === 'lb' ? 'active' : ''}" data-action="set-pref" data-key="unit" data-val="lb">lb</button>
            </div>
          </div>
        </div>
      ` : ''}

      ${matchQ('training goal rest gym places equipment') ? `
        <div class="card col-gap">
          <span class="eyebrow">TRAINING &amp; GYM PLACES</span>
          <div class="row-between"><span>Weekly Goal</span><strong class="mono">${p.weeklyGoal} days/wk</strong></div>
          <input type="range" min="1" max="7" value="${p.weeklyGoal}" data-action="range-pref" data-key="weeklyGoal"/>
          <div class="row-between"><span>Default Rest Timer</span><strong class="mono">${p.defaultRestSec}s</strong></div>
          <input type="range" min="30" max="300" step="15" value="${p.defaultRestSec}" data-action="range-pref" data-key="defaultRestSec"/>
          <div class="divider"></div>
          <div class="row-between">
            <strong>Gym Places (Equipment Kits)</strong>
            <button type="button" class="pill-btn small" data-action="add-gym-place">+ Place</button>
          </div>
          <div class="chip-row">
            <button type="button" class="chip ${!p.activeGymPlaceId ? 'active' : ''}" data-action="set-active-gym" data-id="">All Equipment</button>
            ${(state.gymPlaces || []).map((gp) => `
              <button type="button" class="chip ${p.activeGymPlaceId === gp.id ? 'active' : ''}" data-action="set-active-gym" data-id="${gp.id}">${esc(gp.name)} (${gp.equipment.length})</button>
            `).join('')}
          </div>
          ${p.activeGymPlaceId ? (() => {
            const activeGp = state.gymPlaces.find((g) => g.id === p.activeGymPlaceId);
            if (!activeGp) return '';
            return `<div class="chip-row">${eqList.map((eq) => `
              <button type="button" class="chip ${activeGp.equipment.includes(eq) ? 'active' : ''}" data-action="toggle-gym-eq" data-gid="${activeGp.id}" data-eq="${eq}">${eq}</button>
            `).join('')}</div>`;
          })() : ''}
        </div>
      ` : ''}

      ${matchQ('reminders alarm sound vibration nutrition home') ? `
        <div class="card col-gap">
          <span class="eyebrow">REMINDERS &amp; HOME</span>
          <label class="row-between" style="cursor:pointer"><span>Rest Timer Sound (rest_over.wav)</span><input type="checkbox" ${p.soundEnabled !== false ? 'checked' : ''} data-action="toggle-pref" data-key="soundEnabled" style="width:18px;height:18px"/></label>
          <label class="row-between" style="cursor:pointer"><span>Vibration Alert</span><input type="checkbox" ${p.vibrationEnabled !== false ? 'checked' : ''} data-action="toggle-pref" data-key="vibrationEnabled" style="width:18px;height:18px"/></label>
          <label class="row-between" style="cursor:pointer"><span>Show Nutrition Card on Today</span><input type="checkbox" ${p.showNutritionOnHome !== false ? 'checked' : ''} data-action="toggle-pref" data-key="showNutritionOnHome" style="width:18px;height:18px"/></label>
        </div>
      ` : ''}

      ${matchQ('backup export import zip csv json reset storage demo') ? `
        <div class="card col-gap">
          <span class="eyebrow">ZIP BACKUP &amp; LOCAL INDEXEDDB</span>
          <div class="sub-box col-gap" style="gap:4px">
            <strong>${meta.lastBackupAt ? `Last Backup: ${new Date(meta.lastBackupAt).toLocaleString()}` : 'Not backed up yet'}</strong>
            <div class="muted">${esc(meta.lastBackupStatus || '')}</div>
            <div id="settings-storage-summary" class="muted" style="font-size:11px">
              ${storageInfo ? `Data: ${Repo.formatBytes(storageInfo.dataBytes)} · Media (${storageInfo.mediaCount}): ${Repo.formatBytes(storageInfo.mediaBytes)}` : 'Calculating local IndexedDB usage...'}
            </div>
          </div>
          <div class="bento-2">
            <button type="button" class="pill-btn peach-btn" data-action="export-zip">Export ZIP</button>
            <label class="pill-btn" style="cursor:pointer">Restore ZIP<input type="file" accept=".zip" style="display:none" data-action="import-zip"/></label>
          </div>
          <div class="bento-2">
            <button type="button" class="pill-btn small" data-action="export-json">Export JSON</button>
            <button type="button" class="pill-btn small" data-action="export-csv">Export CSV</button>
          </div>
          ${!meta.demoRemoved ? `<button type="button" class="pill-btn small full" data-action="remove-demo-data">Remove Seeded Demo Data</button>` : ''}
          <button type="button" class="pill-btn danger-btn full" data-action="wipe-all">Wipe All Local Data</button>
        </div>
      ` : ''}
    `;
  }

  // ===================== MODALS & SHEETS =====================
  function openModal(html) {
    const sheet = document.getElementById('modal-sheet');
    sheet.innerHTML = html;
    if (window.VarzinI18N) window.VarzinI18N.translateTree(sheet, state.prefs.lang);
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    clearInterval(recoveryModalTimer.interval); recoveryModalTimer.interval = null; recoveryModalTimer.running = false;
    clearInterval(breathState.interval); breathState.interval = null; breathState.running = false;
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function openStartWorkoutModal() {
    openModal(`
      <div class="row-between"><h2 class="h2">Start a workout</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
      <div class="card card-interactive row-between" data-action="modal-pick-ex">
        <div><strong>Pick exercises</strong><div class="muted">Select individual exercises from library</div></div>${A.icon('chevron')}
      </div>
      <div class="card card-interactive row-between" data-action="modal-focus-map">
        <div><strong>Choose a focus</strong><div class="muted">Tap body map muscles &amp; equipment kits</div></div>${A.icon('chevron')}
      </div>
      <div class="card card-interactive row-between" data-action="start-freestyle">
        <div><strong>Quick freestyle session</strong><div class="muted">Start empty and add lifts on the fly</div></div>${A.icon('play')}
      </div>
      <span class="eyebrow">YOUR ROUTINES</span>
      ${state.routines.map((r) => `
        <div class="sub-box card-interactive row-between" data-action="start-routine" data-id="${r.id}">
          <div><strong>${esc(r.name)}</strong><div class="muted">${r.slugs.length} exercises</div></div>
          ${A.icon('play')}
        </div>
      `).join('')}
    `);
  }

  function openRichFoodPickerModal() {
    const lang = state.prefs.lang || 'FA';
    const tx4 = (en, fa, ar, de) => lang === 'FA' ? fa : lang === 'AR' ? ar : lang === 'DE' ? de : en;
    const slotLabel = (s) => ({
      Breakfast: tx4('Breakfast', 'صبحانه', 'الإفطار', 'Frühstück'),
      Lunch: tx4('Lunch', 'ناهار', 'الغداء', 'Mittagessen'),
      Dinner: tx4('Dinner', 'شام', 'العشاء', 'Abendessen'),
      Snack: tx4('Snack', 'میان‌وعده', 'وجبة خفيفة', 'Snack')
    }[s] || s);
    const cuisineLabel = (c) => ({
      ALL: tx4('All', 'همه', 'الكل', 'Alle'),
      IRANIAN: tx4('Iranian', 'ایرانی', 'إيراني', 'Persisch'),
      INTERNATIONAL: tx4('Global', 'بین‌المللی', 'عالمي', 'Global'),
      STAPLE: tx4('Staple', 'ماده پایه', 'أساسي', 'Basis')
    }[c] || c);
    const thumbPath = (f) => `./icons/foods/food_${(f && f.imageKey) || 'lunch'}.jpg`;
    const activeSlot = nutrState.activeSlot || 'Lunch';
    const slotKey = activeSlot.toLowerCase();
    const q = foodPickerState.query.trim().toLowerCase();
    const list = foodsCatalog.filter((f) => {
      if (foodPickerState.filterBySlot && Array.isArray(f.mealSlots) && !f.mealSlots.includes(activeSlot)) return false;
      if (foodPickerState.cuisine !== 'ALL' && f.cuisine !== foodPickerState.cuisine) return false;
      if (q && !(f.nameEn + ' ' + (f.nameFa || '')).toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => {
      const aPrimary = a.imageKey === slotKey ? 1 : 0;
      const bPrimary = b.imageKey === slotKey ? 1 : 0;
      if (aPrimary !== bPrimary) return bPrimary - aPrimary;
      const aIr = a.cuisine === 'IRANIAN' ? 1 : 0;
      const bIr = b.cuisine === 'IRANIAN' ? 1 : 0;
      return bIr - aIr;
    });
    const sel = list.find((f) => f.id === foodPickerState.selectedId) || list[0] || foodsCatalog[0];
    if (sel) foodPickerState.selectedId = sel.id;
    const calc = sel ? S.nutrientsForFood(sel, foodPickerState.grams, foodPickerState.stateMode) : {};
    const subs = sel && foodPickerState.subsFor === sel.id ? S.findFoodSubstitutions(sel, foodPickerState.grams, foodsCatalog) : [];

    openModal(`
      <div class="row-between">
        <h2 class="h2">${tx4('Food Database', 'بانک غذا', 'قاعدة الطعام', 'Lebensmittel')} (${esc(slotLabel(activeSlot))})</h2>
        <button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button>
      </div>
      <div class="chip-row" style="overflow-x:auto;flex-wrap:nowrap">
        ${['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((sl) => `<button type="button" class="chip ${foodPickerState.filterBySlot && activeSlot === sl ? 'active' : ''}" data-action="fp-slot" data-slot="${sl}">${esc(slotLabel(sl))}</button>`).join('')}
        <button type="button" class="chip ${!foodPickerState.filterBySlot ? 'active' : ''}" data-action="fp-slot" data-slot="ALL">${tx4('All Meals', 'همه وعده‌ها', 'الكل', 'Alle')}</button>
      </div>
      <div class="chip-row">
        ${['ALL', 'IRANIAN', 'INTERNATIONAL', 'STAPLE'].map((c) => `<button type="button" class="chip ${foodPickerState.cuisine === c ? 'active' : ''}" data-action="fp-cuisine" data-c="${c}">${esc(cuisineLabel(c))}</button>`).join('')}
      </div>
      <input id="fp-search" class="input" type="search" placeholder="${tx4('Search Iranian or global food...', 'جستجو (مثلاً عدسی، کباب، املت، پسته)...', 'ابحث عن طعام...', 'Suchen...')}" value="${esc(foodPickerState.query)}"/>
      <div class="muted" style="font-size:11.5px">${list.length} ${tx4('meals', 'غذا', 'وجبة', 'Gerichte')}</div>
      <div class="food-picker-list">
        ${list.map((f) => {
          const refG = (f.servings && f.servings[0] && f.servings[0].grams) || 100;
          const refN = S.nutrientsForFood(f, refG, f.defaultState || 'COOKED');
          return `
            <button type="button" class="food-picker-row ${sel && f.id === sel.id ? 'active' : ''}" data-action="fp-select" data-id="${f.id}">
              <img src="${thumbPath(f)}" alt="" class="food-thumb" loading="lazy"/>
              <div class="food-picker-meta">
                <div class="food-picker-name">${esc(isFa() ? f.nameFa : f.nameEn)}</div>
                <div class="muted" style="font-size:11px;direction:ltr;text-align:start">${Math.round(refG)}g · P ${Math.round(refN.proteinG || 0)}g C ${Math.round(refN.carbsG || 0)}g F ${Math.round(refN.totalFatG || 0)}g</div>
              </div>
              <span class="mono" style="color:var(--peach);font-weight:800;font-size:12px;direction:ltr;white-space:nowrap">${Math.round(refN.calories || 0)} kcal</span>
            </button>
          `;
        }).join('')}
      </div>
      ${sel ? `
        <div class="sub-box col-gap">
          <div class="row-gap" style="align-items:center">
            <img src="${thumbPath(sel)}" alt="" class="food-thumb-lg"/>
            <div style="flex:1;min-width:0">
              <strong>${esc(isFa() ? sel.nameFa : sel.nameEn)}</strong>
              <div class="seg-pills" style="margin-top:6px">
                <button type="button" class="seg-pill ${foodPickerState.stateMode === 'RAW' ? 'active' : ''}" data-action="fp-state" data-s="RAW">${tx4('Raw', 'خام', 'نيء', 'Roh')}</button>
                <button type="button" class="seg-pill ${foodPickerState.stateMode === 'COOKED' ? 'active' : ''}" data-action="fp-state" data-s="COOKED">${tx4('Cooked', 'پخته', 'مطبوخ', 'Gekocht')}</button>
              </div>
            </div>
          </div>
          <div class="chip-row">
            ${(sel.servings || [{ labelEn: '100 g', labelFa: '100 g', grams: 100 }]).map((srv) => `
              <button type="button" class="chip" data-action="fp-grams" data-g="${srv.grams}">${esc(isFa() ? (srv.labelFa || srv.labelEn) : srv.labelEn)}</button>
            `).join('')}
          </div>
          <div class="row-gap">
            <label class="muted">${tx4('Amount (g):', 'مقدار (g):', 'الكمية (g):', 'Menge (g):')}</label>
            <input id="fp-grams-in" class="input mono" type="number" value="${foodPickerState.grams}" style="width:96px"/>
            <span class="mono" style="color:var(--peach);font-weight:900;direction:ltr">${Math.round(calc.calories || 0)} kcal</span>
          </div>
          <div class="muted" style="direction:ltr;text-align:start">P ${Math.round(calc.proteinG || 0)}g · C ${Math.round(calc.carbsG || 0)}g · F ${Math.round(calc.totalFatG || 0)}g · Fiber ${Math.round(calc.fiberG || 0)}g</div>
          <div class="row-gap">
            <button type="button" class="pill-btn peach-btn" style="flex:1" data-action="fp-log-commit">${tx4('Log to', 'ثبت در', 'تسجيل في', 'Eintragen in')} ${esc(slotLabel(activeSlot))}</button>
            <button type="button" class="pill-btn small" data-action="fp-toggle-subs" data-id="${sel.id}">${tx4('Swaps', 'جایگزین', 'بدائل', 'Tausch')}</button>
          </div>
          ${subs.length ? `<div class="col-gap" style="gap:4px">${subs.map((sb) => `
            <div class="row-between" style="font-size:12px">
              <span>${esc(isFa() ? sb.food.nameFa : sb.food.nameEn)} (${sb.matchedGrams}g)</span>
              <button type="button" class="pill-btn small" data-action="fp-apply-sub" data-id="${sb.food.id}" data-g="${sb.matchedGrams}">${tx4('Use', 'انتخاب', 'استخدام', 'Wählen')}</button>
            </div>
          `).join('')}</div>` : ''}
        </div>
      ` : ''}
    `);
  }

  function openRecipeLabModal() {
    const calc = S.calculateRecipeNutrition(recipeBuilder.items, recipeBuilder.servings);
    openModal(`
      <div class="row-between"><h2 class="h2">Recipe Nutrition Lab</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
      <div class="bento-2">
        <div><label class="field-label">Recipe Name</label><input id="rl-name" class="input" placeholder="e.g. Kabab Bowl" value="${esc(recipeBuilder.name)}"/></div>
        <div><label class="field-label">Servings</label><input id="rl-serv" class="input" type="number" min="1" value="${recipeBuilder.servings}"/></div>
      </div>
      <div class="sub-box bento-3" style="text-align:center">
        <div><strong class="h3 mono">${Math.round(calc.perServingNutrients.calories || 0)}</strong><div class="muted">kcal/srv</div></div>
        <div><strong class="h3 mono">${Math.round(calc.perServingNutrients.proteinG || 0)}g</strong><div class="muted">Protein</div></div>
        <div><strong class="h3 mono">${Math.round(calc.perServingNutrients.carbsG || 0)}/${Math.round(calc.perServingNutrients.totalFatG || 0)}g</strong><div class="muted">C / F</div></div>
      </div>
      <div class="row-gap">
        <select id="rl-food" style="flex:1">${foodsCatalog.map((f) => `<option value="${f.id}">${esc(f.nameEn)}</option>`).join('')}</select>
        <input id="rl-grams" class="input" type="number" value="150" style="width:84px"/>
        <button type="button" class="pill-btn small peach-btn" data-action="rl-add">+</button>
      </div>
      ${recipeBuilder.items.map((it, i) => `
        <div class="row-between"><span>${esc(it.food.nameEn)} (${it.grams}g)</span><button type="button" class="pill-btn small" data-action="rl-rm" data-i="${i}">✕</button></div>
      `).join('')}
      <button type="button" class="pill-btn peach-btn full" data-action="rl-save">Save Recipe</button>
    `);
  }

  function openThermalModal(kind) {
    const isCold = kind === 'COLD_PLUNGE';
    if (!recoveryModalTimer.interval && !recoveryModalTimer.running) {
      recoveryModalTimer.tempC = isCold ? 10 : 85;
      recoveryModalTimer.totalSec = isCold ? 180 : 900;
      recoveryModalTimer.leftSec = recoveryModalTimer.totalSec;
    }
    openModal(`
      <div class="row-between"><h2 class="h2">${kind === 'SAUNA' ? 'Sauna' : kind === 'COLD_PLUNGE' ? 'Cold Plunge' : 'Contrast Therapy'}</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
      <div class="sub-box col-gap" style="text-align:center">
        <span class="eyebrow">COUNTDOWN TIMER</span>
        <div class="h1 mono" id="rec-timer-clock">${formatClock(recoveryModalTimer.leftSec)}</div>
        <div class="row-gap" style="justify-content:center">
          <button type="button" class="pill-btn peach-btn" data-action="rec-timer-toggle" data-kind="${kind}">${recoveryModalTimer.running ? 'Pause' : 'Start Timer'}</button>
          <button type="button" class="pill-btn" data-action="rec-timer-reset" data-kind="${kind}">Reset</button>
        </div>
      </div>
      <div>
        <div class="row-between"><label class="field-label">Duration</label><strong class="mono">${Math.round(recoveryModalTimer.totalSec / 60)} min</strong></div>
        <input type="range" min="${isCold ? 1 : 5}" max="${isCold ? 15 : 40}" value="${Math.round(recoveryModalTimer.totalSec / 60)}" data-action="rec-dur-slider" data-kind="${kind}"/>
      </div>
      <div>
        <div class="row-between"><label class="field-label">Temperature</label><strong class="mono">${recoveryModalTimer.tempC}°C</strong></div>
        <input type="range" min="${isCold ? 1 : 50}" max="${isCold ? 18 : 110}" value="${recoveryModalTimer.tempC}" data-action="rec-temp-slider" data-kind="${kind}"/>
      </div>
      <div class="muted" style="font-size:12px">${isCold ? 'Avoid submerging alone in icy water; exit early if numb or shivering intensely.' : 'Hydrate well; exit immediately if lightheaded.'}</div>
      <button type="button" class="pill-btn sage-btn full" data-action="rec-save-thermal" data-kind="${kind}">Save Recovery Session</button>
    `);
  }

  function openBreathingModal() {
    const specs = {
      BOX: { title: 'Box Breathing 4-4-4-4', phases: [['Inhale', 4, 1.25], ['Hold', 4, 1.25], ['Exhale', 4, 0.78], ['Hold', 4, 0.78]] },
      RELAX: { title: '4-7-8 Parasympathetic', phases: [['Inhale', 4, 1.25], ['Hold', 7, 1.25], ['Exhale', 8, 0.78]] },
      EVEN: { title: 'Coherent 5-5 Pacing', phases: [['Inhale', 5, 1.25], ['Exhale', 5, 0.78]] }
    };
    const sp = specs[breathState.pattern] || specs.BOX;
    const cycleLen = sp.phases.reduce((s, p) => s + p[1], 0);
    let mod = breathState.elapsedSec % cycleLen;
    let curPhase = sp.phases[0], pRem = sp.phases[0][1];
    for (const ph of sp.phases) {
      if (mod < ph[1]) { curPhase = ph; pRem = ph[1] - mod; break; }
      mod -= ph[1];
    }

    openModal(`
      <div class="row-between"><h2 class="h2">${sp.title}</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
      <div class="chip-row">
        ${Object.entries(specs).map(([k, v]) => `<button type="button" class="chip ${breathState.pattern === k ? 'active' : ''}" data-action="breath-pat" data-pat="${k}">${v.title}</button>`).join('')}
      </div>
      <div class="breath-stage">
        <div class="breath-circle" style="transform:scale(${breathState.running ? curPhase[2] : 1})">
          <strong>${curPhase[0]}</strong>
          <span class="h2 mono">${pRem}s</span>
        </div>
        <span class="muted mono">${formatClock(breathState.elapsedSec)} / ${breathState.durationMin}:00</span>
      </div>
      <div class="row-gap">
        <button type="button" class="pill-btn peach-btn" style="flex:1" data-action="breath-toggle">${breathState.running ? 'Pause' : 'Start Coached Pacing'}</button>
        <button type="button" class="pill-btn sage-btn" data-action="breath-save">Save Log</button>
      </div>
    `);
  }

  // ===================== EVENT BINDING =====================
  function bindDynamicEvents() {
    const main = document.getElementById('main-content');
    main.querySelectorAll('[data-action]').forEach((el) => {
      const act = el.getAttribute('data-action');
      const evt = (el.tagName === 'INPUT' && (el.type === 'range' || el.type === 'search' || el.type === 'file')) || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA'
        ? (el.type === 'search' || el.tagName === 'TEXTAREA' ? 'input' : 'change')
        : 'click';

      el.addEventListener(evt, (e) => handleAction(act, el, e));
    });

    // Live set inputs in session
    main.querySelectorAll('.set-kg-in, .set-rep-in').forEach((inp) => {
      inp.addEventListener('change', () => {
        if (!state.activeSession) return;
        const ei = Number(inp.dataset.ei), si = Number(inp.dataset.si);
        const set = state.activeSession.exercises[ei]?.sets[si];
        if (!set) return;
        if (inp.classList.contains('set-kg-in')) set.kg = Number(inp.value) || 0;
        else set.reps = Number(inp.value) || 0;
        saveState();
      });
    });

    // Live coach profile text/number inputs
    ['cp-age', 'cp-weight', 'cp-height', 'cp-bf'].forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) inp.addEventListener('change', () => syncCoachProfileInputs());
    });
  }

  function syncCoachProfileInputs() {
    const g = (id) => document.getElementById(id);
    if (g('cp-sex')) state.prefs.sex = g('cp-sex').value;
    if (g('cp-age')) state.prefs.ageYears = Number(g('cp-age').value) || 28;
    if (g('cp-weight')) state.prefs.weightKg = Number(g('cp-weight').value) || 75;
    if (g('cp-height')) state.prefs.heightCm = Number(g('cp-height').value) || 178;
    if (g('cp-bf')) state.prefs.bodyFatPct = g('cp-bf').value === '' ? null : Number(g('cp-bf').value);
    if (g('cp-goal')) state.prefs.goal = g('cp-goal').value;
    if (g('cp-exp')) state.prefs.experience = g('cp-exp').value;
    if (g('cp-pal')) state.prefs.activityTier = g('cp-pal').value;
    if (g('cp-days')) state.prefs.targetDaysPerWeek = Number(g('cp-days').value) || 4;
    if (g('cp-formula')) state.prefs.preferredFormula = g('cp-formula').value;
    saveState();
    render();
  }

  function filterExercisesByQuery(q) {
    const query = (q || '').trim().toLowerCase();
    const cat = allExercises();
    if (!query) return cat.slice(0, 80);
    return cat.filter((ex) =>
      ex.name.toLowerCase().includes(query) ||
      (ex.primaryMuscle || '').toLowerCase().includes(query) ||
      (ex.equipment || '').toLowerCase().includes(query)
    ).slice(0, 120);
  }

  function renderSessionAddExModal() {
    const list = filterExercisesByQuery(modalExQuery);
    openModal(`
      <div class="row-between"><h2 class="h2">${isFa() ? 'افزودن حرکت' : 'Add Exercise'} (${allExercises().length})</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
      <input id="modal-ex-search" class="input" type="search" placeholder="${isFa() ? 'جستجو در ۴۷۳ حرکت...' : 'Search all 473 exercises...'}" value="${esc(modalExQuery)}"/>
      <div class="ex-pick-list">
        ${list.map((ex) => `<button type="button" class="ex-pick-row" data-action="sess-add-ex" data-slug="${esc(ex.slug)}"><span><strong>${esc(ex.name)}</strong><div class="muted" style="font-size:11px">${esc(ex.equipment || '')}</div></span><span class="badge-pill">${esc(ex.primaryMuscle)}</span></button>`).join('') || `<div class="muted">${isFa() ? 'حرکتی یافت نشد.' : 'No matching exercises.'}</div>`}
      </div>
    `);
    bindModalEvents();
  }

  function renderCreateRoutineModal() {
    const list = filterExercisesByQuery(modalExQuery);
    openModal(`
      <div class="row-between"><h2 class="h2">${isFa() ? 'ساخت روتین جدید' : 'Create Routine'}</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
      <input id="cr-name" class="input" placeholder="${isFa() ? 'نام روتین (مثلاً بالاتنه)' : 'Routine name (e.g. Upper Power)'}" value="${esc(routineDraft.name)}"/>
      <input id="cr-desc" class="input" placeholder="${isFa() ? 'توضیح کوتاه' : 'Short description'}" value="${esc(routineDraft.desc)}"/>
      <input id="modal-ex-search" class="input" type="search" placeholder="${isFa() ? 'جستجو در ۴۷۳ حرکت...' : 'Search all 473 exercises...'}" value="${esc(modalExQuery)}"/>
      <div class="muted" style="font-size:12px">${isFa() ? `${routineDraft.slugs.length} حرکت انتخاب شده` : `${routineDraft.slugs.length} selected`}</div>
      <div class="ex-pick-list">
        ${list.map((ex) => {
          const sel = routineDraft.slugs.includes(ex.slug);
          return `<button type="button" class="ex-pick-row ${sel ? 'selected' : ''}" data-action="cr-toggle-slug" data-slug="${esc(ex.slug)}"><span><strong>${sel ? '✓ ' : ''}${esc(ex.name)}</strong><div class="muted" style="font-size:11px">${esc(ex.equipment || '')}</div></span><span class="badge-pill ${sel ? 'warn' : ''}">${esc(ex.primaryMuscle)}</span></button>`;
        }).join('') || `<div class="muted">${isFa() ? 'حرکتی یافت نشد.' : 'No matching exercises.'}</div>`}
      </div>
      <button type="button" class="pill-btn peach-btn full" data-action="save-routine">${isFa() ? 'ذخیره روتین' : 'Save Routine'}</button>
    `);
    bindModalEvents();
  }

  function defaultDietMeals() {
    return [
      { id: 'meal_b', name: 'Breakfast', timeHint: '08:00', items: [], notes: '' },
      { id: 'meal_l', name: 'Lunch', timeHint: '13:00', items: [], notes: '' },
      { id: 'meal_d', name: 'Dinner', timeHint: '20:00', items: [], notes: '' },
      { id: 'meal_s', name: 'Snack', timeHint: '16:30', items: [], notes: '' }
    ];
  }

  function mealSlotLabel(slot) {
    if (slot === 'Breakfast') return tr4('Breakfast', 'صبحانه', 'الإفطار', 'Frühstück');
    if (slot === 'Lunch') return tr4('Lunch', 'ناهار', 'الغداء', 'Mittagessen');
    if (slot === 'Dinner') return tr4('Dinner', 'شام', 'العشاء', 'Abendessen');
    return tr4('Snack', 'میان‌وعده', 'وجبة خفيفة', 'Snack');
  }

  function renderCreateProgramModal() {
    const day = progDraft.days[progDraft.activeDayIdx] || progDraft.days[0];
    const muscles = ['ALL', 'CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES', 'CORE', 'CARDIO'];
    const baseList = filterExercisesByQuery(modalExQuery);
    const list = modalExMuscle === 'ALL' ? baseList : baseList.filter((ex) => ex.primaryMuscle === modalExMuscle);
    const isEditing = Boolean(progDraft.editingProgramId);
    const assignCli = progDraft.assignClientId ? clients.find((c) => c.id === progDraft.assignClientId) : null;
    openModal(`
      <div class="row-between"><h2 class="h2">${isEditing ? tr4('Edit Workout Plan', 'ویرایش برنامه تمرینی', 'تعديل برنامج التمرين', 'Trainingsplan bearbeiten') : tr4('New Workout Plan', 'برنامه تمرینی جدید', 'برنامج تمرين جديد', 'Neuer Trainingsplan')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
      ${assignCli ? `<div class="sub-box" style="font-size:12px;border-color:rgba(168,238,45,0.45)">${tr4('Client', 'شاگرد', 'المتدرب', 'Klient')}: <strong>${esc(assignCli.fullName)}</strong></div>` : ''}
      <input id="pr-title" class="input" placeholder="${tr4('Program title (e.g. 4-Day Hypertrophy)', 'عنوان برنامه (مثلاً ۴ روزه هایپرتروفی)', 'عنوان البرنامج (مثال: 4 أيام)', 'Programmtitel (z.B. 4-Tage-Split)')}" value="${esc(progDraft.title)}"/>
      <div class="bento-2">
        <input id="pr-goal" class="input" placeholder="${tr4('Goal (Hypertrophy)', 'هدف', 'الهدف', 'Ziel')}" value="${esc(progDraft.goal)}"/>
        <input id="pr-weeks" class="input" type="number" min="1" value="${progDraft.weeks}" placeholder="${tr4('Weeks', 'هفته', 'أسابيع', 'Wochen')}"/>
      </div>
      ${!isEditing && clients.length ? `
        <select id="pr-assign-cid">
          <option value="">${tr4('— Optional: Assign to client —', '— اختیاری: انتساب به شاگرد —', '— اختياري: تعيين لمتدرب —', '— Optional: Klient zuweisen —')}</option>
          ${clients.map((c) => `<option value="${esc(c.id)}" ${c.id === progDraft.assignClientId ? 'selected' : ''}>${esc(c.fullName)}</option>`).join('')}
        </select>
      ` : ''}
      <div class="chip-row">
        ${progDraft.days.map((d, idx) => `<button type="button" class="chip ${idx === progDraft.activeDayIdx ? 'active' : ''}" data-action="pr-switch-day" data-i="${idx}">${tr4(`Day ${idx + 1}`, `روز ${idx + 1}`, `اليوم ${idx + 1}`, `Tag ${idx + 1}`)} (${d.slugs.length})</button>`).join('')}
        <button type="button" class="chip" data-action="pr-add-day">${tr4('+ Day', '+ روز', '+ يوم', '+ Tag')}</button>
        ${progDraft.days.length > 1 ? `<button type="button" class="chip" data-action="pr-del-day" style="color:var(--coral)">${tr4('− Day', '− روز', '− يوم', '− Tag')}</button>` : ''}
      </div>
      <div class="prog-day-card">
        <input id="pr-day-title" class="input" placeholder="${tr4('Day title', 'عنوان روز', 'عنوان اليوم', 'Tagestitel')}" value="${esc(day.title)}"/>
        <input id="modal-ex-search" class="input" type="search" placeholder="${tr4('Search all 473 exercises...', 'جستجو در ۴۷۳ حرکت...', 'ابحث في 473 تمرينًا...', 'Alle 473 Übungen suchen...')}" value="${esc(modalExQuery)}"/>
        <div class="h-scroll">
          ${muscles.map((m) => `<button type="button" class="chip ${modalExMuscle === m ? 'active' : ''}" data-action="pr-muscle" data-m="${m}">${m === 'BACK' ? 'Back' : m}</button>`).join('')}
        </div>
        <div class="muted" style="font-size:12px">${tr4(`${day.slugs.length} exercises selected in this day`, `${day.slugs.length} حرکت در این روز انتخاب شده`, `${day.slugs.length} تمارين مختارة`, `${day.slugs.length} Übungen gewählt`)}</div>
        <div class="ex-pick-list" style="max-height:220px">
          ${list.slice(0, 60).map((ex) => {
            const sel = day.slugs.includes(ex.slug);
            const mLbl = ex.primaryMuscle === 'BACK' ? 'Back / Lats' : ex.primaryMuscle;
            return `<button type="button" class="ex-pick-row ${sel ? 'selected' : ''}" data-action="pr-toggle-slug" data-slug="${esc(ex.slug)}"><span class="row-gap" style="min-width:0;text-align:start"><span style="width:36px;height:36px;flex-shrink:0;display:inline-block">${A.exerciseArtHtml(ex.slug)}</span><span style="min-width:0"><strong>${sel ? '✓ ' : ''}${esc(ex.name)}</strong><div class="muted" style="font-size:11px">${esc(ex.equipment || '')}</div></span></span><span class="badge-pill ${sel ? 'warn' : ''}">${esc(mLbl)}</span></button>`;
          }).join('') || `<div class="muted">${tr4('No matching exercises.', 'حرکتی یافت نشد.', 'لا توجد تمارين مطابقة.', 'Keine passenden Übungen.')}</div>`}
        </div>
      </div>
      <button type="button" class="pill-btn peach-btn full" data-action="save-program">${isEditing ? tr4('Save Changes', 'ذخیره تغییرات', 'حفظ التغييرات', 'Änderungen speichern') : tr4(`Save Workout (${progDraft.days.length} ${progDraft.days.length === 1 ? 'Day' : 'Days'})`, `ذخیره برنامه (${progDraft.days.length} روز)`, `حفظ البرنامج (${progDraft.days.length} أيام)`, `Plan speichern (${progDraft.days.length} Tage)`)}</button>
    `);
    bindModalEvents();
  }

  function renderDietPlanModal() {
    const meals = dietDraft.meals && dietDraft.meals.length ? dietDraft.meals : (dietDraft.meals = defaultDietMeals());
    const activeMeal = meals[dietDraft.activeMealIdx] || meals[0];
    const q = (dietDraft.foodQuery || '').trim().toLowerCase();
    const cf = dietDraft.cuisineFilter || 'ALL';
    const customList = (state.customFoods || []).map((cfItem) => ({
      id: cfItem.id || `custom_${cfItem.name}`,
      nameEn: cfItem.name,
      nameFa: cfItem.name,
      cuisine: 'CUSTOM',
      per100g: { calories: cfItem.kcal || 0, proteinG: cfItem.p || 0, carbsG: cfItem.c || 0, totalFatG: cfItem.f || 0 }
    }));
    const allFoods = [...foodsCatalog, ...customList];
    const filteredFoods = allFoods.filter((f) => {
      if (cf !== 'ALL' && f.cuisine !== cf) return false;
      if (q && !(`${f.nameEn || ''} ${f.nameFa || ''}`).toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 30);
    const totalPlannedKcal = meals.reduce((s, m) => s + (m.items || []).reduce((s2, it) => s2 + (Number(it.calories) || 0), 0), 0);
    const isEditing = Boolean(dietDraft.editingDietId);

    openModal(`
      <div class="row-between"><h2 class="h2">${isEditing ? tr4('Edit Diet Plan', 'ویرایش رژیم غذایی', 'تعديل الخطة الغذائية', 'Ernährungsplan bearbeiten') : tr4('New Diet Plan', 'طراحی رژیم غذایی جدید', 'خطة غذائية جديدة', 'Neuer Ernährungsplan')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
      <input id="dt-title" class="input" placeholder="${tr4('Plan title (e.g. Lean Cut 1900 kcal)', 'عنوان رژیم (مثلاً کات ۱۹۰۰ کالری)', 'عنوان الخطة', 'Plantitel')}" value="${esc(dietDraft.title)}"/>
      <div class="bento-2">
        <select id="dt-client">
          <option value="">${tr4('— Unassigned —', '— بدون شاگرد —', '— غير معين —', '— Nicht zugewiesen —')}</option>
          ${clients.map((c) => `<option value="${esc(c.id)}" ${c.id === dietDraft.clientId ? 'selected' : ''}>${esc(c.fullName)}</option>`).join('')}
        </select>
        <select id="dt-goal">
          <option value="FAT_LOSS" ${dietDraft.goal === 'FAT_LOSS' ? 'selected' : ''}>${tr4('Fat Loss', 'چربی‌سوزی', 'حرق الدهون', 'Fettabbau')}</option>
          <option value="RECOMPOSITION" ${dietDraft.goal === 'RECOMPOSITION' ? 'selected' : ''}>${tr4('Recomp', 'فرم‌دهی و ریکامپ', 'إعادة تشكيل', 'Rekomposition')}</option>
          <option value="HYPERTROPHY" ${dietDraft.goal === 'HYPERTROPHY' ? 'selected' : ''}>${tr4('Muscle Gain', 'عضله‌سازی', 'بناء عضلات', 'Muskelaufbau')}</option>
          <option value="MAINTENANCE" ${dietDraft.goal === 'MAINTENANCE' ? 'selected' : ''}>${tr4('Maintenance', 'تثبیت وزن', 'ثبات', 'Erhaltung')}</option>
        </select>
      </div>
      <div class="row-between" style="gap:6px">
        <div class="bento-4" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;flex:1">
          <div><label class="field-label">kcal</label><input id="dt-kcal" class="input" type="number" value="${dietDraft.targetCalories}"/></div>
          <div><label class="field-label">P (g)</label><input id="dt-p" class="input" type="number" value="${dietDraft.targetProteinG}"/></div>
          <div><label class="field-label">C (g)</label><input id="dt-c" class="input" type="number" value="${dietDraft.targetCarbsG}"/></div>
          <div><label class="field-label">F (g)</label><input id="dt-f" class="input" type="number" value="${dietDraft.targetFatG}"/></div>
        </div>
      </div>
      <div class="bento-2">
        <div><label class="field-label">${tr4('Water (L)', 'آب روزانه (L)', 'الماء (L)', 'Wasser (L)')}</label><input id="dt-water" class="input" type="number" step="0.5" value="${dietDraft.waterLiters}"/></div>
        <button type="button" class="pill-btn small full" style="align-self:end" data-action="diet-auto-calc">${tr4('Auto-Calc Targets', 'محاسبه خودکار', 'حساب تلقائي', 'Auto-Berechnen')}</button>
      </div>
      <div class="chip-row">
        ${meals.map((m, i) => `<button type="button" class="chip ${i === dietDraft.activeMealIdx ? 'active' : ''}" data-action="diet-switch-meal" data-i="${i}">${esc(mealSlotLabel(m.name))} (${(m.items || []).length})</button>`).join('')}
      </div>
      <div class="sub-box col-gap">
        <div class="row-between">
          <strong>${esc(mealSlotLabel(activeMeal.name))}</strong>
          <span class="muted" style="font-size:11px">${tr4('Planned total', 'جمع کل چیده‌شده', 'الإجمالي', 'Geplant')}: ${totalPlannedKcal} kcal</span>
        </div>
        ${(activeMeal.items || []).length ? activeMeal.items.map((it, idx) => `
          <div class="row-between" style="font-size:12px;gap:6px">
            <div style="flex:1;min-width:0"><strong>${esc(it.name)}</strong><div class="muted">${Math.round(it.grams)} g · ${it.calories} kcal (P${Math.round(it.proteinG)}/C${Math.round(it.carbsG)}/F${Math.round(it.fatG)})</div></div>
            <div class="row-gap" style="gap:4px">
              <button type="button" class="chip" style="padding:4px 8px" data-action="diet-food-delta" data-i="${idx}" data-d="-50">-50</button>
              <button type="button" class="chip" style="padding:4px 8px" data-action="diet-food-delta" data-i="${idx}" data-d="50">+50</button>
              <button type="button" class="circle-icon-btn" style="width:32px;height:32px" data-action="diet-food-remove" data-i="${idx}" aria-label="${tr4('Remove', 'حذف', 'حذف', 'Entfernen')}">${A.icon('close')}</button>
            </div>
          </div>
        `).join('') : `<div class="muted" style="font-size:12px">${tr4('No foods yet. Tap a food below to add.', 'هنوز غذایی اضافه نشده؛ از لیست پایین انتخاب کنید.', 'لا توجد أطعمة بعد.', 'Noch keine Lebensmittel.')}</div>`}
      </div>
      <input id="diet-food-search" class="input" type="search" placeholder="${tr4('Search Iranian & international foods...', 'جستجو در غذای ایرانی و بین‌المللی...', 'ابحث عن طعام...', 'Lebensmittel suchen...')}" value="${esc(dietDraft.foodQuery)}"/>
      <div class="h-scroll">
        ${['ALL', 'IRANIAN', 'INTERNATIONAL', 'STAPLE'].map((c) => `<button type="button" class="chip ${cf === c ? 'active' : ''}" data-action="diet-cuisine" data-c="${c}">${c === 'ALL' ? tr4('All', 'همه', 'الكل', 'Alle') : c === 'IRANIAN' ? tr4('Iranian', 'ایرانی', 'إيراني', 'Iranisch') : c === 'INTERNATIONAL' ? tr4('Int’l', 'بین‌المللی', 'عالمي', 'Int.') : tr4('Staples', 'پایه', 'أساسي', 'Basis')}</button>`).join('')}
      </div>
      <div class="ex-pick-list" style="max-height:175px">
        ${filteredFoods.map((f) => {
          const p100 = f.per100g || {};
          const disp = isFa() && f.nameFa ? f.nameFa : (f.nameEn || f.nameFa || f.id);
          const defG = (f.servings && f.servings[0] && f.servings[0].grams) || 100;
          const kcal = Math.round((p100.calories || 0) * defG / 100);
          return `<button type="button" class="ex-pick-row" data-action="diet-add-food" data-fid="${esc(f.id)}" data-g="${defG}"><span><strong>${esc(disp)}</strong><div class="muted" style="font-size:11px">${defG} g · ${kcal} kcal</div></span><span class="badge-pill good">+ ${tr4('Add', 'افزودن', 'إضافة', '+')}</span></button>`;
        }).join('') || `<div class="muted">${tr4('No foods match search.', 'غذایی یافت نشد.', 'لا نتائج.', 'Keine Treffer.')}</div>`}
      </div>
      <div class="row-gap" style="gap:6px">
        <input id="dt-cust-name" class="input" style="flex:2" placeholder="${tr4('Custom food name...', 'غذای دلخواه...', 'طعام مخصص...', 'Eigenes Essen...')}"/>
        <input id="dt-cust-kcal" class="input" style="flex:1" type="number" placeholder="kcal"/>
        <button type="button" class="pill-btn small" data-action="diet-add-custom-food">+</button>
      </div>
      <input id="dt-guidelines" class="input" placeholder="${tr4('Coach guidelines / supplements / timing...', 'توصیه‌های مربی / مکمل‌ها / زمان‌بندی...', 'إرشادات المدرب...', 'Hinweise...')}" value="${esc(dietDraft.guidelines)}"/>
      <button type="button" class="pill-btn peach-btn full" data-action="save-diet">${isEditing ? tr4('Save Diet Changes', 'ذخیره تغییرات رژیم', 'حفظ التغييرات', 'Änderungen speichern') : tr4('Save Diet Plan', 'ذخیره رژیم غذایی', 'حفظ الخطة الغذائية', 'Ernährungsplan speichern')}</button>
    `);
    bindModalEvents();
  }

  function renderSharePdfModal() {
    const cli = clients.find((c) => c.id === shareDraft.clientId) || null;
    const prog = programs.find((p) => p.id === shareDraft.programId) || null;
    const diet = (state.dietPlans || []).find((d) => d.id === shareDraft.dietId) || null;
    const coach = coachProfiles.find((c) => activeAccount && c.id === activeAccount.linkedProfileId) || coachProfiles[0] || { displayName: activeAccount ? activeAccount.displayName : 'Coach' };
    const summary = window.VarzinPlanPdf ? window.VarzinPlanPdf.buildShareSummary(state.prefs.lang || 'FA', coach.displayName, cli, prog, diet, shareDraft.scope) : '';

    openModal(`
      <div class="row-between"><h2 class="h2">${tr4('Export PDF & Share', 'خروجی PDF و ارسال', 'تصدير PDF ومشاركة', 'PDF-Export & Teilen')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
      <label class="field-label">${tr4('Client', 'شاگرد', 'المتدرب', 'Klient')}</label>
      <select id="sh-client" data-action="share-client-change">
        <option value="">${tr4('— Select Client —', '— انتخاب شاگرد —', '— اختر متدرب —', '— Klient wählen —')}</option>
        ${clients.map((c) => `<option value="${esc(c.id)}" ${c.id === shareDraft.clientId ? 'selected' : ''}>${esc(c.fullName)}</option>`).join('')}
      </select>
      <label class="field-label">${tr4('Client Phone Number (WhatsApp / Telegram)', 'شماره تماس شاگرد (واتساپ / تلگرام)', 'رقم هاتف المتدرب', 'Telefonnummer des Klienten')}</label>
      <input id="sh-phone" class="input" dir="ltr" type="tel" placeholder="+98 912 000 0000" value="${esc(shareDraft.phone || '')}"/>
      <div class="seg-pills" style="width:100%">
        <button type="button" class="seg-pill ${shareDraft.scope === 'BOTH' ? 'active' : ''}" style="flex:1" data-action="share-scope" data-scope="BOTH">${tr4('Both', 'هر دو', 'كلاهما', 'Beide')}</button>
        <button type="button" class="seg-pill ${shareDraft.scope === 'WORKOUT' ? 'active' : ''}" style="flex:1" data-action="share-scope" data-scope="WORKOUT">${tr4('Workout', 'تمرین', 'تمرين', 'Training')}</button>
        <button type="button" class="seg-pill ${shareDraft.scope === 'DIET' ? 'active' : ''}" style="flex:1" data-action="share-scope" data-scope="DIET">${tr4('Diet', 'رژیم', 'حمية', 'Diät')}</button>
      </div>
      <div class="bento-2">
        <select id="sh-prog" data-action="share-plan-change">
          <option value="">${tr4('No workout', 'بدون تمرین', 'بدون تمرين', 'Kein Training')}</option>
          ${programs.map((p) => `<option value="${esc(p.id)}" ${p.id === shareDraft.programId ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}
        </select>
        <select id="sh-diet" data-action="share-plan-change">
          <option value="">${tr4('No diet', 'بدون رژیم', 'بدون حمية', 'Keine Diät')}</option>
          ${(state.dietPlans || []).map((d) => `<option value="${esc(d.id)}" ${d.id === shareDraft.dietId ? 'selected' : ''}>${esc(d.title)}</option>`).join('')}
        </select>
      </div>
      <button type="button" class="pill-btn peach-btn full" data-action="share-exec" data-via="pdf">${tr4('Open Printable A4 PDF', 'دریافت / چاپ فایل PDF (A4)', 'فتح PDF للطباعة', 'A4-PDF drucken / speichern')}</button>
      <div class="bento-2" style="gap:8px">
        <button type="button" class="pill-btn small full" style="background:#16a34a;color:#fff;border:none" data-action="share-exec" data-via="whatsapp">WhatsApp</button>
        <button type="button" class="pill-btn small full" style="background:#0284c7;color:#fff;border:none" data-action="share-exec" data-via="telegram">Telegram</button>
      </div>
      <div class="bento-2" style="gap:8px">
        <button type="button" class="pill-btn small full" data-action="share-exec" data-via="system">${tr4('Share Sheet', 'اشتراک‌گذاری', 'مشاركة', 'Teilen')}</button>
        <button type="button" class="pill-btn small full" data-action="share-exec" data-via="copy">${tr4('Copy Text', 'کپی متن برنامه', 'نسخ النص', 'Text kopieren')}</button>
      </div>
      <pre class="sub-box" style="font-size:11px;max-height:130px;overflow:auto;white-space:pre-wrap;font-family:inherit">${esc(summary)}</pre>
    `);
    bindModalEvents();
  }

  function syncDraftModalFields() {
    const crName = document.getElementById('cr-name'); if (crName) routineDraft.name = crName.value;
    const crDesc = document.getElementById('cr-desc'); if (crDesc) routineDraft.desc = crDesc.value;
    const prTitle = document.getElementById('pr-title'); if (prTitle) progDraft.title = prTitle.value;
    const prGoal = document.getElementById('pr-goal'); if (prGoal) progDraft.goal = prGoal.value;
    const prWeeks = document.getElementById('pr-weeks'); if (prWeeks) progDraft.weeks = Math.max(1, Number(prWeeks.value) || 4);
    const prAssignCid = document.getElementById('pr-assign-cid'); if (prAssignCid) progDraft.assignClientId = prAssignCid.value;
    const prDayTitle = document.getElementById('pr-day-title');
    if (prDayTitle && progDraft.days[progDraft.activeDayIdx]) progDraft.days[progDraft.activeDayIdx].title = prDayTitle.value;
    const dtTitle = document.getElementById('dt-title'); if (dtTitle) dietDraft.title = dtTitle.value;
    const dtCli = document.getElementById('dt-client'); if (dtCli) dietDraft.clientId = dtCli.value;
    const dtGoal = document.getElementById('dt-goal'); if (dtGoal) dietDraft.goal = dtGoal.value;
    const dtKcal = document.getElementById('dt-kcal'); if (dtKcal) dietDraft.targetCalories = Math.max(800, Number(dtKcal.value) || 2000);
    const dtP = document.getElementById('dt-p'); if (dtP) dietDraft.targetProteinG = Math.max(20, Number(dtP.value) || 120);
    const dtC = document.getElementById('dt-c'); if (dtC) dietDraft.targetCarbsG = Math.max(0, Number(dtC.value) || 200);
    const dtF = document.getElementById('dt-f'); if (dtF) dietDraft.targetFatG = Math.max(10, Number(dtF.value) || 60);
    const dtW = document.getElementById('dt-water'); if (dtW) dietDraft.waterLiters = Math.max(0.5, Number(dtW.value) || 2.5);
    const dtG = document.getElementById('dt-guidelines'); if (dtG) dietDraft.guidelines = dtG.value;
    const shPhone = document.getElementById('sh-phone'); if (shPhone) shareDraft.phone = shPhone.value;
    const shProg = document.getElementById('sh-prog'); if (shProg) shareDraft.programId = shProg.value;
    const shDiet = document.getElementById('sh-diet'); if (shDiet) shareDraft.dietId = shDiet.value;
  }

  function bindModalEvents() {
    const sheet = document.getElementById('modal-sheet');
    sheet.querySelectorAll('[data-action]').forEach((el) => {
      const act = el.getAttribute('data-action');
      const evt = (el.tagName === 'INPUT' && (el.type === 'range' || el.type === 'search' || el.type === 'file')) || el.tagName === 'SELECT'
        ? (el.type === 'search' ? 'input' : 'change')
        : 'click';
      el.addEventListener(evt, (e) => handleAction(act, el, e));
    });
    const fpG = document.getElementById('fp-grams-in');
    if (fpG) fpG.addEventListener('change', () => { foodPickerState.grams = Math.max(1, Number(fpG.value) || 100); openRichFoodPickerModal(); bindModalEvents(); });
    const fpS = document.getElementById('fp-search');
    if (fpS) fpS.addEventListener('input', () => { foodPickerState.query = fpS.value; openRichFoodPickerModal(); bindModalEvents(); const f = document.getElementById('fp-search'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } });
    const dfS = document.getElementById('diet-food-search');
    if (dfS) dfS.addEventListener('input', () => { syncDraftModalFields(); dietDraft.foodQuery = dfS.value; renderDietPlanModal(); const f = document.getElementById('diet-food-search'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } });
    const ms = document.getElementById('modal-ex-search');
    if (ms) {
      ms.addEventListener('input', () => {
        syncDraftModalFields();
        modalExQuery = ms.value;
        if (document.getElementById('pr-title')) renderCreateProgramModal();
        else if (document.getElementById('cr-name')) renderCreateRoutineModal();
        else renderSessionAddExModal();
        const el = document.getElementById('modal-ex-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }
  }

  function handleAction(act, el, e) {
    if (e && (act === 'add-water' || act === 'del-food-log' || act === 'del-supp')) e.stopPropagation();
    if (e && act === 'toggle-supp') e.preventDefault();

    switch (act) {
      case 'back': goBack(); break;
      case 'close-modal': closeModal(); break;
      case 'nav': navigateTo(el.dataset.route); break;
      case 'jump-tab': navStack = []; subRoute = null; currentTab = el.dataset.tab; render(); break;
      case 'toggle-lang': state.prefs.lang = nextLangCode(state.prefs.lang); saveState(); render(); break;
      case 'open-lang-menu': {
        const cur = state.prefs.lang || 'EN';
        const langs = [
          { code: 'EN', label: 'English', sub: 'Left-to-right' },
          { code: 'FA', label: 'فارسی', sub: 'راست‌به‌چپ' },
          { code: 'AR', label: 'العربية', sub: 'من اليمين إلى اليسار' },
          { code: 'DE', label: 'Deutsch', sub: 'Links-nach-rechts' }
        ];
        openModal(`
          <div class="row-between">
            <div class="row-gap">${A.icon('globe')}<h3 class="h3">${isFa() ? 'انتخاب زبان' : 'Select Language'}</h3></div>
            <button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="Close">✕</button>
          </div>
          <div class="col-gap" style="margin-top:8px">
            ${langs.map((l) => `
              <button type="button" class="lang-option-row ${cur === l.code ? 'active' : ''}" data-action="select-lang" data-lang="${l.code}" data-no-i18n>
                <div class="col-gap" style="gap:2px;text-align:start">
                  <strong>${esc(l.label)}</strong>
                  <span class="muted" style="font-size:11.5px">${esc(l.code)} · ${esc(l.sub)}</span>
                </div>
                ${cur === l.code ? `<span class="lang-check">${A.icon('check')}</span>` : ''}
              </button>
            `).join('')}
          </div>
        `);
        bindModalEvents();
        break;
      }
      case 'select-lang': {
        const next = el.dataset.lang;
        if (['EN', 'FA', 'AR', 'DE'].includes(next)) {
          captureAuthDraft();
          state.prefs.lang = next;
          saveState();
          closeModal();
          render();
        }
        break;
      }

      case 'open-start-sheet': openStartWorkoutModal(); bindModalEvents(); break;
      case 'modal-pick-ex': closeModal(); navigateTo('pick-workout'); break;
      case 'modal-focus-map': closeModal(); navigateTo('train'); break;
      case 'start-freestyle': closeModal(); startWorkout('Freestyle Session', []); break;
      case 'start-routine': {
        closeModal();
        const r = state.routines.find((x) => x.id === el.dataset.id);
        if (r) startWorkout(r.name, r.slugs);
        break;
      }
      case 'start-deload': {
        const r = state.routines.find((x) => x.id === el.dataset.id);
        if (r) startWorkout(r.name, r.slugs, { deload: true });
        break;
      }
      case 'del-routine': state.routines = state.routines.filter((r) => r.id !== el.dataset.id); saveState(); render(); break;
      case 'train-tab': trainTab = el.dataset.tab; render(); break;
      case 'toggle-train-deload': trainDeload = el.checked; render(); break;
      case 'toggle-focus-muscle': {
        const m = el.dataset.muscle;
        if (selectedMuscles.has(m)) selectedMuscles.delete(m); else selectedMuscles.add(m);
        render();
        break;
      }
      case 'start-focus-muscles': {
        const eqSet = activeGymEquipmentSet();
        const slugs = allExercises().filter((ex) => selectedMuscles.has(ex.primaryMuscle) && (!eqSet || eqSet.has(ex.equipment))).slice(0, 6).map((x) => x.slug);
        startWorkout([...selectedMuscles].slice(0, 2).join(' + ') || 'Focus Session', slugs, { deload: trainDeload });
        break;
      }
      case 'open-create-routine': {
        modalExQuery = '';
        routineDraft = { name: '', desc: '', slugs: [] };
        renderCreateRoutineModal();
        break;
      }
      case 'cr-toggle-slug': {
        syncDraftModalFields();
        const slug = el.dataset.slug;
        const idx = routineDraft.slugs.indexOf(slug);
        if (idx >= 0) routineDraft.slugs.splice(idx, 1); else routineDraft.slugs.push(slug);
        renderCreateRoutineModal();
        break;
      }
      case 'save-routine': {
        syncDraftModalFields();
        const name = (routineDraft.name || '').trim() || 'Custom Routine';
        const desc = (routineDraft.desc || '').trim();
        const slugs = routineDraft.slugs.length ? routineDraft.slugs.slice() : ['squat', 'barbell-bench-press'];
        state.routines.push({ id: `r_${Date.now()}`, name, desc, days: [], slugs });
        saveState(); closeModal(); render(); toast('Routine saved');
        break;
      }

      // Pick exercises
      case 'toggle-pick-ex': {
        const s = el.dataset.slug;
        if (pickSelected.has(s)) pickSelected.delete(s); else pickSelected.add(s);
        render();
        break;
      }
      case 'start-picked': if (pickSelected.size) startWorkout('Custom Session', [...pickSelected]); break;

      // Live Session
      case 'minimize-session': subRoute = null; render(); break;
      case 'discard-session': state.activeSession = null; restTimerSec = 0; saveState(); goBack(); break;
      case 'rest-adj': restTimerSec = Math.max(5, restTimerSec + Number(el.dataset.delta)); restTotalSec = Math.max(restTotalSec, restTimerSec); render(); break;
      case 'rest-pause': restPaused = !restPaused; render(); break;
      case 'rest-skip': restTimerSec = 0; restPaused = false; render(); break;
      case 'toggle-ss': {
        const ex = state.activeSession.exercises[Number(el.dataset.ei)];
        ex.supersetGroup = ex.supersetGroup ? null : 'A';
        saveState(); render(); break;
      }
      case 'cycle-ex-rest': {
        const ex = state.activeSession.exercises[Number(el.dataset.ei)];
        const opts = [60, 90, 120, 180];
        ex.restSec = opts[(opts.indexOf(ex.restSec || 90) + 1) % opts.length];
        saveState(); render(); break;
      }
      case 'show-plates': {
        const pb = S.computeBarbellPlates(Number(el.dataset.kg), 20);
        toast(pb.plates.length ? `Per side: ${pb.plates.map((p) => `${p.count}×${p.kg}kg`).join(' + ')}` : 'Empty 20 kg barbell');
        break;
      }
      case 'rm-sess-ex': state.activeSession.exercises.splice(Number(el.dataset.ei), 1); saveState(); render(); break;
      case 'add-set': {
        const ex = state.activeSession.exercises[Number(el.dataset.ei)];
        const last = ex.sets[ex.sets.length - 1] || { kg: 40, reps: 10 };
        ex.sets.push({ kg: last.kg, reps: last.reps, kind: 'NORMAL', done: false });
        saveState(); render(); break;
      }
      case 'del-set': {
        const ex = state.activeSession.exercises[Number(el.dataset.ei)];
        if (ex.sets.length > 1) ex.sets.pop();
        saveState(); render(); break;
      }
      case 'cycle-set-kind': {
        const st = state.activeSession.exercises[Number(el.dataset.ei)].sets[Number(el.dataset.si)];
        const ks = ['NORMAL', 'WARMUP', 'DROPSET', 'FAILURE', 'REST_PAUSE'];
        st.kind = ks[(ks.indexOf(st.kind || 'NORMAL') + 1) % ks.length];
        saveState(); render(); break;
      }
      case 'toggle-set-done': {
        const ei = Number(el.dataset.ei), si = Number(el.dataset.si);
        const ex = state.activeSession.exercises[ei];
        const st = ex.sets[si];
        st.done = !st.done;
        if (st.done) {
          restTotalSec = ex.restSec || state.prefs.defaultRestSec || 90;
          restTimerSec = restTotalSec;
          restPaused = false;
        }
        saveState(); render(); break;
      }
      case 'open-add-ex-sess': {
        modalExQuery = '';
        renderSessionAddExModal();
        break;
      }
      case 'sess-add-ex': {
        const ex = allExercises().find((c) => c.slug === el.dataset.slug);
        if (ex && state.activeSession) {
          state.activeSession.exercises.push({ slug: ex.slug, name: ex.name, restSec: 90, sets: [{ kg: ex.equipment === 'BODYWEIGHT' ? 0 : 30, reps: 10, kind: 'NORMAL', done: false }] });
          saveState(); closeModal(); render();
        }
        break;
      }
      case 'finish-session': {
        const sess = state.activeSession;
        if (!sess) break;
        const prs = [];
        sess.exercises.forEach((ex) => {
          const prevBest = bestHistoricalEpley(ex.slug);
          let sessBest = 0;
          ex.sets.filter((s) => s.done).forEach((s) => { sessBest = Math.max(sessBest, S.epley1Rm(s.kg, s.reps)); });
          if (sessBest > prevBest && sessBest > 0) prs.push({ name: ex.name, est1rm: sessBest.toFixed(1) });
        });
        const doneSess = {
          id: sess.id,
          title: sess.title,
          startedAt: sess.startedAt,
          finishedAt: Date.now(),
          durationSec: Math.max(60, Math.round((Date.now() - sess.startedAt) / 1000)),
          prsCount: prs.length,
          exercises: sess.exercises
        };
        state.workouts.push(doneSess);
        if (sess.scheduledId && state.scheduledSessions) {
          const sch = state.scheduledSessions.find((s) => s.id === sess.scheduledId);
          if (sch) sch.status = 'COMPLETED';
        }
        state.activeSession = null;
        restTimerSec = 0;
        saveState();
        subRoute = null;
        currentTab = (activeAccount && activeAccount.role === 'COACH') ? 'coach-clients' : 'today';
        render();
        openModal(`
          <div style="text-align:center" class="col-gap">
            <div style="font-size:44px">🏆</div>
            <h2 class="h1">Workout Complete!</h2>
            <div class="muted">${esc(doneSess.title)} · ${formatClock(doneSess.durationSec)} · ${formatVolume(workoutVolume(doneSess))}</div>
            ${prs.length ? `<div class="sub-box col-gap"><strong style="color:var(--peach)">New Personal Records (${prs.length})</strong>${prs.map((pr) => `<div>${esc(pr.name)} — ${pr.est1rm} kg Est. 1RM</div>`).join('')}</div>` : ''}
            <button type="button" class="pill-btn peach-btn full" data-action="close-modal">Done</button>
          </div>
        `);
        bindModalEvents();
        break;
      }

      // Progress & Body Metrics
      case 'prog-map-mode': progMapMode = el.dataset.mode; render(); break;
      case 'prog-tap-muscle': progSelectedMuscle = progSelectedMuscle === el.dataset.muscle ? null : el.dataset.muscle; render(); break;
      case 'del-workout': state.workouts = state.workouts.filter((w) => w.id !== el.dataset.id); saveState(); render(); break;
      case 'repeat-workout': {
        const w = state.workouts.find((x) => x.id === el.dataset.id);
        if (w) startWorkout(w.title, w.exercises.map((e) => e.slug));
        break;
      }
      case 'open-weight-modal': {
        openModal(`
          <div class="row-between"><h2 class="h2">Log Body Weight &amp; Stats</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          <label class="field-label">Weight (kg)</label>
          <input id="bm-w" class="input" type="number" step="0.1" value="${state.prefs.weightKg}"/>
          <div class="bento-2">
            <div><label class="field-label">Waist (cm)</label><input id="bm-waist" class="input" type="number" step="0.1" placeholder="Optional"/></div>
            <div><label class="field-label">Chest (cm)</label><input id="bm-chest" class="input" type="number" step="0.1" placeholder="Optional"/></div>
            <div><label class="field-label">Arm (cm)</label><input id="bm-arm" class="input" type="number" step="0.1" placeholder="Optional"/></div>
            <div><label class="field-label">Resting HR (bpm)</label><input id="bm-rhr" class="input" type="number" placeholder="Optional"/></div>
          </div>
          <button type="button" class="pill-btn peach-btn full" data-action="save-bm">Save Measurement</button>
        `);
        bindModalEvents();
        break;
      }
      case 'save-bm': {
        const wKg = Number(document.getElementById('bm-w').value);
        const waist = document.getElementById('bm-waist').value;
        const chest = document.getElementById('bm-chest')?.value;
        const arm = document.getElementById('bm-arm')?.value;
        const rhr = document.getElementById('bm-rhr').value;
        if (wKg >= 30) {
          state.prefs.weightKg = wKg;
          state.bodyMetrics.push({
            id: `bm_${Date.now()}`,
            date: todayStr(),
            timestampMs: Date.now(),
            weightKg: wKg,
            waistCm: waist ? Number(waist) : null,
            chestCm: chest ? Number(chest) : null,
            armCm: arm ? Number(arm) : null,
            restingHr: rhr ? Number(rhr) : null
          });
          saveState(); closeModal(); render(); toast('Measurement saved');
        }
        break;
      }
      case 'share-progress': {
        const txt = `Varzin Progress: ${state.workouts.length} workouts · ${S.computeStreak(state.workouts, state.prefs.restDays)}-day streak`;
        if (navigator.share) navigator.share({ title: 'Varzin Progress', text: txt }).catch(() => {});
        else if (navigator.clipboard) { navigator.clipboard.writeText(txt); toast('Copied summary'); }
        break;
      }

      // Library & Exercise Detail
      case 'lib-muscle': libMuscle = el.dataset.m; render(); break;
      case 'lib-eq': libEq = el.dataset.eq; render(); break;
      case 'toggle-lib-fav': libFavOnly = !libFavOnly; render(); break;
      case 'open-ex': navigateTo(`exercise:${el.dataset.slug}`); break;
      case 'toggle-ex-anim': A.togglePauseArt(el.dataset.slug); render(); break;
      case 'toggle-ex-fav': {
        const s = el.dataset.slug;
        const i = state.favourites.indexOf(s);
        if (i >= 0) state.favourites.splice(i, 1); else state.favourites.push(s);
        saveState(); render(); break;
      }
      case 'start-single-ex': {
        const ex = allExercises().find((c) => c.slug === el.dataset.slug);
        startWorkout(ex ? ex.name : 'Workout', [el.dataset.slug]);
        break;
      }
      case 'ex-rest-slider': {
        const s = el.dataset.slug;
        state.exerciseMeta[s] = Object.assign({ restSec: 90, logBy: 'REPS', note: '' }, state.exerciseMeta[s], { restSec: Number(el.value) });
        saveState(); render(); break;
      }
      case 'ex-logby': {
        const s = el.dataset.slug;
        state.exerciseMeta[s] = Object.assign({ restSec: 90, logBy: 'REPS', note: '' }, state.exerciseMeta[s], { logBy: el.dataset.val });
        saveState(); render(); break;
      }
      case 'ex-note': {
        const s = el.dataset.slug;
        state.exerciseMeta[s] = Object.assign({ restSec: 90, logBy: 'REPS', note: '' }, state.exerciseMeta[s], { note: el.value });
        saveState(); break;
      }
      case 'ex-sw-toggle': {
        if (exStopwatch.running) { clearInterval(exStopwatch.interval); exStopwatch.running = false; }
        else {
          const start = Date.now() - exStopwatch.ms;
          exStopwatch.running = true;
          exStopwatch.interval = setInterval(() => {
            exStopwatch.ms = Date.now() - start;
            const c = document.getElementById('ex-sw-clock');
            if (c) c.textContent = formatClock(Math.floor(exStopwatch.ms / 1000));
          }, 250);
        }
        render(); break;
      }
      case 'ex-sw-reset': clearInterval(exStopwatch.interval); exStopwatch.running = false; exStopwatch.ms = 0; render(); break;
      case 'open-create-ex': {
        openModal(`
          <div class="row-between"><h2 class="h2">Create Custom Exercise</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          <input id="ce-name" class="input" placeholder="Exercise name"/>
          <select id="ce-m">${['CHEST','BACK','SHOULDERS','BICEPS','TRICEPS','QUADS','HAMSTRINGS','GLUTES','CORE','CALVES'].map((m) => `<option value="${m}">${m === 'BACK' ? 'Back / Lats' : m}</option>`).join('')}</select>
          <select id="ce-eq">${['DUMBBELL','BARBELL','CABLE','MACHINE','BODYWEIGHT','BAND','KETTLEBELL'].map((q) => `<option value="${q}">${q}</option>`).join('')}</select>
          <button type="button" class="pill-btn peach-btn full" data-action="save-custom-ex">Add to Library</button>
        `);
        bindModalEvents();
        break;
      }
      case 'save-custom-ex': {
        const nm = (document.getElementById('ce-name').value || '').trim();
        if (nm) {
          state.customExercises.push({ slug: `custom-${Date.now()}`, name: nm, primaryMuscle: document.getElementById('ce-m').value, secondaryMuscles: [], equipment: document.getElementById('ce-eq').value, difficulty: 'INTERMEDIATE' });
          saveState(); closeModal(); render(); toast('Exercise created');
        }
        break;
      }
      case 'open-add-to-routine': {
        const slug = el.dataset.slug;
        openModal(`
          <div class="row-between"><h2 class="h2">Add to Routine</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          ${state.routines.map((r) => `<div class="sub-box card-interactive row-between" data-action="commit-add-to-routine" data-rid="${r.id}" data-slug="${slug}"><strong>${esc(r.name)}</strong><span class="muted">${r.slugs.length} ex</span></div>`).join('')}
        `);
        bindModalEvents();
        break;
      }
      case 'commit-add-to-routine': {
        const r = state.routines.find((x) => x.id === el.dataset.rid);
        if (r && !r.slugs.includes(el.dataset.slug)) { r.slugs.push(el.dataset.slug); saveState(); }
        closeModal(); toast('Added to routine');
        break;
      }
      case 'share-ex': {
        const ex = allExercises().find((c) => c.slug === el.dataset.slug);
        if (ex && navigator.share) navigator.share({ title: ex.name, text: `${ex.name} (${ex.primaryMuscle} · ${ex.equipment}) on Varzin` }).catch(() => {});
        else toast('Exercise info ready');
        break;
      }

      // Tools (all 12)
      case 'open-tool': toolId = el.dataset.id; render(); break;
      case 'close-tool': toolId = null; render(); break;
      case 'tool-step': {
        const f = el.dataset.field, step = Number(el.dataset.step) || 0;
        const mins = { weightKg: 5, reps: 1, pct: 40, bodyWeightKg: 35, heightCm: 120, age: 14, waistCm: 50, neckCm: 25, bodyFatPct: 4, rpe: 5, runKm: 1, runMinutes: 5 };
        const maxs = { weightKg: 400, reps: 30, pct: 100, bodyWeightKg: 200, heightCm: 225, age: 90, waistCm: 160, neckCm: 60, bodyFatPct: 50, rpe: 10, runKm: 50, runMinutes: 240 };
        toolVars[f] = Math.max(mins[f] || 1, Math.min(maxs[f] || 500, Number((toolVars[f] + step).toFixed(2))));
        render(); break;
      }
      case 'tool-goal': toolVars.goalIdx = Number(el.dataset.idx); render(); break;

      // Nutrition
      case 'nutr-day': nutrState.dayOffset = Number(el.dataset.idx); render(); break;
      case 'nutr-slot': nutrState.activeSlot = el.dataset.slot; render(); break;
      case 'micro-slot': nutrState.microSlot = el.dataset.slot === 'ALL' ? null : el.dataset.slot; render(); break;
      case 'micro-cat': nutrState.microCat = el.dataset.cat; render(); break;
      case 'add-water': {
        const d = el.dataset.day || todayStr();
        state.waterLogs[d] = (state.waterLogs[d] || 0) + Number(el.dataset.ml || 250);
        saveState(); render(); toast(`+${el.dataset.ml || 250} ml water`); break;
      }
      case 'quick-whey': {
        const d = el.dataset.day || todayStr();
        if (!state.foodLogs[d]) state.foodLogs[d] = [];
        state.foodLogs[d].push({ id: `fl_${Date.now()}`, name: 'Whey Isolate Scoop (30g)', kcal: 120, p: 25, c: 2, f: 1, fiber: 0, mealType: nutrState.activeSlot, grams: 30, nutrients: { calories: 120, proteinG: 25, carbsG: 2, totalFatG: 1, calciumMg: 120 } });
        saveState(); render(); toast('+25g Protein logged'); break;
      }
      case 'open-food-picker': foodPickerState.filterBySlot = true; openRichFoodPickerModal(); bindModalEvents(); break;
      case 'fp-slot':
        if (el.dataset.slot === 'ALL') {
          foodPickerState.filterBySlot = false;
        } else {
          foodPickerState.filterBySlot = true;
          nutrState.activeSlot = el.dataset.slot;
          foodPickerState.selectedId = null;
          foodPickerState.subsFor = null;
        }
        openRichFoodPickerModal(); bindModalEvents(); break;
      case 'fp-cuisine': foodPickerState.cuisine = el.dataset.c; foodPickerState.selectedId = null; openRichFoodPickerModal(); bindModalEvents(); break;
      case 'fp-select': {
        foodPickerState.selectedId = el.dataset.id;
        foodPickerState.subsFor = null;
        const picked = foodsCatalog.find((x) => x.id === el.dataset.id);
        if (picked && picked.servings && picked.servings[0]) {
          foodPickerState.grams = picked.servings[0].grams;
          foodPickerState.stateMode = picked.defaultState || 'COOKED';
        }
        openRichFoodPickerModal(); bindModalEvents(); break;
      }
      case 'fp-state': foodPickerState.stateMode = el.dataset.s; openRichFoodPickerModal(); bindModalEvents(); break;
      case 'fp-grams': foodPickerState.grams = Number(el.dataset.g); openRichFoodPickerModal(); bindModalEvents(); break;
      case 'fp-toggle-subs': foodPickerState.subsFor = foodPickerState.subsFor === el.dataset.id ? null : el.dataset.id; openRichFoodPickerModal(); bindModalEvents(); break;
      case 'fp-apply-sub': foodPickerState.selectedId = el.dataset.id; foodPickerState.grams = Number(el.dataset.g); foodPickerState.subsFor = null; openRichFoodPickerModal(); bindModalEvents(); break;
      case 'fp-log-commit': {
        const f = foodsCatalog.find((x) => x.id === foodPickerState.selectedId);
        if (f) {
          const calc = S.nutrientsForFood(f, foodPickerState.grams, foodPickerState.stateMode);
          const d = new Date(); d.setDate(d.getDate() + nutrState.dayOffset);
          const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          if (!state.foodLogs[stamp]) state.foodLogs[stamp] = [];
          state.foodLogs[stamp].push({
            id: `fl_${Date.now()}`,
            name: `${isFa() ? f.nameFa : f.nameEn} (${foodPickerState.grams}g)`,
            kcal: Math.round(calc.calories),
            p: Number(calc.proteinG.toFixed(1)),
            c: Number(calc.carbsG.toFixed(1)),
            f: Number(calc.totalFatG.toFixed(1)),
            fiber: Number(calc.fiberG.toFixed(1)),
            mealType: nutrState.activeSlot,
            grams: foodPickerState.grams,
            nutrients: calc
          });
          saveState(); closeModal(); render(); toast('Food logged');
        }
        break;
      }
      case 'del-food-log': {
        const d = el.dataset.day;
        state.foodLogs[d] = (state.foodLogs[d] || []).filter((x) => x.id !== el.dataset.id);
        saveState(); render(); break;
      }
      case 'inspect-food': {
        const item = (state.foodLogs[el.dataset.day] || []).find((x) => x.id === el.dataset.id);
        if (item) {
          const np = item.nutrients || {};
          const keys = Object.keys(np).filter((k) => np[k] > 0);
          openModal(`
            <div class="row-between"><h2 class="h2">${esc(item.name)}</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
            <div class="muted">${item.kcal} kcal · P ${item.p}g · C ${item.c}g · F ${item.f}g · ${esc(item.mealType)}</div>
            <div class="col-gap" style="gap:6px">${keys.map((k) => `<div class="row-between"><span>${esc(k)}</span><strong class="mono">${np[k]}</strong></div>`).join('')}</div>
          `);
          bindModalEvents();
        }
        break;
      }
      case 'open-recipe-lab': openRecipeLabModal(); bindModalEvents(); break;
      case 'rl-add': {
        recipeBuilder.name = document.getElementById('rl-name').value;
        recipeBuilder.servings = Number(document.getElementById('rl-serv').value) || 1;
        const f = foodsCatalog.find((x) => x.id === document.getElementById('rl-food').value);
        if (f) recipeBuilder.items.push({ food: f, grams: Number(document.getElementById('rl-grams').value) || 100, state: f.defaultState });
        openRecipeLabModal(); bindModalEvents(); break;
      }
      case 'rl-rm': recipeBuilder.items.splice(Number(el.dataset.i), 1); openRecipeLabModal(); bindModalEvents(); break;
      case 'rl-save': {
        recipeBuilder.name = (document.getElementById('rl-name').value || '').trim() || 'Custom Recipe';
        recipeBuilder.servings = Math.max(1, Number(document.getElementById('rl-serv').value) || 1);
        const calc = S.calculateRecipeNutrition(recipeBuilder.items, recipeBuilder.servings);
        state.recipes.push({
          id: `rcp_${Date.now()}`,
          name: recipeBuilder.name,
          servings: recipeBuilder.servings,
          perServing: calc.perServingNutrients,
          summary: recipeBuilder.items.map((i) => `${i.food.nameEn} ${i.grams}g`).join(', ')
        });
        recipeBuilder = { name: '', servings: 2, items: [] };
        saveState(); closeModal(); render(); toast('Recipe saved'); break;
      }
      case 'log-saved-recipe': {
        const r = state.recipes.find((x) => x.id === el.dataset.id);
        if (r) {
          const d = new Date(); d.setDate(d.getDate() + nutrState.dayOffset);
          const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          if (!state.foodLogs[stamp]) state.foodLogs[stamp] = [];
          const ps = r.perServing || {};
          state.foodLogs[stamp].push({ id: `fl_${Date.now()}`, name: `${r.name} (1 srv)`, kcal: Math.round(ps.calories || 0), p: Math.round(ps.proteinG || 0), c: Math.round(ps.carbsG || 0), f: Math.round(ps.totalFatG || 0), fiber: Math.round(ps.fiberG || 0), mealType: nutrState.activeSlot, nutrients: ps });
          saveState(); render(); toast('Recipe serving logged');
        }
        break;
      }
      case 'del-saved-recipe': state.recipes = state.recipes.filter((r) => r.id !== el.dataset.id); saveState(); render(); break;
      case 'open-nutr-targets': {
        const snap = computeCoachSnapshot();
        openModal(`
          <div class="row-between"><h2 class="h2">Custom Macro Targets</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          <label class="field-label">Daily Calories (kcal)</label><input id="nt-cal" class="input" type="number" value="${state.prefs.calorieGoal || snap.energy.targetDailyKcal}"/>
          <label class="field-label">Protein (g)</label><input id="nt-prot" class="input" type="number" value="${state.prefs.proteinGoalG || snap.macros.proteinG}"/>
          <label class="field-label">Water (ml)</label><input id="nt-wat" class="input" type="number" value="${state.prefs.waterGoalMl || snap.macros.waterMl}"/>
          <button type="button" class="pill-btn peach-btn full" data-action="save-nutr-targets">Save Overrides</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-nutr-targets': {
        state.prefs.calorieGoal = Number(document.getElementById('nt-cal').value) || null;
        state.prefs.proteinGoalG = Number(document.getElementById('nt-prot').value) || null;
        state.prefs.waterGoalMl = Number(document.getElementById('nt-wat').value) || null;
        saveState(); closeModal(); render(); toast('Targets saved'); break;
      }
      case 'quick-supp': state.supplements.push({ id: `sup_${Date.now()}`, name: el.dataset.name, dose: '1 serving', stock: 30, lastTakenDay: null }); saveState(); render(); toast(`Added ${el.dataset.name}`); break;
      case 'open-add-supp': {
        openModal(`
          <div class="row-between"><h2 class="h2">New Supplement</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          <input id="sp-n" class="input" placeholder="Supplement name"/>
          <input id="sp-d" class="input" placeholder="Dose (e.g. 5g daily)"/>
          <button type="button" class="pill-btn peach-btn full" data-action="save-supp">Save</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-supp': {
        const nm = (document.getElementById('sp-n').value || '').trim();
        if (nm) { state.supplements.push({ id: `sup_${Date.now()}`, name: nm, dose: document.getElementById('sp-d').value || '1 srv', stock: 30, lastTakenDay: null }); saveState(); closeModal(); render(); }
        break;
      }
      case 'toggle-supp': {
        const s = state.supplements.find((x) => x.id === el.dataset.id);
        if (s) {
          const day = el.dataset.day;
          if (s.lastTakenDay === day) { s.lastTakenDay = null; s.stock++; }
          else { s.lastTakenDay = day; s.stock = Math.max(0, (s.stock || 1) - 1); }
          saveState(); render();
        }
        break;
      }
      case 'del-supp': state.supplements = state.supplements.filter((s) => s.id !== el.dataset.id); saveState(); render(); break;

      // Smart Coach
      case 'coach-tab': coachTab = el.dataset.tab; render(); break;
      case 'apply-coach-targets': {
        const snap = computeCoachSnapshot();
        state.prefs.calorieGoal = snap.energy.targetDailyKcal;
        state.prefs.proteinGoalG = snap.macros.proteinG;
        state.prefs.waterGoalMl = snap.macros.waterMl;
        saveState(); render(); toast('Science targets applied to Nutrition'); break;
      }
      case 'start-coach-day': {
        const snap = computeCoachSnapshot();
        const day = snap.plan.schedule[Number(el.dataset.dayidx)];
        if (day) startWorkout(isFa() ? day.focusFa : day.focusEn, day.slugs);
        break;
      }
      case 'assess-cat': assessState.cat = el.dataset.cat; render(); break;
      case 'assess-select': assessState.testType = el.value; render(); break;
      case 'save-assessment': {
        const val = Number(document.getElementById('assess-primary-input').value);
        const secEl = document.getElementById('assess-secondary-input');
        const sec = secEl ? Number(secEl.value) : null;
        if (!val && val !== 0) { toast('Enter measured value'); break; }
        state.assessments.push({ id: `as_${Date.now()}`, type: assessState.testType, primaryVal: val, secondaryVal: sec, ts: Date.now() });
        saveState(); render(); toast('Assessment saved & training plan updated'); break;
      }
      case 'del-assessment': state.assessments = state.assessments.filter((a) => a.id !== el.dataset.id); saveState(); render(); break;
      case 'select-protocol': state.prefs.protocolId = el.dataset.id; saveState(); render(); toast('Protocol updated'); break;
      case 'cp-change': syncCoachProfileInputs(); break;
      case 'cp-rate': state.prefs.targetWeeklyChangePct = Number(el.value); saveState(); render(); break;
      case 'cp-rate-auto': state.prefs.targetWeeklyChangePct = null; saveState(); render(); break;
      case 'toggle-med-flag': {
        const fl = el.dataset.flag;
        const arr = state.prefs.medicalFlags || [];
        if (el.checked && !arr.includes(fl)) arr.push(fl);
        else if (!el.checked) state.prefs.medicalFlags = arr.filter((x) => x !== fl);
        saveState(); render(); break;
      }

      // Recovery & Routes & Journal
      case 'open-rec-sheet': {
        const k = el.dataset.kind;
        if (k === 'BREATHING') openBreathingModal();
        else openThermalModal(k);
        bindModalEvents(); break;
      }
      case 'open-stretches': libMuscle = 'ALL'; libQuery = 'stretch'; navigateTo(null, 'library'); break;
      case 'del-recovery': state.recovery = state.recovery.filter((r) => r.id !== el.dataset.id); saveState(); render(); break;
      case 'rec-dur-slider': {
        recoveryModalTimer.totalSec = Number(el.value) * 60;
        if (!recoveryModalTimer.running) recoveryModalTimer.leftSec = recoveryModalTimer.totalSec;
        openThermalModal(el.dataset.kind); bindModalEvents(); break;
      }
      case 'rec-temp-slider': recoveryModalTimer.tempC = Number(el.value); openThermalModal(el.dataset.kind); bindModalEvents(); break;
      case 'rec-timer-toggle': {
        if (recoveryModalTimer.running) { clearInterval(recoveryModalTimer.interval); recoveryModalTimer.running = false; }
        else {
          recoveryModalTimer.running = true;
          recoveryModalTimer.interval = setInterval(() => {
            if (recoveryModalTimer.leftSec > 0) recoveryModalTimer.leftSec--;
            const c = document.getElementById('rec-timer-clock');
            if (c) c.textContent = formatClock(recoveryModalTimer.leftSec);
            if (recoveryModalTimer.leftSec === 0) { clearInterval(recoveryModalTimer.interval); recoveryModalTimer.running = false; playRestOverAlert(); }
          }, 1000);
        }
        openThermalModal(el.dataset.kind); bindModalEvents(); break;
      }
      case 'rec-timer-reset': clearInterval(recoveryModalTimer.interval); recoveryModalTimer.running = false; recoveryModalTimer.leftSec = recoveryModalTimer.totalSec; openThermalModal(el.dataset.kind); bindModalEvents(); break;
      case 'rec-save-thermal': {
        state.recovery.push({ id: `rec_${Date.now()}`, kind: el.dataset.kind, durSec: recoveryModalTimer.totalSec, tempC: recoveryModalTimer.tempC, rounds: 1, ts: Date.now() });
        saveState(); closeModal(); render(); toast('Recovery logged'); break;
      }
      case 'breath-pat': breathState.pattern = el.dataset.pat; breathState.elapsedSec = 0; openBreathingModal(); bindModalEvents(); break;
      case 'breath-toggle': {
        if (breathState.running) { clearInterval(breathState.interval); breathState.running = false; }
        else {
          breathState.running = true;
          breathState.interval = setInterval(() => {
            breathState.elapsedSec++;
            openBreathingModal(); bindModalEvents();
          }, 1000);
        }
        openBreathingModal(); bindModalEvents(); break;
      }
      case 'breath-save': {
        state.recovery.push({ id: `rec_${Date.now()}`, kind: 'BREATHING', durSec: Math.max(60, breathState.elapsedSec), rounds: 1, note: breathState.pattern, ts: Date.now() });
        saveState(); closeModal(); render(); toast('Breathing session logged'); break;
      }
      case 'import-gpx': {
        const file = el.files && el.files[0];
        if (!file) break;
        const reader = new FileReader();
        reader.onload = () => {
          const parsed = X.parseGpxXml(String(reader.result || ''), file.name);
          state.routes.push(Object.assign({ id: `rt_${Date.now()}`, ts: Date.now() }, parsed));
          saveState(); render(); toast(`Imported ${parsed.distKm} km route`);
        };
        reader.readAsText(file); break;
      }
      case 'del-route': state.routes = state.routes.filter((r) => r.id !== el.dataset.id); saveState(); render(); break;
      case 'pick-mood': {
        document.querySelectorAll('#j-mood-row .chip').forEach((c) => c.classList.remove('active'));
        el.classList.add('active'); break;
      }
      case 'save-journal': {
        const title = (document.getElementById('j-title').value || '').trim() || 'Training Note';
        const body = (document.getElementById('j-body').value || '').trim();
        const activeM = document.querySelector('#j-mood-row .chip.active');
        state.journal.push({ id: `jn_${Date.now()}`, ts: Date.now(), date: todayStr(), title, mood: activeM ? activeM.dataset.mood : 'Strong', body });
        saveState(); render(); toast('Journal entry saved'); break;
      }
      case 'del-journal': state.journal = state.journal.filter((j) => j.id !== el.dataset.id); saveState(); render(); break;

      // Profile & Badges & Photos & Gym Pass
      case 'open-edit-profile': {
        openModal(`
          <div class="row-between"><h2 class="h2">Edit Profile</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          <label class="field-label">Display Name</label><input id="ep-name" class="input" value="${esc(state.prefs.displayName)}"/>
          <label class="field-label">Username</label><input id="ep-user" class="input" value="${esc(state.prefs.username)}"/>
          <button type="button" class="pill-btn peach-btn full" data-action="save-edit-profile">Save Profile</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-edit-profile': {
        state.prefs.displayName = document.getElementById('ep-name').value || 'Athlete';
        state.prefs.username = (document.getElementById('ep-user').value || 'varzin').replace(/^@/, '');
        saveState(); closeModal(); render(); break;
      }
      case 'inspect-badge': case 'open-all-badges': {
        const foodC = Object.values(state.foodLogs).reduce((s, a) => s + (a ? a.length : 0), 0);
        const watD = Object.values(state.waterLogs).filter((v) => v > 0).length;
        const badges = S.evaluateBadges(state.workouts, state.routines.length, foodC, watD, state.prefs.restDays);
        if (act === 'inspect-badge') {
          const b = badges.find((x) => x.id === el.dataset.id);
          if (b) openModal(`<div style="text-align:center" class="col-gap"><div class="row-between"><span></span><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div><div>${A.badgeImgHtml(b.key, b.unlocked)}</div><h2 class="h2">${esc(b.title)}</h2><div class="muted">${esc(b.desc)}</div><span class="badge-pill ${b.unlocked ? 'good' : ''}">${esc(b.prog)}</span></div>`);
        } else {
          openModal(`<div class="row-between"><h2 class="h2">All Medals (${badges.filter((x) => x.unlocked).length}/21)</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div><div class="bento-2">${badges.map((b) => `<div class="sub-box col-gap" style="align-items:center;text-align:center">${A.badgeImgHtml(b.key, b.unlocked)}<strong>${esc(b.title)}</strong><span class="muted" style="font-size:11px">${esc(b.desc)} · ${esc(b.prog)}</span></div>`).join('')}</div>`);
        }
        bindModalEvents(); break;
      }
      case 'upload-photo': case 'upload-client-photo': {
        const f = el.files && el.files[0];
        if (!f) break;
        const cid = act === 'upload-client-photo' ? el.dataset.cid : null;
        const photoId = Repo.makeId('ph');
        Repo.saveMediaBlob('progress', photoId, f).then((saved) => {
          state.photos.unshift({ id: photoId, ts: Date.now(), mediaId: saved.mediaId, clientId: cid || null });
          saveState(); render(); toast('Photo saved to IndexedDB');
        }).catch((err) => toast(err.message));
        break;
      }
      case 'inspect-photo-id': {
        const ph = state.photos.find((p) => p.id === el.dataset.id);
        if (ph) {
          const url = Repo.getMediaUrl(ph.mediaId) || ph.dataUrl || '';
          openModal(`
            <div class="row-between"><h2 class="h2">Progress Photo</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
            ${url ? `<img src="${url}" style="width:100%;border-radius:16px"/>` : ''}
            <div class="bento-2">
              <label class="pill-btn" style="cursor:pointer">Replace<input type="file" accept="image/*" style="display:none" data-action="replace-photo-file" data-id="${esc(ph.id)}"/></label>
              <button type="button" class="pill-btn danger-btn" data-action="del-photo" data-id="${esc(ph.id)}">Delete Photo</button>
            </div>
          `);
          bindModalEvents();
        }
        break;
      }
      case 'replace-photo-file': {
        const f = el.files && el.files[0];
        const ph = state.photos.find((p) => p.id === el.dataset.id);
        if (!f || !ph) break;
        Repo.saveMediaBlob('progress', ph.mediaId || ph.id, f).then((saved) => {
          ph.mediaId = saved.mediaId;
          ph.ts = Date.now();
          delete ph.dataUrl;
          saveState(); closeModal(); render(); toast('Photo replaced');
        }).catch((err) => toast(err.message));
        break;
      }
      case 'del-photo': {
        const ph = state.photos.find((p) => p.id === el.dataset.id);
        state.photos = state.photos.filter((p) => p.id !== el.dataset.id);
        saveState();
        if (ph && ph.mediaId) Repo.deleteMedia(ph.mediaId).catch(() => {});
        closeModal(); render(); break;
      }
      case 'upload-ex-media': {
        const f = el.files && el.files[0];
        const slug = el.dataset.slug;
        if (!f || !slug) break;
        Repo.saveMediaBlob('exercises', slug, f).then((saved) => {
          state.exerciseMeta[slug] = Object.assign({ restSec: 90, logBy: 'REPS', note: '' }, state.exerciseMeta[slug], { mediaId: saved.mediaId });
          exShowCustomPhoto[slug] = true;
          saveState(); render(); toast('Exercise media saved');
        }).catch((err) => toast(err.message));
        break;
      }
      case 'toggle-ex-photo': {
        const slug = el.dataset.slug;
        exShowCustomPhoto[slug] = !(exShowCustomPhoto[slug] !== false);
        render(); break;
      }
      case 'del-ex-media': {
        const slug = el.dataset.slug;
        const m = state.exerciseMeta[slug];
        if (m && m.mediaId) Repo.deleteMedia(m.mediaId).catch(() => {});
        if (m) delete m.mediaId;
        exShowCustomPhoto[slug] = false;
        saveState(); render(); toast('Exercise media removed'); break;
      }
      case 'open-gym-pass': {
        const gp = state.gymPasses[0];
        openModal(`
          <div class="row-between"><h2 class="h2">Gym Pass</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          ${gp ? `<div class="sub-box col-gap" style="text-align:center"><strong>${esc(gp.gym)}</strong><div class="h2 mono" style="letter-spacing:0.14em">${esc(gp.code)}</div><button type="button" class="pill-btn small danger-btn" data-action="del-gym-pass">Remove Pass</button></div>` : ''}
          <input id="gp-gym" class="input" placeholder="Gym Name" value="${gp ? esc(gp.gym) : ''}"/>
          <input id="gp-code" class="input" placeholder="Member Barcode / ID Number" value="${gp ? esc(gp.code) : ''}"/>
          <button type="button" class="pill-btn peach-btn full" data-action="save-gym-pass">Save Gym Pass</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-gym-pass': {
        const gym = (document.getElementById('gp-gym').value || '').trim() || 'My Gym';
        const code = (document.getElementById('gp-code').value || '').trim();
        if (code) { state.gymPasses = [{ gym, code }]; saveState(); closeModal(); render(); toast('Gym pass saved'); }
        break;
      }
      case 'del-gym-pass': state.gymPasses = []; saveState(); closeModal(); render(); break;

      // Auth & Local Roles
      case 'auth-toggle-lang': captureAuthDraft(); state.prefs.lang = nextLangCode(state.prefs.lang); saveState(); render(); break;
      case 'auth-toggle-theme': captureAuthDraft(); state.prefs.theme = effectiveIsDark() ? 'light' : 'dark'; saveState(); render(); break;
      case 'force-refresh-app': {
        toast(isFa() ? 'در حال دریافت آخرین نسخه...' : 'Refreshing app cache...');
        Promise.resolve()
          .then(() => ('caches' in window ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))) : null))
          .then(() => ('serviceWorker' in navigator ? navigator.serviceWorker.getRegistrations().then((regs) => Promise.all(regs.map((r) => r.update().catch(() => {})))) : null))
          .finally(() => {
            const nextUrl = new URL(window.location.href);
            nextUrl.searchParams.set('r', String(Date.now()));
            window.location.replace(nextUrl.toString());
          });
        break;
      }
      case 'auth-mode': captureAuthDraft(); authMode = el.dataset.mode; authError = ''; render(); break;
      case 'auth-submit-register': {
        captureAuthDraft();
        const displayName = authDraft.name || '';
        const username = authDraft.username || '';
        const password = authDraft.password || '';
        const lang = state.prefs.lang || 'EN';
        const extra = authDraft.extra || '';
        Repo.registerAccount({ displayName, username, password, role: 'COACH', specialtyOrGoal: extra })
          .then(() => Repo.init())
          .then((snap) => {
            authError = '';
            authDraft = { name: '', username: '', password: '', extra: '', loginUser: '', loginPass: '' };
            applyRepoSnap(snap);
            state.prefs.displayName = activeAccount.displayName;
            state.prefs.username = activeAccount.username;
            saveState();
            navStack = []; subRoute = null;
            refreshStorageInfo();
            render();
            const wMsg = lang === 'FA'
              ? `خوش آمدید، ${activeAccount.displayName}!`
              : lang === 'AR'
                ? `مرحبًا بك، ${activeAccount.displayName}!`
                : lang === 'DE'
                  ? `Willkommen, ${activeAccount.displayName}!`
                  : `Welcome, ${activeAccount.displayName}!`;
            toast(wMsg);
          }).catch((err) => { authError = err.message || 'Registration failed'; render(); });
        break;
      }
      case 'auth-submit-login': {
        const username = document.getElementById('auth-login-user')?.value || '';
        const password = document.getElementById('auth-login-pass')?.value || '';
        Repo.loginAccount(username, password)
          .then(() => Repo.init())
          .then((snap) => {
            authError = '';
            applyRepoSnap(snap);
            navStack = []; subRoute = null;
            refreshStorageInfo();
            render();
          }).catch((err) => { authError = err.message || 'Invalid credentials'; render(); });
        break;
      }
      case 'auth-quick-login': {
        Repo.quickLogin(el.dataset.id)
          .then(() => Repo.init())
          .then((snap) => {
            authError = '';
            applyRepoSnap(snap);
            navStack = []; subRoute = null;
            refreshStorageInfo();
            render();
          }).catch((err) => toast(err.message));
        break;
      }
      case 'auth-logout': {
        Repo.logout().then(() => {
          activeAccount = null;
          navStack = [];
          subRoute = null;
          render();
        });
        break;
      }

      // Coach Workspace Actions
      case 'open-edit-coach-profile': {
        const cp = coachProfiles.find((c) => c.id === activeAccount?.linkedProfileId) || coachProfiles[0] || { id: Repo.makeId('coach'), displayName: activeAccount?.displayName || 'Coach', specialty: '', bio: '', certifications: '' };
        openModal(`
          <div class="row-between"><h2 class="h2">Edit Coach Profile</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          <label class="field-label">Display Name</label><input id="ecp-name" class="input" value="${esc(cp.displayName)}"/>
          <label class="field-label">Specialty</label><input id="ecp-spec" class="input" value="${esc(cp.specialty || '')}"/>
          <label class="field-label">Certifications</label><input id="ecp-cert" class="input" value="${esc(cp.certifications || '')}"/>
          <label class="field-label">Bio</label><textarea id="ecp-bio" rows="2">${esc(cp.bio || '')}</textarea>
          <button type="button" class="pill-btn peach-btn full" data-action="save-coach-profile" data-id="${esc(cp.id)}">Save Coach Profile</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-coach-profile': {
        const existing = coachProfiles.find((c) => c.id === el.dataset.id) || { id: el.dataset.id, avatarMediaId: null };
        const updated = Object.assign({}, existing, {
          displayName: (document.getElementById('ecp-name').value || '').trim() || 'Coach',
          specialty: (document.getElementById('ecp-spec').value || '').trim(),
          certifications: (document.getElementById('ecp-cert').value || '').trim(),
          bio: (document.getElementById('ecp-bio').value || '').trim()
        });
        Repo.saveEntity(Repo.STORES.COACHES, updated).then((saved) => {
          coachProfiles = coachProfiles.filter((c) => c.id !== saved.id).concat([saved]);
          if (activeAccount && activeAccount.role === 'COACH') {
            activeAccount.displayName = saved.displayName;
            Repo.saveEntity(Repo.STORES.ACCOUNTS, activeAccount).catch(() => {});
          }
          closeModal(); render(); toast(tr4('Coach profile updated', 'پروفایل مربی به‌روزرسانی شد', 'تم تحديث ملف المدرب', 'Trainerprofil aktualisiert'));
        });
        break;
      }
      case 'open-client-modal': case 'open-edit-client': {
        e && e.stopPropagation();
        const cl = act === 'open-edit-client' ? clients.find((c) => c.id === el.dataset.id) : null;
        openModal(`
          <div class="row-between"><h2 class="h2">${cl ? tr4('Edit Client', 'ویرایش شاگرد', 'تعديل المتدرب', 'Klient bearbeiten') : tr4('New Client', 'شاگرد جدید', 'متدرب جديد', 'Neuer Klient')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <label class="field-label">${tr4('Full Name', 'نام و نام خانوادگی', 'الاسم الكامل', 'Vollständiger Name')}</label><input id="cl-name" class="input" value="${cl ? esc(cl.fullName) : ''}"/>
          <label class="field-label">${tr4('Phone Number (WhatsApp / Telegram)', 'شماره تماس شاگرد (واتساپ / تلگرام)', 'رقم هاتف المتدرب', 'Telefonnummer')}</label><input id="cl-phone" class="input" dir="ltr" type="tel" value="${cl ? esc(cl.phone || '') : ''}" placeholder="+98 912 000 0000"/>
          <label class="field-label">${tr4('Goal', 'هدف', 'الهدف', 'Ziel')}</label><input id="cl-goal" class="input" value="${cl ? esc(cl.goal) : ''}" placeholder="${tr4('Strength & Recomp', 'قدرتی و فرم‌دهی', 'القوة وإعادة التشكيل', 'Kraft & Rekomposition')}"/>
          <div class="bento-3">
            <div><label class="field-label">${tr4('Age', 'سن', 'العمر', 'Alter')}</label><input id="cl-age" class="input" type="number" value="${cl ? cl.age : 28}"/></div>
            <div><label class="field-label">${tr4('Height (cm)', 'قد (cm)', 'الطول (cm)', 'Größe (cm)')}</label><input id="cl-ht" class="input" type="number" value="${cl ? cl.heightCm : 175}"/></div>
            <div><label class="field-label">${tr4('Weight (kg)', 'وزن (kg)', 'الوزن (kg)', 'Gewicht (kg)')}</label><input id="cl-wt" class="input" type="number" value="${cl ? cl.startingWeightKg : 75}"/></div>
          </div>
          <select id="cl-status">
            <option value="ACTIVE" ${!cl || cl.status === 'ACTIVE' ? 'selected' : ''}>${tr4('ACTIVE', 'فعال', 'نشط', 'AKTIV')}</option>
            <option value="PAUSED" ${cl && cl.status === 'PAUSED' ? 'selected' : ''}>${tr4('PAUSED', 'متوقف', 'متوقف', 'PAUSIERT')}</option>
          </select>
          <button type="button" class="pill-btn peach-btn full" data-action="save-client" data-id="${cl ? esc(cl.id) : ''}">${tr4('Save Client', 'ذخیره شاگرد', 'حفظ المتدرب', 'Klient speichern')}</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-client': {
        const cid = el.dataset.id || Repo.makeId('client');
        const old = clients.find((c) => c.id === cid) || {};
        const name = (document.getElementById('cl-name').value || '').trim();
        if (!name) { toast(tr4('Client name required', 'نام شاگرد الزامی است', 'اسم المتدرب مطلوب', 'Klientenname erforderlich')); break; }
        const rec = Object.assign({}, old, {
          id: cid,
          coachId: (activeAccount && activeAccount.linkedProfileId) || 'coach_demo',
          fullName: name,
          phone: (document.getElementById('cl-phone')?.value || '').trim(),
          goal: (document.getElementById('cl-goal').value || '').trim() || 'Fitness',
          age: Number(document.getElementById('cl-age').value) || 28,
          heightCm: Number(document.getElementById('cl-ht').value) || 175,
          startingWeightKg: Number(document.getElementById('cl-wt').value) || 75,
          status: document.getElementById('cl-status').value || 'ACTIVE',
          tags: old.tags || []
        });
        Repo.saveEntity(Repo.STORES.CLIENTS, rec).then((saved) => {
          clients = clients.filter((c) => c.id !== saved.id).concat([saved]);
          closeModal(); render(); toast(tr4('Client saved', 'شاگرد ذخیره شد', 'تم حفظ المتدرب', 'Klient gespeichert'));
        });
        break;
      }
      case 'del-client': {
        e && e.stopPropagation();
        const cid = el.dataset.id;
        const cl = clients.find((c) => c.id === cid);
        if (!window.confirm(tr4(`Delete client "${cl ? cl.fullName : ''}" and their linked assignments & notes?`, `آیا از حذف شاگرد «${cl ? cl.fullName : ''}» مطمئن هستید؟`, `هل تريد حذف المتدرب "${cl ? cl.fullName : ''}"؟`, `Klient "${cl ? cl.fullName : ''}" wirklich löschen?`))) break;
        const orphanAsgns = assignments.filter((a) => a.clientId === cid).map((a) => a.id);
        const orphanNotes = coachNotes.filter((n) => n.clientId === cid).map((n) => n.id);
        Promise.all([
          Repo.deleteEntity(Repo.STORES.CLIENTS, cid),
          ...orphanAsgns.map((id) => Repo.deleteEntity(Repo.STORES.ASSIGNMENTS, id)),
          ...orphanNotes.map((id) => Repo.deleteEntity(Repo.STORES.NOTES, id)),
          cl && cl.avatarMediaId ? Repo.deleteMedia(cl.avatarMediaId).catch(() => {}) : Promise.resolve()
        ]).then(() => {
          clients = clients.filter((c) => c.id !== cid);
          assignments = assignments.filter((a) => a.clientId !== cid);
          coachNotes = coachNotes.filter((n) => n.clientId !== cid);
          state.scheduledSessions = (state.scheduledSessions || []).filter((s) => s.clientId !== cid);
          saveState();
          if (subRoute === `coach-client:${cid}`) goBack();
          else render();
          toast(tr4('Client removed', 'شاگرد حذف شد', 'تم حذف المتدرب', 'Klient entfernt'));
        });
        break;
      }
      case 'upload-client-avatar': {
        const f = el.files && el.files[0];
        const cid = el.dataset.cid;
        const cl = clients.find((c) => c.id === cid);
        if (!f || !cl) break;
        Repo.saveMediaBlob('clients', cid, f).then((saved) => {
          cl.avatarMediaId = saved.mediaId;
          return Repo.saveEntity(Repo.STORES.CLIENTS, cl);
        }).then(() => { refreshStorageInfo(); render(); toast(tr4('Client photo saved', 'عکس شاگرد ذخیره شد', 'تم حفظ صورة المتدرب', 'Klientenfoto gespeichert')); })
          .catch((err) => toast(err.message));
        break;
      }
      case 'del-client-avatar': {
        const cl = clients.find((c) => c.id === el.dataset.cid);
        if (!cl || !cl.avatarMediaId) break;
        Repo.deleteMedia(cl.avatarMediaId).then(() => {
          cl.avatarMediaId = null;
          return Repo.saveEntity(Repo.STORES.CLIENTS, cl);
        }).then(() => { refreshStorageInfo(); render(); toast(tr4('Client photo removed', 'عکس شاگرد حذف شد', 'تم حذف صورة المتدرب', 'Klientenfoto entfernt')); });
        break;
      }
      case 'open-program-modal': {
        e && e.stopPropagation();
        modalExQuery = '';
        modalExMuscle = 'ALL';
        const existingPid = el.dataset.pid || '';
        const preCid = el.dataset.cid || '';
        const existing = existingPid ? programs.find((p) => p.id === existingPid) : null;
        if (existing) {
          progDraft = {
            editingProgramId: existing.id,
            assignClientId: preCid,
            title: existing.title || '',
            goal: existing.goal || tr4('Hypertrophy', 'عضله‌سازی', 'بناء العضلات', 'Muskelaufbau'),
            weeks: existing.durationWeeks || 6,
            activeDayIdx: 0,
            days: (existing.days && existing.days.length ? existing.days : [{ title: tr4('Day 1 — Full Split', 'روز ۱ — تمام بدن', 'اليوم 1 — تقسيم كامل', 'Tag 1 — Ganzkörper'), exercises: [] }]).map((d) => ({
              title: d.title || 'Day',
              slugs: (d.exercises || []).map((ex) => ex.slug)
            }))
          };
        } else {
          progDraft = {
            editingProgramId: '',
            assignClientId: preCid,
            title: '',
            goal: tr4('Hypertrophy', 'عضله‌سازی', 'بناء العضلات', 'Muskelaufbau'),
            weeks: 6,
            activeDayIdx: 0,
            days: [{ title: tr4('Day 1 — Full Split', 'روز ۱ — تمام بدن', 'اليوم 1 — تقسيم كامل', 'Tag 1 — Ganzkörper'), slugs: [] }]
          };
        }
        renderCreateProgramModal();
        break;
      }
      case 'pr-muscle': {
        syncDraftModalFields();
        modalExMuscle = el.dataset.m || 'ALL';
        renderCreateProgramModal();
        break;
      }
      case 'pr-switch-day': {
        syncDraftModalFields();
        progDraft.activeDayIdx = Math.max(0, Math.min(progDraft.days.length - 1, Number(el.dataset.i) || 0));
        renderCreateProgramModal();
        break;
      }
      case 'pr-add-day': {
        syncDraftModalFields();
        const n = progDraft.days.length + 1;
        progDraft.days.push({ title: tr4(`Day ${n} — Session`, `روز ${n} — جلسه تمرین`, `اليوم ${n} — جلسة`, `Tag ${n} — Einheit`), slugs: [] });
        progDraft.activeDayIdx = progDraft.days.length - 1;
        renderCreateProgramModal();
        break;
      }
      case 'pr-del-day': {
        syncDraftModalFields();
        if (progDraft.days.length > 1) {
          progDraft.days.splice(progDraft.activeDayIdx, 1);
          progDraft.activeDayIdx = Math.max(0, progDraft.activeDayIdx - 1);
        }
        renderCreateProgramModal();
        break;
      }
      case 'pr-toggle-slug': {
        syncDraftModalFields();
        const day = progDraft.days[progDraft.activeDayIdx];
        const slug = el.dataset.slug;
        if (day) {
          const i = day.slugs.indexOf(slug);
          if (i >= 0) day.slugs.splice(i, 1); else day.slugs.push(slug);
        }
        renderCreateProgramModal();
        break;
      }
      case 'save-program': {
        syncDraftModalFields();
        const title = (progDraft.title || '').trim() || 'Coaching Split';
        const goal = (progDraft.goal || '').trim() || 'Hypertrophy';
        const weeks = Math.max(1, Number(progDraft.weeks) || 4);
        const cat = allExercises();
        const days = progDraft.days.map((d, idx) => {
          const slugs = d.slugs.length ? d.slugs : ['squat', 'barbell-bench-press', 'barbell-bent-over-row'];
          return {
            id: Repo.makeId('day'),
            dayNumber: idx + 1,
            title: (d.title || '').trim() || `Day ${idx + 1}`,
            notes: '',
            exercises: slugs.map((slug) => {
              const ex = cat.find((c) => c.slug === slug);
              return { id: Repo.makeId('pex'), slug, exerciseName: ex ? ex.name : slug, restSeconds: 90, notes: '', sets: [{ setNumber: 1, targetReps: 8, targetWeightKg: 40 }, { setNumber: 2, targetReps: 8, targetWeightKg: 40 }, { setNumber: 3, targetReps: 8, targetWeightKg: 40 }] };
            })
          };
        });
        const isEditing = Boolean(progDraft.editingProgramId);
        const progId = isEditing ? progDraft.editingProgramId : Repo.makeId('prog');
        const oldProg = isEditing ? programs.find((p) => p.id === progId) : null;
        const prog = {
          id: progId,
          coachId: (oldProg && oldProg.coachId) || (activeAccount && activeAccount.linkedProfileId) || 'coach_demo',
          title,
          goal,
          durationWeeks: weeks,
          description: (oldProg && oldProg.description) || '',
          days
        };
        Repo.saveEntity(Repo.STORES.PROGRAMS, prog).then((saved) => {
          programs = programs.filter((p) => p.id !== saved.id).concat([saved]);
          if (progDraft.assignClientId) {
            const exists = assignments.some((a) => a.clientId === progDraft.assignClientId && a.programId === saved.id && a.status === 'ACTIVE');
            if (!exists) {
              const asg = {
                id: Repo.makeId('asgn'),
                coachId: (activeAccount && activeAccount.linkedProfileId) || 'coach_demo',
                clientId: progDraft.assignClientId,
                programId: saved.id,
                startDateMs: Date.now(),
                status: 'ACTIVE',
                notes: ''
              };
              return Repo.saveEntity(Repo.STORES.ASSIGNMENTS, asg).then((asgSaved) => {
                assignments.push(asgSaved);
                closeModal(); render(); toast(tr4('Workout plan saved & assigned', 'برنامه تمرینی ذخیره و منتسب شد', 'تم حفظ البرنامج وتعيينه', 'Trainingsplan gespeichert'));
              });
            }
          }
          closeModal(); render(); toast(isEditing ? tr4('Workout plan updated', 'برنامه تمرینی به‌روز شد', 'تم تحديث البرنامج', 'Trainingsplan aktualisiert') : tr4(`Program created (${days.length} days)`, `برنامه ساخته شد (${days.length} روز)`, `تم إنشاء البرنامج (${days.length} أيام)`, `Programm erstellt (${days.length} Tage)`));
        });
        break;
      }
      case 'open-diet-modal': {
        e && e.stopPropagation();
        const existingDid = el.dataset.did || '';
        const preCid = el.dataset.cid || '';
        const existing = existingDid ? (state.dietPlans || []).find((d) => d.id === existingDid) : null;
        if (existing) {
          dietDraft = {
            editingDietId: existing.id,
            clientId: existing.clientId || preCid,
            title: existing.title || '',
            goal: existing.goal || 'RECOMPOSITION',
            targetCalories: existing.targetCalories || 2200,
            targetProteinG: existing.targetProteinG || 155,
            targetCarbsG: existing.targetCarbsG || 230,
            targetFatG: existing.targetFatG || 70,
            waterLiters: existing.waterLiters || 2.5,
            guidelines: existing.guidelines || '',
            activeMealIdx: 0,
            cuisineFilter: 'ALL',
            foodQuery: '',
            meals: (existing.meals && existing.meals.length ? existing.meals : defaultDietMeals()).map((m) => ({
              id: m.id, name: m.name, timeHint: m.timeHint || '', notes: m.notes || '',
              items: (m.items || []).map((it) => Object.assign({}, it))
            }))
          };
        } else {
          dietDraft = {
            editingDietId: '',
            clientId: preCid,
            title: '',
            goal: 'RECOMPOSITION',
            targetCalories: 2200,
            targetProteinG: 155,
            targetCarbsG: 230,
            targetFatG: 70,
            waterLiters: 2.5,
            guidelines: '',
            activeMealIdx: 0,
            cuisineFilter: 'ALL',
            foodQuery: '',
            meals: defaultDietMeals()
          };
        }
        renderDietPlanModal();
        break;
      }
      case 'diet-switch-meal': {
        syncDraftModalFields();
        dietDraft.activeMealIdx = Math.max(0, Math.min(3, Number(el.dataset.i) || 0));
        renderDietPlanModal();
        break;
      }
      case 'diet-cuisine': {
        syncDraftModalFields();
        dietDraft.cuisineFilter = el.dataset.c || 'ALL';
        renderDietPlanModal();
        break;
      }
      case 'diet-auto-calc': {
        syncDraftModalFields();
        const cli = clients.find((c) => c.id === dietDraft.clientId);
        const w = (cli && Number(cli.startingWeightKg)) || 75;
        const mult = dietDraft.goal === 'FAT_LOSS' ? 25 : dietDraft.goal === 'HYPERTROPHY' ? 35 : dietDraft.goal === 'MAINTENANCE' ? 31 : 28;
        const kcal = Math.round((w * mult) / 50) * 50;
        const prot = Math.round(w * 2.0);
        const fat = Math.round((kcal * 0.27) / 9);
        const carb = Math.max(60, Math.round((kcal - prot * 4 - fat * 9) / 4));
        dietDraft.targetCalories = kcal;
        dietDraft.targetProteinG = prot;
        dietDraft.targetFatG = fat;
        dietDraft.targetCarbsG = carb;
        dietDraft.waterLiters = Math.max(2.0, Math.round(w * 0.038 * 2) / 2);
        renderDietPlanModal();
        break;
      }
      case 'diet-add-food': {
        syncDraftModalFields();
        const fid = el.dataset.fid;
        const grams = Math.max(10, Number(el.dataset.g) || 100);
        const customList = (state.customFoods || []).map((cfItem) => ({
          id: cfItem.id || `custom_${cfItem.name}`,
          nameEn: cfItem.name,
          nameFa: cfItem.name,
          per100g: { calories: cfItem.kcal || 0, proteinG: cfItem.p || 0, carbsG: cfItem.c || 0, totalFatG: cfItem.f || 0 }
        }));
        const f = [...foodsCatalog, ...customList].find((x) => x.id === fid);
        if (!f) break;
        const p100 = f.per100g || {};
        const meal = dietDraft.meals[dietDraft.activeMealIdx];
        if (!meal) break;
        meal.items.push({
          id: Repo.makeId('df'),
          foodId: f.id,
          name: isFa() && f.nameFa ? f.nameFa : (f.nameEn || f.nameFa || f.id),
          grams,
          calories: Math.round((p100.calories || 0) * grams / 100),
          proteinG: Math.round((p100.proteinG || 0) * grams / 100),
          carbsG: Math.round((p100.carbsG || 0) * grams / 100),
          fatG: Math.round((p100.totalFatG || 0) * grams / 100)
        });
        renderDietPlanModal();
        break;
      }
      case 'diet-food-delta': {
        syncDraftModalFields();
        const meal = dietDraft.meals[dietDraft.activeMealIdx];
        const idx = Number(el.dataset.i);
        const delta = Number(el.dataset.d) || 0;
        const it = meal && meal.items[idx];
        if (it) {
          const oldG = Math.max(1, Number(it.grams) || 100);
          const newG = Math.max(25, oldG + delta);
          const ratio = newG / oldG;
          it.grams = newG;
          it.calories = Math.round((Number(it.calories) || 0) * ratio);
          it.proteinG = Math.round((Number(it.proteinG) || 0) * ratio);
          it.carbsG = Math.round((Number(it.carbsG) || 0) * ratio);
          it.fatG = Math.round((Number(it.fatG) || 0) * ratio);
        }
        renderDietPlanModal();
        break;
      }
      case 'diet-food-remove': {
        syncDraftModalFields();
        const meal = dietDraft.meals[dietDraft.activeMealIdx];
        if (meal) meal.items.splice(Number(el.dataset.i), 1);
        renderDietPlanModal();
        break;
      }
      case 'diet-add-custom-food': {
        syncDraftModalFields();
        const name = (document.getElementById('dt-cust-name')?.value || '').trim();
        const kcal = Math.max(0, Number(document.getElementById('dt-cust-kcal')?.value) || 0);
        if (!name) { toast(tr4('Enter food name', 'نام غذا را وارد کنید', 'أدخل اسم الطعام', 'Name eingeben')); break; }
        const meal = dietDraft.meals[dietDraft.activeMealIdx];
        if (meal) {
          meal.items.push({ id: Repo.makeId('df'), foodId: 'custom', name, grams: 100, calories: kcal, proteinG: 0, carbsG: 0, fatG: 0 });
        }
        renderDietPlanModal();
        break;
      }
      case 'save-diet': {
        syncDraftModalFields();
        const isEditing = Boolean(dietDraft.editingDietId);
        const id = isEditing ? dietDraft.editingDietId : Repo.makeId('diet');
        const plan = {
          id,
          coachId: (activeAccount && activeAccount.linkedProfileId) || 'coach_demo',
          clientId: dietDraft.clientId || '',
          title: (dietDraft.title || '').trim() || tr4('Diet Plan', 'رژیم غذایی', 'خطة غذائية', 'Ernährungsplan'),
          goal: dietDraft.goal || 'RECOMPOSITION',
          targetCalories: Number(dietDraft.targetCalories) || 2200,
          targetProteinG: Number(dietDraft.targetProteinG) || 155,
          targetCarbsG: Number(dietDraft.targetCarbsG) || 230,
          targetFatG: Number(dietDraft.targetFatG) || 70,
          waterLiters: Number(dietDraft.waterLiters) || 2.5,
          guidelines: (dietDraft.guidelines || '').trim(),
          meals: dietDraft.meals,
          updatedAt: Date.now()
        };
        state.dietPlans = (state.dietPlans || []).filter((d) => d.id !== id).concat([plan]);
        saveState();
        closeModal();
        render();
        toast(isEditing ? tr4('Diet plan updated', 'رژیم غذایی به‌روز شد', 'تم تحديث الخطة', 'Ernährungsplan aktualisiert') : tr4('Diet plan saved', 'رژیم غذایی ذخیره شد', 'تم حفظ الخطة الغذائية', 'Ernährungsplan gespeichert'));
        break;
      }
      case 'del-diet': {
        e && e.stopPropagation();
        const did = el.dataset.id;
        if (!window.confirm(tr4('Delete this diet plan?', 'آیا از حذف این رژیم غذایی مطمئن هستید؟', 'هل تريد حذف هذه الخطة؟', 'Ernährungsplan löschen?'))) break;
        state.dietPlans = (state.dietPlans || []).filter((d) => d.id !== did);
        saveState();
        render();
        toast(tr4('Diet plan deleted', 'رژیم غذایی حذف شد', 'تم الحذف', 'Gelöscht'));
        break;
      }
      case 'open-assign-diet-pick': {
        const did = el.dataset.did || '';
        if (!clients.length) { toast(tr4('Add a client first', 'ابتدا یک شاگرد اضافه کنید', 'أضف متدرباً أولاً', 'Zuerst Klienten anlegen')); break; }
        openModal(`
          <div class="row-between"><h2 class="h2">${tr4('Assign Diet Plan', 'انتساب رژیم به شاگرد', 'تعيين خطة غذائية', 'Diät zuweisen')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <label class="field-label">${tr4('Client', 'شاگرد', 'المتدرب', 'Klient')}</label>
          <select id="asd-cid">${clients.map((c) => `<option value="${esc(c.id)}">${esc(c.fullName)}</option>`).join('')}</select>
          <button type="button" class="pill-btn peach-btn full" data-action="confirm-assign-diet" data-did="${esc(did)}">${tr4('Assign Diet', 'انتساب رژیم', 'تعيين', 'Zuweisen')}</button>
        `);
        bindModalEvents();
        break;
      }
      case 'confirm-assign-diet': {
        const did = el.dataset.did;
        const cid = document.getElementById('asd-cid')?.value || '';
        const plan = (state.dietPlans || []).find((d) => d.id === did);
        if (plan && cid) {
          plan.clientId = cid;
          plan.updatedAt = Date.now();
          saveState();
          closeModal();
          render();
          toast(tr4('Diet plan assigned', 'رژیم به شاگرد منتسب شد', 'تم تعيين الخطة', 'Ernährungsplan zugewiesen'));
        }
        break;
      }
      case 'open-share-pdf': {
        e && e.stopPropagation();
        const cid = el.dataset.cid || '';
        const cli = clients.find((c) => c.id === cid) || null;
        let pid = el.dataset.pid || '';
        let did = el.dataset.did || '';
        if (!pid && cid) {
          const asg = assignments.find((a) => a.clientId === cid && a.status === 'ACTIVE');
          if (asg) pid = asg.programId;
        }
        if (!did && cid) {
          const d = (state.dietPlans || []).find((x) => x.clientId === cid);
          if (d) did = d.id;
        }
        shareDraft = {
          clientId: cid,
          programId: pid,
          dietId: did,
          scope: el.dataset.scope || (pid && did ? 'BOTH' : pid ? 'WORKOUT' : 'DIET'),
          phone: (cli && cli.phone) || ''
        };
        renderSharePdfModal();
        break;
      }
      case 'share-client-change': {
        syncDraftModalFields();
        const cid = el.value || '';
        shareDraft.clientId = cid;
        const cli = clients.find((c) => c.id === cid);
        shareDraft.phone = (cli && cli.phone) || '';
        const asg = cid ? assignments.find((a) => a.clientId === cid && a.status === 'ACTIVE') : null;
        const diet = cid ? (state.dietPlans || []).find((x) => x.clientId === cid) : null;
        if (asg) shareDraft.programId = asg.programId;
        if (diet) shareDraft.dietId = diet.id;
        renderSharePdfModal();
        break;
      }
      case 'share-plan-change': {
        syncDraftModalFields();
        renderSharePdfModal();
        break;
      }
      case 'share-scope': {
        syncDraftModalFields();
        shareDraft.scope = el.dataset.scope || 'BOTH';
        renderSharePdfModal();
        break;
      }
      case 'share-exec': {
        syncDraftModalFields();
        const via = el.dataset.via;
        const cli = clients.find((c) => c.id === shareDraft.clientId) || null;
        const prog = programs.find((p) => p.id === shareDraft.programId) || null;
        const diet = (state.dietPlans || []).find((d) => d.id === shareDraft.dietId) || null;
        const coach = coachProfiles.find((c) => activeAccount && c.id === activeAccount.linkedProfileId) || coachProfiles[0] || { displayName: activeAccount ? activeAccount.displayName : 'Coach' };
        const cleanPhone = (shareDraft.phone || '').trim();
        if (cli && cleanPhone && cli.phone !== cleanPhone) {
          cli.phone = cleanPhone;
          Repo.saveEntity(Repo.STORES.CLIENTS, cli).catch(() => {});
        }
        const P = window.VarzinPlanPdf;
        if (!P) { toast('PDF exporter unavailable'); break; }
        const lang = state.prefs.lang || 'FA';
        const summary = P.buildShareSummary(lang, coach.displayName, cli, prog, diet, shareDraft.scope);
        if (via === 'pdf') {
          const ok = P.printPdf(lang, coach.displayName, cli, prog, diet, shareDraft.scope);
          if (!ok) toast(tr4('Allow pop-ups to print PDF', 'لطفاً مجوز باز شدن پنجره (Pop-up) را فعال کنید', 'اسمح بالنوافذ المنبثقة لطباعة PDF', 'Pop-ups für PDF erlauben'));
        } else if (via === 'whatsapp') {
          P.shareWhatsApp(cleanPhone, summary);
        } else if (via === 'telegram') {
          P.shareTelegram(summary);
        } else if (via === 'system') {
          P.shareSystem(`Varzin — ${cli ? cli.fullName : 'Plan'}`, summary).then((ok) => {
            if (!ok) toast(tr4('Copied? Try WhatsApp or Copy Text', 'از واتساپ، تلگرام یا کپی متن استفاده کنید', 'استخدم واتساب أو نسخ النص', 'WhatsApp oder Kopieren nutzen'));
          });
        } else if (via === 'copy') {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summary).then(() => toast(tr4('Plan text copied', 'متن برنامه کپی شد', 'تم نسخ النص', 'Text kopiert'))).catch(() => toast(tr4('Copy failed', 'کپی نشد', 'فشل النسخ', 'Kopieren fehlgeschlagen')));
          } else {
            toast(tr4('Copy unavailable in this browser', 'کپی در این مرورگر در دسترس نیست', 'النسخ غير متاح', 'Kopieren nicht verfügbar'));
          }
        }
        break;
      }
      case 'del-program': {
        const pid = el.dataset.id;
        const prog = programs.find((p) => p.id === pid);
        if (!window.confirm(tr4(`Delete program "${prog ? prog.title : ''}" and its active assignments?`, `آیا از حذف برنامه «${prog ? prog.title : ''}» مطمئن هستید؟`, `هل تريد حذف البرنامج "${prog ? prog.title : ''}"؟`, `Programm "${prog ? prog.title : ''}" wirklich löschen?`))) break;
        const orphanAsgns = assignments.filter((a) => a.programId === pid).map((a) => a.id);
        Promise.all([
          Repo.deleteEntity(Repo.STORES.PROGRAMS, pid),
          ...orphanAsgns.map((id) => Repo.deleteEntity(Repo.STORES.ASSIGNMENTS, id))
        ]).then(() => {
          programs = programs.filter((p) => p.id !== pid);
          assignments = assignments.filter((a) => a.programId !== pid);
          render(); toast(tr4('Program deleted', 'برنامه حذف شد', 'تم حذف البرنامج', 'Programm gelöscht'));
        });
        break;
      }
      case 'open-assign-program': case 'open-assign-program-pick': {
        const fixedCid = el.dataset.cid || '';
        const fixedPid = el.dataset.pid || '';
        if (!programs.length || !clients.length) { toast(tr4('Need at least 1 client & 1 program', 'حداقل ۱ شاگرد و ۱ برنامه لازم است', 'يلزم متدرب واحد وبرنامج واحد على الأقل', 'Mind. 1 Klient & 1 Programm nötig')); break; }
        openModal(`
          <div class="row-between"><h2 class="h2">${tr4('Assign Program', 'انتساب برنامه', 'تعيين برنامج', 'Programm zuweisen')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <label class="field-label">${tr4('Client', 'شاگرد', 'المتدرب', 'Klient')}</label>
          <select id="asg-cid">${clients.map((c) => `<option value="${esc(c.id)}" ${c.id === fixedCid ? 'selected' : ''}>${esc(c.fullName)}</option>`).join('')}</select>
          <label class="field-label">${tr4('Program', 'برنامه', 'البرنامج', 'Programm')}</label>
          <select id="asg-pid">${programs.map((p) => `<option value="${esc(p.id)}" ${p.id === fixedPid ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}</select>
          <label class="field-label">${tr4('Coach Notes', 'یادداشت مربی', 'ملاحظات المدرب', 'Trainernotizen')}</label>
          <input id="asg-notes" class="input" placeholder="${tr4('Tempo, RPE or focus cues...', 'تمپو، فشار یا نکات تمرکز...', 'الإيقاع أو RPE أو ملاحظات...', 'Tempo, RPE oder Hinweise...')}"/>
          <button type="button" class="pill-btn peach-btn full" data-action="save-assignment">${tr4('Assign', 'انتساب', 'تعيين', 'Zuweisen')}</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-assignment': {
        const asg = {
          id: Repo.makeId('asgn'),
          coachId: (activeAccount && activeAccount.linkedProfileId) || 'coach_demo',
          clientId: document.getElementById('asg-cid').value,
          programId: document.getElementById('asg-pid').value,
          startDateMs: Date.now(),
          status: 'ACTIVE',
          notes: (document.getElementById('asg-notes').value || '').trim()
        };
        Repo.saveEntity(Repo.STORES.ASSIGNMENTS, asg).then((saved) => {
          assignments.push(saved);
          closeModal(); render(); toast(tr4('Program assigned', 'برنامه به شاگرد منتسب شد', 'تم تعيين البرنامج', 'Programm zugewiesen'));
        });
        break;
      }
      case 'del-assignment': {
        const id = el.dataset.id;
        Repo.deleteEntity(Repo.STORES.ASSIGNMENTS, id).then(() => {
          assignments = assignments.filter((a) => a.id !== id);
          render();
        });
        break;
      }
      case 'start-program-day': {
        const prog = programs.find((p) => p.id === el.dataset.pid);
        const day = prog && (prog.days || []).find((d) => d.id === el.dataset.did);
        if (day) startWorkout(`${prog.title}: ${day.title}`, (day.exercises || []).map((e) => e.slug));
        break;
      }
      case 'open-schedule-session': {
        const cid = el.dataset.cid;
        openModal(`
          <div class="row-between"><h2 class="h2">${tr4('Schedule Session', 'زمان‌بندی جلسه', 'جدولة جلسة', 'Einheit planen')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <label class="field-label">${tr4('Title', 'عنوان جلسه', 'العنوان', 'Titel')}</label><input id="sch-title" class="input" value="${tr4('Coached Strength Session', 'جلسه تمرینی تحت نظر مربی', 'جلسة قوة بإشراف المدرب', 'Betreute Krafteinheit')}"/>
          <label class="field-label">${tr4('Days from today', 'چند روز دیگر', 'أيام من اليوم', 'Tage ab heute')}</label><input id="sch-days" class="input" type="number" min="0" value="1"/>
          <button type="button" class="pill-btn peach-btn full" data-action="save-scheduled" data-cid="${esc(cid)}">${tr4('Schedule', 'زمان‌بندی', 'جدولة', 'Planen')}</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-scheduled': {
        const days = Math.max(0, Number(document.getElementById('sch-days').value) || 0);
        const title = (document.getElementById('sch-title').value || '').trim() || tr4('Coached Session', 'جلسه تمرین', 'جلسة تدريب', 'Einheit');
        if (!state.scheduledSessions) state.scheduledSessions = [];
        state.scheduledSessions.push({
          id: Repo.makeId('sch'),
          clientId: el.dataset.cid,
          title,
          scheduledForMs: Date.now() + days * 86400000,
          slugs: ['squat', 'barbell-bench-press', 'barbell-bent-over-row'],
          status: 'SCHEDULED'
        });
        saveState(); closeModal(); render(); toast(tr4('Session scheduled', 'جلسه زمان‌بندی شد', 'تمت جدولة الجلسة', 'Einheit geplant'));
        break;
      }
      case 'start-scheduled': {
        const sch = (state.scheduledSessions || []).find((s) => s.id === el.dataset.id);
        if (sch) {
          sch.status = 'IN_PROGRESS';
          saveState();
          startWorkout(sch.title, sch.slugs, { scheduledId: sch.id });
        }
        break;
      }
      case 'del-scheduled': {
        state.scheduledSessions = (state.scheduledSessions || []).filter((s) => s.id !== el.dataset.id);
        saveState(); render(); break;
      }
      case 'open-client-measure': {
        const cid = el.dataset.cid;
        openModal(`
          <div class="row-between"><h2 class="h2">${tr4('Client Measurements', 'اندازه‌گیری شاگرد', 'قياسات المتدرب', 'Klientenmessungen')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <label class="field-label">${tr4('Weight (kg)', 'وزن (kg)', 'الوزن (kg)', 'Gewicht (kg)')}</label><input id="cm-w" class="input" type="number" step="0.1" value="75"/>
          <div class="bento-2">
            <div><label class="field-label">${tr4('Body Fat (%)', 'درصد چربی (%)', 'نسبة الدهون (%)', 'Körperfett (%)')}</label><input id="cm-bf" class="input" type="number" step="0.1"/></div>
            <div><label class="field-label">${tr4('Waist (cm)', 'دور کمر (cm)', 'الخصر (cm)', 'Taille (cm)')}</label><input id="cm-wst" class="input" type="number" step="0.1"/></div>
            <div><label class="field-label">${tr4('Chest (cm)', 'دور سینه (cm)', 'الصدر (cm)', 'Brust (cm)')}</label><input id="cm-ch" class="input" type="number" step="0.1"/></div>
            <div><label class="field-label">${tr4('Arm (cm)', 'دور بازو (cm)', 'الذراع (cm)', 'Arm (cm)')}</label><input id="cm-arm" class="input" type="number" step="0.1"/></div>
          </div>
          <button type="button" class="pill-btn peach-btn full" data-action="save-client-measure" data-cid="${esc(cid)}">${tr4('Save', 'ذخیره', 'حفظ', 'Speichern')}</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-client-measure': {
        state.bodyMetrics.push({
          id: Repo.makeId('bm'),
          clientId: el.dataset.cid,
          date: todayStr(),
          timestampMs: Date.now(),
          weightKg: Number(document.getElementById('cm-w').value) || null,
          bodyFatPct: document.getElementById('cm-bf').value ? Number(document.getElementById('cm-bf').value) : null,
          waistCm: document.getElementById('cm-wst').value ? Number(document.getElementById('cm-wst').value) : null,
          chestCm: document.getElementById('cm-ch')?.value ? Number(document.getElementById('cm-ch').value) : null,
          armCm: document.getElementById('cm-arm')?.value ? Number(document.getElementById('cm-arm').value) : null
        });
        saveState(); closeModal(); render(); toast(tr4('Measurement logged', 'اندازه‌گیری ثبت شد', 'تم تسجيل القياس', 'Messwert gespeichert'));
        break;
      }

      // ===== BARZIN FEATURE HANDLERS =====
      case 'copy-invite-code': {
        const code = el.dataset.code || '';
        if (navigator.clipboard && code) {
          navigator.clipboard.writeText(code).then(() => toast(tr4(`Copied ${code}`, `کپی شد: ${code}`, `تم النسخ: ${code}`, `Kopiert: ${code}`))).catch(() => toast(code));
        } else {
          toast(tr4(`Invite Code: ${code}`, `کد دعوت: ${code}`, `رمز الدعوة: ${code}`, `Einladungscode: ${code}`));
        }
        break;
      }
      case 'link-coach-code': {
        if (!activeAccount) break;
        const code = (document.getElementById('coach-link-code-in')?.value || '').trim();
        Repo.linkCoachByCode(activeAccount.id, code)
          .then((res) => {
            activeAccount = res.account;
            accounts = accounts.map((a) => (a.id === activeAccount.id ? activeAccount : a));
            render();
            toast(tr4(`Linked to ${res.coach.displayName}`, `متصل به مربی ${res.coach.displayName}`, `تم الربط مع ${res.coach.displayName}`, `Verbunden mit ${res.coach.displayName}`));
          }).catch((err) => toast(err.message || tr4('Invalid coach code', 'کد مربی نامعتبر است', 'رمز المدرب غير صالح', 'Ungültiger Trainercode')));
        break;
      }
      case 'unlink-coach': {
        if (!activeAccount) break;
        Repo.unlinkCoach(activeAccount.id)
          .then((acc) => {
            activeAccount = acc;
            accounts = accounts.map((a) => (a.id === activeAccount.id ? activeAccount : a));
            render();
            toast(tr4('Coach unlinked', 'اتصال با مربی قطع شد', 'تم إلغاء ربط المدرب', 'Trainer getrennt'));
          }).catch((err) => toast(err.message || tr4('Unlink failed', 'خطا در قطع اتصال', 'فشل إلغاء الربط', 'Trennen fehlgeschlagen')));
        break;
      }
      case 'open-gym-class-modal': {
        openModal(`
          <div class="row-between"><h2 class="h2">${tr4('New Group Class', 'کلاس گروهی جدید', 'حصة جماعية جديدة', 'Neuer Gruppenkurs')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <label class="field-label">${tr4('Class Title', 'عنوان کلاس', 'اسم الحصة', 'Kurstitel')}</label><input id="gc-title" class="input" placeholder="${tr4('e.g. Kettlebell Conditioning', 'مثلاً استقامت با کتل‌بل', 'مثال: لياقة كيتل بيل', 'z.B. Kettlebell-Training')}"/>
          <label class="field-label">${tr4('Studio / Zone', 'سالن / فضا', 'القاعة / المنطقة', 'Raum / Zone')}</label><input id="gc-zone" class="input" value="${tr4('Studio A', 'سالن A', 'قاعة A', 'Studio A')}"/>
          <div class="bento-2">
            <div><label class="field-label">${tr4('Schedule', 'زمان‌بندی', 'الموعد', 'Zeitplan')}</label><input id="gc-sched" class="input" value="${tr4('Mon / Wed · 18:00', 'دوشنبه و چهارشنبه · ۱۸:۰۰', 'الإثنين والأربعاء · 18:00', 'Mo / Mi · 18:00')}"/></div>
            <div><label class="field-label">${tr4('Capacity', 'ظرفیت', 'السعة', 'Kapazität')}</label><input id="gc-cap" class="input" type="number" min="1" max="100" value="14"/></div>
          </div>
          <button type="button" class="pill-btn peach-btn full" data-action="save-gym-class">${tr4('Create Class', 'ذخیره کلاس', 'إنشاء الحصة', 'Kurs erstellen')}</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-gym-class': {
        const title = (document.getElementById('gc-title')?.value || '').trim();
        if (!title) { toast(tr4('Class title required', 'عنوان کلاس الزامی است', 'عنوان الحصة مطلوب', 'Kurstitel erforderlich')); break; }
        const now = Date.now();
        if (!Array.isArray(state.gymClasses)) state.gymClasses = [];
        state.gymClasses.unshift({
          id: Repo.makeId('cls'),
          coachId: (activeAccount && activeAccount.linkedProfileId) || 'coach_demo',
          coachName: (activeAccount && activeAccount.displayName) || 'Coach',
          title,
          zone: (document.getElementById('gc-zone')?.value || '').trim() || 'Main Studio',
          scheduleText: (document.getElementById('gc-sched')?.value || '').trim() || 'Flexible',
          capacity: Math.max(1, Number(document.getElementById('gc-cap')?.value) || 12),
          enrolledAccountIds: [],
          status: 'SCHEDULED',
          createdAt: now,
          updatedAt: now
        });
        saveState(); closeModal(); render(); toast(tr4('Class created', 'کلاس ساخته شد', 'تم إنشاء الحصة', 'Kurs erstellt'));
        break;
      }
      case 'toggle-gym-class-enroll': {
        const myId = (activeAccount && activeAccount.id) || 'local_user';
        const gc = (state.gymClasses || []).find((c) => c.id === el.dataset.id);
        if (gc) {
          if (!Array.isArray(gc.enrolledAccountIds)) gc.enrolledAccountIds = [];
          const idx = gc.enrolledAccountIds.indexOf(myId);
          if (idx >= 0) { gc.enrolledAccountIds.splice(idx, 1); toast(tr4('Left class', 'از کلاس خارج شدید', 'تم الانسحاب من الحصة', 'Kurs verlassen')); }
          else if (gc.enrolledAccountIds.length < (Number(gc.capacity) || 12)) { gc.enrolledAccountIds.push(myId); toast(tr4('Enrolled in class', 'در کلاس ثبت‌نام شدید', 'تم التسجيل في الحصة', 'Im Kurs angemeldet')); }
          gc.updatedAt = Date.now();
          saveState(); render();
        }
        break;
      }
      case 'set-gym-class-status': {
        const gc = (state.gymClasses || []).find((c) => c.id === el.dataset.id);
        if (gc) {
          gc.status = el.dataset.status || 'SCHEDULED';
          gc.updatedAt = Date.now();
          const stLabel = (typeof C.trStatus === 'function') ? C.trStatus(gc.status, state.prefs.lang) : gc.status;
          saveState(); render(); toast(tr4(`Status: ${stLabel}`, `وضعیت: ${stLabel}`, `الحالة: ${stLabel}`, `Status: ${stLabel}`));
        }
        break;
      }
      case 'del-gym-class': {
        state.gymClasses = (state.gymClasses || []).filter((c) => c.id !== el.dataset.id);
        saveState(); render(); toast(tr4('Class removed', 'کلاس حذف شد', 'تم حذف الحصة', 'Kurs entfernt'));
        break;
      }
      case 'log-curated-recipe': {
        const rec = (X.CURATED_RECIPES || []).find((r) => r.id === el.dataset.id);
        if (rec) {
          const d = new Date(); d.setDate(d.getDate() + nutrState.dayOffset);
          const stamp = localDateStr(d.getTime());
          if (!state.foodLogs[stamp]) state.foodLogs[stamp] = [];
          state.foodLogs[stamp].push({
            id: `fl_${Date.now()}`,
            name: isFa() ? rec.nameFa : rec.nameEn,
            kcal: rec.kcal,
            p: rec.p,
            c: rec.c,
            f: rec.f,
            fiber: 4,
            mealType: nutrState.activeSlot,
            nutrients: { calories: rec.kcal, proteinG: rec.p, carbsG: rec.c, totalFatG: rec.f, fiberG: 4 }
          });
          saveState(); render(); toast(`Logged ${isFa() ? rec.nameFa : rec.nameEn}`);
        }
        break;
      }
      case 'open-custom-food-modal': {
        openModal(`
          <div class="row-between"><h2 class="h2">${isFa() ? 'غذای سفارشی جدید' : 'New Custom Food'}</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
          <label class="field-label">${isFa() ? 'نام غذا' : 'Food Name'}</label><input id="cf-name" class="input" placeholder="e.g. Homemade Protein Muffin"/>
          <label class="field-label">${isFa() ? 'واحد مصرف' : 'Serving Label'}</label><input id="cf-srv" class="input" value="1 serving"/>
          <div class="bento-2">
            <div><label class="field-label">Calories (kcal)</label><input id="cf-kcal" class="input" type="number" value="250"/></div>
            <div><label class="field-label">Protein (g)</label><input id="cf-p" class="input" type="number" step="0.5" value="20"/></div>
            <div><label class="field-label">Carbs (g)</label><input id="cf-c" class="input" type="number" step="0.5" value="22"/></div>
            <div><label class="field-label">Fat (g)</label><input id="cf-f" class="input" type="number" step="0.5" value="8"/></div>
          </div>
          <button type="button" class="pill-btn peach-btn full" data-action="save-custom-food">${isFa() ? 'ذخیره غذا' : 'Save Custom Food'}</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-custom-food': {
        const name = (document.getElementById('cf-name')?.value || '').trim();
        if (!name) { toast('Food name required'); break; }
        if (!Array.isArray(state.customFoods)) state.customFoods = [];
        state.customFoods.unshift({
          id: Repo.makeId('cf'),
          name,
          servingLabel: (document.getElementById('cf-srv')?.value || '').trim() || '1 serving',
          kcal: Math.max(0, Number(document.getElementById('cf-kcal')?.value) || 0),
          p: Math.max(0, Number(document.getElementById('cf-p')?.value) || 0),
          c: Math.max(0, Number(document.getElementById('cf-c')?.value) || 0),
          f: Math.max(0, Number(document.getElementById('cf-f')?.value) || 0),
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
        saveState(); closeModal(); render(); toast('Custom food saved');
        break;
      }
      case 'log-custom-food': {
        const cf = (state.customFoods || []).find((x) => x.id === el.dataset.id);
        if (cf) {
          const d = new Date(); d.setDate(d.getDate() + nutrState.dayOffset);
          const stamp = localDateStr(d.getTime());
          if (!state.foodLogs[stamp]) state.foodLogs[stamp] = [];
          state.foodLogs[stamp].push({
            id: `fl_${Date.now()}`,
            name: `${cf.name} (${cf.servingLabel || '1 srv'})`,
            kcal: cf.kcal,
            p: cf.p,
            c: cf.c,
            f: cf.f,
            fiber: 0,
            mealType: nutrState.activeSlot,
            nutrients: { calories: cf.kcal, proteinG: cf.p, carbsG: cf.c, totalFatG: cf.f }
          });
          saveState(); render(); toast(`Logged ${cf.name}`);
        }
        break;
      }
      case 'del-custom-food': {
        state.customFoods = (state.customFoods || []).filter((x) => x.id !== el.dataset.id);
        saveState(); render(); toast('Custom food removed');
        break;
      }
      case 'set-weekly-day-status': {
        if (!state.weeklyDayStatuses) state.weeklyDayStatuses = {};
        state.weeklyDayStatuses[el.dataset.key] = el.dataset.status;
        saveState(); render();
        break;
      }
      case 'save-protocol-tuning': {
        state.prefs.fastingWindowStartHour = Math.max(0, Math.min(23, Number(document.getElementById('pt-if-start')?.value) || 12));
        state.prefs.fastingWindowEndHour = Math.max(0, Math.min(23, Number(document.getElementById('pt-if-end')?.value) || 20));
        state.prefs.ketoMaxCarbsG = Math.max(15, Math.min(80, Number(document.getElementById('pt-keto')?.value) || 35));
        state.prefs.atkinsPhaseNetCarbCapG = Math.max(15, Math.min(100, Number(document.getElementById('pt-atkins')?.value) || 25));
        state.prefs.carbCycleHighCarbsG = Math.max(120, Math.min(550, Number(document.getElementById('pt-cc-high')?.value) || 260));
        state.prefs.carbCycleLowCarbsG = Math.max(40, Math.min(250, Number(document.getElementById('pt-cc-low')?.value) || 100));
        state.prefs.proteinPerKgTarget = Math.max(1.2, Math.min(2.8, Number(document.getElementById('pt-prot')?.value) || 1.8));
        state.prefs.alignCarbCycleWithTrainingDays = !!document.getElementById('pt-cc-align')?.checked;
        saveState(); render(); toast(tr4('Protocol tuning saved', 'تنظیمات پروتکل ذخیره شد', 'تم حفظ إعدادات البروتوكول', 'Protokoll-Einstellungen gespeichert'));
        break;
      }
      case 'open-coach-note': {
        const cid = el.dataset.cid;
        openModal(`
          <div class="row-between"><h2 class="h2">${tr4('New Coach Note', 'یادداشت جدید مربی', 'ملاحظة مدرب جديدة', 'Neue Trainernotiz')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <select id="cn-cat">
            <option value="Form Cue">${tr4('Form Cue', 'نکته تکنیکی', 'ملاحظة الأداء', 'Technikhinweis')}</option>
            <option value="Check-in">${tr4('Check-in', 'بررسی وضعیت', 'متابعة', 'Check-in')}</option>
            <option value="Nutrition">${tr4('Nutrition', 'تغذیه', 'التغذية', 'Ernährung')}</option>
            <option value="Recovery">${tr4('Recovery', 'ریکاوری', 'الاستشفاء', 'Erholung')}</option>
          </select>
          <input id="cn-title" class="input" placeholder="${tr4('Note title', 'عنوان یادداشت', 'عنوان الملاحظة', 'Notiztitel')}"/>
          <textarea id="cn-body" rows="3" placeholder="${tr4('Coaching feedback or adjustment...', 'بازخورد تمرینی یا اصلاح برنامه...', 'ملاحظات أو تعديلات التدريب...', 'Feedback oder Anpassungen...')}"></textarea>
          <button type="button" class="pill-btn peach-btn full" data-action="save-coach-note" data-cid="${esc(cid)}">${tr4('Save Note', 'ذخیره یادداشت', 'حفظ الملاحظة', 'Notiz speichern')}</button>
        `);
        bindModalEvents(); break;
      }
      case 'save-coach-note': {
        const title = (document.getElementById('cn-title').value || '').trim();
        const body = (document.getElementById('cn-body').value || '').trim();
        if (!title && !body) break;
        const note = {
          id: Repo.makeId('note'),
          coachId: (activeAccount && activeAccount.linkedProfileId) || 'coach_demo',
          clientId: el.dataset.cid,
          category: document.getElementById('cn-cat').value || 'Check-in',
          title: title || tr4('Coaching Note', 'یادداشت مربی', 'ملاحظة المدرب', 'Trainernotiz'),
          body,
          pinned: true
        };
        Repo.saveEntity(Repo.STORES.NOTES, note).then((saved) => {
          coachNotes.unshift(saved);
          closeModal(); render(); toast(tr4('Note saved', 'یادداشت ذخیره شد', 'تم حفظ الملاحظة', 'Notiz gespeichert'));
        });
        break;
      }
      case 'toggle-note-pin': {
        const n = coachNotes.find((x) => x.id === el.dataset.id);
        if (n) {
          n.pinned = !n.pinned;
          Repo.saveEntity(Repo.STORES.NOTES, n).then(() => render());
        }
        break;
      }
      case 'del-coach-note': {
        const id = el.dataset.id;
        Repo.deleteEntity(Repo.STORES.NOTES, id).then(() => {
          coachNotes = coachNotes.filter((n) => n.id !== id);
          render();
        });
        break;
      }

      // Settings & ZIP Backup
      case 'toggle-pref': state.prefs[el.dataset.key] = el.checked; saveState(); render(); break;
      case 'set-pref': state.prefs[el.dataset.key] = el.dataset.val; saveState(); render(); break;
      case 'range-pref': state.prefs[el.dataset.key] = Number(el.value); saveState(); render(); break;
      case 'add-gym-place': {
        const nm = window.prompt('Gym Place name (e.g. Garage Gym):');
        if (nm && nm.trim()) {
          const gp = { id: `gp_${Date.now()}`, name: nm.trim(), equipment: ['BARBELL', 'DUMBBELL', 'BODYWEIGHT'] };
          state.gymPlaces.push(gp);
          state.prefs.activeGymPlaceId = gp.id;
          saveState(); render();
        }
        break;
      }
      case 'set-active-gym': state.prefs.activeGymPlaceId = el.dataset.id || null; saveState(); render(); break;
      case 'toggle-gym-eq': {
        const gp = state.gymPlaces.find((g) => g.id === el.dataset.gid);
        if (gp) {
          const eq = el.dataset.eq;
          if (gp.equipment.includes(eq)) gp.equipment = gp.equipment.filter((x) => x !== eq);
          else gp.equipment.push(eq);
          saveState(); render();
        }
        break;
      }
      case 'export-zip': {
        Repo.exportZipBackup().then((res) => {
          meta = res.meta;
          refreshStorageInfo();
          render();
          toast(`ZIP backup exported (${Repo.formatBytes(res.byteLength)})`);
        }).catch((err) => toast(err.message || 'ZIP export failed'));
        break;
      }
      case 'import-zip': {
        const file = el.files && el.files[0];
        if (!file) break;
        Repo.inspectZipBackup(file).then((insp) => {
          pendingZipInspection = insp;
          const m = insp.manifest;
          const rc = m.recordCounts || {};
          openModal(`
            <div class="row-between"><h2 class="h2">Confirm ZIP Restore</h2><button type="button" class="circle-icon-btn" data-action="close-modal">${A.icon('close')}</button></div>
            <div class="sub-box col-gap">
              <strong>Valid Varzin Archive (${esc(m.platform || 'local')} · v${m.schemaVersion})</strong>
              <div class="muted">Created: ${new Date(m.createdAt).toLocaleString()}</div>
              <div class="muted">Clients: ${rc.clients || 0} · Programs: ${rc.programs || 0} · Workouts: ${rc.workouts || 0} · Media Blobs: ${insp.mediaEntries.length}</div>
            </div>
            <div class="auth-error-box">Warning: Restoring this archive will replace all existing local data and media on this device.</div>
            <div class="bento-2">
              <button type="button" class="pill-btn" data-action="close-modal">Cancel</button>
              <button type="button" class="pill-btn danger-btn" data-action="confirm-restore-zip">Replace &amp; Restore</button>
            </div>
          `);
          bindModalEvents();
        }).catch((err) => toast(err.message || 'Invalid ZIP archive'));
        break;
      }
      case 'confirm-restore-zip': {
        if (!pendingZipInspection) break;
        Repo.applyValidatedZipBackup(pendingZipInspection).then((snap) => {
          pendingZipInspection = null;
          applyRepoSnap(snap);
          closeModal();
          refreshStorageInfo();
          render();
          toast('ZIP backup restored cleanly');
        }).catch((err) => toast(err.message || 'Restore failed'));
        break;
      }
      case 'export-json': {
        const blob = new Blob([JSON.stringify({ meta, accounts, coachProfiles, clients, programs, assignments, coachNotes, appState: state }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `varzin-backup-${todayStr()}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        break;
      }
      case 'export-csv': {
        const csvEsc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
        const rows = ['Date,Workout,Exercise,Kg,Reps,Kind'];
        state.workouts.forEach((w) => (w.exercises || []).forEach((ex) => (ex.sets || []).forEach((st) => {
          rows.push(`${new Date(w.startedAt).toISOString()},${csvEsc(w.title)},${csvEsc(ex.name)},${st.kg},${st.reps},${st.kind || 'NORMAL'}`);
        })));
        const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `varzin-workouts-${todayStr()}.csv`; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        break;
      }
      case 'remove-demo-data': {
        if (window.confirm('Remove pre-seeded demo accounts, clients, programs & notes?')) {
          Repo.removeDemoData().then((snap) => {
            applyRepoSnap(snap);
            refreshStorageInfo();
            render();
            toast('Demo data removed');
          });
        }
        break;
      }
      case 'wipe-all': {
        if (window.confirm('Erase ALL accounts, clients, workouts, nutrition, media blobs and backup history on this device?')) {
          Repo.wipeAllData().then((snap) => {
            applyRepoSnap(snap);
            navStack = []; subRoute = null;
            refreshStorageInfo();
            render();
            toast('All local data wiped');
          });
        }
        break;
      }
    }
  }

  // ===================== LIVE CLOCK, TIMERS, SNOW & BOOT =====================
  function startBackgroundTimers() {
    setInterval(() => {
      if (state.activeSession) {
        const el = document.getElementById('sess-live-clock');
        const barClock = document.getElementById('active-session-clock');
        const txt = formatClock(Math.floor((Date.now() - state.activeSession.startedAt) / 1000));
        if (el) el.textContent = txt;
        if (barClock) barClock.textContent = txt;
      }
      if (restTimerSec > 0 && !restPaused) {
        restTimerSec--;
        const c = document.getElementById('rest-clock');
        const f = document.getElementById('rest-fill');
        if (c) c.textContent = formatClock(restTimerSec);
        if (f) f.style.width = `${Math.min(100, (restTimerSec / Math.max(1, restTotalSec)) * 100)}%`;
        if (restTimerSec === 0) {
          playRestOverAlert();
          if (subRoute === 'session') render();
        }
      }
    }, 1000);
  }

  function initSnowfall() {
    const canvas = document.getElementById('snow-canvas');
    const ctx = canvas.getContext('2d');
    const flakes = Array.from({ length: 60 }, (_, i) => ({
      x: Math.random(), y: Math.random(), r: i % 5 === 0 ? 2.4 : 1.3,
      vy: 0.04 + Math.random() * 0.06, alpha: i % 4 === 0 ? 0.65 : 0.35,
      amp: 5 + Math.random() * 8, phase: Math.random() * Math.PI * 2
    }));
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize); resize();
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (state.prefs.snow) {
        const isLight = !effectiveIsDark();
        flakes.forEach((f) => {
          f.y = (f.y + f.vy * dt) % 1;
          const x = (f.x * canvas.width + Math.sin(now * 0.001 + f.phase) * f.amp + canvas.width) % canvas.width;
          ctx.beginPath(); ctx.arc(x, f.y * canvas.height, f.r, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? `rgba(158, 78, 39, ${f.alpha * 0.35})` : `rgba(255,255,255,${f.alpha})`;
          ctx.fill();
        });
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initInstallBanner() {
    const banner = document.getElementById('install-banner');
    const actionBtn = document.getElementById('install-action-btn');
    const dismissBtn = document.getElementById('install-dismiss-btn');
    const dismissed = localStorage.getItem('varzin_install_dismissed') === '1';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let deferred = null;

    if (!isStandalone && !dismissed && isIos) banner.classList.remove('hidden');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); deferred = e;
      if (!dismissed && !isStandalone) { actionBtn.classList.remove('hidden'); banner.classList.remove('hidden'); }
    });
    actionBtn.addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; banner.classList.add('hidden'); });
    dismissBtn.addEventListener('click', () => { localStorage.setItem('varzin_install_dismissed', '1'); banner.classList.add('hidden'); });
  }

  async function boot() {
    initSnowfall();
    initInstallBanner();
    startBackgroundTimers();
    A.startArtTicker();

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => { navStack = []; subRoute = null; currentTab = btn.dataset.tab; render(); });
    });
    document.getElementById('nav-start-btn').addEventListener('click', () => {
      if (activeAccount && activeAccount.role === 'COACH') {
        openModal(`
          <div class="row-between"><h2 class="h2">${tr4('Quick Create', 'ساخت سریع', 'إنشاء سريع', 'Schnell erstellen')}</h2><button type="button" class="circle-icon-btn" data-action="close-modal" aria-label="${tr4('Close', 'بستن', 'إغلاق', 'Schließen')}">${A.icon('close')}</button></div>
          <div class="card card-interactive row-between" data-action="open-client-modal"><div><strong>${tr4('+ New Client', '+ شاگرد جدید', '+ متدرب جديد', '+ Neuer Klient')}</strong><div class="muted">${tr4('Save client name & phone number', 'ثبت نام و شماره تماس شاگرد', 'حفظ الاسم والهاتف', 'Name & Telefon speichern')}</div></div>${A.icon('chevron')}</div>
          <div class="card card-interactive row-between" data-action="open-program-modal"><div><strong>${tr4('+ New Workout Plan', '+ برنامه تمرینی جدید', '+ برنامج تمرين جديد', '+ Neuer Trainingsplan')}</strong><div class="muted">${tr4('Browse all 473 exercises inside', 'انتخاب مستقیم از ۴۷۳ حرکت', 'اختر من 473 تمريناً', 'Aus 473 Übungen wählen')}</div></div>${A.icon('chevron')}</div>
          <div class="card card-interactive row-between" data-action="open-diet-modal"><div><strong>${tr4('+ New Diet Plan', '+ رژیم غذایی جدید', '+ خطة غذائية جديدة', '+ Neuer Ernährungsplan')}</strong><div class="muted">${tr4('Iranian & international food catalog', 'با بانک غذای ایرانی و بین‌المللی', 'قاعدة الأطعمة الإيرانية والعالمية', 'Iranische & int. Lebensmittel')}</div></div>${A.icon('chevron')}</div>
        `);
        bindModalEvents();
      } else {
        openStartWorkoutModal();
        bindModalEvents();
      }
    });
    document.getElementById('resume-session-btn').addEventListener('click', () => navigateTo('session'));
    document.getElementById('modal-backdrop').addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') closeModal(); });

    // Delegate live search inputs in main
    document.getElementById('main-content').addEventListener('input', (e) => {
      if (e.target.id === 'lib-search-in' || e.target.id === 'pick-search') {
        libQuery = e.target.value; render();
        const el = document.getElementById(e.target.id);
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      } else if (e.target.id === 'settings-search') {
        settingsQuery = e.target.value; render();
        const el = document.getElementById('settings-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      } else if (e.target.id === 'coach-client-search') {
        coachClientQuery = e.target.value; render();
        const el = document.getElementById('coach-client-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }
    });

    try {
      const snap = await Repo.init();
      applyRepoSnap(snap);
      refreshStorageInfo();
    } catch (e) {
      toast('IndexedDB initialization fallback active');
    }

    try {
      const [exRes, foodRes] = await Promise.all([fetch('./data/exercises.json'), fetch('./data/foods.json')]);
      exercisesCatalog = await exRes.json();
      foodsCatalog = await foodRes.json();
    } catch { /* offline edge */ }

    if ('serviceWorker' in navigator) {
      const updateBanner = document.getElementById('update-banner');
      const updateText = document.getElementById('update-banner-text');
      const reloadBtn = document.getElementById('update-reload-btn');
      let waitingWorker = null;
      let refreshing = false;

      const showUpdateReady = (worker) => {
        waitingWorker = worker;
        if (updateText) {
          updateText.textContent = isFa() ? 'نسخه جدید ورزین آماده است.' : 'A new version of Varzin is ready.';
        }
        if (reloadBtn) {
          reloadBtn.textContent = isFa() ? 'به‌روزرسانی' : 'Refresh';
        }
        if (updateBanner) updateBanner.classList.remove('hidden');
      };

      if (reloadBtn) {
        reloadBtn.addEventListener('click', () => {
          if (waitingWorker) {
            waitingWorker.postMessage({ type: 'SKIP_WAITING' });
          } else {
            window.location.reload();
          }
        });
      }

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });

      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
        if (reg.waiting && navigator.serviceWorker.controller) {
          showUpdateReady(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateReady(nw);
            }
          });
        });
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') reg.update().catch(() => {});
        });
      }).catch(() => {});
    }

    render();
    A.loadArtBundle();
  }

  boot();
})();
