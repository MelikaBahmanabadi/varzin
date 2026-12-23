(function (root) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function tr4(lang, en, fa, ar, de) {
    if (lang === 'FA') return fa;
    if (lang === 'AR') return ar;
    if (lang === 'DE') return de;
    return en;
  }

  const TRAINING_GOAL_OPTIONS = [
    { id: 'fat_loss', en: 'Fat Loss', fa: 'چربی‌سوزی', ar: 'حرق الدهون', de: 'Fettabbau' },
    { id: 'hypertrophy', en: 'Muscle Gain', fa: 'عضله‌سازی و حجم', ar: 'بناء العضلات', de: 'Muskelaufbau' },
    { id: 'strength', en: 'Strength', fa: 'افزایش قدرت', ar: 'زيادة القوة', de: 'Kraftaufbau' },
    { id: 'endurance', en: 'Endurance & Cardio', fa: 'استقامت و هوازی', ar: 'التحمل والكارديو', de: 'Ausdauer & Cardio' },
    { id: 'mobility', en: 'Mobility & Flexibility', fa: 'انعطاف و موبیلیتی', ar: 'المرونة والحركة', de: 'Beweglichkeit' },
    { id: 'recomp', en: 'Body Recomposition', fa: 'فرم‌دهی و ریکامپ', ar: 'إعادة تشكيل الجسم', de: 'Körperrekomposition' },
    { id: 'fitness', en: 'General Fitness', fa: 'تناسب اندام عمومی', ar: 'اللياقة العامة', de: 'Allgemeine Fitness' },
    { id: 'rehab', en: 'Rehab & Recovery', fa: 'بازتوانی و ریکاوری', ar: 'التأهيل والاستشفاء', de: 'Reha & Erholung' }
  ];

  function goalLabel(opt, lang) {
    return tr4(lang, opt.en, opt.fa, opt.ar, opt.de);
  }

  root.VarzinGoalOptions = TRAINING_GOAL_OPTIONS;

  function renderAuthScreen(ctx) {
    const A = root.VarzinArt;
    const {
      authMode,
      authRole,
      authError,
      authSelectedGoals,
      authGoalsOpen,
      authDraft,
      accounts,
      appState
    } = ctx;
    const draft = authDraft || {};
    const lang = appState.prefs.lang || 'EN';
    const isDark = appState.prefs.theme === 'dark' ||
      (appState.prefs.theme === 'system' && (!window.matchMedia || window.matchMedia('(prefers-color-scheme: dark)').matches));

    const selectedSet = authSelectedGoals instanceof Set ? authSelectedGoals : new Set(authSelectedGoals || []);
    const selectedGoalObjs = TRAINING_GOAL_OPTIONS.filter((g) => selectedSet.has(g.id));
    const hasDemo = (accounts || []).some((a) => a.id.startsWith('acc_demo_'));

    return `
      <div class="auth-shell col-gap">
        <div class="row-between">
          <span class="badge-pill good">${tr4(lang, '100% LOCAL · NO CLOUD', 'ذخیره‌سازی کاملاً آفلاین', 'تخزين محلي بالكامل', '100% LOKAL · OHNE CLOUD')}</span>
          <div class="row-gap">
            <button type="button" class="circle-icon-btn lang-icon-btn" data-action="open-lang-menu" aria-label="${tr4(lang, 'Select language', 'انتخاب زبان', 'اختر اللغة', 'Sprache wählen')}" title="${esc(lang)}">${A.icon('globe')}</button>
            <button type="button" class="circle-icon-btn theme-icon-btn" data-action="auth-toggle-theme" aria-label="${tr4(lang, isDark ? 'Switch to light mode' : 'Switch to dark mode', isDark ? 'تغییر به تم روشن' : 'تغییر به تم تیره', isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن', isDark ? 'Helles Design' : 'Dunkles Design')}" title="${tr4(lang, isDark ? 'Light mode' : 'Dark mode', isDark ? 'تم روشن' : 'تم تیره', isDark ? 'وضع فاتح' : 'وضع داكن', isDark ? 'Hell' : 'Dunkel')}">${A.icon(isDark ? 'sun' : 'moon')}</button>
          </div>
        </div>

        <div class="auth-brand-card card col-gap">
          <div class="row-gap">
            <img src="./icons/icon-192.png?v=1.3.2" alt="Varzin" class="auth-logo"/>
            <div>
              <h1 class="h1" style="letter-spacing:${lang === 'FA' || lang === 'AR' ? '0' : '-0.02em'}">VARZIN</h1>
            </div>
          </div>

          <div class="seg-pills" style="width:100%">
            <button type="button" class="seg-pill ${authMode === 'login' ? 'active' : ''}" style="flex:1" data-action="auth-mode" data-mode="login">${tr4(lang, 'Login', 'ورود', 'تسجيل الدخول', 'Anmelden')}</button>
            <button type="button" class="seg-pill ${authMode === 'register' ? 'active' : ''}" style="flex:1" data-action="auth-mode" data-mode="register">${tr4(lang, 'Register', 'ثبت‌نام', 'إنشاء حساب', 'Registrieren')}</button>
          </div>

          ${authError ? `<div class="auth-error-box">${esc(authError)}</div>` : ''}

          ${authMode === 'register' ? `
            <div class="col-gap">
              <span class="eyebrow">${tr4(lang, 'SELECT YOUR ROLE', 'انتخاب نقش حساب کاربری', 'اختر دورك', 'WÄHLE DEINE ROLLE')}</span>
              <div class="bento-2">
                <button type="button" class="role-card ${authRole === 'USER' ? 'active' : ''}" data-action="auth-role" data-role="USER">
                  <div class="h3">${tr4(lang, 'Athlete', 'ورزشکار', 'رياضي', 'Athlet')}</div>
                  <div class="muted" style="font-size:11px">${tr4(lang, 'Track lifts, nutrition, stats & plans', 'ثبت تمرین، تغذیه، پیشرفت و برنامه مربی', 'تتبع التمارين والتغذية والتقدم', 'Training, Ernährung, Stats & Pläne')}</div>
                </button>
                <button type="button" class="role-card ${authRole === 'COACH' ? 'active' : ''}" data-action="auth-role" data-role="COACH">
                  <div class="h3">${tr4(lang, 'Coach', 'مربی', 'مدرب', 'Trainer')}</div>
                  <div class="muted" style="font-size:11px">${tr4(lang, 'Manage clients, programs & backups', 'مدیریت شاگردان، طراحی برنامه، یادداشت و بکاپ', 'إدارة المتدربين والبرامج والنسخ', 'Klienten, Pläne & Backups verwalten')}</div>
                </button>
              </div>
              <div>
                <label class="field-label">${tr4(lang, 'Display Name', 'نام نمایشی', 'الاسم الكامل', 'Anzeigename')}</label>
                <input id="auth-reg-name" class="input" value="${esc(draft.name || '')}" placeholder="${tr4(lang, 'e.g. Sara Ahmadi', 'مثلاً سارا احمدی', 'مثال: سارة أحمدي', 'z.B. Sara Ahmadi')}"/>
              </div>
              <div>
                <label class="field-label">${tr4(lang, 'Username', 'نام کاربری', 'اسم المستخدم', 'Benutzername')}</label>
                <input id="auth-reg-user" class="input" value="${esc(draft.username || '')}" placeholder="${tr4(lang, 'min 3 chars', 'حداقل ۳ کاراکتر', '3 أحرف على الأقل', 'mind. 3 Zeichen')}"/>
              </div>
              <div>
                <label class="field-label">${tr4(lang, 'Password', 'رمز عبور', 'كلمة المرور', 'Passwort')}</label>
                <input id="auth-reg-pass" class="input" type="password" value="${esc(draft.password || '')}" placeholder="••••"/>
              </div>
              ${authRole === 'COACH' ? `
                <div>
                  <label class="field-label">${tr4(lang, 'Coaching Specialty (optional)', 'تخصص مربیگری (اختیاری)', 'تخصص التدريب (اختياري)', 'Spezialgebiet (optional)')}</label>
                  <input id="auth-reg-extra" class="input" value="${esc(draft.extra || '')}" placeholder="${tr4(lang, 'Hypertrophy & Nutrition', 'عضله‌سازی و تغذیه', 'بناء العضلات والتغذية', 'Hypertrophie & Ernährung')}"/>
                </div>
              ` : `
                <div class="goal-combo-wrap">
                  <label class="field-label">${tr4(lang, 'Training Goal', 'هدف تمرینی', 'هدف التدريب', 'Trainingsziel')}</label>
                  <button type="button" class="goal-combo-trigger ${authGoalsOpen ? 'open' : ''}" data-action="auth-toggle-goals" aria-expanded="${authGoalsOpen ? 'true' : 'false'}">
                    <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${selectedGoalObjs.length ? 'var(--ink)' : 'var(--muted)'}">
                      ${selectedGoalObjs.length
                        ? esc(selectedGoalObjs.map((g) => goalLabel(g, lang)).join(', '))
                        : tr4(lang, 'Select one or more goals', 'یک یا چند هدف انتخاب کنید', 'اختر هدفًا أو أكثر', 'Ein oder mehrere Ziele wählen')}
                    </span>
                    <span class="v-ico" style="color:var(--muted);transform:${authGoalsOpen ? 'rotate(180deg)' : 'none'};transition:transform 0.16s ease">${A.icon('chevronDown')}</span>
                  </button>
                  ${selectedGoalObjs.length ? `
                    <div class="goal-chips-row">
                      ${selectedGoalObjs.map((g) => `
                        <button type="button" class="goal-chip" data-action="auth-toggle-goal-opt" data-goal-id="${g.id}">
                          <span>${esc(goalLabel(g, lang))}</span>
                          <span style="display:inline-flex;width:12px;height:12px">${A.icon('close')}</span>
                        </button>
                      `).join('')}
                    </div>
                  ` : ''}
                  ${authGoalsOpen ? `
                    <div class="goal-combo-panel">
                      ${TRAINING_GOAL_OPTIONS.map((g) => {
                        const sel = selectedSet.has(g.id);
                        return `
                          <button type="button" class="goal-combo-option ${sel ? 'selected' : ''}" data-action="auth-toggle-goal-opt" data-goal-id="${g.id}">
                            <span>${esc(goalLabel(g, lang))}</span>
                            <span class="goal-check-box">${sel ? A.icon('check') : ''}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  ` : ''}
                </div>
              `}
              <button type="button" class="pill-btn peach-btn full" data-action="auth-submit-register">
                ${tr4(lang,
                  authRole === 'COACH' ? 'Create Coach Account' : 'Create Athlete Account',
                  authRole === 'COACH' ? 'ایجاد حساب مربی و ورود' : 'ایجاد حساب ورزشکار و ورود',
                  authRole === 'COACH' ? 'إنشاء حساب مدرب' : 'إنشاء حساب رياضي',
                  authRole === 'COACH' ? 'Trainer-Konto erstellen' : 'Athleten-Konto erstellen'
                )}
              </button>
            </div>
          ` : `
            <div class="col-gap">
              <div>
                <label class="field-label">${tr4(lang, 'Username', 'نام کاربری', 'اسم المستخدم', 'Benutzername')}</label>
                <input id="auth-login-user" class="input" value="${esc(draft.loginUser || '')}" placeholder="coach or athlete"/>
              </div>
              <div>
                <label class="field-label">${tr4(lang, 'Password', 'رمز عبور', 'كلمة المرور', 'Passwort')}</label>
                <input id="auth-login-pass" class="input" type="password" value="${esc(draft.loginPass || '')}" placeholder="••••"/>
              </div>
              <button type="button" class="pill-btn peach-btn full" data-action="auth-submit-login">
                ${tr4(lang, 'Sign In Offline', 'ورود به برنامه', 'تسجيل الدخول', 'Offline anmelden')}
              </button>
              ${hasDemo ? `
                <div class="sub-box" style="font-size:12px">
                  <strong>${tr4(lang, 'Demo Local Accounts:', 'حساب‌های نمونه آماده:', 'حسابات تجريبية محلية:', 'Demo-Konten (lokal):')}</strong>
                  <div class="muted" style="margin-top:4px">${tr4(lang, 'Coach', 'مربی', 'مدرب', 'Trainer')}: <code>coach</code> / <code>coach123</code> · ${tr4(lang, 'Athlete', 'ورزشکار', 'رياضي', 'Athlet')}: <code>athlete</code> / <code>user123</code></div>
                </div>
              ` : ''}
            </div>
          `}
        </div>

        ${(accounts && accounts.length) ? `
          <div class="card col-gap">
            <span class="eyebrow">${tr4(lang, 'SAVED LOCAL ACCOUNTS', 'پروفایل‌های ذخیره شده روی دستگاه', 'الحسابات المحلية المحفوظة', 'GESPEICHERTE LOKALE KONTEN')}</span>
            ${accounts.map((acc) => `
              <div class="sub-box card-interactive row-between" data-action="auth-quick-login" data-id="${esc(acc.id)}">
                <div>
                  <strong>${esc(acc.displayName)}</strong>
                  <div class="muted">@${esc(acc.username)}</div>
                </div>
                <div class="row-gap">
                  <span class="badge-pill ${acc.role === 'COACH' ? 'warn' : 'good'}">${acc.role === 'COACH' ? tr4(lang, 'COACH', 'مربی', 'مدرب', 'TRAINER') : tr4(lang, 'ATHLETE', 'ورزشکار', 'رياضي', 'ATHLET')}</span>
                  ${A.icon('chevron')}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="muted" style="text-align:center;font-size:11px">
          ${tr4(lang,
            'Zero servers, zero cloud accounts. All data & media stay private on this device.',
            'تمام داده‌ها و تصاویر بدون نیاز به اینترنت و سرور، فقط در حافظه این دستگاه ذخیره می‌شوند.',
            'بدون خوادم أو سحابة. تبقى جميع البيانات والوسائط خاصة على هذا الجهاز.',
            'Keine Server, keine Cloud. Alle Daten & Medien bleiben lokal auf diesem Gerät.'
          )}
        </div>
        <div class="row-gap" style="justify-content:center;font-size:11px">
          <span class="muted">Varzin v1.3.2</span>
          <button type="button" class="pill-btn small" data-action="force-refresh-app">${tr4(lang, 'Force Refresh', 'به‌روزرسانی نسخه', 'تحديث التطبيق', 'Neu laden')}</button>
        </div>
      </div>
    `;
  }

  function clientAvatarHtml(client, Repo, size = 46) {
    const url = client && client.avatarMediaId ? Repo.getMediaUrl(client.avatarMediaId) : null;
    if (url) {
      return `<img src="${url}" alt="${esc(client.fullName)}" class="client-avatar-img" style="width:${size}px;height:${size}px"/>`;
    }
    const init = (client && client.fullName ? client.fullName.trim().charAt(0) : 'C').toUpperCase();
    return `<div class="client-avatar-fallback" style="width:${size}px;height:${size}px">${esc(init)}</div>`;
  }

  function trGoal(raw, lang) {
    const s = String(raw || '').trim();
    if (!s) return tr4(lang, 'Fitness', 'تناسب اندام عمومی', 'اللياقة العامة', 'Allgemeine Fitness');
    const norm = s.toUpperCase().replace(/[\s-]+/g, '_');
    if (norm.includes('HYPERTROPHY') || norm.includes('MUSCLE_GAIN')) return tr4(lang, 'Hypertrophy', 'عضله‌سازی', 'بناء العضلات', 'Muskelaufbau');
    if (norm.includes('RECOMP')) return tr4(lang, 'Body Recomposition', 'فرم‌دهی و ریکامپ', 'إعادة تشكيل الجسم', 'Körperrekomposition');
    if (norm.includes('FAT_LOSS') || norm.includes('CUT') || norm.includes('WEIGHT_LOSS')) return tr4(lang, 'Fat Loss', 'چربی‌سوزی', 'حرق الدهون', 'Fettabbau');
    if (norm.includes('STRENGTH')) return tr4(lang, 'Strength', 'افزایش قدرت', 'زيادة القوة', 'Kraftaufbau');
    if (norm.includes('ENDURANCE') || norm.includes('CARDIO')) return tr4(lang, 'Endurance', 'استقامت و هوازی', 'التحمل', 'Ausdauer');
    if (norm.includes('MOBILITY') || norm.includes('FLEXIBILITY')) return tr4(lang, 'Mobility', 'انعطاف و موبیلیتی', 'المرونة', 'Beweglichkeit');
    if (norm.includes('REHAB') || norm.includes('RECOVERY')) return tr4(lang, 'Rehab & Recovery', 'بازتوانی و ریکاوری', 'التأهيل والاستشفاء', 'Reha & Erholung');
    if (norm.includes('MAINTENANCE')) return tr4(lang, 'Maintenance', 'تثبیت وزن', 'الحفاظ على الوزن', 'Erhaltung');
    if (norm.includes('FITNESS')) return tr4(lang, 'Fitness', 'تناسب اندام عمومی', 'اللياقة العامة', 'Allgemeine Fitness');
    return s;
  }

  function trStatus(st, lang) {
    const v = String(st || '').toUpperCase();
    if (v === 'ACTIVE') return tr4(lang, 'ACTIVE', 'فعال', 'نشط', 'AKTIV');
    if (v === 'PAUSED') return tr4(lang, 'PAUSED', 'متوقف', 'متوقف', 'PAUSIERT');
    if (v === 'ARCHIVED') return tr4(lang, 'ARCHIVED', 'بایگانی', 'مؤرشف', 'ARCHIVIERT');
    if (v === 'SCHEDULED') return tr4(lang, 'SCHEDULED', 'زمان‌بندی‌شده', 'مجدول', 'GEPLANT');
    if (v === 'IN_PROGRESS') return tr4(lang, 'IN PROGRESS', 'در حال اجرا', 'قيد التنفيذ', 'LÄUFT');
    if (v === 'COMPLETED') return tr4(lang, 'COMPLETED', 'تکمیل‌شده', 'مكتمل', 'FERTIG');
    return st || '';
  }

  function trNoteCategory(cat, lang) {
    const v = String(cat || 'Note').trim();
    if (v === 'Form Cue') return tr4(lang, 'Form Cue', 'نکته تکنیکی', 'ملاحظة الأداء', 'Technikhinweis');
    if (v === 'Check-in') return tr4(lang, 'Check-in', 'بررسی وضعیت', 'متابعة', 'Check-in');
    if (v === 'Nutrition') return tr4(lang, 'Nutrition', 'تغذیه', 'التغذية', 'Ernährung');
    if (v === 'Recovery') return tr4(lang, 'Recovery', 'ریکاوری', 'الاستشفاء', 'Erholung');
    if (v === 'Note') return tr4(lang, 'Note', 'یادداشت', 'ملاحظة', 'Notiz');
    return v;
  }

  function dateLocale(lang) {
    if (lang === 'FA') return 'fa-IR';
    if (lang === 'AR') return 'ar';
    if (lang === 'DE') return 'de-DE';
    return 'en-US';
  }

  function renderCoachDashboard(ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const { activeAccount, coachProfiles, clients, programs, assignments, notes, meta, storageInfo, appState } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => tr4(lang, en, fa, ar, de);
    const profile = coachProfiles.find((c) => c.id === activeAccount.linkedProfileId) || coachProfiles[0] || { displayName: activeAccount.displayName, specialty: tx('Coach', 'مربی', 'مدرب', 'Trainer') };
    const activeClients = clients.filter((c) => c.status === 'ACTIVE');
    const activeAsgn = assignments.filter((a) => a.status === 'ACTIVE');
    const scheduledCount = (appState.scheduledSessions || []).filter((s) => s.status === 'SCHEDULED').length;
    const backupStatusText = (!meta.lastBackupStatus || meta.lastBackupStatus === 'Not backed up yet' || meta.lastBackupStatus === 'Never')
      ? tx('Not backed up yet', 'هنوز بکاپ گرفته نشده', 'لم يتم النسخ الاحتياطي بعد', 'Noch kein Backup')
      : meta.lastBackupStatus;

    return `
      <div class="row-between">
        <div>
          <span class="eyebrow" style="color:var(--peach)">${tx('COACH STUDIO', 'پنل مربیگری', 'استوديو المدرب', 'TRAINER-STUDIO')}</span>
          <h1 class="h1">${esc(profile.displayName || activeAccount.displayName)}</h1>
          <div class="muted">${esc(profile.specialty || '')}</div>
        </div>
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="auth-logout" title="${tx('Switch Account', 'تغییر حساب / خروج', 'تبديل الحساب', 'Konto wechseln')}" aria-label="${tx('Switch Account', 'تغییر حساب / خروج', 'تبديل الحساب', 'Konto wechseln')}">${A.icon('logout')}</button>
          <button type="button" class="circle-icon-btn" data-action="nav" data-route="settings" title="${tx('Settings', 'تنظیمات', 'الإعدادات', 'Einstellungen')}" aria-label="${tx('Settings', 'تنظیمات', 'الإعدادات', 'Einstellungen')}">${A.icon('settings')}</button>
        </div>
      </div>

      <div class="bento-2">
        <div class="card card-interactive col-gap" data-action="jump-tab" data-tab="coach-clients">
          <span class="eyebrow">${tx('ACTIVE CLIENTS', 'شاگردان فعال', 'المتدربون النشطون', 'AKTIVE KLIENTEN')}</span>
          <div class="metric-val mono">${activeClients.length} <span class="muted" style="font-size:13px">/ ${clients.length}</span></div>
          <div class="muted">${tx(`${activeAsgn.length} assigned plans`, `${activeAsgn.length} برنامه فعال`, `${activeAsgn.length} خطة معينة`, `${activeAsgn.length} zugewiesene Pläne`)}</div>
        </div>
        <div class="card card-interactive col-gap" data-action="jump-tab" data-tab="coach-programs">
          <span class="eyebrow">${tx('PROGRAMS', 'برنامه‌های تمرینی', 'البرامج التدريبية', 'PROGRAMME')}</span>
          <div class="metric-val mono">${programs.length}</div>
          <div class="muted">${tx(`${scheduledCount} scheduled sessions`, `${scheduledCount} جلسه زمان‌بندی‌شده`, `${scheduledCount} جلسات مجدولة`, `${scheduledCount} geplante Einheiten`)}</div>
        </div>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <div>
            <span class="eyebrow">${tx('OFFLINE BACKUP & STORAGE', 'بکاپ و حافظه آفلاین', 'النسخ الاحتياطي والتخزين المحلي', 'OFFLINE-BACKUP & SPEICHER')}</span>
            <div style="font-weight:800;margin-top:2px">${meta.lastBackupAt ? new Date(meta.lastBackupAt).toLocaleString(dateLocale(lang)) : tx('Not backed up yet', 'هنوز بکاپ گرفته نشده', 'لم يتم النسخ الاحتياطي بعد', 'Noch kein Backup')}</div>
            <div class="muted">${esc(backupStatusText)}${storageInfo ? ` · ${Repo.formatBytes(storageInfo.dataBytes + storageInfo.mediaBytes)} (${tx(`${storageInfo.mediaCount} media`, `${storageInfo.mediaCount} فایل رسانه`, `${storageInfo.mediaCount} وسائط`, `${storageInfo.mediaCount} Medien`)})` : ''}</div>
          </div>
          <button type="button" class="pill-btn small peach-btn" data-action="export-zip">${tx('Export ZIP', 'خروجی ZIP', 'تصدير ZIP', 'ZIP-Export')}</button>
        </div>
      </div>

      <div class="bento-2">
        <button type="button" class="pill-btn peach-btn full" data-action="open-client-modal">${tx('+ New Client', '+ شاگرد جدید', '+ متدرب جديد', '+ Neuer Klient')}</button>
        <button type="button" class="pill-btn full" data-action="open-program-modal">${tx('+ New Program', '+ برنامه جدید', '+ برنامج جديد', '+ Neues Programm')}</button>
      </div>

      <div class="card col-gap" style="border-color:rgba(168,238,45,0.45)">
        <div class="row-between">
          <div>
            <span class="eyebrow" style="color:var(--peach)">${tx('COACH INVITE CODE', 'کد دعوت مربی (محلی)', 'رمز دعوة المدرب', 'TRAINER-EINLADUNGSCODE')}</span>
            <div class="h2 mono" style="margin-top:2px;letter-spacing:0.06em" data-no-i18n>${esc(profile.inviteCode || 'VRZ-4821')}</div>
            <div class="muted">${tx('Share locally so athletes can link to your coaching profile.', 'ورزشکاران روی همین دستگاه با این کد به شما متصل می‌شوند.', 'شارك الرمز محلياً ليرتبط المتدربون بحسابك.', 'Lokal teilen, damit Sportler sich verbinden können.')}</div>
          </div>
          <button type="button" class="pill-btn small peach-btn" data-action="copy-invite-code" data-code="${esc(profile.inviteCode || 'VRZ-4821')}">${tx('Copy', 'کپی کد', 'نسخ', 'Kopieren')}</button>
        </div>
      </div>

      <div class="card card-interactive row-between" data-action="nav" data-route="gym-hub" style="border-color:rgba(139,224,46,0.45)">
        <div>
          <div class="h3">${tx('Gym Hub · Group Classes', 'باشگاه و کلاس‌های گروهی', 'النادي · الحصص الجماعية', 'Studio · Gruppenkurse')}</div>
          <div class="muted">${tx(`${(appState.gymClasses || []).length} classes · manage schedule, capacity & roster`, `${(appState.gymClasses || []).length} کلاس فعال · مدیریت ظرفیت و حضور`, `${(appState.gymClasses || []).length} حصص · إدارة المواعيد والسعة`, `${(appState.gymClasses || []).length} Kurse · Zeitplan & Kapazität`)}</div>
        </div>
        ${A.icon('chevron')}
      </div>

      <div class="card card-interactive row-between" data-action="nav" data-route="coach" style="border-color:rgba(168,238,45,0.45)">
        <div>
          <div class="h3">${tx('Smart Science & DRI Engine', 'موتور علمی انرژی و تغذیه', 'محرك الطاقة والتغذية العلمي', 'Wissenschafts- & DRI-Engine')}</div>
          <div class="muted">${tx('BMR calculator, dietary protocols & 11 fitness tests', 'محاسبه BMR، پروتکل غذایی و تست‌های آمادگی برای شاگردان', 'حاسبة BMR والأنظمة الغذائية و11 اختبار لياقة', 'BMR-Rechner, Diätprotokolle & 11 Fitnesstests')}</div>
        </div>
        ${A.icon('chevron')}
      </div>

      <div class="row-between">
        <h3 class="h2">${tx('Client Roster', 'لیست شاگردان', 'قائمة المتدربين', 'Klientenliste')}</h3>
        <button type="button" class="pill-btn small" data-action="jump-tab" data-tab="coach-clients">${tx(`All (${clients.length})`, `مشاهده همه (${clients.length})`, `الكل (${clients.length})`, `Alle (${clients.length})`)}</button>
      </div>

      ${clients.length ? clients.slice(0, 6).map((cl) => {
        const cAsgn = assignments.filter((a) => a.clientId === cl.id && a.status === 'ACTIVE').length;
        const cNotes = notes.filter((n) => n.clientId === cl.id).length;
        return `<div class="card card-interactive row-between" data-action="nav" data-route="coach-client:${esc(cl.id)}">
          <div class="row-gap" style="flex:1;min-width:0">
            ${clientAvatarHtml(cl, Repo, 48)}
            <div style="min-width:0">
              <div class="h3">${esc(cl.fullName)}</div>
              <div class="muted">${esc(trGoal(cl.goal, lang))} · ${tx(`${cAsgn} plan · ${cNotes} notes`, `${cAsgn} برنامه · ${cNotes} یادداشت`, `${cAsgn} خطة · ${cNotes} ملاحظات`, `${cAsgn} Plan · ${cNotes} Notizen`)}</div>
            </div>
          </div>
          <div class="row-gap">
            <span class="badge-pill ${cl.status === 'ACTIVE' ? 'good' : ''}">${esc(trStatus(cl.status, lang))}</span>
            ${A.icon('chevron')}
          </div>
        </div>`;
      }).join('') : `<div class="card muted">${tx('No clients yet. Tap "+ New Client" to create your first athlete profile.', 'هنوز شاگردی ثبت نشده است. با دکمه + شاگرد جدید شروع کنید.', 'لا يوجد متدربون بعد. اضغط "+ متدرب جديد" للبدء.', 'Noch keine Klienten. Tippe "+ Neuer Klient", um zu starten.')}</div>`}
    `;
  }

  function renderCoachClients(ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const { clients, assignments, appState, coachClientQuery } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => tr4(lang, en, fa, ar, de);
    const q = (coachClientQuery || '').trim().toLowerCase();
    const filtered = clients.filter((c) => !q || c.fullName.toLowerCase().includes(q) || (c.goal || '').toLowerCase().includes(q) || trGoal(c.goal, lang).toLowerCase().includes(q));

    return `
      <div class="row-between">
        <div>
          <span class="eyebrow">${tx('ROSTER', 'مدیریت شاگردان', 'القائمة', 'KADER')}</span>
          <h1 class="h1">${tx('Clients', 'شاگردان', 'المتدربون', 'Klienten')} (${clients.length})</h1>
        </div>
        <button type="button" class="pill-btn small peach-btn" data-action="open-client-modal">${tx('+ Client', '+ شاگرد', '+ متدرب', '+ Klient')}</button>
      </div>

      <input id="coach-client-search" class="input" type="search" placeholder="${tx('Search client name or goal...', 'جستجوی نام یا هدف...', 'ابحث بالاسم أو الهدف...', 'Name oder Ziel suchen...')}" value="${esc(coachClientQuery || '')}"/>

      ${filtered.length ? filtered.map((cl) => {
        const activePlan = assignments.find((a) => a.clientId === cl.id && a.status === 'ACTIVE');
        return `<div class="card card-interactive row-between" data-action="nav" data-route="coach-client:${esc(cl.id)}">
          <div class="row-gap" style="flex:1;min-width:0">
            ${clientAvatarHtml(cl, Repo, 50)}
            <div style="min-width:0">
              <div class="h3">${esc(cl.fullName)}</div>
              <div class="muted">${esc(trGoal(cl.goal, lang))} · ${cl.startingWeightKg} kg · ${tx(`${cl.age}y`, `${cl.age} سال`, `${cl.age} سنة`, `${cl.age} J.`)}</div>
              <div class="chip-row" style="margin-top:4px">
                <span class="badge-pill ${cl.status === 'ACTIVE' ? 'good' : ''}">${esc(trStatus(cl.status, lang))}</span>
                ${activePlan ? `<span class="badge-pill warn">${tx('Assigned', 'دارای برنامه', 'مُعيّن', 'Zugewiesen')}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="row-gap">
            <button type="button" class="circle-icon-btn" data-action="del-client" data-id="${esc(cl.id)}" title="${tx('Delete', 'حذف', 'حذف', 'Löschen')}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            ${A.icon('chevron')}
          </div>
        </div>`;
      }).join('') : `<div class="card muted">${tx('No matching clients found.', 'شاگردی یافت نشد.', 'لم يتم العثور على متدربين مطابقين.', 'Keine passenden Klienten gefunden.')}</div>`}
    `;
  }

  function renderCoachClientDetail(clientId, ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const { clients, programs, assignments, notes, appState } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => tr4(lang, en, fa, ar, de);
    const cl = clients.find((c) => c.id === clientId);
    if (!cl) {
      return `<div class="row-gap"><button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button><h1 class="h2">${tx('Client not found', 'شاگرد یافت نشد', 'لم يتم العثور على المتدرب', 'Klient nicht gefunden')}</h1></div>`;
    }
    const clAssignments = assignments.filter((a) => a.clientId === cl.id);
    const clNotes = notes.filter((n) => n.clientId === cl.id).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt - a.updatedAt);
    const clPhotos = (appState.photos || []).filter((p) => p.clientId === cl.id);
    const clMetrics = (appState.bodyMetrics || []).filter((m) => m.clientId === cl.id).slice().reverse();
    const clSched = (appState.scheduledSessions || []).filter((s) => s.clientId === cl.id);

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
          <h1 class="h2">${esc(cl.fullName)}</h1>
        </div>
        <div class="row-gap">
          <button type="button" class="pill-btn small" data-action="open-edit-client" data-id="${esc(cl.id)}">${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}</button>
        </div>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <div class="row-gap">
            ${clientAvatarHtml(cl, Repo, 64)}
            <div>
              <div class="h3">${esc(cl.fullName)}</div>
              <div class="muted">${esc(trGoal(cl.goal, lang))} · ${tx(`${cl.age}y`, `${cl.age} سال`, `${cl.age} سنة`, `${cl.age} J.`)} · ${cl.heightCm} cm · ${cl.startingWeightKg} kg</div>
              <span class="badge-pill ${cl.status === 'ACTIVE' ? 'good' : ''}" style="margin-top:4px">${esc(trStatus(cl.status, lang))}</span>
            </div>
          </div>
        </div>
        <div class="row-gap">
          <label class="pill-btn small" style="cursor:pointer">
            <span>${cl.avatarMediaId ? tx('Replace Photo', 'تغییر عکس', 'تغيير الصورة', 'Foto ersetzen') : tx('+ Profile Photo', '+ عکس پروفایل', '+ صورة شخصية', '+ Profilfoto')}</span>
            <input type="file" accept="image/*" style="display:none" data-action="upload-client-avatar" data-cid="${esc(cl.id)}"/>
          </label>
          ${cl.avatarMediaId ? `<button type="button" class="pill-btn small danger-btn" data-action="del-client-avatar" data-cid="${esc(cl.id)}">${tx('Remove', 'حذف عکس', 'إزالة', 'Entfernen')}</button>` : ''}
        </div>
      </div>

      <!-- Programs Assigned -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('ASSIGNED PROGRAMS', 'برنامه‌های تخصیص‌یافته', 'البرامج المعينة', 'ZUGEWIESENE PROGRAMME')}</span>
          <button type="button" class="pill-btn small peach-btn" data-action="open-assign-program" data-cid="${esc(cl.id)}">${tx('+ Assign', '+ تخصیص برنامه', '+ تعيين', '+ Zuweisen')}</button>
        </div>
        ${clAssignments.length ? clAssignments.map((a) => {
          const prog = programs.find((p) => p.id === a.programId);
          return `<div class="sub-box col-gap">
            <div class="row-between">
              <div>
                <strong>${esc(prog ? prog.title : a.programId)}</strong>
                <div class="muted">${esc(a.notes || (prog ? trGoal(prog.goal, lang) : ''))}</div>
              </div>
              <button type="button" class="circle-icon-btn" data-action="del-assignment" data-id="${esc(a.id)}" aria-label="${tx('Unassign', 'لغو انتساب', 'إلغاء التعيين', 'Entfernen')}">${A.icon('trash')}</button>
            </div>
            ${prog && prog.days ? `<div class="chip-row">${prog.days.map((d) => `
              <button type="button" class="chip" data-action="start-program-day" data-pid="${esc(prog.id)}" data-did="${esc(d.id)}" data-cid="${esc(cl.id)}">▶ ${esc(d.title)}</button>
            `).join('')}</div>` : ''}
          </div>`;
        }).join('') : `<div class="muted">${tx('No program assigned yet.', 'هنوز برنامه‌ای اختصاص داده نشده.', 'لم يتم تعيين برنامج بعد.', 'Noch kein Programm zugewiesen.')}</div>`}
      </div>

      <!-- Scheduled Sessions -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('SCHEDULED SESSIONS', 'جلسات زمان‌بندی‌شده', 'الجلسات المجدولة', 'GEPLANTE EINHEITEN')}</span>
          <button type="button" class="pill-btn small" data-action="open-schedule-session" data-cid="${esc(cl.id)}">${tx('+ Schedule', '+ زمان‌بندی جلسه', '+ جدولة', '+ Planen')}</button>
        </div>
        ${clSched.length ? clSched.map((s) => `
          <div class="sub-box row-between">
            <div>
              <strong>${esc(s.title)}</strong>
              <div class="muted">${new Date(s.scheduledForMs).toLocaleDateString(dateLocale(lang))} · ${tx(`${s.slugs.length} exercises`, `${s.slugs.length} حرکت`, `${s.slugs.length} تمارين`, `${s.slugs.length} Übungen`)} · ${esc(trStatus(s.status, lang))}</div>
            </div>
            <div class="row-gap">
              ${s.status === 'SCHEDULED' ? `<button type="button" class="pill-btn small peach-btn" data-action="start-scheduled" data-id="${esc(s.id)}">${tx('Start', 'شروع', 'بدء', 'Start')}</button>` : ''}
              <button type="button" class="circle-icon-btn" data-action="del-scheduled" data-id="${esc(s.id)}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          </div>
        `).join('') : `<div class="muted">${tx('No scheduled sessions.', 'جلسه‌ای ثبت نشده.', 'لا توجد جلسات مجدولة.', 'Keine geplanten Einheiten.')}</div>`}
      </div>

      <!-- Measurements -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('BODY MEASUREMENTS', 'اندازه‌گیری‌های بدنی', 'قياسات الجسم', 'KÖRPERMESSUNGEN')}</span>
          <button type="button" class="pill-btn small" data-action="open-client-measure" data-cid="${esc(cl.id)}">${tx('+ Measure', '+ ثبت اندازه‌گیری', '+ قياس', '+ Messwert')}</button>
        </div>
        ${clMetrics.length ? clMetrics.slice(0, 6).map((m) => `
          <div class="sub-box row-between">
            <span>${new Date(m.timestampMs || Date.now()).toLocaleDateString(dateLocale(lang))}</span>
            <strong class="mono">${m.weightKg ? `${m.weightKg} kg` : ''}${m.bodyFatPct ? ` · ${m.bodyFatPct}% BF` : ''}${m.waistCm ? ` · ${m.waistCm} cm W` : ''}${m.chestCm ? ` · ${m.chestCm} cm Ch` : ''}${m.armCm ? ` · ${m.armCm} cm Arm` : ''}</strong>
          </div>
        `).join('') : `<div class="muted">${tx('No client measurements recorded yet.', 'اندازه‌گیری ثبت نشده.', 'لا توجد قياسات مسجلة بعد.', 'Noch keine Messwerte erfasst.')}</div>`}
      </div>

      <!-- Client Progress Photos -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('PROGRESS PHOTOS', 'تصاویر پیشرفت شاگرد', 'صور التقدم', 'FORTSCHRITTSFOTOS')} (${clPhotos.length})</span>
          <label class="pill-btn small" style="cursor:pointer">
            <span>${tx('+ Photo', '+ عکس', '+ صورة', '+ Foto')}</span>
            <input type="file" accept="image/*" style="display:none" data-action="upload-client-photo" data-cid="${esc(cl.id)}"/>
          </label>
        </div>
        <div class="photo-grid-4">
          ${clPhotos.map((ph) => {
            const url = Repo.getMediaUrl(ph.mediaId) || ph.dataUrl;
            if (!url) return '';
            return `<div class="photo-slot" data-action="inspect-photo-id" data-id="${esc(ph.id)}"><img src="${url}" alt="${tx('Client progress', 'پیشرفت شاگرد', 'تقدم المتدرب', 'Fortschritt')}"/></div>`;
          }).join('')}
          ${Array.from({ length: Math.max(1, 4 - clPhotos.length) }).map(() => `<label class="photo-slot" style="cursor:pointer">${A.icon('camera')}<span>${tx('Photo', 'عکس', 'صورة', 'Foto')}</span><input type="file" accept="image/*" style="display:none" data-action="upload-client-photo" data-cid="${esc(cl.id)}"/></label>`).join('')}
        </div>
      </div>

      <!-- Coach Notes -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('COACH NOTES', 'یادداشت‌های مربی', 'ملاحظات المدرب', 'TRAINERNOTIZEN')} (${clNotes.length})</span>
          <button type="button" class="pill-btn small peach-btn" data-action="open-coach-note" data-cid="${esc(cl.id)}">${tx('+ Note', '+ یادداشت', '+ ملاحظة', '+ Notiz')}</button>
        </div>
        ${clNotes.length ? clNotes.map((n) => `
          <div class="sub-box col-gap" style="${n.pinned ? 'border-color:var(--peach)' : ''}">
            <div class="row-between">
              <div class="row-gap">
                <span class="badge-pill ${n.pinned ? 'warn' : ''}">${esc(trNoteCategory(n.category, lang))}</span>
                <strong>${esc(n.title)}</strong>
              </div>
              <div class="row-gap">
                <button type="button" class="pill-btn small" data-action="toggle-note-pin" data-id="${esc(n.id)}">${n.pinned ? tx('Unpin', 'برداشتن سنجاق', 'إلغاء التثبيت', 'Lösen') : tx('Pin', 'سنجاق', 'تثبيت', 'Anheften')}</button>
                <button type="button" class="circle-icon-btn" data-action="del-coach-note" data-id="${esc(n.id)}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
              </div>
            </div>
            <div class="muted">${esc(n.body)}</div>
          </div>
        `).join('') : `<div class="muted">${tx('No coaching notes yet.', 'یادداشتی ثبت نشده.', 'لا توجد ملاحظات بعد.', 'Noch keine Notizen.')}</div>`}
      </div>
    `;
  }

  function renderCoachPrograms(ctx) {
    const A = root.VarzinArt;
    const { programs, assignments, clients, appState } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => tr4(lang, en, fa, ar, de);

    return `
      <div class="row-between">
        <div>
          <span class="eyebrow">${tx('COACH PROGRAMS', 'طراحی تمرین', 'برامج المدرب', 'TRAININGSPROGRAMME')}</span>
          <h1 class="h1">${tx('Programs', 'برنامه‌های تمرینی', 'البرامج', 'Programme')} (${programs.length})</h1>
        </div>
        <button type="button" class="pill-btn small peach-btn" data-action="open-program-modal">${tx('+ New', '+ برنامه جدید', '+ برنامج جديد', '+ Neu')}</button>
      </div>

      ${programs.length ? programs.map((prog) => {
        const asgnCount = assignments.filter((a) => a.programId === prog.id && a.status === 'ACTIVE').length;
        const exTotal = (prog.days || []).reduce((s, d) => s + (d.exercises ? d.exercises.length : 0), 0);
        return `<div class="card col-gap">
          <div class="row-between">
            <div>
              <div class="h3">${esc(prog.title)}</div>
              <div class="muted">${esc(trGoal(prog.goal, lang))} · ${tx(`${prog.durationWeeks || 4}w · ${(prog.days || []).length} days · ${exTotal} exercises`, `${prog.durationWeeks || 4} هفته · ${(prog.days || []).length} روز · ${exTotal} حرکت`, `${prog.durationWeeks || 4} أ · ${(prog.days || []).length} أيام · ${exTotal} تمرين`, `${prog.durationWeeks || 4}W · ${(prog.days || []).length} Tage · ${exTotal} Übungen`)}</div>
            </div>
            <button type="button" class="circle-icon-btn" data-action="del-program" data-id="${esc(prog.id)}" aria-label="${tx('Delete program', 'حذف برنامه', 'حذف البرنامج', 'Programm löschen')}">${A.icon('trash')}</button>
          </div>
          ${prog.description ? `<div class="muted">${esc(prog.description)}</div>` : ''}
          ${(prog.days || []).map((d) => `
            <div class="sub-box row-between">
              <div>
                <strong>${esc(d.title)}</strong>
                <div class="muted">${(d.exercises || []).map((e) => e.exerciseName || e.slug).join(', ')}</div>
              </div>
            </div>
          `).join('')}
          <div class="row-between">
            <span class="badge-pill good">${tx(`${asgnCount} assigned`, `${asgnCount} انتساب فعال`, `${asgnCount} مُعيّن`, `${asgnCount} zugewiesen`)}</span>
            ${clients.length ? `<button type="button" class="pill-btn small peach-btn" data-action="open-assign-program-pick" data-pid="${esc(prog.id)}">${tx('Assign to Client', 'انتساب به شاگرد', 'تعيين لمتدرب', 'Klienten zuweisen')}</button>` : ''}
          </div>
        </div>`;
      }).join('') : `<div class="card muted">${tx('No training programs yet. Tap "+ New" to create a multi-day split.', 'برنامه‌ای وجود ندارد. دکمه + برنامه جدید را بزنید.', 'لا توجد برامج تدريب بعد. اضغط "+ برنامج جديد" للبدء.', 'Noch keine Programme. Tippe "+ Neu", um einen Plan zu erstellen.')}</div>`}
    `;
  }

  const api = {
    renderAuthScreen,
    renderCoachDashboard,
    renderCoachClients,
    renderCoachClientDetail,
    renderCoachPrograms
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.VarzinCoachUI = api;
})(typeof window !== 'undefined' ? window : globalThis);
