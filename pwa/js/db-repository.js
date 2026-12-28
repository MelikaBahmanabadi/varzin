(function (root) {
  'use strict';

  const DB_NAME = 'varzin_local_db';
  const DB_VERSION = 1;
  const SCHEMA_VERSION = 1;
  const LEGACY_STORAGE_KEYS = ['varzin_pwa_state_v2', 'varzin_pwa_state_v1'];

  const STORES = {
    KV: 'kv',
    ACCOUNTS: 'accounts',
    COACHES: 'coachProfiles',
    CLIENTS: 'clients',
    PROGRAMS: 'programs',
    ASSIGNMENTS: 'assignments',
    NOTES: 'notes',
    MEDIA: 'mediaBlobs'
  };

  let dbPromise = null;
  const mediaUrlCache = new Map(); // path -> objectURL
  const mediaIdIndex = new Map();  // mediaId -> path

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  async function hashPassword(password, salt) {
    const raw = `${salt || 'varzin_local'}:${String(password || '')}`;
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Pure JS fallback when running over non-secure context
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `fnv_${(h >>> 0).toString(16)}`;
  }

  function defaultAthleteAppState() {
    const today = todayStr();
    return {
      schemaVersion: SCHEMA_VERSION,
      prefs: {
        theme: 'dark',
        lang: 'FA',
        unit: 'kg',
        snow: false,
        weeklyGoal: 4,
        defaultRestSec: 90,
        soundEnabled: true,
        vibrationEnabled: true,
        showNutritionOnHome: true,
        calorieGoal: null,
        proteinGoalG: null,
        waterGoalMl: null,
        displayName: 'Athlete',
        username: 'athlete',
        sex: 'MALE',
        ageYears: 28,
        weightKg: 75,
        heightCm: 178,
        bodyFatPct: null,
        activityTier: 'MODERATE',
        experience: 'INTERMEDIATE',
        goal: 'RECOMPOSITION',
        preferredFormula: 'AUTO',
        targetDaysPerWeek: 4,
        targetWeeklyChangePct: null,
        medicalFlags: [],
        protocolId: 'BALANCED_PERFORMANCE',
        fastingWindowStartHour: 12,
        fastingWindowEndHour: 20,
        ketoMaxCarbsG: 35,
        atkinsPhaseNetCarbCapG: 25,
        carbCycleHighCarbsG: 260,
        carbCycleLowCarbsG: 100,
        alignCarbCycleWithTrainingDays: true,
        proteinPerKgTarget: 1.8,
        restDays: [5],
        activeGymPlaceId: null
      },
      routines: [
        { id: 'r_pull', name: 'Pull Day', desc: 'Vertical pulling, heavy rows, rear delts, biceps', days: [1, 4], slugs: ['pull-up', 'barbell-bent-over-row', 'lat-pulldown', 'face-pull', 'barbell-curl'] },
        { id: 'r_push', name: 'Push Day', desc: 'Horizontal press, incline volume, shoulders & triceps', days: [2, 5], slugs: ['barbell-bench-press', 'dumbbell-incline-bench-press', 'overhead-press', 'lateral-raise', 'tricep-pushdown'] },
        { id: 'r_leg', name: 'Leg Day', desc: 'Squat pattern, hinge pattern, unilateral drive & calves', days: [3, 6], slugs: ['squat', 'romanian-deadlift', 'bulgarian-split-squat', 'leg-curl', 'standing-calf-raise'] }
      ],
      workouts: [],
      scheduledSessions: [],
      bodyMetrics: [{ id: 'bm_init', date: today, timestampMs: Date.now(), weightKg: 75 }],
      waterLogs: {},
      foodLogs: {},
      recipes: [],
      assessments: [],
      journal: [],
      recovery: [],
      routes: [],
      supplements: [
        { id: 'sup_creatine', name: 'Creatine Monohydrate', dose: '5g daily', stock: 60, lastTakenDay: null },
        { id: 'sup_vitd', name: 'Vitamin D3', dose: '2000 IU', stock: 90, lastTakenDay: null },
        { id: 'sup_omega', name: 'Omega-3', dose: '2 caps', stock: 45, lastTakenDay: null }
      ],
      gymPlaces: [
        { id: 'gp_full', name: 'Commercial Gym', equipment: ['BARBELL', 'DUMBBELL', 'MACHINE', 'CABLE', 'KETTLEBELL', 'BAND', 'BODYWEIGHT'] },
        { id: 'gp_home', name: 'Home Dumbbells', equipment: ['DUMBBELL', 'BAND', 'BODYWEIGHT'] }
      ],
      customExercises: [],
      favourites: [],
      exerciseMeta: {},
      photos: [],
      gymPasses: [],
      gymClasses: [],
      customFoods: [],
      weeklyDayStatuses: {},
      dietPlans: [
        {
          id: 'diet_demo_recomp',
          coachId: 'coach_demo',
          clientId: 'client_demo_1',
          title: 'Balanced Recomp 2200 kcal',
          goal: 'RECOMPOSITION',
          targetCalories: 2200,
          targetProteinG: 155,
          targetCarbsG: 230,
          targetFatG: 70,
          waterLiters: 3.0,
          guidelines: 'Keep protein steady across all meals and drink 500 ml water before lunch.',
          meals: [
            { id: 'meal_b', name: 'Breakfast', timeHint: '08:00', items: [{ id: 'df_1', foodId: 'adasi_persian', name: 'عدسی ایرانی', grams: 250, calories: 285, proteinG: 16, carbsG: 42, fatG: 5 }], notes: '' },
            { id: 'meal_l', name: 'Lunch', timeHint: '13:00', items: [{ id: 'df_2', foodId: 'joojeh_kabab', name: 'جوجه‌کباب زعفرانی', grams: 200, calories: 344, proteinG: 53, carbsG: 2, fatG: 14 }], notes: '' },
            { id: 'meal_d', name: 'Dinner', timeHint: '20:00', items: [{ id: 'df_3', foodId: 'soup_jo', name: 'سوپ جو', grams: 300, calories: 195, proteinG: 8, carbsG: 32, fatG: 4 }], notes: '' },
            { id: 'meal_s', name: 'Snack', timeHint: '16:30', items: [{ id: 'df_4', foodId: 'dates_mazafati', name: 'خرما مضافتی', grams: 45, calories: 125, proteinG: 1, carbsG: 33, fatG: 0 }], notes: '' }
          ],
          isDemo: true,
          createdAt: Date.now(),
          updatedAt: Date.now()
        }
      ],
      activeSession: null
    };
  }

  function generateInviteCode(seed) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const raw = String(seed || makeId('vrz'));
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    let out = '';
    let x = h >>> 0;
    for (let i = 0; i < 4; i++) {
      out += chars[x % chars.length];
      x = Math.floor(x / chars.length) || ((x + 17) * 31);
    }
    return `VRZ-${out}`;
  }

  function buildDemoGymClasses(now) {
    const ts = now || Date.now();
    return [
      {
        id: 'cls_demo_1',
        coachId: 'coach_demo',
        coachName: 'Coach Sara Ahmadi',
        title: 'Barbell Foundations & Form',
        zone: 'Strength Floor A',
        scheduleText: 'Mon / Wed · 18:00',
        capacity: 12,
        enrolledAccountIds: [],
        status: 'SCHEDULED',
        createdAt: ts,
        updatedAt: ts
      },
      {
        id: 'cls_demo_2',
        coachId: 'coach_demo',
        coachName: 'Coach Sara Ahmadi',
        title: 'HIIT Conditioning & Core',
        zone: 'Studio B',
        scheduleText: 'Tue / Thu · 19:30',
        capacity: 16,
        enrolledAccountIds: [],
        status: 'SCHEDULED',
        createdAt: ts,
        updatedAt: ts
      }
    ];
  }

  function defaultMeta() {
    return {
      schemaVersion: SCHEMA_VERSION,
      demoSeeded: false,
      demoRemoved: false,
      activeAccountId: null,
      activeClientId: null,
      lastBackupAt: null,
      lastBackupStatus: 'Not backed up yet',
      lastBackupMediaCount: 0,
      updatedAt: Date.now()
    };
  }

  function normalizeQuotaError(err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      const e = new Error('Device storage quota reached. Export a ZIP backup and remove unused photos to free space.');
      e.isQuota = true;
      return e;
    }
    return err instanceof Error ? err : new Error(String(err || 'Storage operation failed'));
  }

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORES.KV)) db.createObjectStore(STORES.KV, { keyPath: 'key' });
        if (!db.objectStoreNames.contains(STORES.ACCOUNTS)) db.createObjectStore(STORES.ACCOUNTS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORES.COACHES)) db.createObjectStore(STORES.COACHES, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORES.CLIENTS)) db.createObjectStore(STORES.CLIENTS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORES.PROGRAMS)) db.createObjectStore(STORES.PROGRAMS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORES.ASSIGNMENTS)) db.createObjectStore(STORES.ASSIGNMENTS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORES.NOTES)) db.createObjectStore(STORES.NOTES, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORES.MEDIA)) db.createObjectStore(STORES.MEDIA, { keyPath: 'path' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
    });
    return dbPromise;
  }

  function idbReq(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(normalizeQuotaError(req.error));
    });
  }

  async function kvGet(key) {
    const db = await openDb();
    const tx = db.transaction(STORES.KV, 'readonly');
    const rec = await idbReq(tx.objectStore(STORES.KV).get(key));
    return rec ? rec.value : null;
  }

  async function kvPut(key, value) {
    const db = await openDb();
    const tx = db.transaction(STORES.KV, 'readwrite');
    await idbReq(tx.objectStore(STORES.KV).put({ key, value, updatedAt: Date.now() }));
  }

  async function getAll(storeName) {
    const db = await openDb();
    const tx = db.transaction(storeName, 'readonly');
    return await idbReq(tx.objectStore(storeName).getAll());
  }

  async function putOne(storeName, record) {
    const db = await openDb();
    const tx = db.transaction(storeName, 'readwrite');
    await idbReq(tx.objectStore(storeName).put(record));
  }

  async function deleteOne(storeName, key) {
    const db = await openDb();
    const tx = db.transaction(storeName, 'readwrite');
    await idbReq(tx.objectStore(storeName).delete(key));
  }

  async function replaceStore(storeName, records) {
    const db = await openDb();
    const tx = db.transaction(storeName, 'readwrite');
    const st = tx.objectStore(storeName);
    await idbReq(st.clear());
    for (const r of (records || [])) {
      await idbReq(st.put(r));
    }
  }

  async function requestPersistentStorage() {
    try {
      if (navigator.storage && typeof navigator.storage.persist === 'function') {
        const already = await navigator.storage.persisted();
        if (already) return true;
        return await navigator.storage.persist();
      }
    } catch { /* ignore */ }
    return false;
  }

  function cacheMediaRecord(rec) {
    if (!rec || !rec.path || !rec.blob) return null;
    const prev = mediaUrlCache.get(rec.path);
    if (prev) return prev;
    try {
      const url = URL.createObjectURL(rec.blob);
      mediaUrlCache.set(rec.path, url);
      if (rec.id) mediaIdIndex.set(rec.id, rec.path);
      return url;
    } catch {
      return null;
    }
  }

  function revokeAllMediaUrls() {
    mediaUrlCache.forEach((url) => { try { URL.revokeObjectURL(url); } catch { /* ignore */ } });
    mediaUrlCache.clear();
    mediaIdIndex.clear();
  }

  function getMediaUrl(idOrPath) {
    if (!idOrPath) return null;
    if (mediaUrlCache.has(idOrPath)) return mediaUrlCache.get(idOrPath);
    const p = mediaIdIndex.get(idOrPath);
    if (p && mediaUrlCache.has(p)) return mediaUrlCache.get(p);
    return null;
  }

  async function compressImageBlob(fileOrBlob, maxDim = 900) {
    if (typeof document === 'undefined' || typeof Image === 'undefined') return fileOrBlob;
    return await new Promise((resolve) => {
      const url = URL.createObjectURL(fileOrBlob);
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * scale));
          c.height = Math.max(1, Math.round(img.height * scale));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          c.toBlob((outBlob) => {
            URL.revokeObjectURL(url);
            resolve(outBlob || fileOrBlob);
          }, 'image/jpeg', 0.8);
        } catch {
          URL.revokeObjectURL(url);
          resolve(fileOrBlob);
        }
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(fileOrBlob); };
      img.src = url;
    });
  }

  async function saveMediaBlob(folder, id, fileOrBlob) {
    const cleanFolder = ['clients', 'exercises', 'progress'].includes(folder) ? folder : 'progress';
    const mediaId = id || makeId('med');
    const blob = await compressImageBlob(fileOrBlob);
    const ext = (blob.type && blob.type.includes('png')) ? 'png' : 'jpg';
    const path = `media/${cleanFolder}/${mediaId}.${ext}`;

    // Delete older files with same mediaId
    const allMedia = await getAll(STORES.MEDIA);
    for (const old of allMedia) {
      if (old.id === mediaId && old.path !== path) {
        const oldUrl = mediaUrlCache.get(old.path);
        if (oldUrl) { try { URL.revokeObjectURL(oldUrl); } catch {} mediaUrlCache.delete(old.path); }
        await deleteOne(STORES.MEDIA, old.path);
      }
    }

    const oldUrlSame = mediaUrlCache.get(path);
    if (oldUrlSame) { try { URL.revokeObjectURL(oldUrlSame); } catch {} mediaUrlCache.delete(path); }

    const now = Date.now();
    const record = {
      path,
      id: mediaId,
      folder: cleanFolder,
      mimeType: blob.type || 'image/jpeg',
      sizeBytes: blob.size || 0,
      blob,
      createdAt: now,
      updatedAt: now
    };
    await putOne(STORES.MEDIA, record);
    const url = cacheMediaRecord(record);
    return { mediaId, path, url, sizeBytes: record.sizeBytes, mimeType: record.mimeType };
  }

  async function deleteMedia(idOrPath) {
    if (!idOrPath) return false;
    const allMedia = await getAll(STORES.MEDIA);
    let deleted = false;
    for (const m of allMedia) {
      if (m.path === idOrPath || m.id === idOrPath) {
        const u = mediaUrlCache.get(m.path);
        if (u) { try { URL.revokeObjectURL(u); } catch {} mediaUrlCache.delete(m.path); }
        mediaIdIndex.delete(m.id);
        await deleteOne(STORES.MEDIA, m.path);
        deleted = true;
      }
    }
    return deleted;
  }

  async function dataUrlToBlob(dataUrl) {
    const res = await fetch(dataUrl);
    return await res.blob();
  }

  async function buildSeedData() {
    const now = Date.now();
    const coachHash = await hashPassword('coach123', 'acc_demo_coach');

    const accounts = [
      {
        id: 'acc_demo_coach',
        username: 'coach',
        displayName: 'Coach Sara',
        role: 'COACH',
        passwordHash: coachHash,
        linkedProfileId: 'coach_demo',
        createdAt: now,
        updatedAt: now
      }
    ];

    const coachProfiles = [
      {
        id: 'coach_demo',
        displayName: 'Coach Sara Ahmadi',
        specialty: 'Strength, Hypertrophy & Science Nutrition',
        bio: 'Offline-first personal coaching workspace for customized multi-day programming, check-ins, and measurements.',
        certifications: 'CSCS · ISSN Sports Nutrition',
        inviteCode: 'VRZ-4821',
        avatarMediaId: null,
        createdAt: now,
        updatedAt: now
      }
    ];

    const clients = [
      {
        id: 'client_demo_1',
        coachId: 'coach_demo',
        fullName: 'Amir Rezaei',
        age: 28,
        sex: 'MALE',
        heightCm: 178,
        startingWeightKg: 76,
        goal: 'Body Recomposition',
        status: 'ACTIVE',
        avatarMediaId: null,
        tags: ['Strength', 'Hypertrophy'],
        phone: '',
        email: '',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'client_demo_2',
        coachId: 'coach_demo',
        fullName: 'Mina Karimi',
        age: 26,
        sex: 'FEMALE',
        heightCm: 166,
        startingWeightKg: 61,
        goal: 'Glute & Upper Tone',
        status: 'ACTIVE',
        avatarMediaId: null,
        tags: ['Mobility', 'Fat Loss'],
        phone: '',
        email: '',
        createdAt: now,
        updatedAt: now
      }
    ];

    const programs = [
      {
        id: 'prog_demo_hypertrophy',
        coachId: 'coach_demo',
        title: '4-Day Foundation Recomp',
        goal: 'Muscle & Strength Base',
        durationWeeks: 6,
        description: 'Balanced compound lifts with progressive overload targets.',
        days: [
          {
            id: 'day_upper_a',
            dayNumber: 1,
            title: 'Day 1 — Upper Strength',
            notes: 'Keep 2 reps in reserve on primary presses.',
            exercises: [
              { id: 'pex_1', slug: 'barbell-bench-press', exerciseName: 'Barbell Bench Press', restSeconds: 120, notes: 'Controlled 2s eccentric', sets: [{ setNumber: 1, targetReps: 8, targetWeightKg: 60 }, { setNumber: 2, targetReps: 8, targetWeightKg: 60 }, { setNumber: 3, targetReps: 8, targetWeightKg: 60 }], createdAt: now, updatedAt: now },
              { id: 'pex_2', slug: 'barbell-bent-over-row', exerciseName: 'Barbell Bent Over Row', restSeconds: 120, notes: 'Chest supported or strict hinge', sets: [{ setNumber: 1, targetReps: 10, targetWeightKg: 55 }, { setNumber: 2, targetReps: 10, targetWeightKg: 55 }, { setNumber: 3, targetReps: 10, targetWeightKg: 55 }], createdAt: now, updatedAt: now },
              { id: 'pex_3', slug: 'lateral-raise', exerciseName: 'Dumbbell Lateral Raise', restSeconds: 75, notes: '', sets: [{ setNumber: 1, targetReps: 14, targetWeightKg: 8 }, { setNumber: 2, targetReps: 14, targetWeightKg: 8 }, { setNumber: 3, targetReps: 14, targetWeightKg: 8 }], createdAt: now, updatedAt: now }
            ],
            createdAt: now,
            updatedAt: now
          },
          {
            id: 'day_lower_a',
            dayNumber: 2,
            title: 'Day 2 — Lower Power',
            notes: 'Brace core cleanly before every squat rep.',
            exercises: [
              { id: 'pex_4', slug: 'squat', exerciseName: 'Barbell Back Squat', restSeconds: 150, notes: 'Break parallel smoothly', sets: [{ setNumber: 1, targetReps: 6, targetWeightKg: 80 }, { setNumber: 2, targetReps: 6, targetWeightKg: 80 }, { setNumber: 3, targetReps: 6, targetWeightKg: 80 }], createdAt: now, updatedAt: now },
              { id: 'pex_5', slug: 'romanian-deadlift', exerciseName: 'Romanian Deadlift', restSeconds: 120, notes: 'Stretch hamstrings to mid-shin', sets: [{ setNumber: 1, targetReps: 10, targetWeightKg: 70 }, { setNumber: 2, targetReps: 10, targetWeightKg: 70 }], createdAt: now, updatedAt: now }
            ],
            createdAt: now,
            updatedAt: now
          }
        ],
        createdAt: now,
        updatedAt: now
      }
    ];

    const assignments = [
      {
        id: 'asgn_demo_1',
        coachId: 'coach_demo',
        clientId: 'client_demo_1',
        programId: 'prog_demo_hypertrophy',
        startDateMs: now,
        status: 'ACTIVE',
        notes: 'Focus on clean form & logging RPE.',
        createdAt: now,
        updatedAt: now
      }
    ];

    const notes = [
      {
        id: 'note_demo_1',
        coachId: 'coach_demo',
        clientId: 'client_demo_1',
        category: 'Form Cue',
        title: 'Bench Press Tempo',
        body: 'Pause 1 second at chest on first working set before driving up.',
        pinned: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'note_demo_2',
        coachId: 'coach_demo',
        clientId: 'client_demo_1',
        category: 'Nutrition',
        title: 'Protein Timing',
        body: 'Aim for 35g+ protein within 90 minutes post-training.',
        pinned: false,
        createdAt: now - 3600000,
        updatedAt: now - 3600000
      }
    ];

    return { accounts, coachProfiles, clients, programs, assignments, notes };
  }

  async function init() {
    await openDb();
    const persisted = await requestPersistentStorage();

    let meta = await kvGet('meta');
    let appState = await kvGet('appState');

    // One-time legacy localStorage migration (then purge primary records from localStorage)
    if (!appState) {
      let legacyRaw = null;
      try {
        for (const k of LEGACY_STORAGE_KEYS) {
          const v = localStorage.getItem(k);
          if (v) { legacyRaw = v; break; }
        }
      } catch { /* ignore */ }
      if (legacyRaw) {
        try {
          const parsed = JSON.parse(legacyRaw);
          appState = Object.assign(defaultAthleteAppState(), parsed, {
            schemaVersion: SCHEMA_VERSION,
            prefs: Object.assign(defaultAthleteAppState().prefs, parsed.prefs || {})
          });
          // Convert any embedded dataUrl progress photos into Binary IndexedDB Blob store
          if (Array.isArray(appState.photos)) {
            for (const ph of appState.photos) {
              if (ph && ph.dataUrl && !ph.mediaId) {
                try {
                  const b = await dataUrlToBlob(ph.dataUrl);
                  const saved = await saveMediaBlob('progress', ph.id || makeId('ph'), b);
                  ph.mediaId = saved.mediaId;
                  delete ph.dataUrl;
                } catch { /* keep fallback if fetch fails */ }
              }
            }
          }
          for (const k of LEGACY_STORAGE_KEYS) {
            try { localStorage.removeItem(k); } catch {}
          }
        } catch {
          appState = defaultAthleteAppState();
        }
      } else {
        appState = defaultAthleteAppState();
      }
      await kvPut('appState', appState);
    }

    if (!meta) meta = defaultMeta();

    let accounts = await getAll(STORES.ACCOUNTS);
    let coachProfiles = await getAll(STORES.COACHES);
    let clients = await getAll(STORES.CLIENTS);
    let programs = await getAll(STORES.PROGRAMS);
    let assignments = await getAll(STORES.ASSIGNMENTS);
    let notes = await getAll(STORES.NOTES);

    if (!meta.demoSeeded && !meta.demoRemoved && accounts.length === 0) {
      const seed = await buildSeedData();
      accounts = seed.accounts;
      coachProfiles = seed.coachProfiles;
      clients = seed.clients;
      programs = seed.programs;
      assignments = seed.assignments;
      notes = seed.notes;
      await replaceStore(STORES.ACCOUNTS, accounts);
      await replaceStore(STORES.COACHES, coachProfiles);
      await replaceStore(STORES.CLIENTS, clients);
      await replaceStore(STORES.PROGRAMS, programs);
      await replaceStore(STORES.ASSIGNMENTS, assignments);
      await replaceStore(STORES.NOTES, notes);
      meta.demoSeeded = true;
      meta.updatedAt = Date.now();
      await kvPut('meta', meta);
    }

    // Backfill invite codes on coach profiles & demo linkedCoachId / gymClasses cleanly
    let coachBackfilled = false;
    for (const cp of coachProfiles) {
      if (!cp.inviteCode) {
        cp.inviteCode = cp.id === 'coach_demo' ? 'VRZ-4821' : generateInviteCode(cp.id);
        coachBackfilled = true;
      }
    }
    if (coachBackfilled) await replaceStore(STORES.COACHES, coachProfiles);


    let stateChanged = false;
    if (appState.prefs && !appState.prefs.snowDefaultOffV1) {
      appState.prefs.snow = false;
      appState.prefs.snowDefaultOffV1 = true;
      stateChanged = true;
    }
    if (!Array.isArray(appState.customFoods)) { appState.customFoods = []; stateChanged = true; }
    if (!appState.weeklyDayStatuses || typeof appState.weeklyDayStatuses !== 'object') { appState.weeklyDayStatuses = {}; stateChanged = true; }
    if (!Array.isArray(appState.gymClasses)) {
      appState.gymClasses = !meta.demoRemoved ? buildDemoGymClasses(Date.now()) : [];
      stateChanged = true;
    } else if (appState.gymClasses.length === 0 && meta.demoSeeded && !meta.demoRemoved && coachProfiles.some((c) => c.id === 'coach_demo')) {
      appState.gymClasses = buildDemoGymClasses(Date.now());
      stateChanged = true;
    }
    if (stateChanged) await kvPut('appState', appState);

    // Preload media object URLs synchronously usable in renders
    const mediaList = await getAll(STORES.MEDIA);
    mediaList.forEach(cacheMediaRecord);

    let activeAccount = meta.activeAccountId
      ? accounts.find((a) => a.id === meta.activeAccountId && a.role === 'COACH') || null
      : null;
    if (meta.activeAccountId && !activeAccount) {
      meta.activeAccountId = null;
      meta.updatedAt = Date.now();
      await kvPut('meta', meta);
    }

    return {
      persisted,
      meta,
      appState,
      accounts,
      activeAccount,
      coachProfiles,
      clients,
      programs,
      assignments,
      notes,
      mediaCount: mediaList.length
    };
  }

  async function saveAppState(appState) {
    try {
      await kvPut('appState', Object.assign({ schemaVersion: SCHEMA_VERSION }, appState));
    } catch (e) {
      throw normalizeQuotaError(e);
    }
  }

  async function saveMeta(meta) {
    try {
      meta.updatedAt = Date.now();
      await kvPut('meta', meta);
    } catch (e) {
      throw normalizeQuotaError(e);
    }
  }

  async function registerAccount({ displayName, username, password, role, specialtyOrGoal }) {
    const cleanName = String(displayName || '').trim();
    const cleanUser = String(username || '').trim().toLowerCase().replace(/^@/, '');
    if (!cleanName) throw new Error('Display name is required');
    if (cleanUser.length < 3) throw new Error('Username must be at least 3 characters');
    if (String(password || '').length < 4) throw new Error('Password must be at least 4 characters');

    const existing = await getAll(STORES.ACCOUNTS);
    if (existing.some((a) => a.username.toLowerCase() === cleanUser)) {
      throw new Error(`Username "@${cleanUser}" already exists on this device`);
    }

    const now = Date.now();
    const id = makeId('acc');
    const hash = await hashPassword(password, id);
    const chosenRole = 'COACH';
    const coachId = makeId('coach');
    const linkedProfileId = coachId;
    await putOne(STORES.COACHES, {
      id: coachId,
      displayName: cleanName,
      specialty: String(specialtyOrGoal || '').trim() || 'Strength & Conditioning',
      bio: '',
      certifications: '',
      inviteCode: generateInviteCode(coachId),
      avatarMediaId: null,
      createdAt: now,
      updatedAt: now
    });

    const acc = {
      id,
      username: cleanUser,
      displayName: cleanName,
      role: chosenRole,
      passwordHash: hash,
      linkedProfileId,
      createdAt: now,
      updatedAt: now
    };
    await putOne(STORES.ACCOUNTS, acc);

    const meta = (await kvGet('meta')) || defaultMeta();
    meta.activeAccountId = acc.id;
    await saveMeta(meta);
    return acc;
  }

  async function loginAccount(username, password) {
    const cleanUser = String(username || '').trim().toLowerCase().replace(/^@/, '');
    const accounts = await getAll(STORES.ACCOUNTS);
    const acc = accounts.find((a) => a.username.toLowerCase() === cleanUser);
    if (!acc) throw new Error('Account not found on this device');
    if (acc.role !== 'COACH') throw new Error('Only coach accounts can sign in');
    const attemptHash = await hashPassword(password, acc.id);
    if (attemptHash !== acc.passwordHash) throw new Error('Incorrect password');

    const meta = (await kvGet('meta')) || defaultMeta();
    meta.activeAccountId = acc.id;
    await saveMeta(meta);
    return acc;
  }

  async function quickLogin(accountId) {
    const accounts = await getAll(STORES.ACCOUNTS);
    const acc = accounts.find((a) => a.id === accountId && a.role === 'COACH');
    if (!acc) throw new Error('Coach account not found');
    const meta = (await kvGet('meta')) || defaultMeta();
    meta.activeAccountId = acc.id;
    await saveMeta(meta);
    return acc;
  }

  async function logout() {
    const meta = (await kvGet('meta')) || defaultMeta();
    meta.activeAccountId = null;
    await saveMeta(meta);
  }

  async function linkCoachByCode(accountId, rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) throw new Error('Enter a valid coach invite code');
    const coaches = await getAll(STORES.COACHES);
    const coach = coaches.find((c) => String(c.inviteCode || '').trim().toUpperCase() === clean);
    if (!coach) throw new Error(`No local coach found for code "${clean}"`);
    const accounts = await getAll(STORES.ACCOUNTS);
    const acc = accounts.find((a) => a.id === accountId);
    if (!acc) throw new Error('Account not found');
    acc.linkedCoachId = coach.id;
    acc.updatedAt = Date.now();
    await putOne(STORES.ACCOUNTS, acc);
    return { account: acc, coach };
  }

  async function unlinkCoach(accountId) {
    const accounts = await getAll(STORES.ACCOUNTS);
    const acc = accounts.find((a) => a.id === accountId);
    if (!acc) throw new Error('Account not found');
    acc.linkedCoachId = null;
    acc.updatedAt = Date.now();
    await putOne(STORES.ACCOUNTS, acc);
    return acc;
  }

  async function saveEntity(storeName, record) {
    const now = Date.now();
    const copy = Object.assign({ createdAt: now }, record, { updatedAt: now });
    await putOne(storeName, copy);
    return copy;
  }

  async function deleteEntity(storeName, id) {
    await deleteOne(storeName, id);
  }

  async function getStorageBreakdown() {
    const kvApp = await kvGet('appState');
    const accounts = await getAll(STORES.ACCOUNTS);
    const coaches = await getAll(STORES.COACHES);
    const clients = await getAll(STORES.CLIENTS);
    const programs = await getAll(STORES.PROGRAMS);
    const assignments = await getAll(STORES.ASSIGNMENTS);
    const notes = await getAll(STORES.NOTES);
    const mediaList = await getAll(STORES.MEDIA);

    const enc = new TextEncoder();
    const dataBytes = enc.encode(JSON.stringify({ kvApp, accounts, coaches, clients, programs, assignments, notes })).length;
    const mediaBytes = mediaList.reduce((s, m) => s + (m.sizeBytes || (m.blob ? m.blob.size : 0)), 0);

    let quotaBytes = null;
    let totalUsageBytes = dataBytes + mediaBytes;
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        if (est.quota) quotaBytes = est.quota;
        if (est.usage) totalUsageBytes = est.usage;
      }
    } catch { /* ignore */ }

    return {
      dataBytes,
      mediaBytes,
      mediaCount: mediaList.length,
      quotaBytes,
      totalUsageBytes,
      counts: {
        accounts: accounts.length,
        clients: clients.length,
        programs: programs.length,
        assignments: assignments.length,
        notes: notes.length,
        workouts: (kvApp && kvApp.workouts ? kvApp.workouts.length : 0)
      }
    };
  }

  async function exportZipBackup() {
    if (!root.VarzinZip) throw new Error('ZIP module not loaded');
    const now = Date.now();
    const appState = (await kvGet('appState')) || defaultAthleteAppState();
    const meta = (await kvGet('meta')) || defaultMeta();
    const accounts = await getAll(STORES.ACCOUNTS);
    const coachProfiles = await getAll(STORES.COACHES);
    const clients = await getAll(STORES.CLIENTS);
    const programs = await getAll(STORES.PROGRAMS);
    const assignments = await getAll(STORES.ASSIGNMENTS);
    const notes = await getAll(STORES.NOTES);
    const mediaList = await getAll(STORES.MEDIA);

    const manifest = {
      appName: 'Varzin',
      appVersion: '1.0.0',
      schemaVersion: SCHEMA_VERSION,
      platform: 'pwa',
      createdAt: now,
      recordCounts: {
        accounts: accounts.length,
        coachProfiles: coachProfiles.length,
        clients: clients.length,
        programs: programs.length,
        assignments: assignments.length,
        notes: notes.length,
        workouts: (appState.workouts || []).length
      },
      mediaCount: mediaList.length
    };

    const entries = [
      { name: 'manifest.json', data: JSON.stringify(manifest, null, 2) },
      { name: 'data/meta.json', data: JSON.stringify(meta, null, 2) },
      { name: 'data/accounts.json', data: JSON.stringify(accounts, null, 2) },
      { name: 'data/coach.json', data: JSON.stringify(coachProfiles, null, 2) },
      { name: 'data/clients.json', data: JSON.stringify(clients, null, 2) },
      { name: 'data/programs.json', data: JSON.stringify(programs, null, 2) },
      { name: 'data/assignments.json', data: JSON.stringify(assignments, null, 2) },
      { name: 'data/notes.json', data: JSON.stringify(notes, null, 2) },
      { name: 'data/app_state.json', data: JSON.stringify(appState, null, 2) }
    ];

    for (const m of mediaList) {
      const ab = await m.blob.arrayBuffer();
      entries.push({ name: m.path, data: new Uint8Array(ab) });
    }

    const zipBytes = root.VarzinZip.buildZip(entries);
    const zipBlob = new Blob([zipBytes], { type: 'application/zip' });
    const dlUrl = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `varzin_backup_${todayStr()}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);

    meta.lastBackupAt = now;
    meta.lastBackupStatus = `Exported ZIP (${mediaList.length} media)`;
    meta.lastBackupMediaCount = mediaList.length;
    await saveMeta(meta);
    return { manifest, meta, byteLength: zipBytes.length };
  }

  async function inspectZipBackup(file) {
    if (!root.VarzinZip) throw new Error('ZIP module not loaded');
    const ab = await file.arrayBuffer();
    const map = await root.VarzinZip.parseZip(ab);
    const manifestBytes = map.get('manifest.json');
    if (!manifestBytes) throw new Error('Invalid backup: missing manifest.json');

    const manifest = JSON.parse(root.VarzinZip.decodeUtf8(manifestBytes));
    if (!manifest || typeof manifest.schemaVersion !== 'number' || manifest.appName !== 'Varzin') {
      throw new Error('Incompatible backup archive');
    }

    const dataFiles = {};
    const mediaEntries = [];
    for (const [path, bytes] of map.entries()) {
      if (path.startsWith('data/') && path.endsWith('.json')) {
        dataFiles[path] = JSON.parse(root.VarzinZip.decodeUtf8(bytes));
      } else if (path.startsWith('media/')) {
        const parts = path.split('/');
        const folder = parts[1] || 'progress';
        const fileName = parts.slice(2).join('/');
        const id = fileName.replace(/\.[^.]+$/, '');
        const mimeType = fileName.endsWith('.png') ? 'image/png' : fileName.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
        mediaEntries.push({
          path,
          id,
          folder,
          mimeType,
          sizeBytes: bytes.length,
          blob: new Blob([bytes], { type: mimeType }),
          createdAt: manifest.createdAt || Date.now(),
          updatedAt: Date.now()
        });
      }
    }

    if (Object.keys(dataFiles).length === 0) {
      throw new Error('Backup contains no data files');
    }

    return {
      valid: true,
      manifest,
      dataFiles,
      mediaEntries
    };
  }

  async function applyValidatedZipBackup(inspection) {
    if (!inspection || !inspection.valid) throw new Error('Invalid inspection result');
    const df = inspection.dataFiles;

    if (Array.isArray(df['data/accounts.json'])) await replaceStore(STORES.ACCOUNTS, df['data/accounts.json']);
    if (Array.isArray(df['data/coach.json'])) await replaceStore(STORES.COACHES, df['data/coach.json']);
    if (Array.isArray(df['data/clients.json'])) await replaceStore(STORES.CLIENTS, df['data/clients.json']);
    if (Array.isArray(df['data/programs.json'])) await replaceStore(STORES.PROGRAMS, df['data/programs.json']);
    if (Array.isArray(df['data/assignments.json'])) await replaceStore(STORES.ASSIGNMENTS, df['data/assignments.json']);
    if (Array.isArray(df['data/notes.json'])) await replaceStore(STORES.NOTES, df['data/notes.json']);

    if (df['data/app_state.json']) {
      await saveAppState(Object.assign(defaultAthleteAppState(), df['data/app_state.json']));
    } else if (df['data/workouts.json']) {
      // Cross-platform partial import from Android data/workouts.json bundle
      const curState = (await kvGet('appState')) || defaultAthleteAppState();
      const wb = df['data/workouts.json'];
      if (Array.isArray(wb.sessions)) {
        curState.workouts = wb.sessions.filter((s) => s.session && s.session.finishedAt).map((s) => ({
          id: `ws_${s.session.id}`,
          title: s.session.title,
          startedAt: s.session.startedAt,
          finishedAt: s.session.finishedAt,
          durationSec: s.session.durationSeconds || 60,
          exercises: (s.exercises || []).map((ex) => ({
            slug: ex.exercise.exerciseSlug,
            name: ex.exercise.exerciseName,
            restSec: ex.exercise.restSeconds || 90,
            sets: (ex.sets || []).map((st) => ({ kg: st.weightKg, reps: st.reps, kind: st.setType || 'NORMAL', done: !!st.isCompleted }))
          }))
        }));
      }
      await saveAppState(curState);
    }

    revokeAllMediaUrls();
    await replaceStore(STORES.MEDIA, inspection.mediaEntries || []);

    const restoredMeta = Object.assign(defaultMeta(), df['data/meta.json'] || {}, {
      lastBackupStatus: `Restored from ${inspection.manifest.platform || 'zip'} backup`
    });
    await saveMeta(restoredMeta);
    return await init();
  }

  async function removeDemoData() {
    const accounts = (await getAll(STORES.ACCOUNTS)).filter((a) => !a.id.startsWith('acc_demo_'));
    const coaches = (await getAll(STORES.COACHES)).filter((c) => c.id !== 'coach_demo');
    const clients = (await getAll(STORES.CLIENTS)).filter((c) => !c.id.startsWith('client_demo_'));
    const programs = (await getAll(STORES.PROGRAMS)).filter((p) => !p.id.startsWith('prog_demo_'));
    const assignments = (await getAll(STORES.ASSIGNMENTS)).filter((a) => !a.id.startsWith('asgn_demo_'));
    const notes = (await getAll(STORES.NOTES)).filter((n) => !n.id.startsWith('note_demo_'));

    await replaceStore(STORES.ACCOUNTS, accounts);
    await replaceStore(STORES.COACHES, coaches);
    await replaceStore(STORES.CLIENTS, clients);
    await replaceStore(STORES.PROGRAMS, programs);
    await replaceStore(STORES.ASSIGNMENTS, assignments);
    await replaceStore(STORES.NOTES, notes);

    const appState = (await kvGet('appState')) || defaultAthleteAppState();
    appState.gymClasses = (appState.gymClasses || []).filter((gc) => !String(gc.id || '').startsWith('cls_demo_'));
    await saveAppState(appState);

    const meta = (await kvGet('meta')) || defaultMeta();
    meta.demoRemoved = true;
    if (meta.activeAccountId && !accounts.some((a) => a.id === meta.activeAccountId)) {
      meta.activeAccountId = accounts[0] ? accounts[0].id : null;
    }
    await saveMeta(meta);
    return await init();
  }

  async function wipeAllData() {
    revokeAllMediaUrls();
    await replaceStore(STORES.ACCOUNTS, []);
    await replaceStore(STORES.COACHES, []);
    await replaceStore(STORES.CLIENTS, []);
    await replaceStore(STORES.PROGRAMS, []);
    await replaceStore(STORES.ASSIGNMENTS, []);
    await replaceStore(STORES.NOTES, []);
    await replaceStore(STORES.MEDIA, []);
    const cleanState = defaultAthleteAppState();
    await saveAppState(cleanState);
    const meta = Object.assign(defaultMeta(), { demoSeeded: true, demoRemoved: true });
    await saveMeta(meta);
    try { LEGACY_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k)); } catch {}
    return await init();
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  const api = {
    STORES,
    SCHEMA_VERSION,
    defaultAthleteAppState,
    defaultMeta,
    makeId,
    init,
    saveAppState,
    saveMeta,
    registerAccount,
    loginAccount,
    quickLogin,
    logout,
    linkCoachByCode,
    unlinkCoach,
    generateInviteCode,
    saveEntity,
    deleteEntity,
    saveMediaBlob,
    getMediaUrl,
    deleteMedia,
    getStorageBreakdown,
    exportZipBackup,
    inspectZipBackup,
    applyValidatedZipBackup,
    removeDemoData,
    wipeAllData,
    formatBytes
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.VarzinRepo = api;
})(typeof window !== 'undefined' ? window : globalThis);
