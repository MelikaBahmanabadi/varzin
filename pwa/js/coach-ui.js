(function (root) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAuthScreen(ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const {
      authMode,
      authRole,
      authError,
      accounts,
      meta,
      appState
    } = ctx;
    const lang = appState.prefs.lang || 'EN';
    const fa = lang === 'FA' || lang === 'AR';
    const isDark = appState.prefs.theme === 'dark' ||
      (appState.prefs.theme === 'system' && (!window.matchMedia || window.matchMedia('(prefers-color-scheme: dark)').matches));

    const hasDemo = (accounts || []).some((a) => a.id.startsWith('acc_demo_'));

    return `
      <div class="auth-shell col-gap">
        <div class="row-between">
          <span class="badge-pill good">${fa ? 'ذخیره‌سازی کاملاً آفلاین' : '100% LOCAL · NO CLOUD'}</span>
          <div class="row-gap">
            <button type="button" class="circle-icon-btn lang-icon-btn" data-action="open-lang-menu" aria-label="${fa ? 'انتخاب زبان' : 'Select language'}" title="${esc(lang)}">${A.icon('globe')}</button>
            <button type="button" class="pill-btn small" data-action="auth-toggle-theme">${isDark ? (fa ? 'روشن' : 'Light') : (fa ? 'تیره' : 'Dark')}</button>
          </div>
        </div>

        <div class="auth-brand-card card col-gap">
          <div class="row-gap">
            <img src="./icons/icon-192.png" alt="Varzin" class="auth-logo"/>
            <div>
              <h1 class="h1" style="letter-spacing:-0.02em">VARZIN</h1>
              <div class="muted">${fa ? 'پلتفرم مستقل تمرین و مربیگری روی دستگاه' : 'Strength, Nutrition & Coaching Studio'}</div>
            </div>
          </div>

          <div class="seg-pills" style="width:100%">
            <button type="button" class="seg-pill ${authMode === 'login' ? 'active' : ''}" style="flex:1" data-action="auth-mode" data-mode="login">${fa ? 'ورود' : 'Login'}</button>
            <button type="button" class="seg-pill ${authMode === 'register' ? 'active' : ''}" style="flex:1" data-action="auth-mode" data-mode="register">${fa ? 'ثبت‌نام' : 'Register'}</button>
          </div>

          ${authError ? `<div class="auth-error-box">${esc(authError)}</div>` : ''}

          ${authMode === 'register' ? `
            <div class="col-gap">
              <span class="eyebrow">${fa ? 'انتخاب نقش حساب کاربری' : 'SELECT YOUR ROLE'}</span>
              <div class="bento-2">
                <button type="button" class="role-card ${authRole === 'USER' ? 'active' : ''}" data-action="auth-role" data-role="USER">
                  <div class="h3">${fa ? 'ورزشکار / کاربر' : 'Athlete / User'}</div>
                  <div class="muted" style="font-size:11px">${fa ? 'ثبت تمرین، تغذیه، پیشرفت و برنامه مربی' : 'Track lifts, nutrition, body stats & coach plan'}</div>
                </button>
                <button type="button" class="role-card ${authRole === 'COACH' ? 'active' : ''}" data-action="auth-role" data-role="COACH">
                  <div class="h3">${fa ? 'مربی (Coach)' : 'Coach / Trainer'}</div>
                  <div class="muted" style="font-size:11px">${fa ? 'مدیریت شاگردان، طراحی برنامه، یادداشت و بکاپ' : 'Manage clients, build programs, notes & backups'}</div>
                </button>
              </div>
              <div>
                <label class="field-label">${fa ? 'نام نمایشی' : 'Display Name'}</label>
                <input id="auth-reg-name" class="input" placeholder="${fa ? 'مثلاً سارا احمدی' : 'e.g. Sara Ahmadi'}"/>
              </div>
              <div>
                <label class="field-label">${fa ? 'نام کاربری' : 'Username'}</label>
                <input id="auth-reg-user" class="input" placeholder="${fa ? 'حداقل ۳ کاراکتر' : 'min 3 chars'}"/>
              </div>
              <div>
                <label class="field-label">${fa ? 'رمز عبور (روی همین دستگاه)' : 'Device Passcode'}</label>
                <input id="auth-reg-pass" class="input" type="password" placeholder="••••"/>
              </div>
              <div>
                <label class="field-label">${authRole === 'COACH' ? (fa ? 'تخصص مربیگری' : 'Coaching Specialty') : (fa ? 'هدف اصلی' : 'Primary Goal')}</label>
                <input id="auth-reg-extra" class="input" placeholder="${authRole === 'COACH' ? 'Hypertrophy & Nutrition' : 'Strength & Recomp'}"/>
              </div>
              <button type="button" class="pill-btn peach-btn full" data-action="auth-submit-register">
                ${fa ? 'ایجاد حساب محلی و ورود' : `Create ${authRole === 'COACH' ? 'Coach' : 'Athlete'} Account`}
              </button>
            </div>
          ` : `
            <div class="col-gap">
              <div>
                <label class="field-label">${fa ? 'نام کاربری' : 'Username'}</label>
                <input id="auth-login-user" class="input" placeholder="coach or athlete"/>
              </div>
              <div>
                <label class="field-label">${fa ? 'رمز عبور' : 'Password'}</label>
                <input id="auth-login-pass" class="input" type="password" placeholder="••••"/>
              </div>
              <button type="button" class="pill-btn peach-btn full" data-action="auth-submit-login">
                ${fa ? 'ورود به برنامه' : 'Sign In Offline'}
              </button>
              ${hasDemo ? `
                <div class="sub-box" style="font-size:12px">
                  <strong>${fa ? 'حساب‌های نمونه آماده:' : 'Demo Local Accounts:'}</strong>
                  <div class="muted" style="margin-top:4px">Coach: <code>coach</code> / <code>coach123</code> · Athlete: <code>athlete</code> / <code>user123</code></div>
                </div>
              ` : ''}
            </div>
          `}
        </div>

        ${(accounts && accounts.length) ? `
          <div class="card col-gap">
            <span class="eyebrow">${fa ? 'پروفایل‌های ذخیره شده روی دستگاه' : 'SAVED LOCAL ACCOUNTS'}</span>
            ${accounts.map((acc) => `
              <div class="sub-box card-interactive row-between" data-action="auth-quick-login" data-id="${esc(acc.id)}">
                <div>
                  <strong>${esc(acc.displayName)}</strong>
                  <div class="muted">@${esc(acc.username)}</div>
                </div>
                <div class="row-gap">
                  <span class="badge-pill ${acc.role === 'COACH' ? 'warn' : 'good'}">${acc.role === 'COACH' ? (fa ? 'مربی' : 'COACH') : (fa ? 'ورزشکار' : 'ATHLETE')}</span>
                  ${A.icon('chevron')}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="muted" style="text-align:center;font-size:11px">
          ${fa ? 'تمام داده‌ها و تصاویر بدون نیاز به اینترنت و سرور، فقط در حافظه این دستگاه ذخیره می‌شوند.' : 'Zero servers, zero cloud accounts. All structured records & media stay private in IndexedDB on this device.'}
        </div>
        <div class="row-gap" style="justify-content:center;font-size:11px">
          <span class="muted">Varzin v1.2.3</span>
          <button type="button" class="pill-btn small" data-action="force-refresh-app">${fa ? 'به‌روزرسانی نسخه' : 'Force Refresh'}</button>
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

  function renderCoachDashboard(ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const { activeAccount, coachProfiles, clients, programs, assignments, notes, meta, storageInfo, appState } = ctx;
    const fa = appState.prefs.lang === 'FA';
    const profile = coachProfiles.find((c) => c.id === activeAccount.linkedProfileId) || coachProfiles[0] || { displayName: activeAccount.displayName, specialty: 'Coach' };
    const activeClients = clients.filter((c) => c.status === 'ACTIVE');
    const activeAsgn = assignments.filter((a) => a.status === 'ACTIVE');
    const scheduledCount = (appState.scheduledSessions || []).filter((s) => s.status === 'SCHEDULED').length;

    return `
      <div class="row-between">
        <div>
          <span class="eyebrow" style="color:var(--peach)">${fa ? 'پنل مربیگری' : 'COACH STUDIO'}</span>
          <h1 class="h1">${esc(profile.displayName || activeAccount.displayName)}</h1>
          <div class="muted">${esc(profile.specialty || '')}</div>
        </div>
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="auth-logout" title="Switch Account">${A.icon('logout')}</button>
          <button type="button" class="circle-icon-btn" data-action="nav" data-route="settings" title="Settings">${A.icon('settings')}</button>
        </div>
      </div>

      <div class="bento-2">
        <div class="card card-interactive col-gap" data-action="jump-tab" data-tab="coach-clients">
          <span class="eyebrow">${fa ? 'شاگردان فعال' : 'ACTIVE CLIENTS'}</span>
          <div class="metric-val mono">${activeClients.length} <span class="muted" style="font-size:13px">/ ${clients.length}</span></div>
          <div class="muted">${activeAsgn.length} ${fa ? 'برنامه فعال' : 'assigned plans'}</div>
        </div>
        <div class="card card-interactive col-gap" data-action="jump-tab" data-tab="coach-programs">
          <span class="eyebrow">${fa ? 'برنامه‌های تمرینی' : 'PROGRAMS'}</span>
          <div class="metric-val mono">${programs.length}</div>
          <div class="muted">${scheduledCount} ${fa ? 'جلسه زمان‌بندی شده' : 'scheduled sessions'}</div>
        </div>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <div>
            <span class="eyebrow">${fa ? 'بکاپ و حافظه آفلاین' : 'OFFLINE BACKUP & STORAGE'}</span>
            <div style="font-weight:800;margin-top:2px">${meta.lastBackupAt ? new Date(meta.lastBackupAt).toLocaleString() : (fa ? 'هنوز بکاپ گرفته نشده' : 'Not backed up yet')}</div>
            <div class="muted">${esc(meta.lastBackupStatus || '')}${storageInfo ? ` · ${Repo.formatBytes(storageInfo.dataBytes + storageInfo.mediaBytes)} (${storageInfo.mediaCount} media)` : ''}</div>
          </div>
          <button type="button" class="pill-btn small peach-btn" data-action="export-zip">${fa ? 'خروجی ZIP' : 'Export ZIP'}</button>
        </div>
      </div>

      <div class="bento-2">
        <button type="button" class="pill-btn peach-btn full" data-action="open-client-modal">${fa ? '+ شاگرد جدید' : '+ New Client'}</button>
        <button type="button" class="pill-btn full" data-action="open-program-modal">${fa ? '+ برنامه جدید' : '+ New Program'}</button>
      </div>

      <div class="card col-gap" style="border-color:rgba(217,161,132,0.45)">
        <div class="row-between">
          <div>
            <span class="eyebrow" style="color:var(--peach)">${fa ? 'کد دعوت مربی (محلی)' : 'COACH INVITE CODE'}</span>
            <div class="h2 mono" style="margin-top:2px;letter-spacing:0.06em">${esc(profile.inviteCode || 'VRZ-4821')}</div>
            <div class="muted">${fa ? 'ورزشکاران روی همین دستگاه با این کد به شما متصل می‌شوند.' : 'Share locally so athletes can link to your coaching profile.'}</div>
          </div>
          <button type="button" class="pill-btn small peach-btn" data-action="copy-invite-code" data-code="${esc(profile.inviteCode || 'VRZ-4821')}">${fa ? 'کپی کد' : 'Copy'}</button>
        </div>
      </div>

      <div class="card card-interactive row-between" data-action="nav" data-route="gym-hub" style="border-color:rgba(143,163,119,0.45)">
        <div>
          <div class="h3">${fa ? 'باشگاه و کلاس‌های گروهی (Gym Hub)' : 'Gym Hub · Group Classes'}</div>
          <div class="muted">${(appState.gymClasses || []).length} ${fa ? 'کلاس فعال · مدیریت ظرفیت و حضور' : 'classes · manage schedule, capacity & roster'}</div>
        </div>
        ${A.icon('chevron')}
      </div>

      <div class="card card-interactive row-between" data-action="nav" data-route="coach" style="border-color:rgba(217,161,132,0.45)">
        <div>
          <div class="h3">${fa ? 'موتور علمی انرژی و تغذیه' : 'Smart Science & DRI Engine'}</div>
          <div class="muted">${fa ? 'محاسبه BMR، پروتکل غذایی و تست‌های آمادگی برای شاگردان' : 'BMR calculator, dietary protocols & 11 fitness tests'}</div>
        </div>
        ${A.icon('chevron')}
      </div>

      <div class="row-between">
        <h3 class="h2">${fa ? 'لیست شاگردان' : 'Client Roster'}</h3>
        <button type="button" class="pill-btn small" data-action="jump-tab" data-tab="coach-clients">${fa ? 'مشاهده همه' : `All (${clients.length})`}</button>
      </div>

      ${clients.length ? clients.slice(0, 6).map((cl) => {
        const cAsgn = assignments.filter((a) => a.clientId === cl.id && a.status === 'ACTIVE').length;
        const cNotes = notes.filter((n) => n.clientId === cl.id).length;
        return `<div class="card card-interactive row-between" data-action="nav" data-route="coach-client:${esc(cl.id)}">
          <div class="row-gap" style="flex:1;min-width:0">
            ${clientAvatarHtml(cl, Repo, 48)}
            <div style="min-width:0">
              <div class="h3">${esc(cl.fullName)}</div>
              <div class="muted">${esc(cl.goal || 'Fitness')} · ${cAsgn} plan · ${cNotes} notes</div>
            </div>
          </div>
          <div class="row-gap">
            <span class="badge-pill ${cl.status === 'ACTIVE' ? 'good' : ''}">${esc(cl.status)}</span>
            ${A.icon('chevron')}
          </div>
        </div>`;
      }).join('') : `<div class="card muted">${fa ? 'هنوز شاگردی ثبت نشده است. با دکمه + شاگرد جدید شروع کنید.' : 'No clients yet. Tap "+ New Client" to create your first athlete profile.'}</div>`}
    `;
  }

  function renderCoachClients(ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const { clients, assignments, appState, coachClientQuery } = ctx;
    const fa = appState.prefs.lang === 'FA';
    const q = (coachClientQuery || '').trim().toLowerCase();
    const filtered = clients.filter((c) => !q || c.fullName.toLowerCase().includes(q) || (c.goal || '').toLowerCase().includes(q));

    return `
      <div class="row-between">
        <div>
          <span class="eyebrow">${fa ? 'مدیریت شاگردان' : 'ROSTER'}</span>
          <h1 class="h1">${fa ? 'شاگردان' : 'Clients'} (${clients.length})</h1>
        </div>
        <button type="button" class="pill-btn small peach-btn" data-action="open-client-modal">${fa ? '+ شاگرد' : '+ Client'}</button>
      </div>

      <input id="coach-client-search" class="input" type="search" placeholder="${fa ? 'جستجوی نام یا هدف...' : 'Search client name or goal...'}" value="${esc(coachClientQuery || '')}"/>

      ${filtered.length ? filtered.map((cl) => {
        const activePlan = assignments.find((a) => a.clientId === cl.id && a.status === 'ACTIVE');
        return `<div class="card card-interactive row-between" data-action="nav" data-route="coach-client:${esc(cl.id)}">
          <div class="row-gap" style="flex:1;min-width:0">
            ${clientAvatarHtml(cl, Repo, 50)}
            <div style="min-width:0">
              <div class="h3">${esc(cl.fullName)}</div>
              <div class="muted">${esc(cl.goal || 'Fitness')} · ${cl.startingWeightKg} kg · ${cl.age}y</div>
              <div class="chip-row" style="margin-top:4px">
                <span class="badge-pill ${cl.status === 'ACTIVE' ? 'good' : ''}">${esc(cl.status)}</span>
                ${activePlan ? `<span class="badge-pill warn">Assigned</span>` : ''}
              </div>
            </div>
          </div>
          <div class="row-gap">
            <button type="button" class="circle-icon-btn" data-action="del-client" data-id="${esc(cl.id)}" title="Delete">${A.icon('trash')}</button>
            ${A.icon('chevron')}
          </div>
        </div>`;
      }).join('') : `<div class="card muted">${fa ? 'شاگردی یافت نشد.' : 'No matching clients found.'}</div>`}
    `;
  }

  function renderCoachClientDetail(clientId, ctx) {
    const A = root.VarzinArt;
    const Repo = root.VarzinRepo;
    const { clients, programs, assignments, notes, appState } = ctx;
    const fa = appState.prefs.lang === 'FA';
    const cl = clients.find((c) => c.id === clientId);
    if (!cl) {
      return `<div class="row-gap"><button type="button" class="circle-icon-btn" data-action="back">${A.icon('back')}</button><h1 class="h2">Client not found</h1></div>`;
    }
    const clAssignments = assignments.filter((a) => a.clientId === cl.id);
    const clNotes = notes.filter((n) => n.clientId === cl.id).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt - a.updatedAt);
    const clPhotos = (appState.photos || []).filter((p) => p.clientId === cl.id);
    const clMetrics = (appState.bodyMetrics || []).filter((m) => m.clientId === cl.id).slice().reverse();
    const clSched = (appState.scheduledSessions || []).filter((s) => s.clientId === cl.id);

    return `
      <div class="row-between">
        <div class="row-gap">
          <button type="button" class="circle-icon-btn" data-action="back">${A.icon('back')}</button>
          <h1 class="h2">${esc(cl.fullName)}</h1>
        </div>
        <div class="row-gap">
          <button type="button" class="pill-btn small" data-action="open-edit-client" data-id="${esc(cl.id)}">${fa ? 'ویرایش' : 'Edit'}</button>
        </div>
      </div>

      <div class="card col-gap">
        <div class="row-between">
          <div class="row-gap">
            ${clientAvatarHtml(cl, Repo, 64)}
            <div>
              <div class="h3">${esc(cl.fullName)}</div>
              <div class="muted">${esc(cl.goal || '')} · ${cl.age}y · ${cl.heightCm} cm · ${cl.startingWeightKg} kg</div>
              <span class="badge-pill ${cl.status === 'ACTIVE' ? 'good' : ''}" style="margin-top:4px">${esc(cl.status)}</span>
            </div>
          </div>
        </div>
        <div class="row-gap">
          <label class="pill-btn small" style="cursor:pointer">
            ${cl.avatarMediaId ? (fa ? 'تغییر عکس' : 'Replace Photo') : (fa ? '+ عکس پروفایل' : '+ Profile Photo')}
            <input type="file" accept="image/*" style="display:none" data-action="upload-client-avatar" data-cid="${esc(cl.id)}"/>
          </label>
          ${cl.avatarMediaId ? `<button type="button" class="pill-btn small danger-btn" data-action="del-client-avatar" data-cid="${esc(cl.id)}">${fa ? 'حذف عکس' : 'Remove'}</button>` : ''}
        </div>
      </div>

      <!-- Programs Assigned -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${fa ? 'برنامه‌های تخصیص‌یافته' : 'ASSIGNED PROGRAMS'}</span>
          <button type="button" class="pill-btn small peach-btn" data-action="open-assign-program" data-cid="${esc(cl.id)}">${fa ? '+ تخصیص برنامه' : '+ Assign'}</button>
        </div>
        ${clAssignments.length ? clAssignments.map((a) => {
          const prog = programs.find((p) => p.id === a.programId);
          return `<div class="sub-box col-gap">
            <div class="row-between">
              <div>
                <strong>${esc(prog ? prog.title : a.programId)}</strong>
                <div class="muted">${esc(a.notes || (prog ? prog.goal : ''))}</div>
              </div>
              <button type="button" class="circle-icon-btn" data-action="del-assignment" data-id="${esc(a.id)}">${A.icon('trash')}</button>
            </div>
            ${prog && prog.days ? `<div class="chip-row">${prog.days.map((d) => `
              <button type="button" class="chip" data-action="start-program-day" data-pid="${esc(prog.id)}" data-did="${esc(d.id)}" data-cid="${esc(cl.id)}">▶ ${esc(d.title)}</button>
            `).join('')}</div>` : ''}
          </div>`;
        }).join('') : `<div class="muted">${fa ? 'هنوز برنامه‌ای اختصاص داده نشده.' : 'No program assigned yet.'}</div>`}
      </div>

      <!-- Scheduled Sessions -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${fa ? 'جلسات زمان‌بندی‌شده' : 'SCHEDULED SESSIONS'}</span>
          <button type="button" class="pill-btn small" data-action="open-schedule-session" data-cid="${esc(cl.id)}">${fa ? '+ زمان‌بندی جلسه' : '+ Schedule'}</button>
        </div>
        ${clSched.length ? clSched.map((s) => `
          <div class="sub-box row-between">
            <div>
              <strong>${esc(s.title)}</strong>
              <div class="muted">${new Date(s.scheduledForMs).toLocaleDateString()} · ${s.slugs.length} exercises · ${esc(s.status)}</div>
            </div>
            <div class="row-gap">
              ${s.status === 'SCHEDULED' ? `<button type="button" class="pill-btn small peach-btn" data-action="start-scheduled" data-id="${esc(s.id)}">Start</button>` : ''}
              <button type="button" class="circle-icon-btn" data-action="del-scheduled" data-id="${esc(s.id)}">${A.icon('trash')}</button>
            </div>
          </div>
        `).join('') : `<div class="muted">${fa ? 'جلسه‌ای ثبت نشده.' : 'No scheduled sessions.'}</div>`}
      </div>

      <!-- Measurements -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${fa ? 'اندازه‌گیری‌های بدنی' : 'BODY MEASUREMENTS'}</span>
          <button type="button" class="pill-btn small" data-action="open-client-measure" data-cid="${esc(cl.id)}">${fa ? '+ ثبت اندازه‌گیری' : '+ Measure'}</button>
        </div>
        ${clMetrics.length ? clMetrics.slice(0, 6).map((m) => `
          <div class="sub-box row-between">
            <span>${new Date(m.timestampMs || Date.now()).toLocaleDateString()}</span>
            <strong class="mono">${m.weightKg ? `${m.weightKg} kg` : ''}${m.bodyFatPct ? ` · ${m.bodyFatPct}% BF` : ''}${m.waistCm ? ` · ${m.waistCm} cm W` : ''}${m.chestCm ? ` · ${m.chestCm} cm Ch` : ''}${m.armCm ? ` · ${m.armCm} cm Arm` : ''}</strong>
          </div>
        `).join('') : `<div class="muted">${fa ? 'اندازه‌گیری ثبت نشده.' : 'No client measurements recorded yet.'}</div>`}
      </div>

      <!-- Client Progress Photos -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${fa ? 'تصاویر پیشرفت شاگرد' : 'PROGRESS PHOTOS'} (${clPhotos.length})</span>
          <label class="pill-btn small" style="cursor:pointer">
            + Photo
            <input type="file" accept="image/*" style="display:none" data-action="upload-client-photo" data-cid="${esc(cl.id)}"/>
          </label>
        </div>
        <div class="photo-grid-4">
          ${clPhotos.map((ph) => {
            const url = Repo.getMediaUrl(ph.mediaId) || ph.dataUrl;
            if (!url) return '';
            return `<div class="photo-slot" data-action="inspect-photo-id" data-id="${esc(ph.id)}"><img src="${url}" alt="Client progress"/></div>`;
          }).join('')}
          ${Array.from({ length: Math.max(1, 4 - clPhotos.length) }).map(() => `<label class="photo-slot" style="cursor:pointer">${A.icon('camera')}<span>${fa ? 'عکس' : 'Photo'}</span><input type="file" accept="image/*" style="display:none" data-action="upload-client-photo" data-cid="${esc(cl.id)}"/></label>`).join('')}
        </div>
      </div>

      <!-- Coach Notes -->
      <div class="card col-gap">
        <div class="row-between">
          <span class="eyebrow">${fa ? 'یادداشت‌های مربی' : 'COACH NOTES'} (${clNotes.length})</span>
          <button type="button" class="pill-btn small peach-btn" data-action="open-coach-note" data-cid="${esc(cl.id)}">${fa ? '+ یادداشت' : '+ Note'}</button>
        </div>
        ${clNotes.length ? clNotes.map((n) => `
          <div class="sub-box col-gap" style="${n.pinned ? 'border-color:var(--peach)' : ''}">
            <div class="row-between">
              <div class="row-gap">
                <span class="badge-pill ${n.pinned ? 'warn' : ''}">${esc(n.category || 'Note')}</span>
                <strong>${esc(n.title)}</strong>
              </div>
              <div class="row-gap">
                <button type="button" class="pill-btn small" data-action="toggle-note-pin" data-id="${esc(n.id)}">${n.pinned ? 'Unpin' : 'Pin'}</button>
                <button type="button" class="circle-icon-btn" data-action="del-coach-note" data-id="${esc(n.id)}">${A.icon('trash')}</button>
              </div>
            </div>
            <div class="muted">${esc(n.body)}</div>
          </div>
        `).join('') : `<div class="muted">${fa ? 'یادداشتی ثبت نشده.' : 'No coaching notes yet.'}</div>`}
      </div>
    `;
  }

  function renderCoachPrograms(ctx) {
    const A = root.VarzinArt;
    const { programs, assignments, clients, appState } = ctx;
    const fa = appState.prefs.lang === 'FA';

    return `
      <div class="row-between">
        <div>
          <span class="eyebrow">${fa ? 'طراحی تمرین' : 'COACH PROGRAMS'}</span>
          <h1 class="h1">${fa ? 'برنامه‌های تمرینی' : 'Programs'} (${programs.length})</h1>
        </div>
        <button type="button" class="pill-btn small peach-btn" data-action="open-program-modal">${fa ? '+ برنامه جدید' : '+ New'}</button>
      </div>

      ${programs.length ? programs.map((prog) => {
        const asgnCount = assignments.filter((a) => a.programId === prog.id && a.status === 'ACTIVE').length;
        const exTotal = (prog.days || []).reduce((s, d) => s + (d.exercises ? d.exercises.length : 0), 0);
        return `<div class="card col-gap">
          <div class="row-between">
            <div>
              <div class="h3">${esc(prog.title)}</div>
              <div class="muted">${esc(prog.goal || '')} · ${prog.durationWeeks || 4}w · ${(prog.days || []).length} days · ${exTotal} exercises</div>
            </div>
            <button type="button" class="circle-icon-btn" data-action="del-program" data-id="${esc(prog.id)}">${A.icon('trash')}</button>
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
            <span class="badge-pill good">${asgnCount} assigned</span>
            ${clients.length ? `<button type="button" class="pill-btn small peach-btn" data-action="open-assign-program-pick" data-pid="${esc(prog.id)}">Assign to Client</button>` : ''}
          </div>
        </div>`;
      }).join('') : `<div class="card muted">${fa ? 'برنامه‌ای وجود ندارد. دکمه + برنامه جدید را بزنید.' : 'No training programs yet. Tap "+ New" to create a multi-day split.'}</div>`}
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
