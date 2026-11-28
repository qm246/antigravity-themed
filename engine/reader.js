window.__AGY_LAZY_READER__ = function(ctx) {
  const {
    THEMES,
    DEFAULT_THEME_KEY,
    resolveUiTheme,
    getState,
    findActiveShell,
    escapeHtml,
    showQuickToast,
  } = ctx;

  const STYLE_ID = 'agy-reader-styles';
  const MAP_ID = 'agy-conv-map';
  const TIP_ID = 'agy-conv-map-tip';
  const PROG_ID = 'agy-read-progress';
  const LB_ID = 'agy-img-lightbox';
  const PIN_STORE_KEY = 'agy_conv_pins_v1';

  if (window.__AGY_READER_AC__) {
    try { window.__AGY_READER_AC__.abort(); } catch (e) {}
    window.__AGY_READER_AC__ = null;
  }
  if (window.__AGY_CRAFT_AC__) {
    try { window.__AGY_CRAFT_AC__.abort(); } catch (e) {}
    window.__AGY_CRAFT_AC__ = null;
  }
  if (window.__AGY_V10_AC__) {
    try { window.__AGY_V10_AC__.abort(); } catch (e) {}
    window.__AGY_V10_AC__ = null;
  }
  window.__AGY_READER_CALM_BOUND__ = false;
  window.__AGY_CRAFT_SCROLLER__ = null;
  window.__AGY_ACTIVE_TURN_IDX__ = -1;
  window.__AGY_MAP_SIG__ = '';
  const staleStyle = document.getElementById(STYLE_ID);
  if (staleStyle) staleStyle.remove();
  const staleLb = document.getElementById(LB_ID);
  if (staleLb) staleLb.remove();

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

  function ensureStyles(accent, craftOn, isLight) {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    const styleKey = `v4:${accent}:${craftOn ? 1 : 0}:${isLight ? 1 : 0}`;
    if (el.dataset.accent === styleKey) return;
    el.dataset.accent = styleKey;

    const accentRgb = hexToRgb(accent);
    const AR = '.agy-shell [data-testid="agent-response"]';
    const craftCss = craftOn ? `
      .agy-shell ::selection {
        background: rgba(${accentRgb}, 0.34) !important;
        color: #ffffff !important;
      }
      ${AR} {
        background-image: linear-gradient(180deg, ${isLight ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.036)'} 0%, transparent 54px) !important;
        box-shadow: inset 0 1px 0 ${isLight ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.11)'}, 0 8px 28px rgba(0, 0, 0, ${isLight ? '0.10' : '0.46'}) !important;
        transition: border-color 0.2s ease, box-shadow 0.22s ease !important;
      }
      ${AR}:hover {
        border-color: ${isLight ? 'rgba(15,23,42,0.20)' : 'rgba(255,255,255,0.18)'} !important;
        box-shadow: inset 0 1px 0 ${isLight ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.16)'}, 0 12px 32px rgba(0, 0, 0, ${isLight ? '0.14' : '0.56'}) !important;
      }
      .agy-shell .surface-composer-card {
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 10px 30px rgba(0, 0, 0, 0.48) !important;
      }
      #agy-custom-theme-modal-dialog {
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 28px 72px rgba(0, 0, 0, 0.92) !important;
      }
      ${AR} pre {
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.085), 0 6px 20px rgba(0, 0, 0, 0.46) !important;
      }
      ${AR} h2 {
        border-left: 2.5px solid ${accent} !important;
        padding-left: 9px !important;
        letter-spacing: -0.012em !important;
      }
      ${AR} h3 {
        letter-spacing: -0.008em !important;
        ${isLight ? '' : 'color: #f8fafc !important;'}
      }
      ${AR} strong {
        ${isLight ? '' : 'color: #ffffff !important;'}
      }
      ${AR} hr {
        border: none !important;
        height: 1px !important;
        background: linear-gradient(90deg, transparent, ${isLight ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.15)'}, transparent) !important;
        margin: 1.15em 0 !important;
      }
      ${AR} img[data-agy-zoomable="1"],
      .agy-shell [data-testid="user-message"] img[data-agy-zoomable="1"] {
        cursor: zoom-in !important;
        border-radius: 8px !important;
        transition: transform 0.18s ease, box-shadow 0.18s ease !important;
      }
      ${AR} img[data-agy-zoomable="1"]:hover,
      .agy-shell [data-testid="user-message"] img[data-agy-zoomable="1"]:hover {
        box-shadow: 0 0 0 1.5px rgba(${accentRgb}, 0.55), 0 10px 26px rgba(0, 0, 0, 0.62) !important;
      }
      .agy-shell [data-testid="worked-for-collapsible"] {
        border: 1px solid rgba(255, 255, 255, 0.07) !important;
        background: rgba(8, 11, 18, 0.48) !important;
        transition: border-color 0.18s ease, background 0.18s ease !important;
      }
      .agy-shell [data-testid="worked-for-collapsible"]:hover {
        border-color: rgba(${accentRgb}, 0.34) !important;
        background: rgba(12, 16, 26, 0.72) !important;
      }
      .agy-shell button[aria-label="Scroll to Bottom"] {
        background: rgba(8, 11, 19, 0.90) !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 8px 22px rgba(0, 0, 0, 0.62) !important;
        transition: border-color 0.16s ease, transform 0.16s ease, background 0.16s ease !important;
      }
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
        background: ${isLight ? 'rgba(255,255,255,0.97)' : 'rgba(9, 12, 19, 0.97)'} !important;
        border: 1px solid ${isLight ? 'rgba(15,23,42,0.14)' : 'rgba(255, 255, 255, 0.13)'} !important;
        box-shadow: inset 0 1px 0 ${isLight ? 'rgba(255,255,255,0.8)' : 'rgba(255, 255, 255, 0.12)'}, 0 20px 54px rgba(0, 0, 0, ${isLight ? '0.18' : '0.82'}) !important;
        backdrop-filter: none !important;
      }
      [data-radix-popper-content-wrapper] [role="menuitem"][data-highlighted],
      [data-radix-popper-content-wrapper] [role="option"][data-highlighted] {
        background: rgba(${accentRgb}, 0.16) !important;
        box-shadow: inset 2px 0 0 ${accent} !important;
      }
      [data-agy-chat-scroller="1"][data-agy-fade="both"] {
        -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 18px, #000 calc(100% - 22px), transparent 100%);
        mask-image: linear-gradient(to bottom, transparent 0%, #000 18px, #000 calc(100% - 22px), transparent 100%);
      }
      [data-agy-chat-scroller="1"][data-agy-fade="top"] {
        -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 18px, #000 100%);
        mask-image: linear-gradient(to bottom, transparent 0%, #000 18px, #000 100%);
      }
      [data-agy-chat-scroller="1"][data-agy-fade="bot"] {
        -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 22px), transparent 100%);
        mask-image: linear-gradient(to bottom, #000 0%, #000 calc(100% - 22px), transparent 100%);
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
        background: linear-gradient(90deg, rgba(255, 255, 255, 0.12) 0%, ${accent} 72%, #ffffff 100%);
        box-shadow: 0 0 8px ${accent};
        will-change: transform;
      }
    ` : '';

    el.textContent = `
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
      ${AR} pre[data-agy-code-ready="1"] {
        position: relative !important;
      }
      .agy-code-bar {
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
      ${AR} pre:hover > .agy-code-bar,
      ${AR} pre.agy-code-collapsed > .agy-code-bar,
      ${AR} pre.agy-code-wrap > .agy-code-bar {
        opacity: 0.96;
        pointer-events: auto;
      }
      .agy-code-meta {
        padding: 2px 6px;
        border-radius: 5px;
        background: rgba(6, 9, 15, 0.78);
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
        background: rgba(7, 10, 16, 0.88);
        color: #cbd5e1;
        font-family: 'SF Mono', ui-monospace, Menlo, monospace;
        font-size: 10.5px;
        line-height: 1.35;
        cursor: pointer;
        transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease;
      }
      .agy-code-pill:hover,
      .agy-code-pill.active {
        border-color: ${accent};
        color: #ffffff;
        background: rgba(14, 18, 28, 0.96);
      }
      ${AR} pre.agy-code-wrap,
      ${AR} pre.agy-code-wrap code {
        white-space: pre-wrap !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
      }
      ${AR} pre.agy-code-collapsed {
        max-height: 224px !important;
        overflow: hidden !important;
      }
      ${AR} pre.agy-code-collapsed::after {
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
    shell.querySelectorAll('.bg-sidebar [data-testid="conversation-row-sidebar"]').forEach((row) => {
      const a = row.querySelector('a[href]') || row.closest('a[href]');
      const href = a ? (a.getAttribute('href') || '').split('?')[0].replace(/\/+$/, '') : '';
      const isCur = Boolean(href && href === curPath);
      if (isCur) row.dataset.agyActiveConv = '1';
      else delete row.dataset.agyActiveConv;
    });
  }

  function syncZoomableImages(shell) {
    shell.querySelectorAll('[data-testid="agent-response"] img, [data-testid="user-message"] img').forEach((img) => {
      const r = img.getBoundingClientRect();
      const big = (img.naturalWidth >= 140 && img.naturalHeight >= 90) || (r.width >= 120 && r.height >= 80);
      if (big) img.dataset.agyZoomable = '1';
      else delete img.dataset.agyZoomable;
    });
  }

  function openImageLightbox(img) {
    if (!img || !img.src) return;
    const prev = document.getElementById(LB_ID);
    if (prev) prev.remove();

    const baseTh = THEMES[getState().themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const uiTh = resolveUiTheme(baseTh, getState());
    const accent = uiTh.primary || '#94a3b8';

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

    const close = () => {
      window.removeEventListener('keydown', onKey, true);
      lb.remove();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
      } else if (e.key === '0') {
        scale = 1; tx = 0; ty = 0; applyTf();
      }
    };
    window.addEventListener('keydown', onKey, true);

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
      }
    }, { capture: true, signal: ac.signal });
  }

  function teardownCraftDom() {
    if (window.__AGY_CRAFT_AC__) {
      try { window.__AGY_CRAFT_AC__.abort(); } catch (e) {}
      window.__AGY_CRAFT_AC__ = null;
    }
    window.__AGY_CRAFT_SCROLLER__ = null;
    const p = document.getElementById(PROG_ID);
    if (p) p.remove();
    const lb = document.getElementById(LB_ID);
    if (lb) lb.remove();
    document.querySelectorAll('[data-agy-chat-scroller],[data-agy-sidebar-scroller],[data-agy-active-conv],[data-agy-zoomable]').forEach((el) => {
      delete el.dataset.agyChatScroller;
      delete el.dataset.agySidebarScroller;
      delete el.dataset.agyFade;
      delete el.dataset.agyActiveConv;
      delete el.dataset.agyZoomable;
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

  function syncObsidianCraft(shell, enabled) {
    if (!enabled) {
      teardownCraftDom();
      return;
    }
    syncActiveSidebarRow(shell);
    syncZoomableImages(shell);

    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (getComputedStyle(mainBody).position === 'static') {
      mainBody.style.position = 'relative';
    }
    let bar = document.getElementById(PROG_ID);
    if (!bar || bar.parentElement !== mainBody) {
      if (bar) bar.remove();
      bar = document.createElement('div');
      bar.id = PROG_ID;
      bar.innerHTML = '<i></i>';
      mainBody.insertBefore(bar, mainBody.firstChild);
    }
    const fill = bar.firstElementChild;
    const chatSc = findPrimaryChatScroller(shell);
    const sideSc = findSidebarScroller(shell);

    const updateProgress = () => {
      if (!chatSc) {
        bar.classList.remove('agy-prog-on');
        return;
      }
      updateFadeAttr(chatSc);
      syncActiveMapDot(shell);
      const maxS = chatSc.scrollHeight - chatSc.clientHeight;
      if (maxS < 180) {
        bar.classList.remove('agy-prog-on');
        return;
      }
      bar.classList.add('agy-prog-on');
      const pct = Math.max(0.02, Math.min(1, chatSc.scrollTop / maxS));
      if (fill) fill.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    if (chatSc && window.__AGY_CRAFT_SCROLLER__ !== chatSc) {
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
        sideSc.dataset.agySidebarScroller = '1';
        let sRaf = 0;
        sideSc.addEventListener('scroll', () => {
          if (sRaf) return;
          sRaf = requestAnimationFrame(() => { sRaf = 0; updateFadeAttr(sideSc); });
        }, { passive: true, signal: ac.signal });
      }
    }
    if (sideSc && !sideSc.dataset.agySidebarScroller) {
      sideSc.dataset.agySidebarScroller = '1';
      if (window.__AGY_CRAFT_AC__) {
        let sRaf = 0;
        sideSc.addEventListener('scroll', () => {
          if (sRaf) return;
          sRaf = requestAnimationFrame(() => { sRaf = 0; updateFadeAttr(sideSc); });
        }, { passive: true, signal: window.__AGY_CRAFT_AC__.signal });
      }
    }
    updateProgress();
    if (sideSc) updateFadeAttr(sideSc);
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
    const pres = shell.querySelectorAll('[data-testid="agent-response"] pre');
    if (!enabled) {
      pres.forEach((pre) => {
        const bar = pre.querySelector(':scope > .agy-code-bar');
        if (bar) bar.remove();
        pre.classList.remove('agy-code-wrap', 'agy-code-collapsed');
        delete pre.dataset.agyCodeReady;
        delete pre.dataset.agyAutoFolded;
      });
      return;
    }
    const isRunning = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    pres.forEach((pre) => {
      const codeEl = pre.querySelector('code') || pre;
      const text = (codeEl.textContent || '');
      const lineCount = text ? text.replace(/\n$/, '').split('\n').length : 0;
      const lang = detectCodeLang(pre);
      const shortLang = LANG_SHORT[lang] || (lang ? lang.toUpperCase().slice(0, 6) : '');
      const isLong = !isRunning && (lineCount >= 26 || pre.scrollHeight > 440);
      const isUltraLong = !isRunning && lineCount >= 55;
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
          const cleaned = cleanShellText(curCode);
          copyText(cleaned).then(() => {
            shBtn.textContent = 'Copied ✓';
            shBtn.classList.add('active');
            setTimeout(() => {
              shBtn.textContent = '$ Copy';
              shBtn.classList.remove('active');
            }, 1200);
          });
        });
        const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
        bar.insertBefore(shBtn, wrapBtn || null);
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
    return !has;
  }

  function removeConvMap() {
    const m = document.getElementById(MAP_ID);
    if (m) m.remove();
    const t = document.getElementById(TIP_ID);
    if (t) t.remove();
    window.__AGY_MAP_SIG__ = '';
  }

  function jumpToMessage(shell, idx) {
    const curMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    const target = curMsgs[idx];
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('agy-jump-flash');
    void target.offsetWidth;
    target.classList.add('agy-jump-flash');
  }

  function syncConvMap(shell, enabled, focusMode) {
    if (!enabled || focusMode) {
      removeConvMap();
      return;
    }
    const msgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    if (msgs.length < 3) {
      removeConvMap();
      return;
    }
    const convKey = getConvKey();
    const pins = getConvPins(convKey).filter((idx) => idx < msgs.length);
    const pinSet = new Set(pins);
    const maxItems = 24;
    const offset = msgs.length > maxItems ? msgs.length - maxItems : 0;
    const slice = msgs.slice(offset);
    const sig = `${convKey}|${msgs.length}|${pins.join(',')}|${slice.map((m, i) => extractUserPreview(m, offset + i + 1).slice(0, 18)).join('~')}`;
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
    document.querySelectorAll('[data-agy-promo="1"]').forEach((el) => {
      if (!enabled) {
        el.style.removeProperty('display');
        delete el.dataset.agyPromo;
      }
    });
    if (!enabled || !document.body) return;
    document.querySelectorAll('[data-testid="model-selector-plan-footer"],[data-testid="model-selector-upgrade-for-access"]').forEach((el) => {
      el.dataset.agyPromo = '1';
      el.style.setProperty('display', 'none', 'important');
    });
    const nodes = document.body.querySelectorAll('[role="menuitem"],button,a,[role="button"]');
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest('[data-testid="agent-response"],[data-testid="user-message"],#agy-custom-theme-modal-backdrop')) continue;
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (/Google\s+AI\s+(Pro|Ultra|Free).*Upgrade/i.test(txt) && !/View\s+Usage/i.test(txt) && txt.length < 80) {
        el.dataset.agyPromo = '1';
        el.style.setProperty('display', 'none', 'important');
      }
    }
  }

  function syncAll() {
    const shell = findActiveShell();
    const st = getState();
    if (!shell) return;
    syncHidePromo(shell, Boolean(st.hidePromo));
    if (st.autoCalm) bindAutoCalm();
    else unbindAutoCalm();
    bindV10Interactions();
    const craftOn = Boolean(st.uiCraft);
    if (!st.codeTools && !st.convMap && !st.autoCalm && !craftOn) {
      removeConvMap();
      teardownCraftDom();
      syncCodeBlocks(shell, false);
      return;
    }
    const baseTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const uiTh = resolveUiTheme(baseTh, st);
    ensureStyles(uiTh.primary || '#94a3b8', craftOn, Boolean(uiTh.isLight));
    syncObsidianCraft(shell, craftOn);
    syncCodeBlocks(shell, Boolean(st.codeTools));
    syncConvMap(shell, Boolean(st.convMap), Boolean(st.focusMode));
  }

  function cleanup() {
    unbindAutoCalm();
    teardownCraftDom();
    if (window.__AGY_V10_AC__) {
      try { window.__AGY_V10_AC__.abort(); } catch (e) {}
      window.__AGY_V10_AC__ = null;
    }
    removeConvMap();
    const stEl = document.getElementById(STYLE_ID);
    if (stEl) stEl.remove();
    const shell = findActiveShell();
    if (shell) {
      syncCodeBlocks(shell, false);
      syncHidePromo(shell, false);
    }
  }

  window.__AGY_READER_SYNC__ = syncAll;
  window.__AGY_READER_CLEANUP__ = cleanup;
  window.__AGY_STEP_TURN__ = stepTurn;
  window.__AGY_JUMP_PIN__ = jumpNextPin;
  syncAll();
};
