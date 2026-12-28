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

  function renderAuthScreen(ctx) {
    const A = root.VarzinArt;
    const {
      authMode,
      authError,
      authDraft,
      accounts,
      appState
    } = ctx;
    const draft = authDraft || {};
    const lang = appState.prefs.lang || 'EN';
    const isDark = appState.prefs.theme === 'dark' ||
      (appState.prefs.theme === 'system' && (!window.matchMedia || window.matchMedia('(prefers-color-scheme: dark)').matches));

    const coachAccounts = (accounts || []).filter((a) => a.role === 'COACH');
    const hasDemo = coachAccounts.some((a) => a.id.startsWith('acc_demo_'));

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
              <div>
                <label class="field-label">${tr4(lang, 'Display Name', 'نام نمایشی', 'الاسم الكامل', 'Anzeigename')}</label>
                <input id="auth-reg-name" class="input" value="${esc(draft.name || '')}" placeholder="${tr4(lang, 'e.g. Coach Sara', 'مثلاً مربی سارا', 'مثال: المدربة سارة', 'z.B. Trainerin Sara')}"/>
              </div>
              <div>
                <label class="field-label">${tr4(lang, 'Username', 'نام کاربری', 'اسم المستخدم', 'Benutzername')}</label>
                <input id="auth-reg-user" class="input" value="${esc(draft.username || '')}" placeholder="${tr4(lang, 'min 3 chars', 'حداقل ۳ کاراکتر', '3 أحرف على الأقل', 'mind. 3 Zeichen')}"/>
              </div>
              <div>
                <label class="field-label">${tr4(lang, 'Password', 'رمز عبور', 'كلمة المرور', 'Passwort')}</label>
                <input id="auth-reg-pass" class="input" type="password" value="${esc(draft.password || '')}" placeholder="••••"/>
              </div>
              <div>
                <label class="field-label">${tr4(lang, 'Coaching Specialty (optional)', 'تخصص مربیگری (اختیاری)', 'تخصص التدريب (اختياري)', 'Spezialgebiet (optional)')}</label>
                <input id="auth-reg-extra" class="input" value="${esc(draft.extra || '')}" placeholder="${tr4(lang, 'Hypertrophy & Nutrition', 'عضله‌سازی و تغذیه', 'بناء العضلات والتغذية', 'Hypertrophie & Ernährung')}"/>
              </div>
              <button type="button" class="pill-btn peach-btn full" data-action="auth-submit-register">
                ${tr4(lang, 'Create Coach Account', 'ایجاد حساب مربی و ورود', 'إنشاء حساب مدرب', 'Trainer-Konto erstellen')}
              </button>
            </div>
          ` : `
            <div class="col-gap">
              <div>
                <label class="field-label">${tr4(lang, 'Username', 'نام کاربری', 'اسم المستخدم', 'Benutzername')}</label>
                <input id="auth-login-user" class="input" value="${esc(draft.loginUser || '')}" placeholder="coach"/>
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
                  <strong>${tr4(lang, 'Demo Coach Account:', 'حساب نمونه مربی:', 'حساب مدرب تجريبي:', 'Demo-Trainerkonto:')}</strong>
                  <div class="muted" style="margin-top:4px">${tr4(lang, 'Coach', 'مربی', 'مدرب', 'Trainer')}: <code>coach</code> / <code>coach123</code></div>
                </div>
              ` : ''}
            </div>
          `}
        </div>

        ${coachAccounts.length ? `
          <div class="card col-gap">
            <span class="eyebrow">${tr4(lang, 'SAVED COACH ACCOUNTS', 'حساب‌های مربی ذخیره شده روی دستگاه', 'حسابات المدربين المحفوظة', 'GESPEICHERTE TRAINERKONTEN')}</span>
            ${coachAccounts.map((acc) => `
              <div class="sub-box card-interactive row-between" data-action="auth-quick-login" data-id="${esc(acc.id)}">
                <div>
                  <strong>${esc(acc.displayName)}</strong>
                  <div class="muted">@${esc(acc.username)}</div>
                </div>
                <div class="row-gap">
                  <span class="badge-pill warn">${tr4(lang, 'COACH', 'مربی', 'مدرب', 'TRAINER')}</span>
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

  function renderCoachHeaderBar(ctx, eyebrow, title, subtitle) {
    const A = root.VarzinArt;
    const { appState } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const isDark = appState.prefs.theme === 'dark' ||
      (appState.prefs.theme === 'system' && (!window.matchMedia || window.matchMedia('(prefers-color-scheme: dark)').matches));
    return `
      <div class="row-between" style="gap:8px;align-items:center">
        <div style="min-width:0;flex:1">
          <span class="eyebrow" style="color:var(--peach)">${esc(eyebrow)}</span>
          <h1 class="h1" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(title)}</h1>
          ${subtitle ? `<div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(subtitle)}</div>` : ''}
        </div>
        <div class="row-gap" style="flex-shrink:0">
          <button type="button" class="circle-icon-btn lang-icon-btn" data-action="open-lang-menu" aria-label="${tr4(lang, 'Select language', 'انتخاب زبان', 'اختر اللغة', 'Sprache wählen')}" title="${esc(lang)}">${A.icon('globe')}</button>
          <button type="button" class="circle-icon-btn theme-icon-btn" data-action="auth-toggle-theme" aria-label="${tr4(lang, isDark ? 'Light mode' : 'Dark mode', isDark ? 'تم روشن' : 'تم تیره', isDark ? 'فاتح' : 'داكن', isDark ? 'Hell' : 'Dunkel')}" title="${tr4(lang, isDark ? 'Light mode' : 'Dark mode', isDark ? 'تم روشن' : 'تم تیره', isDark ? 'فاتح' : 'داكن', isDark ? 'Hell' : 'Dunkel')}">${A.icon(isDark ? 'sun' : 'moon')}</button>
          <button type="button" class="circle-icon-btn" data-action="auth-logout" aria-label="${tr4(lang, 'Logout', 'خروج از حساب', 'تسجيل الخروج', 'Abmelden')}" title="${tr4(lang, 'Logout', 'خروج از حساب', 'تسجيل الخروج', 'Abmelden')}">${A.icon('logout')}</button>
        </div>
      </div>
    `;
  }

  function renderCoachClients(ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const { activeAccount, coachProfiles, clients, programs, assignments, appState, coachClientQuery } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => tr4(lang, en, fa, ar, de);
    const profile = (coachProfiles || []).find((c) => activeAccount && c.id === activeAccount.linkedProfileId) || (coachProfiles || [])[0];
    const dietPlans = Array.isArray(appState.dietPlans) ? appState.dietPlans : [];
    const q = (coachClientQuery || '').trim().toLowerCase();
    const filtered = clients.filter((c) => !q || c.fullName.toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q) || (c.goal || '').toLowerCase().includes(q) || trGoal(c.goal, lang).toLowerCase().includes(q));

    return `
      ${renderCoachHeaderBar(ctx, tx('COACH WORKSPACE', 'پنل مربی', 'لوحة المدرب', 'TRAINER-BEREICH'), tx('Clients', 'شاگردان', 'المتدربون', 'Klienten'), profile ? profile.displayName : '')}

      <div class="row-gap">
        <input id="coach-client-search" class="input" type="search" style="flex:1" placeholder="${tx('Search name or phone...', 'جستجوی نام یا شماره...', 'ابحث بالاسم أو الهاتف...', 'Name oder Telefon...')}" value="${esc(coachClientQuery || '')}"/>
        <button type="button" class="pill-btn peach-btn" data-action="open-client-modal">${tx('+ Add', '+ جدید', '+ إضافة', '+ Neu')}</button>
      </div>

      ${filtered.length ? filtered.map((cl) => {
        const activeAsgn = assignments.find((a) => a.clientId === cl.id && a.status === 'ACTIVE');
        const activeWorkout = activeAsgn ? programs.find((p) => p.id === activeAsgn.programId) : null;
        const activeDiet = dietPlans.find((d) => d.clientId === cl.id) || null;
        return `<div class="card col-gap" data-action="nav" data-route="coach-client:${esc(cl.id)}" style="cursor:pointer">
          <div class="row-between">
            <div class="row-gap" style="flex:1;min-width:0">
              ${clientAvatarHtml(cl, Repo, 48)}
              <div style="min-width:0">
                <div class="h3">${esc(cl.fullName)}</div>
                <div class="muted" style="font-size:12px">${esc(trGoal(cl.goal, lang))} · ${cl.startingWeightKg} kg${cl.phone ? ` · <span dir="ltr">${esc(cl.phone)}</span>` : ''}</div>
              </div>
            </div>
            <div class="row-gap" style="flex-shrink:0">
              <button type="button" class="circle-icon-btn" data-action="open-edit-client" data-id="${esc(cl.id)}" title="${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}" aria-label="${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}">${A.icon('edit')}</button>
              <button type="button" class="circle-icon-btn" data-action="del-client" data-id="${esc(cl.id)}" title="${tx('Delete', 'حذف', 'حذف', 'Löschen')}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          </div>
          <div class="bento-2" style="gap:8px">
            <div class="sub-box" style="padding:8px 10px;font-size:12px;${activeWorkout ? 'border-color:rgba(168,238,45,0.45);color:var(--peach)' : ''}">
              <strong>${activeWorkout ? esc(activeWorkout.title) : tx('No workout', 'بدون برنامه تمرین', 'لا يوجد تمرين', 'Kein Training')}</strong>
            </div>
            <div class="sub-box" style="padding:8px 10px;font-size:12px;${activeDiet ? 'border-color:rgba(139,224,46,0.45);color:#7CE043' : ''}">
              <strong>${activeDiet ? `${activeDiet.targetCalories} kcal` : tx('No diet', 'بدون رژیم', 'لا توجد حمية', 'Keine Diät')}</strong>
            </div>
          </div>
          <div class="bento-3" style="gap:6px">
            <button type="button" class="pill-btn small full" data-action="open-program-modal" data-cid="${esc(cl.id)}" data-pid="${activeWorkout ? esc(activeWorkout.id) : ''}">${tx('Workout', 'تمرین', 'تمرين', 'Training')}</button>
            <button type="button" class="pill-btn small full" data-action="open-diet-modal" data-cid="${esc(cl.id)}" data-did="${activeDiet ? esc(activeDiet.id) : ''}">${tx('Diet', 'رژیم', 'حمية', 'Diät')}</button>
            <button type="button" class="pill-btn small peach-btn full" data-action="open-share-pdf" data-cid="${esc(cl.id)}" data-scope="${activeWorkout && activeDiet ? 'BOTH' : activeWorkout ? 'WORKOUT' : 'DIET'}">${tx('PDF', 'ارسال PDF', 'PDF', 'PDF')}</button>
          </div>
        </div>`;
      }).join('') : `<div class="card col-gap" style="text-align:center;padding:24px"><div class="muted">${tx('No clients yet. Add your first client with their phone number to send workout & diet PDFs.', 'هنوز شاگردی ثبت نشده است. با ثبت نام و شماره شاگرد، برنامه تمرین و رژیم بسازید و PDF بفرستید.', 'لا يوجد متدربون بعد. أضف أول متدرب مع رقم هاتفه.', 'Noch keine Klienten. Lege den ersten Klienten an.')}</div><button type="button" class="pill-btn peach-btn" data-action="open-client-modal">${tx('+ Add First Client', '+ افزودن اولین شاگرد', '+ إضافة أول متدرب', '+ Ersten Klienten')}</button></div>`}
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
    const primaryWorkout = clAssignments[0] ? programs.find((p) => p.id === clAssignments[0].programId) : null;
    const clDiets = (appState.dietPlans || []).filter((d) => d.clientId === cl.id);
    const primaryDiet = clDiets[0] || null;
    const clNotes = notes.filter((n) => n.clientId === cl.id).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt - a.updatedAt);

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back" aria-label="${tx('Back', 'بازگشت', 'رجوع', 'Zurück')}">${A.icon('back')}</button>
          <h1 class="h2">${esc(cl.fullName)}</h1>
        </div>
        <div class="row-gap">
          <button type="button" class="pill-btn small" data-action="open-edit-client" data-id="${esc(cl.id)}">${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}</button>
          <button type="button" class="pill-btn small peach-btn" data-action="open-share-pdf" data-cid="${esc(cl.id)}" data-scope="${primaryWorkout && primaryDiet ? 'BOTH' : primaryWorkout ? 'WORKOUT' : 'DIET'}">${tx('Send PDF', 'ارسال PDF', 'إرسال PDF', 'PDF')}</button>
        </div>
      </div>

      <div class="card col-gap">
        <div class="row-gap">
          ${clientAvatarHtml(cl, Repo, 58)}
          <div>
            <div class="h3">${esc(cl.fullName)}</div>
            <div class="muted">${esc(trGoal(cl.goal, lang))} · ${cl.startingWeightKg} kg · ${cl.heightCm} cm</div>
            <div class="muted" style="font-size:12px" dir="ltr">${cl.phone ? esc(cl.phone) : tx('No phone saved — tap Edit', 'شماره ثبت نشده — ویرایش را بزنید', 'لا يوجد رقم', 'Keine Nummer')}</div>
          </div>
        </div>
      </div>

      <!-- 1. Workout Plan -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow" style="color:var(--peach)">${tx('WORKOUT PLAN', 'برنامه تمرینی', 'برنامج التمرين', 'TRAININGSPLAN')}</span>
          <div class="row-gap">
            <button type="button" class="pill-btn small" data-action="open-assign-program" data-cid="${esc(cl.id)}">${tx('Assign', 'انتساب', 'تعيين', 'Zuweisen')}</button>
            <button type="button" class="pill-btn small peach-btn" data-action="open-program-modal" data-cid="${esc(cl.id)}">${tx('+ Build', '+ طراحی', '+ إنشاء', '+ Neu')}</button>
          </div>
        </div>
        ${clAssignments.length ? clAssignments.map((a) => {
          const prog = programs.find((p) => p.id === a.programId);
          return `<div class="sub-box row-between">
            <div>
              <strong>${esc(prog ? prog.title : a.programId)}</strong>
              <div class="muted">${prog ? `${(prog.days || []).length} ${tx('days', 'روز', 'أيام', 'Tage')} · ${(prog.days || []).reduce((s, d) => s + (d.exercises ? d.exercises.length : 0), 0)} ${tx('exercises', 'حرکت', 'تمارين', 'Übungen')}` : ''}</div>
            </div>
            <div class="row-gap">
              ${prog ? `<button type="button" class="circle-icon-btn" data-action="open-program-modal" data-pid="${esc(prog.id)}" data-cid="${esc(cl.id)}" aria-label="${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}">${A.icon('edit')}</button>` : ''}
              <button type="button" class="circle-icon-btn" data-action="del-assignment" data-id="${esc(a.id)}" aria-label="${tx('Unassign', 'لغو انتساب', 'إلغاء', 'Entfernen')}">${A.icon('trash')}</button>
            </div>
          </div>`;
        }).join('') : `<div class="muted">${tx('No workout plan assigned yet.', 'هنوز برنامه تمرینی اختصاص داده نشده.', 'لا يوجد برنامج تمرين.', 'Kein Trainingsplan.')}</div>`}
      </div>

      <!-- 2. Diet Plan -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow" style="color:#7CE043">${tx('DIET PLAN', 'رژیم غذایی', 'النظام الغذائي', 'ERNÄHRUNGSPLAN')}</span>
          <button type="button" class="pill-btn small peach-btn" data-action="open-diet-modal" data-cid="${esc(cl.id)}">${tx('+ Build', '+ طراحی', '+ إنشاء', '+ Neu')}</button>
        </div>
        ${clDiets.length ? clDiets.map((d) => `
          <div class="sub-box row-between">
            <div>
              <strong>${esc(d.title)}</strong>
              <div class="muted">${d.targetCalories} kcal · P ${d.targetProteinG} g · C ${d.targetCarbsG} g · F ${d.targetFatG} g</div>
            </div>
            <div class="row-gap">
              <button type="button" class="circle-icon-btn" data-action="open-diet-modal" data-did="${esc(d.id)}" data-cid="${esc(cl.id)}" aria-label="${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}">${A.icon('edit')}</button>
              <button type="button" class="circle-icon-btn" data-action="del-diet" data-id="${esc(d.id)}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          </div>
        `).join('') : `<div class="muted">${tx('No diet plan assigned yet.', 'هنوز رژیم غذایی ثبت نشده است.', 'لا يوجد نظام غذائي بعد.', 'Kein Ernährungsplan.')}</div>`}
      </div>

      <!-- Coach Notes -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${tx('COACH NOTES', 'یادداشت‌های مربی', 'ملاحظات المدرب', 'NOTIZEN')} (${clNotes.length})</span>
          <button type="button" class="pill-btn small" data-action="open-coach-note" data-cid="${esc(cl.id)}">${tx('+ Note', '+ یادداشت', '+ ملاحظة', '+ Notiz')}</button>
        </div>
        ${clNotes.length ? clNotes.map((n) => `
          <div class="sub-box row-between">
            <div>
              <strong>${esc(n.title)}</strong>
              <div class="muted">${esc(n.body)}</div>
            </div>
            <button type="button" class="circle-icon-btn" data-action="del-coach-note" data-id="${esc(n.id)}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
          </div>
        `).join('') : `<div class="muted">${tx('No coaching notes yet.', 'یادداشتی ثبت نشده.', 'لا توجد ملاحظات.', 'Keine Notizen.')}</div>`}
      </div>
    `;
  }

  function renderCoachPrograms(ctx) {
    const A = root.VarzinArt;
    const { programs, assignments, clients, appState } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => tr4(lang, en, fa, ar, de);

    return `
      ${renderCoachHeaderBar(ctx, tx('WORKOUT PLANS', 'برنامه‌های تمرینی', 'برامج التمرين', 'TRAININGSPLÄNE'), tx('Workouts', 'برنامه تمرین', 'التمارين', 'Training'), `${programs.length} ${tx('plans', 'برنامه', 'برامج', 'Pläne')}`)}

      <button type="button" class="pill-btn peach-btn full" data-action="open-program-modal">${tx('+ New Workout Plan (with 473 Exercises)', '+ طراحی برنامه تمرینی جدید (با بانک ۴۷۳ حرکت)', '+ برنامج تمرين جديد', '+ Neuer Trainingsplan')}</button>

      ${programs.length ? programs.map((prog) => {
        const activeAsgns = assignments.filter((a) => a.programId === prog.id && a.status === 'ACTIVE');
        const primaryClient = activeAsgns[0] ? clients.find((c) => c.id === activeAsgns[0].clientId) : null;
        const exTotal = (prog.days || []).reduce((s, d) => s + (d.exercises ? d.exercises.length : 0), 0);
        return `<div class="card col-gap">
          <div class="row-between">
            <div style="min-width:0;flex:1">
              <div class="h3">${esc(prog.title)}</div>
              <div class="chip-row" style="margin-top:4px">
                <span class="badge-pill warn">${esc(trGoal(prog.goal, lang))}</span>
                ${primaryClient ? `<span class="badge-pill good">${esc(primaryClient.fullName)}</span>` : ''}
              </div>
              <div class="muted" style="font-size:12px;margin-top:4px">${tx(`${prog.durationWeeks || 4}w · ${(prog.days || []).length} days · ${exTotal} exercises`, `${prog.durationWeeks || 4} هفته · ${(prog.days || []).length} روز · ${exTotal} حرکت`, `${prog.durationWeeks || 4} أ · ${(prog.days || []).length} أيام · ${exTotal} تمرين`, `${prog.durationWeeks || 4}W · ${(prog.days || []).length} Tage · ${exTotal} Übungen`)}</div>
            </div>
            <div class="row-gap" style="flex-shrink:0">
              <button type="button" class="circle-icon-btn" data-action="open-program-modal" data-pid="${esc(prog.id)}" aria-label="${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}">${A.icon('edit')}</button>
              <button type="button" class="circle-icon-btn" data-action="del-program" data-id="${esc(prog.id)}" aria-label="${tx('Delete program', 'حذف برنامه', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          </div>
          ${(prog.days || []).map((d) => `
            <div class="sub-box">
              <strong>${esc(d.title)}</strong>
              <div class="muted" style="font-size:12px">${(d.exercises || []).map((e) => e.exerciseName || e.slug).join(', ')}</div>
            </div>
          `).join('')}
          <div class="bento-2" style="gap:8px">
            <button type="button" class="pill-btn small full" data-action="open-assign-program-pick" data-pid="${esc(prog.id)}">${tx('Assign', 'انتساب', 'تعيين', 'Zuweisen')}</button>
            <button type="button" class="pill-btn small peach-btn full" data-action="open-share-pdf" data-pid="${esc(prog.id)}" data-cid="${primaryClient ? esc(primaryClient.id) : ''}" data-scope="WORKOUT">${tx('Send PDF', 'ارسال PDF', 'إرسال PDF', 'PDF senden')}</button>
          </div>
        </div>`;
      }).join('') : `<div class="card muted" style="text-align:center;padding:24px">${tx('No workout programs yet. Build one while browsing all 473 exercises.', 'هنوز برنامه تمرینی نساخته‌اید.', 'لا توجد برامج بعد.', 'Noch keine Programme.')}</div>`}
    `;
  }

  function renderCoachDietPlans(ctx) {
    const A = root.VarzinArt;
    const { clients, appState } = ctx;
    const lang = appState.prefs.lang || 'FA';
    const tx = (en, fa, ar, de) => tr4(lang, en, fa, ar, de);
    const dietPlans = Array.isArray(appState.dietPlans) ? appState.dietPlans : [];

    return `
      ${renderCoachHeaderBar(ctx, tx('DIET & NUTRITION', 'رژیم و تغذیه', 'النظام الغذائي', 'ERNÄHRUNG'), tx('Diet Plans', 'رژیم‌های غذایی', 'الخطط الغذائية', 'Ernährungspläne'), `${dietPlans.length} ${tx('plans', 'رژیم', 'خطط', 'Pläne')}`)}

      <button type="button" class="pill-btn peach-btn full" data-action="open-diet-modal">${tx('+ New Diet Plan (Iranian & Int’l Foods)', '+ طراحی رژیم غذایی جدید (غذای ایرانی و بین‌المللی)', '+ خطة غذائية جديدة', '+ Neuer Ernährungsplan')}</button>

      ${dietPlans.length ? dietPlans.map((d) => {
        const cli = d.clientId ? clients.find((c) => c.id === d.clientId) : null;
        const itemsCount = (d.meals || []).reduce((s, m) => s + ((m.items && m.items.length) || 0), 0);
        const plannedKcal = (d.meals || []).reduce((s, m) => s + (m.items || []).reduce((s2, it) => s2 + (Number(it.calories) || 0), 0), 0);
        return `<div class="card col-gap">
          <div class="row-between">
            <div style="min-width:0;flex:1">
              <div class="h3">${esc(d.title)}</div>
              <div class="chip-row" style="margin-top:4px">
                <span class="badge-pill good">${esc(trGoal(d.goal, lang))}</span>
                ${cli ? `<span class="badge-pill warn">${esc(cli.fullName)}</span>` : ''}
              </div>
            </div>
            <div class="row-gap" style="flex-shrink:0">
              <button type="button" class="circle-icon-btn" data-action="open-diet-modal" data-did="${esc(d.id)}" aria-label="${tx('Edit', 'ویرایش', 'تعديل', 'Bearbeiten')}">${A.icon('edit')}</button>
              <button type="button" class="circle-icon-btn" data-action="del-diet" data-id="${esc(d.id)}" aria-label="${tx('Delete', 'حذف', 'حذف', 'Löschen')}">${A.icon('trash')}</button>
            </div>
          </div>
          <div class="bento-4" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center">
            <div class="sub-box" style="padding:8px 4px"><strong>${d.targetCalories}</strong><div class="muted" style="font-size:10px">kcal</div></div>
            <div class="sub-box" style="padding:8px 4px"><strong>${d.targetProteinG} g</strong><div class="muted" style="font-size:10px">${tx('Prot', 'پروتئین', 'بروتين', 'Prot')}</div></div>
            <div class="sub-box" style="padding:8px 4px"><strong>${d.targetCarbsG} g</strong><div class="muted" style="font-size:10px">${tx('Carb', 'کربو', 'كربو', 'KH')}</div></div>
            <div class="sub-box" style="padding:8px 4px"><strong>${d.targetFatG} g</strong><div class="muted" style="font-size:10px">${tx('Fat', 'چربی', 'دهون', 'Fett')}</div></div>
          </div>
          <div class="muted" style="font-size:12px">${tx(`${itemsCount} foods · Planned ${plannedKcal} kcal · Water ${d.waterLiters || 2.5} L`, `${itemsCount} قلم غذایی · چیده شده ${plannedKcal} kcal · آب ${d.waterLiters || 2.5} L`, `${itemsCount} أطعمة · ${plannedKcal} kcal · ماء ${d.waterLiters || 2.5} L`, `${itemsCount} Einträge · ${plannedKcal} kcal · Wasser ${d.waterLiters || 2.5} L`)}</div>
          <div class="bento-2" style="gap:8px">
            <button type="button" class="pill-btn small full" data-action="open-assign-diet-pick" data-did="${esc(d.id)}">${tx('Assign', 'انتساب', 'تعيين', 'Zuweisen')}</button>
            <button type="button" class="pill-btn small peach-btn full" data-action="open-share-pdf" data-did="${esc(d.id)}" data-cid="${cli ? esc(cli.id) : ''}" data-scope="DIET">${tx('Send PDF', 'ارسال PDF', 'إرسال PDF', 'PDF senden')}</button>
          </div>
        </div>`;
      }).join('') : `<div class="card muted" style="text-align:center;padding:24px">${tx('No diet plans yet. Tap "+ New Diet Plan" to build one with Iranian & international foods.', 'هنوز رژیم غذایی ثبت نشده است.', 'لا توجد خطط غذائية بعد.', 'Noch keine Ernährungspläne.')}</div>`}
    `;
  }

  const api = {
    renderAuthScreen,
    renderCoachHeaderBar,
    renderCoachDashboard,
    renderCoachClients,
    renderCoachClientDetail,
    renderCoachPrograms,
    renderCoachDietPlans
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.VarzinCoachUI = api;
})(typeof window !== 'undefined' ? window : globalThis);
