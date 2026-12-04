(() => {
  const THEMES = /*__THEMES_PLACEHOLDER__*/{};
  const BOOT_ASSETS = /*__BOOT_ASSETS_PLACEHOLDER__*/{};
  const BUILD_VER = /*__BUILD_VER_PLACEHOLDER__*/"dev";
  const THEME_KEYS = Object.keys(THEMES);
  const DEFAULT_THEME_KEY = THEME_KEYS[0] || 'Default';
  const $id = (id) => document.getElementById(id);

  // P13: Full BUILD_VER cache bust + zero-leak stale closure & stylesheet purge on hot-reload
  if (window.__AGY_MOD_VER__ !== BUILD_VER) {
    window.__AGY_MOD_VER__ = BUILD_VER;
    if (typeof window.__AGY_READER_CLEANUP__ === 'function') {
      try { window.__AGY_READER_CLEANUP__(); } catch (e) {}
    }
    window.__AGY_READER_CLEANUP__ = null;
    if (typeof window.__AGY_JARVIS_CLEANUP__ === 'function') {
      try { window.__AGY_JARVIS_CLEANUP__(true); } catch (e) {}
    }
    if (typeof window.__AGY_KB_AUDIO_CLEANUP__ === 'function') {
      try { window.__AGY_KB_AUDIO_CLEANUP__(); } catch (e) {}
    }
    ['__AGY_KB_AUDIO_SYNC__', '__AGY_KB_AUDIO_CLEANUP__', '__AGY_KB_AUDIO_TEST__', '__AGY_KB_PREVIEW_ONE__', '__AGY_KB_AUDIO_READY__', '__AGY_KB_AUDIO_LOADING__', '__AGY_KB_AUDIO_SIG__', '__AGY_LAZY_KB_AUDIO__'].forEach((k) => {
      try { delete window[k]; } catch (e) { window[k] = undefined; }
    });
    ['agy-kb-pill', 'agy-kb-menu'].forEach((id) => { const n = $id(id); if (n) n.remove(); });
    window.__AGY_LOADED_MODS__ = {};
    window.__AGY_READER_SYNC__ = null;
    window.__AGY_READER_LOADING__ = false;
    window.__AGY_JARVIS_SYNC__ = null;
    window.__AGY_JARVIS_LOADING__ = false;
    window.__AGY_JARVIS_FAST_UPDATE__ = null;
    window.__AGY_STUDIO_INST__ = null;
    window.__AGY_INSPECT_INST__ = null;
    window.__AGY_PET_INST__ = null;
    window.__AGY_EXTRAS_INST__ = null;
    window.__AGY_TOOLS_INST__ = null;
    window.__AGY_AMBIENT_INST__ = null;
    ['READER', 'JARVIS', 'STUDIO', 'PALETTE', 'BOOT', 'REVEAL', 'TOOLS', 'AMBIENT', 'INSPECT', 'PET', 'EXTRAS'].forEach((k) => {
      try { delete window[`__AGY_LAZY_${k}__`]; } catch (e) {}
    });
    ['agy-reader-styles', 'agy-jarvis-styles', 'agy-studio-styles', 'agy-studio-craft-style', 'agy-overlays-styles', 'agy-home-styles', 'agy-pet-styles'].forEach((id) => {
      const staleCss = $id(id);
      if (staleCss) staleCss.remove();
    });
  }

  // J10: Curated 6 Tri-Color Stark Signature Palettes (all legacy single-color keys cleanly normalized)
  const JARVIS_VALID_SKINS = ['malibu', 'mark85', 'friday', 'bifrost', 'kimoyo', 'tungsten'];
  const JARVIS_LEGACY_MAP = {
    mark7: 'bifrost',
    crimson: 'bifrost',
    emerald: 'friday',
    ultraviolet: 'kimoyo',
    aurora: 'friday',
    obsidian_gold: 'tungsten'
  };
  function normalizeJarvisStyle(raw) {
    const k = String(raw || '').trim().toLowerCase();
    if (JARVIS_VALID_SKINS.includes(k)) return k;
    return JARVIS_LEGACY_MAP[k] || 'malibu';
  }

  function loadLazyModule(name) {
    if (window.__AGY_MOD_VER__ && window.__AGY_MOD_VER__ !== BUILD_VER) {
      return Promise.reject(new Error(`Stale build ${BUILD_VER} != ${window.__AGY_MOD_VER__}`));
    }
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
        if (window.__AGY_MOD_VER__ && window.__AGY_MOD_VER__ !== BUILD_VER) {
          throw new Error(`Stale build ${BUILD_VER} != ${window.__AGY_MOD_VER__}`);
        }
        (new Function(code))();
        mods[name] = true;
        return window[globalKey];
      })
      .catch((err) => {
        if (window.__AGY_MOD_VER__ && window.__AGY_MOD_VER__ !== BUILD_VER) {
          return Promise.reject(err);
        }
        return new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = url;
          s.async = true;
          s.onload = () => {
            s.remove();
            if (window.__AGY_MOD_VER__ && window.__AGY_MOD_VER__ !== BUILD_VER) {
              reject(new Error(`Stale build ${BUILD_VER} != ${window.__AGY_MOD_VER__}`));
              return;
            }
            mods[name] = true;
            resolve(window[globalKey]);
          };
          s.onerror = () => {
            s.remove();
            if (mods[name] === promise) delete mods[name];
            reject(new Error(`Failed to load lazy module: ${name}`));
          };
          (document.head || document.documentElement).appendChild(s);
        });
      });
    mods[name] = promise;
    return promise;
  }

  const SK = (k) => `agy_${k}_v3`;
  const BOOL_SPECS = 'wpEnabled:wp_enabled:1,bootIntro:boot_intro:1,sketchReveal:sketch_reveal:1,tawaGreeting:tawa_greeting:1,videoPaused:video_paused:0,focusMode:focus_mode:0,batterySaver:battery_saver:1,zebraTables:zebra_tables:1,autoMediaProfile:auto_media_profile:1,bootSfx:boot_sfx:1,pauseOnBlur:pause_on_blur:1,thinkingGlow:thinking_glow:1,nightDim:night_dim:0,stealthTrigger:stealth_trigger:1,autoOptUpload:auto_opt_upload:1,zenMode:zen_mode:0,smoothLoop:smooth_loop:0,codeTools:code_tools:1,convMap:conv_map:1,hidePromo:hide_promo:1,autoCalm:auto_calm:1,uiCraft:ui_craft:1,ambientClock:ambient_clock:1,microHud:micro_hud:1,homeParallax:home_parallax:1,composerPet:composer_pet:1,jarvisMode:jarvis_mode:0,jarvisBackdrop:jarvis_backdrop:1,jarvisVoiceCues:jarvis_voice_cues:1,jarvisArcs:jarvis_arcs:1,jarvisArcSfx:jarvis_arc_sfx:1,eyeCareAmber:eye_care_amber:0,smartFadeChrome:smart_fade_chrome:1,autoRamGuard:auto_ram_guard:1,masterMute:master_mute:0'.split(',').map((s) => {
    const [f, k, d] = s.split(':');
    return [f, k, d === '1'];
  });
  const INT_SPECS = 'dimming:dimming:28:0:92,glassBlur:glass_blur:3:0:16,avatarSize:avatar_size:32:22:52,avatarRadius:avatar_radius:50:0:50,aiCardOpacity:ai_card_opacity:36:14:90,glowIntensity:glow_intensity:100:0:100,vignette:vignette:16:0:85,uiRadius:ui_radius:12:6:18,bgZoom:bg_zoom:100:100:130,batteryThreshold:battery_threshold:30:10:60,fontScale:font_scale:100:85:125,videoContrast:video_contrast:100:80:130,videoSaturate:video_saturate:100:50:130,lineHeight:line_height:160:145:180,ambientVol:ambient_vol:28:5:80,optMaxDim:opt_max_dim:3840:1920:3840,jarvisChroma:jarvis_chroma:94:70:140,jarvisArcSfxVol:jarvis_arc_sfx_vol:35:5:100'.split(',').map((s) => {
    const [f, k, d, lo, hi] = s.split(':');
    return [f, k, +d, +lo, +hi];
  });
  const EXTRA_KEYS = 'customWp:custom_wp,customVideo:custom_video,savedImages:saved_images!,savedVideos:saved_videos!,customGreetings:custom_greetings!,userAvatar:user_avatar,agentAvatar:agent_avatar,uiPalette:ui_palette,adaptiveHex:adaptive_hex,customAccentHex:custom_accent,bgPos:bg_pos,codeFont:code_font,greetingFont:greeting_font,mediaProfiles:media_profiles!,savedProfiles:saved_profiles!,chatWidth:chat_width,customCss:custom_css,bootOperator:boot_operator,msgSpacing:msg_spacing,ambientSound:ambient_sound,jarvisStyle:jarvis_style,jarvisCore:jarvis_core,jarvisEnergy:jarvis_energy,jarvisGlow:jarvis_glow,jarvisHud:jarvis_hud,jarvisIgnition:jarvis_ignition,jarvisArcSfxScope:jarvis_arc_sfx_scope'.split(',').map((s) => {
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
    const a = Math.max(0.10, Math.min(0.98, Number(alpha)));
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
      sidebarBg: `rgba(${tintRgb},0.26)`, sidebarHoverBg: `rgba(${p},0.13)`,
      aiCardBg: `rgba(${tintRgb},0.36)`, aiCardBorder: `rgba(${p},0.18)`,
      headerBg: `rgba(${tintRgb},0.20)`, headerBorder: `rgba(${p},0.14)`,
      btnBg: `rgba(${tintRgb},0.46)`, pillBg: `rgba(${tintRgb},0.52)`,
      pillHoverBg: `rgba(${p},0.18)`, pillBorder: `rgba(${p},0.24)`,
      modalBg: `rgba(${tintRgb},0.97)`, modalHeaderBg: `rgba(${rgb},0.94)`,
      cardBg: `rgba(${tintRgb},0.84)`, cardSelectedBg: `rgba(${p},0.16)`
    };
  }

  const UI_PALETTE_DEFS = {
    'auto': null,
    'obsidian_ash': ['#cbd5e1', '#64748b', '6, 8, 12', '8, 10, 15'],
    'gothic_mist': ['#94a3b8', '#60a5fa', '7, 10, 16', '9, 13, 21'],
    'storm_indigo': ['#8b96ec', '#5cb8e6', '6, 8, 15', '9, 12, 22'],
    'amber_dusk': ['#cfa37a', '#b0723b', '11, 9, 7', '15, 12, 10'],
    'crimson_noir': ['#c85a68', '#963b47', '10, 6, 8', '14, 8, 11'],
    'abyssal_pitch': ['#a1a1aa', '#52525b', '3, 4, 6', '5, 6, 9'],
    'emerald_term': ['#4ec79b', '#268a68', '6, 11, 10', '8, 14, 13'],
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
      'linear-gradient(145deg,rgba(10,12,17,0.42),rgba(6,8,12,0.52))',
      '#f1f5f9', 'rgba(255,255,255,0.12)', '1px solid rgba(255,255,255,0.06)', 'rgba(8,10,15,0.38)',
      { textShadow: '0 1px 4px rgba(0,0,0,0.90)' }
    ),
    'Gothic Fog': mkDarkBubble(
      '#94a3b8', 'rgba(148,163,184,0.14)',
      'linear-gradient(135deg,rgba(148,163,184,0.42),rgba(51,65,85,0.22) 55%,rgba(203,213,225,0.28))',
      'linear-gradient(145deg,rgba(15,19,28,0.40),rgba(8,11,17,0.50))',
      '#f1f5f9', 'rgba(148,163,184,0.24)', '1px solid rgba(148,163,184,0.11)', 'rgba(10,14,22,0.36)',
      { textShadow: '0 1px 4px rgba(0,0,0,0.90)' }
    ),
    'Crimson Noir': mkDarkBubble(
      '#dc2626', 'rgba(185,28,28,0.22)',
      'linear-gradient(135deg,rgba(185,28,28,0.62),rgba(127,29,29,0.24) 55%,rgba(220,38,38,0.42))',
      'linear-gradient(145deg,rgba(16,8,11,0.44),rgba(8,4,6,0.54))',
      '#f8fafc', 'rgba(220,38,38,0.28)', '1px solid rgba(220,38,38,0.14)', 'rgba(13,6,9,0.38)',
      { textShadow: '0 1px 4px rgba(0,0,0,0.90)' }
    ),
    'Smoked Glass': mkDarkBubble(
      '#e2e8f0', 'rgba(15,23,42,0.20)',
      'linear-gradient(135deg,rgba(255,255,255,0.20),rgba(255,255,255,0.06) 50%,rgba(148,163,184,0.16))',
      'linear-gradient(145deg,rgba(8,10,15,0.28),rgba(5,7,11,0.38))',
      '#f8fafc', 'rgba(255,255,255,0.15)', '1px solid rgba(255,255,255,0.09)', 'rgba(6,8,13,0.30)',
      { textShadow: '0 1px 4px rgba(0,0,0,0.92)' }
    ),
    'Tactical Terminal': mkDarkBubble(
      '#94a3b8', 'rgba(0,0,0,0)',
      'rgba(255,255,255,0.10)',
      'linear-gradient(145deg,rgba(8,11,16,0.44),rgba(5,7,11,0.54))',
      '#e2e8f0', 'rgba(255,255,255,0.12)', '1px solid rgba(255,255,255,0.06)', 'rgba(7,10,14,0.38)',
      { accentBar: true, fixedRadius: '6px', textShadow: '0 1px 4px rgba(0,0,0,0.90)' }
    ),
    'Frosted Obsidian': mkDarkBubble(
      '#e2e8f0', 'rgba(148,163,184,0.14)',
      'linear-gradient(180deg,rgba(255,255,255,0.28) 0%,rgba(255,255,255,0.07) 18%,rgba(255,255,255,0.05) 100%)',
      'linear-gradient(165deg,rgba(12,16,25,0.38),rgba(6,8,14,0.48))',
      '#f8fafc', 'rgba(255,255,255,0.16)', '1px solid rgba(255,255,255,0.08)', 'rgba(9,12,20,0.34)',
      { textShadow: '0 1px 4px rgba(0,0,0,0.90)' }
    ),
    'Midnight Ink': mkDarkBubble(
      '#818cf8', 'rgba(129,140,248,0.16)',
      'linear-gradient(135deg,rgba(129,140,248,0.28),rgba(15,23,42,0.10) 60%,rgba(56,189,248,0.22))',
      'linear-gradient(155deg,rgba(7,9,17,0.44),rgba(4,5,11,0.54))',
      '#f1f5f9', 'rgba(129,140,248,0.20)', '1px solid rgba(255,255,255,0.06)', 'rgba(6,8,15,0.38)',
      { textShadow: '0 1px 4px rgba(0,0,0,0.90)' }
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
    'bgPos', 'bgZoom', 'uiRadius', 'codeFont', 'zebraTables',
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

  function syncReactiveSysState(info) {
    const sh = findActiveShell();
    if (!sh || !info) return;
    const th = Number(info.thermalLevel || 0);
    const cpu = typeof info.cpuPct === 'number' ? info.cpuPct : 0;
    const lowBat = typeof info.batteryPct === 'number' && !info.charging && info.batteryPct <= 20;
    const state = (th >= 3 || cpu >= 92) ? 'crit' : ((th >= 2 || cpu >= 80 || lowBat) ? 'warn' : '');
    if (state) {
      if (sh.dataset.agySysState !== state) sh.dataset.agySysState = state;
    } else if (sh.dataset.agySysState) {
      delete sh.dataset.agySysState;
    }
  }

  function applyPowerSnapshot(info, notify) {
    if (!info) return;
    syncReactiveSysState(info);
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
          checkAutoRamPressure(d);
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

  // P20: Auto-RAM Pressure Watchdog driven purely by existing SSE telemetry (0 extra timers)
  function checkAutoRamPressure(d) {
    if (!d) return;
    const tot = Number(d.memTotalMb || 0);
    const used = Number(d.memUsedMb || 0);
    const agyMb = Number(d.agyRamMb || 0);
    const pct = tot > 0 ? (used / tot) * 100 : 0;
    const high = pct >= 82 || agyMb >= 2400;
    if (document.documentElement) {
      if (high) document.documentElement.dataset.agyRamWarn = '1';
      else delete document.documentElement.dataset.agyRamWarn;
    }
    const st = getState();
    if (!st.autoRamGuard || !high) {
      window.__AGY_RAM_HIGH_STREAK__ = 0;
      return;
    }
    const streak = (window.__AGY_RAM_HIGH_STREAK__ || 0) + 1;
    window.__AGY_RAM_HIGH_STREAK__ = streak;
    const now = Date.now();
    if (streak >= 2 && (now - (window.__AGY_RAM_GUARD_LAST__ || 0)) >= 300000 && !document.hidden) {
      window.__AGY_RAM_GUARD_LAST__ = now;
      window.__AGY_RAM_HIGH_STREAK__ = 0;
      if (st.jarvisMode && st.jarvisEnergy !== 'calm') {
        applyTheme({ jarvisEnergy: 'calm' }, { skipSave: true });
      }
      purgeAllRam({ silent: true }).then((res) => {
        if (typeof showQuickToast === 'function') {
          const hf = res && res.daemon ? Number(res.daemon.heapFreedMb || 0) : 0;
          showQuickToast(hf >= 0.1
            ? `🛡 Auto-RAM Guard (${Math.round(pct)}%): đã giải phóng -${hf.toFixed(1)} MB V8 Heap`
            : `🛡 Auto-RAM Guard (${Math.round(pct)}%): đã tối ưu bộ nhớ & hạ lõi về Calm`);
        }
      });
    }
  }

  function isVideoWindowBlocked(st) {
    return Boolean(st.pauseOnBlur && window.__AGY_WIN_BLURRED__);
  }

  // N7: Ambient Circadian Day/Night Auto-Shift (Morning crisp -> Afternoon balanced -> Evening twilight -> Late Night low-blue warm)
  function getDayNightProfile(st) {
    if (!st || !st.nightDim) return { phase: 'off', dimBonus: 0, satDelta: 0, warmRgb: '' };
    const h = new Date().getHours();
    if (h >= 22 || h < 5) {
      return { phase: 'night', dimBonus: 4, satDelta: -4, warmRgb: '218, 165, 112' };
    }
    if (h >= 19) {
      return { phase: 'evening', dimBonus: 3, satDelta: -2, warmRgb: '198, 168, 142' };
    }
    if (h >= 5 && h < 11) {
      return { phase: 'morning', dimBonus: -3, satDelta: 4, warmRgb: '148, 197, 245' };
    }
    return { phase: 'day', dimBonus: 0, satDelta: 0, warmRgb: '' };
  }

  function cancelVideoHibernationTimer() {
    if (window.__AGY_HIBERNATE_TIMER__) {
      clearTimeout(window.__AGY_HIBERNATE_TIMER__);
      window.__AGY_HIBERNATE_TIMER__ = 0;
    }
  }

  function scheduleVideoHibernation(delayMs = 35000) {
    cancelVideoHibernationTimer();
    const cur = getState();
    if (!cur.pauseOnBlur || !cur.wpEnabled || cur.focusMode || cur.wpMode !== 'video') return;
    if (window.__AGY_HIBERNATED_VID__) return;
    window.__AGY_HIBERNATE_TIMER__ = setTimeout(() => {
      window.__AGY_HIBERNATE_TIMER__ = 0;
      if (!document.hidden && !window.__AGY_WIN_BLURRED__) return;
      const stNow = getState();
      if (!stNow.pauseOnBlur || !stNow.wpEnabled || stNow.focusMode || stNow.wpMode !== 'video') return;
      const vid = $id('agy-live-bg-video');
      const img = $id('agy-live-bg-img');
      if (!vid) return;
      const savedSrc = vid.getAttribute('data-src');
      if (!savedSrc) return;
      const savedPoster = vid.poster || '';
      const savedTime = Number.isFinite(vid.currentTime) ? vid.currentTime : 0;
      window.__AGY_HIBERNATED_VID__ = { src: savedSrc, poster: savedPoster, time: savedTime };
      if (img && savedPoster) {
        img.style.objectPosition = vid.style.objectPosition || 'center center';
        img.style.transformOrigin = vid.style.transformOrigin || 'center center';
        img.style.transform = vid.style.transform || 'none';
        img.style.display = 'block';
        if (img.getAttribute('src') !== savedPoster) img.src = savedPoster;
      }
      releaseVideoDecoder(vid);
    }, Math.max(5000, Number(delayMs) || 35000));
  }

  function wakeHibernatedVideo() {
    cancelVideoHibernationTimer();
    const hib = window.__AGY_HIBERNATED_VID__;
    if (!hib) return false;
    window.__AGY_HIBERNATED_VID__ = null;
    const cur = getState();
    if (!cur.wpEnabled || cur.focusMode || cur.wpMode !== 'video') return false;
    applyTheme({}, { skipSave: true });
    const vid = $id('agy-live-bg-video');
    if (vid && hib.time > 0.2) {
      const seekBack = () => {
        try {
          if (Number.isFinite(vid.duration) && vid.duration > 0.4) {
            vid.currentTime = Math.min(hib.time, Math.max(0, vid.duration - 0.15));
          }
        } catch (e) {}
      };
      if (vid.readyState >= 1) seekBack();
      else vid.addEventListener('loadedmetadata', seekBack, { once: true });
    }
    return true;
  }

  // P24: Idle DOM & Media Texture Self-Diet (>10 min inactive/hidden — zero-lag wakeup, keeps daemon ~6-7 MB)
  function cancelIdleSelfDiet() {
    if (window.__AGY_IDLE_DIET_TIMER__) {
      clearTimeout(window.__AGY_IDLE_DIET_TIMER__);
      window.__AGY_IDLE_DIET_TIMER__ = 0;
    }
  }
  function runIdleSelfDiet(opts = {}) {
    const force = Boolean(opts && opts.force);
    const now = Date.now();
    if (!force && window.__AGY_LAST_DIET_TS__ && (now - window.__AGY_LAST_DIET_TS__) < 120000) {
      return { ok: true, skipped: 'cooldown', released: [] };
    }
    window.__AGY_LAST_DIET_TS__ = now;
    const released = [];
    const safeRelease = (name, openIds) => {
      if (openIds.some((id) => Boolean($id(id)))) return;
      if (name === 'inspect') window.__AGY_INSPECT_INST__ = null;
      if (name === 'extras') window.__AGY_EXTRAS_INST__ = null;
      if (name === 'tools') window.__AGY_TOOLS_INST__ = null;
      releaseOneShotModule(name);
      released.push(name);
    };
    safeRelease('boot', ['agy-boot-seq-overlay']);
    safeRelease('reveal', ['agy-sketch-reveal']);
    safeRelease('studio', ['agy-custom-theme-modal-backdrop']);
    safeRelease('palette', ['agy-quick-palette-backdrop', 'agy-shortcut-sheet-backdrop']);
    safeRelease('inspect', ['agy-wide-inspector', 'agy-chat-finder', 'agy-img-lightbox']);
    if (document.documentElement?.dataset.agyRedact !== '1') {
      safeRelease('extras', ['agy-filmstrip-bar', 'agy-prompt-menu', 'agy-sel-toolbar']);
    }
    safeRelease('tools', ['agy-scratch-drawer']);
    const curDietSt = getState();
    if (!curDietSt.jarvisMode && typeof window.__AGY_JARVIS_REAP_PARKED__ === 'function') {
      try { window.__AGY_JARVIS_REAP_PARKED__(); released.push('jarvis-parked'); } catch (e) {}
    }
    if (typeof window.__AGY_PET_STOP_ARCS__ === 'function') {
      try { window.__AGY_PET_STOP_ARCS__(); } catch (e) {}
    }
    if (curDietSt.composerPet === false && !$id('agy-composer-pet')) {
      window.__AGY_PET_INST__ = null;
      releaseOneShotModule('pet');
      released.push('pet');
    }
    const taskRunning = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    if (!taskRunning && (!curDietSt.ambientSound || curDietSt.ambientSound === 'off') && !$id('agy-sys-inspector')) {
      window.__AGY_AMBIENT_INST__ = null;
      releaseOneShotModule('ambient');
      released.push('ambient');
    }
    if (!taskRunning) {
      window.__AGY_VOICE_CUE_CACHE__ = null;
      if (window.__AGY_SFX_CTX__ && window.__AGY_SFX_CTX__.state !== 'running') {
        try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
        window.__AGY_SFX_CTX__ = null;
        window.__AGY_SFX_BUS__ = null;
      }
    }
    if (typeof window.__AGY_JARVIS_ARC_AUDIO_STOP__ === 'function') {
      try { window.__AGY_JARVIS_ARC_AUDIO_STOP__(true); } catch (e) {}
    }
    ['agy-sel-toolbar', 'agy-rp-tip'].forEach((id) => {
      const n = $id(id);
      if (n) n.remove();
    });
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (base) {
      const hdrs = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
      fetch(`${base}/trim_ram`, { method: 'POST', headers: hdrs }).catch(() => {});
    }
    return { ok: true, reason: (opts && opts.reason) || 'idle', released };
  }
  window.__AGY_RUN_IDLE_DIET__ = runIdleSelfDiet;
  function scheduleIdleSelfDiet(delayMs = 180000) {
    cancelIdleSelfDiet();
    const ms = Math.max(15000, Number(delayMs) || 180000);
    window.__AGY_IDLE_DIET_TIMER__ = setTimeout(() => {
      window.__AGY_IDLE_DIET_TIMER__ = 0;
      if (!document.hidden && !window.__AGY_WIN_BLURRED__) return;
      runIdleSelfDiet({ reason: 'idle_bg' });
    }, ms);
  }

  function showQuickToast(text) {
    if (!document.body) return;
    let el = $id('agy-quick-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'agy-quick-toast';
      document.body.appendChild(el);
    }
    const s = String(text || '');
    const kind = /🌡|Pin\s+\d|Low Power|lỗi|error|cần ít nhất|warn/i.test(s)
      ? 'warn'
      : (/✓|BẬT|ONLINE|Đã lưu|Đã copy|Đổi cảnh/i.test(s) ? 'ok' : 'info');
    el.dataset.agyToastKind = kind;
    el.textContent = s;
    el.classList.remove('agy-toast-show');
    void el.offsetWidth;
    el.classList.add('agy-toast-show');
    if (window.__AGY_TOAST_TIMER__) clearTimeout(window.__AGY_TOAST_TIMER__);
    window.__AGY_TOAST_TIMER__ = setTimeout(() => {
      el.classList.remove('agy-toast-show');
      window.__AGY_TOAST_TIMER__ = 0;
    }, 1850);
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
      customGreetings: readCustomGreetings(init),
      userAvatar: ls('user_avatar') ?? init.userAvatar ?? '',
      agentAvatar: ls('agent_avatar') ?? init.agentAvatar ?? '',
      uiPalette: (rawPal in UI_PALETTE_DEFS) ? rawPal : 'auto',
      adaptiveHex: ls('adaptive_hex') ?? init.adaptiveHex ?? '',
      customAccentHex: ls('custom_accent') ?? init.customAccentHex ?? '',
      bgPos: ls('bg_pos') || init.bgPos || 'auto',
      codeFont: (rawFont in CODE_FONTS) ? rawFont : 'default',
      greetingFont: ['stark', 'editorial', 'geometric', 'hud_mono'].includes(rawGF) ? rawGF : 'stark',
      mediaProfiles: rdJson(SK('media_profiles'), init.mediaProfiles, false),
      savedProfiles: rdJson(SK('saved_profiles'), init.savedProfiles, true),
      chatWidth: (rawCW in CHAT_WIDTHS) ? rawCW : 'default',
      customCss: String(ls('custom_css') ?? init.customCss ?? '').slice(0, 16384),
      bootOperator: String(ls('boot_operator') ?? init.bootOperator ?? 'MINH').trim().slice(0, 20) || 'MINH',
      msgSpacing: ['compact', 'normal', 'relaxed'].includes(rawSp) ? rawSp : 'normal',
      ambientSound: ['off', 'starship', 'rain', 'brown', 'wind'].includes(ls('ambient_sound') || init.ambientSound) ? (ls('ambient_sound') || init.ambientSound) : 'off',
      jarvisStyle: normalizeJarvisStyle(ls('jarvis_style') || init.jarvisStyle),
      jarvisCore: ['sphere', 'reactor'].includes(ls('jarvis_core') || init.jarvisCore) ? (ls('jarvis_core') || init.jarvisCore) : 'sphere',
      jarvisEnergy: ['calm', 'normal', 'overdrive'].includes(ls('jarvis_energy') || init.jarvisEnergy) ? (ls('jarvis_energy') || init.jarvisEnergy) : 'normal',
      jarvisGlow: ['subtle', 'normal', 'vivid'].includes(ls('jarvis_glow') || init.jarvisGlow) ? (ls('jarvis_glow') || init.jarvisGlow) : 'normal',
      jarvisHud: ['stealth', 'tactical', 'full'].includes(ls('jarvis_hud') || init.jarvisHud) ? (ls('jarvis_hud') || init.jarvisHud) : 'tactical',
      jarvisIgnition: ['v4', 'v1', 'off'].includes(ls('jarvis_ignition') || init.jarvisIgnition) ? (ls('jarvis_ignition') || init.jarvisIgnition) : 'v4',
      jarvisArcSfxScope: ['all', 'active'].includes(ls('jarvis_arc_sfx_scope') || init.jarvisArcSfxScope) ? (ls('jarvis_arc_sfx_scope') || init.jarvisArcSfxScope) : 'all'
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
    const videoEl = $id('agy-live-bg-video');
    if (!layer || !mediaWrap) return;

    const isVideoMode = st.wpMode === 'video';
    if (!st.wpEnabled || st.focusMode || (st.jarvisMode && st.jarvisBackdrop)) {
      const oldRc = $id('agy-sketch-reveal-canvas');
      if (oldRc) oldRc.remove();
      if (!st.wpEnabled || st.focusMode) layer.classList.add('agy-bg-hidden');
      return;
    }

    if (instant || !st.sketchReveal) {
      const oldRc = $id('agy-sketch-reveal-canvas');
      if (oldRc) oldRc.remove();
      mediaWrap.style.webkitMaskImage = 'none';
      mediaWrap.style.maskImage = 'none';
      layer.style.background = 'transparent';
      if (isVideoMode && videoEl && videoEl.getAttribute('data-src')) {
        layer.classList.remove('agy-bg-hidden');
        if (videoEl.paused && videoEl.src && !document.hidden && !st.videoPaused && !isVideoBatteryBlocked(st) && !isVideoWindowBlocked(st)) {
          videoEl.play().catch(() => {});
        }
      } else {
        layer.classList.add('agy-bg-hidden');
      }
      return;
    }

    // P16: Create sketch reveal canvas lazily only when reveal actually runs (0 idle compositor layers!)
    if (!$id('agy-sketch-reveal-canvas')) {
      const rc = document.createElement('canvas');
      rc.id = 'agy-sketch-reveal-canvas';
      rc.width = 0;
      rc.height = 0;
      rc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;display:none;';
      layer.appendChild(rc);
    }

    loadLazyModule('reveal')
      .then((fn) => { if (typeof fn === 'function') fn(window.__AGY_INTERNAL__, false); })
      .catch(() => triggerSketchBloomReveal(true));
  }
  window.__ANTIGRAVITY_REPLAY_REVEAL__ = () => triggerSketchBloomReveal(false);

  function holdHomeStage() {
    if (window.__AGY_STAGE_T__) { clearTimeout(window.__AGY_STAGE_T__); window.__AGY_STAGE_T__ = 0; }
    if (window.__AGY_GREET_T__) { clearTimeout(window.__AGY_GREET_T__); window.__AGY_GREET_T__ = 0; }
    const root = document.documentElement;
    if (root) {
      root.dataset.agyStageHold = '1';
      root.dataset.agyGreetHold = '1';
    }
    const sh = findActiveShell();
    if (sh) sh.dataset.agyStageHold = '1';
    window.__AGY_STAGE_SAFE__ && clearTimeout(window.__AGY_STAGE_SAFE__);
    window.__AGY_STAGE_SAFE__ = setTimeout(() => releaseHomeStage(false), 4800);
  }
  function releaseHomeStage(stagger = true) {
    if (window.__AGY_STAGE_T__) { clearTimeout(window.__AGY_STAGE_T__); window.__AGY_STAGE_T__ = 0; }
    if (window.__AGY_GREET_T__) { clearTimeout(window.__AGY_GREET_T__); window.__AGY_GREET_T__ = 0; }
    if (window.__AGY_STAGE_SAFE__) { clearTimeout(window.__AGY_STAGE_SAFE__); window.__AGY_STAGE_SAFE__ = 0; }
    const root = document.documentElement;
    if (root) delete root.dataset.agyStageHold;
    const sh = findActiveShell();
    if (sh) delete sh.dataset.agyStageHold;
    if (typeof window.__AGY_REPLAY_CLOCK__ === 'function') {
      try { window.__AGY_REPLAY_CLOCK__(stagger); } catch (e) {}
    }
    const unveilGreeting = () => {
      if (document.documentElement) delete document.documentElement.dataset.agyGreetHold;
      syncEmptyGreeting(undefined, true);
    };
    if (stagger) {
      window.__AGY_GREET_T__ = setTimeout(() => { window.__AGY_GREET_T__ = 0; unveilGreeting(); }, 260);
    } else {
      unveilGreeting();
    }
  }
  window.__AGY_RELEASE_HOME_STAGE__ = releaseHomeStage;

  function triggerPostBootJarvisIgnition(st, delayMs = 260) {
    if (!st || !st.jarvisMode || st.jarvisIgnition === 'off') {
      if (typeof window.__AGY_JARVIS_DISARM__ === 'function') {
        try { window.__AGY_JARVIS_DISARM__(); } catch (e) {}
      }
      return;
    }
    const nowTs = Date.now();
    if (nowTs - (window.__AGY_JARVIS_LAST_IGNITE_TS__ || 0) < 1200) return;
    window.__AGY_JARVIS_LAST_IGNITE_TS__ = nowTs;
    const mode = st.jarvisIgnition === 'v1' ? 'v1' : 'v4';
    let tries = 0;
    const attempt = () => {
      const cur = getState();
      if (!cur.jarvisMode || cur.jarvisIgnition === 'off') {
        if (typeof window.__AGY_JARVIS_DISARM__ === 'function') {
          try { window.__AGY_JARVIS_DISARM__(); } catch (e) {}
        }
        return;
      }
      if (typeof window.__AGY_JARVIS_IGNITE__ === 'function' && (window.__AGY_JARVIS_WORKER_ACTIVE__ || tries >= 4)) {
        window.__AGY_JARVIS_IGNITE__(mode);
        return;
      }
      if (++tries < 25) setTimeout(attempt, 100);
    };
    setTimeout(attempt, delayMs);
  }

  function scheduleRevealWhenReady(allowInstant = false) {
    window.__AGY_BOOT_FINISHED__ = true;
    const shell = findActiveShell();
    if (shell) {
      const liveLayer = $id('agy-live-bg-layer');
      if (!liveLayer || liveLayer.tagName !== 'AGY-LIVE-BG' || liveLayer.parentElement !== shell) applyTheme();
    }
    const st = getState();
    const jarvisWillIgnite = Boolean(st.jarvisMode && !allowInstant && st.jarvisIgnition !== 'off');
    const shouldInstant = allowInstant || !st.sketchReveal || jarvisWillIgnite;
    const finishReveal = (instant) => {
      window.__AGY_REVEAL_DONE_ONCE__ = true;
      triggerSketchBloomReveal(instant);
      if (st.jarvisMode && st.jarvisIgnition !== 'off') {
        triggerPostBootJarvisIgnition(st, allowInstant ? 60 : 280);
      } else if (typeof window.__AGY_JARVIS_DISARM__ === 'function') {
        try { window.__AGY_JARVIS_DISARM__(); } catch (e) {}
      }
    };
    if (shouldInstant) {
      finishReveal(true);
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
        finishReveal(false);
      };
      vidEl.addEventListener('loadeddata', fire, { once: true });
      setTimeout(fire, 650);
    } else if (!isVideoMode && imgEl && imgEl.getAttribute('data-src') && !imgEl.complete) {
      let fired = false;
      const fire = () => {
        if (fired) return;
        fired = true;
        finishReveal(false);
      };
      imgEl.addEventListener('load', fire, { once: true });
      setTimeout(fire, 500);
    } else {
      finishReveal(false);
    }
  }

  function cleanupOutgoingVideo() {
    if (window.__AGY_SWAP_TIMER__) {
      clearTimeout(window.__AGY_SWAP_TIMER__);
      window.__AGY_SWAP_TIMER__ = 0;
    }
    const out = $id('agy-live-bg-video-outgoing');
    if (out) {
      try {
        out.pause();
        out.removeAttribute('src');
        out.removeAttribute('data-src');
        out.removeAttribute('poster');
        out.load();
      } catch (e) {}
      out.remove();
    }
  }

  function releaseVideoDecoder(videoEl) {
    cleanupOutgoingVideo();
    const xf = $id('agy-video-xfade');
    if (xf) {
      xf.width = 0;
      xf.height = 0;
      xf.remove();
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
      releaseVideoDecoder($id('agy-live-bg-video'));
      const idleRc = $id('agy-sketch-reveal-canvas');
      if (idleRc) idleRc.remove();
      if (layer) layer.classList.add('agy-bg-hidden');
      return;
    }

    // P16 + Q5: Release 4K VideoToolbox decoder after crossfade settles while hiding compositor layer on frame 0
    if (window.__AGY_VIDEO_RELEASE_T__) {
      clearTimeout(window.__AGY_VIDEO_RELEASE_T__);
      window.__AGY_VIDEO_RELEASE_T__ = 0;
    }
    if (st.jarvisMode && st.jarvisBackdrop) {
      const mw = $id('agy-live-media-wrap');
      const curVid = $id('agy-live-bg-video');
      const finishRelease = () => {
        releaseVideoDecoder($id('agy-live-bg-video'));
        const idleImg = $id('agy-live-bg-img');
        if (idleImg && (idleImg.getAttribute('src') || idleImg.style.display !== 'none')) {
          idleImg.onerror = null;
          idleImg.removeAttribute('src');
          idleImg.style.display = 'none';
        }
        const idleRc = $id('agy-sketch-reveal-canvas');
        if (idleRc) idleRc.remove();
        const mwNow = $id('agy-live-media-wrap');
        if (mwNow) mwNow.style.display = 'none';
      };
      if (mw && mw.style.display !== 'none' && curVid && curVid.readyState >= 2 && curVid.videoWidth > 0) {
        if (!curVid.paused) {
          try { curVid.pause(); } catch (e) {}
        }
        mw.style.display = 'none';
        window.__AGY_VIDEO_RELEASE_T__ = setTimeout(() => {
          window.__AGY_VIDEO_RELEASE_T__ = 0;
          const stNow = getState();
          if (!stNow.jarvisMode || !stNow.jarvisBackdrop) return;
          finishRelease();
        }, 420);
      } else {
        finishRelease();
      }
      if (layer) layer.classList.remove('agy-bg-hidden');
      return;
    }

    if (!layer) {
      layer = document.createElement('agy-live-bg');
      layer.id = 'agy-live-bg-layer';
      layer.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;overflow:hidden;background:transparent;';
      layer.innerHTML = `
        <div id="agy-live-media-wrap" style="position:absolute;inset:0;overflow:hidden;">
          <video id="agy-live-bg-video" muted loop playsinline preload="metadata" disablepictureinpicture disableremoteplayback style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;opacity:0;transition:opacity 0.3s ease;"></video>
          <img id="agy-live-bg-img" alt="" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;" />
          <div id="agy-live-scrim" style="position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity 0.25s ease,background 0.28s ease;"></div>
        </div>
      `;
      shell.insertBefore(layer, shell.firstChild);
    }

    const xfIdle = $id('agy-video-xfade');
    if (xfIdle && xfIdle.style.opacity === '0' && !xfIdle.dataset.agyXfActive) {
      xfIdle.width = 0;
      xfIdle.height = 0;
      xfIdle.remove();
    }

    let mediaWrap = $id('agy-live-media-wrap');
    if (!mediaWrap) {
      mediaWrap = document.createElement('div');
      mediaWrap.id = 'agy-live-media-wrap';
      mediaWrap.style.cssText = 'position:absolute;inset:0;overflow:hidden;';
      mediaWrap.innerHTML = `
        <video id="agy-live-bg-video" muted loop playsinline preload="metadata" disablepictureinpicture disableremoteplayback style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;opacity:0;transition:opacity 0.3s ease;"></video>
        <img id="agy-live-bg-img" alt="" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;" />
        <div id="agy-live-scrim" style="position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity 0.25s ease,background 0.28s ease;"></div>
      `;
      layer.appendChild(mediaWrap);
    }
    mediaWrap.style.display = '';
    let videoEl = $id('agy-live-bg-video');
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

    const zoomScale = Math.max(100, Math.min(130, Number(st.bgZoom) || 100)) / 100;
    const scaleTf = zoomScale > 1.001 ? `scale(${zoomScale.toFixed(3)})` : 'none';
    const vCon = Math.max(80, Math.min(130, Number(st.videoContrast) || 100));
    const dnVid = getDayNightProfile(st);
    const vSat = Math.max(50, Math.min(130, (Number(st.videoSaturate) || 100) + dnVid.satDelta));
    const vFilter = (vCon !== 100 || vSat !== 100) ? `contrast(${vCon}%) saturate(${vSat}%)` : 'none';
    const pausedEffective = Boolean(st.videoPaused || isVideoBatteryBlocked(st) || isVideoWindowBlocked(st));
    const configureVideoEl = (v) => {
      if (!v) return;
      v.muted = true;
      v.autoplay = false;
      v.preload = 'metadata';
      v.disablePictureInPicture = true;
      v.disableRemotePlayback = true;
      v.style.objectPosition = bgPosition || 'center center';
      v.style.transformOrigin = bgPosition || 'center center';
      v.style.transform = scaleTf;
      v.style.filter = vFilter;
      v.defaultPlaybackRate = 1.0;
      if (Math.abs((v.playbackRate || 1) - 1.0) > 0.01) {
        try { v.playbackRate = 1.0; } catch (e) {}
      }
      if (st.smoothLoop) {
        if (!v.ontimeupdate) {
          v.ontimeupdate = () => {
            if (!v.duration || v.duration < 2.5) return;
            const rem = v.duration - v.currentTime;
            if (rem <= 0.42 && !v.dataset.agyLoopDim) {
              v.dataset.agyLoopDim = '1';
              v.style.opacity = '0.28';
            } else if (v.currentTime < 0.45 && rem > 0.6 && v.dataset.agyLoopDim) {
              delete v.dataset.agyLoopDim;
              v.style.opacity = '1';
            }
          };
        }
      } else {
        if (v.ontimeupdate) v.ontimeupdate = null;
        if (v.dataset.agyLoopDim) {
          delete v.dataset.agyLoopDim;
          v.style.opacity = '1';
        }
      }
    };
    configureVideoEl(videoEl);
    if (imgEl) {
      imgEl.style.objectPosition = bgPosition || 'center center';
      imgEl.style.transformOrigin = bgPosition || 'center center';
      imgEl.style.transform = scaleTf;
    }

    if (isVideoMode && wpVideoUrl) {
      layer.classList.remove('agy-bg-hidden');
      const switchingVid = Boolean(videoEl && videoEl.getAttribute('data-src') !== wpVideoUrl);
      const prevPosterUrl = videoEl ? (videoEl.getAttribute('poster') || '') : '';
      const prevImgReady = Boolean(switchingVid && imgEl && imgEl.style.display !== 'none' && imgEl.complete && imgEl.naturalWidth > 0);
      let usedDoubleBuffer = false;
      if (switchingVid && videoEl && mediaWrap && videoEl.readyState >= 2 && videoEl.videoWidth > 0 && videoEl.style.display !== 'none') {
        // True Double-Buffer A/B Swap: keep outgoing video alive underneath while incoming 4K HEVC decodes
        cleanupOutgoingVideo();
        const outgoing = videoEl;
        outgoing.id = 'agy-live-bg-video-outgoing';
        outgoing.ontimeupdate = null;
        outgoing.onloadeddata = null;
        outgoing.onplaying = null;
        outgoing.onerror = null;
        outgoing.style.zIndex = '0';
        outgoing.style.transition = 'none';
        outgoing.style.opacity = '1';

        const incoming = document.createElement('video');
        incoming.id = 'agy-live-bg-video';
        incoming.muted = true;
        incoming.loop = true;
        incoming.playsInline = true;
        incoming.preload = 'metadata';
        incoming.disablePictureInPicture = true;
        incoming.disableRemotePlayback = true;
        incoming.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;z-index:1;opacity:0;transition:opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1);';
        mediaWrap.insertBefore(incoming, outgoing.nextSibling);
        videoEl = incoming;
        configureVideoEl(videoEl);
        usedDoubleBuffer = true;
        if (scrimEl) scrimEl.style.opacity = '1';
      } else if (switchingVid && videoEl) {
        cleanupOutgoingVideo();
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
          let captured = false;
          const snapEl = prevImgReady ? imgEl : null;
          if (snapEl) {
            try {
              const sw = snapEl.naturalWidth;
              const sh = snapEl.naturalHeight;
              const fw = Math.min(960, sw);
              const fh = Math.max(180, Math.round(fw * (sh / Math.max(1, sw))));
              xf.width = fw;
              xf.height = fh;
              const xctx = xf.getContext('2d');
              if (xctx) {
                xctx.drawImage(snapEl, 0, 0, fw, fh);
                xf.style.backgroundImage = '';
                captured = true;
              }
            } catch (e) {}
          }
          if (!captured) {
            const fbUrl = prevPosterUrl || (prevImgReady ? imgEl.currentSrc || imgEl.getAttribute('src') || '' : '');
            if (fbUrl) {
              xf.width = 0;
              xf.height = 0;
              xf.style.backgroundImage = `url("${sanitizeCssUrl(fbUrl)}")`;
              xf.style.backgroundSize = 'cover';
              xf.style.backgroundPosition = videoEl.style.objectPosition || bgPosition || 'center center';
              xf.style.backgroundRepeat = 'no-repeat';
              captured = true;
            }
          }
          if (captured) {
            xf.style.objectPosition = videoEl.style.objectPosition || bgPosition || 'center center';
            xf.style.transformOrigin = videoEl.style.transformOrigin || bgPosition || 'center center';
            xf.style.transform = videoEl.style.transform || scaleTf;
            xf.style.filter = vFilter;
            xf.style.transition = 'none';
            xf.style.opacity = '1';
            void xf.offsetWidth;
            xf.dataset.agyXfActive = '1';
            if (scrimEl) scrimEl.style.opacity = '1';
          }
        }
      }
      const mediaKey = canonicalMediaKey(wpVideoUrl);
      const mediaFile = mediaKey.startsWith('user_media/') ? mediaKey.slice('user_media/'.length) : '';
      const posterStem = mediaFile ? mediaFile.replace(/\.[^.\/]+$/, '').replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120) : '';
      const resolvedPosterUrl = (!st.customVideo && wpImageUrl)
        ? wpImageUrl
        : (posterStem ? resolveMediaUrl(`user_media/.posters/${encodeURIComponent(posterStem)}.webp`) : '');
      const xfNode = $id('agy-video-xfade');
      const hasXfadeNow = Boolean(xfNode && xfNode.dataset.agyXfActive === '1');
      if (imgEl && switchingVid && !usedDoubleBuffer && !hasXfadeNow && resolvedPosterUrl) {
        if (!/^(?:data|blob|file):/i.test(resolvedPosterUrl)) imgEl.crossOrigin = 'anonymous';
        else imgEl.removeAttribute('crossorigin');
        imgEl.style.objectPosition = bgPosition || 'center center';
        imgEl.style.transformOrigin = bgPosition || 'center center';
        imgEl.style.transform = scaleTf;
        imgEl.style.filter = vFilter;
        imgEl.style.zIndex = '0';
        imgEl.style.display = 'block';
        imgEl.style.opacity = '1';
        imgEl.onerror = () => { imgEl.style.display = 'none'; imgEl.removeAttribute('src'); };
        if (imgEl.getAttribute('data-src') !== resolvedPosterUrl) {
          imgEl.setAttribute('data-src', resolvedPosterUrl);
          imgEl.src = resolvedPosterUrl;
        }
      } else if (imgEl) {
        imgEl.onerror = null;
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
        if (resolvedPosterUrl) {
          videoEl.poster = resolvedPosterUrl;
        } else {
          videoEl.removeAttribute('poster');
        }
        const clearCrossfade = () => {
          if ($id('agy-live-bg-video-outgoing')) {
            if (window.__AGY_SWAP_TIMER__) clearTimeout(window.__AGY_SWAP_TIMER__);
            window.__AGY_SWAP_TIMER__ = setTimeout(() => {
              cleanupOutgoingVideo();
              if (videoEl && videoEl.isConnected) videoEl.style.zIndex = '0';
            }, 380);
          }
          const xf = $id('agy-video-xfade');
          if (!xf || xf.style.opacity === '0') return;
          delete xf.dataset.agyXfActive;
          if (window.__AGY_XFADE_TIMER__) { clearTimeout(window.__AGY_XFADE_TIMER__); window.__AGY_XFADE_TIMER__ = 0; }
          xf.style.transition = 'opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1)';
          xf.style.opacity = '0';
          window.__AGY_XFADE_TIMER__ = setTimeout(() => {
            xf.width = 0;
            xf.height = 0;
            xf.remove();
            window.__AGY_XFADE_TIMER__ = 0;
          }, 380);
        };
        let swapReadyDone = false;
        const markVideoReady = () => {
          if (swapReadyDone) return;
          swapReadyDone = true;
          videoEl.style.opacity = '1';
          if (scrimEl) scrimEl.style.opacity = '1';
          if (imgEl && imgEl.style.display !== 'none') {
            imgEl.onerror = null;
            imgEl.style.display = 'none';
            imgEl.removeAttribute('src');
            imgEl.removeAttribute('data-src');
          }
          clearCrossfade();
          try { videoEl.playbackRate = 1.0; } catch (e) {}
          if (pausedEffective && !videoEl.paused) {
            videoEl.pause();
          }
        };
        if (videoEl.readyState >= 2 && !switchingVid) {
          markVideoReady();
        }
        if (switchingVid) {
          const xf = $id('agy-video-xfade');
          const hasXfade = Boolean(xf && xf.dataset.agyXfActive === '1');
          if (usedDoubleBuffer) {
            if (window.__AGY_SWAP_TIMER__) clearTimeout(window.__AGY_SWAP_TIMER__);
            window.__AGY_SWAP_TIMER__ = setTimeout(() => {
              markVideoReady();
            }, 950);
          } else if (hasXfade) {
            if (window.__AGY_XFADE_TIMER__) clearTimeout(window.__AGY_XFADE_TIMER__);
            window.__AGY_XFADE_TIMER__ = setTimeout(clearCrossfade, 950);
          }
          videoEl.removeAttribute('data-fallback-tried');
          if (usedDoubleBuffer) {
            videoEl.style.opacity = '0';
          } else if (!hasXfade) {
            videoEl.style.opacity = '0';
            if (scrimEl) scrimEl.style.opacity = '0';
          } else {
            videoEl.style.opacity = '1';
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
          videoEl.onplaying = () => {
            if (typeof videoEl.requestVideoFrameCallback === 'function') {
              try { videoEl.requestVideoFrameCallback(markVideoReady); return; } catch (e) {}
            }
            markVideoReady();
          };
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
          if (pausedEffective && usedDoubleBuffer) {
            videoEl.preload = 'auto';
          }
          const startVideoLoad = () => {
            if (!videoEl || !videoEl.isConnected) return;
            videoEl.src = wpVideoUrl;
            videoEl.load();
            if (pausedEffective && !usedDoubleBuffer) {
              markVideoReady();
            } else if (!pausedEffective && !document.hidden) {
              delete videoEl.dataset.agyPausedByHidden;
              videoEl.play().catch(() => {});
            } else {
              videoEl.dataset.agyPausedByHidden = '1';
            }
          };
          if (window.__AGY_VID_START_RAF__) {
            cancelAnimationFrame(window.__AGY_VID_START_RAF__);
            window.__AGY_VID_START_RAF__ = 0;
          }
          if (window.__AGY_MODE_MORPH_T__) {
            window.__AGY_VID_START_RAF__ = requestAnimationFrame(() => {
              window.__AGY_VID_START_RAF__ = 0;
              startVideoLoad();
            });
          } else {
            startVideoLoad();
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
      const useJarvisCanvas = Boolean(st.jarvisMode && st.jarvisBackdrop);
      if (useJarvisCanvas) {
        if (videoEl && videoEl.style.filter) videoEl.style.filter = '';
        if (imgEl) {
          imgEl.style.display = 'none';
          if (imgEl.style.filter) imgEl.style.filter = '';
        }
        layer.classList.remove('agy-bg-hidden');
      } else {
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
    if (window.__AGY_BOOT_UI_RAF__) {
      cancelAnimationFrame(window.__AGY_BOOT_UI_RAF__);
      window.__AGY_BOOT_UI_RAF__ = 0;
    }
    if (window.__AGY_BOOT_WORKER__) {
      try { window.__AGY_BOOT_WORKER__.terminate(); } catch (e) {}
      window.__AGY_BOOT_WORKER__ = null;
    }
    if (window.__AGY_BOOT_WORKER_URL__) {
      try { URL.revokeObjectURL(window.__AGY_BOOT_WORKER_URL__); } catch (e) {}
      window.__AGY_BOOT_WORKER_URL__ = '';
    }
    if (window.__AGY_BOOT_VOICE_SRC__) {
      try { window.__AGY_BOOT_VOICE_SRC__.stop(); } catch (e) {}
      window.__AGY_BOOT_VOICE_SRC__ = null;
    }
    if (window.__AGY_BOOT_KEYDOWN__) {
      window.removeEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
      window.__AGY_BOOT_KEYDOWN__ = null;
    }
  }

  function setBootBgPaused(paused) {
    window.__AGY_BOOT_ACTIVE__ = Boolean(paused);
    const vid = $id('agy-live-bg-video');
    if (vid) {
      if (paused) {
        try { if (!vid.paused) vid.pause(); } catch (e) {}
      } else {
        const st = getState();
        if (!st.videoPaused && !document.hidden && !window.__AGY_WIN_BLURRED__ && !isVideoBatteryBlocked(st)) {
          try { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
        }
      }
    }
    if (typeof window.__AGY_JARVIS_SET_PAUSED__ === 'function') {
      try { window.__AGY_JARVIS_SET_PAUSED__(Boolean(paused)); } catch (e) {}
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
    setBootBgPaused(false);
  }

  function mountBootSequence(forceReplay = false, modeOverride = '') {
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
          const run = () => fn(window.__AGY_INTERNAL__, forceReplay, modeOverride);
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

  function triggerThemeCrossfade(modeKind = 'soft') {
    if (!document.body || document.hidden) return;
    const isModeMorph = modeKind === 'to-jarvis' || modeKind === 'to-normal';
    if (document.documentElement && isModeMorph) {
      document.documentElement.dataset.agyModeMorph = '1';
      if (window.__AGY_MODE_MORPH_T__) clearTimeout(window.__AGY_MODE_MORPH_T__);
      window.__AGY_MODE_MORPH_T__ = setTimeout(() => {
        window.__AGY_MODE_MORPH_T__ = 0;
        if (document.documentElement) delete document.documentElement.dataset.agyModeMorph;
      }, 560);
    }
    let veil = $id('agy-theme-xfade');
    if (!veil) {
      veil = document.createElement('div');
      veil.id = 'agy-theme-xfade';
      document.body.appendChild(veil);
    }
    const c = window.__AGY_MB_CENTER__;
    const xfX = c ? c.x : Math.round((window.innerWidth || 1280) * 0.58);
    const xfY = c ? c.y : Math.round((window.innerHeight || 800) * 0.50);
    veil.style.setProperty('--agy-xf-x', `${xfX}px`);
    veil.style.setProperty('--agy-xf-y', `${xfY}px`);
    veil.dataset.agyMorph = modeKind;
    if (window.__AGY_THEME_XFADE_T__) {
      clearTimeout(window.__AGY_THEME_XFADE_T__);
      window.__AGY_THEME_XFADE_T__ = 0;
    }
    veil.classList.remove('agy-xf-run');
    if (window.__AGY_XFADE_RAF__) cancelAnimationFrame(window.__AGY_XFADE_RAF__);
    window.__AGY_XFADE_RAF__ = requestAnimationFrame(() => {
      window.__AGY_XFADE_RAF__ = 0;
      if (veil && veil.isConnected) veil.classList.add('agy-xf-run');
    });
    window.__AGY_THEME_XFADE_T__ = setTimeout(() => {
      window.__AGY_THEME_XFADE_T__ = 0;
      if (veil && veil.parentNode) veil.remove();
    }, isModeMorph ? 600 : 320);
  }

  function resolveComposerStyle(style, bubbleTheme, mainGlow, bubbleGlow, glowFactor, darkAccentHex, darkAccentRgb) {
    const fg = (a) => scaleColorAlpha(`rgba(${darkAccentRgb},${a})`, Math.max(0.25, glowFactor));
    const map = {
      obsidian_glass: [
        'linear-gradient(165deg,rgba(10,14,23,0.90),rgba(5,7,13,0.95))',
        `linear-gradient(180deg,rgba(255,255,255,0.28),rgba(${darkAccentRgb},0.18) 14%,rgba(255,255,255,0.06))`,
        '1.5px', `0 12px 34px rgba(0,0,0,0.74),0 0 14px ${scaleColorAlpha(mainGlow, 0.45)}`,
        `.surface-composer:focus-within{background:linear-gradient(180deg,rgba(255,255,255,0.42),rgba(${darkAccentRgb},0.52) 20%,rgba(${darkAccentRgb},0.16))!important;box-shadow:0 16px 40px rgba(0,0,0,0.82),0 0 18px ${fg(0.28)}!important;}`,
        '1px solid rgba(255,255,255,0.09)'
      ],
      pitch_stealth: [
        'linear-gradient(160deg,rgba(7,9,14,0.91),rgba(4,6,10,0.96))', 'linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))',
        '1px', '0 4px 18px rgba(0,0,0,0.55)',
        `.surface-composer:focus-within{background:rgba(${darkAccentRgb},0.38)!important;box-shadow:0 6px 24px rgba(0,0,0,0.7),0 0 12px ${fg(0.22)}!important;}`,
        '1px solid rgba(255,255,255,0.05)'
      ],
      smoked_float: [
        'linear-gradient(160deg,rgba(9,12,18,0.88),rgba(5,7,12,0.94))', 'linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.05))',
        '1.5px', `0 14px 36px rgba(0,0,0,0.72),0 0 10px ${scaleColorAlpha(mainGlow, 0.5)}`,
        `.surface-composer:focus-within{box-shadow:0 16px 40px rgba(0,0,0,0.8),0 0 14px ${scaleColorAlpha(`rgba(${darkAccentRgb},0.20)`, glowFactor)}!important;}`,
        '1px solid rgba(255,255,255,0.09)'
      ],
      gothic_slate: [
        'linear-gradient(145deg,rgba(11,14,21,0.90),rgba(6,8,13,0.95))', 'linear-gradient(135deg,rgba(148,163,184,0.46),rgba(51,65,85,0.22) 50%,rgba(203,213,225,0.34))',
        '1.5px', `0 8px 26px rgba(0,0,0,0.65),0 0 10px ${scaleColorAlpha(mainGlow, 0.45)}`, '', '1px solid rgba(148,163,184,0.12)'
      ],
      accent_bar: [
        'linear-gradient(160deg,rgba(8,10,15,0.90),rgba(5,7,11,0.95))', `linear-gradient(180deg,rgba(${darkAccentRgb},0.72),rgba(255,255,255,0.09) 6%,rgba(255,255,255,0.07))`,
        '2px 1px 1px 1px', `0 8px 24px rgba(0,0,0,0.62),0 0 12px ${scaleColorAlpha(mainGlow, 0.55)}`,
        `.surface-composer:focus-within{background:linear-gradient(180deg,${darkAccentHex},rgba(${darkAccentRgb},0.24) 8%,rgba(255,255,255,0.12))!important;}`,
        '1px solid rgba(255,255,255,0.05)'
      ],
      double_gold: [
        'linear-gradient(145deg,rgba(44,28,20,0.90),rgba(24,15,12,0.92))', 'linear-gradient(135deg,#f59e0b,rgba(217,119,6,0.35) 50%,#fbbf24)',
        '1.5px', `0 6px 24px rgba(0,0,0,0.5),0 0 14px ${bubbleGlow}`, '', bubbleTheme.innerBorder || '1px solid rgba(255,255,255,0.07)'
      ]
    };
    return map[style] || [
      style === 'glass' ? (bubbleTheme.inputGlassBg || 'rgba(14,11,12,0.90)') : (bubbleTheme.inputCardBg || 'rgba(28,19,16,0.88)'),
      bubbleTheme.frameBg, '1.5px', `0 6px 24px rgba(0,0,0,0.5),0 0 14px ${bubbleGlow}`, '', bubbleTheme.innerBorder || '1px solid rgba(255,255,255,0.07)'
    ];
  }

  function applyTheme(overrides = {}, opts = {}) {
    const previewOnly = Boolean(opts.previewOnly);
    const prevState = getState();
    const jarvisChanged = overrides.jarvisMode !== undefined && Boolean(overrides.jarvisMode) !== Boolean(prevState.jarvisMode);
    const wantXfade = Boolean(
      !previewOnly && (jarvisChanged || opts.crossfade || (!opts.debounceSave && !opts.skipSave && (
        overrides.uiPalette !== undefined || overrides.themeName !== undefined || overrides.customWp !== undefined || overrides.focusMode !== undefined
      )))
    );
    const st = { ...prevState, ...overrides };
    if (!previewOnly) {
      try {
        if (overrides.themeName !== undefined && st.themeName !== prevState.themeName) localStorage.setItem(SK('theme'), st.themeName);
        if (overrides.bubbleName !== undefined && st.bubbleName !== prevState.bubbleName) localStorage.setItem(SK('bubble'), st.bubbleName);
        if (overrides.inputStyle !== undefined && st.inputStyle !== prevState.inputStyle) localStorage.setItem(SK('input'), st.inputStyle);
        if (overrides.dimming !== undefined && st.dimming !== prevState.dimming) localStorage.setItem(SK('dimming'), String(st.dimming));
        if (overrides.wpEnabled !== undefined && st.wpEnabled !== prevState.wpEnabled) localStorage.setItem(SK('wp_enabled'), String(st.wpEnabled));
        if (overrides.wpMode !== undefined && st.wpMode !== prevState.wpMode) localStorage.setItem(SK('wp_mode'), st.wpMode);
        for (let i = 0; i < OVERRIDE_KEYS.length; i++) {
          const [field, keyName, isJson] = OVERRIDE_KEYS[i];
          if (overrides[field] !== undefined) {
            const valStr = isJson ? JSON.stringify(st[field]) : String(st[field]);
            const prevStr = isJson ? JSON.stringify(prevState[field]) : String(prevState[field]);
            if (valStr !== prevStr) localStorage.setItem(SK(keyName), valStr);
          }
        }
      } catch (e) {}
      window.__AGY_STATE_CACHE__ = st;
      if (wantXfade) triggerThemeCrossfade(jarvisChanged ? (st.jarvisMode ? 'to-jarvis' : 'to-normal') : 'soft');

      if (!opts.skipSave) {
        persistThemeConfig(st, Boolean(opts.debounceSave));
      }

      if ((overrides.masterMute !== undefined || overrides.bootSfx !== undefined || overrides.jarvisArcSfx !== undefined || overrides.jarvisArcSfxVol !== undefined || overrides.jarvisArcSfxScope !== undefined || overrides.jarvisArcs !== undefined) && typeof window.__AGY_JARVIS_SYNC_ARC_AUDIO__ === 'function') {
        window.__AGY_JARVIS_SYNC_ARC_AUDIO__(st);
      }

      // P10: Zero-recalc fast path when switching J.A.R.V.I.S. palette / core / energy / chroma while already in J.A.R.V.I.S. mode!
      const ovKeys = Object.keys(overrides);
      const fastJarvisOnly = Boolean(
        !jarvisChanged && st.jarvisMode && ovKeys.length > 0 &&
        ovKeys.every((k) => k === 'jarvisStyle' || k === 'jarvisCore' || k === 'jarvisEnergy' || k === 'jarvisChroma' || k === 'jarvisGlow' || k === 'jarvisHud' || k === 'jarvisArcs' || k === 'jarvisArcSfx' || k === 'jarvisArcSfxVol' || k === 'jarvisArcSfxScope' || k === 'eyeCareAmber') &&
        typeof window.__AGY_JARVIS_FAST_UPDATE__ === 'function'
      );
      if (fastJarvisOnly) {
        window.__AGY_JARVIS_FAST_UPDATE__(st);
        if (window.__AGY_J_STYLE_RAF__) cancelAnimationFrame(window.__AGY_J_STYLE_RAF__);
        window.__AGY_J_STYLE_RAF__ = requestAnimationFrame(() => {
          window.__AGY_J_STYLE_RAF__ = 0;
          if (document.documentElement) {
            const nextStyle = normalizeJarvisStyle(st.jarvisStyle);
            if (document.documentElement.dataset.agyJarvisStyle !== nextStyle) {
              document.documentElement.dataset.agyJarvisStyle = nextStyle;
            }
            const nextGlow = (st.jarvisGlow === 'subtle' || st.jarvisGlow === 'vivid') ? st.jarvisGlow : '';
            if (nextGlow) {
              if (document.documentElement.dataset.agyJarvisGlow !== nextGlow) {
                document.documentElement.dataset.agyJarvisGlow = nextGlow;
              }
            } else if (document.documentElement.dataset.agyJarvisGlow) {
              delete document.documentElement.dataset.agyJarvisGlow;
            }
            const nextHud = (st.jarvisHud === 'stealth' || st.jarvisHud === 'full') ? st.jarvisHud : '';
            if (nextHud) {
              if (document.documentElement.dataset.agyJarvisHud !== nextHud) {
                document.documentElement.dataset.agyJarvisHud = nextHud;
              }
            } else if (document.documentElement.dataset.agyJarvisHud) {
              delete document.documentElement.dataset.agyJarvisHud;
            }
            if (st.eyeCareAmber) {
              if (document.documentElement.dataset.agyEyecare !== '1') document.documentElement.dataset.agyEyecare = '1';
            } else if (document.documentElement.dataset.agyEyecare) {
              delete document.documentElement.dataset.agyEyecare;
            }
          }
        });
        return;
      }
    }

    if (!previewOnly && (overrides.customVideo !== undefined || overrides.wpMode !== undefined || overrides.focusMode !== undefined || overrides.wpEnabled !== undefined)) {
      cancelVideoHibernationTimer();
      window.__AGY_HIBERNATED_VID__ = null;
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
    const useJarvisCanvas = Boolean(effectiveWpEnabled && st.jarvisMode && st.jarvisBackdrop);
    const isVideoMode = Boolean(effectiveWpEnabled && !useJarvisCanvas && st.wpMode === 'video' && wpVideoUrl);
    const wpUrl = (isVideoMode || useJarvisCanvas) ? '' : rawWpUrl;

    let styleEl = $id('antigravity-custom-theme-active');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'antigravity-custom-theme-active';
      document.head.appendChild(styleEl);
    }
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (baseMedia) {
      let baseLink = $id('antigravity-custom-theme-base-css');
      const wantHref = `${baseMedia}/engine/base.css?v=${encodeURIComponent(BUILD_VER)}`;
      if (!baseLink) {
        baseLink = document.createElement('link');
        baseLink.id = 'antigravity-custom-theme-base-css';
        baseLink.rel = 'stylesheet';
        baseLink.href = wantHref;
        if (styleEl && styleEl.parentNode) {
          styleEl.parentNode.insertBefore(baseLink, styleEl);
        } else {
          document.head.appendChild(baseLink);
        }
      } else if (baseLink.getAttribute('href') !== wantHref) {
        baseLink.href = wantHref;
      }
      // Preload hot reader CSS/JS in parallel while core finishes bootstrap; evict once mounted
      const pl = document.getElementById('agy-preload-reader-css');
      const hasReaderCss = Boolean(document.getElementById('agy-reader-styles'));
      const wantPlHref = `${baseMedia}/engine/reader.css?v=${encodeURIComponent(BUILD_VER)}`;
      if (hasReaderCss) {
        if (pl) pl.remove();
      } else if (!pl) {
        const plCss = document.createElement('link');
        plCss.id = 'agy-preload-reader-css';
        plCss.rel = 'preload';
        plCss.as = 'style';
        plCss.href = wantPlHref;
        document.head.appendChild(plCss);
      } else if (pl.getAttribute('href') !== wantPlHref) {
        pl.href = wantPlHref;
      }
    }

    const dnProfile = getDayNightProfile(st);
    window.__AGY_LAST_NIGHT_PHASE__ = dnProfile.phase;
    const rawDim = Number.isFinite(Number(st.dimming)) ? Number(st.dimming) : 28;
    const effDim = Math.min(92, Math.max(0, rawDim + dnProfile.dimBonus + (st.zenMode ? 15 : 0)));
    const overlayAlpha = mainTheme.clearBackdrop
      ? Math.min(0.92, Math.max(0.0, ((effDim - 10) / 82) * 0.85))
      : Math.min(0.92, Math.max(0.0, (effDim / 100) * 0.76));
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
    const BH = `body[data-has-browser-hole="true"] ${S}[data-agy-hole-active="1"]`;
    const wpCss = effectiveWpEnabled ? `
      ${S} {
        background-image: ${bgLayers} !important;
        background-size: cover !important;
        background-position: ${bgPosition} !important;
        background-repeat: no-repeat !important;
        image-rendering: auto !important;
      }
      ${isVideoMode ? '' : `${BH}::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background-image:${bgLayers};background-size:cover;background-position:${bgPosition};background-repeat:no-repeat;clip-path:var(--agy-hole-clip,none);}`}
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

    const aiAlpha = Math.max(0.14, Math.min(0.90, (Number.isFinite(Number(st.aiCardOpacity)) ? Number(st.aiCardOpacity) : 36) / 100));
    const cardA1 = Math.max(0.11, aiAlpha * 0.76);
    const cardA2 = Math.max(0.16, aiAlpha * 0.94);
    const compA1 = Math.min(0.95, Math.max(0.88, 0.86 + aiAlpha * 0.12));
    const compA2 = Math.min(0.97, Math.max(0.93, 0.92 + aiAlpha * 0.08));
    const effectiveAiCardBg = mainTheme.aiCardBg ? replaceRgbaAlpha(mainTheme.aiCardBg, cardA2, overlayRgb) : '';
    const uiInk = mainTheme.uiTextColor || 'rgba(248, 250, 252, 0.96)';
    const uiMutedInk = mainTheme.uiMutedColor || 'rgba(241, 245, 249, 0.92)';
    const pillBg = mainTheme.pillBg || 'rgba(6, 11, 24, 0.78)';
    const pillHoverBg = mainTheme.pillHoverBg || 'rgba(10, 18, 38, 0.92)';
    const pillText = mainTheme.pillTextColor || '#f8fafc';
    const pillBorder = mainTheme.pillBorder || 'rgba(255, 255, 255, 0.16)';

    const rawUserAv = st.userAvatar === 'none' ? '' : (st.userAvatar || mainTheme.userAvatar || '');
    const rawAgentAv = st.agentAvatar === 'none' ? '' : (st.agentAvatar || mainTheme.agentAvatar || '');
    const effectiveUserAvatar = rawUserAv ? sanitizeCssUrl(resolveMediaUrl(rawUserAv)) : '';
    const effectiveAgentAvatar = rawAgentAv ? sanitizeCssUrl(resolveMediaUrl(rawAgentAv)) : '';
    const avSize = Math.min(52, Math.max(22, Number(st.avatarSize) || 32));
    const avAgentSize = Math.max(22, avSize - 2);
    const avRadius = Math.min(50, Math.max(0, Number.isFinite(Number(st.avatarRadius)) ? Number(st.avatarRadius) : 50));

    const AR = '.agy-shell [data-testid="agent-response"]';
    const lhVal = (Math.max(145, Math.min(180, Number(st.lineHeight) || 160)) / 100).toFixed(2);
    const aiBgFinal = effectiveAiCardBg || `rgba(${overlayRgb}, ${cardA2.toFixed(2)})`;
    const bubRad = bubbleTheme.fixedRadius || (bubbleTheme.isScroll ? '6px' : `${uiRad}px`);
    const bubInRad = bubbleTheme.fixedRadius ? `calc(${bubbleTheme.fixedRadius} - 1px)` : (bubbleTheme.isScroll ? '5px' : `${Math.max(5, uiRad - 1)}px`);
    const padCard = st.msgSpacing === 'compact' ? '9px 13px' : (st.msgSpacing === 'relaxed' ? '16px 20px' : '12px 16px');
    const bubFrameBg = bubbleTheme.accentBar
      ? `linear-gradient(90deg, ${darkAccentHex} 0%, ${darkAccentHex} 3px, rgba(255, 255, 255, 0.10) 3px, rgba(255, 255, 255, 0.08) 100%)`
      : bubbleTheme.frameBg;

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

    const hasCustomGreet = Boolean(st.tawaGreeting && Array.isArray(st.customGreetings) && st.customGreetings.some(Boolean));
    const gf = /^(stark|editorial|geometric|hud_mono)$/.test(st.greetingFont || '') ? st.greetingFont : 'stark';
    const rootEl = document.documentElement;
    const setFlag = (k, v) => { if (!rootEl) return; if (v) rootEl.dataset[k] = v; else delete rootEl.dataset[k]; };
    setFlag('agyWp', effectiveWpEnabled ? '1' : '');
    setFlag('agyHdr', mainTheme.headerBg ? '1' : '');
    setFlag('agyUg', useUnifiedGlass ? '1' : '');
    setFlag('agyBaked', useBakedGlass ? '1' : '');
    setFlag('agySbEnh', mainTheme.sidebarEnhanceText ? '1' : '');
    setFlag('agyZen', st.zenMode ? '1' : '');
    setFlag('agyZebra', st.zebraTables ? '1' : '');
    setFlag('agySpacing', (st.msgSpacing === 'compact' || st.msgSpacing === 'relaxed') ? st.msgSpacing : '');
    setFlag('agyInput', st.inputStyle === 'smoked_float' ? 'smoked_float' : '');
    setFlag('agyGreet', hasCustomGreet ? '1' : '');
    setFlag('agyGreetFont', hasCustomGreet ? gf : '');
    setFlag('agyUav', effectiveUserAvatar ? '1' : '');
    setFlag('agyAav', effectiveAgentAvatar ? '1' : '');
    setFlag('agyJarvis', st.jarvisMode ? '1' : '');
    setFlag('agyJarvisStyle', st.jarvisMode ? normalizeJarvisStyle(st.jarvisStyle) : '');
    setFlag('agyJarvisGlow', (st.jarvisMode && (st.jarvisGlow === 'subtle' || st.jarvisGlow === 'vivid')) ? st.jarvisGlow : '');
    setFlag('agyJarvisHud', (st.jarvisMode && (st.jarvisHud === 'stealth' || st.jarvisHud === 'full')) ? st.jarvisHud : '');
    setFlag('agyEyecare', st.eyeCareAmber ? '1' : '');
    setFlag('agySmartFade', st.smartFadeChrome !== false ? '1' : '');
    syncIdleAttr(st);

    const rootStyle = rootEl && rootEl.style;
    if (rootStyle) {
      const vars = {
        '--agy-primary': mainTheme.primary || '#94a3b8',
        '--agy-sec-color': mainTheme.secondary || mainTheme.primary || '#94a3b8',
        '--agy-sec-glow': mainSecGlow,
        '--agy-accent-rgb': darkAccentRgb,
        '--agy-react-base-rgb': dnProfile.warmRgb || darkAccentRgb,
        '--agy-border': mainTheme.borderColor || 'rgba(148, 163, 184, 0.28)',
        '--agy-main-glow': mainGlow,
        '--agy-raw-glow': mainTheme.glow || 'rgba(148, 163, 184, 0.22)',
        '--agy-sb-outer-bg': useBakedGlass ? 'transparent' : sidebarBg,
        '--agy-sb-hover': sidebarHoverBg,
        '--agy-ui-ink': uiInk,
        '--agy-ui-muted': uiMutedInk,
        '--agy-hdr-bg': mainTheme.headerBg || 'transparent',
        '--agy-hdr-border': mainTheme.headerBorder || (useUnifiedGlass ? 'rgba(56, 189, 248, 0.10)' : 'rgba(56, 189, 248, 0.15)'),
        '--agy-ug-bg': useBakedGlass ? (mainTheme.headerBg || 'transparent') : 'transparent',
        '--agy-card-a1': cardA1.toFixed(2),
        '--agy-card-a2': cardA2.toFixed(2),
        '--agy-comp-a1': compA1.toFixed(2),
        '--agy-comp-a2': compA2.toFixed(2),
        '--agy-bg-pos': bgPosition,
        '--agy-av-sz': `${avSize}px`,
        '--agy-uav-pad': `${avSize + 10}px`,
        '--agy-aav-sz': `${avAgentSize}px`,
        '--agy-aav-pad': `${avAgentSize + 22}px`,
        '--agy-aav-min': `${avAgentSize + 20}px`,
        '--agy-av-rad': `${avRadius}%`,
        '--agy-uav-url': effectiveUserAvatar ? `url("${effectiveUserAvatar}")` : 'none',
        '--agy-aav-url': effectiveAgentAvatar ? `url("${effectiveAgentAvatar}")` : 'none',
        '--agy-btn-bg': btnBg,
        '--agy-modal-bg': modalBg,
        '--agy-modal-hdr-bg': mainTheme.modalHeaderBg || 'rgba(22, 16, 14, 0.85)',
        '--agy-ai-bg': aiBgFinal,
        '--agy-ai-border': mainTheme.aiCardBorder || 'rgba(255, 255, 255, 0.1)',
        '--agy-pad-card': padCard,
        '--agy-bub-bg': bubbleTheme.bg,
        '--agy-bub-fg': bubbleTheme.textColor,
        '--agy-bub-frame': bubFrameBg,
        '--agy-bub-shadow': `0 4px 18px rgba(0, 0, 0, 0.48), 0 0 12px ${bubbleGlow}`,
        '--agy-bub-pad': bubbleTheme.accentBar ? '1px 1px 1px 3px' : '1.2px',
        '--agy-bub-inner-border': innerBubbleBorder,
        '--agy-bub-txt-shadow': bubbleTheme.textShadow || 'none',
        '--agy-comp-bg': inputOuterBorder,
        '--agy-comp-pad': composerPad,
        '--agy-comp-shadow': composerShadow,
        '--agy-comp-card-bg': inputCardBg,
        '--agy-comp-inner-border': composerInnerBorder,
        '--agy-pill-bg': pillBg,
        '--agy-pill-fg': pillText,
        '--agy-pill-border': pillBorder,
        '--agy-pill-hover-bg': pillHoverBg,
        '--agy-stealth-op': st.stealthTrigger ? '0.68' : '1',
        '--agy-stealth-svg': st.stealthTrigger ? 'rgba(203, 213, 225, 0.56)' : (mainTheme.primary || '#94a3b8'),
        '--agy-rad': `${uiRad}px`,
        '--agy-rad-sm': `${Math.max(6, uiRad - 2)}px`,
        '--agy-rad-bub': bubRad,
        '--agy-rad-bub-in': bubInRad,
        '--agy-rad-comp': `${Math.min(20, uiRad + 2)}px`,
        '--agy-rad-card': `${Math.min(18.5, uiRad + 0.5)}px`,
        '--agy-lh': lhVal,
        '--agy-font-scale': `${Math.max(85, Math.min(125, Number(st.fontScale) || 100))}%`
      };
      const commitVars = () => {
        const cache = window.__AGY_ROOT_VARS__ || (window.__AGY_ROOT_VARS__ = {});
        for (const k in vars) {
          if (cache[k] !== vars[k]) {
            cache[k] = vars[k];
            rootStyle.setProperty(k, vars[k]);
          }
        }
      };
      if (opts && opts.crossfade && !jarvisChanged) {
        if (window.__AGY_VAR_RAF__) cancelAnimationFrame(window.__AGY_VAR_RAF__);
        window.__AGY_VAR_RAF__ = requestAnimationFrame(() => { window.__AGY_VAR_RAF__ = 0; commitVars(); });
      } else {
        if (window.__AGY_VAR_RAF__) { cancelAnimationFrame(window.__AGY_VAR_RAF__); window.__AGY_VAR_RAF__ = 0; }
        commitVars();
      }
    }
    const oldDyn = $id('antigravity-custom-theme-dyn');
    if (oldDyn) oldDyn.remove();
    const extraCardCss = `
      ${codeFontCss ? `${AR} :is(pre, code), .agy-shell [data-side-panel-body="true"] :is(pre, code) { ${codeFontCss} }` : ''}
      ${CHAT_WIDTHS[st.chatWidth] ? `.agy-shell [data-main-content-body="true"] [class*="max-w-"]:not(button):not([role="button"]):not(.inline-pill-wrap),.agy-shell .surface-composer{max-width:${CHAT_WIDTHS[st.chatWidth]}!important;}` : ''}
    `;
    const filigreeCss = bubbleTheme.noFiligree
      ? '.agy-user-bubble-frame::after{display:none!important;}'
      : `.agy-user-bubble-frame::after{content:"";position:absolute;top:3px;left:3px;width:${bubbleTheme.isOrnament ? '16px' : '14px'};height:${bubbleTheme.isOrnament ? '16px' : '14px'};background-image:url("${cornerFiligreeUrl}");background-size:contain;background-repeat:no-repeat;pointer-events:none;opacity:${bubbleTheme.isOrnament ? '0.85' : '0.65'};}`;
    const thinkCss = !(showInputSticker && bubbleTheme.isOrnament)
      ? `.agy-shell[data-agy-thinking="1"] .surface-composer::after{content:""!important;display:block!important;position:absolute!important;inset:-1px!important;border-radius:inherit!important;pointer-events:none!important;z-index:0!important;box-shadow:0 0 0 1.5px rgba(var(--agy-react-rgb,${darkAccentRgb}),0.76),0 0 18px rgba(var(--agy-react-rgb,${darkAccentRgb}),0.36)!important;transition:box-shadow 0.45s ease!important;animation:agyThinkPulse 2.3s ease-in-out infinite!important;}`
      : `.agy-shell[data-agy-thinking="1"] .surface-composer{box-shadow:0 8px 26px rgba(0,0,0,0.68),0 0 0 1.5px rgba(var(--agy-react-rgb,${darkAccentRgb}),0.62)!important;}`;
    const nextCss = `
      ${wpCss}
      ${st.hidePromo ? '[data-testid="model-selector-plan-footer"],[data-testid="model-selector-upgrade-for-access"]{display:none!important;}' : ''}
      ${extraCardCss}
      ${filigreeCss}
      ${composerFocusCss}
      ${thinkCss}
      ${bubbleStickerCss}
      ${inputStickerCss}
    `;
    if (styleEl.textContent !== nextCss) {
      styleEl.textContent = nextCss;
    }

    syncUserCustomCss(st.customCss);
    const tboSig = `${st.wpEnabled ? 1 : 0}`;
    if (!previewOnly && !opts.debounceSave && window.__AGY_TBO_SIG__ !== tboSig) {
      window.__AGY_TBO_SIG__ = tboSig;
      scheduleTitleBarSync(st);
    }
    if (!previewOnly) {
      syncEmptyGreeting(st);
      if (jarvisChanged) {
        if (window.__AGY_JARVIS_DEFER_RAF__) cancelAnimationFrame(window.__AGY_JARVIS_DEFER_RAF__);
        window.__AGY_JARVIS_DEFER_RAF__ = requestAnimationFrame(() => {
          window.__AGY_JARVIS_DEFER_RAF__ = 0;
          syncJarvisMode(getState(), true);
        });
        if (overrides.focusMode !== undefined || overrides.microHud !== undefined || overrides.jarvisMode !== undefined || overrides.masterMute !== undefined || overrides.composerPet !== undefined) {
          if (window.__AGY_READER_DEFER_T__) clearTimeout(window.__AGY_READER_DEFER_T__);
          window.__AGY_READER_DEFER_T__ = setTimeout(() => {
            window.__AGY_READER_DEFER_T__ = 0;
            syncReaderTools();
          }, 48);
        }
      } else {
        syncJarvisMode(st, true);
        if (overrides.focusMode !== undefined || overrides.microHud !== undefined || overrides.jarvisMode !== undefined || overrides.masterMute !== undefined || overrides.composerPet !== undefined) {
          syncReaderTools();
        }
      }
      if (!opts.fromAccentSync && (
        (overrides.customVideo !== undefined && st.customVideo !== prevState.customVideo) ||
        (overrides.customWp !== undefined && st.customWp !== prevState.customWp) ||
        (overrides.wpMode !== undefined && st.wpMode !== prevState.wpMode) ||
        (overrides.uiPalette === 'adaptive' && prevState.uiPalette !== 'adaptive')
      )) {
        syncLiveMediaAccent(st, false, overrides);
      }
    }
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

  function syncTitleBarOverlay(stOverride) {
    const st = stOverride || getState();
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      try {
        window.electronNative.setTitleBarOverlay({
          color: st.wpEnabled ? '#00000000' : '#111114',
          symbolColor: '#f8fafc'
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
    ['__AGY_TICK_RAF__', '__AGY_XFADE_RAF__', '__AGY_JARVIS_DEFER_RAF__', '__AGY_VID_START_RAF__', '__AGY_J_STYLE_RAF__', '__AGY_VAR_RAF__'].forEach((k) => {
      if (window[k]) { cancelAnimationFrame(window[k]); window[k] = 0; }
    });
    ['__AGY_TASK_COMPLETE_TIMER__', '__AGY_SAVE_TIMER__', '__AGY_BLUR_TIMER__', '__AGY_TICK_TIMER__', '__AGY_TOAST_TIMER__', '__AGY_WIN_BLUR_TIMER__', '__AGY_HIBERNATE_TIMER__', '__AGY_IDLE_DIET_TIMER__', '__AGY_XFADE_TIMER__', '__AGY_SWAP_TIMER__', '__AGY_THEME_XFADE_T__', '__AGY_VIDEO_RELEASE_T__', '__AGY_JARVIS_PARK_HIDE_T__', '__AGY_MODE_MORPH_T__', '__AGY_READER_DEFER_T__', '__AGY_SSE_PAUSE_T__'].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
    });
    if (window.__AGY_SCENE_ROT_TIMER__) { clearInterval(window.__AGY_SCENE_ROT_TIMER__); window.__AGY_SCENE_ROT_TIMER__ = 0; }
    if (window.__AGY_SHELL_RO__) { try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {} window.__AGY_SHELL_RO__ = null; }
    if (full && window.__AGY_PTR_AC__) { try { window.__AGY_PTR_AC__.abort(); } catch (e) {} window.__AGY_PTR_AC__ = null; }
    if (window.__AGY_SCROLL_AC__) { try { window.__AGY_SCROLL_AC__.abort(); } catch (e) {} }
    if (window.__AGY_MODAL_AC__) { try { window.__AGY_MODAL_AC__.abort(); } catch (e) {} window.__AGY_MODAL_AC__ = null; }
    if (full && window.__AGY_MODAL_OBSERVER__) { try { window.__AGY_MODAL_OBSERVER__.disconnect(); } catch (e) {} window.__AGY_MODAL_OBSERVER__ = null; }
    if (full) closeAgyEvents();
  }
  function rmIds(ids) {
    for (let i = 0; i < ids.length; i++) { const n = $id(ids[i]); if (n) n.remove(); }
  }

  function removeCustomTheme() {
    if (typeof window.__AGY_JARVIS_CLEANUP__ === 'function') {
      try { window.__AGY_JARVIS_CLEANUP__(true); } catch (e) {}
    }
    if (window.__AGY_JARVIS_REAP_T__) {
      clearTimeout(window.__AGY_JARVIS_REAP_T__);
      window.__AGY_JARVIS_REAP_T__ = 0;
    }
    if (window.__AGY_JARVIS_PARKED__) {
      try { window.__AGY_JARVIS_PARKED__.worker.terminate(); } catch (e) {}
      try { URL.revokeObjectURL(window.__AGY_JARVIS_PARKED__.workerUrl); } catch (e) {}
      try { if (window.__AGY_JARVIS_PARKED__.canvas) window.__AGY_JARVIS_PARKED__.canvas.remove(); } catch (e) {}
      window.__AGY_JARVIS_PARKED__ = null;
    }
    window.__AGY_JARVIS_REAP_PARKED__ = null;
    if (typeof window.__AGY_READER_CLEANUP__ === 'function') {
      try { window.__AGY_READER_CLEANUP__(); } catch (e) {}
    }
    clearRevealRaf();
    clearTitleBarTimers();
    teardownBootOverlay();
    clearWinTimers(true);
    if (window.__AGY_GREET_T__) { clearTimeout(window.__AGY_GREET_T__); window.__AGY_GREET_T__ = 0; }
    window.__AGY_SHELL_EL__ = window.__AGY_HOLE_EL__ = window.__AGY_SIDE_EL__ = window.__AGY_SIDE_WRAP_EL__ = window.__AGY_LAST_SIDE_OPEN__ = window.__AGY_GREET_EL__ = window.__AGY_SB_SCROLLER__ = window.__AGY_INTERCEPT_GREETING__ = null;
    window.__AGY_TBO_SIG__ = '';
    window.__AGY_JARVIS_SYNC_SIG__ = '';
    window.__AGY_HIBERNATED_VID__ = null;
    window.__AGY_USE_BAKED_GLASS__ = false;
    invalidateStateCache();
    window.__AGY_METRICS_STATE__ = null;
    window.__AGY_LAST_METRICS_CSS__ = '';
    document.querySelectorAll('.agy-table-scroll-wrap').forEach((el) => el.classList.remove('agy-table-scroll-wrap'));
    document.querySelectorAll('[data-agy-tbl-wrapped],[data-agy-has-hole]').forEach((el) => { delete el.dataset.agyTblWrapped; delete el.dataset.agyHasHole; });
    cleanupOutgoingVideo();
    const old = $id('agy-cursor-aura');
    if (old) old.remove();
    document.querySelectorAll('.agy-bg-ripple').forEach((n) => n.remove());
    rmIds(['agy-live-bg-layer', 'antigravity-custom-theme-base-css', 'agy-preload-reader-css', 'antigravity-custom-theme-active', 'antigravity-custom-theme-dyn', 'antigravity-custom-theme-user-css', 'antigravity-custom-theme-metrics', 'agy-studio-craft-style', 'agy-aurora-bar', 'agy-scroll-pill', 'agy-filmstrip-bar', 'agy-composer-pet', 'agy-pet-fetch-toy', 'agy-pet-solar-beam', 'agy-pet-arc-stage', 'agy-greeting-font-style', 'agy-custom-theme-sidebar-btn', 'agy-custom-theme-settings-btn', 'agy-custom-theme-modal-backdrop', 'agy-quick-toast', 'agy-theme-xfade', 'agy-drift-pill']);
    document.documentElement.removeAttribute('data-agy-safe-mode');
    ['agyCleanShot', 'agyRedact', 'agyStageHold', 'agyGreetHold', 'agyWp', 'agyHdr', 'agyUg', 'agyBaked', 'agySbEnh', 'agyZen', 'agyZebra', 'agySpacing', 'agyInput', 'agyGreet', 'agyGreetFont', 'agyUav', 'agyAav', 'agyCraft', 'agyIdle', 'agyJarvis', 'agyJarvisStyle'].forEach((k) => {
      delete document.documentElement.dataset[k];
    });
    ['--agy-primary', '--agy-sec-color', '--agy-sec-glow', '--agy-accent-rgb', '--agy-react-base-rgb', '--agy-border', '--agy-main-glow', '--agy-raw-glow', '--agy-sb-outer-bg', '--agy-sb-hover', '--agy-ui-ink', '--agy-ui-muted', '--agy-hdr-bg', '--agy-hdr-border', '--agy-ug-bg', '--agy-card-a1', '--agy-card-a2', '--agy-comp-a1', '--agy-comp-a2', '--agy-bg-pos', '--agy-av-sz', '--agy-uav-pad', '--agy-aav-sz', '--agy-aav-pad', '--agy-aav-min', '--agy-av-rad', '--agy-uav-url', '--agy-aav-url', '--agy-btn-bg', '--agy-modal-bg', '--agy-modal-hdr-bg', '--agy-ai-bg', '--agy-ai-border', '--agy-pad-card', '--agy-bub-bg', '--agy-bub-fg', '--agy-bub-frame', '--agy-bub-shadow', '--agy-bub-pad', '--agy-bub-inner-border', '--agy-bub-txt-shadow', '--agy-comp-bg', '--agy-comp-pad', '--agy-comp-shadow', '--agy-comp-card-bg', '--agy-comp-inner-border', '--agy-pill-bg', '--agy-pill-fg', '--agy-pill-border', '--agy-pill-hover-bg', '--agy-stealth-op', '--agy-stealth-svg', '--agy-rad', '--agy-rad-sm', '--agy-rad-bub', '--agy-rad-bub-in', '--agy-rad-comp', '--agy-rad-card', '--agy-lh', '--agy-font-scale'].forEach((p) => {
      document.documentElement.style.removeProperty(p);
    });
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

  try {
    if (localStorage.getItem('agy_airy_glass_v1') !== '1') {
      localStorage.setItem('agy_airy_glass_v1', '1');
      const curAi = parseInt(localStorage.getItem(SK('ai_card_opacity')) || '', 10);
      if (Number.isFinite(curAi) && curAi > 60) localStorage.setItem(SK('ai_card_opacity'), '48');
      const curDim = parseInt(localStorage.getItem(SK('dimming')) || '', 10);
      if (Number.isFinite(curDim) && curDim > 48) localStorage.setItem(SK('dimming'), '40');
      const curVig = parseInt(localStorage.getItem(SK('vignette')) || '', 10);
      if (Number.isFinite(curVig) && curVig > 32) localStorage.setItem(SK('vignette'), '26');
      const rawMp = localStorage.getItem(SK('media_profiles'));
      if (rawMp) {
        const mps = JSON.parse(rawMp);
        if (mps && typeof mps === 'object' && !Array.isArray(mps)) {
          Object.keys(mps).forEach((k) => {
            const mp = mps[k];
            if (!mp || typeof mp !== 'object') return;
            if (Number(mp.aiCardOpacity) > 60) mp.aiCardOpacity = 48;
            if (Number(mp.dimming) > 44) mp.dimming = 44;
            if (Number(mp.vignette) > 28) mp.vignette = 28;
          });
          localStorage.setItem(SK('media_profiles'), JSON.stringify(mps));
        }
      }
      window.__AGY_STATE_CACHE__ = null;
    }
    if (localStorage.getItem('agy_airy_glass_v2') !== '1') {
      localStorage.setItem('agy_airy_glass_v2', '1');
      const curAi = parseInt(localStorage.getItem(SK('ai_card_opacity')) || '', 10);
      if (Number.isFinite(curAi) && curAi > 44) localStorage.setItem(SK('ai_card_opacity'), '36');
      const curDim = parseInt(localStorage.getItem(SK('dimming')) || '', 10);
      if (Number.isFinite(curDim) && curDim > 36) localStorage.setItem(SK('dimming'), '28');
      const curVig = parseInt(localStorage.getItem(SK('vignette')) || '', 10);
      if (Number.isFinite(curVig) && curVig > 22) localStorage.setItem(SK('vignette'), '16');
      const rawMp = localStorage.getItem(SK('media_profiles'));
      if (rawMp) {
        const mps = JSON.parse(rawMp);
        if (mps && typeof mps === 'object' && !Array.isArray(mps)) {
          Object.keys(mps).forEach((k) => {
            const mp = mps[k];
            if (!mp || typeof mp !== 'object') return;
            if (Number(mp.aiCardOpacity) > 44) mp.aiCardOpacity = 36;
            if (Number(mp.dimming) > 36) mp.dimming = 28;
            if (Number(mp.vignette) > 22) mp.vignette = 16;
          });
          localStorage.setItem(SK('media_profiles'), JSON.stringify(mps));
        }
      }
      window.__AGY_STATE_CACHE__ = null;
    }
  } catch (e) {}

  if (window.__AGY_PTR_AC__) { try { window.__AGY_PTR_AC__.abort(); } catch (e) {} }
  const ptrAc = new AbortController();
  window.__AGY_PTR_AC__ = ptrAc;
  const ptrSubs = new Set();
  const ptrEvt = { x: 0, y: 0, nx: 0, ny: 0, u: 0.5, v: 0.5, ts: 0 };
  let ptrPending = false;
  let ptrRaf = 0;
  const flushPtr = (now) => {
    ptrRaf = 0;
    if (!ptrPending || document.hidden || !ptrSubs.size) return;
    ptrPending = false;
    const vw = Math.max(1, window.innerWidth || 1280);
    const vh = Math.max(1, window.innerHeight || 800);
    const u = Math.max(0, Math.min(1, ptrEvt.x / vw));
    const v = Math.max(0, Math.min(1, ptrEvt.y / vh));
    ptrEvt.u = u;
    ptrEvt.v = v;
    ptrEvt.nx = (u - 0.5) * 2;
    ptrEvt.ny = (v - 0.5) * 2;
    ptrEvt.ts = now || performance.now();
    ptrSubs.forEach((sub) => {
      try { if (typeof sub.onMove === 'function') sub.onMove(ptrEvt); } catch (e) {}
    });
  };
  const notifyPtrLeave = () => {
    ptrPending = false;
    if (ptrRaf) { cancelAnimationFrame(ptrRaf); ptrRaf = 0; }
    ptrSubs.forEach((sub) => {
      try { if (typeof sub.onLeave === 'function') sub.onLeave(); } catch (e) {}
    });
  };
  window.addEventListener('pointermove', (e) => {
    if (document.hidden) return;
    ptrEvt.x = e.clientX;
    ptrEvt.y = e.clientY;
    const lp = window.__AGY_LAST_PTR__ || (window.__AGY_LAST_PTR__ = { x: 0, y: 0 });
    lp.x = e.clientX;
    lp.y = e.clientY;
    if (!ptrSubs.size) return;
    ptrPending = true;
    if (!ptrRaf) ptrRaf = requestAnimationFrame(flushPtr);
  }, { passive: true, signal: ptrAc.signal });
  window.addEventListener('blur', notifyPtrLeave, { passive: true, signal: ptrAc.signal });
  document.addEventListener('mouseleave', notifyPtrLeave, { passive: true, signal: ptrAc.signal });
  window.__AGY_PTR_BUS__ = {
    subscribe(onMove, opts) {
      const o = opts || {};
      const entry = { onMove, onLeave: o.onLeave || null };
      ptrSubs.add(entry);
      const unsub = () => { ptrSubs.delete(entry); };
      if (o.signal) {
        if (o.signal.aborted) { unsub(); return unsub; }
        o.signal.addEventListener('abort', unsub, { once: true });
      }
      return unsub;
    },
    size() { return ptrSubs.size; }
  };

  function bootstrapEngineDom() {
    applyTheme();
    if (window.__AGY_LAST_TELEM__) syncReactiveSysState(window.__AGY_LAST_TELEM__);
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
      .then((fn) => { if (typeof fn === 'function') fn(window.__AGY_INTERNAL__, 'palette'); })
      .catch(() => {});
  }
  function openShortcutCheatSheet() {
    loadLazyModule('palette')
      .then((fn) => { if (typeof fn === 'function') fn(window.__AGY_INTERNAL__, 'shortcuts'); })
      .catch(() => {});
  }
  window.__ANTIGRAVITY_OPEN_PALETTE__ = openQuickPalette;
  window.__AGY_OPEN_SHORTCUTS__ = openShortcutCheatSheet;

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
    window.__AGY_MB_CENTER__ = {
      x: Math.round(shellRect.left + sw + (shellRect.width - sw) * 0.5),
      y: Math.round(shellRect.top + hdrBottom + (shellRect.height - hdrBottom) * 0.5)
    };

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
    const oldF = $id('agy-greeting-font-style');
    if (oldF) oldF.remove();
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
    const forceFresh = Boolean(window.__AGY_GREETING_NEED_FRESH__);
    if (forceFresh) window.__AGY_GREETING_NEED_FRESH__ = false;
    const needStamp = forceFresh || !curAttr || titleEl.dataset.agyGreetingOrig !== orig || !resolvedPool.includes(curAttr);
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

  function syncThinkingState() {
    const shell = findActiveShell();
    if (!shell) return;
    const isRunning = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    if (isRunning) {
      if (shell.dataset.agyRunning !== '1') shell.dataset.agyRunning = '1';
    } else if (shell.dataset.agyRunning) {
      delete shell.dataset.agyRunning;
    }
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
    if ((!st.codeTools && !st.convMap && !st.hidePromo && !st.autoCalm && !st.uiCraft && !st.ambientClock && !st.tawaGreeting && !st.zebraTables && !st.microHud && !st.composerPet && st.ambientSound === 'off' && !st.jarvisMode && !st.bootSfx) || window.__AGY_READER_LOADING__) return;
    window.__AGY_READER_LOADING__ = true;
    loadLazyModule('reader')
      .then((fn) => {
        window.__AGY_READER_LOADING__ = false;
        if (typeof fn === 'function') fn(window.__AGY_INTERNAL__);
      })
      .catch(() => { window.__AGY_READER_LOADING__ = false; });
  }

  function releaseOneShotModule(name) {
    try {
      const globalKey = `__AGY_LAZY_${name.toUpperCase()}__`;
      if (window[globalKey]) delete window[globalKey];
      if (window.__AGY_LOADED_MODS__ && window.__AGY_LOADED_MODS__[name]) delete window.__AGY_LOADED_MODS__[name];
    } catch (e) {}
  }

  // Real 1-Click Deep RAM Purge: Renderer GC prep (lazy factories, AudioCtx, idle canvases, old code folds)
  // + Rust Daemon /trim_ram?deep=1 (CDP Memory.simulatePressureNotification(moderate) + HeapProfiler.collectGarbage + Daemon malloc pressure relief)
  function purgeAllRam(opts = {}) {
    if (window.__AGY_PURGE_IN_FLIGHT__) return window.__AGY_PURGE_IN_FLIGHT__;
    const p = (async () => {
      const st = getState();
      // 1. Local renderer RAM cleanup before V8 major GC
      let freedLocal = 0;
      const idleMods = ['boot', 'reveal', 'tools'];
      if (!$id('agy-custom-theme-modal-backdrop')) {
        window.__AGY_STUDIO_INST__ = null;
        const sc = $id('agy-studio-craft-style');
        if (sc) sc.remove();
        idleMods.push('studio');
      }
      if (!$id('agy-quick-palette-backdrop')) idleMods.push('palette');
      if (!$id('agy-wide-inspector') && !$id('agy-chat-finder') && !$id('agy-img-lightbox')) { window.__AGY_INSPECT_INST__ = null; idleMods.push('inspect'); }
      if (document.documentElement?.dataset.agyRedact !== '1' && !$id('agy-filmstrip-bar') && !$id('agy-prompt-menu') && !$id('agy-sel-toolbar') && !$id('agy-cyber-peek-pop')) { window.__AGY_EXTRAS_INST__ = null; idleMods.push('extras'); }
      const ambBusy = Boolean(st.ambientSound && st.ambientSound !== 'off');
      if (!ambBusy && !$id('agy-sys-inspector')) { window.__AGY_AMBIENT_INST__ = null; idleMods.push('ambient'); }
      if (!st.jarvisMode && typeof window.__AGY_JARVIS_REAP_PARKED__ === 'function') {
        try { window.__AGY_JARVIS_REAP_PARKED__(); freedLocal++; } catch (e) {}
      }
      if (typeof window.__AGY_PET_STOP_ARCS__ === 'function') {
        try { window.__AGY_PET_STOP_ARCS__(); freedLocal++; } catch (e) {}
      }
      idleMods.forEach((m) => {
        if (window.__AGY_LOADED_MODS__ && window.__AGY_LOADED_MODS__[m]) freedLocal++;
        releaseOneShotModule(m);
      });
      if (window.__AGY_SFX_CTX__ && !window.__AGY_BOOT_ACTIVE__) {
        try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
        window.__AGY_SFX_CTX__ = null;
        window.__AGY_SFX_BUS__ = null;
        window.__AGY_VOICE_CUE_CACHE__ = null;
        freedLocal++;
      }
      if (typeof window.__AGY_JARVIS_ARC_AUDIO_STOP__ === 'function') {
        try { window.__AGY_JARVIS_ARC_AUDIO_STOP__(true); freedLocal++; } catch (e) {}
      }
      ['agy-video-xfade', 'agy-sketch-reveal-canvas', 'agy-live-bg-video-outgoing'].forEach((id) => {
        const el = $id(id);
        if (el) {
          if (el.tagName === 'CANVAS') { el.width = 0; el.height = 0; }
          el.remove();
          freedLocal++;
        }
      });
      // Fold open long code blocks (>35L) on older turns so Chromium releases layout/glyph caches
      document.querySelectorAll('[data-agy-old-turn="1"] pre:not(.agy-code-collapsed)').forEach((pre) => {
        const txt = (pre.textContent || '');
        if (txt.length > 900 && txt.split('\n').length > 35) {
          pre.classList.add('agy-code-collapsed');
          freedLocal++;
        }
      });

      // 2. Ask Rust Daemon to flush dist/md5 caches, run macOS malloc_zone_pressure_relief & CDP V8 Major GC
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      const hdrs = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
      let res = null;
      if (base) {
        try {
          const qs = opts.sys ? 'deep=1&sys=1' : 'deep=1';
          const r = await fetch(`${base}/trim_ram?${qs}`, { method: 'POST', headers: hdrs });
          if (r.ok) res = await r.json();
        } catch (e) {}
      }
      if (res && res.telemetry) {
        window.__AGY_LAST_TELEM__ = res.telemetry;
        try { window.dispatchEvent(new CustomEvent('agy:telemetry', { detail: res.telemetry })); } catch (e) {}
      }
      if (typeof window.__AGY_JARVIS_PULSE_EMERALD__ === 'function') {
        try { window.__AGY_JARVIS_PULSE_EMERALD__(); } catch (e) {}
      }
      if (!opts.silent && typeof showQuickToast === 'function') {
        if (res && res.ok) {
          const agyFreed = Number(res.agyFreedMb || 0);
          const agyAfter = Number(res.agyAfterMb || 0);
          const hf = Number(res.heapFreedMb || 0);
          const ha = Number(res.heapAfterMb || 0);
          const tgtCnt = Number(res.targets || res.pages || 0);
          const dMb = (Number(res.afterKb || 0) / 1024).toFixed(2);
          const agyPart = agyFreed >= 10
            ? `Antigravity -${agyFreed} MB (còn ${agyAfter} MB)`
            : (hf >= 0.05
              ? `-${hf.toFixed(1)} MB V8 Heap`
              : (ha > 0 ? `V8 ${ha.toFixed(1)} MB` : `Daemon ${dMb} MB`));
          if (opts.sys) {
            if (res.sysPurgeOk) {
              const appFreed = Number(res.sysFreedMb || 0);
              const cacheFreed = Number(res.cacheFreedMb || 0);
              const freeGained = Number(res.freeGainedMb || 0);
              const sysAfterGb = (Number(res.sysAfterMb || 0) / 1024).toFixed(1);
              const totGb = Math.max(1, Math.round(Number((res.telemetry && res.telemetry.memTotalMb) || 32768) / 1024));
              const parts = [];
              if (appFreed >= 25) parts.push(`-${(appFreed / 1024).toFixed(2)} GB App`);
              if (cacheFreed >= 25) parts.push(`-${(cacheFreed / 1024).toFixed(2)} GB Cache`);
              if (agyFreed >= 10) parts.push(`AGY -${agyFreed} MB`);
              const head = parts.length ? parts.join(' · ') : 'Đã ép áp suất bộ nhớ & xả Cache';
              const freeStr = freeGained >= 50 ? `Free +${(freeGained / 1024).toFixed(2)}G · ` : '';
              showQuickToast(`⚡ System RAM Purge: ${head} (${freeStr}Còn ${sysAfterGb}/${totGb}G)`);
            } else if (res.sysPurgeCancelled) {
              showQuickToast(`🧹 Đã dọn ${agyPart} · Đã hủy xả RAM toàn máy`);
            } else {
              const errTxt = res.sysPurgeErr ? ` · Lỗi: ${res.sysPurgeErr}` : '';
              showQuickToast(`🧹 Đã dọn ${agyPart} · Daemon ${dMb} MB${errTxt}`);
            }
          } else {
            const tgtLbl = tgtCnt > 0 ? ` (${tgtCnt}t)` : '';
            const agyTail = (agyFreed < 10 && agyAfter > 0) ? ` · AGY ${agyAfter} MB` : '';
            showQuickToast(`🧹 RAM Purge${tgtLbl}: ${agyPart}${agyTail} · Daemon ${dMb} MB (Chuột phải = Purge toàn máy)`);
          }
        } else {
          showQuickToast(`🧹 Đã dọn ${freedLocal} module/cache cục bộ trong renderer`);
        }
      }
      return { ok: true, freedLocal, daemon: res };
    })().finally(() => {
      window.__AGY_PURGE_IN_FLIGHT__ = null;
    });
    window.__AGY_PURGE_IN_FLIGHT__ = p;
    return p;
  }
  window.__AGY_PURGE_RAM__ = purgeAllRam;

  // J18: 1-Click Audio Master Mute (silences AMB-5, SFX & Voice Cues without losing saved settings)
  function toggleMasterMute() {
    const next = !Boolean(getState().masterMute);
    applyTheme({ masterMute: next });
    if (typeof showQuickToast === 'function') {
      showQuickToast(next ? '🔇 Master Mute: TẮT toàn bộ âm thanh (AMB-5 / SFX / Voice)' : '🔊 Đã bật lại toàn bộ âm thanh');
    }
    return next;
  }
  window.__AGY_TOGGLE_MUTE__ = toggleMasterMute;

  // V5: Fold native Antigravity Settings row into Telemetry Dock header (reclaims ~44px sidebar, React-safe)
  function syncDockedSettings(sbOverride) {
    const root = document.documentElement;
    if (!root) return false;
    const dockEl = $id('agy-jarvis-sb-telem') || $id('agy-normal-sb-telem');
    const sb = sbOverride || (dockEl ? dockEl.closest('.bg-sidebar') : document.querySelector('.agy-shell .bg-sidebar'));
    const hasDock = Boolean(dockEl && dockEl.isConnected && sb);
    if (!hasDock) {
      if (root.dataset.agyTelemDock) delete root.dataset.agyTelemDock;
      return false;
    }
    const natBtn = sb.querySelector('[data-testid="settings-button"]');
    if (!natBtn) {
      if (root.dataset.agyTelemDock) delete root.dataset.agyTelemDock;
      return false;
    }
    const wrap = (natBtn.parentElement && natBtn.parentElement !== sb && natBtn.parentElement.children.length === 1)
      ? natBtn.parentElement
      : natBtn;
    if (wrap.dataset.agyDockedSettings !== '1') wrap.dataset.agyDockedSettings = '1';
    if (root.dataset.agyTelemDock !== '1') root.dataset.agyTelemDock = '1';
    return true;
  }
  function openNativeSettings() {
    const btn = document.querySelector('.agy-shell .bg-sidebar [data-testid="settings-button"]')
      || document.querySelector('[data-testid="settings-button"]');
    if (btn && typeof btn.click === 'function') {
      btn.click();
      return true;
    }
    return false;
  }
  window.__AGY_SYNC_DOCKED_SETTINGS__ = syncDockedSettings;
  window.__AGY_OPEN_NATIVE_SETTINGS__ = openNativeSettings;

  function syncJarvisMode(stOverride, force = false) {
    const st = stOverride || getState();
    if (!st.jarvisMode) {
      window.__AGY_JARVIS_SYNC_SIG__ = '';
      if (typeof window.__AGY_JARVIS_CLEANUP__ === 'function') {
        if (typeof window.__AGY_SFX__ === 'function') window.__AGY_SFX__('mode_off', { jarvis: true });
        try { window.__AGY_JARVIS_CLEANUP__(); } catch (e) {}
      }
      return;
    }
    const wasOff = !window.__AGY_JARVIS_SYNC__;
    if (wasOff && st.jarvisVoiceCues !== false && st.bootSfx !== false && typeof window.__AGY_JARVIS_VOICE_CUE__ === 'function') {
      window.__AGY_JARVIS_VOICE_CUE__('online');
    }
    if (typeof window.__AGY_JARVIS_SYNC__ === 'function') {
      const rootEl = document.documentElement;
      const jSig = [
        st.jarvisStyle || 'malibu',
        st.jarvisBackdrop ? 1 : 0,
        st.jarvisHud ? 1 : 0,
        st.jarvisCore || 'sphere',
        st.jarvisEnergy || 'normal',
        st.jarvisChroma ?? 94,
        st.jarvisTelemetry !== false ? 1 : 0,
        st.jarvisArcs !== false ? 1 : 0,
        st.eyeCareAmber ? 1 : 0,
        st.focusMode ? 1 : 0,
        st.wpEnabled ? 1 : 0,
        st.ambientClock ? 1 : 0,
        st.dimming ?? 28,
        window.__AGY_LAST_SIDE_OPEN__ ? 1 : 0,
        rootEl && rootEl.dataset.agyThink === '1' ? 1 : 0,
        rootEl && rootEl.dataset.agyIdle === '1' ? 1 : 0,
        window.__AGY_DOM_SCAN_CNT__ ?? -1,
        location.pathname + location.search,
        $id('agy-jarvis-frame') ? 1 : 0,
        $id('agy-jarvis-hdr-ticker') ? 1 : 0,
        $id('agy-jarvis-backdrop-canvas') ? 1 : 0,
      ].join('|');
      if (!force && window.__AGY_JARVIS_SYNC_SIG__ === jSig) return;
      window.__AGY_JARVIS_SYNC_SIG__ = jSig;
      window.__AGY_JARVIS_SYNC__();
      if (wasOff && !window.__AGY_BOOT_ACTIVE__ && window.__AGY_BOOT_FINISHED__ && st.jarvisIgnition !== 'off') {
        triggerPostBootJarvisIgnition(st, 90);
      }
      return;
    }
    if (window.__AGY_JARVIS_LOADING__) return;
    window.__AGY_JARVIS_LOADING__ = true;
    loadLazyModule('jarvis')
      .then((fn) => {
        window.__AGY_JARVIS_LOADING__ = false;
        window.__AGY_JARVIS_SYNC_SIG__ = '';
        const cur = getState();
        if (typeof fn === 'function' && cur.jarvisMode) {
          fn(window.__AGY_INTERNAL__);
          if (!window.__AGY_BOOT_ACTIVE__ && window.__AGY_BOOT_FINISHED__ && cur.jarvisIgnition !== 'off') {
            triggerPostBootJarvisIgnition(cur, 90);
          }
        }
      })
      .catch(() => { window.__AGY_JARVIS_LOADING__ = false; });
  }

  function tick(forceMetrics = false) {
    const activeShell = findActiveShell();
    if (activeShell) {
      const liveLayer = $id('agy-live-bg-layer');
      if (!liveLayer || liveLayer.tagName !== 'AGY-LIVE-BG' || liveLayer.parentElement !== activeShell) {
        applyTheme({}, { skipSave: true });
      }
    }
    if (window.__AGY_SB_SCROLLER__ && !window.__AGY_SB_SCROLLER__.isConnected) window.__AGY_SB_SCROLLER__ = null;
    if (window.__AGY_HOLE_EL__ && !window.__AGY_HOLE_EL__.isConnected) window.__AGY_HOLE_EL__ = null;
    if (window.__AGY_SIDE_EL__ && !window.__AGY_SIDE_EL__.isConnected) window.__AGY_SIDE_EL__ = null;
    if (window.__AGY_SIDE_WRAP_EL__ && !window.__AGY_SIDE_WRAP_EL__.isConnected) window.__AGY_SIDE_WRAP_EL__ = null;
    if (window.__AGY_GREET_EL__ && !window.__AGY_GREET_EL__.isConnected) window.__AGY_GREET_EL__ = null;
    syncEmptyGreeting();
    injectMainSidebarButton();
    injectSettingsModalButton();
    hookSidebarScroll();
    hookShellMetrics(forceMetrics);
    syncThinkingState();
    syncReaderTools();
    syncJarvisMode();
  }

  function isOwnAgyNode(node) {
    let cur = node && node.nodeType === 1 ? node : (node && node.parentElement);
    for (let d = 0; d < 4 && cur; d++) {
      const id = cur.id;
      if (id && (id.startsWith('agy-') || id.startsWith('antigravity-custom-theme-'))) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function scheduleTick(mutations) {
    let attrChanged = false;
    let hasRelevantDom = !Array.isArray(mutations);
    if (Array.isArray(mutations)) {
      const cached = window.__AGY_GREET_EL__;
      let needGreetScan = !cached || !cached.isConnected;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'attributes') {
          attrChanged = true;
          hasRelevantDom = true;
          continue;
        }
        if (m.type === 'childList') {
          if (isOwnAgyNode(m.target)) continue;
          let hasEl = false;
          for (let j = 0; j < m.addedNodes.length; j++) {
            if (m.addedNodes[j].nodeType === 1) { hasEl = true; break; }
          }
          if (!hasEl) {
            for (let j = 0; j < m.removedNodes.length; j++) {
              if (m.removedNodes[j].nodeType === 1) { hasEl = true; break; }
            }
          }
          if (!hasEl) continue;
          hasRelevantDom = true;
          if (needGreetScan && m.addedNodes.length) {
            const titleEl = document.getElementsByClassName('home-greeting-title')[0];
            if (titleEl) {
              needGreetScan = false;
              syncEmptyGreeting();
              if (typeof window.__AGY_SYNC_CLOCK_NOW__ === 'function') window.__AGY_SYNC_CLOCK_NOW__();
            }
          }
        }
      }
      if (!hasRelevantDom) return;
    }
    if (attrChanged) {
      window.__AGY_FORCE_METRICS__ = true;
      if (window.__AGY_TICK_TIMER__) {
        clearTimeout(window.__AGY_TICK_TIMER__);
        window.__AGY_TICK_TIMER__ = 0;
      }
      if (document.hidden) {
        window.__AGY_TICK_TIMER__ = setTimeout(() => {
          window.__AGY_TICK_TIMER__ = 0;
          const force = Boolean(window.__AGY_FORCE_METRICS__);
          window.__AGY_FORCE_METRICS__ = false;
          tick(force);
        }, 160);
      } else if (!window.__AGY_TICK_RAF__) {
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
    if (!$id('agy-custom-theme-sidebar-btn') && !document.hidden) {
      window.__AGY_TICK_RAF__ = requestAnimationFrame(() => {
        window.__AGY_TICK_RAF__ = 0;
        tick(false);
      });
    } else {
      const sh = findActiveShell();
      const delay = (sh && (sh.dataset.agyRunning === '1' || sh.dataset.agyThinking === '1')) ? 560 : 360;
      window.__AGY_TICK_TIMER__ = setTimeout(() => {
        window.__AGY_TICK_TIMER__ = 0;
        tick(false);
      }, delay);
    }
  }

  function syncLiveMediaAccent(stOverride, forceAnalyze = false, explicitOverrides = null) {
    const st = stOverride || getState();
    if (!st.wpEnabled || st.focusMode) return;
    if (!forceAnalyze && !st.autoMediaProfile && st.uiPalette !== 'adaptive') return;
    const targetUrl = st.wpMode === 'video' ? (st.customVideo || '') : (st.customWp || '');
    if (!targetUrl) return;
    const key = canonicalMediaKey(targetUrl);
    if (!key) return;
    if (!forceAnalyze && window.__AGY_LAST_ACCENT_SYNC_KEY__ === `${key}|${st.uiPalette}`) return;
    window.__AGY_LAST_ACCENT_SYNC_KEY__ = `${key}|${st.uiPalette}`;

    const profiles = st.mediaProfiles || {};
    const saved = profiles[key];
    if (!forceAnalyze && saved && typeof saved === 'object') {
      const patch = {};
      if (st.autoMediaProfile) {
        for (let i = 0; i < PROFILE_FIELDS.length; i++) {
          const f = PROFILE_FIELDS[i];
          if (explicitOverrides && explicitOverrides[f] !== undefined) continue;
          if (saved[f] !== undefined && saved[f] !== st[f]) patch[f] = saved[f];
        }
      }
      if (st.uiPalette === 'adaptive' && saved.adaptiveHex && saved.adaptiveHex !== st.adaptiveHex) {
        patch.adaptiveHex = saved.adaptiveHex;
      }
      if (Object.keys(patch).length > 0) {
        applyTheme(patch, { fromAccentSync: true, debounceSave: true });
      }
      return;
    }

    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base || window.__AGY_ANALYZING_KEY__ === key) return;
    window.__AGY_ANALYZING_KEY__ = key;
    const hdrs = { 'Content-Type': 'application/json' };
    if (window.__AGY_MEDIA_TOKEN__) hdrs['X-Agy-Token'] = String(window.__AGY_MEDIA_TOKEN__);
    fetch(`${base}/analyze_media`, {
      method: 'POST',
      headers: hdrs,
      body: JSON.stringify({ url: targetUrl })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (window.__AGY_ANALYZING_KEY__ === key) window.__AGY_ANALYZING_KEY__ = '';
        if (!d || !d.ok || !d.profile) return;
        const latest = getState();
        const curUrl = latest.wpMode === 'video' ? (latest.customVideo || '') : (latest.customWp || '');
        if (canonicalMediaKey(curUrl) !== key) return;
        const nextProfiles = { ...(latest.mediaProfiles || {}), [key]: d.profile };
        const patch = { mediaProfiles: nextProfiles };
        if (d.profile.adaptiveHex && d.profile.adaptiveHex !== latest.adaptiveHex) {
          patch.adaptiveHex = d.profile.adaptiveHex;
        }
        if (forceAnalyze) {
          Object.assign(patch, d.profile);
        } else if (latest.uiPalette === 'adaptive' && d.profile.adaptiveHex) {
          patch.adaptiveHex = d.profile.adaptiveHex;
        }
        applyTheme(patch, { fromAccentSync: true, debounceSave: true });
      })
      .catch(() => {
        if (window.__AGY_ANALYZING_KEY__ === key) window.__AGY_ANALYZING_KEY__ = '';
      });
  }

  function cycleNextScene(direction = 1, notify = true) {
    const st = getState();
    const isVid = st.wpMode === 'video';
    const kind = isVid ? 'video' : 'image';
    const list = getMediaLibrary(kind, null, isVid ? st.customVideo : st.customWp);
    if (!list || list.length < 2) {
      if (notify) showQuickToast(isVid ? 'Cần ít nhất 2 video trong thư viện để chuyển cảnh' : 'Cần ít nhất 2 ảnh trong thư viện để chuyển cảnh');
      return false;
    }
    const curUrl = isVid ? (st.customVideo || '') : (st.customWp || '');
    const curIdx = list.findIndex((it) => isSameMediaUrl(it.url, curUrl));
    const step = direction < 0 ? -1 : 1;
    const nextIdx = curIdx >= 0 ? (curIdx + step + list.length) % list.length : 0;
    const nextItem = list[nextIdx];
    if (!nextItem || !nextItem.url) return false;
    const patch = isVid
      ? { wpMode: 'video', customVideo: nextItem.url, wpEnabled: true, focusMode: false }
      : { wpMode: 'image', customWp: nextItem.url, wpEnabled: true, focusMode: false };
    applyTheme(patch, { crossfade: !isVid });
    if (notify) {
      const label = deriveMediaName(nextItem.name || nextItem.url, isVid ? 'Video' : 'Ảnh');
      showQuickToast(`⏭ Cảnh nền (${nextIdx + 1}/${list.length}): ${label}`);
    }
    return true;
  }

  window.__AGY_INTERNAL__ = {
    THEMES, BOOT_ASSETS, THEME_KEYS, DEFAULT_THEME_KEY,
    DARK_BUBBLES, DARK_BUBBLE_KEYS, UI_PALETTE_KEYS, resolveUiTheme,
    CODE_FONTS, PROFILE_FIELDS, extractProfileSnapshot, isVideoBatteryBlocked,
    ALL_STORAGE_KEYS,
    CHECK_SVG, INPUT_STYLES, showQuickToast,
    escapeHtml, canonicalMediaKey, isSameMediaUrl, deriveMediaName,
    getMediaLibrary, upsertSavedMedia, removeSavedMediaFromStore,
    normalizeGreetingLines, getState, resolveMediaUrl, sanitizeCssUrl,
    findActiveShell, clearRevealRaf, clearBootTimers, stopBootAudio,
    teardownBootOverlay, scheduleRevealWhenReady, applyTheme,
    syncEmptyGreeting, cycleNextScene, syncLiveMediaAccent,
    mountBootSequence, triggerSketchBloomReveal,
    openCustomThemeModal, openQuickPalette,
    loadLazyModule, setBootBgPaused, releaseOneShotModule, normalizeJarvisStyle, purgeAllRam,
    ptrBus: window.__AGY_PTR_BUS__
  };

  invalidateStateCache();
  clearTitleBarTimers();
  clearWinTimers(false);
  window.__AGY_WIN_BLURRED__ = false;
  window.__AGY_SCROLL_AC__ = new AbortController();
  window.addEventListener('storage', invalidateStateCache, { signal: window.__AGY_SCROLL_AC__.signal });
  const OVERLAYS_STYLE_ID = 'agy-overlays-styles';
  const OVERLAY_NODE_IDS = ['agy-scratch-drawer', 'agy-filmstrip-bar', 'agy-chat-finder', 'agy-wide-inspector', 'agy-sys-inspector', 'agy-cyber-peek-pop'];
  function ensureOverlaysStyles() {
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!baseMedia) return;
    const baseLink = document.getElementById('antigravity-custom-theme-base-css');
    const verMatch = baseLink ? String(baseLink.getAttribute('href') || '').match(/[?&]v=([^&]+)/) : null;
    const qs = verMatch ? `?v=${verMatch[1]}` : '';
    const wantHref = `${baseMedia}/engine/overlays.css${qs}`;
    let el = document.getElementById(OVERLAYS_STYLE_ID);
    if (el && el.tagName !== 'LINK') { el.remove(); el = null; }
    if (!el) {
      el = document.createElement('link');
      el.id = OVERLAYS_STYLE_ID;
      el.rel = 'stylesheet';
      el.href = wantHref;
      (document.head || document.documentElement).appendChild(el);
    } else if (el.getAttribute('href') !== wantHref) {
      el.href = wantHref;
    }
  }
  function maybeDropOverlaysStyles() {
    if (OVERLAY_NODE_IDS.some((id) => document.getElementById(id))) return;
    const el = document.getElementById(OVERLAYS_STYLE_ID);
    if (el) el.remove();
  }
  window.__AGY_ENSURE_OVERLAYS_CSS__ = ensureOverlaysStyles;
  window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ = maybeDropOverlaysStyles;

  function runLazyTool(method) {
    ensureOverlaysStyles();
    loadLazyModule('tools')
      .then((factory) => {
        if (typeof factory !== 'function') return;
        if (!window.__AGY_TOOLS_INST__) {
          window.__AGY_TOOLS_INST__ = factory(window.__AGY_INTERNAL__);
        }
        const inst = window.__AGY_TOOLS_INST__;
        if (inst && typeof inst[method] === 'function') inst[method]();
      })
      .catch(() => {});
  }
  window.__AGY_TOGGLE_SCRATCH__ = () => runLazyTool('toggleScratchDrawer');
  window.__AGY_TOGGLE_RADIAL__ = null;

  function toggleCleanShotMode() {
    const root = document.documentElement;
    if (!root) return false;
    const next = root.dataset.agyCleanShot !== '1';
    if (next) root.dataset.agyCleanShot = '1';
    else delete root.dataset.agyCleanShot;
    showQuickToast(next ? '📷 Clean Screenshot Mode: BẬT (⌃⌥S để thoát)' : '📷 Clean Screenshot Mode: TẮT');
    return next;
  }
  window.__AGY_TOGGLE_CLEAN_SHOT__ = toggleCleanShotMode;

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
      } else if (code === 'KeyS') {
        e.preventDefault();
        toggleCleanShotMode();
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
      } else if (code === 'KeyN') {
        e.preventDefault();
        cycleNextScene(1, true);
      } else if (code === 'KeyJ') {
        e.preventDefault();
        const cur = getState();
        const next = !cur.jarvisMode;
        applyTheme({ jarvisMode: next }, { crossfade: true });
        showQuickToast(next ? '◈ J.A.R.V.I.S. HUD Mode: BẬT (⌃⌥J để thoát)' : '◈ J.A.R.V.I.S. HUD Mode: TẮT (Đã về Obsidian Craft)');
      } else if (code === 'KeyR') {
        e.preventDefault();
        if (typeof window.__AGY_TOGGLE_REDACT__ === 'function') window.__AGY_TOGGLE_REDACT__();
      } else if (code === 'KeyW') {
        e.preventDefault();
        if (typeof window.__AGY_TOGGLE_FILMSTRIP__ === 'function') window.__AGY_TOGGLE_FILMSTRIP__();
      } else if (code === 'KeyD') {
        e.preventDefault();
        if (typeof window.__AGY_TOGGLE_SCRATCH__ === 'function') window.__AGY_TOGGLE_SCRATCH__();
      } else if (code === 'KeyL') {
        e.preventDefault();
        if (typeof window.__AGY_FOCUS_SB_FILTER__ === 'function') window.__AGY_FOCUS_SB_FILTER__();
      } else if (code === 'KeyE') {
        e.preventDefault();
        const next = !getState().eyeCareAmber;
        applyTheme({ eyeCareAmber: next });
        showQuickToast(next ? '🟠 Golden Amber Eye-Care: BẬT (⌃⌥E)' : '🟠 Golden Amber Eye-Care: TẮT');
      } else if (code === 'Slash') {
        e.preventDefault();
        openShortcutCheatSheet();
      } else if (code === 'ArrowUp' || code === 'ArrowDown') {
        e.preventDefault();
        const rawD = Number(getState().dimming);
        const curDim = Number.isFinite(rawD) ? rawD : 28;
        const delta = code === 'ArrowUp' ? 5 : -5;
        const nextDim = Math.max(0, Math.min(92, curDim + delta));
        applyTheme({ dimming: nextDim }, { debounceSave: true });
        showQuickToast(`Độ tối nền (Dim): ${nextDim}% (⌃⌥↑/↓)`);
      }
    }
  }, { capture: true, signal: window.__AGY_SCROLL_AC__.signal });
  function syncIdleAttr(stOverride) {
    const root = document.documentElement;
    if (!root) return;
    const st = stOverride || getState();
    const idle = Boolean(document.hidden || window.__AGY_WIN_BLURRED__ || isVideoBatteryBlocked(st));
    if (idle) {
      if (root.dataset.agyIdle !== '1') root.dataset.agyIdle = '1';
    } else if (root.dataset.agyIdle) {
      delete root.dataset.agyIdle;
    }
  }

  window.addEventListener('load', () => scheduleTitleBarSync(), { signal: window.__AGY_SCROLL_AC__.signal });
  window.addEventListener('blur', () => {
    if (window.__AGY_WIN_BLUR_TIMER__) clearTimeout(window.__AGY_WIN_BLUR_TIMER__);
    window.__AGY_WIN_BLUR_TIMER__ = setTimeout(() => {
      window.__AGY_WIN_BLUR_TIMER__ = 0;
      if (document.hasFocus()) return;
      window.__AGY_WIN_BLURRED__ = true;
      const cur = getState();
      syncIdleAttr(cur);
      if (typeof window.__AGY_PET_STOP_ARCS__ === 'function') {
        try { window.__AGY_PET_STOP_ARCS__(); } catch (e) {}
      }
      if (window.__AGY_SSE_PAUSE_T__) clearTimeout(window.__AGY_SSE_PAUSE_T__);
      window.__AGY_SSE_PAUSE_T__ = setTimeout(() => {
        window.__AGY_SSE_PAUSE_T__ = 0;
        if (document.hidden || !document.hasFocus()) closeAgyEvents();
      }, 15000);
      if (!cur.pauseOnBlur) return;
      if (typeof window.__AGY_JARVIS_SET_PAUSED__ === 'function') {
        try { window.__AGY_JARVIS_SET_PAUSED__(true, false); } catch (e) {}
      }
      const vid = $id('agy-live-bg-video');
      if (vid && !vid.paused) {
        vid.dataset.agyPausedByBlur = '1';
        vid.pause();
      }
      scheduleVideoHibernation(35000);
      scheduleIdleSelfDiet(180000);
    }, 1500);
  }, { signal: window.__AGY_SCROLL_AC__.signal });
  window.addEventListener('focus', () => {
    cancelIdleSelfDiet();
    if (window.__AGY_SSE_PAUSE_T__) {
      clearTimeout(window.__AGY_SSE_PAUSE_T__);
      window.__AGY_SSE_PAUSE_T__ = 0;
    }
    if (window.__AGY_WIN_BLUR_TIMER__) {
      clearTimeout(window.__AGY_WIN_BLUR_TIMER__);
      window.__AGY_WIN_BLUR_TIMER__ = 0;
    }
    window.__AGY_WIN_BLURRED__ = false;
    syncIdleAttr();
    syncTitleBarOverlay();
    if (!window.__AGY_SSE__) connectAgyEvents();
    checkSysPower(true);
    const curF = getState();
    const dnPhase = getDayNightProfile(curF).phase;
    if (typeof window.__AGY_JARVIS_SET_PAUSED__ === 'function') {
      try { window.__AGY_JARVIS_SET_PAUSED__(false, false); } catch (e) {}
    }
    const woke = wakeHibernatedVideo();
    if (!woke && curF.nightDim && window.__AGY_LAST_NIGHT_PHASE__ !== undefined && window.__AGY_LAST_NIGHT_PHASE__ !== dnPhase) {
      window.__AGY_LAST_NIGHT_PHASE__ = dnPhase;
      applyTheme({}, { skipSave: true });
    }
    window.__AGY_LAST_NIGHT_PHASE__ = dnPhase;
    const vid = $id('agy-live-bg-video');
    if (!woke && vid && vid.dataset.agyPausedByBlur === '1') {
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
        syncIdleAttr(st);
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
  window.addEventListener('popstate', () => scheduleTick(), { signal: window.__AGY_SCROLL_AC__.signal });
  document.addEventListener('visibilitychange', () => {
    syncIdleAttr();
    const vid = $id('agy-live-bg-video');
    if (document.hidden) {
      if (window.__AGY_SSE_PAUSE_T__) {
        clearTimeout(window.__AGY_SSE_PAUSE_T__);
        window.__AGY_SSE_PAUSE_T__ = 0;
      }
      closeAgyEvents();
      if (typeof window.__AGY_JARVIS_SET_PAUSED__ === 'function') {
        try { window.__AGY_JARVIS_SET_PAUSED__(true, true); } catch (e) {}
      }
      if (typeof window.__AGY_PET_STOP_ARCS__ === 'function') {
        try { window.__AGY_PET_STOP_ARCS__(); } catch (e) {}
      }
      if (vid && !vid.paused) {
        vid.dataset.agyPausedByHidden = '1';
        vid.pause();
      }
      scheduleVideoHibernation(15000);
      scheduleIdleSelfDiet(90000);
      return;
    }
    cancelIdleSelfDiet();
    if (window.__AGY_SSE_PAUSE_T__) {
      clearTimeout(window.__AGY_SSE_PAUSE_T__);
      window.__AGY_SSE_PAUSE_T__ = 0;
    }
    if (!window.__AGY_SSE__) connectAgyEvents();
    syncTitleBarOverlay();
    scheduleTick();
    if (typeof window.__AGY_JARVIS_SET_PAUSED__ === 'function') {
      try { window.__AGY_JARVIS_SET_PAUSED__(false, false); } catch (e) {}
    }
    if (wakeHibernatedVideo()) return;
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
  const staleSheet = $id('agy-shortcut-sheet-backdrop');
  if (staleSheet) staleSheet.remove();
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
  const PERSISTENT_AGY_IDS = new Set([
    'agy-prompt-pill',
    'agy-composer-pet',
    'agy-micro-hud',
    'agy-ambient-clock',
    'agy-comp-ctx-line',
    'agy-comp-wpm',
    'agy-jarvis-frame',
    'agy-jarvis-composer-core',
    'agy-jarvis-hdr-ticker',
  ]);
  const AGY_LEAF_CLASSES = ['agy-code-bar', 'agy-tbl-bar', 'agy-turn-star', 'agy-turn-copy', 'agy-bg-ripple', 'agy-pet-spark', 'agy-pet-orb', 'agy-pet-beam', 'agy-mini-toc', 'agy-code-expand-pill'];
  const isAgyDomNode = (n) => {
    if (!n || n.nodeType !== 1) return false;
    const id = typeof n.id === 'string' ? n.id : '';
    if (id && (id.startsWith('agy-') || id.startsWith('antigravity-custom-theme-'))) return true;
    const cl = n.classList;
    if (!cl || !cl.length) return false;
    for (let i = 0; i < AGY_LEAF_CLASSES.length; i++) {
      if (cl.contains(AGY_LEAF_CLASSES[i])) return true;
    }
    return false;
  };
  const isInsideAgyNode = (n) => {
    let cur = n && n.nodeType === 1 ? n : (n && n.parentElement ? n.parentElement : null);
    for (let d = 0; cur && d < 6; d++) {
      if (isAgyDomNode(cur)) return true;
      if (cur === document.body || cur === document.documentElement) break;
      cur = cur.parentElement;
    }
    return false;
  };
  window.__AGY_MODAL_OBSERVER__ = new MutationObserver((records) => {
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      if (r.type === 'attributes') {
        if (isAgyDomNode(r.target) || (r.attributeName && r.attributeName.startsWith('data-agy-'))) continue;
        scheduleTick();
        return;
      }
      if (isInsideAgyNode(r.target)) continue;
      if (r.target && r.target.nodeType === 1 && r.target.dataset && r.target.dataset.agyRichDone === '1') continue;
      const added = r.addedNodes;
      const removed = r.removedNodes;
      for (let j = 0; j < removed.length; j++) {
        const rn = removed[j];
        if (rn && rn.nodeType === 1 && ((rn.id && PERSISTENT_AGY_IDS.has(rn.id)) || (rn.querySelector && rn.querySelector('#agy-prompt-pill,#agy-composer-pet,#agy-micro-hud,#agy-ambient-clock,#agy-jarvis-composer-core')))) {
          scheduleTick();
          return;
        }
      }
      let onlyAgy = (added.length + removed.length) > 0;
      for (let j = 0; onlyAgy && j < added.length; j++) if (!isAgyDomNode(added[j])) onlyAgy = false;
      for (let j = 0; onlyAgy && j < removed.length; j++) if (!isAgyDomNode(removed[j])) onlyAgy = false;
      if (!onlyAgy) {
        scheduleTick();
        return;
      }
    }
  });
  const observeRoot = document.body || document.documentElement;
  if (observeRoot) {
    window.__AGY_MODAL_OBSERVER__.observe(observeRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-has-browser-hole', 'data-browser-hole', 'data-side-panel-open', 'data-aux-pane-open', 'data-testid']
    });
  }
  tick(true);
  connectAgyEvents();
  checkSysPower(false);

  // P3: Low-priority idle pre-warm of lazy modules into browser HTTP/daemon RAM cache
  const prewarmLazy = () => {
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base || document.hidden) return;
    const v = encodeURIComponent(BUILD_VER);
    ['jarvis.js', 'jarvis.css', 'palette.js'].forEach((f) => {
      try { fetch(`${base}/engine/${f}?v=${v}`, { priority: 'low', cache: 'force-cache' }).catch(() => {}); } catch (e) {}
    });
  };
  if (typeof requestIdleCallback === 'function') {
    setTimeout(() => { try { requestIdleCallback(prewarmLazy, { timeout: 4000 }); } catch (e) { prewarmLazy(); } }, 2800);
  } else {
    setTimeout(prewarmLazy, 3200);
  }

  return 'Antigravity Custom Theme Engine Ready!';
})();
