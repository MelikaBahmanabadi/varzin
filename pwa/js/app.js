(() => {
  'use strict';

  const S = window.VarzinScience;
  const STORAGE_KEY = 'varzin_pwa_state_v1';

  const I18N = {
    EN: {
      nav_today: 'Today',
      nav_progress: 'Progress',
      nav_library: 'Library',
      nav_profile: 'Profile',
      today_focus: "TODAY'S FOCUS",
      start_workout: 'Start Workout',
      resume_workout: 'Resume Session',
      this_week: 'This week',
      volume: 'VOLUME',
      sets: 'SETS',
      prs: 'PRS',
      activity: 'Activity',
      recommended: 'Recommended',
      routines: 'Routines',
      tools: 'Tools',
      journal: 'Journal',
      nutrition: 'Fuel & Nutrition',
      smart_coach: 'Science Coach',
      body_map: 'Body Map',
      recovery: 'Recovery',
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
      nutrition: 'تغذیه و سوخت',
      smart_coach: 'مربی هوشمند علمی',
      body_map: 'نقشه عضلات',
      recovery: 'ریکاوری',
      settings: 'تنظیمات',
      progress: 'گزارش پیشرفت',
      library: 'بانک حرکات',
      profile: 'پروفایل'
    }
  };

  function defaultState() {
    const today = todayStr();
    return {
      prefs: {
        theme: 'dark',
        lang: 'EN',
        unit: 'kg',
        snow: true,
        weeklyGoal: 4,
        defaultRestSec: 90,
        displayName: 'Athlete',
        username: 'varzin',
        sex: 'MALE',
        ageYears: 28,
        weightKg: 75,
        heightCm: 178,
        bodyFatPct: null,
        activityTier: 'MODERATE',
        experience: 'INTERMEDIATE',
        goal: 'RECOMPOSITION',
        preferredFormula: 'AUTO',
        medicalFlags: [],
        protocolId: 'BALANCED_PERFORMANCE'
      },
      routines: [
        {
          id: 'r_pull',
          name: 'Pull Day',
          desc: 'Vertical pulling, heavy rows, rear delts, biceps',
          days: [1, 4],
          slugs: ['pull-up', 'barbell-bent-over-row', 'lat-pulldown', 'face-pull', 'barbell-curl']
        },
        {
          id: 'r_push',
          name: 'Push Day',
          desc: 'Horizontal press, incline volume, shoulders & triceps',
          days: [2, 5],
          slugs: ['barbell-bench-press', 'dumbbell-incline-bench-press', 'overhead-press', 'lateral-raise', 'tricep-pushdown']
        },
        {
          id: 'r_leg',
          name: 'Leg Day',
          desc: 'Squat pattern, hinge pattern, unilateral drive & calves',
          days: [3, 6],
          slugs: ['squat', 'romanian-deadlift', 'bulgarian-split-squat', 'leg-curl', 'standing-calf-raise']
        }
      ],
      workouts: [],
      bodyMetrics: [{ id: 'bm_init', date: today, timestampMs: Date.now(), weightKg: 75 }],
      waterLogs: {},
      foodLogs: {},
      recipes: [],
      assessments: [],
      journal: [],
      recovery: [],
      supplements: [
        { id: 'sup_creatine', name: 'Creatine Monohydrate', dose: '5g daily', stock: 60 },
        { id: 'sup_vitd', name: 'Vitamin D3', dose: '2000 IU', stock: 90 },
        { id: 'sup_omega', name: 'Omega-3', dose: '2 caps', stock: 45 }
      ],
      activeSession: null
    };
  }

  let state = loadState();
  let exercisesCatalog = [];
  let featuredArt = {};
  let foodsCatalog = [];
  let currentTab = 'today';
  let subRoute = null; // 'train' | 'nutrition' | 'coach' | 'tools' | 'journal' | 'recovery' | 'settings' | 'exercise:<slug>'
  let coachTab = 'overview'; // 'overview' | 'assess' | 'nutrition' | 'protocols' | 'foods' | 'audit'
  let restTimerSec = 0;
  let restTotalSec = 90;
  let deferredInstallPrompt = null;
  let libQuery = '';
  let libMuscle = 'ALL';
  let libEq = 'ALL';
  let bodyMapSide = 'front';
  let selectedMuscles = new Set();
  let artFrameIdx = 0;
  let activeRecipeIngredients = [];

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return Object.assign(base, parsed, {
        prefs: Object.assign(base.prefs, parsed.prefs || {})
      });
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota edge
    }
  }

  function isFa() {
    return state.prefs.lang === 'FA';
  }

  function t(key) {
    return (I18N[state.prefs.lang] || I18N.EN)[key] || key;
  }

  function formatWeight(kg) {
    if (state.prefs.unit === 'lb') return `${(kg * 2.20462).toFixed(1)} lb`;
    return `${Number(kg).toFixed(kg % 1 === 0 ? 0 : 1)} kg`;
  }

  function formatVolume(kg) {
    const val = state.prefs.unit === 'lb' ? kg * 2.20462 : kg;
    if (val >= 1000) return `${(val / 1000).toFixed(1)} t`;
    return `${Math.round(val)} ${state.prefs.unit}`;
  }

  function toast(msg) {
    const el = document.getElementById('toast-pill');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function playRestChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
      if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
    } catch { /* ignore */ }
  }

  function applyThemeAndLang() {
    const html = document.documentElement;
    html.setAttribute('data-theme', state.prefs.theme === 'light' ? 'light' : 'dark');
    html.setAttribute('dir', isFa() ? 'rtl' : 'ltr');
    html.setAttribute('lang', isFa() ? 'fa' : 'en');
    document.body.classList.toggle('snow-on', !!state.prefs.snow);
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', state.prefs.theme === 'light' ? '#FAF7F3' : '#0E0E0E');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
  }

  function initSnowfall() {
    const canvas = document.getElementById('snow-canvas');
    const ctx = canvas.getContext('2d');
    const flakes = Array.from({ length: 65 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i % 5 === 0 ? 2.2 + Math.random() * 1.3 : 1 + Math.random() * 1.2,
      vy: 0.04 + Math.random() * 0.06,
      alpha: i % 4 === 0 ? 0.65 : 0.35,
      amp: 4 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2
    }));

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (state.prefs.snow) {
        const isLight = state.prefs.theme === 'light';
        flakes.forEach((f) => {
          f.y = (f.y + f.vy * dt) % 1;
          const x = ((f.x * canvas.width) + Math.sin(now * 0.001 + f.phase) * f.amp + canvas.width) % canvas.width;
          const y = f.y * canvas.height;
          ctx.beginPath();
          ctx.arc(x, y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? `rgba(158, 78, 39, ${f.alpha * 0.35})` : `rgba(255, 255, 255, ${f.alpha})`;
          ctx.fill();
        });
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initInstallBanner() {
    const banner = document.getElementById('install-banner');
    const titleEl = document.getElementById('install-banner-title');
    const subEl = document.getElementById('install-banner-sub');
    const actionBtn = document.getElementById('install-action-btn');
    const dismissBtn = document.getElementById('install-dismiss-btn');

    const dismissed = localStorage.getItem('varzin_install_dismissed') === '1';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (!isStandalone && !dismissed && isIos) {
      titleEl.textContent = isFa() ? 'نصب ورژن روی آیفون (iOS)' : 'Install Varzin on iPhone';
      subEl.textContent = isFa()
        ? 'دکمه Share (⬆︎) را بزنید و گزینه Add to Home Screen را انتخاب کنید.'
        : 'Tap Share ⬆︎ then "Add to Home Screen" for full-screen offline access.';
      banner.classList.remove('hidden');
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (!dismissed && !isStandalone) {
        titleEl.textContent = isFa() ? 'نصب اپلیکیشن ورژن' : 'Install Varzin App';
        subEl.textContent = isFa() ? 'برای اجرای آفلاین و تمام‌صفحه نصب کنید.' : 'Install for offline workouts & fast home-screen launch.';
        actionBtn.classList.remove('hidden');
        banner.classList.remove('hidden');
      }
    });

    actionBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      banner.classList.add('hidden');
    });

    dismissBtn.addEventListener('click', () => {
      localStorage.setItem('varzin_install_dismissed', '1');
      banner.classList.add('hidden');
    });
  }

  function renderExerciseSvg(slug) {
    const frames = featuredArt[slug];
    if (frames && frames.length) {
      const pathData = frames[artFrameIdx % frames.length];
      return `<svg viewBox="0 0 512 512" fill="none"><path d="${pathData}" fill="currentColor" stroke="currentColor" stroke-width="2"/></svg>`;
    }
    const ex = exercisesCatalog.find((e) => e.slug === slug);
    const muscle = ex ? ex.primaryMuscle : 'CHEST';
    return `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="14" r="6" stroke="currentColor" stroke-width="2.5"/>
      <path d="M18 28 L46 28 M24 28 L20 48 M40 28 L44 48 M12 24 L52 24" stroke="var(--peach)" stroke-width="3" stroke-linecap="round"/>
      <text x="32" y="59" text-anchor="middle" font-size="8" font-weight="800" fill="var(--muted)">${muscle}</text>
    </svg>`;
  }

  function computeScienceBundle() {
    const p = {
      sex: state.prefs.sex,
      ageYears: state.prefs.ageYears,
      weightKg: state.prefs.weightKg,
      heightCm: state.prefs.heightCm,
      bodyFatPct: state.prefs.bodyFatPct,
      activityTier: state.prefs.activityTier,
      experience: state.prefs.experience,
      goal: state.prefs.goal,
      preferredFormula: state.prefs.preferredFormula,
      medicalFlags: state.prefs.medicalFlags
    };
    const energy = S.calculateEnergyAndTargets(p, 0, state.bodyMetrics);
    const protEvals = S.evaluateProtocols(p, energy.targetDailyKcal);
    const activeEval = protEvals.find((e) => e.spec.id === state.prefs.protocolId) || protEvals[0];
    const macros = activeEval ? activeEval.macroPreview : S.calculateMacroTargets(p, energy.targetDailyKcal);
    const micros = S.calculateMicronutrientTargets(p);
    const plan = S.buildTrainingPlan(p, state.assessments, state.prefs.weeklyGoal);
    return { p, energy, protEvals, activeEval, macros, micros, plan };
  }

  function computeStreak() {
    const days = new Set(state.workouts.map((w) => w.date));
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 60; i++) {
      const ds = d.toISOString().slice(0, 10);
      if (days.has(ds)) streak++;
      else if (i > 0) break;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function startWorkout(title, slugs, deload = false) {
    const list = (slugs && slugs.length ? slugs : ['pull-up', 'barbell-bent-over-row', 'barbell-curl']).map((slug) => {
      const ex = exercisesCatalog.find((e) => e.slug === slug);
      const baseWeight = ex && ex.equipment === 'BODYWEIGHT' ? 0 : (deload ? 28 : 40);
      return {
        slug,
        name: ex ? ex.name : slug,
        sets: [
          { weightKg: baseWeight, reps: 10, kind: 'NORMAL', done: false },
          { weightKg: baseWeight, reps: 10, kind: 'NORMAL', done: false },
          { weightKg: baseWeight, reps: 10, kind: 'NORMAL', done: false }
        ]
      };
    });
    state.activeSession = {
      id: `ws_${Date.now()}`,
      title: deload ? `${title} (Deload 70%)` : title,
      startedAtMs: Date.now(),
      exercises: list
    };
    saveState();
    openSessionModal();
    render();
  }

  function render() {
    applyThemeAndLang();

    // Update bottom nav active state
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', !subRoute && btn.getAttribute('data-tab') === currentTab);
    });

    const activeBar = document.getElementById('active-session-bar');
    if (state.activeSession) {
      activeBar.classList.remove('hidden');
      document.getElementById('active-session-title').textContent = state.activeSession.title;
    } else {
      activeBar.classList.add('hidden');
    }

    const main = document.getElementById('main-content');
    if (subRoute) {
      if (subRoute === 'train') main.innerHTML = renderTrainView();
      else if (subRoute === 'nutrition') main.innerHTML = renderNutritionView();
      else if (subRoute === 'coach') main.innerHTML = renderCoachView();
      else if (subRoute === 'tools') main.innerHTML = renderToolsView();
      else if (subRoute === 'journal') main.innerHTML = renderJournalView();
      else if (subRoute === 'recovery') main.innerHTML = renderRecoveryView();
      else if (subRoute === 'settings') main.innerHTML = renderSettingsView();
      else if (subRoute.startsWith('exercise:')) main.innerHTML = renderExerciseDetailView(subRoute.slice(9));
    } else {
      if (currentTab === 'today') main.innerHTML = renderTodayView();
      else if (currentTab === 'progress') main.innerHTML = renderProgressView();
      else if (currentTab === 'library') main.innerHTML = renderLibraryView();
      else if (currentTab === 'profile') main.innerHTML = renderProfileView();
    }
    bindDynamicEvents();
  }

  function renderTodayView() {
    const bundle = computeScienceBundle();
    const today = todayStr();
    const streak = computeStreak();
    const dateLabel = new Date().toLocaleDateString(isFa() ? 'fa-IR' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    const dow = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
    const focusRoutine = state.routines[dow % state.routines.length];

    const weekAgo = Date.now() - 7 * 86400000;
    const weekWorkouts = state.workouts.filter((w) => w.finishedAtMs >= weekAgo);
    const weekVolume = weekWorkouts.reduce((s, w) => s + (w.totalVolumeKg || 0), 0);
    const weekSets = weekWorkouts.reduce((s, w) => s + (w.totalSets || 0), 0);
    const weekPrs = weekWorkouts.reduce((s, w) => s + (w.prsCount || 0), 0);

    const todayWater = state.waterLogs[today] || 0;
    const todayFoods = state.foodLogs[today] || [];
    const todayKcal = Math.round(todayFoods.reduce((s, f) => s + (f.calories || 0), 0));

    const dayLabels = isFa() ? ['د', 'س', 'چ', 'پ', 'ج', 'ش', 'ی'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const workoutDates = new Set(state.workouts.map((w) => w.date));
    const stripHtml = dayLabels.map((lbl, idx) => {
      const diff = idx - dow;
      const dt = new Date();
      dt.setDate(dt.getDate() + diff);
      const ds = dt.toISOString().slice(0, 10);
      const done = workoutDates.has(ds);
      const cls = done ? 'day-circle done' : (diff === 0 ? 'day-circle today' : 'day-circle');
      return `<div class="day-dot-col"><span class="eyebrow">${lbl}</span><div class="${cls}">${done ? '✓' : (diff === 0 ? '•' : '')}</div></div>`;
    }).join('');

    const recSlugs = ['barbell-bent-over-row', 'barbell-curl', 'squat', 'barbell-bench-press', 'romanian-deadlift'];
    const recCards = recSlugs.map((slug) => {
      const ex = exercisesCatalog.find((e) => e.slug === slug) || { slug, name: slug, equipment: 'BARBELL' };
      return `<div class="card card-interactive ex-mini-card" data-open-exercise="${slug}">
        <div class="ex-art-box">${renderExerciseSvg(slug)}</div>
        <strong style="font-size:13px;line-height:1.25">${ex.name}</strong>
        <span class="muted" style="font-size:11px">${ex.equipment}</span>
      </div>`;
    }).join('');

    return `
      <div class="row-between">
        <div>
          <div class="eyebrow">${t('nav_today')}</div>
          <h1 class="h1">${dateLabel}</h1>
        </div>
        <div class="row-gap">
          <button class="pill-btn small" data-action="toggle-lang" type="button">${isFa() ? 'EN' : 'فارسی'}</button>
          <span class="badge-pill">🔥 ${streak}</span>
          <button class="pill-btn small" data-nav="settings" type="button" aria-label="Settings">⚙</button>
        </div>
      </div>

      <div class="card hero-focus col-gap">
        <div class="row-between">
          <span class="eyebrow">${t('today_focus')}</span>
          <span class="badge-pill">${bundle.plan.periodization[isFa() ? 'fa' : 'en']}</span>
        </div>
        <h2 class="h1" style="text-transform:uppercase">${focusRoutine.name}</h2>
        <div class="muted">${focusRoutine.desc}</div>
        <div class="row-gap">
          <button class="pill-btn white-btn" style="flex:1" data-start-routine="${focusRoutine.id}" type="button">▶ ${t('start_workout')}</button>
          <button class="pill-btn" data-nav="train" type="button">${t('body_map')}</button>
        </div>
      </div>

      <div class="card">
        <div class="week-strip">${stripHtml}</div>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <h3 class="h3">${t('this_week')}</h3>
          <span class="badge-pill">${weekWorkouts.length}/${state.prefs.weeklyGoal} ${isFa() ? 'روز' : 'days'}</span>
        </div>
        <div class="bento-3">
          <div><div class="eyebrow">${t('volume')}</div><div class="metric-val mono">${formatVolume(weekVolume)}</div></div>
          <div><div class="eyebrow">${t('sets')}</div><div class="metric-val mono">${weekSets}</div></div>
          <div><div class="eyebrow">${t('prs')}</div><div class="metric-val mono">${weekPrs}</div></div>
        </div>
      </div>

      <div class="card card-interactive col-gap" data-nav="coach" style="border-color: rgba(217,161,132,0.45)">
        <div class="row-between">
          <div>
            <span class="badge-pill good">${isFa() ? 'موتور علمی فعال' : 'SCIENCE ENGINE'}</span>
            <h3 class="h2" style="margin-top:6px">${t('smart_coach')}</h3>
          </div>
          <div style="text-align:end">
            <div class="metric-val mono" style="color:var(--peach)">${bundle.energy.targetDailyKcal}</div>
            <div class="muted">kcal/day</div>
          </div>
        </div>
        <div class="muted">${isFa() ? 'پروتئین هدف' : 'Protein'}: ${bundle.macros.proteinG}g · ${isFa() ? 'کربوهیدرات' : 'Carbs'}: ${bundle.macros.carbsG}g · ${isFa() ? 'چربی' : 'Fat'}: ${bundle.macros.totalFatG}g · ${bundle.activeEval ? bundle.activeEval.spec[isFa() ? 'titleFa' : 'titleEn'] : ''}</div>
      </div>

      <div class="bento-3">
        <div class="card card-interactive col-gap" data-nav="train">
          <h3 class="h3">${t('routines')}</h3>
          <span class="muted">${state.routines.length} ${isFa() ? 'برنامه' : 'routines'}</span>
        </div>
        <div class="card card-interactive col-gap" data-nav="tools">
          <h3 class="h3">${t('tools')}</h3>
          <span class="muted">1RM · Plates · TDEE</span>
        </div>
        <div class="card card-interactive col-gap" data-nav="journal">
          <h3 class="h3">${t('journal')}</h3>
          <span class="muted">${state.journal.length} ${isFa() ? 'یادداشت' : 'notes'}</span>
        </div>
      </div>

      <div class="card card-interactive col-gap" data-nav="nutrition">
        <div class="row-between">
          <div>
            <h3 class="h2">${t('nutrition')}</h3>
            <span class="muted">${todayKcal} / ${bundle.energy.targetDailyKcal} kcal · 💧 ${todayWater} / ${bundle.macros.waterMl} ml</span>
          </div>
          <button class="pill-btn small" data-action="quick-water" type="button">+250 ml 💧</button>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.round((todayKcal / Math.max(1, bundle.energy.targetDailyKcal)) * 100))}%"></div></div>
      </div>

      <div class="bento-2">
        <div class="card card-interactive col-gap" data-nav="recovery">
          <div class="row-between"><h3 class="h3">${t('recovery')}</h3><span class="badge-pill beta">BETA</span></div>
          <span class="muted">${state.recovery.length} ${isFa() ? 'جلسه' : 'sessions logged'}</span>
        </div>
        <div class="card card-interactive col-gap" data-action="quick-weight">
          <h3 class="h3">${isFa() ? 'وزن بدن' : 'Body Weight'}</h3>
          <span class="metric-val mono">${formatWeight(state.prefs.weightKg)}</span>
        </div>
      </div>

      <div class="row-between">
        <h3 class="h2">${t('recommended')}</h3>
        <button class="pill-btn small" data-tab-jump="library" type="button">${isFa() ? 'همه' : 'See all'} (${exercisesCatalog.length})</button>
      </div>
      <div class="h-scroll">${recCards}</div>

      <div class="card col-gap">
        <div class="row-between">
          <h3 class="h3">${t('activity')}</h3>
          <button class="pill-btn small" data-tab-jump="progress" type="button">${isFa() ? 'جزئیات' : 'See all'}</button>
        </div>
        ${renderHeatmapHtml()}
      </div>
    `;
  }

  function renderHeatmapHtml() {
    const counts = {};
    state.workouts.forEach((w) => { counts[w.date] = (counts[w.date] || 0) + 1; });
    const cols = [];
    const today = new Date();
    for (let w = 15; w >= 0; w--) {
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
    return `<div class="heatmap-grid">${cols.join('')}</div>`;
  }

  function renderTrainView() {
    const frontRegions = [
      { id: 'CHEST', label: 'Chest', d: 'M85,55 L115,55 L122,78 L78,78 Z' },
      { id: 'SHOULDERS', label: 'Shoulders', d: 'M62,55 L78,52 L78,72 L58,72 Z M122,52 L138,55 L142,72 L122,72 Z' },
      { id: 'BICEPS', label: 'Biceps', d: 'M56,74 L74,74 L70,104 L52,102 Z M126,74 L144,74 L148,102 L130,104 Z' },
      { id: 'FOREARMS', label: 'Forearms', d: 'M50,106 L68,106 L62,135 L46,133 Z M132,106 L150,106 L154,133 L138,135 Z' },
      { id: 'CORE', label: 'Core', d: 'M82,80 L118,80 L114,126 L86,126 Z' },
      { id: 'QUADS', label: 'Quads', d: 'M76,132 L98,132 L95,186 L74,184 Z M102,132 L124,132 L126,184 L105,186 Z' }
    ];
    const backRegions = [
      { id: 'BACK', label: 'Back', d: 'M76,52 L124,52 L116,104 L84,104 Z' },
      { id: 'TRICEPS', label: 'Triceps', d: 'M56,70 L74,70 L70,104 L54,102 Z M126,70 L144,70 L146,102 L130,104 Z' },
      { id: 'GLUTES', label: 'Glutes', d: 'M78,108 L122,108 L124,138 L76,138 Z' },
      { id: 'HAMSTRINGS', label: 'Hamstrings', d: 'M76,142 L98,142 L95,184 L74,182 Z M102,142 L124,142 L126,182 L105,184 Z' },
      { id: 'CALVES', label: 'Calves', d: 'M74,188 L95,188 L92,226 L76,226 Z M105,188 L126,188 L124,226 L108,226 Z' }
    ];
    const regions = bodyMapSide === 'front' ? frontRegions : backRegions;
    const svgHtml = `<svg class="body-map-svg" viewBox="0 0 200 240">
      <circle cx="100" cy="26" r="16" fill="var(--card-elevated)" stroke="var(--border)" stroke-width="2"/>
      ${regions.map((r) => `<path class="muscle-region ${selectedMuscles.has(r.id) ? 'selected' : ''}" d="${r.d}" data-toggle-muscle="${r.id}"><title>${r.label}</title></path>`).join('')}
    </svg>`;

    const matched = selectedMuscles.size
      ? exercisesCatalog.filter((e) => selectedMuscles.has(e.primaryMuscle)).slice(0, 6)
      : [];

    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${t('nav_today')}</button>
        <h2 class="h2">${t('body_map')} &amp; ${t('routines')}</h2>
        <span></span>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <h3 class="h3">${isFa() ? 'عضلات را انتخاب کنید' : 'Tap Muscles to Build Workout'}</h3>
          <div class="chip-row">
            <button class="chip ${bodyMapSide === 'front' ? 'active' : ''}" data-bodyside="front" type="button">${isFa() ? 'جلو' : 'Front'}</button>
            <button class="chip ${bodyMapSide === 'back' ? 'active' : ''}" data-bodyside="back" type="button">${isFa() ? 'پشت' : 'Back'}</button>
          </div>
        </div>
        ${svgHtml}
        <div class="chip-row">${Array.from(selectedMuscles).map((m) => `<span class="badge-pill good">${m}</span>`).join('') || `<span class="muted">${isFa() ? 'هیچ عضله‌ای انتخاب نشده' : 'No muscles selected yet'}</span>`}</div>
        ${matched.length ? `<button class="pill-btn peach-btn full" data-start-muscles="1" type="button">▶ ${isFa() ? 'شروع تمرین عضلات انتخابی' : 'Start Targeted Workout'} (${matched.length})</button>` : ''}
      </div>

      <h3 class="h2">${t('routines')}</h3>
      ${state.routines.map((r) => `
        <div class="card col-gap">
          <div class="row-between">
            <div><h3 class="h3">${r.name}</h3><div class="muted">${r.desc}</div></div>
            <span class="badge-pill">${r.slugs.length} ex</span>
          </div>
          <div class="row-gap">
            <button class="pill-btn peach-btn" style="flex:1" data-start-routine="${r.id}" type="button">▶ ${t('start_workout')}</button>
            <button class="pill-btn small" data-start-deload="${r.id}" type="button">70% Deload</button>
          </div>
        </div>
      `).join('')}
    `;
  }

  function renderLibraryView() {
    const muscles = ['ALL', 'CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CORE', 'CALVES', 'CARDIO'];
    const filtered = exercisesCatalog.filter((ex) => {
      if (libMuscle !== 'ALL' && ex.primaryMuscle !== libMuscle) return false;
      if (libEq !== 'ALL' && ex.equipment !== libEq) return false;
      if (libQuery.trim() && !ex.name.toLowerCase().includes(libQuery.trim().toLowerCase())) return false;
      return true;
    }).slice(0, 60);

    return `
      <div class="row-between">
        <h1 class="h1">${t('library')}</h1>
        <span class="badge-pill">${exercisesCatalog.length}</span>
      </div>
      <input class="input" id="lib-search-input" placeholder="${isFa() ? 'جستجوی حرکت...' : 'Search 470+ exercises...'}" value="${libQuery}" />
      <div class="h-scroll">
        ${muscles.map((m) => `<button class="chip ${libMuscle === m ? 'active' : ''}" data-lib-muscle="${m}" type="button">${m}</button>`).join('')}
      </div>
      <div class="col-gap">
        ${filtered.map((ex) => `
          <div class="card card-interactive row-between" data-open-exercise="${ex.slug}">
            <div class="row-gap">
              <div class="ex-art-box" style="width:54px;height:54px;flex-shrink:0">${renderExerciseSvg(ex.slug)}</div>
              <div>
                <h3 class="h3">${ex.name}</h3>
                <div class="muted">${ex.primaryMuscle} · ${ex.equipment} · ${ex.difficulty}</div>
              </div>
            </div>
            <span class="muted">›</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderExerciseDetailView(slug) {
    const ex = exercisesCatalog.find((e) => e.slug === slug) || { slug, name: slug, primaryMuscle: 'CHEST', secondaryMuscles: [], equipment: 'BARBELL', difficulty: 'INTERMEDIATE' };
    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${isFa() ? 'بازگشت' : 'Back'}</button>
        <span class="badge-pill">${ex.difficulty}</span>
      </div>
      <div class="card col-gap" style="align-items:center;text-align:center">
        <div class="ex-art-box" style="width:200px;height:200px">${renderExerciseSvg(ex.slug)}</div>
        <h1 class="h2">${ex.name}</h1>
        <div class="chip-row">
          <span class="badge-pill good">${ex.primaryMuscle}</span>
          ${(ex.secondaryMuscles || []).map((m) => `<span class="badge-pill">${m}</span>`).join('')}
          <span class="badge-pill">${ex.equipment}</span>
        </div>
        <button class="pill-btn peach-btn full" data-start-single="${ex.slug}" type="button">▶ ${isFa() ? 'شروع تمرین با این حرکت' : 'Start Session with Exercise'}</button>
      </div>
    `;
  }

  function renderNutritionView() {
    const bundle = computeScienceBundle();
    const today = todayStr();
    const logs = state.foodLogs[today] || [];
    const totals = logs.reduce((a, f) => ({
      kcal: a.kcal + (f.calories || 0),
      p: a.p + (f.proteinG || 0),
      c: a.c + (f.carbsG || 0),
      fat: a.fat + (f.totalFatG || 0)
    }), { kcal: 0, p: 0, c: 0, fat: 0 });
    const water = state.waterLogs[today] || 0;

    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${t('nav_today')}</button>
        <h2 class="h2">${t('nutrition')}</h2>
        <button class="pill-btn small" data-nav="coach" type="button">🧬 Coach</button>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <div>
            <div class="eyebrow">${isFa() ? 'انرژی روزانه' : 'DAILY ENERGY'}</div>
            <div class="h1 mono">${Math.round(totals.kcal)} <span class="muted">/ ${bundle.energy.targetDailyKcal} kcal</span></div>
          </div>
          <span class="badge-pill good">${bundle.activeEval ? bundle.activeEval.spec[isFa() ? 'titleFa' : 'titleEn'] : ''}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.round((totals.kcal / Math.max(1, bundle.energy.targetDailyKcal)) * 100))}%"></div></div>
        <div class="bento-3">
          <div><div class="eyebrow">${isFa() ? 'پروتئین' : 'Protein'}</div><div class="h3 mono">${Math.round(totals.p)}/${bundle.macros.proteinG}g</div></div>
          <div><div class="eyebrow">${isFa() ? 'کربوهیدرات' : 'Carbs'}</div><div class="h3 mono">${Math.round(totals.c)}/${bundle.macros.carbsG}g</div></div>
          <div><div class="eyebrow">${isFa() ? 'چربی' : 'Fat'}</div><div class="h3 mono">${Math.round(totals.fat)}/${bundle.macros.totalFatG}g</div></div>
        </div>
      </div>

      <div class="card row-between">
        <div>
          <h3 class="h3">💧 ${isFa() ? 'آبرسانی امروز' : 'Hydration'}</h3>
          <div class="muted mono">${water} / ${bundle.macros.waterMl} ml</div>
        </div>
        <div class="row-gap">
          <button class="pill-btn small" data-action="quick-water" type="button">+250 ml</button>
          <button class="pill-btn small" data-action="quick-water-500" type="button">+500 ml</button>
        </div>
      </div>

      <div class="row-between">
        <h3 class="h2">${isFa() ? 'افزودن غذای ایرانی / بین‌المللی' : 'Log Food (Iranian & Global)'}</h3>
      </div>
      <div class="col-gap">
        ${foodsCatalog.slice(0, 14).map((f) => `
          <div class="card row-between">
            <div>
              <h3 class="h3">${isFa() ? f.nameFa : f.nameEn}</h3>
              <div class="muted">${Math.round(f.per100g.calories || 0)} kcal · P ${Math.round(f.per100g.proteinG || 0)}g / 100g</div>
            </div>
            <button class="pill-btn small peach-btn" data-log-food="${f.id}" type="button">+ ${isFa() ? 'ثبت' : 'Log'}</button>
          </div>
        `).join('')}
      </div>

      ${logs.length ? `
        <h3 class="h2">${isFa() ? 'ثبت‌شده‌های امروز' : "Today's Log"}</h3>
        ${logs.map((l, i) => `
          <div class="card row-between">
            <div><strong>${l.name}</strong><div class="muted">${Math.round(l.calories)} kcal · P ${Math.round(l.proteinG)}g (${l.grams}g)</div></div>
            <button class="pill-btn small" data-del-food="${i}" type="button">✕</button>
          </div>
        `).join('')}
      ` : ''}
    `;
  }

  function renderCoachView() {
    const bundle = computeScienceBundle();
    const tabs = [
      { id: 'overview', en: 'Overview', fa: 'نمای کلی' },
      { id: 'assess', en: 'Assessments', fa: 'ارزیابی بدنی' },
      { id: 'nutrition', en: 'Energy & Micros', fa: 'انرژی و ریزمغذی' },
      { id: 'protocols', en: 'Protocols', fa: 'رژیم‌ها' },
      { id: 'foods', en: 'Recipe Lab', fa: 'آزمایشگاه غذا' },
      { id: 'audit', en: 'Audit Trail', fa: 'منطق تصمیم' }
    ];

    let body = '';
    if (coachTab === 'overview') {
      body = `
        <div class="card col-gap">
          <div class="row-between"><h3 class="h2">${isFa() ? 'پروفایل علمی ورزشکار' : 'Athlete Science Summary'}</h3><span class="badge-pill good">${bundle.energy.formulaUsed}</span></div>
          <div class="bento-3">
            <div><div class="eyebrow">BMR</div><div class="metric-val mono">${bundle.energy.bmrKcal}</div></div>
            <div><div class="eyebrow">TDEE</div><div class="metric-val mono">${bundle.energy.effectiveTdeeKcal}</div></div>
            <div><div class="eyebrow">${isFa() ? 'هدف روزانه' : 'Target'}</div><div class="metric-val mono" style="color:var(--peach)">${bundle.energy.targetDailyKcal}</div></div>
          </div>
          <div class="muted">${isFa() ? bundle.energy.explanationFa : bundle.energy.explanationEn}</div>
        </div>
        <div class="card col-gap">
          <h3 class="h3">${isFa() ? 'برنامه تمرینی شخصی‌سازی‌شده' : 'Personalized Periodization Plan'}</h3>
          <div class="muted">${bundle.plan.periodization[isFa() ? 'fa' : 'en']} · ${bundle.plan.daysPerWeek} ${isFa() ? 'روز/هفته' : 'days/wk'} · ${bundle.plan.weeklySets} sets/muscle</div>
          ${(isFa() ? bundle.plan.adaptationsFa : bundle.plan.adaptationsEn).map((a) => `<div class="badge-pill">${a}</div>`).join('')}
          ${bundle.plan.schedule.map((d) => `
            <div class="row-between" style="padding:8px 0;border-top:1px solid var(--border)">
              <div><strong>Day ${d.dayNumber}: ${isFa() ? d.focusFa : d.focusEn}</strong><div class="muted">${d.repRange} · ${d.rpe}</div></div>
              <button class="pill-btn small peach-btn" data-start-plan-day="${d.dayNumber - 1}" type="button">▶</button>
            </div>
          `).join('')}
        </div>
      `;
    } else if (coachTab === 'assess') {
      body = `
        <div class="card col-gap">
          <h3 class="h3">${isFa() ? 'ثبت آزمون آمادگی جسمانی' : 'Log Fitness Assessment'}</h3>
          <label class="field-label">${isFa() ? 'انتخاب آزمون' : 'Assessment Protocol'}</label>
          <select id="assess-type">
            ${S.FITNESS_TESTS.map((ft) => `<option value="${ft.type}">${isFa() ? ft.titleFa : ft.titleEn} (${ft.unit})</option>`).join('')}
          </select>
          <label class="field-label">${isFa() ? 'مقدار ثبت‌شده' : 'Measured Result'}</label>
          <input class="input" id="assess-val" type="number" step="0.1" placeholder="e.g. 28" />
          <button class="pill-btn peach-btn full" id="assess-save-btn" type="button">${isFa() ? 'تحلیل و ذخیره' : 'Evaluate & Save'}</button>
        </div>
        ${state.assessments.map((a) => `
          <div class="card col-gap">
            <div class="row-between"><strong>${a.type}</strong><span class="badge-pill good">${a.tier} · ${a.derivedLabelEn}</span></div>
            <div class="muted">${isFa() ? a.implicationFa : a.implicationEn}</div>
          </div>
        `).join('')}
      `;
    } else if (coachTab === 'nutrition') {
      body = `
        <div class="card col-gap">
          <h3 class="h3">${isFa() ? 'درشت‌مغذی‌ها و فیبر' : 'Daily Macro Breakdown'}</h3>
          <div class="bento-2">
            <div><span class="eyebrow">Protein</span><div class="h2 mono">${bundle.macros.proteinG}g</div></div>
            <div><span class="eyebrow">Carbs</span><div class="h2 mono">${bundle.macros.carbsG}g</div></div>
            <div><span class="eyebrow">Total Fat (Sat ≤${bundle.macros.maxSaturatedFatG}g)</span><div class="h2 mono">${bundle.macros.totalFatG}g</div></div>
            <div><span class="eyebrow">Fiber · Water</span><div class="h2 mono">${bundle.macros.fiberG}g · ${bundle.macros.waterMl}ml</div></div>
          </div>
        </div>
        <div class="card col-gap">
          <h3 class="h3">${isFa() ? 'اهداف علمی ریزمغذی‌ها (DRI / AI)' : 'Micronutrient Targets (DRI / AI)'}</h3>
          ${bundle.micros.map((m) => `
            <div class="row-between" style="padding:4px 0;border-bottom:1px solid var(--border)">
              <span>${isFa() ? m.nameFa : m.nameEn}</span>
              <span class="mono muted">${m.target} ${m.unit}${m.ul ? ` (UL ${m.ul})` : ''}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (coachTab === 'protocols') {
      body = bundle.protEvals.map((ev) => {
        const badgeCls = ev.status === 'RECOMMENDED' ? 'good' : (ev.status === 'CONTRAINDICATED' || ev.status === 'EDUCATIONAL_WARNING' ? 'bad' : 'warn');
        const active = state.prefs.protocolId === ev.spec.id;
        return `<div class="card col-gap" style="${active ? 'border-color:var(--peach)' : ''}">
          <div class="row-between">
            <h3 class="h3">${isFa() ? ev.spec.titleFa : ev.spec.titleEn}</h3>
            <span class="badge-pill ${badgeCls}">${ev.spec.selectable ? `${ev.fitScore}/100` : 'WARNING'}</span>
          </div>
          <div class="muted">${isFa() ? ev.spec.objectiveFa : ev.spec.objectiveEn}</div>
          <div class="muted" style="font-size:12px">${isFa() ? ev.spec.macroRuleFa : ev.spec.macroRuleEn}</div>
          <div class="muted" style="font-size:12px">${isFa() ? ev.reasonsFa[0] : ev.reasonsEn[0]}</div>
          ${ev.spec.selectable && ev.status !== 'CONTRAINDICATED'
            ? `<button class="pill-btn small ${active ? 'peach-btn' : ''}" data-select-protocol="${ev.spec.id}" type="button">${active ? (isFa() ? 'فعال' : 'Active Protocol') : (isFa() ? 'انتخاب پروتکل' : 'Activate Protocol')}</button>`
            : `<span class="badge-pill bad">${ev.spec.selectable ? (isFa() ? 'منع پزشکی' : 'Contraindicated') : (isFa() ? 'غیرقابل انتخاب — صرفاً هشدار علمی' : 'Educational Warning Only')}</span>`}
        </div>`;
      }).join('');
    } else if (coachTab === 'foods') {
      const recipeSummary = S.calculateRecipeNutrition(activeRecipeIngredients, 1);
      body = `
        <div class="card col-gap">
          <h3 class="h3">${isFa() ? 'محاسبه‌گر ترکیب غذا و دستور پخت' : 'Live Recipe Nutrition Builder'}</h3>
          <div class="bento-3">
            <div><span class="eyebrow">kcal</span><div class="h2 mono">${Math.round(recipeSummary.totalNutrients.calories || 0)}</div></div>
            <div><span class="eyebrow">Protein</span><div class="h2 mono">${Math.round(recipeSummary.totalNutrients.proteinG || 0)}g</div></div>
            <div><span class="eyebrow">Carbs / Fat</span><div class="h2 mono">${Math.round(recipeSummary.totalNutrients.carbsG || 0)}/${Math.round(recipeSummary.totalNutrients.totalFatG || 0)}g</div></div>
          </div>
          <div class="row-gap">
            <select id="recipe-food-select" style="flex:1">
              ${foodsCatalog.map((f) => `<option value="${f.id}">${isFa() ? f.nameFa : f.nameEn}</option>`).join('')}
            </select>
            <input class="input" id="recipe-grams" type="number" value="150" style="width:88px" />
            <button class="pill-btn small peach-btn" id="recipe-add-ing" type="button">+</button>
          </div>
          ${activeRecipeIngredients.map((ing, i) => `
            <div class="row-between"><span class="muted">${isFa() ? ing.food.nameFa : ing.food.nameEn} (${ing.grams}g)</span><button class="pill-btn small" data-rm-ing="${i}" type="button">✕</button></div>
          `).join('')}
        </div>
      `;
    } else {
      body = `
        <div class="card col-gap">
          <h3 class="h3">${isFa() ? 'شفافیت کامل فرمول‌ها و تصمیم‌گیری' : 'Transparent Decision Audit Trail'}</h3>
          <div class="muted"><strong>1. BMR &amp; Energy:</strong> ${isFa() ? bundle.energy.explanationFa : bundle.energy.explanationEn}</div>
          <div class="muted"><strong>2. Citation:</strong> ${bundle.energy.formulaCitation}</div>
          <div class="muted"><strong>3. Safety Guardrail:</strong> Minimum floor ${bundle.energy.safetyFloorKcal} kcal/day · No universal -500/-1000 deficit · Medical flags screened: ${state.prefs.medicalFlags.join(', ') || 'None'}.</div>
          <div class="muted"><strong>4. Periodization:</strong> ${bundle.plan.periodization[isFa() ? 'fa' : 'en']} (${bundle.plan.weeklySets} sets/muscle/wk).</div>
        </div>
      `;
    }

    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${t('nav_today')}</button>
        <h2 class="h2">${t('smart_coach')}</h2>
        <button class="pill-btn small" data-action="toggle-lang" type="button">${isFa() ? 'EN' : 'فارسی'}</button>
      </div>
      <div class="h-scroll">
        ${tabs.map((tb) => `<button class="chip ${coachTab === tb.id ? 'active' : ''}" data-coach-tab="${tb.id}" type="button">${isFa() ? tb.fa : tb.en}</button>`).join('')}
      </div>
      ${body}
    `;
  }

  function renderToolsView() {
    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${t('nav_today')}</button>
        <h2 class="h2">${t('tools')}</h2>
        <span></span>
      </div>
      <div class="card col-gap">
        <h3 class="h3">1RM Estimator (Epley)</h3>
        <div class="bento-2">
          <div><label class="field-label">Weight (kg)</label><input class="input" id="calc-w" type="number" value="80" /></div>
          <div><label class="field-label">Reps</label><input class="input" id="calc-r" type="number" value="6" /></div>
        </div>
        <div class="h2 mono" id="calc-1rm-out" style="color:var(--peach)">96.0 kg Est. 1RM</div>
      </div>
      <div class="card col-gap">
        <h3 class="h3">Barbell Plate Calculator (20 kg Bar)</h3>
        <label class="field-label">Target Weight (kg)</label>
        <input class="input" id="calc-plate-w" type="number" value="100" step="2.5" />
        <div class="muted mono" id="calc-plate-out">Per side: 20kg ×2</div>
      </div>
    `;
  }

  function renderJournalView() {
    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${t('nav_today')}</button>
        <h2 class="h2">${t('journal')}</h2>
        <span></span>
      </div>
      <div class="card col-gap">
        <textarea id="journal-input" rows="3" placeholder="${isFa() ? 'حس تمرین، خواب، ریکاوری...' : 'How did training feel today?'}"></textarea>
        <button class="pill-btn peach-btn full" id="journal-save-btn" type="button">${isFa() ? 'ذخیره یادداشت' : 'Save Note'}</button>
      </div>
      ${state.journal.map((j, idx) => `
        <div class="card row-between">
          <div><div class="eyebrow">${j.date}</div><div>${j.text}</div></div>
          <button class="pill-btn small" data-del-journal="${idx}" type="button">✕</button>
        </div>
      `).join('')}
    `;
  }

  function renderRecoveryView() {
    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${t('nav_today')}</button>
        <h2 class="h2">${t('recovery')}</h2>
        <span class="badge-pill beta">BETA</span>
      </div>
      <div class="card col-gap">
        <div class="bento-2">
          <button class="pill-btn" data-log-recovery="Sauna (15 min)" type="button">🔥 Sauna 15m</button>
          <button class="pill-btn" data-log-recovery="Cold Plunge (3 min)" type="button">❄ Cold Plunge 3m</button>
          <button class="pill-btn" data-log-recovery="Contrast Therapy" type="button">⚡ Contrast</button>
          <button class="pill-btn" data-log-recovery="Box Breathing (5 min)" type="button">🌬 Breathing 5m</button>
        </div>
      </div>
      ${state.recovery.map((r) => `<div class="card row-between"><strong>${r.kind}</strong><span class="muted">${r.date}</span></div>`).join('')}
    `;
  }

  function renderProgressView() {
    const totalVol = state.workouts.reduce((s, w) => s + (w.totalVolumeKg || 0), 0);
    const totalSets = state.workouts.reduce((s, w) => s + (w.totalSets || 0), 0);
    return `
      <h1 class="h1">${t('progress')}</h1>
      <div class="card col-gap">
        <div class="bento-3">
          <div><div class="eyebrow">${isFa() ? 'تمرینات' : 'Workouts'}</div><div class="metric-val mono">${state.workouts.length}</div></div>
          <div><div class="eyebrow">${t('sets')}</div><div class="metric-val mono">${totalSets}</div></div>
          <div><div class="eyebrow">${t('volume')}</div><div class="metric-val mono">${formatVolume(totalVol)}</div></div>
        </div>
      </div>
      <div class="card col-gap">
        <h3 class="h3">${t('activity')}</h3>
        ${renderHeatmapHtml()}
      </div>
      <h3 class="h2">${isFa() ? 'تاریخچه تمرینات' : 'Workout History'}</h3>
      ${state.workouts.length ? state.workouts.slice().reverse().map((w) => `
        <div class="card row-between">
          <div><strong>${w.title}</strong><div class="muted">${w.date} · ${w.totalSets} sets · ${formatVolume(w.totalVolumeKg)}</div></div>
          <span class="badge-pill good">✓</span>
        </div>
      `).join('') : `<div class="card muted">${isFa() ? 'هنوز تمرینی ثبت نشده است.' : 'No workouts logged yet. Tap ▶ below to begin.'}</div>`}
    `;
  }

  function renderProfileView() {
    const p = state.prefs;
    return `
      <div class="row-between">
        <h1 class="h1">${t('profile')}</h1>
        <button class="pill-btn small" data-nav="settings" type="button">⚙ ${t('settings')}</button>
      </div>
      <div class="card col-gap">
        <div class="row-between">
          <div><h2 class="h2">${p.displayName}</h2><div class="muted">@${p.username} · ${p.sex} · ${p.ageYears}y · ${p.heightCm} cm · ${formatWeight(p.weightKg)}</div></div>
          <button class="pill-btn small peach-btn" data-nav="coach" type="button">🧬 Coach</button>
        </div>
      </div>
      <div class="card col-gap">
        <h3 class="h3">${isFa() ? 'تنظیمات علمی ورزشکار' : 'Athlete Biometrics & Goal'}</h3>
        <div class="bento-2">
          <div><label class="field-label">${isFa() ? 'وزن (کیلوگرم)' : 'Weight (kg)'}</label><input class="input" id="prof-weight" type="number" value="${p.weightKg}" /></div>
          <div><label class="field-label">${isFa() ? 'قد (سانتی‌متر)' : 'Height (cm)'}</label><input class="input" id="prof-height" type="number" value="${p.heightCm}" /></div>
          <div><label class="field-label">${isFa() ? 'سن' : 'Age'}</label><input class="input" id="prof-age" type="number" value="${p.ageYears}" /></div>
          <div><label class="field-label">${isFa() ? 'جنسیت' : 'Sex'}</label><select id="prof-sex"><option value="MALE" ${p.sex === 'MALE' ? 'selected' : ''}>Male</option><option value="FEMALE" ${p.sex === 'FEMALE' ? 'selected' : ''}>Female</option></select></div>
        </div>
        <label class="field-label">${isFa() ? 'هدف تمرینی' : 'Goal'}</label>
        <select id="prof-goal">
          ${Object.keys(S.GOALS).map((g) => `<option value="${g}" ${p.goal === g ? 'selected' : ''}>${isFa() ? S.GOALS[g].labelFa : S.GOALS[g].labelEn}</option>`).join('')}
        </select>
        <label class="field-label">${isFa() ? 'سطح فعالیت' : 'Activity Tier'}</label>
        <select id="prof-activity">
          ${Object.keys(S.ACTIVITY_TIERS).map((a) => `<option value="${a}" ${p.activityTier === a ? 'selected' : ''}>${isFa() ? S.ACTIVITY_TIERS[a].labelFa : S.ACTIVITY_TIERS[a].labelEn}</option>`).join('')}
        </select>
        <button class="pill-btn peach-btn full" id="prof-save-btn" type="button">${isFa() ? 'بروزرسانی و محاسبه مجدد' : 'Save & Recalculate'}</button>
      </div>
    `;
  }

  function renderSettingsView() {
    const p = state.prefs;
    return `
      <div class="row-between">
        <button class="pill-btn small" data-back="1" type="button">← ${t('profile')}</button>
        <h2 class="h2">${t('settings')}</h2>
        <span></span>
      </div>
      <div class="card col-gap">
        <div class="row-between"><span>${isFa() ? 'تم برنامه' : 'Theme'}</span><button class="pill-btn small" data-action="toggle-theme" type="button">${p.theme === 'dark' ? 'Dark Obsidian' : 'Light Ivory'}</button></div>
        <div class="row-between"><span>${isFa() ? 'زبان برنامه' : 'Language'}</span><button class="pill-btn small" data-action="toggle-lang" type="button">${isFa() ? 'فارسی (RTL)' : 'English'}</button></div>
        <div class="row-between"><span>${isFa() ? 'واحد وزن' : 'Weight Unit'}</span><button class="pill-btn small" data-action="toggle-unit" type="button">${p.unit.toUpperCase()}</button></div>
        <div class="row-between"><span>${isFa() ? 'بارش برف زمستانی' : 'Winter Snowfall'}</span><button class="pill-btn small" data-action="toggle-snow" type="button">${p.snow ? 'ON' : 'OFF'}</button></div>
      </div>
      <div class="card col-gap">
        <h3 class="h3">${isFa() ? 'نصب روی آیفون و پشتیبان‌گیری آفلاین' : 'iOS Install & Offline Backup'}</h3>
        <div class="muted">${isFa() ? 'در مرورگر Safari آیفون دکمه Share (⬆︎) را بزنید و Add to Home Screen را انتخاب کنید.' : 'On iPhone/iPad Safari: tap Share (⬆︎) → Add to Home Screen for full-screen standalone PWA mode.'}</div>
        <div class="bento-2">
          <button class="pill-btn" id="export-json-btn" type="button">Export JSON</button>
          <button class="pill-btn" id="export-csv-btn" type="button">Export CSV</button>
        </div>
        <label class="pill-btn full" style="cursor:pointer">Import JSON Backup<input type="file" id="import-json-input" accept="application/json" style="display:none" /></label>
        <button class="pill-btn danger-btn full" id="wipe-data-btn" type="button">${isFa() ? 'حذف همه داده‌های محلی' : 'Reset Local Data'}</button>
      </div>
    `;
  }

  function openSessionModal() {
    if (!state.activeSession) return;
    const backdrop = document.getElementById('modal-backdrop');
    const sheet = document.getElementById('modal-sheet');
    backdrop.classList.remove('hidden');

    const s = state.activeSession;
    const elapsedSec = Math.floor((Date.now() - s.startedAtMs) / 1000);
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');

    sheet.innerHTML = `
      <div class="row-between">
        <div>
          <div class="eyebrow">LIVE WORKOUT · <span class="mono">${mm}:${ss}</span></div>
          <h2 class="h2">${s.title}</h2>
        </div>
        <button class="icon-close-btn" id="close-session-modal" type="button">✕</button>
      </div>
      ${restTimerSec > 0 ? `
        <div class="card row-between" style="border-color:var(--peach)">
          <div><div class="eyebrow">REST TIMER</div><div class="h2 mono">${restTimerSec}s</div></div>
          <div class="row-gap">
            <button class="pill-btn small" id="rest-plus-15" type="button">+15s</button>
            <button class="pill-btn small" id="rest-skip" type="button">Skip</button>
          </div>
        </div>
      ` : ''}
      ${s.exercises.map((ex, ei) => `
        <div class="card col-gap">
          <div class="row-between"><strong>${ex.name}</strong><button class="pill-btn small" data-add-set="${ei}" type="button">+ Set</button></div>
          ${ex.sets.map((st, si) => `
            <div class="set-row">
              <span class="badge-pill" style="justify-content:center">${si + 1}</span>
              <input class="input" type="number" step="0.5" value="${st.weightKg}" data-set-w="${ei}:${si}" aria-label="Weight" />
              <input class="input" type="number" value="${st.reps}" data-set-r="${ei}:${si}" aria-label="Reps" />
              <button class="pill-btn small ${st.done ? 'sage-btn' : ''}" data-toggle-set="${ei}:${si}" type="button">${st.done ? '✓' : '○'}</button>
              <button class="pill-btn small" data-del-set="${ei}:${si}" type="button">✕</button>
            </div>
          `).join('')}
        </div>
      `).join('')}
      <div class="row-gap">
        <button class="pill-btn danger-btn" id="discard-session-btn" type="button">Discard</button>
        <button class="pill-btn peach-btn" style="flex:1" id="finish-session-btn" type="button">Finish &amp; Save</button>
      </div>
    `;

    sheet.querySelector('#close-session-modal').onclick = () => backdrop.classList.add('hidden');
    const restPlus = sheet.querySelector('#rest-plus-15');
    if (restPlus) restPlus.onclick = () => { restTimerSec += 15; openSessionModal(); };
    const restSkip = sheet.querySelector('#rest-skip');
    if (restSkip) restSkip.onclick = () => { restTimerSec = 0; openSessionModal(); };

    sheet.querySelectorAll('[data-add-set]').forEach((btn) => {
      btn.onclick = () => {
        const ei = Number(btn.getAttribute('data-add-set'));
        const prev = s.exercises[ei].sets[s.exercises[ei].sets.length - 1] || { weightKg: 20, reps: 10 };
        s.exercises[ei].sets.push({ weightKg: prev.weightKg, reps: prev.reps, kind: 'NORMAL', done: false });
        saveState();
        openSessionModal();
      };
    });
    sheet.querySelectorAll('[data-set-w]').forEach((inp) => {
      inp.onchange = () => {
        const [ei, si] = inp.getAttribute('data-set-w').split(':').map(Number);
        s.exercises[ei].sets[si].weightKg = Number(inp.value) || 0;
        saveState();
      };
    });
    sheet.querySelectorAll('[data-set-r]').forEach((inp) => {
      inp.onchange = () => {
        const [ei, si] = inp.getAttribute('data-set-r').split(':').map(Number);
        s.exercises[ei].sets[si].reps = Number(inp.value) || 0;
        saveState();
      };
    });
    sheet.querySelectorAll('[data-toggle-set]').forEach((btn) => {
      btn.onclick = () => {
        const [ei, si] = btn.getAttribute('data-toggle-set').split(':').map(Number);
        const target = s.exercises[ei].sets[si];
        target.done = !target.done;
        if (target.done) {
          restTimerSec = state.prefs.defaultRestSec;
          restTotalSec = restTimerSec;
        }
        saveState();
        openSessionModal();
      };
    });
    sheet.querySelectorAll('[data-del-set]').forEach((btn) => {
      btn.onclick = () => {
        const [ei, si] = btn.getAttribute('data-del-set').split(':').map(Number);
        s.exercises[ei].sets.splice(si, 1);
        saveState();
        openSessionModal();
      };
    });
    sheet.querySelector('#discard-session-btn').onclick = () => {
      state.activeSession = null;
      restTimerSec = 0;
      saveState();
      backdrop.classList.add('hidden');
      render();
    };
    sheet.querySelector('#finish-session-btn').onclick = () => {
      let totalSets = 0;
      let totalVolumeKg = 0;
      s.exercises.forEach((ex) => {
        ex.sets.filter((st) => st.done).forEach((st) => {
          totalSets++;
          totalVolumeKg += (st.weightKg || 0) * (st.reps || 0);
        });
      });
      state.workouts.push({
        id: s.id,
        title: s.title,
        date: todayStr(),
        startedAtMs: s.startedAtMs,
        finishedAtMs: Date.now(),
        totalSets,
        totalVolumeKg,
        prsCount: totalSets > 0 ? 1 : 0,
        exercises: s.exercises
      });
      state.activeSession = null;
      restTimerSec = 0;
      saveState();
      backdrop.classList.add('hidden');
      toast(isFa() ? 'تمرین با موفقیت ذخیره شد!' : `Workout saved (${totalSets} sets)!`);
      render();
    };
  }

  function bindDynamicEvents() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.onclick = () => { subRoute = el.getAttribute('data-nav'); render(); window.scrollTo(0, 0); };
    });
    document.querySelectorAll('[data-back]').forEach((el) => {
      el.onclick = () => { subRoute = null; render(); window.scrollTo(0, 0); };
    });
    document.querySelectorAll('[data-tab-jump]').forEach((el) => {
      el.onclick = () => { subRoute = null; currentTab = el.getAttribute('data-tab-jump'); render(); window.scrollTo(0, 0); };
    });
    document.querySelectorAll('[data-open-exercise]').forEach((el) => {
      el.onclick = () => { subRoute = `exercise:${el.getAttribute('data-open-exercise')}`; render(); window.scrollTo(0, 0); };
    });
    document.querySelectorAll('[data-start-routine]').forEach((el) => {
      el.onclick = () => {
        const r = state.routines.find((x) => x.id === el.getAttribute('data-start-routine'));
        if (r) startWorkout(r.name, r.slugs, false);
      };
    });
    document.querySelectorAll('[data-start-deload]').forEach((el) => {
      el.onclick = () => {
        const r = state.routines.find((x) => x.id === el.getAttribute('data-start-deload'));
        if (r) startWorkout(r.name, r.slugs, true);
      };
    });
    document.querySelectorAll('[data-start-single]').forEach((el) => {
      el.onclick = () => {
        const slug = el.getAttribute('data-start-single');
        const ex = exercisesCatalog.find((e) => e.slug === slug);
        startWorkout(ex ? ex.name : slug, [slug], false);
      };
    });
    document.querySelectorAll('[data-start-plan-day]').forEach((el) => {
      el.onclick = () => {
        const idx = Number(el.getAttribute('data-start-plan-day'));
        const bundle = computeScienceBundle();
        const d = bundle.plan.schedule[idx];
        if (d) startWorkout(d.focusEn, d.slugs, false);
      };
    });

    document.querySelectorAll('[data-bodyside]').forEach((el) => {
      el.onclick = () => { bodyMapSide = el.getAttribute('data-bodyside'); render(); };
    });
    document.querySelectorAll('[data-toggle-muscle]').forEach((el) => {
      el.onclick = () => {
        const m = el.getAttribute('data-toggle-muscle');
        if (selectedMuscles.has(m)) selectedMuscles.delete(m);
        else selectedMuscles.add(m);
        render();
      };
    });
    document.querySelectorAll('[data-start-muscles]').forEach((el) => {
      el.onclick = () => {
        const picked = exercisesCatalog.filter((e) => selectedMuscles.has(e.primaryMuscle)).slice(0, 5).map((e) => e.slug);
        startWorkout('Targeted Session', picked, false);
      };
    });

    const libSearch = document.getElementById('lib-search-input');
    if (libSearch) {
      libSearch.oninput = (e) => {
        libQuery = e.target.value;
        render();
        const f = document.getElementById('lib-search-input');
        if (f) { f.focus(); f.setSelectionRange(libQuery.length, libQuery.length); }
      };
    }
    document.querySelectorAll('[data-lib-muscle]').forEach((el) => {
      el.onclick = () => { libMuscle = el.getAttribute('data-lib-muscle'); render(); };
    });

    document.querySelectorAll('[data-action]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const act = el.getAttribute('data-action');
        if (act === 'toggle-lang') { state.prefs.lang = isFa() ? 'EN' : 'FA'; saveState(); render(); }
        else if (act === 'toggle-theme') { state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark'; saveState(); render(); }
        else if (act === 'toggle-unit') { state.prefs.unit = state.prefs.unit === 'kg' ? 'lb' : 'kg'; saveState(); render(); }
        else if (act === 'toggle-snow') { state.prefs.snow = !state.prefs.snow; saveState(); render(); }
        else if (act === 'quick-water' || act === 'quick-water-500') {
          const add = act === 'quick-water-500' ? 500 : 250;
          const td = todayStr();
          state.waterLogs[td] = (state.waterLogs[td] || 0) + add;
          saveState();
          toast(`+${add} ml 💧`);
          render();
        } else if (act === 'quick-weight') {
          const val = prompt(isFa() ? 'وزن جدید (کیلوگرم):' : 'Enter body weight (kg):', String(state.prefs.weightKg));
          const num = Number(val);
          if (num > 30 && num < 260) {
            state.prefs.weightKg = num;
            state.bodyMetrics.push({ id: `bm_${Date.now()}`, date: todayStr(), timestampMs: Date.now(), weightKg: num });
            saveState();
            render();
          }
        }
      };
    });

    document.querySelectorAll('[data-log-food]').forEach((el) => {
      el.onclick = () => {
        const food = foodsCatalog.find((f) => f.id === el.getAttribute('data-log-food'));
        if (!food) return;
        const grams = food.servings && food.servings[0] ? food.servings[0].grams : 100;
        const nuts = S.nutrientsForFood(food, grams, food.defaultState);
        const td = todayStr();
        if (!state.foodLogs[td]) state.foodLogs[td] = [];
        state.foodLogs[td].push({
          foodId: food.id,
          name: isFa() ? food.nameFa : food.nameEn,
          grams,
          calories: nuts.calories,
          proteinG: nuts.proteinG,
          carbsG: nuts.carbsG,
          totalFatG: nuts.totalFatG
        });
        saveState();
        toast(`+${Math.round(nuts.calories)} kcal`);
        render();
      };
    });
    document.querySelectorAll('[data-del-food]').forEach((el) => {
      el.onclick = () => {
        const td = todayStr();
        (state.foodLogs[td] || []).splice(Number(el.getAttribute('data-del-food')), 1);
        saveState();
        render();
      };
    });

    document.querySelectorAll('[data-coach-tab]').forEach((el) => {
      el.onclick = () => { coachTab = el.getAttribute('data-coach-tab'); render(); };
    });
    document.querySelectorAll('[data-select-protocol]').forEach((el) => {
      el.onclick = () => {
        state.prefs.protocolId = el.getAttribute('data-select-protocol');
        saveState();
        toast(isFa() ? 'پروتکل غذایی فعال شد' : 'Dietary protocol updated');
        render();
      };
    });

    const assessBtn = document.getElementById('assess-save-btn');
    if (assessBtn) {
      assessBtn.onclick = () => {
        const type = document.getElementById('assess-type').value;
        const val = Number(document.getElementById('assess-val').value);
        if (!Number.isFinite(val) || val <= 0) return toast('Enter a valid number');
        const res = S.evaluateFitnessTest(type, val, state.prefs);
        state.assessments.unshift(res);
        saveState();
        toast(`${res.tier} · ${res.derivedLabelEn}`);
        render();
      };
    }

    const recipeAdd = document.getElementById('recipe-add-ing');
    if (recipeAdd) {
      recipeAdd.onclick = () => {
        const fid = document.getElementById('recipe-food-select').value;
        const grams = Number(document.getElementById('recipe-grams').value) || 100;
        const food = foodsCatalog.find((f) => f.id === fid);
        if (food) { activeRecipeIngredients.push({ food, grams, state: food.defaultState }); render(); }
      };
    }
    document.querySelectorAll('[data-rm-ing]').forEach((el) => {
      el.onclick = () => { activeRecipeIngredients.splice(Number(el.getAttribute('data-rm-ing')), 1); render(); };
    });

    const calcW = document.getElementById('calc-w');
    const calcR = document.getElementById('calc-r');
    const calcOut = document.getElementById('calc-1rm-out');
    if (calcW && calcR && calcOut) {
      const upd = () => {
        const w = Number(calcW.value) || 0;
        const r = Number(calcR.value) || 1;
        calcOut.textContent = `${(w * (1 + r / 30)).toFixed(1)} kg Est. 1RM`;
      };
      calcW.oninput = upd; calcR.oninput = upd;
    }
    const calcPW = document.getElementById('calc-plate-w');
    const calcPO = document.getElementById('calc-plate-out');
    if (calcPW && calcPO) {
      calcPW.oninput = () => {
        let side = Math.max(0, ((Number(calcPW.value) || 20) - 20) / 2);
        const plates = [25, 20, 15, 10, 5, 2.5, 1.25];
        const used = [];
        plates.forEach((p) => {
          const c = Math.floor(side / p);
          if (c > 0) { used.push(`${p}kg ×${c}`); side -= c * p; }
        });
        calcPO.textContent = used.length ? `Per side: ${used.join(', ')}` : 'Empty 20kg bar';
      };
    }

    const jSave = document.getElementById('journal-save-btn');
    if (jSave) {
      jSave.onclick = () => {
        const txt = (document.getElementById('journal-input').value || '').trim();
        if (!txt) return;
        state.journal.unshift({ date: todayStr(), text: txt });
        saveState();
        render();
      };
    }
    document.querySelectorAll('[data-del-journal]').forEach((el) => {
      el.onclick = () => { state.journal.splice(Number(el.getAttribute('data-del-journal')), 1); saveState(); render(); };
    });

    document.querySelectorAll('[data-log-recovery]').forEach((el) => {
      el.onclick = () => {
        state.recovery.unshift({ date: todayStr(), kind: el.getAttribute('data-log-recovery') });
        saveState();
        toast('Recovery logged');
        render();
      };
    });

    const profSave = document.getElementById('prof-save-btn');
    if (profSave) {
      profSave.onclick = () => {
        state.prefs.weightKg = Number(document.getElementById('prof-weight').value) || 75;
        state.prefs.heightCm = Number(document.getElementById('prof-height').value) || 178;
        state.prefs.ageYears = Number(document.getElementById('prof-age').value) || 28;
        state.prefs.sex = document.getElementById('prof-sex').value;
        state.prefs.goal = document.getElementById('prof-goal').value;
        state.prefs.activityTier = document.getElementById('prof-activity').value;
        saveState();
        toast(isFa() ? 'پروفایل و اهداف علمی بروزرسانی شد' : 'Profile & Science Targets Updated');
        render();
      };
    }

    const expJson = document.getElementById('export-json-btn');
    if (expJson) expJson.onclick = () => downloadFile('varzin_backup.json', JSON.stringify(state, null, 2), 'application/json');
    const expCsv = document.getElementById('export-csv-btn');
    if (expCsv) {
      expCsv.onclick = () => {
        const rows = ['Date,Title,Sets,VolumeKg'];
        state.workouts.forEach((w) => rows.push(`${w.date},"${w.title}",${w.totalSets},${w.totalVolumeKg}`));
        downloadFile('varzin_workouts.csv', rows.join('\n'), 'text/csv');
      };
    }
    const impJson = document.getElementById('import-json-input');
    if (impJson) {
      impJson.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        file.text().then((txt) => {
          state = Object.assign(defaultState(), JSON.parse(txt));
          saveState();
          toast('Backup imported');
          render();
        }).catch(() => toast('Invalid JSON file'));
      };
    }
    const wipeBtn = document.getElementById('wipe-data-btn');
    if (wipeBtn) {
      wipeBtn.onclick = () => {
        if (confirm('Delete all local Varzin data?')) {
          localStorage.removeItem(STORAGE_KEY);
          state = defaultState();
          saveState();
          render();
        }
      };
    }
  }

  function downloadFile(name, content, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function boot() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        subRoute = null;
        currentTab = btn.getAttribute('data-tab');
        render();
        window.scrollTo(0, 0);
      });
    });

    document.getElementById('nav-start-btn').addEventListener('click', () => {
      if (state.activeSession) openSessionModal();
      else {
        const r = state.routines[0];
        startWorkout(r.name, r.slugs, false);
      }
    });

    document.getElementById('resume-session-btn').addEventListener('click', openSessionModal);

    try {
      const [exRes, artRes, foodRes] = await Promise.all([
        fetch('./data/exercises.json'),
        fetch('./data/featured-art.json'),
        fetch('./data/foods.json')
      ]);
      exercisesCatalog = await exRes.json();
      featuredArt = await artRes.json();
      foodsCatalog = await foodRes.json();
    } catch {
      exercisesCatalog = [];
      featuredArt = {};
      foodsCatalog = [];
    }

    initSnowfall();
    initInstallBanner();
    render();

    setInterval(() => {
      artFrameIdx = (artFrameIdx + 1) % 6;
      if (restTimerSec > 0) {
        restTimerSec--;
        if (restTimerSec === 0) {
          playRestChime();
          toast('Rest Complete!');
        }
        const modal = document.getElementById('modal-backdrop');
        if (!modal.classList.contains('hidden')) openSessionModal();
      }
      if (state.activeSession) {
        const sec = Math.floor((Date.now() - state.activeSession.startedAtMs) / 1000);
        const clock = document.getElementById('active-session-clock');
        if (clock) clock.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      }
    }, 1000);
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
