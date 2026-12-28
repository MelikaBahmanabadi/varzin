(function (root) {
  'use strict';

  const ART = {
    allArt: {},
    artVb: {},
    loadedAll: false,
    animTimer: null,
    animTick: 0,
    pausedSlugs: new Set()
  };

  async function loadArtBundle() {
    if (ART.loadedAll) return ART.allArt;
    try {
      const vbPromise = fetch('./data/art-vb.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
      if (typeof DecompressionStream !== 'undefined') {
        const res = await fetch('./data/art-all.json.gz');
        if (res.ok && res.body) {
          const ds = new DecompressionStream('gzip');
          const stream = res.body.pipeThrough(ds);
          const [json, vb] = await Promise.all([new Response(stream).json(), vbPromise]);
          if (vb && typeof vb === 'object') ART.artVb = vb;
          if (json && typeof json === 'object') {
            ART.allArt = json;
            ART.loadedAll = true;
            refreshMountedArt();
            return ART.allArt;
          }
        }
      } else {
        const vb = await vbPromise;
        if (vb && typeof vb === 'object') ART.artVb = vb;
      }
    } catch { /* fallback to featured-art.json */ }

    try {
      const [res2, vbRes] = await Promise.all([fetch('./data/featured-art.json'), fetch('./data/art-vb.json').catch(() => null)]);
      if (vbRes && vbRes.ok) ART.artVb = Object.assign({}, ART.artVb, await vbRes.json());
      if (res2.ok) {
        const json2 = await res2.json();
        ART.allArt = Object.assign({}, ART.allArt, json2 || {});
        refreshMountedArt();
      }
    } catch { /* ignore */ }
    return ART.allArt;
  }

  function refreshMountedArt() {
    document.querySelectorAll('.ex-art-host[data-slug]').forEach((host) => {
      const slug = host.getAttribute('data-slug');
      const animate = host.getAttribute('data-anim') === '1';
      host.innerHTML = exerciseSvgInner(slug, animate);
    });
  }

  function startArtTicker() {
    if (ART.animTimer) return;
    ART.animTimer = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      ART.animTick++;
      const vh = window.innerHeight || 900;
      document.querySelectorAll('.ex-art-host[data-anim="1"]').forEach((host) => {
        const slug = host.getAttribute('data-slug');
        if (ART.pausedSlugs.has(slug)) return;
        const frames = ART.allArt[slug];
        if (!frames || frames.length <= 1) return;
        const rect = host.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const idx = ART.animTick % frames.length;
        const pathEl = host.querySelector('path[data-anim-path="1"]');
        if (pathEl) pathEl.setAttribute('d', frames[idx]);
        const dotsWrap = host.parentElement && host.parentElement.querySelector('[data-ex-frame-dots]');
        if (dotsWrap) {
          dotsWrap.querySelectorAll('span').forEach((sp, di) => sp.classList.toggle('active', di === idx));
        }
      });
    }, 650);
  }

  function exerciseSvgInner(slug, animate) {
    const frames = ART.allArt[slug];
    if (frames && frames.length) {
      const idx = (animate && !ART.pausedSlugs.has(slug)) ? (ART.animTick % frames.length) : 0;
      const d = frames[idx];
      const vb = ART.artVb[slug] || '0 0 512 512';
      return `<svg viewBox="${vb}" class="ex-svg" aria-hidden="true"><path data-anim-path="1" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="${d}"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.55;width:48%;height:48%" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`;
  }

  function togglePauseArt(slug) {
    if (ART.pausedSlugs.has(slug)) ART.pausedSlugs.delete(slug);
    else ART.pausedSlugs.add(slug);
  }

  function isArtPaused(slug) {
    return ART.pausedSlugs.has(slug);
  }

  function exerciseArtHtml(slug, opts) {
    const o = opts || {};
    const anim = o.animate !== false ? '1' : '0';
    const cls = o.cls || 'ex-art-box';
    return `<div class="${cls} ex-art-host" data-slug="${slug}" data-anim="${anim}">${exerciseSvgInner(slug, anim === '1')}</div>`;
  }

  function badgeImgHtml(key, unlocked, cls) {
    const src = `./assets/badges/${key}${unlocked ? '' : '_off'}.webp`;
    return `<img src="${src}" alt="${key}" class="${cls || 'badge-webp'}" loading="lazy" />`;
  }

  // Exact SVG UI icon set (Material-inspired 24x24)
  const ICONS = {
    flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2s.5 3.2-1.8 5.4C9.5 9.5 7 10.6 7 14a5 5 0 0 0 10 0c0-2.5-1.5-4.3-2.3-5.2-.4.9-1.2 1.6-2.2 1.6 1-1.9 1-4.8 1-8.4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5L8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09c0 .66.39 1.26 1 1.51a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01c.25.61.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.26.39-1.51 1z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>',
    starOutline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>',
    dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
    trending: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8M16 7h5v5"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/></svg>',
    brain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24A2.5 2.5 0 0 1 9.5 2M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24A2.5 2.5 0 0 0 14.5 2"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/></svg>',
    verified: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 1.9 3-.3 1 2.8 2.6 1.5-.8 2.9 1 2.8-2.6 1.5-1 2.8-3-.3L12 22l-2.4-1.9-3 .3-1-2.8-2.6-1.5.8-2.9-1-2.8 2.6-1.5 1-2.8 3 .3L12 2zm-1.2 13.5l5.4-5.4-1.4-1.4-4 4-1.8-1.8-1.4 1.4 3.2 3.2z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
    timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/></svg>',
    runner: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="13.5" cy="4.5" r="2"/><path d="M9 20l1.8-5.2-2.8-2.3.9-3.6 3.1-1.3c.7-.3 1.5 0 1.9.6l1.3 2.1h3.3v2h-4.2l-1.1-1.7-1.7.7 2.4 2.1L16 20h-2.1l-1.7-4.5-2.1 4.5H9z"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/></svg>',
    snowflake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M4.9 6l14.2 12M19.1 6L4.9 18"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
    clients: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    programs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h4M8 18h7"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    diet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>'
  };

  function icon(name, cls) {
    return `<span class="v-ico ${cls || ''}" aria-hidden="true">${ICONS[name] || ''}</span>`;
  }

  // Exact Bento Folder SVG headers matching ArtworkComponents.kt
  function bentoFolderHeader(kind) {
    if (kind === 'routines') {
      return `<svg class="bento-folder-svg" viewBox="0 0 120 36" fill="none">
        <rect x="8" y="8" width="46" height="24" rx="6" fill="#7FA37C"/>
        <rect x="66" y="8" width="44" height="24" rx="6" fill="#9C89B8"/>
        <rect x="26" y="1" width="68" height="33" rx="8" fill="#A8EE2D"/>
        <line x1="36" y1="12" x2="82" y2="12" stroke="#1E3306" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="36" y1="20" x2="68" y2="20" stroke="#1E3306" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;
    }
    if (kind === 'tools') {
      return `<svg class="bento-folder-svg" viewBox="0 0 120 36" fill="none">
        <rect x="10" y="8" width="44" height="24" rx="6" fill="#3E4A39"/>
        <rect x="66" y="8" width="44" height="24" rx="6" fill="#4F594C"/>
        <rect x="30" y="1" width="60" height="33" rx="9" fill="#838388"/>
        <path d="M51 11v12M69 11v12M47 13.5v7M73 13.5v7M51 17h18" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg class="bento-folder-svg" viewBox="0 0 120 36" fill="none">
      <rect x="10" y="7" width="42" height="25" rx="6" fill="#F59E0B"/>
      <rect x="68" y="7" width="42" height="25" rx="6" fill="#A8EE2D"/>
      <rect x="34" y="1" width="52" height="33" rx="8" fill="#8BE02E"/>
      <line x1="43" y1="12" x2="77" y2="12" stroke="#1A2E07" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="43" y1="19" x2="67" y2="19" stroke="#1A2E07" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  function nutritionBannerArt() {
    const items = [
      { color: '#A8EE2D', bg: 'rgba(168,238,45,0.13)', border: 'rgba(168,238,45,0.32)', svg: '<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 3c-2.5 0-4 3-4 6.5V14h3v7M17 3v18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' },
      { color: '#38BDF8', bg: 'rgba(56,189,248,0.13)', border: 'rgba(56,189,248,0.32)', svg: '<path d="M12 2.6S6 9.3 6 14a6 6 0 0 0 12 0c0-4.7-6-11.4-6-11.4z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' },
      { color: '#F59E0B', bg: 'rgba(245,158,11,0.13)', border: 'rgba(245,158,11,0.32)', svg: '<path d="M12 2.5c.8 3.2 4 5.2 4 9.5a4 4 0 0 1-8 0c0-1.6.7-3.1 1.6-4.2.2 1.2 1 2 1.9 2.2-.3-2.6.1-5.2.5-7.5z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 21.5a6.5 6.5 0 0 0 6.5-6.5c0-3.2-1.8-5.9-3.6-7.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>' },
      { color: '#8BE02E', bg: 'rgba(139,224,46,0.13)', border: 'rgba(139,224,46,0.32)', svg: '<path d="M19.5 4.5C12.5 4.5 6.5 8 5.2 15.8c-.2 1.2.8 2.2 2 2 7.8-1.3 11.3-7.3 12.3-13.3z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 18.5L13 11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' }
    ];
    return `<div class="nutr-icon-strip">${items.map((it) =>
      `<div class="nutr-icon-tile" style="color:${it.color};background:${it.bg};border:1px solid ${it.border}"><svg viewBox="0 0 24 24" width="21" height="21" fill="none">${it.svg}</svg></div>`
    ).join('')}</div>`;
  }

  function waterBottleSvg(fraction) {
    const c = Math.max(0, Math.min(1, fraction || 0));
    const fillH = c > 0.01 ? (76 * c) : 0;
    const fillY = 104 - fillH;
    return `<svg viewBox="0 0 64 112" class="hydr-svg">
      <defs><linearGradient id="wgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6BB5E8" stop-opacity="0.9"/><stop offset="100%" stop-color="#3A82B8"/></linearGradient></defs>
      <rect x="17" y="1" width="30" height="15" rx="6" fill="#4D5258"/>
      <rect x="8" y="17" width="48" height="92" rx="14" fill="#3A4047"/>
      ${c > 0.01 ? `<rect x="10" y="${fillY}" width="44" height="${fillH}" rx="10" fill="url(#wgrad)"/>` : ''}
      <rect x="8" y="17" width="48" height="92" rx="14" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.6"/>
      <line x1="17" y1="30" x2="17" y2="96" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }

  function proteinShakerSvg(fraction) {
    const c = Math.max(0, Math.min(1, fraction || 0));
    const fillTop = 107 - 78 * c;
    return `<svg viewBox="0 0 68 112" class="hydr-svg">
      <rect x="12" y="4" width="44" height="18" rx="7" fill="#3E453E"/>
      <polygon points="11,24 57,24 50,107 18,107" fill="#2B312B"/>
      ${c > 0.01 ? `<polygon points="15,${fillTop} 53,${fillTop} 49,105 19,105" fill="#A8EE2D" fill-opacity="0.78"/>` : ''}
      <polygon points="11,24 57,24 50,107 18,107" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.6" stroke-linejoin="round"/>
      <text x="34" y="69" text-anchor="middle" fill="rgba(255,255,255,0.68)" font-size="8" font-weight="800" font-family="Nunito,sans-serif">Varzin</text>
    </svg>`;
  }

  function recoveryArtworkSvg(kind) {
    if (kind === 'SAUNA') {
      return `<svg viewBox="0 0 44 44" class="rec-art-svg"><rect x="9" y="16" width="26" height="23" rx="6" fill="#C08A54"/><line x1="9" y1="23" x2="35" y2="23" stroke="#7D532B" stroke-width="2.5"/><line x1="29" y1="5" x2="17" y2="25" stroke="#DAB07D" stroke-width="4" stroke-linecap="round"/></svg>`;
    }
    if (kind === 'COLD_PLUNGE') {
      return `<svg viewBox="0 0 44 44" class="rec-art-svg"><path d="M15 9v15a5 5 0 1 0 4 0V9a2 2 0 0 0-4 0z" fill="#38BDF8"/><path d="M32 10v16M25 14l14 8M39 14l-14 8" stroke="#9AD5FA" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    }
    if (kind === 'CONTRAST') {
      return `<svg viewBox="0 0 44 44" class="rec-art-svg"><path d="M15 8s.5 3.5-2 6c-2.5 2-4 4-4 7.5a6 6 0 0 0 12 0c0-3-1.8-5.2-2.7-6.3-.4 1-1.4 1.8-2.5 1.8 1-2.2.9-5.5-.8-9z" fill="#F59E0B"/><path d="M32 12v18M24 17l16 8M40 17l-16 8" stroke="#38BDF8" stroke-width="2.3" stroke-linecap="round"/></svg>`;
    }
    return `<svg viewBox="0 0 44 44" class="rec-art-svg"><rect x="20" y="4" width="4.5" height="14" rx="2.2" fill="#8FB5C9"/><ellipse cx="12" cy="25" rx="8" ry="13.5" fill="#D9887D"/><ellipse cx="32" cy="25" rx="8" ry="13.5" fill="#D9887D"/></svg>`;
  }

  function toolTileIconSvg(id) {
    const colorMap = {
      '1rm': '#A8EE2D', bmi: '#8BE02E', calories: '#F59E0B', bodyfat: '#38BDF8',
      ffmi: '#8BE02E', plates: '#38BDF8', warmup: '#F59E0B', rpe: '#EF4444',
      protein: '#A8EE2D', dots: '#F59E0B', ideal: '#8BE02E', pace: '#38BDF8'
    };
    const c = colorMap[id] || '#A8EE2D';
    const glyph = {
      '1rm': '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
      bmi: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 11.5a4 4 0 0 1 7 0M12 11.5l1.5-2.5"/>',
      calories: '<path d="M13.5 3s.5 3.2-1.8 5.4C9.5 10.5 7 11.6 7 15a5 5 0 0 0 10 0c0-2.5-1.5-4.3-2.3-5.2-.4.9-1.2 1.6-2.2 1.6 1-1.9 1-4.8 1-8.4z"/>',
      bodyfat: '<path d="M12 2a10 10 0 1 0 10 10H12V2z"/><path d="M15 3.2A10 10 0 0 1 20.8 9H15V3.2z"/>',
      ffmi: '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v3M11 8v4M15 8v3M19 8v2"/>',
      plates: '<rect x="3" y="7" width="3.5" height="10" rx="1"/><rect x="8.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="7" width="3.5" height="10" rx="1"/><path d="M2 12h20"/>',
      warmup: '<path d="M4 19h16M6 16v-3M11 16v-6M16 16V7"/>',
      rpe: '<path d="M4 15a8 8 0 0 1 16 0"/><path d="M12 15l4-5"/>',
      protein: '<path d="M12 3c4 0 7 5 7 9.5a7 7 0 0 1-14 0C5 8 8 3 12 3z"/>',
      dots: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4zM4 5h3M17 5h3M12 14v5M8 20h8"/>',
      ideal: '<circle cx="12" cy="5" r="2.2"/><path d="M6 10h12M12 10v6l-3 5M12 16l3 5"/>',
      pace: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 3h6"/>'
    };
    return `<svg viewBox="0 0 24 24" class="tool-tile-ico" style="color:${c}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${glyph[id] || glyph['1rm']}</svg>`;
  }

  // Exact Anatomical Body Map Polygons from BodyMapView.kt
  function symPoly(w, h, right, pts) {
    return pts.map(([px, py]) => `${((right ? 1 - px : px) * w).toFixed(1)},${(py * h).toFixed(1)}`).join(' ');
  }

  function colorForMuscle(mode, val) {
    const v = Math.max(0, Math.min(1, val || 0));
    if (mode === 'RECOVERY') {
      if (v < 0.20) return '#D95C4A';
      if (v < 0.45) return '#DE8B4C';
      if (v < 0.68) return '#DFB95A';
      if (v < 0.88) return '#ABA968';
      return '#8FA377';
    }
    if (mode === 'UNTRAINED') {
      if (v < 0.25) return '#7D9468';
      if (v < 0.50) return '#B69A58';
      if (v < 0.75) return '#DE8E3E';
      return '#D45A38';
    }
    if (v <= 0.02) return '#474747';
    if (v < 0.25) return '#7B4B34';
    if (v < 0.50) return '#B06635';
    if (v < 0.78) return '#DE8E35';
    return '#F0BE59';
  }

  const FRONT_POLYGONS = [
    { m: 'SHOULDERS', r: false, pts: [[0.43,0.165],[0.33,0.195],[0.41,0.21],[0.495,0.195]] },
    { m: 'SHOULDERS', r: true, pts: [[0.43,0.165],[0.33,0.195],[0.41,0.21],[0.495,0.195]] },
    { m: 'SHOULDERS', r: false, pts: [[0.32,0.195],[0.25,0.22],[0.225,0.275],[0.26,0.305],[0.315,0.27],[0.34,0.215]] },
    { m: 'SHOULDERS', r: true, pts: [[0.32,0.195],[0.25,0.22],[0.225,0.275],[0.26,0.305],[0.315,0.27],[0.34,0.215]] },
    { m: 'CHEST', r: false, pts: [[0.495,0.215],[0.345,0.21],[0.32,0.275],[0.365,0.315],[0.495,0.31]] },
    { m: 'CHEST', r: true, pts: [[0.495,0.215],[0.345,0.21],[0.32,0.275],[0.365,0.315],[0.495,0.31]] },
    { m: 'BICEPS', r: false, pts: [[0.255,0.305],[0.21,0.33],[0.195,0.395],[0.235,0.41],[0.285,0.355],[0.305,0.285]] },
    { m: 'BICEPS', r: true, pts: [[0.255,0.305],[0.21,0.33],[0.195,0.395],[0.235,0.41],[0.285,0.355],[0.305,0.285]] },
    { m: 'FOREARMS', r: false, pts: [[0.195,0.40],[0.15,0.45],[0.125,0.52],[0.165,0.525],[0.23,0.435]] },
    { m: 'FOREARMS', r: true, pts: [[0.195,0.40],[0.15,0.45],[0.125,0.52],[0.165,0.525],[0.23,0.435]] },
    ...[0, 1, 2].flatMap((row) => {
      const top = 0.32 + row * 0.048, bot = top + 0.044;
      return [
        { m: 'CORE', r: false, pts: [[0.495,top],[0.415,top+0.005],[0.42,bot],[0.495,bot]] },
        { m: 'CORE', r: true, pts: [[0.495,top],[0.415,top+0.005],[0.42,bot],[0.495,bot]] }
      ];
    }),
    { m: 'CORE', r: false, pts: [[0.345,0.30],[0.405,0.325],[0.405,0.455],[0.355,0.44]] },
    { m: 'CORE', r: true, pts: [[0.345,0.30],[0.405,0.325],[0.405,0.455],[0.355,0.44]] },
    { m: 'QUADS', r: false, pts: [[0.34,0.475],[0.315,0.57],[0.335,0.68],[0.385,0.705],[0.41,0.55]] },
    { m: 'QUADS', r: true, pts: [[0.34,0.475],[0.315,0.57],[0.335,0.68],[0.385,0.705],[0.41,0.55]] },
    { m: 'QUADS', r: false, pts: [[0.41,0.52],[0.48,0.535],[0.46,0.69],[0.39,0.705],[0.395,0.58]] },
    { m: 'QUADS', r: true, pts: [[0.41,0.52],[0.48,0.535],[0.46,0.69],[0.39,0.705],[0.395,0.58]] },
    { m: 'CALVES', r: false, pts: [[0.365,0.73],[0.33,0.79],[0.355,0.895],[0.405,0.895],[0.435,0.785],[0.41,0.73]] },
    { m: 'CALVES', r: true, pts: [[0.365,0.73],[0.33,0.79],[0.355,0.895],[0.405,0.895],[0.435,0.785],[0.41,0.73]] }
  ];

  const BACK_POLYGONS = [
    { m: 'BACK', r: false, pts: [[0.495,0.16],[0.43,0.165],[0.335,0.205],[0.415,0.285],[0.495,0.32]] },
    { m: 'BACK', r: true, pts: [[0.495,0.16],[0.43,0.165],[0.335,0.205],[0.415,0.285],[0.495,0.32]] },
    { m: 'SHOULDERS', r: false, pts: [[0.33,0.205],[0.25,0.22],[0.225,0.28],[0.265,0.30],[0.335,0.265]] },
    { m: 'SHOULDERS', r: true, pts: [[0.33,0.205],[0.25,0.22],[0.225,0.28],[0.265,0.30],[0.335,0.265]] },
    { m: 'BACK', r: false, pts: [[0.345,0.27],[0.415,0.29],[0.495,0.325],[0.485,0.44],[0.37,0.42],[0.335,0.32]] },
    { m: 'BACK', r: true, pts: [[0.345,0.27],[0.415,0.29],[0.495,0.325],[0.485,0.44],[0.37,0.42],[0.335,0.32]] },
    { m: 'TRICEPS', r: false, pts: [[0.255,0.30],[0.21,0.33],[0.195,0.395],[0.235,0.41],[0.285,0.355],[0.305,0.285]] },
    { m: 'TRICEPS', r: true, pts: [[0.255,0.30],[0.21,0.33],[0.195,0.395],[0.235,0.41],[0.285,0.355],[0.305,0.285]] },
    { m: 'FOREARMS', r: false, pts: [[0.195,0.40],[0.15,0.45],[0.125,0.52],[0.165,0.525],[0.23,0.435]] },
    { m: 'FOREARMS', r: true, pts: [[0.195,0.40],[0.15,0.45],[0.125,0.52],[0.165,0.525],[0.23,0.435]] },
    { m: 'GLUTES', r: false, pts: [[0.495,0.445],[0.37,0.435],[0.335,0.515],[0.385,0.56],[0.49,0.555]] },
    { m: 'GLUTES', r: true, pts: [[0.495,0.445],[0.37,0.435],[0.335,0.515],[0.385,0.56],[0.49,0.555]] },
    { m: 'HAMSTRINGS', r: false, pts: [[0.38,0.56],[0.475,0.56],[0.455,0.715],[0.365,0.715],[0.33,0.625]] },
    { m: 'HAMSTRINGS', r: true, pts: [[0.38,0.56],[0.475,0.56],[0.455,0.715],[0.365,0.715],[0.33,0.625]] },
    { m: 'CALVES', r: false, pts: [[0.365,0.73],[0.435,0.73],[0.45,0.80],[0.41,0.895],[0.36,0.895],[0.335,0.795]] },
    { m: 'CALVES', r: true, pts: [[0.365,0.73],[0.435,0.73],[0.45,0.80],[0.41,0.895],[0.36,0.895],[0.335,0.795]] }
  ];

  function renderSingleFigure(isFront, mode, values, selectedSet, isDark, dataAction) {
    const w = 168, h = 300;
    const silFill = isDark ? '#3C3C42' : '#D5CFC7';
    const outline = isDark ? '#5E5E66' : '#4A443E';
    const headPath = `M ${w * 0.50} ${h * 0.035} C ${w * 0.59} ${h * 0.035}, ${w * 0.60} ${h * 0.125}, ${w * 0.535} ${h * 0.145} L ${w * 0.50} ${h * 0.152} L ${w * 0.465} ${h * 0.145} C ${w * 0.40} ${h * 0.125}, ${w * 0.41} ${h * 0.035}, ${w * 0.50} ${h * 0.035} Z`;
    const neckPts = `${w * 0.44},${h * 0.142} ${w * 0.56},${h * 0.142} ${w * 0.58},${h * 0.195} ${w * 0.42},${h * 0.195}`;
    const hands = [-1, 1].map((dir) => {
      const cx = 0.5 + dir * 0.37;
      return `<polygon points="${w * (cx - dir * 0.015)},${h * 0.515} ${w * (cx + dir * 0.045)},${h * 0.555} ${w * (cx + dir * 0.028)},${h * 0.598} ${w * (cx - dir * 0.030)},${h * 0.585}" fill="${silFill}"/>`;
    }).join('');
    const feet = [-1, 1].map((dir) => {
      const cx = 0.5 + dir * 0.135;
      return `<polygon points="${w * (cx - 0.035)},${h * 0.905} ${w * (cx + 0.035)},${h * 0.905} ${w * (cx + dir * 0.065)},${h * 0.962} ${w * (cx - dir * 0.035)},${h * 0.965}" fill="${silFill}"/>`;
    }).join('');
    const pelvis = isFront
      ? `<polygon points="${w * 0.36},${h * 0.46} ${w * 0.64},${h * 0.46} ${w * 0.57},${h * 0.545} ${w * 0.43},${h * 0.545}" fill="${silFill}" stroke="${outline}" stroke-width="1"/>`
      : '';

    const polys = (isFront ? FRONT_POLYGONS : BACK_POLYGONS).map((p) => {
      const defaultV = (mode === 'RECOVERY' || mode === 'UNTRAINED') ? 1 : 0;
      const val = values && values[p.m] !== undefined ? values[p.m] : defaultV;
      const sel = selectedSet && selectedSet.has(p.m);
      const fill = sel ? '#A8EE2D' : colorForMuscle(mode, val);
      const stroke = sel ? '#FFFFFF' : outline;
      const sw = sel ? 2 : 1.2;
      const actAttr = dataAction ? `data-action="${dataAction}" data-muscle="${p.m}"` : '';
      return `<polygon ${actAttr} class="muscle-poly ${sel ? 'selected' : ''}" points="${symPoly(w, h, p.r, p.pts)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }).join('');

    return `<svg viewBox="0 0 ${w} ${h}" class="anatomical-svg">${`<path d="${headPath}" fill="${silFill}"/>`}<polygon points="${neckPts}" fill="${silFill}"/>${hands}${feet}${pelvis}${polys}</svg>`;
  }

  function dualBodyMapHtml(opts) {
    const o = opts || {};
    const mode = o.mode || 'WEEK';
    const values = o.values || {};
    const selected = o.selected instanceof Set ? o.selected : new Set(o.selected || []);
    const isDark = o.isDark !== false;
    const act = o.action || '';
    return `<div class="dual-bodymap">
      <div class="bodymap-col">${renderSingleFigure(true, mode, values, selected, isDark, act)}<span class="eyebrow">FRONT</span></div>
      <div class="bodymap-col">${renderSingleFigure(false, mode, values, selected, isDark, act)}<span class="eyebrow">BACK</span></div>
    </div>`;
  }

  function santaHatSvg() {
    return `<svg viewBox="0 0 44 44" class="santa-hat-svg" aria-hidden="true">
      <path d="M4 32 L24 4 L40 33 Z" fill="#D93B3B"/>
      <circle cx="24" cy="6" r="5" fill="#FFFFFF"/>
      <rect x="0" y="29" width="41" height="9" rx="4.5" fill="#FFFFFF"/>
    </svg>`;
  }

  function stringLightsSvg() {
    const colors = ['#E85D4A', '#F0BE59', '#8FA377', '#6BB5E8', '#E85D4A', '#F0BE59', '#8FA377', '#6BB5E8'];
    const dots = colors.map((c, i) => `<circle cx="${16 + i * 38}" cy="11" r="4" fill="${c}"/>`).join('');
    return `<svg viewBox="0 0 300 18" class="string-lights-svg" aria-hidden="true">
      <path d="M0 6 Q 150 14 300 6" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" fill="none"/>
      ${dots}
    </svg>`;
  }

  root.VarzinArt = {
    loadArtBundle,
    startArtTicker,
    refreshMountedArt,
    exerciseArtHtml,
    togglePauseArt,
    isArtPaused,
    badgeImgHtml,
    icon,
    bentoFolderHeader,
    nutritionBannerArt,
    waterBottleSvg,
    proteinShakerSvg,
    recoveryArtworkSvg,
    toolTileIconSvg,
    dualBodyMapHtml,
    santaHatSvg,
    stringLightsSvg
  };
})(window);
