(() => {
  const THEMES = /*__THEMES_PLACEHOLDER__*/{};
  const BOOT_ASSETS = /*__BOOT_ASSETS_PLACEHOLDER__*/{};
  const BUILD_VER = /*__BUILD_VER_PLACEHOLDER__*/"dev";
  const THEME_KEYS = Object.keys(THEMES);
  const DEFAULT_THEME_KEY = THEME_KEYS[0] || 'Default';
  const $id = (id) => document.getElementById(id);

  if (window.__AGY_MOD_VER__ !== BUILD_VER) {
    window.__AGY_MOD_VER__ = BUILD_VER;
    window.__AGY_LOADED_MODS__ = {};
    window.__AGY_READER_SYNC__ = null;
    window.__AGY_READER_LOADING__ = false;
  }

  function loadLazyModule(name) {
    const mods = window.__AGY_LOADED_MODS__ || (window.__AGY_LOADED_MODS__ = {});
    const globalKey = `__AGY_LAZY_${name.toUpperCase()}__`;
    if (mods[name] === true && typeof window[globalKey] === 'function') {
      return Promise.resolve(window[globalKey]);
    }
    if (mods[name] && typeof mods[name].then === 'function') {
      return mods[name];
    }
    const base = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!base) {
      return Promise.reject(new Error(`Media server base unavailable for lazy module: ${name}`));
    }
    const url = `${base}/engine/${name}.js?v=${encodeURIComponent(BUILD_VER)}`;
    const promise = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then((code) => {
        (new Function(code))();
        mods[name] = true;
        return window[globalKey];
      })
      .catch(() => new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = url;
        s.async = true;
        s.onload = () => {
          s.remove();
          mods[name] = true;
          resolve(window[globalKey]);
        };
        s.onerror = () => {
          s.remove();
          delete mods[name];
          reject(new Error(`Failed to load lazy module: ${name}`));
        };
        (document.head || document.documentElement).appendChild(s);
      }));
    mods[name] = promise;
    return promise;
  }

  const SK = (k) => `agy_${k}_v3`;
  const BOOL_SPECS = 'wpEnabled:wp_enabled:1,bootIntro:boot_intro:1,sketchReveal:sketch_reveal:1,tawaGreeting:tawa_greeting:1,videoPaused:video_paused:0,focusMode:focus_mode:0,batterySaver:battery_saver:1,zebraTables:zebra_tables:1,autoMediaProfile:auto_media_profile:1,playlistEnabled:playlist_enabled:0,playlistShuffle:playlist_shuffle:0,bootSfx:boot_sfx:1,pauseOnBlur:pause_on_blur:1,thinkingGlow:thinking_glow:1,nightDim:night_dim:0,stealthTrigger:stealth_trigger:1,autoOptUpload:auto_opt_upload:1,zenMode:zen_mode:0,smoothLoop:smooth_loop:0,codeTools:code_tools:1,convMap:conv_map:1,hidePromo:hide_promo:1,autoCalm:auto_calm:1,uiCraft:ui_craft:1,ambientClock:ambient_clock:1,microHud:micro_hud:1'.split(',').map((s) => {
    const [f, k, d] = s.split(':');
    return [f, k, d === '1'];
  });
  const INT_SPECS = 'dimming:dimming:69:15:92,glassBlur:glass_blur:3:0:16,avatarSize:avatar_size:32:22:52,avatarRadius:avatar_radius:50:0:50,aiCardOpacity:ai_card_opacity:74:30:95,glowIntensity:glow_intensity:100:0:100,vignette:vignette:0:0:85,uiRadius:ui_radius:12:6:18,bgZoom:bg_zoom:100:100:130,batteryThreshold:battery_threshold:30:10:60,playlistIntervalMin:playlist_interval:30:0:240,fontScale:font_scale:100:85:125,videoContrast:video_contrast:100:80:130,videoSaturate:video_saturate:100:50:130,lineHeight:line_height:160:145:180,ambientVol:ambient_vol:28:5:80'.split(',').map((s) => {
    const [f, k, d, lo, hi] = s.split(':');
    return [f, k, +d, +lo, +hi];
  });
  const EXTRA_KEYS = 'customWp:custom_wp,customVideo:custom_video,savedImages:saved_images!,savedVideos:saved_videos!,taskVoices:task_voices!,taskVoiceEnabled:task_voice_enabled,taskVoiceVol:task_voice_vol,customGreetings:custom_greetings!,userAvatar:user_avatar,agentAvatar:agent_avatar,uiPalette:ui_palette,adaptiveHex:adaptive_hex,customAccentHex:custom_accent,videoSpeed:video_speed,bgPos:bg_pos,codeFont:code_font,greetingFont:greeting_font,mediaProfiles:media_profiles!,savedProfiles:saved_profiles!,chatWidth:chat_width,customCss:custom_css,bootOperator:boot_operator,msgSpacing:msg_spacing,ambientSound:ambient_sound,pomoPreset:pomo_preset'.split(',').map((s) => {
    const [f, k] = s.split(':');
    return k.endsWith('!') ? [f, k.slice(0, -1), 1] : [f, k, 0];
  });
  const OVERRIDE_KEYS = [
    ...BOOL_SPECS.filter(([f]) => f !== 'wpEnabled').map(([f, k]) => [f, k, 0]),
    ...INT_SPECS.filter(([f]) => f !== 'dimming').map(([f, k]) => [f, k, 0]),
    ...EXTRA_KEYS
  ];
  const ALL_STORAGE_KEYS = ['theme', 'bubble', 'input', 'dimming', 'wp_enabled', 'wp_mode', ...OVERRIDE_KEYS.map((x) => x[1])].map(SK);
  const SPARKLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`;

  const CHECK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

  const CODE_FONTS = {
    'default': '',
    'sf_mono': "'SF Mono', ui-monospace, Menlo, Monaco, monospace",
    'jetbrains': "'JetBrains Mono', 'SF Mono', ui-monospace, Menlo, monospace",
    'fira': "'Fira Code', 'SF Mono', ui-monospace, Menlo, monospace"
  };

  const CHAT_WIDTHS = {
    'default': '',
    'compact': '740px',
    'balanced': '920px',
    'wide': '1180px',
    'full': '96%'
  };

  function hexToRgbTriplet(hex) {
    const clean = String(hex || '').trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '148, 163, 184';
    return `${parseInt(clean.slice(0, 2), 16)}, ${parseInt(clean.slice(2, 4), 16)}, ${parseInt(clean.slice(4, 6), 16)}`;
  }

  function scaleColorAlpha(colorStr, factor) {
    if (!colorStr) return 'rgba(0, 0, 0, 0)';
    const f = Math.max(0, Math.min(1, Number(factor)));
    if (f <= 0.001) return 'rgba(0, 0, 0, 0)';
    return String(colorStr).replace(/rgba\(\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([0-9.]+)\s*\)/gi, (_, r, g, b, a) =>
      `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, parseFloat(a) * f)).toFixed(3)})`
    );
  }

  function replaceRgbaAlpha(colorStr, alpha, fallbackRgb = '8, 10, 15') {
    const a = Math.max(0.15, Math.min(0.98, Number(alpha)));
    if (colorStr && /rgba\(/i.test(colorStr)) {
      return String(colorStr).replace(/rgba\(\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([0-9.]+)\s*\)/i, `rgba($1, $2, $3, ${a.toFixed(2)})`);
    }
    return `rgba(${fallbackRgb}, ${a.toFixed(2)})`;
  }

  function makeDarkPalette(primary, secondary, rgb, tintRgb) {
    const p = hexToRgbTriplet(primary), s = hexToRgbTriplet(secondary);
    return {
      isDarkPack: true, isLight: false, clearBackdrop: true, unifiedGlass: true, sidebarEnhanceText: true,
      primary, secondary, overlayRgb: rgb,
      glow: `rgba(${p},0.22)`, secondaryGlow: `rgba(${s},0.14)`, borderColor: `rgba(${p},0.28)`,
      sidebarBg: `rgba(${tintRgb},0.42)`, sidebarHoverBg: `rgba(${p},0.13)`,
      aiCardBg: `rgba(${tintRgb},0.78)`, aiCardBorder: `rgba(${p},0.18)`,
      headerBg: `rgba(${tintRgb},0.44)`, headerBorder: `rgba(${p},0.14)`,
      btnBg: `rgba(${tintRgb},0.72)`, pillBg: `rgba(${tintRgb},0.84)`,
      pillHoverBg: `rgba(${p},0.18)`, pillBorder: `rgba(${p},0.24)`,
      modalBg: `rgba(${tintRgb},0.97)`, modalHeaderBg: `rgba(${rgb},0.94)`,
      cardBg: `rgba(${tintRgb},0.86)`, cardSelectedBg: `rgba(${p},0.16)`
    };
  }

  const UI_PALETTE_DEFS = {
    'auto': null,
    'obsidian_ash': ['#cbd5e1', '#64748b', '6, 8, 12', '8, 10, 15'],
    'gothic_mist': ['#94a3b8', '#60a5fa', '7, 10, 16', '9, 13, 21'],
    'storm_indigo': ['#818cf8', '#38bdf8', '5, 7, 15', '8, 11, 22'],
    'amber_dusk': ['#d4a373', '#b45309', '11, 8, 6', '15, 11, 9'],
    'crimson_noir': ['#dc2626', '#991b1b', '10, 5, 7', '13, 7, 10'],
    'abyssal_pitch': ['#a1a1aa', '#52525b', '3, 4, 6', '5, 6, 9'],
    'emerald_term': ['#34d399', '#059669', '5, 10, 9', '7, 13, 12'],
    'adaptive': null,
    'custom': null
  };
  const UI_PALETTE_KEYS = Object.keys(UI_PALETTE_DEFS);

  function resolveUiTheme(baseTheme, st) {
    const key = st.uiPalette || 'auto';
    if (key === 'auto') return baseTheme;
    if (key === 'adaptive' || key === 'custom') {
      const raw = key === 'custom' ? st.customAccentHex : st.adaptiveHex;
      const hex = /^#[0-9a-fA-F]{6}$/.test(raw || '') ? raw : '#94a3b8';
      const [r, g, b] = hexToRgbTriplet(hex).split(',').map((n) => +n);
      const ov = `${Math.round(5 + r * 0.016)}, ${Math.round(6 + g * 0.016)}, ${Math.round(10 + b * 0.016)}`;
      const tn = `${Math.round(7 + r * 0.024)}, ${Math.round(8 + g * 0.024)}, ${Math.round(13 + b * 0.024)}`;
      return { ...baseTheme, ...makeDarkPalette(hex, hex, ov, tn) };
    }
    const def = UI_PALETTE_DEFS[key];
    return def ? { ...baseTheme, ...makeDarkPalette(def[0], def[1], def[2], def[3]) } : baseTheme;
  }

  function mkDarkBubble(primary, glow, frameBg, bg, textColor, borderColor, innerBorder, inputGlassBg, extra) {
    return { isDarkPack: true, noFiligree: true, primary, glow, frameBg, bg, textColor, borderColor, innerBorder, inputCardBg: bg, inputGlassBg, ...(extra || {}) };
  }

  const DARK_BUBBLES = {
    'Obsidian Stealth': mkDarkBubble(
      '#cbd5e1', 'rgba(0,0,0,0)',
      'linear-gradient(135deg,rgba(255,255,255,0.14),rgba(148,163,184,0.08))',
      'linear-gradient(145deg,rgba(10,12,17,0.93),rgba(6,8,12,0.96))',
      '#f1f5f9', 'rgba(255,255,255,0.10)', '1px solid rgba(255,255,255,0.05)', 'rgba(8,10,15,0.62)'
    ),
    'Gothic Fog': mkDarkBubble(
      '#94a3b8', 'rgba(148,163,184,0.14)',
      'linear-gradient(135deg,rgba(148,163,184,0.42),rgba(51,65,85,0.22) 55%,rgba(203,213,225,0.28))',
      'linear-gradient(145deg,rgba(15,19,28,0.90),rgba(8,11,17,0.95))',
      '#f1f5f9', 'rgba(148,163,184,0.24)', '1px solid rgba(148,163,184,0.10)', 'rgba(10,14,22,0.60)'
    ),
    'Crimson Noir': mkDarkBubble(
      '#dc2626', 'rgba(185,28,28,0.22)',
      'linear-gradient(135deg,rgba(185,28,28,0.62),rgba(127,29,29,0.24) 55%,rgba(220,38,38,0.42))',
      'linear-gradient(145deg,rgba(16,8,11,0.92),rgba(8,4,6,0.96))',
      '#f8fafc', 'rgba(220,38,38,0.28)', '1px solid rgba(220,38,38,0.12)', 'rgba(13,6,9,0.60)'
    ),
    'Smoked Glass': mkDarkBubble(
      '#e2e8f0', 'rgba(15,23,42,0.20)',
      'linear-gradient(135deg,rgba(255,255,255,0.20),rgba(255,255,255,0.06) 50%,rgba(148,163,184,0.16))',
      'linear-gradient(145deg,rgba(8,10,15,0.56),rgba(5,7,11,0.68))',
      '#f8fafc', 'rgba(255,255,255,0.14)', '1px solid rgba(255,255,255,0.08)', 'rgba(6,8,13,0.50)',
      { textShadow: '0 1px 4px rgba(0,0,0,0.92)' }
    ),
    'Tactical Terminal': mkDarkBubble(
      '#94a3b8', 'rgba(0,0,0,0)',
      'rgba(255,255,255,0.10)',
      'linear-gradient(145deg,rgba(8,11,16,0.94),rgba(5,7,11,0.97))',
      '#e2e8f0', 'rgba(255,255,255,0.10)', '1px solid rgba(255,255,255,0.05)', 'rgba(7,10,14,0.66)',
      { accentBar: true, fixedRadius: '6px' }
    ),
    'Frosted Obsidian': mkDarkBubble(
      '#e2e8f0', 'rgba(148,163,184,0.14)',
      'linear-gradient(180deg,rgba(255,255,255,0.28) 0%,rgba(255,255,255,0.07) 18%,rgba(255,255,255,0.05) 100%)',
      'linear-gradient(165deg,rgba(12,16,25,0.82),rgba(6,8,14,0.91))',
      '#f8fafc', 'rgba(255,255,255,0.16)', '1px solid rgba(255,255,255,0.07)', 'rgba(9,12,20,0.56)',
      { textShadow: '0 1px 3px rgba(0,0,0,0.85)' }
    ),
    'Midnight Ink': mkDarkBubble(
      '#818cf8', 'rgba(129,140,248,0.16)',
      'linear-gradient(135deg,rgba(129,140,248,0.28),rgba(15,23,42,0.10) 60%,rgba(56,189,248,0.22))',
      'linear-gradient(155deg,rgba(7,9,17,0.94),rgba(4,5,11,0.98))',
      '#f1f5f9', 'rgba(129,140,248,0.18)', '1px solid rgba(255,255,255,0.04)', 'rgba(6,8,15,0.68)'
    )
  };
  const DARK_BUBBLE_KEYS = Object.keys(DARK_BUBBLES);

  const INPUT_STYLES = {
    'obsidian_glass': { isDarkPack: true },
    'pitch_stealth': { isDarkPack: true },
    'smoked_float': { isDarkPack: true },
    'gothic_slate': { isDarkPack: true },
    'accent_bar': { isDarkPack: true },
    'sync': {},
    'double_gold': {},
    'glass': {},
    'minimal': {}
  };

  const PROFILE_FIELDS = [
    'uiPalette', 'adaptiveHex', 'customAccentHex', 'bubbleName', 'inputStyle',
    'dimming', 'vignette', 'aiCardOpacity', 'glowIntensity',
    'videoSpeed', 'bgPos', 'bgZoom', 'uiRadius', 'codeFont', 'zebraTables',
    'videoContrast', 'videoSaturate', 'smoothLoop'
  ];

  function extractProfileSnapshot(st) {
    const out = {};
    PROFILE_FIELDS.forEach((k) => { if (st[k] !== undefined) out[k] = st[k]; });
    return out;
  }

  function isVideoBatteryBlocked(st) {
    if (!st.batterySaver) return false;
    if (window.__AGY_LOW_POWER__ || window.__AGY_THERMAL_HOT__) return true;
    const bi = window.__AGY_BATTERY_INFO__;
    if (!bi || !bi.supported || bi.charging) return false;
    return bi.level <= (Number(st.batteryThreshold) || 30);
  }

  function applyPowerSnapshot(info, notify) {
    if (!info) return;
    const prevBlk = Boolean(window.__AGY_LOW_POWER__ || window.__AGY_THERMAL_HOT__);
    const nextLow = Boolean(info.lowPower);
    const nextHot = Number(info.thermalLevel || 0) >= 2;
    window.__AGY_LOW_POWER__ = nextLow;
    window.__AGY_THERMAL_HOT__ = nextHot;
    const nextBlk = nextLow || nextHot;
    if (prevBlk === nextBlk) return;
    const cur = getState();
    if (!cur.batterySaver) return;
    const vid = $id('agy-live-bg-video');
    if (!vid || !cur.wpEnabled || cur.focusMode || cur.wpMode !== 'video' || !vid.getAttribute('data-src')) return;
    if (nextBlk && !vid.paused) {
      vid.pause();
      if (notify) showQuickToast(nextHot ? '🌡 Áp lực nhiệt cao — tạm dừng video nền' : 'macOS Low Power Mode: Đã tạm dừng video nền');
    } else if (!nextBlk && !cur.videoPaused && !document.hidden && !isVideoBatteryBlocked(cur) && !isVideoWindowBlocked(cur)) {
      vid.play().catch(() => {});
      if (notify) showQuickToast('Hệ thống ổn định: Tiếp tục phát video nền');
    }
  }

  function checkSysPower(notify) {
    if (window.__AGY_SSE_OPEN__) return;
    const now = Date.now();
    if (now - (window.__AGY_PWR_LAST__ || 0) < 12000) return;
    window.__AGY_PWR_LAST__ = now;
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base) return;
    fetch(`${base}/sys_power`).then((r) => (r.ok ? r.json() : null)).then((info) => applyPowerSnapshot(info, notify)).catch(() => {});
  }

  function closeAgyEvents() {
    window.__AGY_SSE_OPEN__ = false;
    if (window.__AGY_SSE__) {
      try { window.__AGY_SSE__.close(); } catch (e) {}
      window.__AGY_SSE__ = null;
    }
  }

  function connectAgyEvents() {
    closeAgyEvents();
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base || typeof EventSource !== 'function') return;
    const tok = window.__AGY_MEDIA_TOKEN__ ? `?token=${encodeURIComponent(String(window.__AGY_MEDIA_TOKEN__))}` : '';
    try {
      const es = new EventSource(`${base}/events${tok}`);
      window.__AGY_SSE__ = es;
      es.onopen = () => { window.__AGY_SSE_OPEN__ = true; };
      es.onerror = () => { window.__AGY_SSE_OPEN__ = false; };
      es.addEventListener('telemetry', (e) => {
        try {
          const d = JSON.parse(e.data);
          if (!d || !d.ok) return;
          window.__AGY_LAST_TELEM__ = d;
          applyPowerSnapshot(d, true);
          window.dispatchEvent(new CustomEvent('agy:telemetry', { detail: d }));
        } catch (err) {}
      });
      es.addEventListener('media', (e) => {
        try {
          const d = JSON.parse(e.data);
          if (!d) return;
          window.__AGY_USER_MEDIA__ = d;
          window.dispatchEvent(new CustomEvent('agy:media-changed', { detail: d }));
        } catch (err) {}
      });
    } catch (err) {}
  }

  function isVideoWindowBlocked(st) {
    return Boolean(st.pauseOnBlur && window.__AGY_WIN_BLURRED__);
  }

  function isNightDimActive(st) {
    if (!st.nightDim) return false;
    const h = new Date().getHours();
    return h >= 22 || h < 6;
  }

  function showQuickToast(text) {
    if (!document.body) return;
    let el = $id('agy-quick-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'agy-quick-toast';
      el.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:100001;padding:7px 13px;border-radius:10px;background:rgba(8,10,15,0.92);border:1px solid rgba(255,255,255,0.16);color:#f1f5f9;font-size:12px;font-weight:500;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,0.65);pointer-events:none;opacity:0;transition:opacity 0.18s ease;';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.opacity = '1';
    if (window.__AGY_TOAST_TIMER__) clearTimeout(window.__AGY_TOAST_TIMER__);
    window.__AGY_TOAST_TIMER__ = setTimeout(() => {
      el.style.opacity = '0';
      window.__AGY_TOAST_TIMER__ = 0;
    }, 1700);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function canonicalMediaKey(urlStr) {
    if (!urlStr) return '';
    const s = String(urlStr).trim();
    if (!s) return '';
    const match = s.match(/(?:^|\/)(user_media\/[^?#]+)/i);
    if (match) {
      try {
        return 'user_media/' + decodeURIComponent(match[1].slice('user_media/'.length));
      } catch (e) {
        return match[1];
      }
    }
    return s;
  }

  function isSameMediaUrl(a, b) {
    const ka = canonicalMediaKey(a);
    const kb = canonicalMediaKey(b);
    return Boolean(ka && kb && ka === kb);
  }

  function deriveMediaName(urlOrName, fallback = 'Custom Media') {
    if (!urlOrName) return fallback;
    const s = String(urlOrName).trim();
    if (!s) return fallback;
    if (s.startsWith('data:')) return fallback;
    const key = canonicalMediaKey(s);
    const tail = key.split('/').pop() || '';
    const cleaned = tail.replace(/^\d{10,}_/, '').trim();
    return cleaned || fallback;
  }

  function normalizeSavedMediaList(list, fallbackLabel) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const raw of list) {
      const url = typeof raw === 'string' ? raw.trim() : (raw && typeof raw.url === 'string' ? raw.url.trim() : '');
      if (!url) continue;
      const key = canonicalMediaKey(url);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const name = (raw && typeof raw.name === 'string' && raw.name.trim())
        ? raw.name.trim()
        : deriveMediaName(url, fallbackLabel);
      const addedAt = (raw && Number.isFinite(Number(raw.addedAt))) ? Number(raw.addedAt) : 0;
      out.push({ url, name, addedAt });
    }
    return out;
  }

  function readStoredMediaList(storageKey, initList, fallbackLabel) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw !== null) {
        return normalizeSavedMediaList(JSON.parse(raw), fallbackLabel);
      }
    } catch (e) {}
    return normalizeSavedMediaList(initList, fallbackLabel);
  }

  function mediaKindMeta(kind) {
    if (kind === 'video') {
      return {
        bucket: 'videos',
        storageKey: SK('saved_videos'),
        initListKey: 'savedVideos',
        activeStorageKey: SK('custom_video'),
        activeInitKey: 'customVideo',
        fallbackLabel: 'Custom Video'
      };
    }
    if (kind === 'audio') {
      return {
        bucket: 'audios',
        storageKey: SK('task_voices'),
        initListKey: 'taskVoices',
        activeStorageKey: '',
        activeInitKey: '',
        fallbackLabel: 'Task Voice'
      };
    }
    return {
      bucket: 'images',
      storageKey: SK('saved_images'),
      initListKey: 'savedImages',
      activeStorageKey: SK('custom_wp'),
      activeInitKey: 'customWp',
      fallbackLabel: 'Custom Image'
    };
  }

  function getMediaLibrary(kind, initOverride, activeCustomOverride) {
    const meta = mediaKindMeta(kind);
    const init = initOverride || window.__AGY_INITIAL_CONFIG__ || {};
    const stored = readStoredMediaList(meta.storageKey, init[meta.initListKey], meta.fallbackLabel);

    const serverMedia = window.__AGY_USER_MEDIA__;
    const hasServerList = Boolean(serverMedia && Array.isArray(serverMedia[meta.bucket]));
    const diskList = hasServerList ? normalizeSavedMediaList(serverMedia[meta.bucket], meta.fallbackLabel) : [];

    const byKey = new Map();
    if (hasServerList) {
      const diskByKey = new Map();
      diskList.forEach((it) => diskByKey.set(canonicalMediaKey(it.url), it));
      stored.forEach((it) => {
        const key = canonicalMediaKey(it.url);
        if (key.startsWith('user_media/')) {
          const diskMatch = diskByKey.get(key);
          if (diskMatch) {
            byKey.set(key, {
              url: diskMatch.url,
              name: it.name || diskMatch.name,
              addedAt: Math.max(it.addedAt || 0, diskMatch.addedAt || 0)
            });
          }
        } else {
          byKey.set(key, it);
        }
      });
      diskList.forEach((it) => {
        const key = canonicalMediaKey(it.url);
        if (!byKey.has(key)) {
          byKey.set(key, it);
        }
      });
    } else {
      stored.forEach((it) => byKey.set(canonicalMediaKey(it.url), it));
    }

    const activeUrl = activeCustomOverride !== undefined
      ? activeCustomOverride
      : (meta.activeStorageKey ? (localStorage.getItem(meta.activeStorageKey) ?? init[meta.activeInitKey] ?? '') : '');
    if (activeUrl) {
      const activeKey = canonicalMediaKey(activeUrl);
      if (activeKey && !byKey.has(activeKey)) {
        if (!hasServerList || !activeKey.startsWith('user_media/')) {
          byKey.set(activeKey, {
            url: activeUrl,
            name: deriveMediaName(activeUrl, meta.fallbackLabel),
            addedAt: Date.now()
          });
        }
      }
    }

    return Array.from(byKey.values()).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  }

  function upsertSavedMedia(kind, item) {
    if (!item || !item.url) return getMediaLibrary(kind);
    const meta = mediaKindMeta(kind);
    const current = getMediaLibrary(kind);
    const key = canonicalMediaKey(item.url);
    const filtered = current.filter((it) => canonicalMediaKey(it.url) !== key);
    const nextItem = {
      url: item.url,
      name: (item.name && String(item.name).trim()) || deriveMediaName(item.url, meta.fallbackLabel),
      addedAt: item.addedAt || Date.now()
    };
    const next = [nextItem, ...filtered];
    try {
      localStorage.setItem(meta.storageKey, JSON.stringify(next));
    } catch (e) {}
    if (window.__AGY_USER_MEDIA__ && key.startsWith('user_media/')) {
      const arr = Array.isArray(window.__AGY_USER_MEDIA__[meta.bucket]) ? window.__AGY_USER_MEDIA__[meta.bucket] : [];
      window.__AGY_USER_MEDIA__[meta.bucket] = [nextItem, ...arr.filter((it) => canonicalMediaKey(it.url) !== key)];
    }
    invalidateStateCache();
    return next;
  }

  function removeSavedMediaFromStore(kind, url) {
    const meta = mediaKindMeta(kind);
    const key = canonicalMediaKey(url);
    const next = getMediaLibrary(kind).filter((it) => canonicalMediaKey(it.url) !== key);
    try {
      localStorage.setItem(meta.storageKey, JSON.stringify(next));
    } catch (e) {}
    if (window.__AGY_USER_MEDIA__) {
      if (Array.isArray(window.__AGY_USER_MEDIA__[meta.bucket])) {
        window.__AGY_USER_MEDIA__[meta.bucket] = window.__AGY_USER_MEDIA__[meta.bucket].filter((it) => canonicalMediaKey(it.url) !== key);
      }
    }
    invalidateStateCache();
    return next;
  }

  function normalizeGreetingLines(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const item of list) {
      const s = String(item || '').trim();
      if (!s || seen.has(s)) continue;
      seen.add(s);
      out.push(s);
    }
    return out;
  }

  function readCustomGreetings(initOverride) {
    try {
      const raw = localStorage.getItem(SK('custom_greetings'));
      if (raw !== null) {
        return normalizeGreetingLines(JSON.parse(raw));
      }
    } catch (e) {}
    const init = initOverride || window.__AGY_INITIAL_CONFIG__ || {};
    return normalizeGreetingLines(init.customGreetings);
  }

  function invalidateStateCache() {
    window.__AGY_STATE_CACHE__ = null;
  }

  function rdInt(lsKey, initVal, def, min, max) {
    const raw = localStorage.getItem(lsKey) ?? initVal;
    const n = raw !== undefined && raw !== null && raw !== '' ? parseInt(raw, 10) : def;
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def;
  }
  function rdBool(lsKey, initVal, def) {
    const raw = localStorage.getItem(lsKey);
    if (raw !== null) return raw === 'true';
    return initVal !== undefined ? Boolean(initVal) : def;
  }
  function rdJson(lsKey, initVal, isArr) {
    try {
      const raw = localStorage.getItem(lsKey);
      if (raw !== null) {
        const p = JSON.parse(raw);
        if (isArr ? Array.isArray(p) : (p && typeof p === 'object' && !Array.isArray(p))) return p;
      }
    } catch (e) {}
    if (isArr ? Array.isArray(initVal) : (initVal && typeof initVal === 'object' && !Array.isArray(initVal))) return initVal;
    return isArr ? [] : {};
  }

  function getState() {
    if (window.__AGY_STATE_CACHE__) return window.__AGY_STATE_CACHE__;
    const init = window.__AGY_INITIAL_CONFIG__ || {};
    const ls = (k) => localStorage.getItem(SK(k));
    const rawTheme = ls('theme') || init.themeName || DEFAULT_THEME_KEY;
    const themeName = THEMES[rawTheme] ? rawTheme : DEFAULT_THEME_KEY;
    const rawBubble = ls('bubble') || init.bubbleName || themeName;
    const rawInput = ls('input') || init.inputStyle || 'sync';
    const activeThObj = THEMES[themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const storedMode = ls('wp_mode');
    const customWp = ls('custom_wp') ?? init.customWp ?? '';
    const customVideo = ls('custom_video') ?? init.customVideo ?? '';
    const rawPal = ls('ui_palette') || init.uiPalette || 'auto';
    const rawFont = ls('code_font') || init.codeFont || 'default';
    const rawGF = ls('greeting_font') || init.greetingFont || 'stark';
    const rawCW = ls('chat_width') || init.chatWidth || 'default';
    const rawSp = ls('msg_spacing') || init.msgSpacing;
    const parsedSpd = parseFloat(ls('video_speed') ?? init.videoSpeed);
    const cached = {
      themeName,
      bubbleName: (DARK_BUBBLES[rawBubble] || THEMES[rawBubble]) ? rawBubble : themeName,
      inputStyle: INPUT_STYLES[rawInput] ? rawInput : 'sync',
      wpMode: (storedMode === 'video' || storedMode === 'image')
        ? storedMode
        : ((init.wpMode === 'video' || init.wpMode === 'image') ? init.wpMode : (activeThObj.wallpaperVideo ? 'video' : 'image')),
      customWp, customVideo,
      savedImages: getMediaLibrary('image', init, customWp),
      savedVideos: getMediaLibrary('video', init, customVideo),
      taskVoices: getMediaLibrary('audio', init, ''),
      taskVoiceEnabled: false,
      taskVoiceVol: 0,
      customGreetings: readCustomGreetings(init),
      userAvatar: ls('user_avatar') ?? init.userAvatar ?? '',
      agentAvatar: ls('agent_avatar') ?? init.agentAvatar ?? '',
      uiPalette: (rawPal in UI_PALETTE_DEFS) ? rawPal : 'auto',
      adaptiveHex: ls('adaptive_hex') ?? init.adaptiveHex ?? '',
      customAccentHex: ls('custom_accent') ?? init.customAccentHex ?? '',
      videoSpeed: Number.isFinite(parsedSpd) ? Math.max(0.25, Math.min(1.5, parsedSpd)) : 1.0,
      bgPos: ls('bg_pos') || init.bgPos || 'auto',
      codeFont: (rawFont in CODE_FONTS) ? rawFont : 'default',
      greetingFont: ['stark', 'editorial', 'geometric', 'hud_mono', 'handwriting'].includes(rawGF) ? rawGF : 'stark',
      mediaProfiles: rdJson(SK('media_profiles'), init.mediaProfiles, false),
      savedProfiles: rdJson(SK('saved_profiles'), init.savedProfiles, true),
      chatWidth: (rawCW in CHAT_WIDTHS) ? rawCW : 'default',
      customCss: String(ls('custom_css') ?? init.customCss ?? '').slice(0, 16384),
      bootOperator: String(ls('boot_operator') ?? init.bootOperator ?? 'MINH').trim().slice(0, 20) || 'MINH',
      msgSpacing: ['compact', 'normal', 'relaxed'].includes(rawSp) ? rawSp : 'normal',
      ambientSound: ['off', 'rain', 'brown', 'wind'].includes(ls('ambient_sound') || init.ambientSound) ? (ls('ambient_sound') || init.ambientSound) : 'off',
      pomoPreset: ['25/5', '50/10', '15/3'].includes(ls('pomo_preset') || init.pomoPreset) ? (ls('pomo_preset') || init.pomoPreset) : '25/5'
    };
    for (let i = 0; i < BOOL_SPECS.length; i++) {
      const [f, k, d] = BOOL_SPECS[i];
      cached[f] = rdBool(SK(k), init[f], d);
    }
    for (let i = 0; i < INT_SPECS.length; i++) {
      const [f, k, d, lo, hi] = INT_SPECS[i];
      cached[f] = rdInt(SK(k), init[f], d, lo, hi);
    }
    window.__AGY_STATE_CACHE__ = cached;
    return cached;
  }

  function resolveMediaUrl(relOrAbs) {
    if (!relOrAbs) return '';
    const s = String(relOrAbs).trim();
    if (!s) return '';
    const base = (typeof window !== 'undefined' && window.__AGY_MEDIA_BASE_URL__)
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    const localMediaMatch = s.match(/^https?:\/\/127\.0\.0\.1:\d+\/((?:assets|user_media)\/.+)$/i);
    if (localMediaMatch) {
      return base ? `${base}/${localMediaMatch[1]}` : s;
    }
    if (/^(https?:|data:|blob:|file:)/i.test(s)) return s;
    const cleanRel = s.replace(/^\.\//, '').replace(/^\/+/, '');
    return base ? `${base}/${cleanRel}` : `./${cleanRel}`;
  }

  function sanitizeCssUrl(u) {
    return String(u || '').replace(/["\\()\r\n]/g, (ch) => encodeURIComponent(ch));
  }

  const MAX_BLOB_CACHE = 16;

  function toShortBlobUrl(uri) {
    if (!uri || !uri.startsWith('data:') || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return uri;
    }
    const cache = window.__AGY_BLOB_CACHE__ instanceof Map
      ? window.__AGY_BLOB_CACHE__
      : (window.__AGY_BLOB_CACHE__ = new Map());
    const key = `${uri.slice(0, 80)}|${uri.length}|${uri.slice(-24)}`;
    const existing = cache.get(key);
    if (existing) {
      cache.delete(key);
      cache.set(key, existing);
      return existing;
    }
    try {
      const comma = uri.indexOf(',');
      if (comma === -1) return uri;
      const meta = uri.slice(5, comma);
      const dataPart = uri.slice(comma + 1);
      const mime = (meta.split(';')[0] || 'application/octet-stream').trim();
      let blob;
      if (meta.includes(';base64')) {
        const bin = atob(dataPart);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        blob = new Blob([bytes], { type: mime });
      } else {
        blob = new Blob([decodeURIComponent(dataPart)], { type: mime });
      }
      const objUrl = URL.createObjectURL(blob);
      cache.set(key, objUrl);
      while (cache.size > MAX_BLOB_CACHE) {
        const oldestKey = cache.keys().next().value;
        const oldUrl = cache.get(oldestKey);
        cache.delete(oldestKey);
        if (oldUrl && oldUrl.startsWith('blob:')) {
          try { URL.revokeObjectURL(oldUrl); } catch (e) {}
        }
      }
      return objUrl;
    } catch (e) {
      return uri;
    }
  }

  function revokeAllAgyBlobs() {
    if (window.__AGY_BLOB_CACHE__ instanceof Map) {
      for (const u of window.__AGY_BLOB_CACHE__.values()) {
        if (typeof u === 'string' && u.startsWith('blob:')) {
          try { URL.revokeObjectURL(u); } catch (e) {}
        }
      }
      window.__AGY_BLOB_CACHE__.clear();
    }
  }

  function persistThemeConfig(st, debounce = false) {
    if (window.__AGY_SAVE_TIMER__) {
      clearTimeout(window.__AGY_SAVE_TIMER__);
      window.__AGY_SAVE_TIMER__ = 0;
    }
    const flush = () => {
      if (window.agySaveThemeConfig) {
        try {
          window.agySaveThemeConfig(JSON.stringify(st));
        } catch (e) {}
      }
    };
    if (debounce) {
      window.__AGY_SAVE_TIMER__ = setTimeout(() => {
        window.__AGY_SAVE_TIMER__ = 0;
        flush();
      }, 200);
    } else {
      flush();
    }
  }

  function findActiveShell() {
    const cached = window.__AGY_SHELL_EL__;
    if (cached && cached.isConnected && cached.classList.contains('agy-shell')) return cached;
    const all = document.getElementsByClassName('agy-shell');
    if (all.length === 0) return null;
    if (all.length === 1) {
      window.__AGY_SHELL_EL__ = all[0];
      return all[0];
    }
    let best = all[0];
    let bestArea = 0;
    for (let i = 0; i < all.length; i++) {
      const r = all[i].getBoundingClientRect();
      const area = r.width * r.height;
      if (area > bestArea) {
        bestArea = area;
        best = all[i];
      }
    }
    window.__AGY_SHELL_EL__ = best;
    return best;
  }

  function flushMetricsStyle() {
    const ms = window.__AGY_METRICS_STATE__ || (window.__AGY_METRICS_STATE__ = {
      glassBg: '',
      beforeClip: '',
      holeClip: ''
    });
    let css = '';
    if (ms.glassBg || ms.beforeClip) {
      css += '.agy-shell::before{';
      if (ms.glassBg) css += `background-image:${ms.glassBg}!important;`;
      if (ms.beforeClip) css += `clip-path:${ms.beforeClip}!important;`;
      css += '}';
    }
    if (ms.holeClip) {
      css += `body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"]::after,body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] > #agy-live-bg-layer{clip-path:${ms.holeClip}!important;}`;
    }
    if (css === window.__AGY_LAST_METRICS_CSS__) return;
    window.__AGY_LAST_METRICS_CSS__ = css;
    let el = $id('antigravity-custom-theme-metrics');
    if (!el) {
      el = document.createElement('style');
      el.id = 'antigravity-custom-theme-metrics';
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = css;
  }

  // Rust-baked L-shaped header/sidebar glass blur (zero Electron canvas/blob RAM, HTTP ETag/304 cached)
  function syncPrebakedGlass(wpUrl, overlayRgb, overlayAlpha, tintBg, blurStr, deferMs = 0) {
    if (window.__AGY_BLUR_TIMER__) {
      clearTimeout(window.__AGY_BLUR_TIMER__);
      window.__AGY_BLUR_TIMER__ = 0;
    }
    const ms = window.__AGY_METRICS_STATE__ || (window.__AGY_METRICS_STATE__ = { glassBg: '', beforeClip: '', holeClip: '' });
    const pxMatch = String(blurStr !== undefined ? blurStr : '3px').match(/(\d+(?:\.\d+)?)/);
    const blurVal = pxMatch ? parseFloat(pxMatch[1]) : 3;
    if (!wpUrl || !(blurVal > 0)) {
      ms.glassBg = '';
      flushMetricsStyle();
      return;
    }
    const applyGlass = () => {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      let rel = String(wpUrl).trim();
      if (base && rel.startsWith(base + '/')) rel = rel.slice(base.length + 1);
      if (base && /^(?:user_media|assets)\//i.test(rel)) {
        const qs = `src=${encodeURIComponent(rel)}&blur=${blurVal.toFixed(1)}&rgb=${encodeURIComponent(String(overlayRgb || '10,7,6'))}&alpha=${Number(overlayAlpha || 0.55).toFixed(3)}&tint=${encodeURIComponent(String(tintBg || ''))}`;
        ms.glassBg = `url("${base}/glass_backdrop?${qs}")`;
      } else {
        ms.glassBg = `url("${sanitizeCssUrl(wpUrl)}")`;
      }
      flushMetricsStyle();
    };
    if (deferMs > 0) {
      window.__AGY_BLUR_TIMER__ = setTimeout(() => { window.__AGY_BLUR_TIMER__ = 0; applyGlass(); }, deferMs);
    } else {
      applyGlass();
    }
  }

  function clearRevealRaf() {
    if (window.__AGY_REVEAL_RAF__) {
      cancelAnimationFrame(window.__AGY_REVEAL_RAF__);
      window.__AGY_REVEAL_RAF__ = null;
    }
    if (typeof window.__AGY_REVEAL_CLEANUP__ === 'function') {
      try { window.__AGY_REVEAL_CLEANUP__(); } catch (e) {}
      window.__AGY_REVEAL_CLEANUP__ = null;
    }
    document.querySelectorAll('.agy-shell.agy-revealing').forEach((el) => el.classList.remove('agy-revealing'));
  }

  function triggerSketchBloomReveal(instant = false) {
    clearRevealRaf();
    const st = getState();
    const layer = $id('agy-live-bg-layer');
    const mediaWrap = $id('agy-live-media-wrap');
    const canvas = $id('agy-sketch-reveal-canvas');
    const videoEl = $id('agy-live-bg-video');
    if (!layer || !mediaWrap || !canvas) return;

    const isVideoMode = st.wpMode === 'video';
    if (!st.wpEnabled || st.focusMode) {
      canvas.width = 0;
      canvas.height = 0;
      canvas.style.display = 'none';
      layer.classList.add('agy-bg-hidden');
      return;
    }

    if (instant || !st.sketchReveal) {
      canvas.width = 0;
      canvas.height = 0;
      canvas.style.display = 'none';
      mediaWrap.style.webkitMaskImage = 'none';
      mediaWrap.style.maskImage = 'none';
      layer.style.background = 'transparent';
      if (isVideoMode && videoEl && videoEl.getAttribute('data-src')) {
        layer.classList.remove('agy-bg-hidden');
        if (videoEl.paused && videoEl.src && !document.hidden && !st.videoPaused) {
          videoEl.play().catch(() => {});
        }
      } else {
        layer.classList.add('agy-bg-hidden');
      }
      return;
    }

    loadLazyModule('reveal')
      .then((fn) => { if (typeof fn === 'function') fn(window.__AGY_INTERNAL__, false); })
      .catch(() => { triggerSketchBloomReveal(true); releaseHomeStage(false); });
  }
  window.__ANTIGRAVITY_REPLAY_REVEAL__ = () => triggerSketchBloomReveal(false);

  function holdHomeStage() {
    if (window.__AGY_STAGE_T__) { clearTimeout(window.__AGY_STAGE_T__); window.__AGY_STAGE_T__ = 0; }
    const sh = findActiveShell();
    if (sh) sh.dataset.agyStageHold = '1';
    window.__AGY_STAGE_SAFE__ && clearTimeout(window.__AGY_STAGE_SAFE__);
    window.__AGY_STAGE_SAFE__ = setTimeout(() => releaseHomeStage(false), 4800);
  }
  function releaseHomeStage(stagger = true) {
    if (window.__AGY_STAGE_T__) { clearTimeout(window.__AGY_STAGE_T__); window.__AGY_STAGE_T__ = 0; }
    if (window.__AGY_STAGE_SAFE__) { clearTimeout(window.__AGY_STAGE_SAFE__); window.__AGY_STAGE_SAFE__ = 0; }
    const sh = findActiveShell();
    if (sh) delete sh.dataset.agyStageHold;
    if (typeof window.__AGY_REPLAY_CLOCK__ === 'function') {
      try { window.__AGY_REPLAY_CLOCK__(); } catch (e) {}
    }
    if (stagger) {
      window.__AGY_STAGE_T__ = setTimeout(() => { window.__AGY_STAGE_T__ = 0; syncEmptyGreeting(undefined, true); }, 120);
    } else {
      syncEmptyGreeting(undefined, true);
    }
  }
  window.__AGY_RELEASE_HOME_STAGE__ = releaseHomeStage;

  function scheduleRevealWhenReady(allowInstant = false) {
    window.__AGY_BOOT_FINISHED__ = true;
    const shell = findActiveShell();
    if (shell) {
      const liveLayer = $id('agy-live-bg-layer');
      if (!liveLayer || liveLayer.tagName !== 'AGY-LIVE-BG' || liveLayer.parentElement !== shell) applyTheme();
    }
    const st = getState();
    const shouldInstant = allowInstant || !st.sketchReveal;
    if (shouldInstant) {
      window.__AGY_REVEAL_DONE_ONCE__ = true;
      triggerSketchBloomReveal(true);
      releaseHomeStage(false);
      return;
    }
    window.__AGY_STAGE_T__ && clearTimeout(window.__AGY_STAGE_T__);
    window.__AGY_STAGE_T__ = setTimeout(() => releaseHomeStage(true), 220);
    const vidEl = $id('agy-live-bg-video');
    const imgEl = $id('agy-live-bg-img');
    const isVideoMode = st.wpMode === 'video' && Boolean(vidEl && vidEl.getAttribute('data-src'));
    if (isVideoMode && vidEl && vidEl.readyState < 2) {
      let fired = false;
      const fire = () => {
        if (fired) return;
        fired = true;
        window.__AGY_REVEAL_DONE_ONCE__ = true;
        triggerSketchBloomReveal(false);
      };
      vidEl.addEventListener('loadeddata', fire, { once: true });
      setTimeout(fire, 650);
    } else if (!isVideoMode && imgEl && imgEl.getAttribute('data-src') && !imgEl.complete) {
      let fired = false;
      const fire = () => {
        if (fired) return;
        fired = true;
        window.__AGY_REVEAL_DONE_ONCE__ = true;
        triggerSketchBloomReveal(false);
      };
      imgEl.addEventListener('load', fire, { once: true });
      setTimeout(fire, 500);
    } else {
      window.__AGY_REVEAL_DONE_ONCE__ = true;
      triggerSketchBloomReveal(false);
    }
  }

  function releaseVideoDecoder(videoEl) {
    const xf = $id('agy-video-xfade');
    if (xf) {
      xf.style.opacity = '0';
      xf.width = 0;
      xf.height = 0;
    }
    if (!videoEl) return;
    videoEl.pause();
    videoEl.style.opacity = '0';
    videoEl.style.display = 'none';
    if (videoEl.getAttribute('src') || videoEl.getAttribute('data-src')) {
      videoEl.removeAttribute('src');
      videoEl.removeAttribute('data-src');
      videoEl.removeAttribute('poster');
      videoEl.load();
    }
  }

  function syncVideoAndRevealLayer(st, mainTheme, wpImageUrl, wpVideoUrl, isVideoMode, overlayRgb, overlayAlpha, bgPosition, blurStr) {
    const shell = findActiveShell();
    if (!shell) return;

    let layer = $id('agy-live-bg-layer');
    if (layer && (layer.tagName !== 'AGY-LIVE-BG' || layer.parentElement !== shell)) {
      layer.remove();
      layer = null;
    }
    if (!st.wpEnabled || st.focusMode) {
      clearRevealRaf();
      releaseVideoDecoder($id('agy-live-bg-video'));
      if (layer) layer.classList.add('agy-bg-hidden');
      return;
    }

    if (!layer) {
      layer = document.createElement('agy-live-bg');
      layer.id = 'agy-live-bg-layer';
      layer.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;overflow:hidden;background:transparent;';
      layer.innerHTML = `
        <div id="agy-live-media-wrap" style="position:absolute;inset:0;overflow:hidden;">
          <video id="agy-live-bg-video" muted loop playsinline preload="metadata" disablepictureinpicture disableremoteplayback style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;opacity:0;transition:opacity 0.3s ease;"></video>
          <canvas id="agy-video-xfade" width="0" height="0" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:1;opacity:0;transition:opacity 0.42s ease;"></canvas>
          <img id="agy-live-bg-img" alt="" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;" />
          <div id="agy-live-scrim" style="position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity 0.25s ease,background 0.28s ease;"></div>
        </div>
        <canvas id="agy-sketch-reveal-canvas" width="0" height="0" style="position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;display:none;"></canvas>
      `;
      shell.insertBefore(layer, shell.firstChild);
    }

    const xfIdle = $id('agy-video-xfade');
    if (xfIdle && xfIdle.style.opacity === '0' && (xfIdle.width || xfIdle.height)) {
      xfIdle.width = 0;
      xfIdle.height = 0;
    }
    const rcIdle = $id('agy-sketch-reveal-canvas');
    if (rcIdle && rcIdle.style.display === 'none' && (rcIdle.width || rcIdle.height)) {
      rcIdle.width = 0;
      rcIdle.height = 0;
    }

    const mediaWrap = $id('agy-live-media-wrap');
    const videoEl = $id('agy-live-bg-video');
    const imgEl = $id('agy-live-bg-img');
    const scrimEl = $id('agy-live-scrim');

    const vigAlpha = Math.max(0, Math.min(0.85, (Number(st.vignette) || 0) / 100));
    const vigGrad = vigAlpha > 0.01
      ? `radial-gradient(ellipse at center, transparent 34%, rgba(3, 5, 9, ${vigAlpha.toFixed(2)}) 100%), `
      : '';
    const secondaryGlowStop = mainTheme.secondaryGlow
      ? `, radial-gradient(circle at 22% 72%, ${mainTheme.secondaryGlow} 0%, transparent 55%)`
      : '';
    scrimEl.style.background = mainTheme.clearBackdrop
      ? `${vigGrad}linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%)`
      : `${vigGrad}radial-gradient(circle at 75% 40%, ${mainTheme.glow} 0%, transparent 65%)${secondaryGlowStop}, linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha * 0.85}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%)`;

    const desiredRate = Number.isFinite(st.videoSpeed) ? Math.max(0.25, Math.min(1.5, st.videoSpeed)) : 1.0;
    const zoomScale = Math.max(100, Math.min(130, Number(st.bgZoom) || 100)) / 100;
    const scaleTf = zoomScale > 1.001 ? `scale(${zoomScale.toFixed(3)})` : 'none';
    const vCon = Math.max(80, Math.min(130, Number(st.videoContrast) || 100));
    const vSat = Math.max(50, Math.min(130, Number(st.videoSaturate) || 100));
    const vFilter = (vCon !== 100 || vSat !== 100) ? `contrast(${vCon}%) saturate(${vSat}%)` : 'none';
    const pausedEffective = Boolean(st.videoPaused || isVideoBatteryBlocked(st) || isVideoWindowBlocked(st));
    if (videoEl) {
      videoEl.muted = true;
      videoEl.autoplay = false;
      videoEl.preload = 'metadata';
      videoEl.disablePictureInPicture = true;
      videoEl.disableRemotePlayback = true;
      videoEl.style.objectPosition = bgPosition || 'center center';
      videoEl.style.transformOrigin = bgPosition || 'center center';
      videoEl.style.transform = scaleTf;
      videoEl.style.filter = vFilter;
      videoEl.defaultPlaybackRate = desiredRate;
      if (Math.abs((videoEl.playbackRate || 1) - desiredRate) > 0.01) {
        try { videoEl.playbackRate = desiredRate; } catch (e) {}
      }
      if (st.smoothLoop) {
        if (!videoEl.ontimeupdate) {
          videoEl.ontimeupdate = () => {
            if (!videoEl.duration || videoEl.duration < 2.5) return;
            const rem = videoEl.duration - videoEl.currentTime;
            if (rem <= 0.42 && !videoEl.dataset.agyLoopDim) {
              videoEl.dataset.agyLoopDim = '1';
              videoEl.style.opacity = '0.28';
            } else if (videoEl.currentTime < 0.45 && rem > 0.6 && videoEl.dataset.agyLoopDim) {
              delete videoEl.dataset.agyLoopDim;
              videoEl.style.opacity = '1';
            }
          };
        }
      } else {
        if (videoEl.ontimeupdate) videoEl.ontimeupdate = null;
        if (videoEl.dataset.agyLoopDim) {
          delete videoEl.dataset.agyLoopDim;
          videoEl.style.opacity = '1';
        }
      }
    }
    if (imgEl) {
      imgEl.style.objectPosition = bgPosition || 'center center';
      imgEl.style.transformOrigin = bgPosition || 'center center';
      imgEl.style.transform = scaleTf;
    }

    if (isVideoMode && wpVideoUrl) {
      layer.classList.remove('agy-bg-hidden');
      if (imgEl) {
        imgEl.style.display = 'none';
        if (imgEl.getAttribute('src') || imgEl.getAttribute('data-src')) {
          imgEl.removeAttribute('src');
          imgEl.removeAttribute('data-src');
        }
      }
      if (videoEl) {
        videoEl.style.display = 'block';
        if (!/^(?:data|blob|file):/i.test(wpVideoUrl)) {
          videoEl.crossOrigin = 'anonymous';
        } else {
          videoEl.removeAttribute('crossorigin');
        }
        const mediaKey = canonicalMediaKey(wpVideoUrl);
        const mediaFile = mediaKey.startsWith('user_media/') ? mediaKey.slice('user_media/'.length) : '';
        const posterStem = mediaFile ? mediaFile.replace(/\.[^.\/]+$/, '').replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120) : '';
        if (!st.customVideo && wpImageUrl) {
          videoEl.poster = wpImageUrl;
        } else if (posterStem) {
          videoEl.poster = resolveMediaUrl(`user_media/.posters/${encodeURIComponent(posterStem)}.webp`);
        } else {
          videoEl.removeAttribute('poster');
        }
        const clearCrossfade = () => {
          const xf = $id('agy-video-xfade');
          if (!xf || xf.style.opacity === '0') return;
          if (window.__AGY_XFADE_TIMER__) { clearTimeout(window.__AGY_XFADE_TIMER__); window.__AGY_XFADE_TIMER__ = 0; }
          xf.style.transition = 'opacity 0.42s ease';
          xf.style.opacity = '0';
          window.__AGY_XFADE_TIMER__ = setTimeout(() => {
            xf.width = 0;
            xf.height = 0;
            window.__AGY_XFADE_TIMER__ = 0;
          }, 460);
        };
        const markVideoReady = () => {
          videoEl.style.opacity = '1';
          if (scrimEl) scrimEl.style.opacity = '1';
          clearCrossfade();
          try { videoEl.playbackRate = desiredRate; } catch (e) {}
          if (pausedEffective && !videoEl.paused) {
            videoEl.pause();
          }
        };
        if (videoEl.readyState >= 2) {
          markVideoReady();
        }
        if (videoEl.getAttribute('data-src') !== wpVideoUrl) {
          let hasXfade = false;
          if (videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
            let xf = $id('agy-video-xfade');
            if (!xf && mediaWrap) {
              xf = document.createElement('canvas');
              xf.id = 'agy-video-xfade';
              xf.width = 0;
              xf.height = 0;
              xf.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:1;opacity:0;';
              mediaWrap.insertBefore(xf, scrimEl || null);
            }
            if (xf) {
              try {
                const fw = Math.min(960, videoEl.videoWidth);
                const fh = Math.max(180, Math.round(fw * (videoEl.videoHeight / Math.max(1, videoEl.videoWidth))));
                xf.width = fw;
                xf.height = fh;
                const xctx = xf.getContext('2d');
                if (xctx) {
                  xctx.drawImage(videoEl, 0, 0, fw, fh);
                  xf.style.objectPosition = videoEl.style.objectPosition || 'center center';
                  xf.style.transformOrigin = videoEl.style.transformOrigin || 'center center';
                  xf.style.transform = videoEl.style.transform || 'none';
                  xf.style.filter = vFilter;
                  xf.style.transition = 'none';
                  xf.style.opacity = '1';
                  void xf.offsetWidth;
                  hasXfade = true;
                  if (window.__AGY_XFADE_TIMER__) clearTimeout(window.__AGY_XFADE_TIMER__);
                  window.__AGY_XFADE_TIMER__ = setTimeout(clearCrossfade, 950);
                }
              } catch (e) {}
            }
          }
          videoEl.removeAttribute('data-fallback-tried');
          if (!hasXfade) {
            videoEl.style.opacity = '0';
            if (scrimEl) scrimEl.style.opacity = '0';
          }
          videoEl.setAttribute('data-src', wpVideoUrl);
          videoEl.onloadeddata = () => {
            markVideoReady();
            if (!wpImageUrl || Boolean(st.customVideo)) {
              try {
                const c = document.createElement('canvas');
                c.width = 480;
                c.height = Math.max(240, Math.round(480 * ((videoEl.videoHeight || 1080) / Math.max(1, videoEl.videoWidth || 1920))));
                const gctx = c.getContext('2d');
                if (gctx) {
                  gctx.drawImage(videoEl, 0, 0, c.width, c.height);
                  const frameUrl = c.toDataURL('image/webp', 0.82);
                  c.width = 0;
                  c.height = 0;
                  const savedSet = window.__AGY_POSTER_SAVED__ || (window.__AGY_POSTER_SAVED__ = {});
                  const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
                  if (mediaFile && base && !savedSet[mediaFile] && frameUrl.startsWith('data:image/webp;base64,')) {
                    savedSet[mediaFile] = 1;
                    try {
                      const raw = atob(frameUrl.slice('data:image/webp;base64,'.length));
                      const bytes = new Uint8Array(raw.length);
                      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
                      const hdrs = { 'Content-Type': 'image/webp' };
                      if (window.__AGY_MEDIA_TOKEN__) hdrs['X-Agy-Token'] = String(window.__AGY_MEDIA_TOKEN__);
                      fetch(`${base}/save_poster?name=${encodeURIComponent(mediaFile)}`, { method: 'POST', headers: hdrs, body: bytes }).catch(() => {});
                    } catch (pe) {}
                  }
                  if (window.__AGY_USE_BAKED_GLASS__) {
                    syncPrebakedGlass(frameUrl, overlayRgb, overlayAlpha, mainTheme.headerBg || '', blurStr);
                  }
                } else {
                  c.width = 0;
                  c.height = 0;
                }
              } catch (e) {}
            }
          };
          videoEl.onplaying = markVideoReady;
          videoEl.onerror = () => {
            const fallbackVid = resolveMediaUrl(mainTheme.wallpaperVideo || '');
            if (fallbackVid && wpVideoUrl !== fallbackVid && !videoEl.getAttribute('data-fallback-tried')) {
              videoEl.setAttribute('data-fallback-tried', '1');
              videoEl.removeAttribute('crossorigin');
              videoEl.setAttribute('data-src', fallbackVid);
              videoEl.src = fallbackVid;
              videoEl.load();
              if (!document.hidden) {
                delete videoEl.dataset.agyPausedByHidden;
                videoEl.play().catch(() => {});
              } else {
                videoEl.dataset.agyPausedByHidden = '1';
              }
              return;
            }
            videoEl.style.opacity = '0';
            if (scrimEl) scrimEl.style.opacity = '0';
          };
          videoEl.src = wpVideoUrl;
          videoEl.load();
          if (pausedEffective) {
            markVideoReady();
          } else if (!document.hidden) {
            delete videoEl.dataset.agyPausedByHidden;
            videoEl.play().catch(() => {});
          } else {
            videoEl.dataset.agyPausedByHidden = '1';
          }
        } else if (pausedEffective) {
          if (!videoEl.paused) videoEl.pause();
        } else if (videoEl.paused) {
          if (!document.hidden) {
            delete videoEl.dataset.agyPausedByHidden;
            videoEl.play().catch(() => {});
          } else {
            videoEl.dataset.agyPausedByHidden = '1';
          }
        }
      }
      if (!window.__AGY_REVEAL_DONE_ONCE__ && (!st.bootIntro || window.__AGY_BOOT_FINISHED__)) {
        scheduleRevealWhenReady(false);
      } else if (!window.__AGY_REVEAL_RAF__ && mediaWrap) {
        mediaWrap.style.webkitMaskImage = 'none';
        mediaWrap.style.maskImage = 'none';
      }
    } else {
      if (scrimEl) scrimEl.style.opacity = '0';
      releaseVideoDecoder(videoEl);
      if (imgEl && wpImageUrl) {
        if (!/^(?:data|blob|file):/i.test(wpImageUrl)) {
          imgEl.crossOrigin = 'anonymous';
        } else {
          imgEl.removeAttribute('crossorigin');
        }
        imgEl.style.display = 'block';
        if (imgEl.getAttribute('data-src') !== wpImageUrl) {
          imgEl.setAttribute('data-src', wpImageUrl);
          imgEl.src = wpImageUrl;
        }
      }
      if (!window.__AGY_REVEAL_DONE_ONCE__ && (!st.bootIntro || window.__AGY_BOOT_FINISHED__)) {
        scheduleRevealWhenReady(false);
      } else if (!window.__AGY_REVEAL_RAF__) {
        layer.classList.add('agy-bg-hidden');
      }
    }
  }

  // ==================== MONOCHROME STARFIELD BOOT HUD + ARISU-TAWA VOICE ====================
  function clearBootTimers() {
    if (Array.isArray(window.__AGY_BOOT_TIMERS__)) {
      window.__AGY_BOOT_TIMERS__.forEach((id) => clearTimeout(id));
    }
    window.__AGY_BOOT_TIMERS__ = [];
    if (window.__AGY_BOOT_CLOCK__) {
      clearInterval(window.__AGY_BOOT_CLOCK__);
      window.__AGY_BOOT_CLOCK__ = null;
    }
    if (window.__AGY_BOOT_HEX__) {
      clearInterval(window.__AGY_BOOT_HEX__);
      window.__AGY_BOOT_HEX__ = null;
    }
    if (window.__AGY_BOOT_KEYDOWN__) {
      window.removeEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
      window.__AGY_BOOT_KEYDOWN__ = null;
    }
  }

  function stopBootAudio() {
    if (window.__AGY_BOOT_AUDIO__) {
      try {
        window.__AGY_BOOT_AUDIO__.pause();
        window.__AGY_BOOT_AUDIO__.currentTime = 0;
      } catch (e) {}
      window.__AGY_BOOT_AUDIO__ = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function removeBootPrecurtain() {
    if (window.__AGY_PRECURTAIN_TIMER__) {
      clearTimeout(window.__AGY_PRECURTAIN_TIMER__);
      window.__AGY_PRECURTAIN_TIMER__ = 0;
    }
    const pre = $id('agy-boot-precurtain');
    if (pre) pre.remove();
  }

  function ensureBootPrecurtain() {
    if (window.__AGY_BOOT_PLAYED__ || $id('agy-boot-overlay') || $id('agy-boot-precurtain')) return;
    const host = document.documentElement || document.body;
    if (!host) return;
    const pre = document.createElement('div');
    pre.id = 'agy-boot-precurtain';
    pre.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#030407;pointer-events:none;';
    host.appendChild(pre);
    window.__AGY_PRECURTAIN_TIMER__ = setTimeout(removeBootPrecurtain, 3500);
  }

  function teardownBootOverlay() {
    clearBootTimers();
    stopBootAudio();
    removeBootPrecurtain();
    const ov = $id('agy-boot-overlay');
    if (ov) ov.remove();
    const fl = $id('agy-flash-curtain');
    if (fl) fl.remove();
    const st = $id('agy-boot-styles');
    if (st) st.remove();
  }

  function mountBootSequence(forceReplay = false) {
    const st = getState();
    if (!forceReplay && (!st.bootIntro || window.__AGY_BOOT_PLAYED__)) {
      removeBootPrecurtain();
      return;
    }
    if (!forceReplay) ensureBootPrecurtain();
    holdHomeStage();
    window.__AGY_BOOT_PLAYED__ = true;
    loadLazyModule('boot')
      .then((fn) => {
        if (typeof fn === 'function') {
          const run = () => fn(window.__AGY_INTERNAL__, forceReplay);
          if (document.body) run();
          else document.addEventListener('DOMContentLoaded', run, { once: true });
        } else {
          removeBootPrecurtain();
          window.__AGY_BOOT_FINISHED__ = true;
          scheduleRevealWhenReady(true);
        }
      })
      .catch(() => {
        removeBootPrecurtain();
        window.__AGY_BOOT_FINISHED__ = true;
        scheduleRevealWhenReady(true);
      });
  }
  window.__ANTIGRAVITY_REPLAY_BOOT__ = () => mountBootSequence(true);

  function triggerThemeCrossfade() {
    if (!document.body || document.hidden) return;
    let veil = $id('agy-theme-xfade');
    if (!veil) {
      veil = document.createElement('div');
      veil.id = 'agy-theme-xfade';
      veil.style.cssText = 'position:fixed;inset:0;z-index:99990;pointer-events:none;background:#04060b;opacity:0;transition:opacity 0.26s cubic-bezier(0.22,1,0.36,1);';
      document.body.appendChild(veil);
    }
    if (window.__AGY_THEME_XFADE_T__) {
      clearTimeout(window.__AGY_THEME_XFADE_T__);
      window.__AGY_THEME_XFADE_T__ = 0;
    }
    veil.style.transition = 'none';
    veil.style.opacity = '0.32';
    void veil.offsetWidth;
    veil.style.transition = 'opacity 0.26s cubic-bezier(0.22,1,0.36,1)';
    veil.style.opacity = '0';
    window.__AGY_THEME_XFADE_T__ = setTimeout(() => {
      window.__AGY_THEME_XFADE_T__ = 0;
      if (veil && veil.parentNode) veil.remove();
    }, 300);
  }

  function resolveComposerStyle(style, bubbleTheme, mainGlow, bubbleGlow, glowFactor, darkAccentHex, darkAccentRgb) {
    const fg = (a) => scaleColorAlpha(`rgba(${darkAccentRgb},${a})`, Math.max(0.25, glowFactor));
    const map = {
      obsidian_glass: [
        'linear-gradient(165deg,rgba(10,14,23,0.86),rgba(5,7,13,0.94))',
        `linear-gradient(180deg,rgba(255,255,255,0.28),rgba(${darkAccentRgb},0.18) 14%,rgba(255,255,255,0.06))`,
        '1.5px', `0 12px 34px rgba(0,0,0,0.74),0 0 14px ${scaleColorAlpha(mainGlow, 0.45)}`,
        `.surface-composer:focus-within{background:linear-gradient(180deg,rgba(255,255,255,0.42),rgba(${darkAccentRgb},0.52) 20%,rgba(${darkAccentRgb},0.16))!important;box-shadow:0 16px 40px rgba(0,0,0,0.82),0 0 18px ${fg(0.28)}!important;}`,
        '1px solid rgba(255,255,255,0.09)'
      ],
      pitch_stealth: [
        'linear-gradient(160deg,rgba(7,9,14,0.88),rgba(4,6,10,0.94))', 'rgba(255,255,255,0.08)',
        '1px', '0 4px 18px rgba(0,0,0,0.55)',
        `.surface-composer:focus-within{background:rgba(${darkAccentRgb},0.38)!important;box-shadow:0 6px 24px rgba(0,0,0,0.7),0 0 12px ${fg(0.22)}!important;}`,
        '1px solid rgba(255,255,255,0.04)'
      ],
      smoked_float: [
        'linear-gradient(160deg,rgba(9,12,18,0.62),rgba(5,7,12,0.74))', 'linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.05))',
        '1.5px', `0 14px 36px rgba(0,0,0,0.72),0 0 10px ${scaleColorAlpha(mainGlow, 0.5)}`,
        `.surface-composer:focus-within{box-shadow:0 16px 40px rgba(0,0,0,0.8),0 0 14px ${scaleColorAlpha(`rgba(${darkAccentRgb},0.20)`, glowFactor)}!important;}`,
        '1px solid rgba(255,255,255,0.09)'
      ],
      gothic_slate: [
        'linear-gradient(145deg,rgba(11,14,21,0.92),rgba(6,8,13,0.96))', 'linear-gradient(135deg,rgba(148,163,184,0.46),rgba(51,65,85,0.22) 50%,rgba(203,213,225,0.34))',
        '1.5px', `0 8px 26px rgba(0,0,0,0.65),0 0 10px ${scaleColorAlpha(mainGlow, 0.45)}`, '', '1px solid rgba(148,163,184,0.12)'
      ],
      accent_bar: [
        'linear-gradient(160deg,rgba(8,10,15,0.93),rgba(5,7,11,0.97))', `linear-gradient(180deg,rgba(${darkAccentRgb},0.72),rgba(255,255,255,0.09) 6%,rgba(255,255,255,0.07))`,
        '2px 1px 1px 1px', `0 8px 24px rgba(0,0,0,0.62),0 0 12px ${scaleColorAlpha(mainGlow, 0.55)}`,
        `.surface-composer:focus-within{background:linear-gradient(180deg,${darkAccentHex},rgba(${darkAccentRgb},0.24) 8%,rgba(255,255,255,0.12))!important;}`,
        '1px solid rgba(255,255,255,0.04)'
      ],
      double_gold: [
        'linear-gradient(145deg,rgba(44,28,20,0.90),rgba(24,15,12,0.92))', 'linear-gradient(135deg,#f59e0b,rgba(217,119,6,0.35) 50%,#fbbf24)',
        '1.5px', `0 6px 24px rgba(0,0,0,0.5),0 0 14px ${bubbleGlow}`, '', bubbleTheme.innerBorder || '1px solid rgba(255,255,255,0.07)'
      ]
    };
    return map[style] || [
      style === 'glass' ? (bubbleTheme.inputGlassBg || 'rgba(20,15,13,0.52)') : (bubbleTheme.inputCardBg || 'rgba(28,19,16,0.88)'),
      bubbleTheme.frameBg, '1.5px', `0 6px 24px rgba(0,0,0,0.5),0 0 14px ${bubbleGlow}`, '', bubbleTheme.innerBorder || '1px solid rgba(255,255,255,0.07)'
    ];
  }

  function applyTheme(overrides = {}, opts = {}) {
    const wantXfade = Boolean(
      opts.crossfade || (!opts.debounceSave && !opts.skipSave && (
        overrides.uiPalette !== undefined || overrides.themeName !== undefined || overrides.customWp !== undefined || overrides.focusMode !== undefined
      ))
    );
    const st = { ...getState(), ...overrides };
    try {
      localStorage.setItem(SK('theme'), st.themeName);
      localStorage.setItem(SK('bubble'), st.bubbleName);
      localStorage.setItem(SK('input'), st.inputStyle);
      localStorage.setItem(SK('dimming'), String(st.dimming));
      localStorage.setItem(SK('wp_enabled'), String(st.wpEnabled));
      localStorage.setItem(SK('wp_mode'), st.wpMode);
      for (let i = 0; i < OVERRIDE_KEYS.length; i++) {
        const [field, keyName, isJson] = OVERRIDE_KEYS[i];
        if (overrides[field] !== undefined) {
          localStorage.setItem(SK(keyName), isJson ? JSON.stringify(st[field]) : String(st[field]));
        }
      }
    } catch (e) {}
    window.__AGY_STATE_CACHE__ = st;
    if (wantXfade) triggerThemeCrossfade();

    if (!opts.skipSave) {
      persistThemeConfig(st, Boolean(opts.debounceSave));
    }

    const baseTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY];
    const mainTheme = resolveUiTheme(baseTheme, st);
    const bubbleTheme = DARK_BUBBLES[st.bubbleName] || THEMES[st.bubbleName] || mainTheme;
    const effectiveWpEnabled = Boolean(st.wpEnabled && !st.focusMode);
    const glowFactor = Math.max(0, Math.min(1, (Number.isFinite(st.glowIntensity) ? st.glowIntensity : 100) / 100));
    const mainGlow = scaleColorAlpha(mainTheme.glow, glowFactor);
    const mainSecGlow = scaleColorAlpha(mainTheme.secondaryGlow || mainTheme.glow, glowFactor);
    const bubbleGlow = scaleColorAlpha(bubbleTheme.glow, glowFactor);
    const rawWpUrl = resolveMediaUrl(st.customWp || baseTheme.wallpaper || '');
    const wpVideoUrl = resolveMediaUrl(st.customVideo || baseTheme.wallpaperVideo || '');
    const isVideoMode = Boolean(effectiveWpEnabled && st.wpMode === 'video' && wpVideoUrl);
    const wpUrl = isVideoMode ? '' : toShortBlobUrl(rawWpUrl);

    let styleEl = $id('antigravity-custom-theme-active');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'antigravity-custom-theme-active';
      document.head.appendChild(styleEl);
    }

    const effDim = Math.min(92, Math.max(15, (Number(st.dimming) || 69) + (isNightDimActive(st) ? 8 : 0) + (st.zenMode ? 15 : 0)));
    const overlayAlpha = mainTheme.clearBackdrop
      ? Math.min(0.92, Math.max(0.0, ((effDim - 10) / 82) * 0.85))
      : Math.min(0.92, Math.max(0.12, (effDim / 100) * 0.78));
    const overlayRgb = mainTheme.overlayRgb || '10, 7, 6';
    const bgPosition = (st.bgPos && st.bgPos !== 'auto') ? st.bgPos : (baseTheme.bgPosition || mainTheme.bgPosition || 'center center');
    const uiRad = Math.max(6, Math.min(18, Number(st.uiRadius) || 12));
    const codeFontCss = CODE_FONTS[st.codeFont] ? `font-family: ${CODE_FONTS[st.codeFont]} !important;` : '';
    const vigAlpha = Math.max(0, Math.min(0.85, (Number(st.vignette) || 0) / 100));
    const vigLayer = vigAlpha > 0.01
      ? `radial-gradient(ellipse at center, transparent 34%, rgba(3, 5, 9, ${vigAlpha.toFixed(2)}) 100%), `
      : '';
    const secondaryGlowStop = mainTheme.secondaryGlow
      ? `, radial-gradient(circle at 22% 72%, ${mainSecGlow} 0%, transparent 55%)`
      : '';

    let bgLayers = '';
    if (isVideoMode) {
      bgLayers = mainTheme.pureBg || `linear-gradient(160deg, rgba(${overlayRgb}, 0.96) 0%, #070910 100%)`;
    } else if (wpUrl) {
      bgLayers = mainTheme.clearBackdrop
        ? `${vigLayer}linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%), url("${wpUrl}")`
        : `${vigLayer}radial-gradient(circle at 75% 40%, ${mainGlow} 0%, transparent 65%)${secondaryGlowStop}, linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha * 0.85}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%), url("${wpUrl}")`;
    } else {
      bgLayers = mainTheme.pureBg || `radial-gradient(circle at 75% 30%, ${mainGlow} 0%, transparent 60%), linear-gradient(160deg, rgba(${overlayRgb}, 0.96) 0%, #070910 100%)`;
    }

    const S = '.agy-shell';
    const TB = '[class*="@container/titlebar"]';
    const SP = '[data-side-panel-body="true"]';
    const MB = '[data-main-content-body="true"]';
    const BH = `body[data-has-browser-hole="true"] ${S}[data-agy-hole-active="1"]`;
    const wpCss = effectiveWpEnabled ? `
      ${S} {
        background-image: ${bgLayers} !important;
        background-size: cover !important;
        background-position: ${bgPosition} !important;
        background-repeat: no-repeat !important;
        image-rendering: auto !important;
      }
      ${S} > :not(#agy-live-bg-layer):not([data-has-browser-hole="true"]) {
        position: relative;
        z-index: 1;
      }
      .agy-sheet,.agy-inset-shell,.browser-hole-opaque,${MB},${SP},[class*="agy-inset-shell"],[class*="--shell-canvas"],${S} div.absolute.bottom-0.pointer-events-none,${S} [class*="z-50"] .pointer-events-none.right-full,${S} .bg-background:not(.settings-modal-container){background:none!important;}
      ${isVideoMode ? '' : `${BH}::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background-image:${bgLayers};background-size:cover;background-position:${bgPosition};background-repeat:no-repeat;clip-path:var(--agy-hole-clip,none);}`}
      ${BH} > :not([data-has-browser-hole="true"]):not([data-browser-hole]:not([data-browser-hole="false"])):not(.settings-modal-container),
      ${BH} :is(.browser-hole-opaque,[data-pane-id],[data-tiling-pane],[data-main-content-header],[data-side-panel-strip]):not([data-has-browser-hole="true"]){background:none!important;}
      ${BH} :is([data-main-content-body],[data-side-panel-body]):not([data-has-browser-hole="true"]){box-shadow:none!important;}
      ${BH} [data-split-sash]{background:rgba(56,189,248,0.14)!important;}
    ` : `
      ${S} { background: ${st.focusMode ? '#090b10' : '#111113'} !important; }
    `;

    const defaultCornerSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M2 20 L2 6 Q2 2 6 2 L20 2' stroke='%23fbbf24' stroke-width='1.5' fill='none' opacity='0.65'/%3E%3Ccircle cx='6' cy='6' r='2' fill='%23fbbf24' opacity='0.75'/%3E%3C/svg%3E";
    const cornerFiligreeUrl = bubbleTheme.cornerSvg ? resolveMediaUrl(bubbleTheme.cornerSvg) : defaultCornerSvg;
    const stickerUrl = bubbleTheme.sticker ? resolveMediaUrl(bubbleTheme.sticker) : '';

    const bubbleStickerCss = stickerUrl ? `
      .group\\/user-input-step{padding-top:${bubbleTheme.isOrnament ? 18 : Math.max(36, Math.abs(bubbleTheme.stickerTop) + 8)}px!important;}
      .agy-user-bubble-frame::before{content:"";position:absolute;top:${bubbleTheme.stickerTop}px;right:${bubbleTheme.stickerRight}px;width:${bubbleTheme.stickerW}px;height:${bubbleTheme.stickerH}px;background:url("${stickerUrl}") ${bubbleTheme.isOrnament ? 'center' : 'bottom center'}/contain no-repeat;z-index:25;pointer-events:none;transition:transform 0.2s ease;}
    ` : `.agy-user-bubble-frame::before{display:none!important;}`;

    const isDarkComposer = Boolean(INPUT_STYLES[st.inputStyle] && INPUT_STYLES[st.inputStyle].isDarkPack);
    const showInputSticker = st.inputStyle !== 'minimal' && !isDarkComposer && stickerUrl;
    const inputStickerCss = showInputSticker ? `
      .surface-composer{margin-top:${bubbleTheme.isOrnament ? 16 : 28}px!important;overflow:visible!important;}
      .surface-composer::before{content:"";position:absolute;top:${bubbleTheme.isOrnament ? bubbleTheme.stickerTop : bubbleTheme.stickerTop - 4}px;right:16px;width:${bubbleTheme.stickerW + (bubbleTheme.isOrnament ? 8 : 6)}px;height:${bubbleTheme.stickerH + (bubbleTheme.isOrnament ? 2 : 6)}px;background:url("${stickerUrl}") ${bubbleTheme.isOrnament ? 'center' : 'bottom center'}/contain no-repeat;z-index:30;pointer-events:none;}
      ${bubbleTheme.isOrnament ? `.surface-composer::after{content:"";position:absolute;bottom:3px;left:4px;width:16px;height:16px;background:url("${cornerFiligreeUrl}") center/contain no-repeat;transform:rotate(180deg);z-index:25;pointer-events:none;opacity:0.78;}` : `.surface-composer::after{display:none!important;}`}
    ` : `.surface-composer::before,.surface-composer::after{display:none!important;}`;

    const darkAccentHex = mainTheme.primary || '#94a3b8';
    const darkAccentRgb = hexToRgbTriplet(darkAccentHex);
    const [inputCardBg, inputOuterBorder, composerPad, composerShadow, composerFocusCss, composerInnerBorder] = resolveComposerStyle(
      st.inputStyle, bubbleTheme, mainGlow, bubbleGlow, glowFactor, darkAccentHex, darkAccentRgb
    );

    const sidebarBg = mainTheme.sidebarBg || 'rgba(14, 10, 8, 0.68)';
    const sidebarHoverBg = mainTheme.sidebarHoverBg || 'rgba(255, 255, 255, 0.08)';
    const btnBg = mainTheme.btnBg || 'rgba(48, 30, 22, 0.62)';
    const modalBg = mainTheme.modalBg || 'rgba(14, 12, 12, 0.96)';
    const innerBubbleBorder = bubbleTheme.isScroll
      ? '2px solid #78350f'
      : (bubbleTheme.innerBorder || '1px solid rgba(255, 255, 255, 0.06)');

    const isLight = Boolean(mainTheme.isLight);
    const aiAlpha = Math.max(0.30, Math.min(0.95, (Number.isFinite(st.aiCardOpacity) ? st.aiCardOpacity : 74) / 100));
    const effectiveAiCardBg = mainTheme.aiCardBg ? replaceRgbaAlpha(mainTheme.aiCardBg, aiAlpha, overlayRgb) : '';
    const uiInk = mainTheme.uiTextColor || (isLight ? '#0f172a' : 'rgba(248, 250, 252, 0.96)');
    const uiMutedInk = mainTheme.uiMutedColor || (isLight ? '#334155' : 'rgba(241, 245, 249, 0.92)');
    const uiShadow = isLight ? 'none' : '0 1px 4px rgba(0, 0, 0, 0.92), 0 0 8px rgba(0, 0, 0, 0.68)';
    const pillBg = mainTheme.pillBg || (isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(6, 11, 24, 0.78)');
    const pillHoverBg = mainTheme.pillHoverBg || (isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(10, 18, 38, 0.92)');
    const pillText = mainTheme.pillTextColor || (isLight ? '#0f172a' : '#f8fafc');
    const pillBorder = mainTheme.pillBorder || (isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.16)');
    const preCodeBg = isLight ? `rgba(${overlayRgb}, 0.72)` : 'rgba(5, 7, 11, 0.90)';

    const rawUserAv = st.userAvatar === 'none' ? '' : (st.userAvatar || mainTheme.userAvatar || '');
    const rawAgentAv = st.agentAvatar === 'none' ? '' : (st.agentAvatar || mainTheme.agentAvatar || '');
    const effectiveUserAvatar = rawUserAv ? toShortBlobUrl(resolveMediaUrl(rawUserAv)) : '';
    const effectiveAgentAvatar = rawAgentAv ? toShortBlobUrl(resolveMediaUrl(rawAgentAv)) : '';
    const avSize = Math.min(52, Math.max(22, Number(st.avatarSize) || 32));
    const avAgentSize = Math.max(22, avSize - 2);
    const avRadius = Math.min(50, Math.max(0, Number.isFinite(Number(st.avatarRadius)) ? Number(st.avatarRadius) : 50));

    const avatarCss = `
      ${effectiveUserAvatar ? `
      .agy-shell [data-testid="user-message"] {
        position: relative !important;
        padding-right: ${avSize + 10}px !important;
      }
      .agy-shell [data-testid="user-message"]::after {
        content: "";
        position: absolute;
        right: 0;
        bottom: 6px;
        width: ${avSize}px;
        height: ${avSize}px;
        border-radius: ${avRadius}%;
        background-image: url("${effectiveUserAvatar}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid ${mainTheme.primary};
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4), 0 0 8px ${mainGlow};
        pointer-events: none;
      }
      ` : ''}
      ${effectiveAgentAvatar ? `
      .agy-shell [data-testid="agent-response"] {
        position: relative !important;
        padding-left: ${avAgentSize + 22}px !important;
        min-height: ${avAgentSize + 20}px !important;
      }
      .agy-shell [data-testid="agent-response"]::before {
        content: "";
        position: absolute;
        top: 12px;
        left: 12px;
        width: ${avAgentSize}px;
        height: ${avAgentSize}px;
        border-radius: ${avRadius}%;
        background-image: url("${effectiveAgentAvatar}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid ${mainTheme.secondary || mainTheme.primary};
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4), 0 0 8px ${mainSecGlow};
        pointer-events: none;
      }
      ` : ''}
    `;

    const sidebarEnhanceCss = (mainTheme.sidebarEnhanceText || isLight) ? `
      .agy-shell .bg-sidebar a,
      .agy-shell .bg-sidebar span,
      .agy-shell .bg-sidebar button {
        color: ${isLight ? uiInk : 'inherit'};
        text-shadow: ${isLight ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.88)'};
      }
      .agy-shell .bg-sidebar .text-muted-foreground,
      .agy-shell .bg-sidebar .text-secondary-foreground {
        color: ${uiMutedInk} !important;
      }
    ` : '';

    const AR = '.agy-shell [data-testid="agent-response"]';
    const lhVal = (Math.max(145, Math.min(180, Number(st.lineHeight) || 160)) / 100).toFixed(2);
    const aiBgFinal = effectiveAiCardBg || `rgba(${overlayRgb}, ${aiAlpha.toFixed(2)})`;
    const dynCss = `
      ${effectiveAiCardBg ? `${AR}{background:${effectiveAiCardBg}!important;border-radius:${uiRad}px!important;line-height:${lhVal}!important;}${AR} pre{border-radius:${Math.max(6, uiRad - 2)}px!important;}` : ''}
      ${effectiveWpEnabled ? `body:not([data-has-browser-hole="true"]) .agy-shell [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not([data-agy-has-hole="1"]){background:${aiBgFinal}!important;}` : ''}
      .agy-user-bubble-frame{border-radius:${bubbleTheme.fixedRadius || (bubbleTheme.isScroll ? '6px' : `${uiRad}px`)}!important;}
      .agy-user-bubble{border-radius:${bubbleTheme.fixedRadius ? `calc(${bubbleTheme.fixedRadius} - 1px)` : (bubbleTheme.isScroll ? '5px' : `${Math.max(5, uiRad - 1)}px`)}!important;}
      .surface-composer{border-radius:${Math.min(20, uiRad + 2)}px!important;}
      .surface-composer-card{border-radius:${Math.min(18.5, uiRad + 0.5)}px!important;}
    `;
    let dynEl = $id('antigravity-custom-theme-dyn');
    if (!dynEl) {
      dynEl = document.createElement('style');
      dynEl.id = 'antigravity-custom-theme-dyn';
      (styleEl.parentNode || document.head).insertBefore(dynEl, styleEl.nextSibling);
    }
    if (dynEl.textContent !== dynCss) dynEl.textContent = dynCss;
    const padCard = st.msgSpacing === 'compact' ? '9px 13px' : (st.msgSpacing === 'relaxed' ? '16px 20px' : '12px 16px');
    const pGapCss = st.msgSpacing === 'compact'
      ? `${AR} p{margin-bottom:0.45em!important;}`
      : (st.msgSpacing === 'relaxed' ? `${AR} p{margin-bottom:0.85em!important;}${AR} :is(h2,h3){margin-top:1.15em!important;}` : '');
    const aiCardCss = effectiveAiCardBg ? `
      ${AR} {
        ${isLight ? `color: ${uiInk} !important;` : ''}
        backdrop-filter: none !important;
        border: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.1)')} !important;
        padding: ${padCard} !important;
        box-shadow: ${isLight ? '0 4px 14px rgba(15, 23, 42, 0.08)' : '0 4px 16px rgba(0, 0, 0, 0.34)'} !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
      }
      ${pGapCss}
      ${AR} pre {
        background: ${preCodeBg} !important;
        border: 1px solid ${isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.10)'} !important;
        box-shadow: ${isLight ? 'none' : 'inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 2px 10px rgba(0, 0, 0, 0.35)'} !important;
      }
      ${codeFontCss ? `${AR} :is(pre, code), .agy-shell [data-side-panel-body="true"] :is(pre, code) { ${codeFontCss} }` : ''}
      ${AR} :not(pre) > code {
        background: ${isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(6, 9, 15, 0.82)'} !important;
        border: 1px solid ${isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.11)'} !important;
        border-radius: 5px !important;
        padding: 1px 5px !important;
        ${isLight ? '' : 'color: #e2e8f0 !important;'}
      }
      ${AR} blockquote {
        border-left: 2px solid ${mainTheme.primary} !important;
        background: ${isLight ? 'rgba(15, 23, 42, 0.035)' : 'rgba(255, 255, 255, 0.032)'} !important;
        padding: 6px 12px !important;
        border-radius: 0 7px 7px 0 !important;
      }
      ${AR} a {
        color: ${mainTheme.primary} !important;
        text-decoration-color: rgba(${darkAccentRgb}, 0.45) !important;
      }
      ${st.zenMode ? `.agy-shell .bg-sidebar,.agy-shell [class*="@container/titlebar"]{opacity:0.14!important;transition:opacity 0.22s ease!important;}.agy-shell .bg-sidebar:hover,.agy-shell .bg-sidebar:focus-within,.agy-shell [class*="@container/titlebar"]:hover,.agy-shell [class*="@container/titlebar"]:focus-within{opacity:1!important;}` : ''}
      ${st.zebraTables ? `
      ${AR} table thead tr {
        background: ${isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.065)'} !important;
      }
      ${AR} table tbody tr:nth-child(even) {
        background: ${isLight ? 'rgba(15, 23, 42, 0.03)' : 'rgba(255, 255, 255, 0.032)'} !important;
      }
      ${AR} table tr {
        border-bottom: 1px solid ${isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.07)'} !important;
      }
      ` : ''}
      .agy-shell .overflow-y-auto::-webkit-scrollbar {
        width: 6px !important;
      }
      .agy-shell .overflow-y-auto::-webkit-scrollbar-track {
        background: transparent !important;
      }
      .agy-shell .overflow-y-auto::-webkit-scrollbar-thumb {
        background: rgba(${darkAccentRgb}, 0.28) !important;
        border-radius: 9999px !important;
      }
      .agy-shell .overflow-y-auto::-webkit-scrollbar-thumb:hover {
        background: rgba(${darkAccentRgb}, 0.50) !important;
      }
      ${CHAT_WIDTHS[st.chatWidth] ? `
      .agy-shell [data-main-content-body="true"] [class*="max-w-"]:not(button):not([role="button"]):not(.inline-pill-wrap),
      .agy-shell .surface-composer {
        max-width: ${CHAT_WIDTHS[st.chatWidth]} !important;
      }
      ` : ''}
      ${st.fontScale && st.fontScale !== 100 ? `${AR},.agy-shell .agy-user-bubble{font-size:${st.fontScale}%!important;}` : ''}
      ${isLight ? `.agy-shell [data-main-content-body="true"],${AR} :is(p,li,span,code,h1,h2,h3,h4,strong,td,th){color:${uiInk};}` : ''}
      .agy-shell [data-main-content-body="true"] :is(h1,h2){text-shadow:${isLight ? 'none' : '0 2px 10px rgba(0,0,0,0.85)'};}
    ` : '';

    const rawBlurPx = Number.isFinite(st.glassBlur)
      ? st.glassBlur
      : (parseFloat(String(mainTheme.headerBlur || '3')) || 0);
    const effectiveBlurPx = Math.max(0, Math.min(16, rawBlurPx));
    const effectiveBlur = `${effectiveBlurPx}px`;
    const useUnifiedGlass = Boolean(effectiveWpEnabled && (wpUrl || isVideoMode) && mainTheme.unifiedGlass);
    const useBakedGlass = Boolean(useUnifiedGlass && !isVideoMode && wpUrl && effectiveBlurPx > 0);
    window.__AGY_USE_BAKED_GLASS__ = useBakedGlass;
    if (useBakedGlass) {
      syncPrebakedGlass(wpUrl, overlayRgb, overlayAlpha, mainTheme.headerBg || '', effectiveBlur, opts.debounceSave ? 80 : 0);
    } else {
      syncPrebakedGlass(null);
    }
    if (useUnifiedGlass && !opts.debounceSave && typeof hookShellMetrics === 'function') {
      hookShellMetrics(true);
    }
    syncVideoAndRevealLayer(st, mainTheme, (isVideoMode && st.customVideo) ? '' : (wpUrl || rawWpUrl), wpVideoUrl, isVideoMode, overlayRgb, overlayAlpha, bgPosition, effectiveBlur);

    const sidePanelCss = effectiveWpEnabled ? `
      body:not([data-has-browser-hole="true"]) ${S} ${SP}:not([data-has-browser-hole="true"]):not([data-agy-has-hole="1"]) {
        ${isLight ? `color: ${uiInk} !important;` : ''}
        backdrop-filter: none !important;
        border-left: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)')} !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
      }
      body:not([data-has-browser-hole="true"]) ${S} ${SP}:not([data-has-browser-hole="true"]):not([data-agy-has-hole="1"]) pre {
        background: ${preCodeBg} !important;
        border: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)')} !important;
        border-radius: 10px !important;
      }
      ${S} ${SP} :is(h1, h2, h3, h4) {
        ${isLight ? `color: ${uiInk} !important;` : ''}
        text-shadow: ${isLight ? 'none' : '0 1px 6px rgba(0, 0, 0, 0.85)'};
      }
      .agy-sheet [data-split-overlaid="true"],
      .agy-sheet[data-side-panel-maximized="true"] :is([data-main-content-header], [data-main-content-body]) {
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      ${S} [data-peek-surface="open"] .bg-sidebar {
        background: ${modalBg} !important;
      }
    ` : '';

    const headerCss = mainTheme.headerBg ? `
      ${useUnifiedGlass ? `
      ${S} {
        position: relative !important;
      }
      ${S} > div:first-of-type {
        position: relative !important;
        z-index: 3 !important;
      }
      ${S} > div:not(:first-of-type) {
        position: relative !important;
        z-index: 2 !important;
      }
      ${S}::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        ${(!useBakedGlass) ? `
        background-color: ${mainTheme.sidebarBg || mainTheme.headerBg || 'rgba(7, 10, 18, 0.34)'};
        background-image: none;
        ` : `
        background-color: ${mainTheme.headerBg};
        background-size: cover;
        background-position: ${bgPosition};
        background-repeat: no-repeat;
        `}
        backdrop-filter: none !important;
        transition: opacity 0.28s ease;
      }
      ${S}.agy-revealing::before {
        opacity: 0 !important;
      }
      ${S} ${TB} {
        background: transparent !important;
        backdrop-filter: none !important;
        border-bottom: 1px solid ${mainTheme.headerBorder || 'rgba(56, 189, 248, 0.10)'} !important;
      }
      ` : `
      ${S} ${TB} {
        background: ${mainTheme.headerBg} !important;
        backdrop-filter: none !important;
        border-bottom: 1px solid ${mainTheme.headerBorder || 'rgba(56, 189, 248, 0.15)'} !important;
      }
      `}
      ${S} ${TB} [data-testid="breadcrumb-segment"],
      ${S} ${TB} [data-testid="pane-titlebar-toolbar"] button,
      ${S} ${TB} [data-testid="pane-titlebar-toolbar"] span {
        color: ${uiInk} !important;
        text-shadow: ${uiShadow};
      }
      ${S} ${TB} [data-testid="pane-titlebar-toolbar"] button.border {
        background: ${isLight ? 'rgba(255, 255, 255, 0.56)' : 'rgba(6, 11, 24, 0.36)'} !important;
        border-color: ${pillBorder} !important;
      }
    ` : '';

    const sidebarOuterCss = useUnifiedGlass ? `
      ${S} aside,
      ${S} [data-sidebar="true"],
      ${S} .bg-sidebar {
        background: transparent !important;
        backdrop-filter: none !important;
      }
    ` : `
      ${S} aside,
      ${S} [data-sidebar="true"],
      ${S} .bg-sidebar {
        background: ${sidebarBg} !important;
        backdrop-filter: none !important;
      }
    `;

    const PILLS = '.surface-composer :is([data-testid="project-selector-trigger"],[data-testid="branch-pill-trigger"],[aria-label="Select Environment"])';
    const BTB = '.surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"]';
    const SB = '.agy-shell .bg-sidebar';
    const hasCustomGreet = Boolean(st.tawaGreeting && Array.isArray(st.customGreetings) && st.customGreetings.some(Boolean));
    const gf = st.greetingFont || 'stark';
    const greetFontMap = {
      stark: `font-family:'SF Pro Display','Avenir Next',-apple-system,'Helvetica Neue',sans-serif!important;font-size:clamp(25px,2.45vw,34px)!important;line-height:1.36!important;font-weight:200!important;letter-spacing:0.018em!important;${isLight ? 'color:#0f172a!important;text-shadow:0 1px 2px rgba(255,255,255,0.55)!important;animation:agyGreetUnveil 0.76s cubic-bezier(0.16,1,0.3,1) both!important;' : `background:linear-gradient(112deg,#ffffff 0%,#e2e8f0 24%,#bae6fd 42%,#ffffff 52%,#7dd3fc 62%,#e2e8f0 82%,#ffffff 100%)!important;background-size:240% 100%!important;-webkit-background-clip:text!important;-webkit-text-fill-color:transparent!important;color:#f8fafc!important;filter:drop-shadow(0 2px 14px rgba(0,0,0,0.88)) drop-shadow(0 0 18px rgba(${darkAccentRgb},0.30))!important;text-shadow:none!important;animation:agyGreetUnveil 0.76s cubic-bezier(0.16,1,0.3,1) both,agyGreetGlint 1.35s cubic-bezier(0.22,1,0.36,1) 0.28s 1 both!important;`}`,
      editorial: `font-family:'New York','Baskerville','Iowan Old Style',Georgia,serif!important;font-size:clamp(25px,2.4vw,34px)!important;line-height:1.38!important;font-weight:400!important;font-style:italic!important;letter-spacing:0.006em!important;color:${isLight ? '#0f172a' : '#f8fafc'}!important;text-shadow:${isLight ? '0 1px 2px rgba(255,255,255,0.55)' : `0 2px 18px rgba(0,0,0,0.86),0 0 18px rgba(${darkAccentRgb},0.24)`}!important;animation:agyGreetUnveil 0.76s cubic-bezier(0.16,1,0.3,1) both!important;`,
      geometric: `font-family:'Avenir Next','Futura','Helvetica Neue',sans-serif!important;font-size:clamp(23px,2.25vw,31px)!important;line-height:1.40!important;font-weight:300!important;letter-spacing:0.045em!important;color:${isLight ? '#0f172a' : '#f8fafc'}!important;text-shadow:${isLight ? '0 1px 2px rgba(255,255,255,0.55)' : `0 2px 16px rgba(0,0,0,0.88),0 0 14px rgba(${darkAccentRgb},0.22)`}!important;animation:agyGreetUnveil 0.76s cubic-bezier(0.16,1,0.3,1) both!important;`,
      hud_mono: `font-family:'SF Mono',ui-monospace,'JetBrains Mono',Menlo,monospace!important;font-size:clamp(18px,1.75vw,24px)!important;line-height:1.48!important;font-weight:400!important;letter-spacing:0.085em!important;color:${isLight ? '#0f172a' : '#e0f2fe'}!important;text-shadow:${isLight ? 'none' : '0 2px 14px rgba(0,0,0,0.9),0 0 16px rgba(56,189,248,0.34)'}!important;animation:agyGreetUnveil 0.72s cubic-bezier(0.16,1,0.3,1) both!important;`,
      handwriting: `font-family:'AgyTawaMali','Mali','Segoe Print',cursive!important;font-size:clamp(22px,2.15vw,29px)!important;line-height:1.44!important;font-weight:500!important;letter-spacing:0.01em!important;color:${isLight ? '#0f172a' : '#f8fafc'}!important;text-shadow:${isLight ? '0 1px 2px rgba(255,255,255,0.55)' : '0 2px 15px rgba(0,0,0,0.85),0 1px 4px rgba(0,0,0,0.65)'}!important;animation:agyGreetUnveil 0.72s cubic-bezier(0.16,1,0.3,1) both!important;`
    };
    const greetCss = hasCustomGreet ? `
      @keyframes agyGreetUnveil{0%{opacity:0;transform:translateY(14px) scale(0.965);clip-path:inset(0 18% 0 18%);}56%{opacity:1;clip-path:inset(0 0% 0 0%);}100%{opacity:1;transform:translateY(0) scale(1);clip-path:inset(0 0% 0 0%);}}
      @keyframes agyGreetGlint{0%{background-position:100% 0;}100%{background-position:0% 0;}}
      @keyframes agyGreetBeam{0%{opacity:0;transform:translateX(-50%) scaleX(0);}48%{opacity:0.95;}100%{opacity:0.78;transform:translateX(-50%) scaleX(1);}}
      [data-testid="home-greeting"] .home-greeting-title,.agy-shell [data-agy-greeting]{position:relative!important;display:block!important;font-size:0!important;line-height:0!important;color:transparent!important;text-shadow:none!important;background:none!important;border:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;padding:0 0 16px 0!important;}
      [data-testid="home-greeting"] .home-greeting-title[data-agy-greeting]::after,.agy-shell [data-agy-greeting]::after{content:attr(data-agy-greeting);${greetFontMap[gf] || greetFontMap.stark}display:block!important;text-align:center!important;max-width:860px;margin:0 auto;white-space:normal!important;}
      [data-testid="home-greeting"] .home-greeting-title[data-agy-greeting]::before,.agy-shell [data-agy-greeting]::before{content:"";position:absolute;left:50%;bottom:0;width:164px;height:1px;pointer-events:none;background:linear-gradient(90deg,transparent 0%,rgba(${darkAccentRgb},0.72) 28%,${isLight ? '#0f172a' : '#ffffff'} 50%,rgba(${darkAccentRgb},0.72) 72%,transparent 100%);box-shadow:${isLight ? 'none' : `0 0 10px rgba(${darkAccentRgb},0.55)`};transform-origin:center;animation:agyGreetBeam 0.72s cubic-bezier(0.22,1,0.36,1) 0.16s both;}
      .agy-shell[data-agy-stage-hold="1"] :is([data-testid="home-greeting"] .home-greeting-title,[data-agy-greeting]){opacity:0!important;}
    ` : '';
    const nextCss = `
      ${wpCss}
      ${greetCss}
      ${st.hidePromo ? '[data-testid="model-selector-plan-footer"],[data-testid="model-selector-upgrade-for-access"]{display:none!important;}' : ''}
      ${sidebarOuterCss}
      ${SB} .bg-sidebar,
      .agy-shell [data-sidebar="true"] .bg-sidebar,
      ${SB} [class*="group/headerbtn"],
      ${SB} [class*="group/section-header"] {
        background: transparent !important;
        backdrop-filter: none !important;
      }
      ${SB} .agy-scrolled > .w-full.relative > .bg-sidebar[style*="position: sticky"] {
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 0.14s ease !important;
      }
      ${SB} [class*="group/headerbtn"]:hover,
      ${SB} a:hover {
        background: ${sidebarHoverBg} !important;
      }
      ${sidebarEnhanceCss}
      ${aiCardCss}
      ${sidePanelCss}
      ${avatarCss}
      ${headerCss}
      .agy-button-custom.border.border-border {
        background: ${btnBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3) !important;
      }
      .agy-user-bubble-frame {
        background: ${bubbleTheme.accentBar ? `linear-gradient(90deg, ${darkAccentHex} 0%, ${darkAccentHex} 3px, rgba(255, 255, 255, 0.10) 3px, rgba(255, 255, 255, 0.08) 100%)` : bubbleTheme.frameBg} !important;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.48), 0 0 12px ${bubbleGlow} !important;
        position: relative !important;
        overflow: visible !important;
        padding: ${bubbleTheme.accentBar ? '1px 1px 1px 3px' : '1.2px'} !important;
      }

      .agy-user-bubble-frame::after {
        ${bubbleTheme.noFiligree ? 'display: none !important;' : `
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: ${bubbleTheme.isOrnament ? '16px' : '14px'};
        height: ${bubbleTheme.isOrnament ? '16px' : '14px'};
        background-image: url("${cornerFiligreeUrl}");
        background-size: contain;
        background-repeat: no-repeat;
        pointer-events: none;
        opacity: ${bubbleTheme.isOrnament ? '0.85' : '0.65'};
        `}
      }

      .agy-user-bubble {
        background: ${bubbleTheme.bg} !important;
        padding: 8px 16px !important;
        color: ${bubbleTheme.textColor} !important;
        ${bubbleTheme.textShadow ? `text-shadow: ${bubbleTheme.textShadow} !important;` : ''}
        border: ${innerBubbleBorder} !important;
        overflow: visible !important;
        font-weight: 450 !important;
      }

      .agy-user-bubble :is(p,span,div,a,li,code,strong,em) {
        color: ${bubbleTheme.textColor} !important;
      }

      .surface-composer {
        background: ${inputOuterBorder} !important;
        padding: ${composerPad} !important;
        box-shadow: ${composerShadow} !important;
        position: relative !important;
        transition: background 0.18s ease, box-shadow 0.18s ease !important;
      }
      ${composerFocusCss}
      @keyframes agyThinkPulse {
        0%, 100% { opacity: 0.22; }
        50% { opacity: 0.90; }
      }
      ${!(showInputSticker && bubbleTheme.isOrnament) ? `
      .agy-shell[data-agy-thinking="1"] .surface-composer::after {
        content: "" !important;
        display: block !important;
        position: absolute !important;
        inset: -1px !important;
        border-radius: inherit !important;
        pointer-events: none !important;
        z-index: 0 !important;
        box-shadow: 0 0 0 1.5px rgba(${darkAccentRgb}, 0.72), 0 0 18px rgba(${darkAccentRgb}, 0.34) !important;
        animation: agyThinkPulse 2.3s ease-in-out infinite !important;
      }
      ` : `.agy-shell[data-agy-thinking="1"] .surface-composer { box-shadow: 0 8px 26px rgba(0,0,0,0.68), 0 0 0 1.5px rgba(${darkAccentRgb}, 0.58) !important; }`}
      #agy-custom-theme-sidebar-btn {
        opacity: ${st.stealthTrigger ? '0.68' : '1'};
        transition: opacity 0.18s ease, color 0.18s ease !important;
      }
      #agy-custom-theme-sidebar-btn svg {
        color: ${st.stealthTrigger ? 'rgba(203, 213, 225, 0.56)' : mainTheme.primary} !important;
        transition: color 0.18s ease !important;
      }
      #agy-custom-theme-sidebar-btn:hover { opacity: 1 !important; }
      #agy-custom-theme-sidebar-btn:hover svg { color: ${mainTheme.primary} !important; }

      .surface-composer-card {
        background: ${inputCardBg} !important;
        backdrop-filter: none !important;
        border: ${composerInnerBorder} !important;
        transition: background 0.24s ease, border-color 0.2s ease, box-shadow 0.22s ease !important;
        ${st.inputStyle === 'smoked_float' ? 'box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;' : ''}
      }

      ${PILLS},
      ${BTB} :is(button,[role="button"]) {
        background: ${pillBg} !important;
        color: ${pillText} !important;
        border: 1px solid ${pillBorder} !important;
        border-radius: 9999px !important;
        font-weight: 500 !important;
        box-shadow: 0 1px 6px rgba(0, 0, 0, 0.25) !important;
        margin: 1px 2px !important;
        transition: background-color 0.15s ease, border-color 0.15s ease !important;
      }
      .surface-composer :is([data-testid="branch-pill-trigger"],[aria-label="Select Environment"]),
      ${BTB} :is(button,[role="button"]):not([data-testid="project-selector-trigger"]) {
        padding-left: 8px !important;
        padding-right: 7px !important;
        gap: 4px !important;
      }
      ${PILLS}:hover,
      ${BTB} :is(button,[role="button"]):hover {
        background: ${pillHoverBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        color: ${pillText} !important;
      }
      ${PILLS} :is(span,svg,div),
      ${BTB} :is(button,[role="button"]) :is(span,svg,div) {
        color: ${pillText} !important;
      }
      ${BTB} .ml-auto > :is(button,span,div) {
        background: ${pillBg} !important;
        color: ${pillText} !important;
        border-radius: 9999px !important;
        padding: 2px 8px !important;
      }

      ${bubbleStickerCss}
      ${inputStickerCss}

      @media (max-width: 640px) {
        .agy-user-bubble-frame::before,
        .surface-composer::before {
          transform: scale(0.78);
          transform-origin: bottom right;
        }
      }

      .settings-modal-container {
        background: ${modalBg} !important;
        border: 1px solid ${mainTheme.borderColor} !important;
        box-shadow: 0 12px 48px rgba(0, 0, 0, 0.75), 0 0 24px ${mainGlow} !important;
        backdrop-filter: none !important;
      }

      #agy-custom-theme-modal-dialog {
        background: ${modalBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.9), 0 0 32px ${mainGlow} !important;
      }
      #agy-custom-theme-modal-header {
        background: ${mainTheme.modalHeaderBg || 'rgba(22, 16, 14, 0.85)'} !important;
      }
      #agy-custom-theme-badge{color:${mainTheme.primary}!important;border-color:${mainTheme.borderColor}!important;background:${mainTheme.glow}!important;}
      .agy-shell > #agy-live-bg-layer,#agy-live-bg-layer{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:0!important;pointer-events:none!important;overflow:hidden!important;margin:0!important;padding:0!important;}
      #agy-live-bg-layer.agy-bg-hidden{display:none!important;}
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] > #agy-live-bg-layer{clip-path:var(--agy-hole-clip,none)!important;}
      [data-agy-safe-mode="1"] .agy-shell::before{display:none!important;}
      [data-agy-safe-mode="1"] .agy-sheet [data-split-overlaid="true"],[data-agy-safe-mode="1"] .agy-sheet[data-side-panel-maximized="true"] :is([data-main-content-header],[data-main-content-body]){opacity:1!important;visibility:visible!important;pointer-events:auto!important;}
    `;
    if (styleEl.textContent !== nextCss) {
      styleEl.textContent = nextCss;
    }

    syncUserCustomCss(st.customCss);
    syncPlaylistTimer(st);
    const tboSig = `${st.wpEnabled ? 1 : 0}|${isLight ? 1 : 0}`;
    if (!opts.debounceSave && window.__AGY_TBO_SIG__ !== tboSig) {
      window.__AGY_TBO_SIG__ = tboSig;
      scheduleTitleBarSync(st);
    }
    syncEmptyGreeting(st);
  }

  function syncUserCustomCss(rawCss) {
    const css = String(rawCss || '').trim().slice(0, 16384);
    let el = $id('antigravity-custom-theme-user-css');
    if (!css) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('style');
      el.id = 'antigravity-custom-theme-user-css';
      const mainStyle = $id('antigravity-custom-theme-active');
      if (mainStyle && mainStyle.parentNode) {
        mainStyle.parentNode.insertBefore(el, mainStyle.nextSibling);
      } else {
        (document.head || document.documentElement).appendChild(el);
      }
    }
    if (el.textContent !== css) el.textContent = css;
  }

  function rotateNextVideo(showNotice = true) {
    const st = getState();
    const list = getMediaLibrary('video');
    if (list.length < 2) {
      if (showNotice) showQuickToast('Cần ít nhất 2 video đã lưu để chuyển Playlist');
      return false;
    }
    const curKey = canonicalMediaKey(st.customVideo || '');
    const curIdx = list.findIndex((it) => canonicalMediaKey(it.url) === curKey);
    let nextItem;
    if (st.playlistShuffle) {
      const pool = list.filter((_, i) => i !== curIdx);
      nextItem = pool[Math.floor(Math.random() * pool.length)] || list[0];
    } else {
      nextItem = list[(curIdx + 1) % list.length];
    }
    if (!nextItem || !nextItem.url) return false;
    const nextKey = canonicalMediaKey(nextItem.url);
    const profiles = { ...(st.mediaProfiles || {}) };
    if (st.autoMediaProfile && curKey && curKey !== nextKey) {
      profiles[curKey] = extractProfileSnapshot(st);
    }
    const restored = (st.autoMediaProfile && nextKey && profiles[nextKey]) ? profiles[nextKey] : null;
    applyTheme({ ...(restored || {}), wpMode: 'video', customVideo: nextItem.url, wpEnabled: true, mediaProfiles: profiles });
    if (showNotice) showQuickToast(`▶ Playlist: ${nextItem.name || deriveMediaName(nextItem.url, 'Video')}`);
    return true;
  }

  function syncPlaylistTimer(st) {
    const mins = Number(st.playlistIntervalMin) || 0;
    const active = Boolean(st.playlistEnabled && st.wpEnabled && !st.focusMode && st.wpMode === 'video' && mins > 0);
    const sig = active ? `${mins}` : 'off';
    if (window.__AGY_PL_SIG__ === sig) return;
    window.__AGY_PL_SIG__ = sig;
    if (window.__AGY_PLAYLIST_TIMER__) {
      clearInterval(window.__AGY_PLAYLIST_TIMER__);
      window.__AGY_PLAYLIST_TIMER__ = 0;
    }
    if (!active) return;
    window.__AGY_PLAYLIST_TIMER__ = setInterval(() => {
      const cur = getState();
      if (!cur.playlistEnabled || !cur.wpEnabled || cur.focusMode || cur.wpMode !== 'video') return;
      if (document.hidden || cur.videoPaused || isVideoBatteryBlocked(cur) || isVideoWindowBlocked(cur)) return;
      rotateNextVideo(false);
    }, mins * 60000);
  }

  function syncTitleBarOverlay(stOverride) {
    const st = stOverride || getState();
    const activeTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      try {
        window.electronNative.setTitleBarOverlay({
          color: st.wpEnabled ? '#00000000' : '#111114',
          symbolColor: (st.wpEnabled && activeTh.isLight) ? '#0f172a' : '#f8fafc'
        });
      } catch (e) {}
    }
  }

  function clearTitleBarTimers() {
    if (Array.isArray(window.__AGY_TBO_TIMERS__)) {
      window.__AGY_TBO_TIMERS__.forEach(id => clearTimeout(id));
    }
    window.__AGY_TBO_TIMERS__ = [];
  }

  function scheduleTitleBarSync(stOverride) {
    clearTitleBarTimers();
    const st = stOverride || getState();
    syncTitleBarOverlay(st);
    [300, 900, 2000, 4000, 7000].forEach(ms => {
      window.__AGY_TBO_TIMERS__.push(setTimeout(() => syncTitleBarOverlay(), ms));
    });
  }

  function clearWinTimers(full = false) {
    if (window.__AGY_TICK_RAF__) { cancelAnimationFrame(window.__AGY_TICK_RAF__); window.__AGY_TICK_RAF__ = 0; }
    ['__AGY_TASK_COMPLETE_TIMER__', '__AGY_SAVE_TIMER__', '__AGY_BLUR_TIMER__', '__AGY_TICK_TIMER__', '__AGY_TOAST_TIMER__', '__AGY_WIN_BLUR_TIMER__', '__AGY_XFADE_TIMER__', '__AGY_THEME_XFADE_T__'].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
    });
    if (window.__AGY_PLAYLIST_TIMER__) { clearInterval(window.__AGY_PLAYLIST_TIMER__); window.__AGY_PLAYLIST_TIMER__ = 0; }
    if (window.__AGY_SHELL_RO__) { try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {} window.__AGY_SHELL_RO__ = null; }
    if (window.__AGY_SCROLL_AC__) { try { window.__AGY_SCROLL_AC__.abort(); } catch (e) {} }
    if (window.__AGY_MODAL_AC__) { try { window.__AGY_MODAL_AC__.abort(); } catch (e) {} window.__AGY_MODAL_AC__ = null; }
    if (full && window.__AGY_MODAL_OBSERVER__) { try { window.__AGY_MODAL_OBSERVER__.disconnect(); } catch (e) {} window.__AGY_MODAL_OBSERVER__ = null; }
    if (full) closeAgyEvents();
  }
  function rmIds(ids) {
    for (let i = 0; i < ids.length; i++) { const n = $id(ids[i]); if (n) n.remove(); }
  }

  function removeCustomTheme() {
    if (typeof window.__AGY_READER_CLEANUP__ === 'function') {
      try { window.__AGY_READER_CLEANUP__(); } catch (e) {}
    }
    clearTitleBarTimers();
    clearRevealRaf();
    teardownBootOverlay();
    stopTaskAudio();
    clearWinTimers(true);
    window.__AGY_SHELL_EL__ = window.__AGY_HOLE_EL__ = window.__AGY_SIDE_EL__ = window.__AGY_SIDE_WRAP_EL__ = window.__AGY_LAST_SIDE_OPEN__ = window.__AGY_GREET_EL__ = window.__AGY_INTERCEPT_GREETING__ = null;
    window.__AGY_PL_SIG__ = window.__AGY_TBO_SIG__ = '';
    window.__AGY_USE_BAKED_GLASS__ = false;
    revokeAllAgyBlobs();
    invalidateStateCache();
    window.__AGY_METRICS_STATE__ = null;
    window.__AGY_LAST_METRICS_CSS__ = '';
    document.querySelectorAll('.agy-table-scroll-wrap').forEach((el) => el.classList.remove('agy-table-scroll-wrap'));
    document.querySelectorAll('[data-agy-tbl-wrapped],[data-agy-has-hole]').forEach((el) => { delete el.dataset.agyTblWrapped; delete el.dataset.agyHasHole; });
    rmIds(['agy-live-bg-layer', 'antigravity-custom-theme-active', 'antigravity-custom-theme-dyn', 'antigravity-custom-theme-user-css', 'antigravity-custom-theme-metrics', 'agy-greeting-font-style', 'agy-custom-theme-sidebar-btn', 'agy-custom-theme-settings-btn', 'agy-custom-theme-modal-backdrop', 'agy-quick-toast', 'agy-theme-xfade', 'agy-drift-pill']);
    document.documentElement.removeAttribute('data-agy-safe-mode');
    document.querySelectorAll('[data-agy-greeting]').forEach((el) => { el.removeAttribute('data-agy-greeting'); delete el.dataset.agyGreetingOrig; });
    const shell = findActiveShell();
    if (shell) {
      shell.classList.remove('agy-revealing');
      delete shell.dataset.agyHoleActive;
      delete shell.dataset.agySideGlass;
      delete shell.dataset.agyStageHold;
      ['--agy-hole-clip', '--agy-l-glass-bg', '--agy-sidebar-w', '--agy-hdr-h', '--agy-side-l', '--agy-side-t', '--agy-side-r', '--agy-side-b', '--agy-ai-bg', '--agy-rad', '--agy-rad-sm', '--agy-rad-bub', '--agy-rad-comp', '--agy-rad-card', '--agy-lh'].forEach((p) => shell.style.removeProperty(p));
    }
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      try { window.electronNative.setTitleBarOverlay({ color: '#111114', symbolColor: '#f8fafc' }); } catch (e) {}
    }
  }

  window.__ANTIGRAVITY_APPLY_CUSTOM_THEME__ = applyTheme;
  window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__ = removeCustomTheme;
  window.__ANTIGRAVITY_OPEN_THEME_MODAL__ = openCustomThemeModal;
  window.__AGY_DRIFT_GUARD__ = function(missing) {
    const list = Array.isArray(missing) ? missing.filter(Boolean) : [];
    const old = $id('agy-drift-pill');
    if (list.length === 0) {
      document.documentElement.removeAttribute('data-agy-safe-mode');
      if (old) old.remove();
      return;
    }
    document.documentElement.setAttribute('data-agy-safe-mode', '1');
    if (!document.body) return;
    const pill = old || document.createElement('div');
    pill.id = 'agy-drift-pill';
    pill.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:100002;display:flex;align-items:center;gap:8px;padding:6px 11px;border-radius:9px;background:rgba(15,10,6,0.92);border:1px solid rgba(251,191,36,0.45);color:#fde68a;font:500 11.5px/1.3 system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,0.68);';
    pill.innerHTML = `<span>⚠ Safe Mode · UI Drift (${escapeHtml(list.join(', '))})</span><button type="button" style="background:rgba(255,255,255,0.10);border:1px solid rgba(255,255,255,0.18);color:#fff;border-radius:6px;padding:2px 7px;font-size:10.5px;cursor:pointer;">Bỏ qua</button>`;
    const btn = pill.querySelector('button');
    if (btn) btn.onclick = () => { document.documentElement.removeAttribute('data-agy-safe-mode'); pill.remove(); };
    if (!old) document.body.appendChild(pill);
  };

  function bootstrapEngineDom() {
    applyTheme();
    const st = getState();
    if (st.playlistEnabled && st.playlistIntervalMin === 0 && st.wpMode === 'video' && !window.__AGY_PLAYLIST_BOOT_ROTATED__) {
      window.__AGY_PLAYLIST_BOOT_ROTATED__ = true;
      rotateNextVideo(false);
    }
    mountBootSequence(false);
  }
  if (document.body && document.head) {
    bootstrapEngineDom();
  } else {
    if (getState().bootIntro && !window.__AGY_BOOT_PLAYED__) ensureBootPrecurtain();
    document.addEventListener('DOMContentLoaded', bootstrapEngineDom, { once: true });
  }

  function openCustomThemeModal() {
    loadLazyModule('studio')
      .then((fn) => { if (typeof fn === 'function') fn(window.__AGY_INTERNAL__); })
      .catch(() => {});
  }
  function openQuickPalette() {
    loadLazyModule('palette')
      .then((fn) => { if (typeof fn === 'function') fn(window.__AGY_INTERNAL__); })
      .catch(() => {});
  }
  window.__ANTIGRAVITY_OPEN_PALETTE__ = openQuickPalette;

  function injectMainSidebarButton() {
    if ($id('agy-custom-theme-sidebar-btn')) return;

    const navRoot = document.querySelector('[data-testid="sidebar-navigation-items"]');
    let customSpan = null;
    if (navRoot) {
      customSpan = Array.from(navRoot.querySelectorAll('span')).find(s => s.textContent?.trim() === 'Customizations') || null;
    }
    if (!customSpan) {
      const sidebars = document.querySelectorAll('.bg-sidebar');
      for (let i = 0; i < sidebars.length; i++) {
        const found = Array.from(sidebars[i].querySelectorAll('span')).find(s => s.textContent?.trim() === 'Customizations');
        if (found) {
          customSpan = found;
          break;
        }
      }
    }
    if (!customSpan) return;

    const row = customSpan.closest('a, button, div[role="button"], .group\\/headerbtn') || customSpan.parentElement;
    if (!row || !row.parentNode) return;

    const btn = document.createElement('button');
    btn.id = 'agy-custom-theme-sidebar-btn';
    btn.type = 'button';
    btn.className = 'w-full flex items-center gap-2.5 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer select-none';
    btn.style.cssText = 'text-align: left;';
    btn.innerHTML = `${SPARKLE_SVG}<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Custom theme</span>`;

    row.parentNode.insertBefore(btn, row.nextSibling);

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.__ANTIGRAVITY_OPEN_THEME_MODAL__();
    });
  }

  function injectSettingsModalButton() {
    const modal = document.getElementsByClassName('settings-modal-container')[0];
    if (!modal || $id('agy-custom-theme-settings-btn')) return;

    const headers = Array.from(modal.querySelectorAll('h2, h3'));
    const appearanceHeader = headers.find(h => h.textContent?.trim() === 'Appearance');
    if (!appearanceHeader) return;

    let targetContainer = appearanceHeader.parentElement;
    while (targetContainer && !targetContainer.className.includes('justify-between') && targetContainer !== modal) {
      targetContainer = targetContainer.parentElement;
    }

    if (!targetContainer || !targetContainer.parentNode) return;

    Array.from(targetContainer.parentNode.children).forEach(child => {
      if (child.id === 'agy-custom-theme-settings-btn') child.remove();
    });

    const btn = document.createElement('button');
    btn.id = 'agy-custom-theme-settings-btn';
    btn.type = 'button';
    btn.className = 'select-none rounded px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer text-white';
    btn.style.cssText = 'background: linear-gradient(135deg, #e08e55 0%, #b45309 100%); border: 1px solid rgba(251, 191, 36, 0.4); box-shadow: 0 2px 10px rgba(224, 142, 85, 0.3); margin-top: 8px; margin-bottom: 8px; display: inline-flex; align-items: center; gap: 6px;';
    btn.innerHTML = `${SPARKLE_SVG}<span>Open Custom Theme Studio</span>`;

    targetContainer.parentNode.insertBefore(btn, targetContainer.nextSibling);

    btn.addEventListener('click', () => {
      window.__ANTIGRAVITY_OPEN_THEME_MODAL__();
    });
  }

  function hookSidebarScroll() {
    if (!window.__AGY_SCROLL_AC__) return;
    if (window.__AGY_SB_SCROLLER__ && window.__AGY_SB_SCROLLER__.isConnected) return;
    const scrollers = document.querySelectorAll('.agy-shell .bg-sidebar .overflow-y-auto');
    scrollers.forEach(sc => {
      window.__AGY_SB_SCROLLER__ = sc;
      if (sc.dataset.agyScrollBound) return;
      sc.dataset.agyScrollBound = '1';
      const sync = () => sc.classList.toggle('agy-scrolled', sc.scrollTop > 2);
      sync();
      sc.addEventListener('scroll', sync, { passive: true, signal: window.__AGY_SCROLL_AC__.signal });
    });
  }

  function isSidePanelVisible(sideBody) {
    if (!sideBody || sideBody.children.length === 0) return false;
    if (sideBody.closest('[data-side-panel-open="false"], [data-aux-pane-open="false"]')) return false;
    const cs = getComputedStyle(sideBody);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    return true;
  }

  function findSidePanelWrap(sideBody) {
    if (!sideBody) return null;
    const sized = sideBody.closest('[data-split-sized]');
    return (sized && sized.parentElement) || sideBody.parentElement;
  }

  function syncShellMetrics() {
    const shell = findActiveShell();
    if (!shell) return;
    const split = shell.querySelector('[data-testid="sidebar-split"]');
    const sidebarPane = split ? split.firstElementChild : null;
    const titleBar = shell.querySelector('[class*="@container/titlebar"]');
    const sw = sidebarPane ? Math.round(sidebarPane.getBoundingClientRect().width) : 0;
    const shellRect = shell.getBoundingClientRect();
    const hdrBottom = titleBar ? Math.round(titleBar.getBoundingClientRect().bottom - shellRect.top) : 35;

    const ms = window.__AGY_METRICS_STATE__ || (window.__AGY_METRICS_STATE__ = {
      glassBg: '',
      beforeClip: '',
      holeClip: ''
    });
    const baseClip = `polygon(0 0, 100% 0, 100% ${hdrBottom}px, ${sw}px ${hdrBottom}px, ${sw}px 100%, 0 100%)`;

    const hasHoleAttr = document.body.getAttribute('data-has-browser-hole') === 'true';
    const holeEl = hasHoleAttr ? shell.querySelector('[data-browser-hole]:not([data-browser-hole="false"])') : null;
    if (holeEl) {
      if (window.__AGY_SHELL_RO__ && window.__AGY_HOLE_EL__ !== holeEl) {
        try { window.__AGY_SHELL_RO__.observe(holeEl); } catch (e) {}
        window.__AGY_HOLE_EL__ = holeEl;
      }
      const hRect = holeEl.getBoundingClientRect();
      if (hRect.width > 1 && hRect.height > 1) {
        const l = Math.max(0, Math.round(hRect.left - shellRect.left));
        const t = Math.max(0, Math.round(hRect.top - shellRect.top));
        const r = Math.max(l, Math.round(hRect.right - shellRect.left));
        const b = Math.max(t, Math.round(hRect.bottom - shellRect.top));
        ms.holeClip = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}px ${t}px, ${r}px ${t}px, ${r}px ${b}px, ${l}px ${b}px, ${l}px ${t}px)`;
        ms.beforeClip = baseClip;
        shell.dataset.agyHoleActive = '1';
        flushMetricsStyle();
        return;
      }
    }
    window.__AGY_HOLE_EL__ = null;
    delete shell.dataset.agyHoleActive;
    ms.holeClip = '';

    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    const sideWrap = findSidePanelWrap(sideBody);
    if (sideBody) {
      if (sideBody.querySelector('[data-browser-hole]:not([data-browser-hole="false"])')) {
        sideBody.dataset.agyHasHole = '1';
      } else {
        delete sideBody.dataset.agyHasHole;
      }
      if (window.__AGY_SHELL_RO__ && window.__AGY_SIDE_EL__ !== sideBody) {
        try { window.__AGY_SHELL_RO__.observe(sideBody); } catch (e) {}
        window.__AGY_SIDE_EL__ = sideBody;
      }
      if (window.__AGY_SHELL_RO__ && sideWrap && window.__AGY_SIDE_WRAP_EL__ !== sideWrap) {
        try { window.__AGY_SHELL_RO__.observe(sideWrap); } catch (e) {}
        window.__AGY_SIDE_WRAP_EL__ = sideWrap;
      }
      if (window.__AGY_USE_BAKED_GLASS__ && isSidePanelVisible(sideBody)) {
        const sRect = sideBody.getBoundingClientRect();
        const wRect = sideWrap ? sideWrap.getBoundingClientRect() : sRect;
        const visLeft = Math.max(sRect.left, wRect.left);
        const visRight = Math.min(sRect.right, wRect.right);
        const visTop = Math.max(sRect.top, wRect.top);
        const visBottom = Math.min(sRect.bottom, wRect.bottom);
        if (visRight - visLeft > 24 && visBottom - visTop > 24 && visLeft < shellRect.right - 8 && visRight > shellRect.left + 8) {
          const sl = Math.max(sw, Math.round(visLeft - shellRect.left));
          const st = Math.max(hdrBottom, Math.round(visTop - shellRect.top));
          const sr = Math.min(Math.round(shellRect.width), Math.max(sl, Math.round(visRight - shellRect.left)));
          const sb = Math.min(Math.round(shellRect.height), Math.max(st, Math.round(visBottom - shellRect.top)));
          if (sr - sl > 20 && sb - st > 20) {
            ms.beforeClip = `polygon(evenodd, 0 0, 100% 0, 100% ${hdrBottom}px, ${sw}px ${hdrBottom}px, ${sw}px 100%, 0 100%, 0 0, ${sl}px ${st}px, ${sr}px ${st}px, ${sr}px ${sb}px, ${sl}px ${sb}px, ${sl}px ${st}px)`;
            flushMetricsStyle();
            return;
          }
        }
      }
    }
    ms.beforeClip = baseClip;
    flushMetricsStyle();
  }

  function hookShellMetrics(force = false) {
    const shell = findActiveShell();
    if (!shell) return;
    if (!shell.dataset.agyTboMounted) {
      shell.dataset.agyTboMounted = '1';
      if (shell.dataset.agySideGlass) delete shell.dataset.agySideGlass;
      ['--agy-hole-clip', '--agy-l-glass-bg', '--agy-sidebar-w', '--agy-hdr-h', '--agy-side-l', '--agy-side-t', '--agy-side-r', '--agy-side-b'].forEach((p) => {
        if (shell.style.getPropertyValue(p)) shell.style.removeProperty(p);
      });
      scheduleTitleBarSync();
    }
    const shellChanged = window.__AGY_METRICS_SHELL__ !== shell;
    if (shellChanged && window.__AGY_SHELL_RO__) {
      try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {}
      window.__AGY_SHELL_RO__ = window.__AGY_HOLE_EL__ = window.__AGY_SIDE_EL__ = window.__AGY_SIDE_WRAP_EL__ = null;
    }
    window.__AGY_METRICS_SHELL__ = shell;
    if (!window.__AGY_SHELL_RO__ && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncShellMetrics);
      ro.observe(shell);
      const sidebarPane = shell.querySelector('[data-testid="sidebar-split"]')?.firstElementChild;
      if (sidebarPane) ro.observe(sidebarPane);
      window.__AGY_SHELL_RO__ = ro;
    }
    const holeAttr = document.body ? (document.body.getAttribute('data-has-browser-hole') || '') : '';
    const holeAttrChanged = window.__AGY_LAST_HOLE_ATTR__ !== holeAttr;
    window.__AGY_LAST_HOLE_ATTR__ = holeAttr;
    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    const sideHasChild = sideBody ? (sideBody.children.length > 0) : false;
    const sideElOrChildChanged = window.__AGY_LAST_SIDE_EL__ !== sideBody || window.__AGY_LAST_SIDE_HAS_CHILD__ !== sideHasChild;
    const sideOpen = (!sideHasChild) ? false : ((force || shellChanged || sideElOrChildChanged) ? isSidePanelVisible(sideBody) : Boolean(window.__AGY_LAST_SIDE_OPEN__));
    const sideChanged = sideElOrChildChanged || window.__AGY_LAST_SIDE_OPEN__ !== sideOpen;
    window.__AGY_LAST_SIDE_EL__ = sideBody;
    window.__AGY_LAST_SIDE_HAS_CHILD__ = sideHasChild;
    window.__AGY_LAST_SIDE_OPEN__ = sideOpen;
    if (force || shellChanged || holeAttrChanged || sideChanged) syncShellMetrics();
  }

  function ensureMaliGreetingFonts() {
    if ($id('agy-greeting-font-style')) return;
    const host = document.head || document.documentElement;
    if (!host) return;
    const ba = BOOT_ASSETS || {};
    const subsets = [
      [ba.greetingFontVi || 'assets/fonts/mali-500-vi.woff2', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'],
      [ba.greetingFontLatinExt || 'assets/fonts/mali-500-latin-ext.woff2', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'],
      [ba.greetingFontLatin || 'assets/fonts/mali-500-latin.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']
    ];
    const fontEl = document.createElement('style');
    fontEl.id = 'agy-greeting-font-style';
    fontEl.textContent = subsets.map(([p, r]) => `@font-face{font-family:'AgyTawaMali';font-style:normal;font-weight:500;font-display:swap;src:url("${sanitizeCssUrl(resolveMediaUrl(p))}") format('woff2');unicode-range:${r};}`).join('\n');
    host.appendChild(fontEl);
  }

  function resolveGreetingText(raw, st) {
    if (!raw) return '';
    let s = String(raw);
    if (s.includes('{time}')) {
      const h = new Date().getHours();
      s = s.replace(/\{time\}/g, h < 12 ? 'Good morning' : (h < 18 ? 'Good afternoon' : 'Good evening'));
    }
    if (s.includes('{op}')) {
      const op = String((st && st.bootOperator) || 'Minh').trim();
      s = s.replace(/\{op\}/g, op ? (op[0].toUpperCase() + op.slice(1).toLowerCase()) : 'Sir');
    }
    return s;
  }

  function pickCustomGreeting(st) {
    const pool = Array.isArray(st.customGreetings) ? st.customGreetings.filter(Boolean) : [];
    if (!pool.length) return '';
    const prev = window.__AGY_LAST_GREETING__;
    const choices = pool.length > 1 ? pool.filter((s) => s !== prev) : pool;
    const picked = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    window.__AGY_LAST_GREETING__ = picked;
    return resolveGreetingText(picked, st);
  }

  function syncEmptyGreeting(stOverride, replayAnim = false) {
    const st = stOverride || getState();
    const gf = st.greetingFont || 'stark';
    if (gf === 'handwriting') ensureMaliGreetingFonts();
    else {
      const oldF = $id('agy-greeting-font-style');
      if (oldF) oldF.remove();
    }
    const hasCustom = Boolean(st.tawaGreeting && Array.isArray(st.customGreetings) && st.customGreetings.some(Boolean));
    if (!hasCustom) {
      window.__AGY_GREET_EL__ = null;
      if (window.__AGY_GREETING_ACTIVE__) {
        window.__AGY_GREETING_ACTIVE__ = false;
        document.querySelectorAll('[data-agy-greeting]').forEach((el) => {
          el.removeAttribute('data-agy-greeting');
          delete el.dataset.agyGreetingOrig;
        });
      }
      return;
    }
    let titleEl = window.__AGY_GREET_EL__;
    if (!titleEl || !titleEl.isConnected) {
      titleEl = document.getElementsByClassName('home-greeting-title')[0] || null;
    }
    if (!titleEl) {
      window.__AGY_GREET_EL__ = null;
      window.__AGY_GREETING_ACTIVE__ = false;
      return;
    }
    window.__AGY_GREET_EL__ = titleEl;
    window.__AGY_GREETING_ACTIVE__ = true;
    const orig = (titleEl.textContent || '').trim();
    const curAttr = titleEl.getAttribute('data-agy-greeting') || '';
    const resolvedPool = st.customGreetings.filter(Boolean).map((r) => resolveGreetingText(r, st));
    const needStamp = !curAttr || titleEl.dataset.agyGreetingOrig !== orig || !resolvedPool.includes(curAttr);
    if (replayAnim && curAttr) {
      titleEl.removeAttribute('data-agy-greeting');
      void titleEl.offsetWidth;
      titleEl.dataset.agyGreetingOrig = orig;
      titleEl.setAttribute('data-agy-greeting', needStamp ? pickCustomGreeting(st) : curAttr);
    } else if (needStamp) {
      titleEl.dataset.agyGreetingOrig = orig;
      titleEl.setAttribute('data-agy-greeting', pickCustomGreeting(st));
    }
  }

  function stopTaskAudio() {
    const audio = window.__AGY_TASK_AUDIO__;
    if (audio) {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch (e) {}
      window.__AGY_TASK_AUDIO__ = null;
    }
  }

  function syncThinkingState() {
    const shell = findActiveShell();
    if (!shell) return;
    const isRunning = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    const wantThink = isRunning && getState().thinkingGlow;
    if (wantThink) {
      if (shell.dataset.agyThinking !== '1') shell.dataset.agyThinking = '1';
    } else if (shell.dataset.agyThinking) {
      delete shell.dataset.agyThinking;
    }
  }

  function syncReaderTools() {
    if (typeof window.__AGY_READER_SYNC__ === 'function') {
      window.__AGY_READER_SYNC__();
      return;
    }
    const st = getState();
    if ((!st.codeTools && !st.convMap && !st.hidePromo && !st.autoCalm && !st.uiCraft && !st.ambientClock && !st.tawaGreeting && !st.zebraTables && !st.microHud && st.ambientSound === 'off') || window.__AGY_READER_LOADING__) return;
    window.__AGY_READER_LOADING__ = true;
    loadLazyModule('reader')
      .then((fn) => {
        window.__AGY_READER_LOADING__ = false;
        if (typeof fn === 'function') fn(window.__AGY_INTERNAL__);
      })
      .catch(() => { window.__AGY_READER_LOADING__ = false; });
  }

  function tick(forceMetrics = false) {
    const activeShell = findActiveShell();
    if (activeShell) {
      const liveLayer = $id('agy-live-bg-layer');
      if (!liveLayer || liveLayer.tagName !== 'AGY-LIVE-BG' || liveLayer.parentElement !== activeShell) {
        applyTheme({}, { skipSave: true });
      }
    }
    syncEmptyGreeting();
    injectMainSidebarButton();
    injectSettingsModalButton();
    hookSidebarScroll();
    hookShellMetrics(forceMetrics);
    syncThinkingState();
    syncReaderTools();
  }

  function scheduleTick(mutations) {
    if (Array.isArray(mutations)) {
      const cached = window.__AGY_GREET_EL__;
      if (!cached || !cached.isConnected) {
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.type === 'childList' && m.addedNodes && m.addedNodes.length) {
            const titleEl = document.getElementsByClassName('home-greeting-title')[0];
            if (titleEl) {
              syncEmptyGreeting();
              if (typeof window.__AGY_SYNC_CLOCK_NOW__ === 'function') window.__AGY_SYNC_CLOCK_NOW__();
            }
            break;
          }
        }
      }
    }
    const attrChanged = Array.isArray(mutations) && mutations.some((m) => m.type === 'attributes');
    if (attrChanged) {
      window.__AGY_FORCE_METRICS__ = true;
      if (window.__AGY_TICK_TIMER__) {
        clearTimeout(window.__AGY_TICK_TIMER__);
        window.__AGY_TICK_TIMER__ = 0;
      }
      if (!window.__AGY_TICK_RAF__) {
        window.__AGY_TICK_RAF__ = requestAnimationFrame(() => {
          window.__AGY_TICK_RAF__ = 0;
          const force = Boolean(window.__AGY_FORCE_METRICS__);
          window.__AGY_FORCE_METRICS__ = false;
          tick(force);
        });
      }
      return;
    }
    if (window.__AGY_TICK_RAF__ || window.__AGY_TICK_TIMER__) return;
    if (!$id('agy-custom-theme-sidebar-btn')) {
      window.__AGY_TICK_RAF__ = requestAnimationFrame(() => {
        window.__AGY_TICK_RAF__ = 0;
        tick(false);
      });
    } else {
      const sh = findActiveShell();
      const delay = (sh && sh.dataset.agyThinking === '1') ? 560 : 360;
      window.__AGY_TICK_TIMER__ = setTimeout(() => {
        window.__AGY_TICK_TIMER__ = 0;
        tick(false);
      }, delay);
    }
  }

  window.__AGY_INTERNAL__ = {
    THEMES, BOOT_ASSETS, THEME_KEYS, DEFAULT_THEME_KEY,
    DARK_BUBBLES, DARK_BUBBLE_KEYS, UI_PALETTE_KEYS, resolveUiTheme,
    CODE_FONTS, PROFILE_FIELDS, extractProfileSnapshot, isVideoBatteryBlocked,
    ALL_STORAGE_KEYS, rotateNextVideo,
    CHECK_SVG, INPUT_STYLES, showQuickToast,
    escapeHtml, canonicalMediaKey, isSameMediaUrl, deriveMediaName,
    getMediaLibrary, upsertSavedMedia, removeSavedMediaFromStore,
    normalizeGreetingLines, getState, resolveMediaUrl, sanitizeCssUrl,
    findActiveShell, clearRevealRaf, clearBootTimers, stopBootAudio,
    teardownBootOverlay, scheduleRevealWhenReady, applyTheme,
    syncEmptyGreeting,
    mountBootSequence, triggerSketchBloomReveal,
    openCustomThemeModal, openQuickPalette
  };

  invalidateStateCache();
  clearTitleBarTimers();
  clearWinTimers(false);
  stopTaskAudio();
  window.__AGY_WIN_BLURRED__ = false;
  window.__AGY_SCROLL_AC__ = new AbortController();
  window.addEventListener('storage', invalidateStateCache, { signal: window.__AGY_SCROLL_AC__.signal });
  document.addEventListener('keydown', (e) => {
    const key = String(e.key || '').toLowerCase();
    const code = String(e.code || '');
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && !e.altKey && key === 'b') {
      e.preventDefault();
      const cur = getState();
      const next = !cur.focusMode;
      applyTheme({ focusMode: next });
      showQuickToast(next ? 'Focus Mode: BẬT (⌘⇧B để hiện lại nền)' : 'Focus Mode: TẮT (Đã bật lại nền)');
    } else if (e.ctrlKey && e.altKey && !e.metaKey && !e.shiftKey) {
      if (code === 'KeyK') {
        e.preventDefault();
        openQuickPalette();
      } else if (code === 'KeyZ') {
        e.preventDefault();
        const next = !getState().zenMode;
        applyTheme({ zenMode: next });
        showQuickToast(next ? 'Zen Reader: BẬT (⌃⌥Z để thoát)' : 'Zen Reader: TẮT');
      } else if (code === 'KeyP') {
        e.preventDefault();
        const next = !getState().videoPaused;
        applyTheme({ videoPaused: next });
        showQuickToast(next ? '⏸ Video nền: Đã tạm dừng (⌃⌥P)' : '▶ Video nền: Đang phát (⌃⌥P)');
      } else if (code === 'BracketRight') {
        e.preventDefault();
        if (!rotateNextVideo(true)) showQuickToast('Cần ít nhất 2 video trong thư viện để chuyển');
      } else if (code === 'ArrowUp' || code === 'ArrowDown') {
        e.preventDefault();
        const curDim = Number(getState().dimming) || 69;
        const delta = code === 'ArrowUp' ? 5 : -5;
        const nextDim = Math.max(15, Math.min(92, curDim + delta));
        applyTheme({ dimming: nextDim }, { debounceSave: true });
        showQuickToast(`Độ tối nền (Dim): ${nextDim}% (⌃⌥↑/↓)`);
      }
    }
  }, { capture: true, signal: window.__AGY_SCROLL_AC__.signal });
  window.addEventListener('load', () => scheduleTitleBarSync(), { signal: window.__AGY_SCROLL_AC__.signal });
  window.addEventListener('blur', () => {
    if (window.__AGY_WIN_BLUR_TIMER__) clearTimeout(window.__AGY_WIN_BLUR_TIMER__);
    window.__AGY_WIN_BLUR_TIMER__ = setTimeout(() => {
      window.__AGY_WIN_BLUR_TIMER__ = 0;
      if (document.hasFocus()) return;
      window.__AGY_WIN_BLURRED__ = true;
      const cur = getState();
      if (!cur.pauseOnBlur) return;
      const vid = $id('agy-live-bg-video');
      if (vid && !vid.paused) {
        vid.dataset.agyPausedByBlur = '1';
        vid.pause();
      }
    }, 1500);
  }, { signal: window.__AGY_SCROLL_AC__.signal });
  window.addEventListener('focus', () => {
    if (window.__AGY_WIN_BLUR_TIMER__) {
      clearTimeout(window.__AGY_WIN_BLUR_TIMER__);
      window.__AGY_WIN_BLUR_TIMER__ = 0;
    }
    window.__AGY_WIN_BLURRED__ = false;
    syncTitleBarOverlay();
    checkSysPower(true);
    const curF = getState();
    const nightNow = isNightDimActive(curF);
    if (curF.nightDim && window.__AGY_LAST_NIGHT__ !== undefined && window.__AGY_LAST_NIGHT__ !== nightNow) {
      window.__AGY_LAST_NIGHT__ = nightNow;
      applyTheme({}, { skipSave: true });
    }
    window.__AGY_LAST_NIGHT__ = nightNow;
    const vid = $id('agy-live-bg-video');
    if (vid && vid.dataset.agyPausedByBlur === '1') {
      delete vid.dataset.agyPausedByBlur;
      if (curF.wpEnabled && !curF.focusMode && !curF.videoPaused && !document.hidden && !isVideoBatteryBlocked(curF) && curF.wpMode === 'video' && vid.getAttribute('data-src')) {
        vid.play().catch(() => {});
      }
    }
  }, { signal: window.__AGY_SCROLL_AC__.signal });
  if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
    navigator.getBattery().then((bat) => {
      const syncBat = (notify) => {
        const prevBlocked = isVideoBatteryBlocked(getState());
        const level = Math.round((bat.level || 0) * 100);
        window.__AGY_BATTERY_INFO__ = { supported: true, charging: Boolean(bat.charging), level };
        const st = getState();
        const nowBlocked = isVideoBatteryBlocked(st);
        const vid = $id('agy-live-bg-video');
        if (vid && st.wpEnabled && !st.focusMode && st.wpMode === 'video' && vid.getAttribute('data-src')) {
          if (nowBlocked && !vid.paused) {
            vid.pause();
            if (notify && !prevBlocked) showQuickToast(`Pin ${level}% (đang rút sạc): Đã tạm dừng video nền`);
          } else if (!nowBlocked && prevBlocked && !st.videoPaused && !document.hidden) {
            vid.play().catch(() => {});
            if (notify) showQuickToast('Đã cắm sạc: Tiếp tục phát video nền');
          }
        }
      };
      syncBat(false);
      bat.addEventListener('chargingchange', () => syncBat(true), { signal: window.__AGY_SCROLL_AC__.signal });
      bat.addEventListener('levelchange', () => syncBat(true), { signal: window.__AGY_SCROLL_AC__.signal });
    }).catch(() => {});
  }
  document.addEventListener('visibilitychange', () => {
    const vid = $id('agy-live-bg-video');
    if (document.hidden) {
      if (vid && !vid.paused) {
        vid.dataset.agyPausedByHidden = '1';
        vid.pause();
      }
      return;
    }
    syncTitleBarOverlay();
    if (vid && vid.dataset.agyPausedByHidden === '1') {
      delete vid.dataset.agyPausedByHidden;
      const cur = getState();
      if (cur.wpEnabled && !cur.focusMode && !cur.videoPaused && !isVideoBatteryBlocked(cur) && cur.wpMode === 'video' && vid.getAttribute('data-src')) {
        vid.play().catch(() => {});
      }
    }
  }, { signal: window.__AGY_SCROLL_AC__.signal });
  document.querySelectorAll('[data-agy-scroll-bound]').forEach(el => delete el.dataset.agyScrollBound);
  document.querySelectorAll('[data-agy-tbo-mounted]').forEach(el => delete el.dataset.agyTboMounted);
  const staleBackdrop = $id('agy-custom-theme-modal-backdrop');
  if (staleBackdrop) staleBackdrop.remove();
  const staleSidebarBtn = $id('agy-custom-theme-sidebar-btn');
  if (staleSidebarBtn) staleSidebarBtn.remove();
  const staleSettingsBtn = $id('agy-custom-theme-settings-btn');
  if (staleSettingsBtn) staleSettingsBtn.remove();

  window.__AGY_HOLE_EL__ = null;
  window.__AGY_SIDE_EL__ = null;
  window.__AGY_SIDE_WRAP_EL__ = null;
  window.__AGY_LAST_SIDE_OPEN__ = null;
  window.__AGY_METRICS_SHELL__ = null;
  if (window.__AGY_MODAL_OBSERVER__) {
    window.__AGY_MODAL_OBSERVER__.disconnect();
  }
  window.__AGY_MODAL_OBSERVER__ = new MutationObserver(scheduleTick);
  const observeRoot = document.body || document.documentElement;
  if (observeRoot) {
    window.__AGY_MODAL_OBSERVER__.observe(observeRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-has-browser-hole', 'data-browser-hole', 'data-side-panel-open', 'data-aux-pane-open']
    });
  }
  tick(true);
  connectAgyEvents();
  checkSysPower(false);

  return 'Antigravity Custom Theme Engine Ready!';
})();
