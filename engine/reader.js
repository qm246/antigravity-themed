window.__AGY_LAZY_READER__ = function(ctx) {
  const {
    THEMES,
    BOOT_ASSETS,
    DEFAULT_THEME_KEY,
    resolveUiTheme,
    getState,
    findActiveShell,
    resolveMediaUrl,
    sanitizeCssUrl,
    escapeHtml,
    showQuickToast,
    applyTheme,
    openCustomThemeModal,
  } = ctx;

  const STYLE_ID = 'agy-reader-styles';
  const MAP_ID = 'agy-conv-map';
  const TIP_ID = 'agy-conv-map-tip';
  const PROG_ID = 'agy-read-progress';
  const HORIZON_ID = 'agy-horizon-glow';
  const EDGE_TOP_ID = 'agy-edge-top';
  const EDGE_BOT_ID = 'agy-edge-bot';
  const CLOCK_ID = 'agy-ambient-clock';
  const RETICLES_ID = 'agy-home-reticles';
  const INSPECTOR_ID = 'agy-sys-inspector';
  const HUD_ID = 'agy-micro-hud';
  const LB_ID = 'agy-img-lightbox';
  const FINDER_ID = 'agy-chat-finder';
  const WIDE_ID = 'agy-wide-inspector';
  const PIN_STORE_KEY = 'agy_conv_pins_v1';
  const POMO_STORE_KEY = 'agy_pomo_v1';

  ['__AGY_READER_AC__', '__AGY_CRAFT_AC__', '__AGY_V10_AC__', '__AGY_AUDIO_AC__', '__AGY_CLOCK_VIS_AC__', '__AGY_INSP_AC__', '__AGY_PARALLAX_AC__'].forEach((k) => {
    if (window[k]) {
      try { window[k].abort(); } catch (e) {}
      window[k] = null;
    }
  });
  if (window.__AGY_PARALLAX_RAF__) {
    cancelAnimationFrame(window.__AGY_PARALLAX_RAF__);
    window.__AGY_PARALLAX_RAF__ = 0;
  }
  ['__AGY_CLOCK_TIMER__', '__AGY_TELEM_TIMER__', '__AGY_POMO_TIMER__'].forEach((k) => {
    if (window[k]) {
      clearTimeout(window[k]);
      clearInterval(window[k]);
      window[k] = 0;
    }
  });
  if (window.__AGY_AMBIENT_AUDIO__) {
    try { window.__AGY_AMBIENT_AUDIO__.stopNow(); } catch (e) {}
    window.__AGY_AMBIENT_AUDIO__ = null;
  }
  window.__AGY_READER_CALM_BOUND__ = false;
  window.__AGY_CRAFT_SCROLLER__ = null;
  window.__AGY_SIDEBAR_SCROLLER__ = null;
  window.__AGY_MAIN_BODY__ = null;
  window.__AGY_GREET_EL__ = null;
  window.__AGY_ACTIVE_TURN_IDX__ = -1;
  window.__AGY_ACTIVE_PATH__ = '';
  window.__AGY_ACTIVE_ROW__ = null;
  window.__AGY_MAP_SIG__ = '';
  window.__AGY_MAP_FAST__ = '';
  window.__AGY_HUD_SIG__ = '';
  window.__AGY_CLOCK_SIG__ = '';
  window.__AGY_TELEM_SIG__ = '';
  window.__AGY_LAST_MSG_CNT__ = -1;
  [STYLE_ID, LB_ID, FINDER_ID, WIDE_ID, HORIZON_ID, EDGE_TOP_ID, EDGE_BOT_ID, CLOCK_ID, RETICLES_ID, INSPECTOR_ID, HUD_ID].forEach((id) => {
    const n = document.getElementById(id);
    if (n) n.remove();
  });

  const LANG_SHORT = {
    python: 'PY', py: 'PY',
    javascript: 'JS', js: 'JS', jsx: 'JSX',
    typescript: 'TS', ts: 'TS', tsx: 'TSX',
    bash: 'SH', sh: 'SH', zsh: 'ZSH', shell: 'SH', console: 'SH',
    rust: 'RS', rs: 'RS',
    cpp: 'C++', 'c++': 'C++', c: 'C',
    sql: 'SQL', json: 'JSON', yaml: 'YAML', yml: 'YAML',
    html: 'HTML', xml: 'XML', css: 'CSS', http: 'HTTP',
    go: 'GO', java: 'JAVA', php: 'PHP', ruby: 'RB', diff: 'DIFF', md: 'MD', markdown: 'MD',
  };

  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (/^[0-9a-f]{6}$/i.test(clean)) {
      return `${parseInt(clean.slice(0, 2), 16)}, ${parseInt(clean.slice(2, 4), 16)}, ${parseInt(clean.slice(4, 6), 16)}`;
    }
    if (/^[0-9a-f]{3}$/i.test(clean)) {
      return `${parseInt(clean[0] + clean[0], 16)}, ${parseInt(clean[1] + clean[1], 16)}, ${parseInt(clean[2] + clean[2], 16)}`;
    }
    return '148, 163, 184';
  }

  function getActiveAccent() {
    const st = getState();
    const baseTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const uiTh = resolveUiTheme(baseTh, st);
    return { accent: uiTh.primary || '#94a3b8' };
  }

  function ensureStyles(accent, craftOn) {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    const styleKey = `v20:${accent}:${craftOn ? 1 : 0}`;
    if (el.dataset.accent === styleKey) return;
    el.dataset.accent = styleKey;

    const accentRgb = hexToRgb(accent);
    const AR = '.agy-shell [data-testid="agent-response"]';
    const SP = '.agy-shell [data-side-panel-body="true"]';
    const DOC = `:is(${AR},${SP})`;
    const craftCss = craftOn ? `
      .agy-shell ::selection { background: rgba(${accentRgb}, 0.34) !important; color: #ffffff !important; }
      ${AR} {
        contain: layout style !important;
        background-image: linear-gradient(180deg, rgba(255,255,255,0.036) 0%, transparent 54px) !important;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.11), 0 6px 18px rgba(0, 0, 0, 0.42) !important;
        transition: border-color 0.2s ease !important;
      }
      ${AR}:hover { border-color: rgba(255,255,255,0.18) !important; }
      .agy-shell [data-testid="user-message"] { contain: layout style !important; }
      .agy-shell [data-agy-cv="1"] { content-visibility: auto !important; contain-intrinsic-size: auto 240px !important; }
      .agy-shell .surface-composer-card { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 10px 30px rgba(0, 0, 0, 0.48) !important; }
      #agy-custom-theme-modal-dialog { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 28px 72px rgba(0, 0, 0, 0.92) !important; }
      ${DOC} pre { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.085), 0 6px 20px rgba(0, 0, 0, 0.46) !important; }
      ${DOC} h2 { border-left: 2.5px solid ${accent} !important; padding-left: 9px !important; letter-spacing: -0.012em !important; }
      ${DOC} h3 { letter-spacing: -0.008em !important; color: #f8fafc !important; }
      ${DOC} strong { color: #ffffff !important; }
      ${DOC} hr { border: none !important; height: 1px !important; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent) !important; margin: 1.15em 0 !important; }
      ${DOC} li::marker { color: rgba(${accentRgb}, 0.86) !important; font-weight: 600 !important; }
      ${DOC} kbd {
        display: inline-block !important; padding: 1px 5.5px !important;
        font-family: 'SF Mono', ui-monospace, Menlo, monospace !important; font-size: 0.84em !important; line-height: 1.35 !important;
        color: #f1f5f9 !important; background: rgba(14, 19, 31, 0.94) !important;
        border: 1px solid rgba(255, 255, 255, 0.17) !important; border-bottom-width: 2px !important; border-radius: 5px !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
      }
      ${DOC} a[href^="file://"] {
        display: inline-flex !important; align-items: center !important; padding: 0 5.5px !important; margin: 0 1px !important;
        border-radius: 5px !important; background: rgba(10, 14, 24, 0.72) !important; border: 1px solid rgba(${accentRgb}, 0.25) !important;
        text-decoration: none !important; font-family: 'SF Mono', ui-monospace, Menlo, monospace !important; font-size: 0.9em !important;
        transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease !important;
      }
      ${DOC} a[href^="file://"]:hover { border-color: ${accent} !important; background: rgba(${accentRgb}, 0.16) !important; color: #ffffff !important; }
      ${DOC} blockquote { background-image: linear-gradient(90deg, rgba(${accentRgb}, 0.09) 0%, transparent 100%) !important; }
      ${DOC} .md-table-frame { border: 1px solid rgba(255, 255, 255, 0.09) !important; border-radius: 9px !important; overflow: hidden !important; }
      ${SP} { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09) !important; }
      [data-agy-side-scroller="1"][data-agy-fade="both"] { -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 16px, #000 calc(100% - 18px), transparent 100%); mask-image: linear-gradient(to bottom, transparent 0%, #000 16px, #000 calc(100% - 18px), transparent 100%); }
      [data-agy-side-scroller="1"][data-agy-fade="top"] { -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 16px, #000 100%); mask-image: linear-gradient(to bottom, transparent 0%, #000 16px, #000 100%); }
      [data-agy-side-scroller="1"][data-agy-fade="bot"] { -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 18px), transparent 100%); mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 18px), transparent 100%); }
      .agy-shell [data-testid="new-conversation-button"] { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 3px 12px rgba(0, 0, 0, 0.36) !important; transition: border-color 0.16s ease, box-shadow 0.18s ease, transform 0.15s ease !important; }
      .agy-shell [data-testid="new-conversation-button"]:hover { border-color: ${accent} !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 4px 16px rgba(${accentRgb}, 0.20) !important; transform: translateY(-0.5px) !important; }
      .agy-shell [data-testid="model-selector-trigger"], .agy-shell [data-testid="permissions-selector-trigger"] { transition: background 0.15s ease, border-color 0.15s ease !important; border: 1px solid transparent !important; }
      .agy-shell [data-testid="model-selector-trigger"]:hover, .agy-shell [data-testid="permissions-selector-trigger"]:hover { background: rgba(255, 255, 255, 0.07) !important; border-color: rgba(${accentRgb}, 0.28) !important; }
      .agy-shell button[aria-label="Copy"], .agy-shell [data-testid="revert-button"] { border-radius: 6px !important; transition: background 0.14s ease, color 0.14s ease !important; }
      .agy-shell button[aria-label="Copy"]:hover, .agy-shell [data-testid="revert-button"]:hover { background: rgba(255, 255, 255, 0.09) !important; color: #ffffff !important; }
      @keyframes agyTurnIn { 0% { opacity: 0.01; transform: translateY(5px); } 100% { opacity: 1; transform: translateY(0); } }
      .agy-shell [data-testid="user-message"], ${AR} { animation: agyTurnIn 0.2s cubic-bezier(0.22, 1, 0.36, 1) !important; }
      #${HORIZON_ID} { position: absolute; top: 0; left: 0; right: 0; height: 210px; pointer-events: none; z-index: 0; background: radial-gradient(ellipse 68% 100% at 50% 0%, rgba(var(--agy-react-rgb,${accentRgb}), 0.095) 0%, transparent 72%); }
      ${DOC} img[data-agy-zoomable="1"], .agy-shell [data-testid="user-message"] img[data-agy-zoomable="1"] { cursor: zoom-in !important; border-radius: 8px !important; transition: transform 0.18s ease, box-shadow 0.18s ease !important; }
      ${DOC} img[data-agy-zoomable="1"]:hover, .agy-shell [data-testid="user-message"] img[data-agy-zoomable="1"]:hover { box-shadow: 0 0 0 1.5px rgba(${accentRgb}, 0.55), 0 10px 26px rgba(0, 0, 0, 0.62) !important; }
      .agy-shell [data-testid="worked-for-collapsible"] { border: 1px solid rgba(255, 255, 255, 0.085) !important; border-radius: 10px !important; background: rgba(8, 11, 18, 0.56) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 3px 12px rgba(0, 0, 0, 0.30) !important; transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease !important; }
      .agy-shell [data-testid="worked-for-collapsible"]:hover { border-color: rgba(${accentRgb}, 0.38) !important; background: rgba(12, 16, 26, 0.78) !important; }
      .agy-shell [data-testid="worked-for-collapsible"] button[aria-expanded="true"] { color: #f8fafc !important; }
      .agy-shell [data-testid="worked-for-collapsible"] > div > div + div, .agy-shell [data-testid="worked-for-collapsible"] [role="region"] { border-left: 1.5px solid rgba(${accentRgb}, 0.36) !important; margin-left: 11px !important; padding-left: 10px !important; }
      .agy-shell [data-testid="step-plan"] { background: rgba(8, 11, 19, 0.72) !important; border: 1px solid rgba(255, 255, 255, 0.10) !important; border-radius: 11px !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 6px 20px rgba(0, 0, 0, 0.38) !important; }
      .agy-shell [data-testid="step-plan-chip"] { background: rgba(${accentRgb}, 0.14) !important; border: 1px solid rgba(${accentRgb}, 0.30) !important; border-radius: 999px !important; }
      .agy-shell [data-testid="step-plan-item"] { border-left: 1.5px solid rgba(${accentRgb}, 0.24) !important; padding-left: 8px !important; transition: border-color 0.15s ease, background 0.15s ease !important; }
      .agy-shell [data-testid="step-plan-item"]:hover { border-left-color: ${accent} !important; background: rgba(255, 255, 255, 0.03) !important; }
      .agy-shell [data-testid="changed-files-card"] { background: rgba(8, 12, 20, 0.76) !important; border: 1px solid rgba(255, 255, 255, 0.11) !important; border-radius: 11px !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 6px 20px rgba(0, 0, 0, 0.40) !important; transition: border-color 0.18s ease !important; }
      .agy-shell [data-testid="changed-files-card"]:hover { border-color: rgba(${accentRgb}, 0.36) !important; }
      .agy-shell [data-testid="changed-files-card-review"] { border: 1px solid rgba(${accentRgb}, 0.34) !important; background: rgba(${accentRgb}, 0.14) !important; border-radius: 7px !important; transition: background 0.15s ease, border-color 0.15s ease !important; }
      .agy-shell [data-testid="changed-files-card-review"]:hover { background: rgba(${accentRgb}, 0.24) !important; border-color: ${accent} !important; }
      .agy-shell [data-testid="load-older-messages-button"] { background: rgba(9, 13, 22, 0.80) !important; border: 1px solid rgba(255, 255, 255, 0.13) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 14px rgba(0, 0, 0, 0.44) !important; border-radius: 999px !important; transition: border-color 0.15s ease, background 0.15s ease !important; }
      .agy-shell [data-testid="load-older-messages-button"]:hover { border-color: ${accent} !important; background: rgba(14, 19, 32, 0.92) !important; }
      .agy-shell button[aria-label="Scroll to Bottom"] { background: rgba(8, 11, 19, 0.90) !important; border: 1px solid rgba(255, 255, 255, 0.14) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 8px 22px rgba(0, 0, 0, 0.62) !important; transition: border-color 0.16s ease, transform 0.16s ease, background 0.16s ease !important; }
      .agy-shell button[aria-label="Scroll to Bottom"]:hover {
        border-color: ${accent} !important;
        background: rgba(14, 18, 30, 0.96) !important;
        transform: translateY(-1px) !important;
      }
      .agy-shell .bg-sidebar [data-testid="conversation-row-sidebar"] {
        transition: background 0.16s ease, box-shadow 0.16s ease !important;
        border-radius: 7px !important;
      }
      .agy-shell .bg-sidebar [data-testid="conversation-row-sidebar"]:hover {
        box-shadow: inset 2px 0 0 ${accent} !important;
      }
      .agy-shell .bg-sidebar [data-testid="conversation-row-sidebar"][data-agy-active-conv="1"] {
        background: linear-gradient(90deg, rgba(${accentRgb}, 0.18) 0%, rgba(255, 255, 255, 0.05) 100%) !important;
        box-shadow: inset 2.5px 0 0 ${accent}, inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
      }
      [data-radix-popper-content-wrapper] [role="menu"],
      [data-radix-popper-content-wrapper] [role="listbox"],
      [data-radix-popper-content-wrapper] [data-radix-menu-content],
      [data-radix-popper-content-wrapper] [role="dialog"] {
        background: rgba(9, 12, 19, 0.97) !important;
        border: 1px solid rgba(255, 255, 255, 0.13) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 20px 54px rgba(0, 0, 0, 0.82) !important;
        backdrop-filter: none !important;
      }
      [data-radix-popper-content-wrapper] [role="menuitem"][data-highlighted],
      [data-radix-popper-content-wrapper] [role="option"][data-highlighted] {
        background: rgba(${accentRgb}, 0.16) !important;
        box-shadow: inset 2px 0 0 ${accent} !important;
      }
      #${EDGE_TOP_ID},
      #${EDGE_BOT_ID} {
        position: absolute;
        left: 0;
        right: 0;
        height: 22px;
        pointer-events: none;
        z-index: 12;
        opacity: 0;
        transition: opacity 0.2s ease;
      }
      #${EDGE_TOP_ID} { top: 0; background: linear-gradient(to bottom, rgba(4, 6, 12, 0.58) 0%, transparent 100%); }
      #${EDGE_BOT_ID} { bottom: 0; background: linear-gradient(to top, rgba(4, 6, 12, 0.52) 0%, transparent 100%); }
      #${EDGE_TOP_ID}.agy-edge-on,
      #${EDGE_BOT_ID}.agy-edge-on {
        opacity: 1;
      }
      [data-agy-sidebar-scroller="1"][data-agy-fade="both"] {
        -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 14px, #000 calc(100% - 16px), transparent 100%);
        mask-image: linear-gradient(to bottom, transparent 0%, #000 14px, #000 calc(100% - 16px), transparent 100%);
      }
      [data-agy-sidebar-scroller="1"][data-agy-fade="top"] {
        -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 14px, #000 100%);
        mask-image: linear-gradient(to bottom, transparent 0%, #000 14px, #000 100%);
      }
      [data-agy-sidebar-scroller="1"][data-agy-fade="bot"] {
        -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 16px), transparent 100%);
        mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 16px), transparent 100%);
      }
      #${PROG_ID} {
        contain: strict;
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 1.5px;
        z-index: 28;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.25s ease;
        overflow: hidden;
      }
      #${PROG_ID}.agy-prog-on {
        opacity: 0.92;
      }
      #${PROG_ID} > i {
        display: block;
        width: 100%;
        height: 100%;
        transform-origin: left center;
        transform: scaleX(0);
        background: linear-gradient(90deg, rgba(255, 255, 255, 0.14) 0%, rgb(var(--agy-react-rgb, ${accentRgb})) 74%, #ffffff 100%);
        box-shadow: 0 0 8px rgba(var(--agy-react-rgb, ${accentRgb}), 0.85);
        will-change: transform;
      }
    ` : '';

    el.textContent = `
      ${DOC} :is(.md-table-bleed,.md-table-host){width:100%!important;min-width:0!important;max-width:100%!important;margin:0!important;left:auto!important;right:auto!important;transform:none!important;box-sizing:border-box!important;}
      ${DOC} :is(.md-table-scroll,.agy-table-scroll-wrap){display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;padding:0 0 2px!important;box-sizing:border-box!important;scrollbar-width:auto!important;scrollbar-color:auto!important;}
      ${DOC} .md-table-frame{width:fit-content!important;min-width:100%!important;max-width:none!important;margin:0!important;transform:none!important;box-sizing:border-box!important;}
      ${DOC} :is(.md-table-scroll,.agy-table-scroll-wrap)::-webkit-scrollbar{height:8px!important;display:block!important;}
      ${DOC} :is(.md-table-scroll,.agy-table-scroll-wrap)::-webkit-scrollbar-track{background:rgba(255,255,255,0.06)!important;border-radius:9999px!important;}
      ${DOC} :is(.md-table-scroll,.agy-table-scroll-wrap)::-webkit-scrollbar-thumb{background:rgba(148,163,184,0.48)!important;border-radius:9999px!important;}
      ${DOC} :is(.md-table-scroll,.agy-table-scroll-wrap)::-webkit-scrollbar-thumb:hover{background:rgba(148,163,184,0.72)!important;}
      ${DOC} table{width:100%!important;min-width:100%!important;max-width:none!important;margin:0!important;table-layout:auto!important;box-sizing:border-box!important;}
      ${DOC} :is(th,td){max-width:none!important;white-space:normal!important;word-break:normal!important;overflow-wrap:break-word!important;padding:8px 12px!important;}
      ${DOC} :is(td,th) .inline-pill-wrap{min-width:0!important;}
      #agy-live-bg-layer::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
        background: rgba(2, 4, 9, 0.24);
        opacity: 0;
        transition: opacity 0.34s ease;
      }
      .agy-shell[data-agy-calm="1"] #agy-live-bg-layer::after {
        opacity: 1;
      }
      @keyframes agyScanSweep {
        0% { top: -8px; opacity: 0; transform: scaleX(0.45); }
        16% { opacity: 0.96; transform: scaleX(1); }
        82% { opacity: 0.85; transform: scaleX(1.04); }
        100% { top: calc(100% + 8px); opacity: 0; transform: scaleX(0.55); }
      }
      @keyframes agyClkMaskIn {
        0% { opacity: 0; clip-path: inset(0 0 100% 0); transform: translateY(5px); }
        25% { opacity: 1; }
        100% { opacity: 1; clip-path: inset(0 0 0 0); transform: translateY(0); }
      }
      @keyframes agyMetaSlide {
        0% { opacity: 0; transform: translateY(7px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes agyTelemPop {
        0% { opacity: 0; transform: translateY(6px) scale(0.97); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes agyRetLock1 {
        0% { opacity: 0; transform: translate(-16px, -16px); }
        100% { opacity: 1; transform: translate(0, 0); }
      }
      @keyframes agyRetLock2 {
        0% { opacity: 0; transform: translate(16px, -16px); }
        100% { opacity: 1; transform: translate(0, 0); }
      }
      @keyframes agyRetLock3 {
        0% { opacity: 0; transform: translate(-16px, 16px); }
        100% { opacity: 1; transform: translate(0, 0); }
      }
      @keyframes agyRetLock4 {
        0% { opacity: 0; transform: translate(16px, 16px); }
        100% { opacity: 1; transform: translate(0, 0); }
      }
      .agy-shell [data-main-content-body="true"] {
        position: relative !important;
      }
      #${CLOCK_ID} {
        contain: layout style !important;
        position: absolute !important;
        top: clamp(28px, 9.5%, 94px) !important;
        left: 0 !important;
        right: 0 !important;
        bottom: auto !important;
        width: max-content !important;
        max-width: calc(100% - 32px) !important;
        margin-inline: auto !important;
        z-index: 3 !important;
        pointer-events: none !important;
        user-select: none;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        text-align: center !important;
      }
      #${CLOCK_ID} .agy-clk-scan {
        position: absolute;
        left: -26px;
        right: -26px;
        top: -8px;
        height: 1.5px;
        border-radius: 999px;
        pointer-events: none;
        background: linear-gradient(90deg, transparent 0%, rgba(var(--agy-react-rgb, ${accentRgb}), 0.45) 18%, rgba(255, 255, 255, 0.96) 50%, rgba(var(--agy-react-rgb, ${accentRgb}), 0.45) 82%, transparent 100%);
        box-shadow: 0 0 12px rgba(var(--agy-react-rgb, ${accentRgb}), 0.85), 0 0 24px rgba(var(--agy-react-rgb, ${accentRgb}), 0.42);
        will-change: top, transform, opacity;
        animation: agyScanSweep 0.48s cubic-bezier(0.22, 1, 0.36, 1) 0.02s both;
      }
      #${CLOCK_ID} .agy-clk-time {
        display: inline-flex;
        align-items: baseline;
        justify-content: center;
        gap: 0.04em;
        font-family: 'SF Pro Display', -apple-system, 'Avenir Next', system-ui, sans-serif;
        font-size: clamp(48px, 5.4vw, 72px);
        font-weight: 200;
        letter-spacing: -0.025em;
        line-height: 0.98;
        font-variant-numeric: tabular-nums;
        filter: drop-shadow(0 6px 24px rgba(0, 0, 0, 0.80)) drop-shadow(0 0 22px rgba(var(--agy-react-rgb, ${accentRgb}), 0.26));
        transition: filter 0.45s ease;
        will-change: clip-path, transform, opacity;
        animation: agyClkMaskIn 0.44s cubic-bezier(0.16, 1, 0.3, 1) 0.04s both;
      }
      #${CLOCK_ID} .agy-clk-num {
        background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 52%, rgba(203, 213, 225, 0.78) 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        color: #f8fafc;
      }
      #${CLOCK_ID} .agy-clk-sep {
        display: inline-block;
        transform: translateY(-0.075em);
        padding: 0 0.02em;
        font-weight: 200;
        color: rgb(var(--agy-react-rgb, ${accentRgb}));
        opacity: 0.86;
        text-shadow: 0 0 14px rgba(var(--agy-react-rgb, ${accentRgb}), 0.58);
        transition: color 0.45s ease, text-shadow 0.45s ease;
      }
      #${CLOCK_ID} .agy-clk-meta {
        margin-top: 10px;
        display: inline-flex;
        align-items: center;
        gap: 9px;
        animation: agyMetaSlide 0.38s cubic-bezier(0.16, 1, 0.3, 1) 0.14s both;
      }
      #${CLOCK_ID} .agy-clk-rail {
        width: 24px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(var(--agy-react-rgb, ${accentRgb}), 0.65));
        transition: background 0.45s ease;
      }
      #${CLOCK_ID} .agy-clk-rail-r {
        background: linear-gradient(90deg, rgba(var(--agy-react-rgb, ${accentRgb}), 0.65), transparent);
      }
      #${CLOCK_ID} .agy-clk-sub {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 10.5px;
        font-weight: 500;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: rgba(241, 245, 249, 0.82);
        text-shadow: 0 1px 10px rgba(0, 0, 0, 0.90);
      }
      #${CLOCK_ID} .agy-clk-dot {
        width: 4.5px;
        height: 4.5px;
        border-radius: 999px;
        background: rgb(var(--agy-react-rgb, ${accentRgb}));
        box-shadow: 0 0 8px rgba(var(--agy-react-rgb, ${accentRgb}), 0.88);
        flex-shrink: 0;
        transition: background 0.45s ease, box-shadow 0.45s ease;
      }
      #${CLOCK_ID} .agy-clk-op {
        color: rgb(var(--agy-react-rgb, ${accentRgb}));
        font-weight: 600;
        transition: color 0.45s ease;
      }
      #${CLOCK_ID} .agy-clk-telem {
        margin-top: 8px;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 2.5px 11px;
        border-radius: 999px;
        background: rgba(6, 10, 18, 0.46);
        border: 1px solid rgba(var(--agy-react-rgb, ${accentRgb}), 0.22);
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 9.5px;
        font-weight: 500;
        letter-spacing: 0.11em;
        font-variant-numeric: tabular-nums;
        color: rgba(226, 232, 240, 0.78);
        text-shadow: 0 1px 8px rgba(0, 0, 0, 0.85);
        pointer-events: auto !important;
        cursor: pointer !important;
        transition: border-color 0.24s ease, background 0.2s ease, transform 0.18s ease;
        animation: agyTelemPop 0.36s cubic-bezier(0.16, 1, 0.3, 1) 0.20s both;
      }
      #${CLOCK_ID} .agy-clk-telem:hover,
      #${CLOCK_ID} .agy-clk-telem[data-insp-open="1"] {
        background: rgba(9, 14, 24, 0.78);
        border-color: rgba(var(--agy-react-rgb, ${accentRgb}), 0.56);
        color: #f8fafc;
      }
      #${CLOCK_ID} .agy-clk-telem:empty { display: none; }
      #${CLOCK_ID} .agy-clk-telem b { font-weight: 600; color: #f8fafc; }
      #${CLOCK_ID} .agy-clk-telem .agy-tl-sep { opacity: 0.36; }
      #${CLOCK_ID} .agy-clk-telem .agy-tl-ok { color: rgb(var(--agy-react-rgb, ${accentRgb})); transition: color 0.45s ease; }
      #${CLOCK_ID} .agy-clk-telem .agy-tl-warn { color: #fbbf24; }
      #${CLOCK_ID} .agy-clk-telem .agy-tl-hot { color: #fb7185; }
      #${INSPECTOR_ID} {
        contain: layout style paint;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        width: min(372px, calc(100% - 32px));
        z-index: 38;
        border-radius: 13px;
        background: rgba(7, 10, 18, 0.96);
        border: 1px solid rgba(var(--agy-react-rgb, ${accentRgb}), 0.34);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 22px 60px rgba(0, 0, 0, 0.86), 0 0 22px rgba(var(--agy-react-rgb, ${accentRgb}), 0.14);
        color: #e2e8f0;
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 11px;
        overflow: hidden;
        animation: agyTelemPop 0.2s cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      #${INSPECTOR_ID} .agy-insp-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 9px 12px;
        background: rgba(12, 16, 28, 0.78);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      #${INSPECTOR_ID} .agy-insp-bar-track {
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }
      #${INSPECTOR_ID} .agy-insp-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: rgb(var(--agy-react-rgb, ${accentRgb}));
        transition: width 0.25s ease;
      }
      #${INSPECTOR_ID} .agy-insp-btn {
        padding: 4px 10px;
        border-radius: 7px;
        border: 1px solid rgba(var(--agy-react-rgb, ${accentRgb}), 0.38);
        background: rgba(var(--agy-react-rgb, ${accentRgb}), 0.14);
        color: #f8fafc;
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      #${INSPECTOR_ID} .agy-insp-btn:hover {
        background: rgba(var(--agy-react-rgb, ${accentRgb}), 0.26);
        border-color: rgb(var(--agy-react-rgb, ${accentRgb}));
      }
      #${INSPECTOR_ID} .agy-insp-btn:disabled {
        opacity: 0.55;
        cursor: wait;
      }
      #${CLOCK_ID} .agy-clk-pomo {
        margin-top: 8px;
        padding: 3px 11px;
        border-radius: 999px;
        background: rgba(7, 11, 19, 0.66);
        border: 1px solid rgba(var(--agy-react-rgb, ${accentRgb}), 0.38);
        font-size: 10.5px;
        font-weight: 600;
        letter-spacing: 0.11em;
        color: rgb(var(--agy-react-rgb, ${accentRgb}));
        font-family: 'SF Mono', ui-monospace, monospace;
        font-variant-numeric: tabular-nums;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.55), 0 0 12px rgba(var(--agy-react-rgb, ${accentRgb}), 0.16);
        transition: border-color 0.45s ease, color 0.45s ease;
      }
      #${RETICLES_ID} {
        position: absolute !important;
        inset: 14px !important;
        z-index: 2 !important;
        pointer-events: none !important;
        opacity: 0.28;
      }
      #${RETICLES_ID} i {
        position: absolute;
        width: 16px;
        height: 16px;
        border-color: rgba(var(--agy-react-rgb, ${accentRgb}), 0.84);
        border-style: solid;
        border-width: 0;
        transition: border-color 0.45s ease;
        will-change: transform, opacity;
      }
      #${RETICLES_ID} i:nth-child(1) { top: 0; left: 0; border-top-width: 1px; border-left-width: 1px; border-top-left-radius: 3px; animation: agyRetLock1 0.42s cubic-bezier(0.16, 1, 0.3, 1) 0.02s both; }
      #${RETICLES_ID} i:nth-child(2) { top: 0; right: 0; border-top-width: 1px; border-right-width: 1px; border-top-right-radius: 3px; animation: agyRetLock2 0.42s cubic-bezier(0.16, 1, 0.3, 1) 0.02s both; }
      #${RETICLES_ID} i:nth-child(3) { bottom: 0; left: 0; border-bottom-width: 1px; border-left-width: 1px; border-bottom-left-radius: 3px; animation: agyRetLock3 0.42s cubic-bezier(0.16, 1, 0.3, 1) 0.02s both; }
      #${RETICLES_ID} i:nth-child(4) { bottom: 0; right: 0; border-bottom-width: 1px; border-right-width: 1px; border-bottom-right-radius: 3px; animation: agyRetLock4 0.42s cubic-bezier(0.16, 1, 0.3, 1) 0.02s both; }
      html[data-agy-stage-hold="1"] :is(#${CLOCK_ID}, #${RETICLES_ID}, #${CLOCK_ID} .agy-clk-scan, #${CLOCK_ID} .agy-clk-time, #${CLOCK_ID} .agy-clk-meta, #${CLOCK_ID} .agy-clk-telem, #${RETICLES_ID} i),
      .agy-shell[data-agy-stage-hold="1"] :is(#${CLOCK_ID}, #${RETICLES_ID}, #${CLOCK_ID} .agy-clk-scan, #${CLOCK_ID} .agy-clk-time, #${CLOCK_ID} .agy-clk-meta, #${CLOCK_ID} .agy-clk-telem, #${RETICLES_ID} i) {
        opacity: 0 !important;
        visibility: hidden !important;
        animation: none !important;
      }
      @keyframes agyArcSweep {
        0% { background-position: 180% 0; }
        100% { background-position: -80% 0; }
      }
      .agy-shell[data-agy-thinking="1"] .surface-composer-card {
        position: relative !important;
      }
      .agy-shell[data-agy-thinking="1"] .surface-composer-card::before {
        content: "" !important;
        position: absolute !important;
        top: 0 !important;
        left: 12px !important;
        right: 12px !important;
        height: 1.5px !important;
        border-radius: 999px !important;
        pointer-events: none !important;
        z-index: 6 !important;
        background: linear-gradient(90deg, transparent 0%, rgba(var(--agy-react-rgb, ${accentRgb}), 0.22) 24%, rgba(var(--agy-react-rgb, ${accentRgb}), 0.94) 48%, #ffffff 52%, rgba(var(--agy-react-rgb, ${accentRgb}), 0.94) 56%, rgba(var(--agy-react-rgb, ${accentRgb}), 0.22) 76%, transparent 100%) !important;
        background-size: 220% 100% !important;
        box-shadow: 0 0 10px rgba(var(--agy-react-rgb, ${accentRgb}), 0.68) !important;
        animation: agyArcSweep 1.75s linear infinite !important;
      }
      @media (max-height: 640px) {
        #${CLOCK_ID} { top: 18px; }
        #${CLOCK_ID} .agy-clk-time { font-size: clamp(36px, 4.4vw, 48px); }
        #${CLOCK_ID} .agy-clk-meta { margin-top: 6px; }
        #${CLOCK_ID} .agy-clk-telem { margin-top: 5px; font-size: 9px; }
      }
      #${HUD_ID} {
        contain: layout style;
        position: absolute;
        top: 10px;
        right: 14px;
        z-index: 29;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 3px 5px;
        border-radius: 999px;
        background: rgba(8, 11, 19, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 8px 22px rgba(0, 0, 0, 0.52);
        opacity: 0.36;
        transition: opacity 0.2s ease, border-color 0.2s ease, transform 0.18s ease;
        overflow: hidden;
        user-select: none;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #${HUD_ID}.agy-hud-active {
        opacity: 0.72;
        border-color: rgba(${accentRgb}, 0.32);
      }
      #${HUD_ID}:hover,
      #${HUD_ID}:focus-within {
        opacity: 1 !important;
        border-color: rgba(${accentRgb}, 0.55);
      }
      .agy-sheet[data-side-panel-docked="true"] #${HUD_ID}:not(:hover):not(:focus-within) {
        padding: 3px;
        opacity: 0.44;
      }
      .agy-sheet[data-side-panel-docked="true"] #${HUD_ID}:not(:hover):not(:focus-within) > :not([data-hud="zen"]):not([data-hud="pomo"].agy-hud-on) {
        display: none;
      }
      #${HUD_ID} button {
        height: 22px;
        min-width: 24px;
        padding: 0 6px;
        border-radius: 999px;
        border: none;
        background: transparent;
        color: #cbd5e1;
        font-size: 11.5px;
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        line-height: 1;
        transition: background 0.14s ease, color 0.14s ease;
      }
      #${HUD_ID} button:hover {
        background: rgba(255, 255, 255, 0.11);
        color: #ffffff;
      }
      #${HUD_ID} button.agy-hud-on {
        background: rgba(${accentRgb}, 0.20);
        color: #ffffff;
      }
      #${HUD_ID} .agy-hud-sep {
        width: 1px;
        height: 12px;
        background: rgba(255, 255, 255, 0.11);
        margin: 0 1px;
        flex-shrink: 0;
      }
      #${HUD_ID} .agy-hud-pomo-txt {
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 10.5px;
        font-variant-numeric: tabular-nums;
      }
      #${HUD_ID} .agy-hud-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 1.5px;
        background: ${accent};
        transform-origin: left center;
        transform: scaleX(0);
        opacity: 0;
        pointer-events: none;
        transition: transform 0.6s linear, opacity 0.2s ease;
      }
      ${DOC} pre[data-agy-code-ready="1"],
      [data-agy-tbl-host="1"] {
        position: relative !important;
      }
      .agy-code-bar,
      .agy-tbl-bar {
        position: absolute;
        top: 6px;
        right: 44px;
        z-index: 6;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.16s ease;
      }
      .agy-tbl-bar {
        right: 8px;
        top: 6px;
      }
      ${DOC} pre:hover > .agy-code-bar,
      ${DOC} pre.agy-code-collapsed > .agy-code-bar,
      ${DOC} pre.agy-code-wrap > .agy-code-bar,
      [data-agy-tbl-host="1"]:hover > .agy-tbl-bar {
        opacity: 0.96;
        pointer-events: auto;
      }
      .agy-code-meta {
        padding: 2px 6px;
        border-radius: 5px;
        background: rgba(6, 9, 15, 0.82);
        border: 1px solid rgba(255, 255, 255, 0.09);
        color: #94a3b8;
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 10px;
        line-height: 1.35;
        letter-spacing: 0.03em;
        user-select: none;
        pointer-events: none;
      }
      .agy-code-pill {
        padding: 2px 7px;
        border-radius: 5px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(7, 10, 16, 0.90);
        color: #cbd5e1;
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 10.5px;
        line-height: 1.35;
        cursor: pointer;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09);
        transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease;
      }
      .agy-code-pill:hover,
      .agy-code-pill.active {
        border-color: ${accent};
        color: #ffffff;
        background: rgba(14, 18, 28, 0.98);
      }
      ${DOC} pre.agy-code-wrap,
      ${DOC} pre.agy-code-wrap code {
        white-space: pre-wrap !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
      }
      ${DOC} pre.agy-code-collapsed {
        max-height: 224px !important;
        overflow: hidden !important;
      }
      ${DOC} pre.agy-code-collapsed::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 46px;
        background: linear-gradient(180deg, rgba(6, 8, 14, 0), rgba(6, 8, 14, 0.96) 92%);
        pointer-events: none;
        z-index: 4;
      }
      #${MAP_ID} {
        contain: layout style;
        position: fixed;
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 40;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 6px 4px;
        border-radius: 9999px;
        background: rgba(7, 9, 14, 0.56);
        border: 1px solid rgba(255, 255, 255, 0.08);
        opacity: 0.28;
        transition: opacity 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        user-select: none;
      }
      #${MAP_ID}.agy-has-pins {
        opacity: 0.52;
      }
      #${MAP_ID}:hover {
        opacity: 0.98;
        background: rgba(8, 10, 16, 0.92);
        border-color: rgba(255, 255, 255, 0.16);
      }
      #${MAP_ID} .agy-map-nav {
        width: 18px;
        height: 16px;
        border: none;
        background: transparent;
        color: #94a3b8;
        font-size: 10px;
        line-height: 1;
        cursor: pointer;
        border-radius: 4px;
        padding: 0;
      }
      #${MAP_ID} .agy-map-nav:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.1);
      }
      #${MAP_ID} .agy-map-nav.agy-map-pin-btn {
        color: ${accent};
        font-size: 11px;
      }
      #${MAP_ID} .agy-map-dot {
        width: 14px;
        height: 6px;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      #${MAP_ID} .agy-map-dot::before {
        content: "";
        display: block;
        width: 8px;
        height: 2.5px;
        border-radius: 999px;
        background: rgba(203, 213, 225, 0.42);
        transition: width 0.16s ease, height 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
      }
      #${MAP_ID} .agy-map-dot.agy-map-active::before {
        width: 14px;
        height: 3.5px;
        background: #f8fafc;
        box-shadow: 0 0 8px rgba(255, 255, 255, 0.55);
      }
      #${MAP_ID} .agy-map-dot.agy-map-pinned::before {
        width: 12px;
        height: 3.5px;
        background: ${accent};
        box-shadow: 0 0 7px ${accent};
      }
      #${MAP_ID} .agy-map-dot.agy-map-active.agy-map-pinned::before {
        width: 15px;
        height: 4px;
        background: ${accent};
        box-shadow: 0 0 10px ${accent}, 0 0 4px #ffffff;
      }
      #${MAP_ID} .agy-map-dot:hover::before {
        width: 14px;
        background: ${accent};
      }
      #${TIP_ID} {
        position: fixed;
        z-index: 41;
        max-width: 300px;
        padding: 5px 10px;
        border-radius: 8px;
        background: rgba(7, 9, 15, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #e2e8f0;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 11.5px;
        line-height: 1.35;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 10px 28px rgba(0, 0, 0, 0.72);
        pointer-events: none;
        display: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #${FINDER_ID} {
        position: fixed;
        top: 50px;
        right: 26px;
        width: min(410px, 90vw);
        z-index: 2147482450;
        background: rgba(8, 11, 18, 0.97);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 13px;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 24px 64px rgba(0, 0, 0, 0.86);
        color: #f1f5f9;
        font-family: system-ui, -apple-system, sans-serif;
        overflow: hidden;
      }
      #${FINDER_ID} mark {
        background: rgba(${accentRgb}, 0.34);
        color: #ffffff;
        padding: 0 2px;
        border-radius: 3px;
      }
      #${WIDE_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147482580;
        background: rgba(3, 5, 10, 0.86);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #${WIDE_ID} .agy-wide-box {
        width: min(92vw, 1380px);
        max-height: 86vh;
        display: flex;
        flex-direction: column;
        background: rgba(8, 11, 18, 0.98);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 14px;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 30px 84px rgba(0, 0, 0, 0.92);
        overflow: hidden;
        color: #e2e8f0;
      }
      #${WIDE_ID} .agy-wide-body {
        overflow: auto;
        padding: 16px 20px;
        flex: 1;
      }
      #${WIDE_ID} table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
        line-height: 1.5;
      }
      #${WIDE_ID} th,
      #${WIDE_ID} td {
        padding: 9px 13px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        text-align: left;
        vertical-align: top;
      }
      #${WIDE_ID} thead tr {
        background: rgba(255, 255, 255, 0.06);
        color: #ffffff;
      }
      #${WIDE_ID} tbody tr:nth-child(even) {
        background: rgba(255, 255, 255, 0.025);
      }
      #${WIDE_ID} pre {
        margin: 0;
        padding: 14px 16px;
        border-radius: 10px;
        background: rgba(4, 6, 11, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.10);
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 12.5px;
        line-height: 1.55;
        overflow: auto;
        color: #e2e8f0;
      }
      #${WIDE_ID} pre.agy-wide-wrap {
        white-space: pre-wrap;
        word-break: break-word;
      }
      @keyframes agyJumpFlash {
        0% { box-shadow: 0 0 0 2px ${accent}, 0 0 22px rgba(255, 255, 255, 0.18); }
        100% { box-shadow: 0 0 0 0px transparent; }
      }
      .agy-jump-flash {
        animation: agyJumpFlash 0.95s ease-out;
        border-radius: 12px;
      }
      ${craftCss}
    `;
  }

  function updateFadeAttr(el) {
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll < 24) {
      delete el.dataset.agyFade;
      return;
    }
    const topClip = el.scrollTop > 8;
    const botClip = (maxScroll - el.scrollTop) > 10;
    if (topClip && botClip) el.dataset.agyFade = 'both';
    else if (topClip) el.dataset.agyFade = 'top';
    else if (botClip) el.dataset.agyFade = 'bot';
    else delete el.dataset.agyFade;
  }

  function flashElement(target) {
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('agy-jump-flash');
    void target.offsetWidth;
    target.classList.add('agy-jump-flash');
  }

  function syncActiveMapDot(shell) {
    const rail = document.getElementById(MAP_ID);
    if (!rail || !shell) return;
    const msgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    if (!msgs.length) return;
    const anchorY = window.innerHeight * 0.34;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < msgs.length; i++) {
      const r = msgs[i].getBoundingClientRect();
      if (r.height === 0 && r.width === 0) continue;
      const dist = r.top <= anchorY ? (anchorY - r.top) : (r.top - anchorY + 1200);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    if (window.__AGY_ACTIVE_TURN_IDX__ === bestIdx && rail.querySelector('.agy-map-active')) return;
    window.__AGY_ACTIVE_TURN_IDX__ = bestIdx;
    rail.querySelectorAll('.agy-map-dot').forEach((dot) => {
      dot.classList.toggle('agy-map-active', parseInt(dot.dataset.mIdx || '-1', 10) === bestIdx);
    });
  }

  function syncActiveSidebarRow(shell) {
    const curPath = (location.pathname || '').replace(/\/+$/, '');
    if (!curPath || curPath === '/') return;
    if (window.__AGY_ACTIVE_PATH__ === curPath && window.__AGY_ACTIVE_ROW__ && window.__AGY_ACTIVE_ROW__.isConnected) return;
    let found = null;
    shell.querySelectorAll('.bg-sidebar [data-testid="conversation-row-sidebar"]').forEach((row) => {
      const a = row.querySelector('a[href]') || row.closest('a[href]');
      const href = a ? (a.getAttribute('href') || '').split('?')[0].replace(/\/+$/, '') : '';
      const isCur = Boolean(href && href === curPath);
      if (isCur) {
        row.dataset.agyActiveConv = '1';
        found = row;
      } else if (row.dataset.agyActiveConv) {
        delete row.dataset.agyActiveConv;
      }
    });
    window.__AGY_ACTIVE_PATH__ = curPath;
    window.__AGY_ACTIVE_ROW__ = found;
  }

  function syncZoomableImages(shell) {
    const imgs = shell.querySelectorAll('[data-testid="agent-response"] img:not([data-agy-img-chk]), [data-testid="user-message"] img:not([data-agy-img-chk]), [data-side-panel-body="true"] img:not([data-agy-img-chk])');
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      if (!img.complete) continue;
      let big = img.naturalWidth >= 140 && img.naturalHeight >= 90;
      if (!big && img.naturalWidth === 0) {
        const r = img.getBoundingClientRect();
        big = r.width >= 120 && r.height >= 80;
      }
      if (big) img.dataset.agyZoomable = '1';
      else if (img.dataset.agyZoomable) delete img.dataset.agyZoomable;
      img.dataset.agyImgChk = '1';
    }
  }

  function tableToMatrix(tbl) {
    const rows = [];
    tbl.querySelectorAll('tr').forEach((tr) => {
      const cells = Array.from(tr.children)
        .filter((c) => c.tagName === 'TH' || c.tagName === 'TD')
        .map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim());
      if (cells.length) rows.push(cells);
    });
    return rows;
  }

  function tableToMarkdown(tbl) {
    const rows = tableToMatrix(tbl);
    if (!rows.length) return '';
    const cols = Math.max(...rows.map((r) => r.length));
    const pad = (r) => Array.from({ length: cols }, (_, i) => (r[i] || '').replace(/\|/g, '\\|'));
    const header = pad(rows[0]);
    const sep = Array.from({ length: cols }, () => '---');
    const body = rows.slice(1).map(pad);
    return [
      `| ${header.join(' | ')} |`,
      `| ${sep.join(' | ')} |`,
      ...body.map((r) => `| ${r.join(' | ')} |`),
    ].join('\n');
  }

  function tableToCsv(tbl) {
    const rows = tableToMatrix(tbl);
    return rows.map((r) => r.map((cell) => {
      const s = String(cell || '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(',')).join('\n');
  }

  function openWideInspector(kind, sourceEl, metaLabel) {
    const prev = document.getElementById(WIDE_ID);
    if (prev) prev.remove();
    const { accent } = getActiveAccent();

    const wrap = document.createElement('div');
    wrap.id = WIDE_ID;
    const box = document.createElement('div');
    box.className = 'agy-wide-box';

    const hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 16px;border-bottom:1px solid rgba(255,255,255,0.09);background:rgba(12,16,26,0.72);';
    const title = document.createElement('div');
    title.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:#f8fafc;';
    title.innerHTML = `<span style="color:${accent};">⤢</span><span>${escapeHtml(metaLabel || (kind === 'table' ? 'Table Inspector' : 'Code Inspector'))}</span>`;

    const acts = document.createElement('div');
    acts.style.cssText = 'display:flex;align-items:center;gap:6px;';
    const mkBtn = (label, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'agy-code-pill';
      b.textContent = label;
      b.addEventListener('click', (e) => { e.stopPropagation(); onClick(b); });
      return b;
    };

    const body = document.createElement('div');
    body.className = 'agy-wide-body';

    if (kind === 'table') {
      const clone = sourceEl.cloneNode(true);
      clone.querySelectorAll('.agy-tbl-bar').forEach((n) => n.remove());
      body.appendChild(clone);
      acts.appendChild(mkBtn('Copy MD', (b) => {
        copyText(tableToMarkdown(sourceEl)).then(() => {
          b.textContent = 'Copied MD ✓'; b.classList.add('active');
          setTimeout(() => { b.textContent = 'Copy MD'; b.classList.remove('active'); }, 1200);
        });
      }));
      acts.appendChild(mkBtn('CSV', (b) => {
        copyText(tableToCsv(sourceEl)).then(() => {
          b.textContent = 'Copied CSV ✓'; b.classList.add('active');
          setTimeout(() => { b.textContent = 'CSV'; b.classList.remove('active'); }, 1200);
        });
      }));
    } else {
      const codeEl = sourceEl.querySelector('code') || sourceEl;
      const rawText = codeEl.textContent || '';
      const lang = detectCodeLang(sourceEl);
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = rawText;
      pre.appendChild(code);
      body.appendChild(pre);

      acts.appendChild(mkBtn('Wrap', (b) => {
        const on = pre.classList.toggle('agy-wide-wrap');
        b.classList.toggle('active', on);
      }));
      if (isShellBlock(lang, rawText)) {
        acts.appendChild(mkBtn('$ Copy', (b) => {
          copyText(cleanShellText(rawText)).then(() => {
            b.textContent = 'Copied ✓'; b.classList.add('active');
            setTimeout(() => { b.textContent = '$ Copy'; b.classList.remove('active'); }, 1200);
          });
        }));
      }
      acts.appendChild(mkBtn('Copy', (b) => {
        copyText(rawText).then(() => {
          b.textContent = 'Copied ✓'; b.classList.add('active');
          setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('active'); }, 1200);
        });
      }));
    }

    const wideAc = new AbortController();
    const close = () => {
      try { wideAc.abort(); } catch (e) {}
      if (window.__AGY_WIDE_CLOSE__ === close) window.__AGY_WIDE_CLOSE__ = null;
      wrap.remove();
    };
    window.__AGY_WIDE_CLOSE__ = close;
    acts.appendChild(mkBtn('ESC ✕', close));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    }, { capture: true, signal: wideAc.signal });
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });

    hdr.appendChild(title);
    hdr.appendChild(acts);
    box.appendChild(hdr);
    box.appendChild(body);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
  }

  function syncTableTools(shell, enabled) {
    const unwrapTables = shell.querySelectorAll('[data-testid="agent-response"] table:not([data-agy-tbl-wrapped]), [data-side-panel-body="true"] table:not([data-agy-tbl-wrapped])');
    for (let i = 0; i < unwrapTables.length; i++) {
      const tbl = unwrapTables[i];
      tbl.dataset.agyTblWrapped = '1';
      const parent = tbl.parentElement;
      if (parent && !parent.classList.contains('md-table-frame') && !parent.classList.contains('md-table-scroll')) {
        parent.classList.add('agy-table-scroll-wrap');
      }
    }
    if (!enabled) {
      shell.querySelectorAll('.agy-tbl-bar').forEach((b) => b.remove());
      shell.querySelectorAll('[data-agy-tbl-host="1"]').forEach((h) => delete h.dataset.agyTblHost);
      shell.querySelectorAll('[data-agy-tbl-tools]').forEach((t) => delete t.dataset.agyTblTools);
      return;
    }
    const tables = shell.querySelectorAll('[data-testid="agent-response"] table:not([data-agy-tbl-tools]), [data-side-panel-body="true"] table:not([data-agy-tbl-tools])');
    tables.forEach((tbl) => {
      const host = tbl.closest('.md-table-host, .agy-table-scroll-wrap') || tbl.parentElement;
      if (!host) return;
      tbl.dataset.agyTblTools = '1';
      host.dataset.agyTblHost = '1';
      let bar = host.querySelector(':scope > .agy-tbl-bar');
      const rows = tbl.querySelectorAll('tr').length;
      const firstRow = tbl.querySelector('tr');
      const cols = firstRow ? firstRow.children.length : 0;
      if (rows < 2 || cols < 2) return;
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'agy-tbl-bar';

        const meta = document.createElement('span');
        meta.className = 'agy-code-meta';
        bar.appendChild(meta);

        const mdBtn = document.createElement('button');
        mdBtn.type = 'button';
        mdBtn.className = 'agy-code-pill';
        mdBtn.textContent = 'Copy MD';
        mdBtn.title = 'Copy bảng dạng Markdown (dán thẳng vào Notion / GitHub)';
        mdBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          copyText(tableToMarkdown(tbl)).then(() => {
            mdBtn.textContent = 'MD ✓'; mdBtn.classList.add('active');
            setTimeout(() => { mdBtn.textContent = 'Copy MD'; mdBtn.classList.remove('active'); }, 1200);
          });
        });

        const csvBtn = document.createElement('button');
        csvBtn.type = 'button';
        csvBtn.className = 'agy-code-pill';
        csvBtn.textContent = 'CSV';
        csvBtn.title = 'Copy bảng dạng CSV (Excel / pandas)';
        csvBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          copyText(tableToCsv(tbl)).then(() => {
            csvBtn.textContent = 'CSV ✓'; csvBtn.classList.add('active');
            setTimeout(() => { csvBtn.textContent = 'CSV'; csvBtn.classList.remove('active'); }, 1200);
          });
        });

        const wideBtn = document.createElement('button');
        wideBtn.type = 'button';
        wideBtn.className = 'agy-code-pill';
        wideBtn.textContent = 'Rộng';
        wideBtn.title = 'Mở rộng bảng 92% chiều ngang màn hình';
        wideBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openWideInspector('table', tbl, `Bảng số liệu (${cols} cột × ${rows} hàng)`);
        });

        bar.appendChild(mdBtn);
        bar.appendChild(csvBtn);
        bar.appendChild(wideBtn);
        host.appendChild(bar);
      }
      const metaEl = bar.querySelector('.agy-code-meta');
      if (metaEl) metaEl.textContent = `${cols}×${rows}`;
    });
  }

  function collectTurns(shell) {
    const seq = Array.from(shell.querySelectorAll('[data-testid="user-message"], [data-testid="agent-response"]'));
    const turns = [];
    let cur = null;
    for (const el of seq) {
      if (el.getAttribute('data-testid') === 'user-message') {
        cur = { idx: turns.length, userEl: el, agentEls: [] };
        turns.push(cur);
      } else {
        if (!cur) {
          cur = { idx: turns.length, userEl: null, agentEls: [] };
          turns.push(cur);
        }
        cur.agentEls.push(el);
      }
    }
    return turns;
  }

  function cleanNodeText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.agy-code-bar, .agy-tbl-bar, .sr-only').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function openChatFinder() {
    const prev = document.getElementById(FINDER_ID);
    if (prev) {
      prev.remove();
      return;
    }
    const shell = findActiveShell();
    if (!shell) return;
    const { accent } = getActiveAccent();

    const box = document.createElement('div');
    box.id = FINDER_ID;
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.09);">
        <span style="color:${accent};font-size:13.5px;">⌕</span>
        <input id="agy-finder-in" type="text" placeholder="Tìm trong hội thoại (code, file, payload)..." autocomplete="off" spellcheck="false" style="flex:1;min-width:0;background:transparent;border:none;outline:none;color:#f8fafc;font-size:13px;" />
        <span id="agy-finder-cnt" style="font-family:'SF Mono',ui-monospace,monospace;font-size:11px;color:#71717a;white-space:nowrap;">0</span>
        <button id="agy-finder-prev" type="button" class="agy-code-pill" title="Kết quả trước (Shift+Enter)">↑</button>
        <button id="agy-finder-next" type="button" class="agy-code-pill" title="Kết quả sau (Enter)">↓</button>
        <button id="agy-finder-close" type="button" class="agy-code-pill" title="Đóng (ESC)">✕</button>
      </div>
      <div id="agy-finder-list" style="max-height:276px;overflow-y:auto;padding:6px;"></div>
    `;
    document.body.appendChild(box);

    const input = box.querySelector('#agy-finder-in');
    const cntEl = box.querySelector('#agy-finder-cnt');
    const listEl = box.querySelector('#agy-finder-list');
    let hits = [];
    let sel = 0;
    let hasJumped = false;

    const close = () => box.remove();

    const findBestBlock = (container, qLow) => {
      const blocks = container.querySelectorAll('pre, table, h1, h2, h3, li, p, blockquote');
      for (const b of blocks) {
        if ((b.textContent || '').toLowerCase().includes(qLow)) return b;
      }
      return container;
    };

    const buildSnippet = (text, qLow) => {
      const idx = text.toLowerCase().indexOf(qLow);
      if (idx < 0) return escapeHtml(text.slice(0, 90));
      const start = Math.max(0, idx - 28);
      const end = Math.min(text.length, idx + qLow.length + 54);
      const pre = (start > 0 ? '…' : '') + escapeHtml(text.slice(start, idx));
      const mid = `<mark>${escapeHtml(text.slice(idx, idx + qLow.length))}</mark>`;
      const suf = escapeHtml(text.slice(idx + qLow.length, end)) + (end < text.length ? '…' : '');
      return pre + mid + suf;
    };

    const jumpHit = (index) => {
      if (!hits.length) return;
      hasJumped = true;
      sel = ((index % hits.length) + hits.length) % hits.length;
      const h = hits[sel];
      cntEl.textContent = `${sel + 1}/${hits.length}`;
      listEl.querySelectorAll('button[data-hidx]').forEach((b, j) => {
        b.style.background = j === sel ? 'rgba(255,255,255,0.11)' : 'transparent';
        if (j === sel) b.scrollIntoView({ block: 'nearest' });
      });
      flashElement(h.target);
    };

    const runSearch = () => {
      const rawQ = String(input.value || '').trim();
      const qLow = rawQ.toLowerCase();
      hits = [];
      sel = 0;
      hasJumped = false;
      if (qLow.length < 2) {
        cntEl.textContent = '0';
        listEl.innerHTML = '<div style="padding:12px;text-align:center;font-size:11.5px;color:#71717a;">Gõ ít nhất 2 ký tự để tìm · ⌃⌥F</div>';
        return;
      }
      const turns = collectTurns(shell);
      for (const t of turns) {
        if (t.userEl) {
          const uTxt = extractUserPreview(t.userEl, t.idx + 1);
          const fullU = cleanNodeText(t.userEl).replace(/^\s*You\s+said\s*/i, '');
          if (fullU.toLowerCase().includes(qLow)) {
            hits.push({
              badge: `YOU #${t.idx + 1}`,
              isUser: true,
              snippet: buildSnippet(fullU || uTxt, qLow),
              target: t.userEl,
            });
          }
        }
        for (const ag of t.agentEls) {
          const aTxt = cleanNodeText(ag);
          if (aTxt.toLowerCase().includes(qLow)) {
            hits.push({
              badge: `AI #${t.idx + 1}`,
              isUser: false,
              snippet: buildSnippet(aTxt, qLow),
              target: findBestBlock(ag, qLow),
            });
          }
        }
      }
      cntEl.textContent = hits.length ? `1/${hits.length}` : '0';
      if (!hits.length) {
        listEl.innerHTML = '<div style="padding:14px;text-align:center;font-size:12px;color:#71717a;">Không tìm thấy đoạn nào khớp</div>';
        return;
      }
      listEl.innerHTML = hits.slice(0, 60).map((h, i) => `
        <button type="button" data-hidx="${i}" style="width:100%;display:flex;align-items:flex-start;gap:8px;padding:7px 9px;border-radius:7px;border:none;cursor:pointer;text-align:left;background:${i === 0 ? 'rgba(255,255,255,0.11)' : 'transparent'};color:#e2e8f0;">
          <span style="flex-shrink:0;padding:1px 5px;border-radius:4px;font-family:'SF Mono',ui-monospace,monospace;font-size:10px;background:${h.isUser ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.05)'};color:${h.isUser ? '#ffffff' : accent};border:1px solid rgba(255,255,255,0.10);">${h.badge}</span>
          <span style="font-size:12px;line-height:1.4;color:#cbd5e1;overflow:hidden;word-break:break-word;">${h.snippet}</span>
        </button>
      `).join('');
      listEl.querySelectorAll('button[data-hidx]').forEach((btn) => {
        btn.addEventListener('click', () => jumpHit(parseInt(btn.dataset.hidx, 10) || 0));
      });
    };

    box.querySelector('#agy-finder-prev').addEventListener('click', () => jumpHit(sel - 1));
    box.querySelector('#agy-finder-next').addEventListener('click', () => jumpHit(sel + 1));
    box.querySelector('#agy-finder-close').addEventListener('click', close);
    input.addEventListener('input', runSearch);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || (e.ctrlKey && e.altKey && e.code === 'KeyF')) {
        e.preventDefault();
        e.stopPropagation();
        close();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!hasJumped) jumpHit(sel);
        else jumpHit(e.shiftKey ? sel - 1 : sel + 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        jumpHit(sel + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        jumpHit(sel - 1);
      }
    });
    runSearch();
    input.focus();
  }

  function domToMarkdown(node) {
    if (!node) return '';
    if (node.nodeType === 3) return node.textContent || '';
    if (node.nodeType !== 1) return '';
    if (node.matches('.agy-code-bar, .agy-tbl-bar, .sr-only, button, svg, style, script')) return '';
    const tag = node.tagName.toLowerCase();
    if (tag === 'pre') {
      const lang = detectCodeLang(node);
      const code = (node.querySelector('code') || node).textContent || '';
      return `\n\`\`\`${lang}\n${code.replace(/\n$/, '')}\n\`\`\`\n\n`;
    }
    if (tag === 'table') {
      return `\n${tableToMarkdown(node)}\n\n`;
    }
    if (tag === 'code') {
      const t = (node.textContent || '').replace(/`/g, '\\`');
      return `\`${t}\``;
    }
    if (tag === 'a') {
      const href = node.getAttribute('href') || '';
      const txt = Array.from(node.childNodes).map(domToMarkdown).join('').trim() || href;
      return href ? `[${txt}](${href})` : txt;
    }
    if (tag === 'strong' || tag === 'b') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `**${inner}**` : '';
    }
    if (tag === 'em' || tag === 'i') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `*${inner}*` : '';
    }
    if (tag === 'br') return '\n';
    if (tag === 'hr') return '\n---\n\n';
    if (/^h[1-6]$/.test(tag)) {
      const lvl = parseInt(tag[1], 10);
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `\n${'#'.repeat(lvl)} ${inner}\n\n` : '';
    }
    if (tag === 'blockquote') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `\n${inner.split('\n').map((l) => `> ${l}`).join('\n')}\n\n` : '';
    }
    if (tag === 'li') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim().replace(/\n+/g, '\n  ');
      return inner ? `- ${inner}\n` : '';
    }
    if (tag === 'ul' || tag === 'ol') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('');
      return `\n${inner}\n`;
    }
    if (tag === 'p') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `${inner}\n\n` : '';
    }
    return Array.from(node.childNodes).map(domToMarkdown).join('');
  }

  function exportConversationMarkdown(pinnedOnly = false) {
    const shell = findActiveShell();
    if (!shell) return false;
    const turns = collectTurns(shell);
    const convKey = getConvKey();
    const pinSet = new Set(getConvPins(convKey));
    const selected = pinnedOnly ? turns.filter((t) => pinSet.has(t.idx)) : turns;
    if (!selected.length) {
      if (typeof showQuickToast === 'function') {
        showQuickToast(pinnedOnly ? 'Chưa có lượt nào được ghim ★ để xuất' : 'Không có nội dung để xuất');
      }
      return false;
    }
    const rawTitle = (document.title || 'Antigravity Chat').replace(/\s*-\s*Antigravity\s*$/i, '').trim();
    const dateStr = new Date().toISOString().slice(0, 10);
    const lines = [
      `# ${rawTitle}${pinnedOnly ? ' (Pinned Notes ★)' : ''}`,
      '',
      `> Exported from Antigravity on ${dateStr} · ${selected.length} turn(s)`,
      '',
      '---',
      '',
    ];
    for (const t of selected) {
      const pinMark = pinSet.has(t.idx) ? ' ★' : '';
      lines.push(`## Turn #${t.idx + 1}${pinMark}`, '');
      if (t.userEl) {
        const bubble = t.userEl.querySelector('.agy-user-bubble');
        const uText = (bubble ? bubble.textContent : cleanNodeText(t.userEl))
          .replace(/^\s*You\s+said\s*/i, '')
          .replace(/\s+\d+\s*[smhdw]\s+ago\s*$/i, '')
          .trim();
        if (uText) lines.push(`**User:**`, '', uText, '');
      }
      for (const ag of t.agentEls) {
        const md = domToMarkdown(ag).replace(/\n{3,}/g, '\n\n').trim();
        if (md) lines.push(`**Assistant:**`, '', md, '');
      }
      lines.push('---', '');
    }
    const slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'chat';
    const filename = `antigravity-${slug}${pinnedOnly ? '-pins' : ''}-${dateStr}.md`;
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (typeof showQuickToast === 'function') {
      showQuickToast(`Đã xuất ${selected.length} lượt → ${filename}`);
    }
    return true;
  }

  function openImageLightbox(img) {
    if (!img || !img.src) return;
    const prev = document.getElementById(LB_ID);
    if (prev) prev.remove();
    const { accent } = getActiveAccent();

    let scale = 1;
    let tx = 0;
    let ty = 0;
    let dragging = false;
    let sx = 0;
    let sy = 0;

    const lb = document.createElement('div');
    lb.id = LB_ID;
    lb.style.cssText = 'position:fixed;inset:0;z-index:2147482600;background:rgba(3,5,10,0.88);display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:zoom-out;font-family:system-ui,-apple-system,sans-serif;';

    const frame = document.createElement('div');
    frame.style.cssText = 'position:relative;max-width:92vw;max-height:88vh;display:flex;align-items:center;justify-content:center;';

    const view = document.createElement('img');
    view.src = img.currentSrc || img.src;
    view.alt = img.alt || '';
    view.draggable = false;
    view.style.cssText = 'max-width:90vw;max-height:84vh;object-fit:contain;border-radius:10px;border:1px solid rgba(255,255,255,0.16);box-shadow:inset 0 1px 0 rgba(255,255,255,0.16),0 28px 80px rgba(0,0,0,0.9);transition:transform 0.12s ease-out;cursor:grab;user-select:none;';

    const hud = document.createElement('div');
    hud.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(8,11,18,0.94);border:1px solid rgba(255,255,255,0.14);box-shadow:inset 0 1px 0 rgba(255,255,255,0.12),0 10px 30px rgba(0,0,0,0.75);color:#cbd5e1;font-size:11.5px;font-family:"SF Mono",ui-monospace,monospace;pointer-events:auto;';
    const dimTxt = (img.naturalWidth && img.naturalHeight) ? `${img.naturalWidth}×${img.naturalHeight}` : 'IMAGE';
    hud.innerHTML = `<span>${escapeHtml(dimTxt)}</span><span id="agy-lb-zoom" style="color:${accent};">100%</span><span style="color:#64748b;">Cuộn để Zoom · ESC đóng</span>`;

    frame.appendChild(view);
    lb.appendChild(frame);
    lb.appendChild(hud);
    document.body.appendChild(lb);

    const zoomLbl = hud.querySelector('#agy-lb-zoom');
    const applyTf = () => {
      view.style.transform = `translate(${tx}px, ${ty}px) scale(${scale.toFixed(2)})`;
      view.style.cursor = scale > 1.02 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in';
      if (zoomLbl) zoomLbl.textContent = `${Math.round(scale * 100)}%`;
    };

    const lbAc = new AbortController();
    const close = () => {
      try { lbAc.abort(); } catch (e) {}
      if (window.__AGY_LB_CLOSE__ === close) window.__AGY_LB_CLOSE__ = null;
      lb.remove();
    };
    window.__AGY_LB_CLOSE__ = close;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
      } else if (e.key === '0') {
        scale = 1; tx = 0; ty = 0; applyTf();
      }
    }, { capture: true, signal: lbAc.signal });

    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target === frame) close();
    });
    lb.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      scale = Math.max(0.75, Math.min(4, scale + delta));
      if (scale <= 1.02) { tx = 0; ty = 0; }
      applyTf();
    }, { passive: false });
    view.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (scale > 1.1) { scale = 1; tx = 0; ty = 0; }
      else { scale = 2; }
      applyTf();
    });
    view.addEventListener('mousedown', (e) => {
      if (scale <= 1.02) return;
      e.preventDefault();
      dragging = true;
      sx = e.clientX - tx;
      sy = e.clientY - ty;
      view.style.transition = 'none';
      applyTf();
    });
    lb.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      tx = e.clientX - sx;
      ty = e.clientY - sy;
      applyTf();
    });
    lb.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      view.style.transition = 'transform 0.12s ease-out';
      applyTf();
    });
    applyTf();
  }

  function stepTurn(delta) {
    const shell = findActiveShell();
    if (!shell) return false;
    const msgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    if (!msgs.length) return false;
    syncActiveMapDot(shell);
    const cur = window.__AGY_ACTIVE_TURN_IDX__ >= 0 ? window.__AGY_ACTIVE_TURN_IDX__ : (msgs.length - 1);
    const next = Math.max(0, Math.min(msgs.length - 1, cur + delta));
    jumpToMessage(shell, next);
    window.__AGY_ACTIVE_TURN_IDX__ = next;
    const rail = document.getElementById(MAP_ID);
    if (rail) {
      rail.querySelectorAll('.agy-map-dot').forEach((dot) => {
        dot.classList.toggle('agy-map-active', parseInt(dot.dataset.mIdx || '-1', 10) === next);
      });
    }
    if (typeof showQuickToast === 'function') {
      showQuickToast(`Lượt #${next + 1}/${msgs.length} · ${extractUserPreview(msgs[next], next + 1).slice(0, 36)}`);
    }
    return true;
  }

  function jumpNextPin() {
    const shell = findActiveShell();
    if (!shell) return false;
    const convKey = getConvKey();
    const curPins = getConvPins(convKey);
    if (!curPins.length) {
      if (typeof showQuickToast === 'function') showQuickToast('Chưa có tin nhắn ghim (Chuột phải lên Chat Map để ghim)');
      return false;
    }
    const cursor = ((window.__AGY_PIN_CURSOR__ || 0) % curPins.length);
    const targetIdx = curPins[cursor];
    window.__AGY_PIN_CURSOR__ = (cursor + 1) % curPins.length;
    jumpToMessage(shell, targetIdx);
    if (typeof showQuickToast === 'function') {
      showQuickToast(`★ Nhảy tới ghim #${targetIdx + 1} (${cursor + 1}/${curPins.length})`);
    }
    return true;
  }

  function bindV10Interactions() {
    if (window.__AGY_V10_AC__) return;
    const ac = new AbortController();
    window.__AGY_V10_AC__ = ac;

    document.addEventListener('click', (e) => {
      if (!getState().uiCraft) return;
      const img = e.target && e.target.nodeType === 1 ? e.target.closest('img[data-agy-zoomable="1"]') : null;
      if (!img) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      openImageLightbox(img);
    }, { capture: true, signal: ac.signal });

    document.addEventListener('keydown', (e) => {
      if (!e.ctrlKey || !e.altKey || e.metaKey || e.shiftKey) return;
      const code = String(e.code || '');
      if (code === 'Comma') {
        e.preventDefault();
        stepTurn(-1);
      } else if (code === 'Period') {
        e.preventDefault();
        stepTurn(1);
      } else if (code === 'KeyG') {
        e.preventDefault();
        jumpNextPin();
      } else if (code === 'KeyF') {
        e.preventDefault();
        openChatFinder();
      }
    }, { capture: true, signal: ac.signal });
  }

  const CLOCK_DAYS = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];

  function clearClockTimer() {
    if (window.__AGY_CLOCK_TIMER__) {
      clearTimeout(window.__AGY_CLOCK_TIMER__);
      clearInterval(window.__AGY_CLOCK_TIMER__);
      window.__AGY_CLOCK_TIMER__ = 0;
    }
  }

  function clearTelemetryTimer() {
    if (window.__AGY_TELEM_TIMER__) {
      clearTimeout(window.__AGY_TELEM_TIMER__);
      clearInterval(window.__AGY_TELEM_TIMER__);
      window.__AGY_TELEM_TIMER__ = 0;
    }
  }

  function closeSystemInspector() {
    if (window.__AGY_INSP_AC__) {
      try { window.__AGY_INSP_AC__.abort(); } catch (e) {}
      window.__AGY_INSP_AC__ = null;
    }
    const old = document.getElementById(INSPECTOR_ID);
    if (old) old.remove();
    const pill = document.querySelector(`#${CLOCK_ID} .agy-clk-telem`);
    if (pill) delete pill.dataset.inspOpen;
  }

  function unbindHomeParallax() {
    if (window.__AGY_PARALLAX_AC__) {
      try { window.__AGY_PARALLAX_AC__.abort(); } catch (e) {}
      window.__AGY_PARALLAX_AC__ = null;
    }
    if (window.__AGY_PARALLAX_RAF__) {
      cancelAnimationFrame(window.__AGY_PARALLAX_RAF__);
      window.__AGY_PARALLAX_RAF__ = 0;
    }
    const mw = document.getElementById('agy-live-media-wrap');
    if (mw && mw.style.transform) mw.style.transform = '';
    const rt = document.getElementById(RETICLES_ID);
    if (rt && rt.style.transform) rt.style.transform = '';
  }

  function syncHomeParallax(onHome, st) {
    const active = Boolean(onHome && st && st.homeParallax && st.wpEnabled && !st.focusMode && !document.hidden);
    if (!active) {
      unbindHomeParallax();
      return;
    }
    if (window.__AGY_PARALLAX_AC__) return;
    const ac = new AbortController();
    window.__AGY_PARALLAX_AC__ = ac;
    let tx = 0, ty = 0, cx = 0, cy = 0;

    const tickParallax = () => {
      window.__AGY_PARALLAX_RAF__ = 0;
      if (!window.__AGY_PARALLAX_AC__ || document.hidden) return;
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      const done = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002;
      if (done) { cx = tx; cy = ty; }
      const mw = document.getElementById('agy-live-media-wrap');
      if (mw) {
        if (Math.abs(cx) < 0.001 && Math.abs(cy) < 0.001) {
          mw.style.transform = '';
        } else {
          mw.style.transform = `translate3d(${(-cx * 6).toFixed(2)}px, ${(-cy * 4.5).toFixed(2)}px, 0) scale(1.018)`;
        }
      }
      const rt = document.getElementById(RETICLES_ID);
      if (rt) {
        if (Math.abs(cx) < 0.001 && Math.abs(cy) < 0.001) {
          rt.style.transform = '';
        } else {
          rt.style.transform = `translate3d(${(cx * 3).toFixed(2)}px, ${(cy * 2.5).toFixed(2)}px, 0)`;
        }
      }
      if (!done) {
        window.__AGY_PARALLAX_RAF__ = requestAnimationFrame(tickParallax);
      }
    };

    const scheduleParallax = () => {
      if (!window.__AGY_PARALLAX_RAF__) {
        window.__AGY_PARALLAX_RAF__ = requestAnimationFrame(tickParallax);
      }
    };

    window.addEventListener('pointermove', (e) => {
      if (document.hidden || !document.hasFocus()) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      tx = Math.max(-1, Math.min(1, ((e.clientX / vw) - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY / vh) - 0.5) * 2));
      scheduleParallax();
    }, { passive: true, signal: ac.signal });

    const resetParallax = () => { tx = 0; ty = 0; scheduleParallax(); };
    window.addEventListener('blur', resetParallax, { signal: ac.signal });
    document.addEventListener('mouseleave', resetParallax, { signal: ac.signal });
  }

  function buildCpuSparklineSvg(hist) {
    const pts = (Array.isArray(hist) && hist.length >= 2) ? hist : [0, 0];
    const w = 152, h = 28;
    const step = w / Math.max(1, pts.length - 1);
    const coords = pts.map((v, i) => {
      const clamped = Math.max(0, Math.min(100, Number(v) || 0));
      const x = (i * step).toFixed(1);
      const y = (h - 3 - (clamped / 100) * (h - 6)).toFixed(1);
      return `${x},${y}`;
    });
    const linePts = coords.join(' ');
    const areaPts = `0,${h} ${linePts} ${w},${h}`;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible;">
      <polygon points="${areaPts}" fill="rgba(var(--agy-react-rgb, 148,163,184), 0.16)" />
      <polyline points="${linePts}" fill="none" stroke="rgb(var(--agy-react-rgb, 148,163,184))" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
    </svg>`;
  }

  function openSystemInspector(mainBody, telemEl) {
    if (document.getElementById(INSPECTOR_ID)) {
      closeSystemInspector();
      return;
    }
    if (!mainBody || !telemEl) return;
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    const authHeaders = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};

    telemEl.dataset.inspOpen = '1';
    const box = document.createElement('div');
    box.id = INSPECTOR_ID;
    const cr = telemEl.getBoundingClientRect();
    const mr = mainBody.getBoundingClientRect();
    box.style.top = `${Math.max(110, Math.round(cr.bottom - mr.top) + 10)}px`;

    const thermLabels = ['NOMINAL', 'WARM', 'HIGH', 'CRIT'];
    const thermCols = ['rgb(var(--agy-react-rgb, 148,163,184))', '#fbbf24', '#fb923c', '#fb7185'];

    const renderBody = (data, loading) => {
      const t = data || window.__AGY_LAST_TELEM__ || {};
      const cpu = typeof t.cpuPct === 'number' ? t.cpuPct : 0;
      const memUsed = Number(t.memUsedMb || 0);
      const memTotal = Math.max(1, Number(t.memTotalMb || 1));
      const memPct = Math.min(100, Math.round((memUsed / memTotal) * 100));
      const agyMb = Number(t.agyRamMb || 0);
      const agyCnt = Number(t.agyProcCount || 0);
      const dKb = Number(t.daemonRamKb || 0);
      const th = Math.max(0, Math.min(3, Number(t.thermalLevel || 0)));
      const procs = Array.isArray(data && data.processes) ? data.processes.slice(0, 5) : [];
      const spark = buildCpuSparklineSvg(window.__AGY_CPU_HIST__);

      const procRows = loading
        ? '<div style="padding:8px 0;color:#64748b;text-align:center;">Đang đọc libproc...</div>'
        : (procs.length
          ? procs.map((p) => {
              const dot = p.isAntigravity ? 'rgb(var(--agy-react-rgb, 56,189,248))' : 'rgba(148,163,184,0.45)';
              return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3.5px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
                <div style="display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;">
                  <span style="width:5px;height:5px;border-radius:999px;background:${dot};flex-shrink:0;"></span>
                  <span style="color:${p.isAntigravity ? '#f8fafc' : '#cbd5e1'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(p.name)}</span>
                  <span style="color:#64748b;font-size:9.5px;flex-shrink:0;">#${p.pid}</span>
                </div>
                <span style="color:#f1f5f9;font-weight:600;flex-shrink:0;">${p.ramMb} MB</span>
              </div>`;
            }).join('')
          : '<div style="padding:6px 0;color:#64748b;text-align:center;">Không có dữ liệu tiến trình</div>');

      box.innerHTML = `
        <div class="agy-insp-hdr">
          <div style="display:flex;align-items:center;gap:7px;">
            <span style="width:6px;height:6px;border-radius:999px;background:${thermCols[th]};box-shadow:0 0 8px ${thermCols[th]};"></span>
            <span style="font-weight:600;letter-spacing:0.12em;color:#f8fafc;font-size:10px;">STARK SYSTEM INSPECTOR</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:9.5px;color:${thermCols[th]};letter-spacing:0.08em;">${thermLabels[th]}</span>
            <button type="button" data-insp="close" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:12px;padding:0 2px;">✕</button>
          </div>
        </div>
        <div style="padding:10px 12px;display:flex;flex-direction:column;gap:9px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;margin-bottom:3px;"><span style="color:#94a3b8;">CPU LOAD</span><b style="color:#f8fafc;">${cpu}%</b></div>
              <div class="agy-insp-bar-track"><div class="agy-insp-bar-fill" style="width:${Math.max(2, cpu)}%;"></div></div>
              <div style="display:flex;justify-content:space-between;margin:7px 0 3px;"><span style="color:#94a3b8;">MEMORY</span><b style="color:#f8fafc;">${(memUsed / 1024).toFixed(1)}/${Math.round(memTotal / 1024)}G (${memPct}%)</b></div>
              <div class="agy-insp-bar-track"><div class="agy-insp-bar-fill" style="width:${Math.max(2, memPct)}%;"></div></div>
            </div>
            <div style="padding:5px 7px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:8.5px;color:#64748b;margin-bottom:2px;letter-spacing:0.08em;">CPU TREND</div>
              ${spark}
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div style="padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:9px;color:#64748b;letter-spacing:0.08em;">ANTIGRAVITY</div>
              <div style="color:#f8fafc;font-weight:600;margin-top:2px;">${agyMb} MB <span style="color:#64748b;font-weight:400;">(${agyCnt}p)</span></div>
            </div>
            <div style="padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:9px;color:#64748b;letter-spacing:0.08em;">RUST DAEMON</div>
              <div style="color:rgb(var(--agy-react-rgb, 56,189,248));font-weight:600;margin-top:2px;" data-insp="daemon-kb">${(dKb / 1024).toFixed(2)} MB <span style="color:#64748b;font-weight:400;">(${dKb}K)</span></div>
            </div>
          </div>
          <div>
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:4px;">TOP PROCESSES (PHYSICAL RAM)</div>
            ${procRows}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:2px;">
            <button type="button" class="agy-insp-btn" data-insp="trim">⚡ Trim Daemon RAM</button>
            <button type="button" class="agy-insp-btn" data-insp="refresh" style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.14);">↻ Refresh</button>
          </div>
        </div>
      `;
    };

    const loadProcs = () => {
      if (!base) {
        renderBody(window.__AGY_LAST_TELEM__ || {}, false);
        return;
      }
      fetch(`${base}/sys_processes`, { headers: authHeaders })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!box.isConnected) return;
          if (data && data.ok) renderBody(data, false);
          else renderBody(window.__AGY_LAST_TELEM__ || {}, false);
        })
        .catch(() => { if (box.isConnected) renderBody(window.__AGY_LAST_TELEM__ || {}, false); });
    };

    box.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target && e.target.closest ? e.target.closest('[data-insp]') : null;
      if (!btn) return;
      const act = btn.dataset.insp;
      if (act === 'close') {
        closeSystemInspector();
      } else if (act === 'refresh') {
        loadProcs();
      } else if (act === 'trim' && base) {
        btn.disabled = true;
        btn.textContent = 'Trimming...';
        fetch(`${base}/trim_ram`, { method: 'POST', headers: authHeaders })
          .then((r) => (r.ok ? r.json() : null))
          .then((res) => {
            if (!box.isConnected) return;
            if (res && res.ok) {
              if (typeof showQuickToast === 'function') {
                showQuickToast(`⚡ Daemon RAM: ${(res.afterKb / 1024).toFixed(2)} MB (giải phóng ${res.freedKb} KB)`);
              }
              loadProcs();
            } else {
              btn.disabled = false;
              btn.textContent = '⚡ Trim Daemon RAM';
            }
          })
          .catch(() => {
            if (btn.isConnected) {
              btn.disabled = false;
              btn.textContent = '⚡ Trim Daemon RAM';
            }
          });
      }
    });

    renderBody(window.__AGY_LAST_TELEM__ || {}, true);
    mainBody.appendChild(box);
    loadProcs();

    const ac = new AbortController();
    window.__AGY_INSP_AC__ = ac;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeSystemInspector();
      }
    }, { capture: true, signal: ac.signal });
    setTimeout(() => {
      if (!window.__AGY_INSP_AC__) return;
      document.addEventListener('pointerdown', (e) => {
        if (!box.isConnected) return;
        if (box.contains(e.target) || telemEl.contains(e.target)) return;
        closeSystemInspector();
      }, { capture: true, signal: ac.signal });
    }, 0);
  }

  function removeAmbientClock() {
    closeSystemInspector();
    unbindHomeParallax();
    clearClockTimer();
    clearTelemetryTimer();
    if (window.__AGY_CLOCK_VIS_AC__) {
      try { window.__AGY_CLOCK_VIS_AC__.abort(); } catch (e) {}
      window.__AGY_CLOCK_VIS_AC__ = null;
    }
    window.__AGY_CLOCK_SIG__ = '';
    window.__AGY_TELEM_SIG__ = '';
    const c = document.getElementById(CLOCK_ID);
    if (c) c.remove();
    const rt = document.getElementById(RETICLES_ID);
    if (rt) rt.remove();
  }

  function renderTelemetryDom(t) {
    if (t && typeof t.cpuPct === 'number') {
      const hist = Array.isArray(window.__AGY_CPU_HIST__) ? window.__AGY_CPU_HIST__ : (window.__AGY_CPU_HIST__ = []);
      hist.push(t.cpuPct);
      if (hist.length > 16) hist.shift();
    }
    const el = document.querySelector(`#${CLOCK_ID} .agy-clk-telem`);
    if (!el || !t) return;
    const parts = [];
    if (typeof t.cpuPct === 'number') {
      const cls = t.cpuPct >= 80 ? ' class="agy-tl-hot"' : (t.cpuPct >= 60 ? ' class="agy-tl-warn"' : '');
      parts.push(`<span>CPU <b${cls}>${t.cpuPct}%</b></span>`);
    }
    if (t.memTotalMb > 0 && t.memUsedMb > 0) {
      const uGb = (t.memUsedMb / 1024).toFixed(1);
      const tGb = Math.round(t.memTotalMb / 1024);
      const pct = t.memUsedMb / t.memTotalMb;
      const cls = pct >= 0.9 ? ' class="agy-tl-hot"' : (pct >= 0.78 ? ' class="agy-tl-warn"' : '');
      parts.push(`<span>MEM <b${cls}>${uGb}/${tGb}G</b></span>`);
    }
    if (typeof t.batteryPct === 'number') {
      const cls = (!t.charging && t.batteryPct <= 20) ? ' class="agy-tl-warn"' : (t.charging ? ' class="agy-tl-ok"' : '');
      const bolt = t.charging ? ' ⚡' : (t.lowPower ? ' ECO' : '');
      parts.push(`<span>PWR <b${cls}>${t.batteryPct}%${bolt}</b></span>`);
    }
    if (typeof t.thermalLevel === 'number' && t.thermalLevel >= 2) {
      parts.push(`<span class="${t.thermalLevel >= 3 ? 'agy-tl-hot' : 'agy-tl-warn'}">${t.thermalLevel >= 3 ? 'THERM CRIT' : 'THERM HIGH'}</span>`);
    }
    const online = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    const fmtRate = (kb) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)}M` : `${kb}K`);
    if (online && typeof t.netRxKbps === 'number' && typeof t.netTxKbps === 'number' && (t.netRxKbps >= 8 || t.netTxKbps >= 8)) {
      parts.push(`<span>NET <b class="agy-tl-ok">↓${fmtRate(t.netRxKbps)} ↑${fmtRate(t.netTxKbps)}</b></span>`);
    } else {
      parts.push(`<span class="${online ? 'agy-tl-ok' : 'agy-tl-warn'}">${online ? 'ONLINE' : 'OFFLINE'}</span>`);
    }
    const html = parts.join('<span class="agy-tl-sep">·</span>');
    if (window.__AGY_TELEM_SIG__ !== html) {
      window.__AGY_TELEM_SIG__ = html;
      el.innerHTML = html;
    }
  }

  function fetchTelemetryOnce() {
    if (document.hidden || !document.getElementById(CLOCK_ID)) return;
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base) return;
    const headers = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
    fetch(`${base}/sys_telemetry`, { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.ok) return;
        window.__AGY_LAST_TELEM__ = data;
        renderTelemetryDom(data);
      })
      .catch(() => {});
  }

  function scheduleTelemetryPoll() {
    clearTelemetryTimer();
    if (document.hidden || !document.getElementById(CLOCK_ID)) return;
    const delay = window.__AGY_SSE_OPEN__ ? 15000 : 6000;
    window.__AGY_TELEM_TIMER__ = setTimeout(() => {
      window.__AGY_TELEM_TIMER__ = 0;
      if (document.hidden || !document.getElementById(CLOCK_ID)) return;
      if (!window.__AGY_SSE_OPEN__) fetchTelemetryOnce();
      scheduleTelemetryPoll();
    }, delay);
  }

  function renderAmbientClockNow() {
    const el = document.getElementById(CLOCK_ID);
    if (!el) {
      clearClockTimer();
      return false;
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const dateTxt = `${CLOCK_DAYS[now.getDay()]} · ${now.getDate()} THG ${now.getMonth() + 1}`;
    const st = getState();
    const op = String(st.bootOperator || 'MINH').trim().toUpperCase();
    const sig = `${hh}:${mm}|${dateTxt}|${op}`;
    if (window.__AGY_CLOCK_SIG__ !== sig) {
      window.__AGY_CLOCK_SIG__ = sig;
      const hEl = el.querySelector('[data-clk="hh"]');
      const mEl = el.querySelector('[data-clk="mm"]');
      const dEl = el.querySelector('[data-clk="date"]');
      const oEl = el.querySelector('[data-clk="op"]');
      if (hEl) hEl.textContent = hh;
      if (mEl) mEl.textContent = mm;
      if (dEl) dEl.textContent = dateTxt;
      if (oEl) oEl.textContent = op;
    }
    return true;
  }

  function scheduleNextClockTick() {
    clearClockTimer();
    if (document.hidden || !document.getElementById(CLOCK_ID)) return;
    const now = new Date();
    const delay = Math.max(500, (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50);
    window.__AGY_CLOCK_TIMER__ = setTimeout(() => {
      window.__AGY_CLOCK_TIMER__ = 0;
      if (renderAmbientClockNow()) scheduleNextClockTick();
    }, delay);
  }

  function syncAmbientClock(shell, enabled, focusMode) {
    if (!enabled || focusMode) {
      removeAmbientClock();
      return;
    }
    const hasTurns = Boolean(shell.querySelector('[data-testid="user-message"], [data-testid="agent-response"]'));
    const onHome = !hasTurns && Boolean(shell.querySelector('[data-testid="home-greeting"], .agy-home'));
    if (!onHome) {
      removeAmbientClock();
      return;
    }
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (!document.getElementById(STYLE_ID)) {
      const { accent } = getActiveAccent();
      ensureStyles(accent, Boolean(getState().uiCraft));
    }
    if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
    let clk = document.getElementById(CLOCK_ID);
    let created = false;
    if (!clk || clk.parentElement !== mainBody || !clk.querySelector('.agy-clk-telem')) {
      if (clk) clk.remove();
      window.__AGY_CLOCK_SIG__ = '';
      window.__AGY_TELEM_SIG__ = '';
      created = true;
      clk = document.createElement('div');
      clk.id = CLOCK_ID;
      clk.style.position = 'absolute';
      clk.innerHTML =
        '<div class="agy-clk-scan"></div>' +
        '<div class="agy-clk-time"><span class="agy-clk-num" data-clk="hh"></span><span class="agy-clk-sep">:</span><span class="agy-clk-num" data-clk="mm"></span></div>' +
        '<div class="agy-clk-meta"><span class="agy-clk-rail"></span><span class="agy-clk-sub"><span class="agy-clk-dot"></span><span data-clk="date"></span><span>·</span><span class="agy-clk-op" data-clk="op"></span></span><span class="agy-clk-rail agy-clk-rail-r"></span></div>' +
        '<div class="agy-clk-telem" role="button" tabindex="0" title="Bấm để mở Stark System Inspector"></div>';
      const telemPill = clk.querySelector('.agy-clk-telem');
      if (telemPill) {
        telemPill.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openSystemInspector(mainBody, telemPill);
        });
      }
      mainBody.appendChild(clk);
    }
    let rt = document.getElementById(RETICLES_ID);
    if (!rt || rt.parentElement !== mainBody) {
      if (rt) rt.remove();
      rt = document.createElement('div');
      rt.id = RETICLES_ID;
      rt.style.position = 'absolute';
      rt.innerHTML = '<i></i><i></i><i></i><i></i>';
      mainBody.appendChild(rt);
    }
    renderAmbientClockNow();
    if (window.__AGY_LAST_TELEM__) renderTelemetryDom(window.__AGY_LAST_TELEM__);
    if (!document.hidden) {
      if (!window.__AGY_CLOCK_TIMER__) scheduleNextClockTick();
      if (created || !window.__AGY_TELEM_TIMER__) {
        fetchTelemetryOnce();
        scheduleTelemetryPoll();
      }
    }
    if (!window.__AGY_CLOCK_VIS_AC__) {
      const ac = new AbortController();
      window.__AGY_CLOCK_VIS_AC__ = ac;
      window.addEventListener('agy:telemetry', (e) => {
        if (!document.hidden && e && e.detail) renderTelemetryDom(e.detail);
      }, { signal: ac.signal });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          clearClockTimer();
          clearTelemetryTimer();
          unbindHomeParallax();
        } else if (renderAmbientClockNow()) {
          scheduleNextClockTick();
          if (!window.__AGY_SSE_OPEN__) fetchTelemetryOnce();
          else if (window.__AGY_LAST_TELEM__) renderTelemetryDom(window.__AGY_LAST_TELEM__);
          scheduleTelemetryPoll();
          syncHomeParallax(true, getState());
        }
      }, { signal: ac.signal });
    }
  }

  function teardownCraftDom() {
    if (window.__AGY_CRAFT_AC__) {
      try { window.__AGY_CRAFT_AC__.abort(); } catch (e) {}
      window.__AGY_CRAFT_AC__ = null;
    }
    window.__AGY_CRAFT_SCROLLER__ = null;
    window.__AGY_SIDEBAR_SCROLLER__ = null;
    window.__AGY_ACTIVE_PATH__ = '';
    window.__AGY_ACTIVE_ROW__ = null;
    window.__AGY_LAST_MSG_CNT__ = -1;
    if (typeof window.__AGY_WIDE_CLOSE__ === 'function') { try { window.__AGY_WIDE_CLOSE__(); } catch (e) {} }
    if (typeof window.__AGY_LB_CLOSE__ === 'function') { try { window.__AGY_LB_CLOSE__(); } catch (e) {} }
    [PROG_ID, HORIZON_ID, EDGE_TOP_ID, EDGE_BOT_ID, LB_ID, FINDER_ID, WIDE_ID].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.remove();
    });
    document.querySelectorAll('[data-agy-chat-scroller],[data-agy-sidebar-scroller],[data-agy-side-scroller],[data-agy-active-conv],[data-agy-zoomable],[data-agy-img-chk],[data-agy-cv]').forEach((el) => {
      delete el.dataset.agyChatScroller;
      delete el.dataset.agySidebarScroller;
      delete el.dataset.agySideScroller;
      delete el.dataset.agyFade;
      delete el.dataset.agyActiveConv;
      delete el.dataset.agyZoomable;
      delete el.dataset.agyImgChk;
      delete el.dataset.agyCv;
    });
  }

  function findPrimaryChatScroller(shell) {
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return null;
    let best = null;
    let bestScore = 0;
    mainBody.querySelectorAll('.overflow-y-auto').forEach((el) => {
      if (el.closest('.surface-composer, pre, table')) return;
      const h = el.clientHeight;
      if (h < 220) return;
      const overflow = Math.max(0, el.scrollHeight - h);
      const score = overflow > 0 ? (overflow + h) : (h * 0.1);
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    });
    return best;
  }

  function findSidebarScroller(shell) {
    let best = null;
    let bestOverflow = 0;
    shell.querySelectorAll('.bg-sidebar .overflow-y-auto').forEach((el) => {
      const ov = el.scrollHeight - el.clientHeight;
      if (ov > bestOverflow && el.clientHeight > 200) {
        bestOverflow = ov;
        best = el;
      }
    });
    return best;
  }

  function getMainBody(shell) {
    const cached = window.__AGY_MAIN_BODY__;
    if (cached && cached.isConnected && shell.contains(cached)) return cached;
    const found = shell.querySelector('[data-main-content-body="true"]');
    window.__AGY_MAIN_BODY__ = found || null;
    return found;
  }

  function syncObsidianCraft(shell, enabled, mainBodyOverride, msgCntOverride) {
    if (!enabled) {
      teardownCraftDom();
      return;
    }
    syncActiveSidebarRow(shell);

    const mainBody = mainBodyOverride || getMainBody(shell);
    if (!mainBody) return;
    if (!mainBody.dataset.agyRelPos) {
      if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
      mainBody.dataset.agyRelPos = '1';
    }
    let bar = document.getElementById(PROG_ID);
    if (!bar || bar.parentElement !== mainBody) {
      if (bar) bar.remove();
      bar = document.createElement('div');
      bar.id = PROG_ID;
      bar.innerHTML = '<i></i>';
      mainBody.insertBefore(bar, mainBody.firstChild);
    }
    let hGlow = document.getElementById(HORIZON_ID);
    if (!hGlow || hGlow.parentElement !== mainBody) {
      if (hGlow) hGlow.remove();
      hGlow = document.createElement('div');
      hGlow.id = HORIZON_ID;
      mainBody.insertBefore(hGlow, bar.nextSibling);
    }
    let edgeTop = document.getElementById(EDGE_TOP_ID);
    if (!edgeTop || edgeTop.parentElement !== mainBody) {
      if (edgeTop) edgeTop.remove();
      edgeTop = document.createElement('div');
      edgeTop.id = EDGE_TOP_ID;
      mainBody.appendChild(edgeTop);
    }
    let edgeBot = document.getElementById(EDGE_BOT_ID);
    if (!edgeBot || edgeBot.parentElement !== mainBody) {
      if (edgeBot) edgeBot.remove();
      edgeBot = document.createElement('div');
      edgeBot.id = EDGE_BOT_ID;
      mainBody.appendChild(edgeBot);
    }

    const fill = bar.firstElementChild;
    const cachedChat = window.__AGY_CRAFT_SCROLLER__;
    const chatSc = (cachedChat && cachedChat.isConnected) ? cachedChat : findPrimaryChatScroller(shell);
    const cachedSide = window.__AGY_SIDEBAR_SCROLLER__;
    const sideSc = (cachedSide && cachedSide.isConnected) ? cachedSide : findSidebarScroller(shell);

    const updateProgress = () => {
      if (!chatSc) {
        bar.classList.remove('agy-prog-on');
        edgeTop.classList.remove('agy-edge-on');
        edgeBot.classList.remove('agy-edge-on');
        return;
      }
      const maxS = chatSc.scrollHeight - chatSc.clientHeight;
      edgeTop.classList.toggle('agy-edge-on', maxS >= 24 && chatSc.scrollTop > 8);
      edgeBot.classList.toggle('agy-edge-on', maxS >= 24 && (maxS - chatSc.scrollTop) > 10);
      syncActiveMapDot(shell);
      if (maxS < 180) {
        bar.classList.remove('agy-prog-on');
        if (fill) fill.style.transform = 'scaleX(0)';
        return;
      }
      bar.classList.add('agy-prog-on');
      const pct = Math.max(0.02, Math.min(1, chatSc.scrollTop / maxS));
      if (fill) fill.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    let boundNew = false;
    if (chatSc && window.__AGY_CRAFT_SCROLLER__ !== chatSc) {
      boundNew = true;
      if (window.__AGY_CRAFT_AC__) {
        try { window.__AGY_CRAFT_AC__.abort(); } catch (e) {}
      }
      document.querySelectorAll('[data-agy-chat-scroller]').forEach((el) => {
        delete el.dataset.agyChatScroller;
        delete el.dataset.agyFade;
      });
      chatSc.dataset.agyChatScroller = '1';
      window.__AGY_CRAFT_SCROLLER__ = chatSc;
      const ac = new AbortController();
      window.__AGY_CRAFT_AC__ = ac;
      let raf = 0;
      const onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          updateProgress();
        });
      };
      chatSc.addEventListener('scroll', onScroll, { passive: true, signal: ac.signal });
      if (sideSc) {
        window.__AGY_SIDEBAR_SCROLLER__ = sideSc;
        sideSc.dataset.agySidebarScroller = '1';
        let sRaf = 0;
        sideSc.addEventListener('scroll', () => {
          if (sRaf) return;
          sRaf = requestAnimationFrame(() => { sRaf = 0; updateFadeAttr(sideSc); });
        }, { passive: true, signal: ac.signal });
        updateFadeAttr(sideSc);
      }
    }
    if (sideSc && (!sideSc.dataset.agySidebarScroller || window.__AGY_SIDEBAR_SCROLLER__ !== sideSc)) {
      window.__AGY_SIDEBAR_SCROLLER__ = sideSc;
      sideSc.dataset.agySidebarScroller = '1';
      if (window.__AGY_CRAFT_AC__) {
        let sRaf = 0;
        sideSc.addEventListener('scroll', () => {
          if (sRaf) return;
          sRaf = requestAnimationFrame(() => { sRaf = 0; updateFadeAttr(sideSc); });
        }, { passive: true, signal: window.__AGY_CRAFT_AC__.signal });
      }
      updateFadeAttr(sideSc);
    }
    const msgCnt = Number.isFinite(msgCntOverride) ? msgCntOverride : mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]').length;
    if (boundNew || msgCnt !== window.__AGY_LAST_MSG_CNT__) {
      window.__AGY_LAST_MSG_CNT__ = msgCnt;
      updateProgress();
      const turns = mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]');
      const keepVisibleTail = 6;
      const enableCv = turns.length >= 12;
      for (let i = 0; i < turns.length; i++) {
        const el = turns[i];
        const wantCv = enableCv && i < turns.length - keepVisibleTail;
        if (wantCv) {
          if (el.dataset.agyCv !== '1') el.dataset.agyCv = '1';
        } else if (el.dataset.agyCv) {
          delete el.dataset.agyCv;
        }
      }
    }
    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    if (sideBody && sideBody.children.length > 0) {
      const spSc = sideBody.matches('.overflow-y-auto') ? sideBody : sideBody.querySelector('.overflow-y-auto');
      if (spSc && !spSc.dataset.agySideScroller) {
        spSc.dataset.agySideScroller = '1';
        if (window.__AGY_CRAFT_AC__) {
          let spRaf = 0;
          spSc.addEventListener('scroll', () => {
            if (spRaf) return;
            spRaf = requestAnimationFrame(() => { spRaf = 0; updateFadeAttr(spSc); });
          }, { passive: true, signal: window.__AGY_CRAFT_AC__.signal });
        }
        updateFadeAttr(spSc);
      }
    }
  }

  function applyCalmState(active) {
    const shell = findActiveShell();
    const st = getState();
    const vid = document.getElementById('agy-live-bg-video');
    const desired = Number.isFinite(st.videoSpeed) ? Math.max(0.25, Math.min(1.5, st.videoSpeed)) : 1.0;
    const on = Boolean(active && st.autoCalm && st.wpEnabled && !st.focusMode);
    if (shell) {
      if (on) shell.dataset.agyCalm = '1';
      else delete shell.dataset.agyCalm;
    }
    if (vid && st.wpMode === 'video') {
      const targetRate = on ? Math.max(0.25, Number((desired * 0.45).toFixed(2))) : desired;
      if (Math.abs((vid.playbackRate || 1) - targetRate) > 0.02) {
        try { vid.playbackRate = targetRate; } catch (e) {}
      }
    }
  }

  function isComposerEditable(node) {
    if (!node || node.nodeType !== 1) return false;
    const composer = node.closest('.surface-composer');
    if (!composer) return false;
    return node.matches('textarea, input[type="text"], [contenteditable="true"], [role="textbox"]')
      || Boolean(node.closest('[contenteditable="true"], [role="textbox"]'));
  }

  function bindAutoCalm() {
    if (window.__AGY_READER_CALM_BOUND__) return;
    if (window.__AGY_READER_AC__) {
      try { window.__AGY_READER_AC__.abort(); } catch (e) {}
    }
    const ac = new AbortController();
    window.__AGY_READER_AC__ = ac;
    window.__AGY_READER_CALM_BOUND__ = true;
    let outTimer = 0;

    document.addEventListener('focusin', (e) => {
      if (outTimer) { clearTimeout(outTimer); outTimer = 0; }
      if (!getState().autoCalm) return;
      if (isComposerEditable(e.target)) {
        applyCalmState(true);
      }
    }, { capture: true, signal: ac.signal });

    document.addEventListener('focusout', () => {
      if (outTimer) clearTimeout(outTimer);
      outTimer = setTimeout(() => {
        outTimer = 0;
        if (!isComposerEditable(document.activeElement)) {
          applyCalmState(false);
        }
      }, 180);
    }, { capture: true, signal: ac.signal });
  }

  function unbindAutoCalm() {
    if (window.__AGY_READER_AC__) {
      try { window.__AGY_READER_AC__.abort(); } catch (e) {}
      window.__AGY_READER_AC__ = null;
    }
    window.__AGY_READER_CALM_BOUND__ = false;
    applyCalmState(false);
  }

  function detectCodeLang(pre) {
    const code = pre.querySelector('code');
    const cls = `${pre.className || ''} ${code ? (code.className || '') : ''}`;
    const m = cls.match(/(?:language-|lang-)([a-z0-9+#-]+)/i);
    if (m) return m[1].toLowerCase();
    const ds = pre.getAttribute('data-language') || (code && code.getAttribute('data-language')) || '';
    return ds.toLowerCase();
  }

  function isShellBlock(lang, text) {
    if (['bash', 'sh', 'zsh', 'shell', 'console'].includes(lang)) return true;
    const lines = text.split('\n').slice(0, 12);
    return lines.some((l) => /^\s*\$\s+\S/.test(l));
  }

  function cleanShellText(raw) {
    return raw
      .split('\n')
      .map((line) => line.replace(/^\s*\$\s+/, ''))
      .join('\n')
      .trim();
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => false);
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return Promise.resolve(true);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function syncCodeBlocks(shell, enabled) {
    if (!enabled) {
      shell.querySelectorAll('[data-testid="agent-response"] pre, [data-side-panel-body="true"] pre').forEach((pre) => {
        const bar = pre.querySelector(':scope > .agy-code-bar');
        if (bar) bar.remove();
        pre.classList.remove('agy-code-wrap', 'agy-code-collapsed');
        delete pre.dataset.agyCodeReady;
        delete pre.dataset.agyCodeSig;
        delete pre.dataset.agyCodeDone;
        delete pre.dataset.agyAutoFolded;
      });
      return;
    }
    const isRunning = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    const pres = shell.querySelectorAll(
      isRunning
        ? '[data-testid="agent-response"] pre, [data-side-panel-body="true"] pre'
        : '[data-testid="agent-response"] pre:not([data-agy-code-done]), [data-side-panel-body="true"] pre:not([data-agy-code-done])'
    );
    pres.forEach((pre) => {
      const codeEl = pre.querySelector('code') || pre;
      const text = (codeEl.textContent || '');
      const sig = `${text.length}:${isRunning ? 1 : 0}`;
      if (pre.dataset.agyCodeReady === '1' && pre.dataset.agyCodeSig === sig) {
        if (!isRunning) pre.dataset.agyCodeDone = '1';
        return;
      }
      pre.dataset.agyCodeSig = sig;
      if (!isRunning) pre.dataset.agyCodeDone = '1';
      else delete pre.dataset.agyCodeDone;
      const lineCount = text ? text.replace(/\n$/, '').split('\n').length : 0;
      const lang = detectCodeLang(pre);
      const shortLang = LANG_SHORT[lang] || (lang ? lang.toUpperCase().slice(0, 6) : '');
      const isLong = !isRunning && (lineCount >= 26 || pre.scrollHeight > 440);
      const isUltraLong = !isRunning && lineCount >= 55;
      const isWideWorthy = lineCount >= 16 || pre.scrollWidth > pre.clientWidth + 24;
      const isSaveWorthy = !isRunning && lineCount >= 6;
      const shellMode = isShellBlock(lang, text);

      let bar = pre.querySelector(':scope > .agy-code-bar');
      if (!bar) {
        pre.dataset.agyCodeReady = '1';
        bar = document.createElement('div');
        bar.className = 'agy-code-bar';

        const meta = document.createElement('span');
        meta.className = 'agy-code-meta';
        bar.appendChild(meta);

        const wrapBtn = document.createElement('button');
        wrapBtn.type = 'button';
        wrapBtn.className = 'agy-code-pill agy-code-wrap-btn';
        wrapBtn.textContent = 'Wrap';
        wrapBtn.title = 'Bật/tắt tự xuống dòng (Word Wrap)';
        wrapBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const on = pre.classList.toggle('agy-code-wrap');
          wrapBtn.classList.toggle('active', on);
        });
        bar.appendChild(wrapBtn);
        pre.appendChild(bar);
      }

      const metaEl = bar.querySelector('.agy-code-meta');
      if (metaEl) {
        metaEl.textContent = shortLang ? `${shortLang} · ${lineCount}L` : `${lineCount}L`;
      }

      if (shellMode && !bar.querySelector('.agy-code-shcopy-btn')) {
        const shBtn = document.createElement('button');
        shBtn.type = 'button';
        shBtn.className = 'agy-code-pill agy-code-shcopy-btn';
        shBtn.textContent = '$ Copy';
        shBtn.title = 'Copy lệnh sạch (tự bỏ tiền tố $ đầu dòng)';
        shBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const curCode = (pre.querySelector('code') || pre).textContent || '';
          copyText(cleanShellText(curCode)).then(() => {
            shBtn.textContent = 'Copied ✓';
            shBtn.classList.add('active');
            setTimeout(() => {
              shBtn.textContent = '$ Copy';
              shBtn.classList.remove('active');
            }, 1200);
          });
        });
        const oldCp = bar.querySelector('.agy-code-copy-btn');
        if (oldCp) oldCp.remove();
        const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
        bar.insertBefore(shBtn, wrapBtn || null);
      } else if (!shellMode && !bar.querySelector('.agy-code-copy-btn') && !bar.querySelector('.agy-code-shcopy-btn')) {
        const cpBtn = document.createElement('button');
        cpBtn.type = 'button';
        cpBtn.className = 'agy-code-pill agy-code-copy-btn';
        cpBtn.textContent = 'Copy';
        cpBtn.title = 'Sao chép nhanh toàn bộ khối code';
        cpBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const curCode = (pre.querySelector('code') || pre).textContent || '';
          copyText(curCode.replace(/\n$/, '')).then(() => {
            cpBtn.textContent = 'Copied ✓';
            cpBtn.classList.add('active');
            setTimeout(() => {
              cpBtn.textContent = 'Copy';
              cpBtn.classList.remove('active');
            }, 1200);
          });
        });
        const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
        bar.insertBefore(cpBtn, wrapBtn || null);
      }

      if (isSaveWorthy && !bar.querySelector('.agy-code-save-btn')) {
        const EXT_MAP = { python: 'py', py: 'py', javascript: 'js', js: 'js', jsx: 'jsx', typescript: 'ts', ts: 'ts', tsx: 'tsx', bash: 'sh', sh: 'sh', zsh: 'zsh', shell: 'sh', rust: 'rs', rs: 'rs', cpp: 'cpp', 'c++': 'cpp', c: 'c', sql: 'sql', json: 'json', yaml: 'yml', yml: 'yml', html: 'html', xml: 'xml', css: 'css', go: 'go', java: 'java', php: 'php', ruby: 'rb', md: 'md', markdown: 'md' };
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        sBtn.className = 'agy-code-pill agy-code-save-btn';
        sBtn.textContent = '↓';
        sBtn.title = 'Tải nhanh khối code về máy (.py/.sh/.json/...)';
        sBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const curCode = ((pre.querySelector('code') || pre).textContent || '').replace(/\n$/, '');
          const ext = EXT_MAP[detectCodeLang(pre)] || 'txt';
          const fname = `snippet-${Date.now().toString(36).slice(-4)}.${ext}`;
          const blob = new Blob([curCode + '\n'], { type: 'text/plain;charset=utf-8' });
          const u = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = u;
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(u), 3000);
          sBtn.textContent = '✓';
          sBtn.classList.add('active');
          setTimeout(() => { sBtn.textContent = '↓'; sBtn.classList.remove('active'); }, 1100);
          if (typeof showQuickToast === 'function') showQuickToast(`↓ Đã tải ${fname}`);
        });
        bar.appendChild(sBtn);
      }

      if (isWideWorthy && !bar.querySelector('.agy-code-wide-btn')) {
        const wBtn = document.createElement('button');
        wBtn.type = 'button';
        wBtn.className = 'agy-code-pill agy-code-wide-btn';
        wBtn.textContent = 'Rộng';
        wBtn.title = 'Mở rộng khối code 92% chiều ngang màn hình';
        wBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const lbl = shortLang ? `Code Inspector · ${shortLang} (${lineCount} dòng)` : `Code Inspector (${lineCount} dòng)`;
          openWideInspector('code', pre, lbl);
        });
        bar.appendChild(wBtn);
      }

      if (isUltraLong && !pre.dataset.agyUserToggled && !pre.dataset.agyAutoFolded) {
        pre.dataset.agyAutoFolded = '1';
        pre.classList.add('agy-code-collapsed');
      }

      let foldBtn = bar.querySelector('.agy-code-fold-btn');
      if (isLong && !foldBtn) {
        foldBtn = document.createElement('button');
        foldBtn.type = 'button';
        foldBtn.className = 'agy-code-pill agy-code-fold-btn';
        const syncLbl = () => {
          const collapsed = pre.classList.contains('agy-code-collapsed');
          const curLines = Math.max(1, ((pre.querySelector('code') || pre).textContent || '').replace(/\n$/, '').split('\n').length);
          foldBtn.textContent = collapsed ? `Mở (${curLines}L)` : `Gọn (${curLines}L)`;
          foldBtn.classList.toggle('active', collapsed);
        };
        foldBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          pre.dataset.agyUserToggled = '1';
          pre.classList.toggle('agy-code-collapsed');
          syncLbl();
        });
        syncLbl();
        const afterMeta = metaEl ? metaEl.nextSibling : bar.firstChild;
        bar.insertBefore(foldBtn, afterMeta);
      } else if (foldBtn) {
        const collapsed = pre.classList.contains('agy-code-collapsed');
        foldBtn.textContent = collapsed ? `Mở (${lineCount}L)` : `Gọn (${lineCount}L)`;
        foldBtn.classList.toggle('active', collapsed);
      }
    });
  }

  function extractUserPreview(msgEl, fallbackNum) {
    const bubble = msgEl.querySelector('.agy-user-bubble');
    let raw = bubble ? (bubble.textContent || '') : (msgEl.textContent || '');
    raw = raw
      .replace(/^\s*You\s+said\s*/i, '')
      .replace(/\s+\d+\s*[smhdw]\s+ago\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    return raw.slice(0, 62) || `Câu hỏi #${fallbackNum}`;
  }

  function getConvKey() {
    return (location.pathname || '/').replace(/\/+$/, '') || '/';
  }

  function readAllPins() {
    try {
      const raw = localStorage.getItem(PIN_STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function getConvPins(convKey) {
    const all = readAllPins();
    const arr = all[convKey];
    if (!Array.isArray(arr)) return [];
    return Array.from(new Set(arr.filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
  }

  function toggleConvPin(convKey, idx) {
    const all = readAllPins();
    const cur = getConvPins(convKey);
    const has = cur.includes(idx);
    const next = has ? cur.filter((x) => x !== idx) : [...cur, idx].sort((a, b) => a - b);
    if (next.length === 0) delete all[convKey];
    else all[convKey] = next;
    const keys = Object.keys(all);
    if (keys.length > 40) {
      keys.slice(0, keys.length - 40).forEach((k) => delete all[k]);
    }
    try { localStorage.setItem(PIN_STORE_KEY, JSON.stringify(all)); } catch (e) {}
    window.__AGY_PIN_VER__ = (window.__AGY_PIN_VER__ || 0) + 1;
    window.__AGY_MAP_FAST__ = '';
    return !has;
  }

  function removeConvMap() {
    const m = document.getElementById(MAP_ID);
    if (m) m.remove();
    const t = document.getElementById(TIP_ID);
    if (t) t.remove();
    window.__AGY_MAP_SIG__ = '';
    window.__AGY_MAP_FAST__ = '';
  }

  function jumpToMessage(shell, idx) {
    const curMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    flashElement(curMsgs[idx]);
  }

  function syncConvMap(shell, enabled, focusMode) {
    if (!enabled || focusMode) {
      removeConvMap();
      return;
    }
    const msgs = shell.querySelectorAll('[data-testid="user-message"]');
    if (msgs.length < 3) {
      removeConvMap();
      return;
    }
    const convKey = getConvKey();
    const fastKey = `${convKey}|${msgs.length}|${window.__AGY_PIN_VER__ || 0}`;
    if (window.__AGY_MAP_FAST__ === fastKey && document.getElementById(MAP_ID)) return;
    window.__AGY_MAP_FAST__ = fastKey;
    const msgArr = Array.from(msgs);
    const pins = getConvPins(convKey).filter((idx) => idx < msgArr.length);
    const pinSet = new Set(pins);
    const maxItems = 24;
    const offset = msgArr.length > maxItems ? msgArr.length - maxItems : 0;
    const slice = msgArr.slice(offset);
    const sig = `${convKey}|${msgArr.length}|${pins.join(',')}|${slice.map((m, i) => extractUserPreview(m, offset + i + 1).slice(0, 18)).join('~')}`;
    if (window.__AGY_MAP_SIG__ === sig && document.getElementById(MAP_ID)) {
      syncActiveMapDot(shell);
      return;
    }
    window.__AGY_MAP_SIG__ = sig;

    let rail = document.getElementById(MAP_ID);
    if (!rail) {
      rail = document.createElement('nav');
      rail.id = MAP_ID;
      rail.setAttribute('aria-label', 'Conversation Map');
      document.body.appendChild(rail);
    }
    rail.classList.toggle('agy-has-pins', pins.length > 0);

    let tip = document.getElementById(TIP_ID);
    if (!tip) {
      tip = document.createElement('div');
      tip.id = TIP_ID;
      document.body.appendChild(tip);
    }

    const pinNavHtml = pins.length > 0
      ? `<button type="button" class="agy-map-nav agy-map-pin-btn" data-nav="pin" title="Nhảy qua tin nhắn đã ghim (${pins.length}) · ⌃⌥G">★</button>`
      : '';

    const html = [
      pinNavHtml,
      '<button type="button" class="agy-map-nav" data-nav="top" title="Lên đầu cuộc trò chuyện">↑</button>',
      ...slice.map((m, idx) => {
        const realIdx = offset + idx;
        const num = realIdx + 1;
        const pinned = pinSet.has(realIdx);
        const preview = extractUserPreview(m, num);
        const label = pinned
          ? `★ #${num} · ${preview} (Chuột phải bỏ ghim)`
          : `#${num} · ${preview} (Chuột phải để ghim)`;
        return `<button type="button" class="agy-map-dot${pinned ? ' agy-map-pinned' : ''}" data-m-idx="${realIdx}" data-tip="${escapeHtml(label)}"></button>`;
      }),
      '<button type="button" class="agy-map-nav" data-nav="bottom" title="Xuống cuối cuộc trò chuyện">↓</button>',
    ].join('');
    rail.innerHTML = html;

    const hideTip = () => { tip.style.display = 'none'; };
    rail.onmouseleave = hideTip;

    rail.querySelectorAll('.agy-map-nav').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nav = btn.dataset.nav;
        if (nav === 'pin') {
          jumpNextPin();
          return;
        }
        const curMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
        const target = nav === 'top'
          ? curMsgs[0]
          : (shell.querySelector('[data-testid="agent-response"]:last-of-type') || curMsgs[curMsgs.length - 1]);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: nav === 'top' ? 'start' : 'end' });
      });
    });

    rail.querySelectorAll('.agy-map-dot').forEach((dot) => {
      const idx = parseInt(dot.dataset.mIdx || '0', 10);
      dot.addEventListener('mouseenter', () => {
        const rect = dot.getBoundingClientRect();
        tip.textContent = dot.dataset.tip || '';
        tip.style.display = 'block';
        tip.style.right = `${Math.max(36, window.innerWidth - rect.left + 10)}px`;
        tip.style.top = `${Math.max(12, Math.min(window.innerHeight - 40, rect.top - 10))}px`;
      });
      dot.addEventListener('mouseleave', hideTip);
      const doPin = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pinnedNow = toggleConvPin(convKey, idx);
        window.__AGY_MAP_SIG__ = '';
        hideTip();
        if (typeof showQuickToast === 'function') {
          showQuickToast(pinnedNow ? `★ Đã ghim câu hỏi #${idx + 1} trên Chat Map` : `Đã bỏ ghim câu hỏi #${idx + 1}`);
        }
        syncConvMap(shell, enabled, focusMode);
      };
      dot.addEventListener('contextmenu', doPin);
      dot.addEventListener('click', (e) => {
        if (e.altKey) {
          doPin(e);
          return;
        }
        jumpToMessage(shell, idx);
      });
    });
    syncActiveMapDot(shell);
  }

  function syncHidePromo(shell, enabled) {
    if (!enabled) {
      document.querySelectorAll('[data-agy-promo="1"]').forEach((el) => {
        el.style.removeProperty('display');
        delete el.dataset.agyPromo;
      });
      return;
    }
    if (!document.body) return;
    const poppers = document.querySelectorAll('[data-radix-popper-content-wrapper]');
    if (!poppers.length) return;
    for (let p = 0; p < poppers.length; p++) {
      const nodes = poppers[p].querySelectorAll('[role="menuitem"],button,a,[role="button"]');
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (el.dataset.agyPromo === '1') continue;
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (/Google\s+AI\s+(Pro|Ultra|Free).*Upgrade/i.test(txt) && !/View\s+Usage/i.test(txt) && txt.length < 80) {
          el.dataset.agyPromo = '1';
          el.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }

  // ==================== V16: PROCEDURAL AMBIENT SOUNDSCAPE (0 MB WEB AUDIO) ====================
  const AMBIENT_META = {
    off: { label: 'Tắt', icon: '🔇' },
    rain: { label: 'Pine Rain', icon: '🌧' },
    brown: { label: 'Brown Noise', icon: '〰' },
    wind: { label: 'Night Wind', icon: '༄' }
  };
  const AMBIENT_ORDER = ['off', 'rain', 'brown', 'wind'];
  const POMO_PRESETS = { '25/5': [25, 5], '50/10': [50, 10], '15/3': [15, 3] };

  function buildSeamlessNoiseBuffer(audioCtx, mode) {
    const sr = audioCtx.sampleRate || 44100;
    const len = sr * 6;
    const buf = audioCtx.createBuffer(2, len, sr);
    const fadeN = Math.floor(sr * 0.18);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      if (mode === 'brown') {
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.022 * w) / 1.022;
          data[i] = Math.max(-1, Math.min(1, last * 3.2));
        }
      } else {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11));
          b6 = w * 0.115926;
        }
      }
      for (let i = 0; i < fadeN; i++) {
        const t = i / fadeN;
        data[len - fadeN + i] = data[len - fadeN + i] * (1 - t) + data[i] * t;
      }
    }
    return buf;
  }

  function createAmbientEngine(mode, volPct) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    const ac = new AudioCtx();
    const src = ac.createBufferSource();
    src.buffer = buildSeamlessNoiseBuffer(ac, mode);
    src.loop = true;

    const master = ac.createGain();
    master.gain.value = 0.0001;
    let lfo = null;

    if (mode === 'rain') {
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 230;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2900;
      const shelf = ac.createBiquadFilter();
      shelf.type = 'lowshelf';
      shelf.frequency.value = 180;
      shelf.gain.value = 2.2;
      lfo = ac.createOscillator();
      lfo.frequency.value = 0.11;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 420;
      lfo.connect(lfoGain).connect(lp.frequency);
      src.connect(hp).connect(lp).connect(shelf).connect(master).connect(ac.destination);
      lfo.start();
    } else if (mode === 'brown') {
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 380;
      lp.Q.value = 0.6;
      src.connect(lp).connect(master).connect(ac.destination);
    } else {
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 340;
      bp.Q.value = 2.2;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1050;
      lfo = ac.createOscillator();
      lfo.frequency.value = 0.075;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 145;
      lfo.connect(lfoGain).connect(bp.frequency);
      src.connect(bp).connect(lp).connect(master).connect(ac.destination);
      lfo.start();
    }
    src.start();

    let stopTimer = 0;
    const api = {
      mode,
      ac,
      setTargetGain(v) {
        if (stopTimer) { clearTimeout(stopTimer); stopTimer = 0; }
        const target = Math.max(0.0001, Math.min(0.45, v));
        try {
          const now = ac.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
          master.gain.linearRampToValueAtTime(target, now + 0.4);
        } catch (e) {}
      },
      ensureResumed() {
        if (ac.state === 'suspended') ac.resume().catch(() => {});
      },
      fadeOutAndStop() {
        try {
          const now = ac.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
          master.gain.linearRampToValueAtTime(0.0001, now + 0.28);
        } catch (e) {}
        if (stopTimer) clearTimeout(stopTimer);
        stopTimer = setTimeout(() => api.stopNow(), 320);
      },
      stopNow() {
        if (stopTimer) { clearTimeout(stopTimer); stopTimer = 0; }
        try { src.stop(); } catch (e) {}
        try { if (lfo) lfo.stop(); } catch (e) {}
        try { ac.close(); } catch (e) {}
      }
    };
    const gainScale = mode === 'brown' ? 0.42 : (mode === 'wind' ? 0.38 : 0.30);
    api.setTargetGain((Math.max(5, Math.min(80, Number(volPct) || 28)) / 100) * gainScale);
    api.ensureResumed();
    return api;
  }

  function bindAudioLifecycle() {
    if (window.__AGY_AUDIO_AC__) return;
    const ac = new AbortController();
    window.__AGY_AUDIO_AC__ = ac;
    const resync = () => syncAmbientAudio(getState());
    window.addEventListener('blur', resync, { signal: ac.signal });
    window.addEventListener('focus', resync, { signal: ac.signal });
    document.addEventListener('visibilitychange', resync, { signal: ac.signal });
    const unlock = () => {
      const eng = window.__AGY_AMBIENT_AUDIO__;
      if (eng) eng.ensureResumed();
    };
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true, signal: ac.signal });
    window.addEventListener('keydown', unlock, { capture: true, passive: true, signal: ac.signal });
  }

  function syncAmbientAudio(stOverride) {
    const st = stOverride || getState();
    const mode = AMBIENT_META[st.ambientSound] ? st.ambientSound : 'off';
    const cur = window.__AGY_AMBIENT_AUDIO__;
    if (mode === 'off') {
      if (cur) {
        cur.fadeOutAndStop();
        window.__AGY_AMBIENT_AUDIO__ = null;
      }
      if (window.__AGY_AUDIO_AC__) {
        try { window.__AGY_AUDIO_AC__.abort(); } catch (e) {}
        window.__AGY_AUDIO_AC__ = null;
      }
      return;
    }
    bindAudioLifecycle();
    const mutedByBlur = Boolean(st.pauseOnBlur && (document.hidden || !document.hasFocus()));
    const gainScale = mode === 'brown' ? 0.42 : (mode === 'wind' ? 0.38 : 0.30);
    const desiredGain = mutedByBlur ? 0.0001 : ((Math.max(5, Math.min(80, Number(st.ambientVol) || 28)) / 100) * gainScale);
    if (!cur || cur.mode !== mode) {
      if (cur) cur.fadeOutAndStop();
      window.__AGY_AMBIENT_AUDIO__ = createAmbientEngine(mode, mutedByBlur ? 0 : st.ambientVol);
      if (window.__AGY_AMBIENT_AUDIO__ && mutedByBlur) window.__AGY_AMBIENT_AUDIO__.setTargetGain(0.0001);
    } else {
      if (Math.abs((cur.lastGain || -1) - desiredGain) > 0.001) {
        cur.lastGain = desiredGain;
        cur.setTargetGain(desiredGain);
      }
      if (!mutedByBlur) cur.ensureResumed();
    }
  }

  function setAmbientSound(mode, silent = false) {
    const next = AMBIENT_META[mode] ? mode : 'off';
    if (typeof applyTheme === 'function') applyTheme({ ambientSound: next });
    syncAmbientAudio({ ...getState(), ambientSound: next });
    if (!silent && typeof showQuickToast === 'function') {
      const m = AMBIENT_META[next];
      showQuickToast(next === 'off' ? '🔇 Đã tắt âm thanh nền' : `${m.icon} Âm thanh nền: ${m.label}`);
    }
    updateMicroHud();
  }

  function cycleAmbientSound() {
    const cur = getState().ambientSound || 'off';
    const next = AMBIENT_ORDER[(AMBIENT_ORDER.indexOf(cur) + 1) % AMBIENT_ORDER.length];
    setAmbientSound(next, false);
  }

  // ==================== V16: MINI FOCUS TIMER (POMODORO) ====================
  function playSoftChime() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ac = new AudioCtx();
      const now = ac.currentTime;
      [[528, 0], [660, 0.16]].forEach(([freq, delay]) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(0.08, now + delay + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.95);
        osc.connect(g).connect(ac.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 1.0);
      });
      setTimeout(() => { try { ac.close(); } catch (e) {} }, 1350);
    } catch (e) {}
  }

  function readPomo() {
    if (window.__AGY_POMO__) return window.__AGY_POMO__;
    try {
      const raw = sessionStorage.getItem(POMO_STORE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          window.__AGY_POMO__ = p;
          return p;
        }
      }
    } catch (e) {}
    const [fm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
    const init = { active: false, paused: false, phase: 'focus', totalSec: fm * 60, remSec: fm * 60, endAt: 0, doneCount: 0 };
    window.__AGY_POMO__ = init;
    return init;
  }

  function savePomo(ps) {
    window.__AGY_POMO__ = ps;
    try { sessionStorage.setItem(POMO_STORE_KEY, JSON.stringify(ps)); } catch (e) {}
  }

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function syncPomoInterval() {
    const ps = readPomo();
    if (ps.active && !ps.paused) {
      if (!window.__AGY_POMO_TIMER__) {
        window.__AGY_POMO_TIMER__ = setInterval(tickPomo, 1000);
      }
    } else if (window.__AGY_POMO_TIMER__) {
      clearInterval(window.__AGY_POMO_TIMER__);
      window.__AGY_POMO_TIMER__ = 0;
    }
  }

  function tickPomo() {
    const ps = readPomo();
    if (!ps.active || ps.paused) { syncPomoInterval(); return; }
    const rem = Math.max(0, Math.round((ps.endAt - Date.now()) / 1000));
    ps.remSec = rem;
    if (rem <= 0) {
      playSoftChime();
      const [fm, bm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
      if (ps.phase === 'focus') {
        ps.doneCount = (ps.doneCount || 0) + 1;
        ps.phase = 'break';
        ps.totalSec = bm * 60;
        ps.remSec = bm * 60;
        if (typeof showQuickToast === 'function') showQuickToast(`✓ Xong phiên Focus ${fm}p! Nghỉ ${bm}p ☕ (bấm ⏱ để tiếp tục)`);
      } else {
        ps.phase = 'focus';
        ps.totalSec = fm * 60;
        ps.remSec = fm * 60;
        if (typeof showQuickToast === 'function') showQuickToast(`⚡ Hết giờ nghỉ! Sẵn sàng phiên Focus ${fm}p mới`);
      }
      ps.paused = true;
      ps.endAt = 0;
      savePomo(ps);
      syncPomoInterval();
    } else {
      savePomo(ps);
    }
    updateMicroHud();
    updateClockPomoSub();
  }

  function togglePomo() {
    const ps = readPomo();
    const [fm, bm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
    if (!ps.active) {
      ps.active = true;
      ps.paused = false;
      ps.phase = 'focus';
      ps.totalSec = fm * 60;
      ps.remSec = fm * 60;
      ps.endAt = Date.now() + ps.remSec * 1000;
      if (typeof showQuickToast === 'function') showQuickToast(`⏱ Bắt đầu phiên Focus ${fm} phút`);
    } else if (ps.paused) {
      ps.paused = false;
      ps.endAt = Date.now() + Math.max(1, ps.remSec) * 1000;
      if (typeof showQuickToast === 'function') showQuickToast(`▶ Tiếp tục ${ps.phase === 'focus' ? 'Focus' : 'Nghỉ'} (${fmtMMSS(ps.remSec)})`);
    } else {
      ps.remSec = Math.max(1, Math.round((ps.endAt - Date.now()) / 1000));
      ps.paused = true;
      ps.endAt = 0;
      if (typeof showQuickToast === 'function') showQuickToast(`⏸ Tạm dừng Pomodoro (${fmtMMSS(ps.remSec)})`);
    }
    savePomo(ps);
    syncPomoInterval();
    updateMicroHud();
    updateClockPomoSub();
    return ps;
  }

  function resetPomo(silent = false) {
    const [fm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
    const ps = { active: false, paused: false, phase: 'focus', totalSec: fm * 60, remSec: fm * 60, endAt: 0, doneCount: readPomo().doneCount || 0 };
    savePomo(ps);
    syncPomoInterval();
    updateMicroHud();
    updateClockPomoSub();
    if (!silent && typeof showQuickToast === 'function') showQuickToast(`↺ Đã đặt lại Pomodoro (${fm}p)`);
    return ps;
  }

  function updateClockPomoSub() {
    const clk = document.getElementById(CLOCK_ID);
    if (!clk) return;
    let sub = clk.querySelector('.agy-clk-pomo');
    const ps = readPomo();
    if (!ps.active) {
      if (sub) sub.remove();
      return;
    }
    if (!sub) {
      sub = document.createElement('div');
      sub.className = 'agy-clk-pomo';
      clk.appendChild(sub);
    }
    const lbl = ps.phase === 'focus' ? 'FOCUS' : 'BREAK';
    sub.textContent = `${lbl} · ${fmtMMSS(ps.remSec)}${ps.paused ? ' (PAUSED)' : ''}`;
  }

  // ==================== V16: DISCREET EDGE MICRO-HUD ====================
  function removeMicroHud() {
    const el = document.getElementById(HUD_ID);
    if (el) el.remove();
    window.__AGY_HUD_SIG__ = '';
  }

  function updateMicroHud(force = false) {
    const hud = document.getElementById(HUD_ID);
    if (!hud) return;
    const st = getState();
    const ps = readPomo();
    const hudSig = `${st.videoPaused ? 1 : 0}|${st.ambientSound}|${ps.active ? 1 : 0}|${ps.paused ? 1 : 0}|${ps.remSec}|${ps.phase}|${st.zenMode ? 1 : 0}`;
    if (!force && window.__AGY_HUD_SIG__ === hudSig) return;
    window.__AGY_HUD_SIG__ = hudSig;
    const soundOn = st.ambientSound && st.ambientSound !== 'off';
    hud.classList.toggle('agy-hud-active', Boolean(soundOn || ps.active || st.zenMode));

    const playBtn = hud.querySelector('[data-hud="play"]');
    if (playBtn) {
      playBtn.textContent = st.videoPaused ? '▶' : '⏸';
      playBtn.title = st.videoPaused ? 'Phát tiếp video nền (⌃⌥P)' : 'Tạm dừng video nền (⌃⌥P)';
      playBtn.classList.toggle('agy-hud-on', Boolean(st.videoPaused));
    }
    const sndBtn = hud.querySelector('[data-hud="sound"]');
    if (sndBtn) {
      const m = AMBIENT_META[st.ambientSound] || AMBIENT_META.off;
      sndBtn.textContent = soundOn ? m.icon : '♪';
      sndBtn.title = soundOn ? `Âm thanh: ${m.label} (bấm để đổi / tắt)` : 'Bật âm thanh nền tập trung (Pine Rain / Brown / Wind)';
      sndBtn.classList.toggle('agy-hud-on', Boolean(soundOn));
    }
    const pomoBtn = hud.querySelector('[data-hud="pomo"]');
    if (pomoBtn) {
      const txtEl = pomoBtn.querySelector('.agy-hud-pomo-txt');
      if (txtEl) txtEl.textContent = ps.active ? fmtMMSS(ps.remSec) : '';
      pomoBtn.classList.toggle('agy-hud-on', Boolean(ps.active && !ps.paused));
      pomoBtn.title = ps.active
        ? `Pomodoro (${ps.phase === 'focus' ? 'Focus' : 'Nghỉ'}) · Bấm để ${ps.paused ? 'tiếp tục' : 'tạm dừng'} · Chuột phải đặt lại`
        : `Bắt đầu Pomodoro ${st.pomoPreset || '25/5'} (Chuột phải để đặt lại)`;
    }
    const bar = hud.querySelector('.agy-hud-bar');
    if (bar) {
      if (ps.active && ps.totalSec > 0) {
        const pct = Math.max(0.02, Math.min(1, 1 - (ps.remSec / ps.totalSec)));
        bar.style.opacity = '0.9';
        bar.style.transform = `scaleX(${pct.toFixed(4)})`;
      } else {
        bar.style.opacity = '0';
        bar.style.transform = 'scaleX(0)';
      }
    }
    const zenBtn = hud.querySelector('[data-hud="zen"]');
    if (zenBtn) {
      zenBtn.classList.toggle('agy-hud-on', Boolean(st.zenMode));
      zenBtn.title = st.zenMode ? 'Tắt Zen Reader Mode (⌃⌥Z)' : 'Bật Zen Reader Mode (⌃⌥Z)';
    }
  }

  function syncMicroHud(shell, enabled) {
    if (!enabled) {
      removeMicroHud();
      return;
    }
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (!mainBody.dataset.agyRelPos) {
      if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
      mainBody.dataset.agyRelPos = '1';
    }
    let hud = document.getElementById(HUD_ID);
    let created = false;
    if (!hud || hud.parentElement !== mainBody) {
      created = true;
      if (hud) hud.remove();
      hud = document.createElement('div');
      hud.id = HUD_ID;
      hud.innerHTML = `
        <button type="button" data-hud="play" aria-label="Play or pause video">⏸</button>
        <span class="agy-hud-sep"></span>
        <button type="button" data-hud="sound" aria-label="Cycle ambient soundscape">♪</button>
        <button type="button" data-hud="pomo" aria-label="Toggle Pomodoro focus timer"><span>⏱</span><span class="agy-hud-pomo-txt"></span></button>
        <span class="agy-hud-sep"></span>
        <button type="button" data-hud="zen" aria-label="Toggle Zen Reader">◎</button>
        <button type="button" data-hud="dock" title="Mở nhanh Custom Theme Studio (Dock phải)" aria-label="Open Docked Studio">◨</button>
        <i class="agy-hud-bar"></i>
      `;
      hud.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button[data-hud]') : null;
        if (!btn) return;
        e.stopPropagation();
        const act = btn.dataset.hud;
        if (act === 'play' && typeof applyTheme === 'function') {
          const next = !getState().videoPaused;
          applyTheme({ videoPaused: next });
          if (typeof showQuickToast === 'function') showQuickToast(next ? '⏸ Đã tạm dừng video nền' : '▶ Tiếp tục phát video nền');
          updateMicroHud();
        } else if (act === 'sound') {
          cycleAmbientSound();
        } else if (act === 'pomo') {
          togglePomo();
        } else if (act === 'zen' && typeof applyTheme === 'function') {
          const next = !getState().zenMode;
          applyTheme({ zenMode: next });
          if (typeof showQuickToast === 'function') showQuickToast(next ? 'Zen Reader: BẬT (⌃⌥Z)' : 'Zen Reader: TẮT');
          updateMicroHud();
        } else if (act === 'dock' && typeof openCustomThemeModal === 'function') {
          window.__AGY_STUDIO_DOCKED__ = true;
          openCustomThemeModal();
        }
      });
      hud.addEventListener('contextmenu', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button[data-hud="pomo"]') : null;
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        resetPomo(false);
      });
      mainBody.appendChild(hud);
    }
    updateMicroHud(created);
  }

  function playStarkChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctxA = new AC();
      if (ctxA.state === 'suspended') {
        try { ctxA.close(); } catch (e) {}
        return;
      }
      const nowA = ctxA.currentTime;
      const tone = (f0, f1, delay, dur, vol) => {
        const osc = ctxA.createOscillator();
        const gain = ctxA.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f0, nowA + delay);
        if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, nowA + delay + dur);
        gain.gain.setValueAtTime(0.0001, nowA + delay);
        gain.gain.linearRampToValueAtTime(vol, nowA + delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, nowA + delay + dur);
        osc.connect(gain);
        gain.connect(ctxA.destination);
        osc.start(nowA + delay);
        osc.stop(nowA + delay + dur + 0.02);
      };
      tone(587.33, 587.33, 0, 0.14, 0.011);
      tone(880.0, 932.33, 0.09, 0.22, 0.013);
      setTimeout(() => { try { ctxA.close(); } catch (e) {} }, 420);
    } catch (e) {}
  }

  function syncThinkingFeedback(shell, st) {
    const thinking = shell.dataset.agyThinking === '1';
    const now = Date.now();
    if (thinking) {
      if (!window.__AGY_THINK_START__) window.__AGY_THINK_START__ = now;
    } else if (window.__AGY_THINK_START__) {
      const dur = now - window.__AGY_THINK_START__;
      window.__AGY_THINK_START__ = 0;
      const lastChime = window.__AGY_LAST_CHIME_TS__ || 0;
      if (dur >= 5000 && (now - lastChime) >= 5000 && st.bootSfx) {
        window.__AGY_LAST_CHIME_TS__ = now;
        playStarkChime();
      }
    }
  }

  function syncAll() {
    const shell = findActiveShell();
    const st = getState();
    if (!shell) return;
    syncThinkingFeedback(shell, st);
    const mainBody = getMainBody(shell);
    const now = Date.now();
    const curPath = location.pathname;
    if (window.__AGY_DOM_SCAN_PATH__ && window.__AGY_DOM_SCAN_PATH__ !== curPath) {
      if (window.__AGY_ACTIVE_ROW__ && !window.__AGY_ACTIVE_ROW__.isConnected) window.__AGY_ACTIVE_ROW__ = null;
      if (window.__AGY_CRAFT_SCROLLER__ && !window.__AGY_CRAFT_SCROLLER__.isConnected) window.__AGY_CRAFT_SCROLLER__ = null;
      if (window.__AGY_SIDEBAR_SCROLLER__ && !window.__AGY_SIDEBAR_SCROLLER__.isConnected) window.__AGY_SIDEBAR_SCROLLER__ = null;
      if (window.__AGY_MAIN_BODY__ && !window.__AGY_MAIN_BODY__.isConnected) window.__AGY_MAIN_BODY__ = null;
    }
    const needHeavyScan = !window.__AGY_DOM_SCAN_TS__ || window.__AGY_DOM_SCAN_PATH__ !== curPath || (now - window.__AGY_DOM_SCAN_TS__) > 380;

    let msgCnt = window.__AGY_LAST_MSG_CNT__;
    if (mainBody && (needHeavyScan || msgCnt < 0)) {
      msgCnt = mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]').length;
    }
    const hasChat = msgCnt > 0;
    syncHidePromo(shell, Boolean(st.hidePromo));
    syncAmbientAudio(st);
    syncPomoInterval();
    if (st.autoCalm) bindAutoCalm();
    else unbindAutoCalm();
    bindV10Interactions();
    const craftOn = Boolean(st.uiCraft);
    const { accent } = getActiveAccent();
    ensureStyles(accent, craftOn);
    syncMicroHud(shell, Boolean(st.microHud));
    if (!st.codeTools && !st.convMap && !st.autoCalm && !craftOn && !st.ambientClock) {
      removeConvMap();
      removeAmbientClock();
      teardownCraftDom();
      syncCodeBlocks(shell, false);
      syncTableTools(shell, false);
      return;
    }
    syncObsidianCraft(shell, craftOn, mainBody, msgCnt);
    if (!hasChat || document.getElementById(CLOCK_ID)) {
      syncAmbientClock(shell, Boolean(st.ambientClock), Boolean(st.focusMode));
      updateClockPomoSub();
    }
    const onHomeNow = !hasChat && Boolean(shell.querySelector('[data-testid="home-greeting"], .agy-home'));
    syncHomeParallax(onHomeNow, st);
    if (needHeavyScan || window.__AGY_DOM_SCAN_CNT__ !== msgCnt) {
      window.__AGY_DOM_SCAN_TS__ = now;
      window.__AGY_DOM_SCAN_CNT__ = msgCnt;
      window.__AGY_DOM_SCAN_PATH__ = curPath;
      if (craftOn) syncZoomableImages(shell);
      syncCodeBlocks(shell, Boolean(st.codeTools));
      syncTableTools(shell, Boolean(st.codeTools));
    }
    syncConvMap(shell, Boolean(st.convMap), Boolean(st.focusMode));
  }

  function cleanup() {
    unbindAutoCalm();
    unbindHomeParallax();
    closeSystemInspector();
    removeAmbientClock();
    removeMicroHud();
    teardownCraftDom();
    if (window.__AGY_AMBIENT_AUDIO__) {
      try { window.__AGY_AMBIENT_AUDIO__.stopNow(); } catch (e) {}
      window.__AGY_AMBIENT_AUDIO__ = null;
    }
    ['__AGY_V10_AC__', '__AGY_AUDIO_AC__'].forEach((k) => {
      if (window[k]) {
        try { window[k].abort(); } catch (e) {}
        window[k] = null;
      }
    });
    if (window.__AGY_POMO_TIMER__) {
      clearInterval(window.__AGY_POMO_TIMER__);
      window.__AGY_POMO_TIMER__ = 0;
    }
    removeConvMap();
    const stEl = document.getElementById(STYLE_ID);
    if (stEl) stEl.remove();
    window.__AGY_SYNC_CLOCK_NOW__ = null;
    window.__AGY_REPLAY_CLOCK__ = null;
    const shell = findActiveShell();
    if (shell) {
      syncCodeBlocks(shell, false);
      syncTableTools(shell, false);
      syncHidePromo(shell, false);
    }
  }

  window.__AGY_SYNC_CLOCK_NOW__ = () => {
    const st = getState();
    const sh = findActiveShell();
    if (sh && st.ambientClock && !st.focusMode && !document.getElementById(CLOCK_ID)) {
      syncAmbientClock(sh, true, false);
      updateClockPomoSub();
    }
  };
  window.__AGY_REPLAY_CLOCK__ = (animate = true) => {
    const st = getState();
    const sh = findActiveShell();
    if (!sh || !st.ambientClock || st.focusMode) return;
    if (window.__AGY_CLK_CIPHER_RAF__) {
      cancelAnimationFrame(window.__AGY_CLK_CIPHER_RAF__);
      window.__AGY_CLK_CIPHER_RAF__ = 0;
    }
    syncAmbientClock(sh, true, false);
    updateClockPomoSub();
    const clk = document.getElementById(CLOCK_ID);
    const rt = document.getElementById(RETICLES_ID);
    const animNodes = [];
    if (clk) animNodes.push(...clk.querySelectorAll('.agy-clk-scan,.agy-clk-time,.agy-clk-meta,.agy-clk-telem'));
    if (rt) animNodes.push(...rt.querySelectorAll('i'));
    animNodes.forEach((n) => { n.style.animation = 'none'; });
    if (clk) void clk.offsetWidth;
    animNodes.forEach((n) => { n.style.animation = ''; });
    if (animate && clk) {
      const hEl = clk.querySelector('[data-clk="hh"]');
      const mEl = clk.querySelector('[data-clk="mm"]');
      if (hEl && mEl) {
        const now = new Date();
        const th = String(now.getHours()).padStart(2, '0');
        const tm = String(now.getMinutes()).padStart(2, '0');
        const t0 = performance.now();
        const dur = 320;
        const step = (ts) => {
          const p = Math.min(1, (ts - t0) / dur);
          if (p < 1 && hEl.isConnected && mEl.isConnected) {
            hEl.textContent = p > 0.65 ? th : String(Math.floor(Math.random() * 24)).padStart(2, '0');
            mEl.textContent = String(Math.floor(Math.random() * 60)).padStart(2, '0');
            window.__AGY_CLK_CIPHER_RAF__ = requestAnimationFrame(step);
          } else {
            window.__AGY_CLK_CIPHER_RAF__ = 0;
            if (hEl.isConnected) hEl.textContent = th;
            if (mEl.isConnected) mEl.textContent = tm;
          }
        };
        window.__AGY_CLK_CIPHER_RAF__ = requestAnimationFrame(step);
      }
    }
  };
  window.__AGY_SET_AMBIENT_SOUND__ = setAmbientSound;
  window.__AGY_CYCLE_AMBIENT__ = cycleAmbientSound;
  window.__AGY_POMO_TOGGLE__ = togglePomo;
  window.__AGY_POMO_RESET__ = resetPomo;
  window.__AGY_POMO_STATUS__ = readPomo;
  window.__AGY_READER_SYNC__ = syncAll;
  window.__AGY_READER_CLEANUP__ = cleanup;
  window.__AGY_STEP_TURN__ = stepTurn;
  window.__AGY_JUMP_PIN__ = jumpNextPin;
  window.__AGY_OPEN_FINDER__ = openChatFinder;
  window.__AGY_EXPORT_MD__ = exportConversationMarkdown;
  syncAll();
};
