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
    cycleNextScene,
    openCustomThemeModal,
    getMediaLibrary,
    deriveMediaName,
    isSameMediaUrl,
    canonicalMediaKey,
    extractProfileSnapshot,
    loadLazyModule,
    releaseOneShotModule,
  } = ctx;

  const STYLE_ID = 'agy-reader-styles';
  const HOME_STYLE_ID = 'agy-home-styles';
  const SB_FILTER_ID = 'agy-sb-filter';
  window.__AGY_DOM_SCAN_TS__ = 0;
  window.__AGY_DOM_SCAN_CNT__ = -1;
  const MAP_ID = 'agy-conv-map';
  const TIP_ID = 'agy-conv-map-tip';
  const PROG_ID = 'agy-read-progress';
  const AURORA_ID = 'agy-aurora-bar';
  const SCROLL_PILL_ID = 'agy-scroll-pill';
  const FILMSTRIP_ID = 'agy-filmstrip-bar';
  const PET_ID = 'agy-composer-pet';
  const PET_STYLE_ID = 'agy-pet-styles';
  const SCRATCH_ID = 'agy-scratch-drawer';
  const RADIAL_ID = 'agy-radial-menu';
  const HORIZON_ID = 'agy-horizon-glow';
  const EDGE_TOP_ID = 'agy-edge-top';
  const EDGE_BOT_ID = 'agy-edge-bot';
  const CLOCK_ID = 'agy-ambient-clock';
  const RETICLES_ID = 'agy-home-reticles';
  const INSPECTOR_ID = 'agy-sys-inspector';
  const HUD_ID = 'agy-micro-hud';
  const STATS_POP_ID = 'agy-stats-pop';
  const LB_ID = 'agy-img-lightbox';
  const FINDER_ID = 'agy-chat-finder';
  const WIDE_ID = 'agy-wide-inspector';
  const PIN_STORE_KEY = 'agy_conv_pins_v1';
  const POMO_STORE_KEY = 'agy_pomo_v1';
  const PET_POS_KEY = 'agy_pet_right_v1';
  const PET_SLEEP_KEY = 'agy_pet_sleep_v1';
  const SCRATCH_STORE_KEY = 'agy_scratch_v1';

  ['__AGY_READER_AC__', '__AGY_CRAFT_AC__', '__AGY_V10_AC__', '__AGY_AUDIO_AC__', '__AGY_CLOCK_VIS_AC__', '__AGY_INSP_AC__', '__AGY_PARALLAX_AC__', '__AGY_SPEC_AC__', '__AGY_FILMSTRIP_AC__', '__AGY_PET_AC__', '__AGY_SCRATCH_AC__', '__AGY_RADIAL_AC__', '__AGY_SEL_AC__'].forEach((k) => {
    if (window[k]) {
      try { window[k].abort(); } catch (e) {}
      window[k] = null;
    }
  });
  document.querySelectorAll('[data-agy-delegated]').forEach((el) => delete el.dataset.agyDelegated);
  ['__AGY_PARALLAX_RAF__', '__AGY_CODE_SLICE_RAF__', '__AGY_SPEC_RAF__'].forEach((k) => {
    if (window[k]) {
      cancelAnimationFrame(window[k]);
      window[k] = 0;
    }
  });
  if (window.__AGY_IDLE_CRAFT_ID__) {
    if (typeof cancelIdleCallback === 'function') cancelIdleCallback(window.__AGY_IDLE_CRAFT_ID__);
    else clearTimeout(window.__AGY_IDLE_CRAFT_ID__);
    window.__AGY_IDLE_CRAFT_ID__ = 0;
  }
  ['__AGY_CLOCK_TIMER__', '__AGY_TELEM_TIMER__', '__AGY_POMO_TIMER__', '__AGY_AURORA_DONE_T__', '__AGY_SFX_IDLE_T__', '__AGY_PET_BUBBLE_T__', '__AGY_PET_ANIM_T__', '__AGY_PET_DONE_T__'].forEach((k) => {
    if (window[k]) {
      clearTimeout(window[k]);
      clearInterval(window[k]);
      window[k] = 0;
    }
  });
  if (window.__AGY_SFX_CTX__) {
    try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
    window.__AGY_SFX_CTX__ = null;
  }
  if (window.__AGY_TURN_IO__) {
    try { window.__AGY_TURN_IO__.disconnect(); } catch (e) {}
    window.__AGY_TURN_IO__ = null;
  }
  if (window.__AGY_AMBIENT_AUDIO__) {
    try { window.__AGY_AMBIENT_AUDIO__.stopNow(); } catch (e) {}
    window.__AGY_AMBIENT_AUDIO__ = null;
  }
  window.__AGY_READER_CALM_BOUND__ = false;
  window.__AGY_PET_INST__ = null;
  window.__AGY_CRAFT_SCROLLER__ = null;
  window.__AGY_SIDEBAR_SCROLLER__ = null;
  window.__AGY_MAIN_BODY__ = null;
  window.__AGY_GREET_EL__ = null;
  window.__AGY_SPEC_EL__ = null;
  window.__AGY_ACTIVE_TURN_IDX__ = -1;
  window.__AGY_ACTIVE_PATH__ = '';
  window.__AGY_ACTIVE_ROW__ = null;
  window.__AGY_MAP_SIG__ = '';
  window.__AGY_MAP_FAST__ = '';
  window.__AGY_HUD_SIG__ = '';
  window.__AGY_CLOCK_SIG__ = '';
  window.__AGY_TELEM_SIG__ = '';
  window.__AGY_LAST_MSG_CNT__ = -1;
  [STYLE_ID, HOME_STYLE_ID, 'agy-overlays-styles', SB_FILTER_ID, LB_ID, FINDER_ID, WIDE_ID, AURORA_ID, SCROLL_PILL_ID, FILMSTRIP_ID, PET_ID, PET_STYLE_ID, SCRATCH_ID, RADIAL_ID, HORIZON_ID, EDGE_TOP_ID, EDGE_BOT_ID, CLOCK_ID, RETICLES_ID, INSPECTOR_ID, HUD_ID, STATS_POP_ID, 'agy-prompt-pill', 'agy-prompt-menu', 'agy-home-quick-pill', 'agy-normal-sb-telem', 'agy-pin-bar'].forEach((id) => {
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

  function getActiveAccent() {
    const st = getState();
    const baseTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const uiTh = resolveUiTheme(baseTh, st);
    return { accent: uiTh.primary || '#94a3b8' };
  }

  function ensureStyles(_accent, craftOn) {
    const root = document.documentElement;
    if (root) {
      if (craftOn) {
        if (root.dataset.agyCraft !== '1') root.dataset.agyCraft = '1';
      } else if (root.dataset.agyCraft) {
        delete root.dataset.agyCraft;
      }
    }
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!baseMedia) return;
    const baseLink = document.getElementById('antigravity-custom-theme-base-css');
    const verMatch = baseLink ? String(baseLink.getAttribute('href') || '').match(/[?&]v=([^&]+)/) : null;
    const qs = verMatch ? `?v=${verMatch[1]}` : '';
    const wantHref = `${baseMedia}/engine/reader.css${qs}`;
    let el = document.getElementById(STYLE_ID);
    if (el && el.tagName !== 'LINK') {
      el.remove();
      el = null;
    }
    if (!el) {
      el = document.createElement('link');
      el.id = STYLE_ID;
      el.rel = 'stylesheet';
      el.href = wantHref;
      (document.head || document.documentElement).appendChild(el);
    } else if (el.getAttribute('href') !== wantHref) {
      el.href = wantHref;
    }
  }
  function ensureHomeStyles() {
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!baseMedia) return;
    const baseLink = document.getElementById('antigravity-custom-theme-base-css');
    const verMatch = baseLink ? String(baseLink.getAttribute('href') || '').match(/[?&]v=([^&]+)/) : null;
    const qs = verMatch ? `?v=${verMatch[1]}` : '';
    const wantHref = `${baseMedia}/engine/home.css${qs}`;
    let el = document.getElementById(HOME_STYLE_ID);
    if (el && el.tagName !== 'LINK') { el.remove(); el = null; }
    if (!el) {
      el = document.createElement('link');
      el.id = HOME_STYLE_ID;
      el.rel = 'stylesheet';
      el.href = wantHref;
      (document.head || document.documentElement).appendChild(el);
    } else if (el.getAttribute('href') !== wantHref) {
      el.href = wantHref;
    }
  }
  function maybeDropHomeStyles() {
    if (document.getElementById(CLOCK_ID) || document.getElementById(RETICLES_ID) || document.getElementById('agy-home-quick-pill')) return;
    const el = document.getElementById(HOME_STYLE_ID);
    if (el) el.remove();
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
    const pins = getConvPins();
    const pinnedPaths = new Set(Object.keys(pins || {}).filter((k) => Array.isArray(pins[k]) && pins[k].length > 0));
    const sig = `${curPath}|${pinnedPaths.size}`;
    if (window.__AGY_ACTIVE_PATH__ === sig && window.__AGY_ACTIVE_ROW__ && window.__AGY_ACTIVE_ROW__.isConnected) return;
    let found = null;
    shell.querySelectorAll('.bg-sidebar [data-testid="conversation-row-sidebar"]').forEach((row) => {
      const a = row.querySelector('a[href]') || row.closest('a[href]');
      const href = a ? (a.getAttribute('href') || '').split('?')[0].replace(/\/+$/, '') : '';
      const isCur = Boolean(curPath && curPath !== '/' && href && href === curPath);
      if (isCur) {
        row.dataset.agyActiveConv = '1';
        found = row;
      } else if (row.dataset.agyActiveConv) {
        delete row.dataset.agyActiveConv;
      }
      // N13: Mark conversations that have pinned turns for subtle status dot distinction
      if (href && pinnedPaths.has(href)) {
        row.dataset.agyPinnedConv = '1';
      } else if (row.dataset.agyPinnedConv) {
        delete row.dataset.agyPinnedConv;
      }
    });
    window.__AGY_ACTIVE_PATH__ = sig;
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

  // P12: Lazy proxy for Wide Inspector, Chat Finder (⌃⌥F), Markdown Export & Image Lightbox
  function withInspect(cb) {
    if (typeof window.__AGY_ENSURE_OVERLAYS_CSS__ === 'function') window.__AGY_ENSURE_OVERLAYS_CSS__();
    if (window.__AGY_INSPECT_INST__) {
      try { cb(window.__AGY_INSPECT_INST__); } catch (e) {}
      return;
    }
    if (typeof loadLazyModule !== 'function') return;
    loadLazyModule('inspect')
      .then((factory) => {
        if (typeof factory !== 'function') return;
        if (!window.__AGY_INSPECT_INST__) {
          window.__AGY_INSPECT_INST__ = factory({
            findActiveShell, getActiveAccent, escapeHtml, copyText,
            tableToMarkdown, tableToCsv, detectCodeLang, isShellBlock, cleanShellText,
            isDiffBlock, cleanDiffText, recordCopyRing,
            collectTurns, cleanNodeText, extractUserPreview, getConvKey, getConvPins,
            flashElement, showQuickToast
          });
        }
        if (window.__AGY_INSPECT_INST__) cb(window.__AGY_INSPECT_INST__);
      })
      .catch(() => {});
  }
  function openWideInspector(kind, sourceEl, metaLabel) {
    withInspect((m) => m.openWideInspector(kind, sourceEl, metaLabel));
  }
  function exportCodeBundle(langFilter = '') {
    withInspect((m) => m.exportCodeBundle(langFilter));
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
        mdBtn.dataset.agyAct = 'tbl-md';
        mdBtn.textContent = 'Copy MD';
        mdBtn.title = 'Copy bảng dạng Markdown (dán thẳng vào Notion / GitHub)';

        const csvBtn = document.createElement('button');
        csvBtn.type = 'button';
        csvBtn.className = 'agy-code-pill';
        csvBtn.dataset.agyAct = 'tbl-csv';
        csvBtn.textContent = 'CSV';
        csvBtn.title = 'Copy bảng dạng CSV (Excel / pandas)';

        const wideBtn = document.createElement('button');
        wideBtn.type = 'button';
        wideBtn.className = 'agy-code-pill';
        wideBtn.dataset.agyAct = 'tbl-wide';
        wideBtn.textContent = 'Rộng';
        wideBtn.title = 'Mở rộng bảng 92% chiều ngang màn hình';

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
    clone.querySelectorAll('.agy-code-bar, .agy-tbl-bar, .agy-mini-toc, .sr-only').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function openChatFinder() {
    withInspect((m) => m.openChatFinder());
  }
  function exportConversationMarkdown(pinnedOnly = false) {
    withInspect((m) => m.exportConversationMarkdown(pinnedOnly));
    return true;
  }
  function openImageLightbox(img) {
    withInspect((m) => m.openImageLightbox(img));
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
    if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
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

  function withAmbient(cb) {
    if (window.__AGY_AMBIENT_INST__) {
      try { cb(window.__AGY_AMBIENT_INST__); } catch (e) {}
      return;
    }
    if (typeof loadLazyModule !== 'function') return;
    loadLazyModule('ambient')
      .then((factory) => {
        if (typeof factory !== 'function') return;
        if (!window.__AGY_AMBIENT_INST__) {
          window.__AGY_AMBIENT_INST__ = factory(ctx);
        }
        if (window.__AGY_AMBIENT_INST__) cb(window.__AGY_AMBIENT_INST__);
      })
      .catch(() => {});
  }

  function openSystemInspector(mainBody, telemEl) {
    if (typeof window.__AGY_ENSURE_OVERLAYS_CSS__ === 'function') window.__AGY_ENSURE_OVERLAYS_CSS__();
    withAmbient((mod) => mod.openSystemInspector(mainBody, telemEl));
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
    maybeDropHomeStyles();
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
    const hr = now.getHours();
    const hh = String(hr).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const dateTxt = `${CLOCK_DAYS[now.getDay()]} · ${now.getDate()} THG ${now.getMonth() + 1}`;
    const st = getState();
    const op = String(st.bootOperator || 'MINH').trim().toUpperCase();
    // N14: Circadian Home subtitle synced with Day/Night phases + Minimal Zen / Editorial toggle
    const moodTxt = (hr >= 5 && hr < 12)
      ? 'Khởi động ngày mới · Sẵn sàng chinh chiến'
      : (hr >= 12 && hr < 18)
        ? 'Deep Focus · Hiệu suất tối đa'
        : (hr >= 18 && hr < 23)
          ? 'Chế độ tập trung tối · Dịu mắt'
          : 'Phiên đêm khuya · Ánh sáng bảo vệ mắt';
    const clkStyle = (() => { try { return localStorage.getItem('agy_clock_style_v1') === 'minimal' ? 'minimal' : 'editorial'; } catch (e) { return 'editorial'; } })();
    el.dataset.clkStyle = clkStyle;
    const sig = `${hh}:${mm}|${dateTxt}|${op}|${moodTxt}|${clkStyle}`;
    if (window.__AGY_CLOCK_SIG__ !== sig) {
      window.__AGY_CLOCK_SIG__ = sig;
      const hEl = el.querySelector('[data-clk="hh"]');
      const mEl = el.querySelector('[data-clk="mm"]');
      const dEl = el.querySelector('[data-clk="date"]');
      const oEl = el.querySelector('[data-clk="op"]');
      const moodEl = el.querySelector('[data-clk="mood"]');
      if (hEl) hEl.textContent = hh;
      if (mEl) mEl.textContent = mm;
      if (dEl) dEl.textContent = dateTxt;
      if (oEl) oEl.textContent = op;
      if (moodEl) moodEl.textContent = clkStyle === 'minimal' ? `${moodTxt} · Zen` : moodTxt;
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
    ensureHomeStyles();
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
        '<div class="agy-clk-mood" data-clk="mood" role="button" tabindex="0" title="Bấm để đổi phong cách đồng hồ (Editorial / Minimal Zen)"></div>' +
        '<div class="agy-clk-telem" role="button" tabindex="0" title="Bấm để mở Stark System Inspector"></div>';
      const moodBtn = clk.querySelector('[data-clk="mood"]');
      if (moodBtn) {
        moodBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const cur = clk.dataset.clkStyle === 'minimal' ? 'minimal' : 'editorial';
          const next = cur === 'minimal' ? 'editorial' : 'minimal';
          try { localStorage.setItem('agy_clock_style_v1', next); } catch (err) {}
          window.__AGY_CLOCK_SIG__ = '';
          renderAmbientClockNow();
          if (typeof showQuickToast === 'function') showQuickToast(next === 'minimal' ? '◯ Đồng hồ Home: Minimal Zen' : '◈ Đồng hồ Home: Editorial Clock');
        });
      }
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

  function unbindComposerSpecular() {
    if (window.__AGY_SPEC_AC__) {
      try { window.__AGY_SPEC_AC__.abort(); } catch (e) {}
      window.__AGY_SPEC_AC__ = null;
    }
    if (window.__AGY_SPEC_RAF__) {
      cancelAnimationFrame(window.__AGY_SPEC_RAF__);
      window.__AGY_SPEC_RAF__ = 0;
    }
    if (window.__AGY_SPEC_EL__) {
      try {
        delete window.__AGY_SPEC_EL__.dataset.agyCompHover;
        window.__AGY_SPEC_EL__.style.removeProperty('--agy-comp-mx');
      } catch (e) {}
      window.__AGY_SPEC_EL__ = null;
    }
  }

  function bindComposerSpecular(shell) {
    if (!shell) return;
    const comp = shell.querySelector('.surface-composer');
    if (!comp) {
      unbindComposerSpecular();
      return;
    }
    if (window.__AGY_SPEC_EL__ === comp && window.__AGY_SPEC_AC__) return;
    unbindComposerSpecular();
    const ac = new AbortController();
    window.__AGY_SPEC_AC__ = ac;
    window.__AGY_SPEC_EL__ = comp;
    let lastX = 0;
    let lastY = 0;
    comp.addEventListener('pointermove', (e) => {
      if (document.hidden || (document.documentElement && document.documentElement.dataset.agyIdle === '1')) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (window.__AGY_SPEC_RAF__) return;
      window.__AGY_SPEC_RAF__ = requestAnimationFrame(() => {
        window.__AGY_SPEC_RAF__ = 0;
        if (!comp.isConnected) return;
        const r = comp.getBoundingClientRect();
        if (r.width <= 0) return;
        const pct = Math.max(0, Math.min(100, ((lastX - r.left) / r.width) * 100));
        comp.style.setProperty('--agy-comp-mx', `${pct.toFixed(1)}%`);
        if (comp.dataset.agyCompHover !== '1') comp.dataset.agyCompHover = '1';
        const pet = document.getElementById(PET_ID);
        if (pet && pet.dataset.agyPetSleep !== '1') {
          const pr = pet.getBoundingClientRect();
          const dx = Math.max(-1, Math.min(1, (lastX - (pr.left + pr.width * 0.5)) / 180));
          const dy = Math.max(-1, Math.min(1, (lastY - (pr.top + pr.height * 0.5)) / 120));
          pet.style.setProperty('--agy-pet-px', `${(dx * 2.2).toFixed(2)}px`);
          pet.style.setProperty('--agy-pet-py', `${(dy * 1.4).toFixed(2)}px`);
        }
      });
    }, { passive: true, signal: ac.signal });
    comp.addEventListener('pointerleave', () => {
      delete comp.dataset.agyCompHover;
      const pet = document.getElementById(PET_ID);
      if (pet) {
        pet.style.setProperty('--agy-pet-px', '0px');
        pet.style.setProperty('--agy-pet-py', '0px');
      }
    }, { passive: true, signal: ac.signal });
  }

  function syncSemanticCallouts(shell, isRunning) {
    if (!shell) return;
    const allResps = isRunning ? shell.querySelectorAll('[data-testid="agent-response"]') : null;
    const activeResp = (allResps && allResps.length) ? allResps[allResps.length - 1] : null;
    const bqs = shell.querySelectorAll('[data-testid="agent-response"] blockquote:not([data-agy-callout-chk]), [data-side-panel-body="true"] blockquote:not([data-agy-callout-chk])');
    for (let i = 0; i < bqs.length; i++) {
      const bq = bqs[i];
      if (activeResp && activeResp.contains(bq)) continue;
      bq.dataset.agyCalloutChk = '1';
      const head = (bq.textContent || '').replace(/^\s+/, '').slice(0, 42);
      if (!head) continue;
      let kind = '';
      if (/^(?:\[!NOTE\]|Note\s*[:—-]|Lưu ý\s*[:—-]|Ghi chú\s*[:—-])/i.test(head)) kind = 'note';
      else if (/^(?:\[!TIP\]|Tip\s*[:—-]|Mẹo\s*[:—-]|Gợi ý\s*[:—-])/i.test(head)) kind = 'tip';
      else if (/^(?:\[!IMPORTANT\]|Important\s*[:—-]|Quan trọng\s*[:—-])/i.test(head)) kind = 'important';
      else if (/^(?:\[!WARNING\]|Warning\s*[:—-]|Cảnh báo\s*[:—-])/i.test(head)) kind = 'warn';
      else if (/^(?:\[!CAUTION\]|Caution\s*[:—-]|Nguy hiểm\s*[:—-])/i.test(head)) kind = 'caution';
      if (kind) bq.dataset.agyCallout = kind;
    }
  }

  function syncResponseTocs(shell, isRunning) {
    if (!shell) return;
    if (!window.__AGY_TOC_AC__) {
      const tac = new AbortController();
      window.__AGY_TOC_AC__ = tac;
      document.addEventListener('pointerdown', (e) => {
        if (e.target && e.target.closest && e.target.closest('.agy-mini-toc')) return;
        document.querySelectorAll('.agy-mini-toc.agy-toc-open').forEach((n) => n.classList.remove('agy-toc-open'));
      }, { capture: true, signal: tac.signal });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          document.querySelectorAll('.agy-mini-toc.agy-toc-open').forEach((n) => n.classList.remove('agy-toc-open'));
        }
      }, { capture: true, signal: tac.signal });
    }
    const allResps = isRunning ? shell.querySelectorAll('[data-testid="agent-response"]') : null;
    const activeResp = (allResps && allResps.length) ? allResps[allResps.length - 1] : null;
    const cards = shell.querySelectorAll('[data-testid="agent-response"]:not([data-agy-toc-chk])');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      if (activeResp && card === activeResp) continue;
      const rawHeads = Array.from(card.querySelectorAll('h2, h3')).filter((h) => {
        if (h.closest('.agy-mini-toc')) return false;
        return Boolean((h.textContent || '').trim());
      });
      card.dataset.agyTocChk = String(rawHeads.length);
      if (rawHeads.length < 3) continue;
      if (card.querySelector(':scope > .agy-mini-toc')) continue;
      card.dataset.agyTocReady = '1';
      const toc = document.createElement('div');
      toc.className = 'agy-mini-toc';
      const tog = document.createElement('button');
      tog.type = 'button';
      tog.className = 'agy-toc-toggle';
      tog.textContent = `≡ Mục lục (${rawHeads.length})`;
      tog.title = 'Nhảy nhanh tới các tiêu đề trong câu trả lời này';
      const menu = document.createElement('div');
      menu.className = 'agy-toc-menu';
      rawHeads.forEach((h) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-toc-item';
        btn.dataset.lvl = h.tagName === 'H3' ? '3' : '2';
        btn.textContent = (h.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 64);
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          toc.classList.remove('agy-toc-open');
          h.scrollIntoView({ behavior: 'smooth', block: 'start' });
          flashElement(h);
        });
        menu.appendChild(btn);
      });
      tog.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !toc.classList.contains('agy-toc-open');
        document.querySelectorAll('.agy-mini-toc.agy-toc-open').forEach((n) => n.classList.remove('agy-toc-open'));
        if (willOpen) toc.classList.add('agy-toc-open');
      });
      toc.appendChild(tog);
      toc.appendChild(menu);
      card.appendChild(toc);

      // N6: Focus Reading Rail & Quick Jump Outline (subtle hoverable tick-rail at right edge of long responses)
      if (!card.querySelector(':scope > .agy-focus-rail')) {
        const rail = document.createElement('nav');
        rail.className = 'agy-focus-rail';
        rail.setAttribute('aria-label', 'Quick section jump outline');
        rawHeads.slice(0, 12).forEach((h, hi) => {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'agy-fr-item';
          item.dataset.lvl = h.tagName === 'H3' ? '3' : '2';
          const lbl = (h.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 44);
          item.innerHTML = `<i class="agy-fr-tick"></i><span class="agy-fr-lbl">${escapeHtml(lbl)}</span>`;
          item.title = lbl;
          item.addEventListener('click', (e) => {
            e.stopPropagation();
            h.scrollIntoView({ behavior: 'smooth', block: 'start' });
            flashElement(h);
          });
          rail.appendChild(item);
          void hi;
        });
        card.appendChild(rail);
      }
    }

    // N23: Side-Panel Markdown Artifact / Report Sticky Outline TOC
    const sp = shell.querySelector('[data-side-panel-body="true"]:not([data-has-browser-hole="true"])');
    if (sp) {
      const spHeads = Array.from(sp.querySelectorAll('h1, h2, h3')).filter((h) => !h.closest('.agy-mini-toc') && Boolean((h.textContent || '').trim()));
      const spSig = spHeads.map((h) => `${h.tagName}:${(h.textContent || '').trim().slice(0, 24)}`).join('|');
      const existingSpToc = sp.querySelector(':scope > .agy-mini-toc.agy-side-toc');
      if (sp.dataset.agySideTocSig !== spSig || (spHeads.length >= 3 && !existingSpToc)) {
        sp.dataset.agySideTocSig = spSig;
        if (existingSpToc) existingSpToc.remove();
        if (spHeads.length >= 3) {
          const stoc = document.createElement('div');
          stoc.className = 'agy-mini-toc agy-side-toc';
          const stog = document.createElement('button');
          stog.type = 'button';
          stog.className = 'agy-toc-toggle';
          stog.textContent = `§ Mục lục (${spHeads.length})`;
          stog.title = 'Nhảy nhanh tới các tiêu đề trong Side-Panel Artifact';
          const smenu = document.createElement('div');
          smenu.className = 'agy-toc-menu';
          spHeads.forEach((h) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'agy-toc-item';
            btn.dataset.lvl = h.tagName === 'H3' ? '3' : '2';
            btn.textContent = (h.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 64);
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              stoc.classList.remove('agy-toc-open');
              h.scrollIntoView({ behavior: 'smooth', block: 'start' });
              flashElement(h);
            });
            smenu.appendChild(btn);
          });
          stog.addEventListener('click', (e) => {
            e.stopPropagation();
            const willOpen = !stoc.classList.contains('agy-toc-open');
            document.querySelectorAll('.agy-mini-toc.agy-toc-open').forEach((n) => n.classList.remove('agy-toc-open'));
            if (willOpen) stoc.classList.add('agy-toc-open');
          });
          stoc.appendChild(stog);
          stoc.appendChild(smenu);
          sp.insertBefore(stoc, sp.firstChild);
        }
      }
    }
  }

  function getPosterThumbUrl(kind, rawUrl) {
    if (!rawUrl) return '';
    if (kind === 'video') {
      const itemKey = typeof canonicalMediaKey === 'function' ? canonicalMediaKey(rawUrl) : '';
      const mediaFile = itemKey.startsWith('user_media/') ? itemKey.slice('user_media/'.length) : '';
      const stem = mediaFile
        ? mediaFile.replace(/\.[^.\/]+$/, '').replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120)
        : '';
      return stem ? resolveMediaUrl(`user_media/.posters/${encodeURIComponent(stem)}.webp`) : '';
    }
    return resolveMediaUrl(rawUrl);
  }

  function closeFilmstripBar() {
    if (window.__AGY_FILMSTRIP_AC__) {
      try { window.__AGY_FILMSTRIP_AC__.abort(); } catch (e) {}
      window.__AGY_FILMSTRIP_AC__ = null;
    }
    const bar = document.getElementById(FILMSTRIP_ID);
    if (bar) bar.remove();
    if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
  }

  function toggleFilmstripBar() {
    if (document.getElementById(FILMSTRIP_ID)) {
      closeFilmstripBar();
      return false;
    }
    if (typeof getMediaLibrary !== 'function') return false;
    const st = getState();
    const videos = getMediaLibrary('video', null, st.customVideo).map((it) => ({ ...it, kind: 'video' }));
    const images = getMediaLibrary('image', null, st.customWp).map((it) => ({ ...it, kind: 'image' }));
    const entries = st.wpMode === 'image' ? [...images, ...videos] : [...videos, ...images];
    if (!entries.length) {
      if (typeof showQuickToast === 'function') showQuickToast('Chưa có ảnh/video nền trong thư viện');
      return false;
    }
    if (typeof window.__AGY_ENSURE_OVERLAYS_CSS__ === 'function') window.__AGY_ENSURE_OVERLAYS_CSS__();
    if (!document.getElementById(STYLE_ID)) {
      const { accent } = getActiveAccent();
      ensureStyles(accent, Boolean(st.uiCraft));
    }

    const bar = document.createElement('div');
    bar.id = FILMSTRIP_ID;
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Quick Filmstrip Scene Bar');

    const activeIdxInit = entries.findIndex((it) => (
      it.kind === st.wpMode && isSameMediaUrl(it.url, it.kind === 'video' ? st.customVideo : st.customWp)
    ));
    let curIdx = activeIdxInit >= 0 ? activeIdxInit : 0;

    const getName = (it) => it.name || deriveMediaName(it.url, it.kind === 'video' ? 'Video' : 'Ảnh');
    const hdrHtml = `
      <div class="agy-fs-hdr">
        <span style="display:inline-flex;align-items:center;gap:8px;min-width:0;">
          <span style="color:var(--agy-primary, #94a3b8);font-weight:600;flex-shrink:0;">FILMSTRIP · ${entries.length}</span>
          <span class="agy-fs-title" id="agy-fs-hover-name">${escapeHtml(getName(entries[curIdx]))}</span>
        </span>
        <span style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0;">
          <span style="opacity:0.72;">←/→ ĐỔI · ESC ĐÓNG</span>
          <button type="button" id="agy-fs-close" class="agy-code-pill" style="padding:1px 6px;">✕</button>
        </span>
      </div>
      <div class="agy-fs-track"></div>
    `;
    bar.innerHTML = hdrHtml;
    const hoverLbl = bar.querySelector('#agy-fs-hover-name');
    const track = bar.querySelector('.agy-fs-track');

    const activateEntry = (idx) => {
      const target = entries[idx];
      if (!target || !target.url) return;
      curIdx = idx;
      const cur = getState();
      const prevKey = canonicalMediaKey(cur.wpMode === 'video' ? (cur.customVideo || '') : (cur.customWp || ''));
      const nextKey = canonicalMediaKey(target.url);
      const profiles = { ...(cur.mediaProfiles || {}) };
      if (cur.autoMediaProfile && prevKey && prevKey !== nextKey && typeof extractProfileSnapshot === 'function') {
        profiles[prevKey] = extractProfileSnapshot(cur);
      }
      const restored = (cur.autoMediaProfile && nextKey && profiles[nextKey]) ? profiles[nextKey] : null;
      const patch = target.kind === 'video'
        ? { ...(restored || {}), wpMode: 'video', customVideo: target.url, wpEnabled: true, focusMode: false, mediaProfiles: profiles }
        : { ...(restored || {}), wpMode: 'image', customWp: target.url, wpEnabled: true, focusMode: false, mediaProfiles: profiles };
      applyTheme(patch, { crossfade: target.kind !== 'video' });
      track.querySelectorAll('.agy-fs-item').forEach((el, j) => {
        el.classList.toggle('agy-fs-active', j === idx);
        if (j === idx) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
      if (hoverLbl) hoverLbl.textContent = getName(target);
      if (typeof showQuickToast === 'function') {
        showQuickToast(`${target.kind === 'video' ? '🎬' : '🖼'} ${getName(target)}`);
      }
    };

    entries.forEach((it, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `agy-fs-item${idx === activeIdxInit ? ' agy-fs-active' : ''}`;
      const thumb = getPosterThumbUrl(it.kind, it.url);
      const label = getName(it);
      btn.innerHTML = `
        ${thumb ? `<img src="${escapeHtml(thumb)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'" />` : ''}
        <span class="agy-fs-scrim"></span>
        <span class="agy-fs-badge">${it.kind === 'video' ? 'VIDEO' : 'IMG'}</span>
        <span class="agy-fs-lbl">${escapeHtml(label)}</span>
      `;
      btn.addEventListener('mouseenter', () => {
        if (hoverLbl) hoverLbl.textContent = `${label} (${it.kind === 'video' ? 'Video' : 'Ảnh'})`;
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activateEntry(idx);
      });
      track.appendChild(btn);
    });

    bar.querySelector('#agy-fs-close').addEventListener('click', (e) => {
      e.stopPropagation();
      closeFilmstripBar();
    });
    document.body.appendChild(bar);
    const activeBtn = track.querySelector('.agy-fs-active');
    if (activeBtn) activeBtn.scrollIntoView({ inline: 'center', block: 'nearest' });

    const ac = new AbortController();
    window.__AGY_FILMSTRIP_AC__ = ac;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeFilmstripBar();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateEntry((curIdx + 1) % entries.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateEntry((curIdx - 1 + entries.length) % entries.length);
      }
    }, { capture: true, signal: ac.signal });
    setTimeout(() => {
      if (!window.__AGY_FILMSTRIP_AC__) return;
      document.addEventListener('pointerdown', (e) => {
        if (!bar.isConnected) return;
        if (bar.contains(e.target)) return;
        closeFilmstripBar();
      }, { capture: true, signal: ac.signal });
    }, 0);
    return true;
  }

  function teardownCraftDom() {
    unbindComposerSpecular();
    closeFilmstripBar();
    if (window.__AGY_CRAFT_AC__) {
      try { window.__AGY_CRAFT_AC__.abort(); } catch (e) {}
      window.__AGY_CRAFT_AC__ = null;
    }
    if (window.__AGY_TURN_IO__) {
      try { window.__AGY_TURN_IO__.disconnect(); } catch (e) {}
      window.__AGY_TURN_IO__ = null;
    }
    if (window.__AGY_AURORA_DONE_T__) {
      clearTimeout(window.__AGY_AURORA_DONE_T__);
      window.__AGY_AURORA_DONE_T__ = 0;
    }
    window.__AGY_CRAFT_SCROLLER__ = null;
    window.__AGY_SIDEBAR_SCROLLER__ = null;
    window.__AGY_ACTIVE_PATH__ = '';
    window.__AGY_ACTIVE_ROW__ = null;
    window.__AGY_LAST_MSG_CNT__ = -1;
    window.__AGY_UNREAD_DONE__ = false;
    if (typeof window.__AGY_WIDE_CLOSE__ === 'function') { try { window.__AGY_WIDE_CLOSE__(); } catch (e) {} }
    if (typeof window.__AGY_LB_CLOSE__ === 'function') { try { window.__AGY_LB_CLOSE__(); } catch (e) {} }
    [PROG_ID, AURORA_ID, SCROLL_PILL_ID, FILMSTRIP_ID, HORIZON_ID, EDGE_TOP_ID, EDGE_BOT_ID, LB_ID, FINDER_ID, WIDE_ID, STATS_POP_ID].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.remove();
    });
    if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
    document.querySelectorAll('.agy-mini-toc').forEach((n) => n.remove());
    document.querySelectorAll('[data-agy-chat-scroller],[data-agy-sidebar-scroller],[data-agy-side-scroller],[data-agy-active-conv],[data-agy-zoomable],[data-agy-img-chk],[data-agy-cv],[data-agy-offscreen],[data-agy-io-obs],[data-agy-toc-chk],[data-agy-toc-ready],[data-agy-side-toc-sig],[data-agy-callout],[data-agy-callout-chk]').forEach((el) => {
      delete el.dataset.agyChatScroller;
      delete el.dataset.agySidebarScroller;
      delete el.dataset.agySideScroller;
      delete el.dataset.agyFade;
      delete el.dataset.agyActiveConv;
      delete el.dataset.agyZoomable;
      delete el.dataset.agyImgChk;
      delete el.dataset.agyCv;
      delete el.dataset.agyOffscreen;
      delete el.dataset.agyIoObs;
      delete el.dataset.agyTocChk;
      delete el.dataset.agyTocReady;
      delete el.dataset.agySideTocSig;
      delete el.dataset.agyCallout;
      delete el.dataset.agyCalloutChk;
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
    bindComposerSpecular(shell);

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
      bar.title = 'Kéo hoặc bấm để nhảy nhanh vị trí cuộc hội thoại';
      bar.innerHTML = '<i></i>';
      // N16: Interactive Reading Progress Scrubber with live Turn tooltip
      const getSc = () => {
        const c = window.__AGY_CRAFT_SCROLLER__;
        return (c && c.isConnected) ? c : findPrimaryChatScroller(findActiveShell());
      };
      const showTip = (clientX, frac) => {
        let tip = document.getElementById('agy-rp-tip');
        if (!tip) {
          tip = document.createElement('div');
          tip.id = 'agy-rp-tip';
          document.body.appendChild(tip);
        }
        const turns = mainBody.querySelectorAll('[data-testid="agent-response"]').length;
        const estTurn = turns > 0 ? Math.max(1, Math.min(turns, Math.round(frac * (turns - 1)) + 1)) : 0;
        tip.textContent = turns > 1 ? `Turn ${estTurn}/${turns} · ${Math.round(frac * 100)}%` : `${Math.round(frac * 100)}%`;
        const br = bar.getBoundingClientRect();
        tip.style.top = `${Math.round(br.bottom + 6)}px`;
        tip.style.left = `${Math.max(18, Math.min(window.innerWidth - 110, Math.round(clientX)))}px`;
      };
      const hideTip = () => { const t = document.getElementById('agy-rp-tip'); if (t) t.remove(); };
      const scrubTo = (clientX, smooth) => {
        const sc = getSc();
        if (!sc) return;
        const br = bar.getBoundingClientRect();
        if (br.width < 20) return;
        const frac = Math.max(0, Math.min(1, (clientX - br.left) / br.width));
        const maxS = Math.max(0, sc.scrollHeight - sc.clientHeight);
        if (maxS > 0) sc.scrollTo({ top: Math.round(frac * maxS), behavior: smooth ? 'smooth' : 'auto' });
        showTip(clientX, frac);
      };
      let dragging = false;
      bar.addEventListener('pointermove', (e) => {
        const br = bar.getBoundingClientRect();
        if (br.width < 20) return;
        const frac = Math.max(0, Math.min(1, (e.clientX - br.left) / br.width));
        if (dragging) scrubTo(e.clientX, false);
        else showTip(e.clientX, frac);
      });
      bar.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        dragging = true;
        try { bar.setPointerCapture(e.pointerId); } catch (err) {}
        scrubTo(e.clientX, true);
      });
      bar.addEventListener('pointerup', () => { dragging = false; });
      bar.addEventListener('pointerleave', () => { if (!dragging) hideTip(); });
      mainBody.insertBefore(bar, mainBody.firstChild);
    }
    let aurora = document.getElementById(AURORA_ID);
    if (!aurora || aurora.parentElement !== mainBody) {
      if (aurora) aurora.remove();
      aurora = document.createElement('div');
      aurora.id = AURORA_ID;
      aurora.innerHTML = '<i></i>';
      mainBody.insertBefore(aurora, bar.nextSibling);
    }
    let hGlow = document.getElementById(HORIZON_ID);
    if (!hGlow || hGlow.parentElement !== mainBody) {
      if (hGlow) hGlow.remove();
      hGlow = document.createElement('div');
      hGlow.id = HORIZON_ID;
      mainBody.insertBefore(hGlow, aurora.nextSibling);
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
    let scrollPill = document.getElementById(SCROLL_PILL_ID);
    if (!scrollPill || scrollPill.parentElement !== mainBody) {
      if (scrollPill) scrollPill.remove();
      scrollPill = document.createElement('button');
      scrollPill.type = 'button';
      scrollPill.id = SCROLL_PILL_ID;
      scrollPill.setAttribute('aria-label', 'Scroll to latest message');
      scrollPill.innerHTML = '<span class="agy-pill-dot"></span><span class="agy-pill-txt"></span>';
      scrollPill.addEventListener('click', (e) => {
        e.stopPropagation();
        window.__AGY_UNREAD_DONE__ = false;
        const sc = window.__AGY_CRAFT_SCROLLER__ || findPrimaryChatScroller(shell);
        if (sc) sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' });
        scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
      });
      mainBody.appendChild(scrollPill);
    }

    const fill = bar.firstElementChild;
    const cachedChat = window.__AGY_CRAFT_SCROLLER__;
    const chatSc = (cachedChat && cachedChat.isConnected) ? cachedChat : findPrimaryChatScroller(shell);
    const cachedSide = window.__AGY_SIDEBAR_SCROLLER__;
    const sideSc = (cachedSide && cachedSide.isConnected) ? cachedSide : findSidebarScroller(shell);

    const syncScrollPillState = () => {
      if (!scrollPill || !chatSc) {
        if (scrollPill) scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
        return;
      }
      const maxS = chatSc.scrollHeight - chatSc.clientHeight;
      const distBot = maxS - chatSc.scrollTop;
      if (distBot <= 120) {
        window.__AGY_UNREAD_DONE__ = false;
        scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
        return;
      }
      const thinking = shell.dataset.agyThinking === '1';
      const txtEl = scrollPill.querySelector('.agy-pill-txt');
      if (thinking && maxS >= 200 && distBot > 180) {
        if (txtEl) txtEl.textContent = 'AI đang phản hồi · ↓ Xuống cuối';
        scrollPill.classList.add('agy-pill-show', 'agy-pill-live');
        scrollPill.classList.remove('agy-pill-done');
      } else if (window.__AGY_UNREAD_DONE__ && maxS >= 200 && distBot > 180) {
        if (txtEl) txtEl.textContent = '✓ Đã trả lời xong · ↓ Xuống cuối';
        scrollPill.classList.add('agy-pill-show', 'agy-pill-done');
        scrollPill.classList.remove('agy-pill-live');
      } else {
        scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
      }
    };
    window.__AGY_SYNC_SCROLL_PILL__ = syncScrollPillState;

    const updateProgress = () => {
      if (!chatSc) {
        bar.classList.remove('agy-prog-on');
        edgeTop.classList.remove('agy-edge-on');
        edgeBot.classList.remove('agy-edge-on');
        syncScrollPillState();
        return;
      }
      const maxS = chatSc.scrollHeight - chatSc.clientHeight;
      edgeTop.classList.toggle('agy-edge-on', maxS >= 24 && chatSc.scrollTop > 8);
      edgeBot.classList.toggle('agy-edge-on', maxS >= 24 && (maxS - chatSc.scrollTop) > 10);
      syncActiveMapDot(shell);
      syncScrollPillState();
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
    if (boundNew && window.__AGY_TURN_IO__) {
      try { window.__AGY_TURN_IO__.disconnect(); } catch (e) {}
      window.__AGY_TURN_IO__ = null;
      mainBody.querySelectorAll('[data-agy-io-obs]').forEach((el) => { delete el.dataset.agyIoObs; });
    }
    if (boundNew || msgCnt !== window.__AGY_LAST_MSG_CNT__) {
      window.__AGY_LAST_MSG_CNT__ = msgCnt;
      updateProgress();
      const turns = mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]');
      const keepLiveTail = 3;
      const enableFreeze = turns.length >= 10 && Boolean(chatSc);
      if (enableFreeze && typeof IntersectionObserver === 'function') {
        if (!window.__AGY_TURN_IO__) {
          window.__AGY_TURN_IO__ = new IntersectionObserver((entries) => {
            for (let i = 0; i < entries.length; i++) {
              const entry = entries[i];
              const target = entry.target;
              if (!target || !target.isConnected) continue;
              if (entry.isIntersecting) {
                if (target.dataset.agyOffscreen) delete target.dataset.agyOffscreen;
              } else {
                if (target.dataset.agyOffscreen !== '1') target.dataset.agyOffscreen = '1';
                if (target.dataset.agyCv !== '1') target.dataset.agyCv = '1';
              }
            }
          }, { root: chatSc, rootMargin: '420px 0px' });
        }
        const io = window.__AGY_TURN_IO__;
        for (let i = 0; i < turns.length; i++) {
          const el = turns[i];
          const isHistorical = i < turns.length - keepLiveTail;
          if (isHistorical) {
            if (el.dataset.agyIoObs !== '1') {
              el.dataset.agyIoObs = '1';
              io.observe(el);
            }
          } else {
            if (el.dataset.agyIoObs === '1') {
              io.unobserve(el);
              delete el.dataset.agyIoObs;
            }
            if (el.dataset.agyOffscreen) delete el.dataset.agyOffscreen;
            if (el.dataset.agyCv) delete el.dataset.agyCv;
          }
        }
      } else {
        for (let i = 0; i < turns.length; i++) {
          const el = turns[i];
          const wantCv = turns.length >= 12 && i < turns.length - 6;
          if (wantCv) {
            if (el.dataset.agyCv !== '1') el.dataset.agyCv = '1';
          } else {
            if (el.dataset.agyCv) delete el.dataset.agyCv;
            if (el.dataset.agyOffscreen) delete el.dataset.agyOffscreen;
          }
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
    if (typeof window.__AGY_JARVIS_SET_CALM__ === 'function') {
      window.__AGY_JARVIS_SET_CALM__(on);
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
      .map((line) => line.replace(/^\s*(?:[\w.-]+@[\w.-]+:[^\s#$%]*)?\s*[$%]\s+/, ''))
      .join('\n')
      .trim();
  }

  function isDiffBlock(lang, text) {
    if (lang === 'diff' || lang === 'patch') return true;
    return /^(?:@@\s-\d|diff --git |\+\+\+ |--- )/m.test(text) && /^[+-][^+-]/m.test(text);
  }

  function cleanDiffText(raw) {
    const out = [];
    for (const ln of String(raw || '').split('\n')) {
      if (/^(?:diff --git |index [0-9a-f]+\.\.|---\s|\+\+\+\s|@@\s)/.test(ln)) continue;
      if (/^-(?!--)/.test(ln)) continue;
      if (/^\+(?!\+\+)/.test(ln)) out.push(ln.slice(1));
      else if (ln.startsWith(' ')) out.push(ln.slice(1));
      else out.push(ln);
    }
    return out.join('\n').trim();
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

  function recordCopyRing(text, tag) {
    const body = String(text || '').trim();
    if (!body) return;
    const trimmed = body.length > 2048 ? body.slice(0, 2048) : body;
    const ring = Array.isArray(window.__AGY_COPY_RING__) ? window.__AGY_COPY_RING__ : [];
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const next = [{ text: trimmed, tag: String(tag || 'CODE').slice(0, 8), time }];
    for (let i = 0; i < ring.length && next.length < 8; i++) {
      if (ring[i] && ring[i].text !== trimmed) next.push(ring[i]);
    }
    window.__AGY_COPY_RING__ = next;
  }
  window.__AGY_RECORD_COPY__ = recordCopyRing;

  function enhanceCodeBlock(pre, isRunning) {
    if (!pre || !pre.isConnected) return;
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
    const inOldTurn = Boolean(pre.closest && pre.closest('[data-agy-old-turn="1"]'));
    const isLong = !isRunning && (lineCount >= 22 || pre.scrollHeight > 400);
    // P15: Auto-fold >35 lines in older turns (>4 from bottom) or >=55 lines anywhere + contain layout/paint
    const isUltraLong = !isRunning && ((inOldTurn && lineCount > 35) || lineCount >= 55);
    const isWideWorthy = lineCount >= 16 || pre.scrollWidth > pre.clientWidth + 24;
    const isSaveWorthy = !isRunning && lineCount >= 6;
    const shellMode = isShellBlock(lang, text);
    const diffMode = isDiffBlock(lang, text);
    pre.classList.add('agy-code-contained');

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
      wrapBtn.dataset.agyAct = 'code-wrap';
      wrapBtn.textContent = 'Wrap';
      wrapBtn.title = 'Bật/tắt tự xuống dòng (Word Wrap)';
      bar.appendChild(wrapBtn);
      pre.appendChild(bar);
    }

    const metaEl = bar.querySelector('.agy-code-meta');
    if (metaEl) {
      // N11: Crisp language badge + exact line count
      metaEl.innerHTML = shortLang
        ? `<b class="agy-code-lang-tag">${escapeHtml(shortLang)}</b><span>${lineCount} lines</span>`
        : `<span>${lineCount} lines</span>`;
    }

    if (shellMode && !bar.querySelector('.agy-code-shcopy-btn')) {
      const shBtn = document.createElement('button');
      shBtn.type = 'button';
      shBtn.className = 'agy-code-pill agy-code-shcopy-btn';
      shBtn.dataset.agyAct = 'code-shcopy';
      shBtn.textContent = '$ Copy';
      shBtn.title = 'Copy lệnh sạch (tự bỏ tiền tố $ đầu dòng)';
      const oldCp = bar.querySelector('.agy-code-copy-btn');
      if (oldCp) oldCp.remove();
      const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
      bar.insertBefore(shBtn, wrapBtn || null);
    } else if (!shellMode && !bar.querySelector('.agy-code-copy-btn') && !bar.querySelector('.agy-code-shcopy-btn')) {
      const cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'agy-code-pill agy-code-copy-btn';
      cpBtn.dataset.agyAct = 'code-copy';
      cpBtn.textContent = 'Copy';
      cpBtn.title = 'Sao chép nhanh toàn bộ khối code';
      const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
      bar.insertBefore(cpBtn, wrapBtn || null);
    }

    if (diffMode && !bar.querySelector('.agy-code-diffcopy-btn')) {
      const dfBtn = document.createElement('button');
      dfBtn.type = 'button';
      dfBtn.className = 'agy-code-pill agy-code-diffcopy-btn';
      dfBtn.dataset.agyAct = 'code-diffcopy';
      dfBtn.textContent = '+ Clean';
      dfBtn.title = 'Copy mã sạch sau patch (bỏ dòng -, header @@ và dấu +)';
      const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
      bar.insertBefore(dfBtn, wrapBtn || null);
    } else if (!diffMode) {
      const oldDf = bar.querySelector('.agy-code-diffcopy-btn');
      if (oldDf) oldDf.remove();
    }

    if (isSaveWorthy && !bar.querySelector('.agy-code-save-btn')) {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'agy-code-pill agy-code-save-btn';
      sBtn.dataset.agyAct = 'code-save';
      sBtn.textContent = '↓';
      sBtn.title = 'Tải nhanh khối code về máy (.py/.sh/.json/...)';
      bar.appendChild(sBtn);
    }

    if (isWideWorthy && !bar.querySelector('.agy-code-wide-btn')) {
      const wBtn = document.createElement('button');
      wBtn.type = 'button';
      wBtn.className = 'agy-code-pill agy-code-wide-btn';
      wBtn.dataset.agyAct = 'code-wide';
      wBtn.textContent = 'Rộng';
      wBtn.title = 'Mở rộng khối code 92% chiều ngang màn hình';
      bar.appendChild(wBtn);
    }

    if (isUltraLong && !pre.dataset.agyUserToggled && !pre.dataset.agyAutoFolded) {
      pre.dataset.agyAutoFolded = '1';
      pre.classList.add('agy-code-collapsed');
    }

    const syncExpandPill = () => {
      const collapsed = pre.classList.contains('agy-code-collapsed');
      let expBtn = pre.querySelector(':scope > .agy-code-expand-pill');
      if (collapsed) {
        if (!expBtn) {
          expBtn = document.createElement('button');
          expBtn.type = 'button';
          expBtn.className = 'agy-code-expand-pill';
          expBtn.dataset.agyAct = 'code-expand';
          pre.appendChild(expBtn);
        }
        const curL = Math.max(1, ((pre.querySelector('code') || pre).textContent || '').replace(/\n$/, '').split('\n').length);
        expBtn.textContent = `▾ Mở rộng toàn bộ (${curL} dòng${shortLang ? ` · ${shortLang}` : ''})`;
      } else if (expBtn) {
        expBtn.remove();
      }
    };

    let foldBtn = bar.querySelector('.agy-code-fold-btn');
    if (isLong && !foldBtn) {
      foldBtn = document.createElement('button');
      foldBtn.type = 'button';
      foldBtn.className = 'agy-code-pill agy-code-fold-btn';
      foldBtn.dataset.agyAct = 'code-fold';
      const collapsed = pre.classList.contains('agy-code-collapsed');
      foldBtn.textContent = collapsed ? `Mở (${lineCount}L)` : `Gọn (${lineCount}L)`;
      foldBtn.classList.toggle('active', collapsed);
      syncExpandPill();
      const afterMeta = metaEl ? metaEl.nextSibling : bar.firstChild;
      bar.insertBefore(foldBtn, afterMeta);
    } else if (foldBtn) {
      const collapsed = pre.classList.contains('agy-code-collapsed');
      foldBtn.textContent = collapsed ? `Mở (${lineCount}L)` : `Gọn (${lineCount}L)`;
      foldBtn.classList.toggle('active', collapsed);
      syncExpandPill();
    } else {
      syncExpandPill();
    }

    // N17: Smart Diff, Terminal Log & CVE Highlighter (plain finalized blocks <= 400L; byte-identical textContent!)
    if (!isRunning && lineCount > 0 && lineCount <= 400 && !codeEl.dataset.agyRichDone && codeEl.children.length === 0) {
      const isDiff = diffMode;
      const hasCve = /\bCVE-\d{4}-\d{4,7}\b/i.test(text);
      const isLog = !isDiff && /(?:^|\n)\s*(?:\[(?:OK|WARN|ERR|ERROR|INFO|PASS|FAIL|CRITICAL|\+|-|!)\]|(?:CRITICAL|ERROR|WARN(?:ING)?|FATAL|Traceback|Exception|VULNERABLE)\b)/m.test(text);
      if (isDiff || isLog || hasCve) {
        codeEl.dataset.agyRichDone = '1';
        const lines = text.split('\n');
        const frag = document.createDocumentFragment();
        let addN = 0, delN = 0, cveN = 0;
        const appendLineWithCve = (parent, lnStr) => {
          if (!hasCve || !/CVE-\d{4}-\d{4,7}/i.test(lnStr)) {
            parent.appendChild(document.createTextNode(lnStr));
            return;
          }
          const rx = /\bCVE-\d{4}-\d{4,7}\b/gi;
          let last = 0, m;
          while ((m = rx.exec(lnStr)) !== null) {
            if (m.index > last) parent.appendChild(document.createTextNode(lnStr.slice(last, m.index)));
            const badge = document.createElement('span');
            badge.className = 'agy-hl-cve';
            badge.textContent = m[0];
            parent.appendChild(badge);
            cveN += 1;
            last = m.index + m[0].length;
          }
          if (last < lnStr.length) parent.appendChild(document.createTextNode(lnStr.slice(last)));
        };
        for (let li = 0; li < lines.length; li++) {
          const ln = lines[li];
          let cls = '';
          if (isDiff) {
            if (/^\+(?!\+\+)/.test(ln)) { cls = 'agy-ln agy-diff-add'; addN += 1; }
            else if (/^-(?!--)/.test(ln)) { cls = 'agy-ln agy-diff-del'; delN += 1; }
            else if (/^@@\s/.test(ln)) cls = 'agy-ln agy-diff-hunk';
          } else if (isLog) {
            if (/\b(?:CRITICAL|ERROR|FATAL|FAIL|Traceback|Exception|VULNERABLE)\b|\[(?:ERR|ERROR|FAIL|CRITICAL|-)\]/i.test(ln)) cls = 'agy-ln agy-log-err';
            else if (/\bWARN(?:ING)?\b|\[(?:WARN|!)\]/i.test(ln)) cls = 'agy-ln agy-log-warn';
            else if (/\[(?:OK|PASS|\+)\]|\bPASS(?:ED)?\b|^\s*✓/.test(ln)) cls = 'agy-ln agy-log-ok';
          }
          if (cls) {
            const sp = document.createElement('span');
            sp.className = cls;
            appendLineWithCve(sp, ln);
            frag.appendChild(sp);
          } else {
            appendLineWithCve(frag, ln);
          }
          if (li < lines.length - 1) frag.appendChild(document.createTextNode('\n'));
        }
        codeEl.textContent = '';
        codeEl.appendChild(frag);
        if (isDiff && metaEl && (addN > 0 || delN > 0)) {
          metaEl.textContent = `DIFF +${addN}/-${delN} · ${lineCount}L`;
        } else if (cveN > 0 && metaEl && !metaEl.querySelector('.agy-code-cve-cnt')) {
          const cb = document.createElement('span');
          cb.className = 'agy-code-cve-cnt';
          cb.textContent = `🛡 ${cveN} CVE`;
          metaEl.appendChild(cb);
        }
      }
    }
  }

  function syncCodeBlocks(shell, enabled) {
    if (window.__AGY_CODE_SLICE_RAF__) {
      cancelAnimationFrame(window.__AGY_CODE_SLICE_RAF__);
      window.__AGY_CODE_SLICE_RAF__ = 0;
    }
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
    const pres = Array.from(shell.querySelectorAll(
      isRunning
        ? '[data-testid="agent-response"] pre, [data-side-panel-body="true"] pre'
        : '[data-testid="agent-response"] pre:not([data-agy-code-done]), [data-side-panel-body="true"] pre:not([data-agy-code-done])'
    ));
    if (!pres.length) return;
    if (pres.length <= 4) {
      for (let i = 0; i < pres.length; i++) enhanceCodeBlock(pres[i], isRunning);
      return;
    }
    // Time-Sliced Frame Scheduler (4ms budget per RAF for ProMotion 120Hz fluidity)
    const vh = window.innerHeight || 900;
    const visible = [];
    const deferred = [];
    for (let i = 0; i < pres.length; i++) {
      const r = pres[i].getBoundingClientRect();
      if (r.bottom >= -180 && r.top <= vh + 180) visible.push(pres[i]);
      else deferred.push(pres[i]);
    }
    const queue = [...visible, ...deferred];
    let idx = 0;
    const runSlice = () => {
      window.__AGY_CODE_SLICE_RAF__ = 0;
      const deadline = performance.now() + 4.0;
      while (idx < queue.length) {
        enhanceCodeBlock(queue[idx++], isRunning);
        if (idx >= visible.length && performance.now() >= deadline) break;
      }
      if (idx < queue.length) {
        window.__AGY_CODE_SLICE_RAF__ = requestAnimationFrame(runSlice);
      }
    };
    runSlice();
  }

  // Clean Shot Pro: Non-destructive Privacy Redaction (JWT, API Keys, Bearer, Private IPv4, /Users/*)
  const REDACT_RE = /(?:eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*|Bearer\s+[A-Za-z0-9._~+/-]{14,}=*|\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{18,}|AKIA[0-9A-Z]{16})\b|\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b|\/Users\/[A-Za-z0-9._-]+)/g;

  function unwrapRedactions() {
    document.querySelectorAll('span.agy-redact-hit').forEach((sp) => {
      const parent = sp.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(sp.textContent || ''), sp);
      parent.normalize();
    });
  }

  function applyRedactions(shell) {
    if (!shell) return 0;
    const roots = shell.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"], [data-side-panel-body="true"]');
    let hits = 0;
    roots.forEach((rootEl) => {
      const tw = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          const p = n.parentElement;
          if (!p || p.classList.contains('agy-redact-hit') || p.closest('.agy-code-bar, .agy-tbl-bar, button, style, script')) {
            return NodeFilter.FILTER_REJECT;
          }
          return n.nodeValue && n.nodeValue.length >= 8 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        }
      });
      const textNodes = [];
      let cur;
      while ((cur = tw.nextNode())) textNodes.push(cur);
      for (let i = 0; i < textNodes.length; i++) {
        const tn = textNodes[i];
        const val = tn.nodeValue || '';
        REDACT_RE.lastIndex = 0;
        if (!REDACT_RE.test(val)) continue;
        REDACT_RE.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let m;
        while ((m = REDACT_RE.exec(val)) !== null) {
          if (m.index > lastIdx) frag.appendChild(document.createTextNode(val.slice(lastIdx, m.index)));
          const sp = document.createElement('span');
          sp.className = 'agy-redact-hit';
          sp.title = 'REDACTED (⌃⌥R để hiện lại)';
          sp.textContent = m[0];
          frag.appendChild(sp);
          lastIdx = m.index + m[0].length;
          hits++;
        }
        if (lastIdx < val.length) frag.appendChild(document.createTextNode(val.slice(lastIdx)));
        if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      }
    });
    return hits;
  }

  function toggleRedactMode(forceState) {
    const root = document.documentElement;
    if (!root) return false;
    const next = forceState !== undefined ? Boolean(forceState) : (root.dataset.agyRedact !== '1');
    if (next) {
      root.dataset.agyRedact = '1';
      const cnt = applyRedactions(findActiveShell());
      if (typeof showQuickToast === 'function') {
        showQuickToast(`🛡 Privacy Redact: BẬT (Đã che ${cnt} chuỗi nhạy cảm · ⌃⌥R để tắt)`);
      }
    } else {
      delete root.dataset.agyRedact;
      unwrapRedactions();
      if (typeof showQuickToast === 'function') showQuickToast('🛡 Privacy Redact: TẮT (Đã khôi phục nguyên bản)');
    }
    return next;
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

  // ==================== P6: LAZY AMBIENT AUDIO (AMB-5) & POMODORO PROXY ====================
  const AMBIENT_META = {
    off: { label: 'Tắt', icon: '🔇' },
    starship: { label: 'AMB-5 Starship Cabin', icon: '🛸' },
    brown: { label: 'AMB-5 Starship Cabin', icon: '🛸' },
    rain: { label: 'AMB-4 Midnight Rain', icon: '🌧' },
    wind: { label: 'AMB-6 Crystal Wind', icon: '༄' }
  };
  const POMO_PRESETS = { '25/5': [25, 5], '50/10': [50, 10], '15/3': [15, 3] };

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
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
  function syncAmbientAudio(stOverride) {
    const st = stOverride || getState();
    const eff = (st && st.masterMute) ? Object.assign({}, st, { ambientSound: 'off' }) : st;
    const on = Boolean(eff && eff.ambientSound && eff.ambientSound !== 'off');
    if (!on && !window.__AGY_AMBIENT_INST__ && !window.__AGY_AMBIENT_AUDIO__) return;
    withAmbient((mod) => mod.syncAmbientAudio(eff));
  }
  function setAmbientSound(mode, silent = false) {
    withAmbient((mod) => mod.setAmbientSound(mode, silent));
  }
  function cycleAmbientSound() {
    withAmbient((mod) => mod.cycleAmbientSound());
  }
  function syncPomoInterval() {
    const ps = readPomo();
    if (!ps.active && !window.__AGY_POMO_TIMER__) return;
    withAmbient((mod) => mod.syncPomoInterval());
  }
  function togglePomo() {
    withAmbient((mod) => mod.togglePomo());
    return readPomo();
  }
  function resetPomo(silent = false) {
    withAmbient((mod) => mod.resetPomo(silent));
    return readPomo();
  }
  function updateClockPomoSub() {
    if (window.__AGY_AMBIENT_INST__) {
      window.__AGY_AMBIENT_INST__.updateClockPomoSub();
      return;
    }
    const clk = document.getElementById(CLOCK_ID);
    if (!clk) return;
    const ps = readPomo();
    let sub = clk.querySelector('.agy-clk-pomo');
    if (!ps.active) {
      if (sub) sub.remove();
      return;
    }
    if (!sub) {
      sub = document.createElement('div');
      sub.className = 'agy-clk-pomo';
      clk.appendChild(sub);
    }
    sub.textContent = `${ps.phase === 'focus' ? 'FOCUS' : 'BREAK'} · ${fmtMMSS(ps.remSec)}${ps.paused ? ' (PAUSED)' : ''}`;
  }

  // ==================== V16 & N19: DISCREET EDGE MICRO-HUD & READING STATS ====================
  function clearStatsTimers() {
    if (window.__AGY_STATS_HIDE_T__) {
      clearTimeout(window.__AGY_STATS_HIDE_T__);
      window.__AGY_STATS_HIDE_T__ = 0;
    }
  }

  function hideStatsPopover(force = false) {
    clearStatsTimers();
    const pop = document.getElementById(STATS_POP_ID);
    if (!pop) return;
    if (!force && pop.dataset.agyStatsPinned === '1') return;
    if (window.__AGY_STATS_AC__) {
      try { window.__AGY_STATS_AC__.abort(); } catch (e) {}
      window.__AGY_STATS_AC__ = null;
    }
    pop.remove();
    const btn = document.querySelector(`#${HUD_ID} [data-hud="stats"]`);
    if (btn) btn.classList.remove('agy-hud-on');
  }

  function computeConvStats(shell) {
    const users = shell ? shell.querySelectorAll('[data-testid="user-message"]') : [];
    const ais = shell ? shell.querySelectorAll('[data-testid="agent-response"]') : [];
    let words = 0;
    const countWords = (nodes) => {
      for (let i = 0; i < nodes.length; i++) {
        const t = (nodes[i].textContent || '').trim();
        if (t) words += t.split(/\s+/).length;
      }
    };
    countWords(users);
    countWords(ais);
    const pres = shell ? shell.querySelectorAll('[data-testid="agent-response"] pre') : [];
    const langCounts = Object.create(null);
    for (let i = 0; i < pres.length; i++) {
      const lang = detectCodeLang(pres[i]);
      const tag = LANG_SHORT[lang] || (lang ? lang.toUpperCase().slice(0, 6) : 'CODE');
      langCounts[tag] = (langCounts[tag] || 0) + 1;
    }
    const topLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const pinnedCount = shell ? shell.querySelectorAll('[data-testid="agent-response"][data-agy-pinned="1"]').length : 0;
    const readMin = words > 0 ? Math.max(1, Math.round(words / 220)) : 0;
    return {
      userCount: users.length,
      aiCount: ais.length,
      words,
      readMin,
      codeBlocks: pres.length,
      pinnedCount,
      topLangs,
    };
  }

  function showStatsPopover(mainBody, pinned = false) {
    clearStatsTimers();
    if (!mainBody) return;
    const shell = findActiveShell();
    if (!shell) return;
    const stats = computeConvStats(shell);
    const isJ = Boolean(getState().jarvisMode);
    let pop = document.getElementById(STATS_POP_ID);
    if (!pop || pop.parentElement !== mainBody) {
      if (pop) pop.remove();
      pop = document.createElement('div');
      pop.id = STATS_POP_ID;
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Thống kê hội thoại');
      pop.addEventListener('mouseenter', clearStatsTimers);
      pop.addEventListener('mouseleave', () => {
        if (pop.dataset.agyStatsPinned !== '1') {
          clearStatsTimers();
          window.__AGY_STATS_HIDE_T__ = setTimeout(() => hideStatsPopover(false), 140);
        }
      });
      mainBody.appendChild(pop);
    }
    if (pinned) pop.dataset.agyStatsPinned = '1';
    const langsHtml = stats.codeBlocks > 0
      ? `<div class="agy-sp-langs">${stats.topLangs.map(([k, n]) => `<button type="button" class="agy-sp-lang-btn" data-exp-lang="${escapeHtml(k.toLowerCase())}" title="Xuất riêng các khối ${escapeHtml(k)}"><b>${escapeHtml(k)}</b> ×${n}</button>`).join('')}<button type="button" class="agy-sp-lang-btn agy-sp-exp-all" data-exp-lang="" title="Xuất toàn bộ khối code trong hội thoại (.md)">⤓ Xuất Code</button></div>`
      : '';
    pop.innerHTML = `
      <div class="agy-sp-hdr">
        <span>${isJ ? 'SESSION TELEMETRY' : 'THỐNG KÊ HỘI THOẠI'}</span>
        <b>${stats.readMin ? `~${stats.readMin} phút đọc` : 'Trống'}</b>
      </div>
      <div class="agy-sp-grid">
        <div><span>Lượt</span><strong>${stats.userCount} / ${stats.aiCount}</strong></div>
        <div><span>Từ</span><strong>${stats.words.toLocaleString('en-US')}</strong></div>
        <div><span>Code</span><strong>${stats.codeBlocks}${stats.pinnedCount ? ` · ★${stats.pinnedCount}` : ''}</strong></div>
      </div>
      ${langsHtml}
    `;
    if (!pop.dataset.agyStatsClick) {
      pop.dataset.agyStatsClick = '1';
      pop.addEventListener('click', (e) => {
        const b = e.target && e.target.closest ? e.target.closest('button[data-exp-lang]') : null;
        if (!b) return;
        e.stopPropagation();
        const flt = b.dataset.expLang || '';
        hideStatsPopover(true);
        exportCodeBundle(flt);
      });
    }
    const btn = document.querySelector(`#${HUD_ID} [data-hud="stats"]`);
    if (btn) btn.classList.toggle('agy-hud-on', pop.dataset.agyStatsPinned === '1');
    if (window.__AGY_STATS_AC__) {
      try { window.__AGY_STATS_AC__.abort(); } catch (e) {}
    }
    const ac = new AbortController();
    window.__AGY_STATS_AC__ = ac;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideStatsPopover(true);
    }, { capture: true, signal: ac.signal });
    document.addEventListener('pointerdown', (e) => {
      const t = e.target;
      if (t && ((t.closest && t.closest(`#${STATS_POP_ID}`)) || (t.closest && t.closest(`#${HUD_ID} [data-hud="stats"]`)))) return;
      hideStatsPopover(true);
    }, { capture: true, signal: ac.signal });
  }

  function removeMicroHud() {
    hideStatsPopover(true);
    const el = document.getElementById(HUD_ID);
    if (el) el.remove();
    window.__AGY_HUD_SIG__ = '';
  }

  function updateMicroHud(force = false) {
    const hud = document.getElementById(HUD_ID);
    if (!hud) return;
    const st = getState();
    const ps = readPomo();
    const hudSig = `${st.videoPaused ? 1 : 0}|${st.ambientSound}|${st.masterMute ? 1 : 0}|${ps.active ? 1 : 0}|${ps.paused ? 1 : 0}|${ps.remSec}|${ps.phase}|${st.zenMode ? 1 : 0}|${st.jarvisMode ? 1 : 0}`;
    if (!force && window.__AGY_HUD_SIG__ === hudSig) return;
    window.__AGY_HUD_SIG__ = hudSig;
    const soundOn = !st.masterMute && st.ambientSound && st.ambientSound !== 'off';
    hud.classList.toggle('agy-hud-active', Boolean(soundOn || st.masterMute || ps.active || st.zenMode || st.jarvisMode));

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
    const muteBtn = hud.querySelector('[data-hud="mute"]');
    if (muteBtn) {
      const muted = Boolean(st.masterMute);
      muteBtn.textContent = muted ? '🔇' : '🔊';
      muteBtn.classList.toggle('is-muted', muted);
      muteBtn.title = muted ? 'Master Mute ĐANG BẬT — bấm để bật lại toàn bộ âm thanh' : 'Master Mute: Tắt tiếng nhanh AMB-5 + SFX + Voice';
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
    const jarvisBtn = hud.querySelector('[data-hud="jarvis"]');
    if (jarvisBtn) {
      jarvisBtn.classList.toggle('agy-hud-on', Boolean(st.jarvisMode));
      jarvisBtn.title = st.jarvisMode ? 'Tắt J.A.R.V.I.S. HUD Mode (⌃⌥J)' : 'Bật J.A.R.V.I.S. HUD Mode + Nền 3D Neural Core (⌃⌥J)';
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
        <button type="button" data-hud="next-scene" title="Chuyển cảnh nền tiếp theo (⌃⌥N)" aria-label="Next wallpaper scene">⏭</button>
        <span class="agy-hud-sep"></span>
        <button type="button" data-hud="sound" aria-label="Cycle ambient soundscape">♪</button>
        <button type="button" data-hud="mute" aria-label="Toggle Master Mute">🔊</button>
        <button type="button" data-hud="pomo" aria-label="Toggle Pomodoro focus timer"><span>⏱</span><span class="agy-hud-pomo-txt"></span></button>
        <span class="agy-hud-sep"></span>
        <button type="button" data-hud="zen" aria-label="Toggle Zen Reader">◎</button>
        <button type="button" data-hud="jarvis" aria-label="Toggle J.A.R.V.I.S. HUD Mode">◈</button>
        <button type="button" data-hud="stats" title="Thống kê đọc & code của hội thoại (Di chuột / Bấm)" aria-label="Conversation Reading Stats">∑</button>
        <button type="button" data-hud="keys" title="Bảng tra cứu phím tắt nhanh (⌃⌥/)" aria-label="Keyboard Shortcuts">⌨</button>
        <button type="button" data-hud="dock" title="Mở nhanh Custom Theme Studio (Dock phải)" aria-label="Open Docked Studio">◨</button>
        <i class="agy-hud-bar"></i>
      `;
      const statsBtn = hud.querySelector('[data-hud="stats"]');
      if (statsBtn) {
        statsBtn.addEventListener('mouseenter', () => {
          const cur = document.getElementById(STATS_POP_ID);
          if (!cur || cur.dataset.agyStatsPinned !== '1') showStatsPopover(mainBody, false);
        });
        statsBtn.addEventListener('mouseleave', () => {
          const cur = document.getElementById(STATS_POP_ID);
          if (cur && cur.dataset.agyStatsPinned !== '1') {
            clearStatsTimers();
            window.__AGY_STATS_HIDE_T__ = setTimeout(() => hideStatsPopover(false), 140);
          }
        });
      }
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
        } else if (act === 'next-scene' && typeof cycleNextScene === 'function') {
          cycleNextScene(1, true);
        } else if (act === 'sound') {
          cycleAmbientSound();
        } else if (act === 'mute') {
          if (typeof window.__AGY_TOGGLE_MUTE__ === 'function') window.__AGY_TOGGLE_MUTE__();
          updateMicroHud(true);
        } else if (act === 'pomo') {
          togglePomo();
        } else if (act === 'zen' && typeof applyTheme === 'function') {
          const next = !getState().zenMode;
          applyTheme({ zenMode: next });
          if (typeof showQuickToast === 'function') showQuickToast(next ? 'Zen Reader: BẬT (⌃⌥Z)' : 'Zen Reader: TẮT');
          updateMicroHud();
        } else if (act === 'jarvis' && typeof applyTheme === 'function') {
          const next = !getState().jarvisMode;
          applyTheme({ jarvisMode: next }, { crossfade: true });
          if (typeof showQuickToast === 'function') showQuickToast(next ? '◈ J.A.R.V.I.S. HUD Mode: BẬT (⌃⌥J)' : '◈ J.A.R.V.I.S. HUD Mode: TẮT');
          updateMicroHud();
        } else if (act === 'stats') {
          const cur = document.getElementById(STATS_POP_ID);
          if (cur && cur.dataset.agyStatsPinned === '1') hideStatsPopover(true);
          else showStatsPopover(mainBody, true);
        } else if (act === 'keys' && typeof window.__AGY_OPEN_SHORTCUTS__ === 'function') {
          window.__AGY_OPEN_SHORTCUTS__();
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

  // ==================== P26: LAZY AUDIO V2 STAGE SFX & J.A.R.V.I.S. VOICE CUE PROXY ====================
  function playJarvisVoiceCue(cueKey) {
    const st = getState();
    if (!st.jarvisMode || st.masterMute || st.bootSfx === false || st.jarvisVoiceCues === false) return false;
    if (window.__AGY_BOOT_ACTIVE__ || document.hidden) return false;
    withAmbient((mod) => {
      if (typeof mod.playJarvisVoiceCue === 'function') mod.playJarvisVoiceCue(cueKey);
    });
    return true;
  }

  function playStageSfx(kind, opts = {}) {
    const st = getState();
    if (st.masterMute || (!opts.force && st.bootSfx === false)) return false;
    withAmbient((mod) => {
      if (typeof mod.playStageSfx === 'function') mod.playStageSfx(kind, opts);
    });
    return true;
  }

  // ==================== P22: LAZY DUAL-MODE COMPOSER PET PROXY (0 KB WHEN DISABLED) ====================
  function withPet(cb) {
    if (window.__AGY_PET_INST__) {
      try { cb(window.__AGY_PET_INST__); } catch (e) {}
      return;
    }
    if (typeof loadLazyModule !== 'function') return;
    loadLazyModule('pet')
      .then((factory) => {
        if (typeof factory !== 'function') return;
        if (!window.__AGY_PET_INST__) {
          window.__AGY_PET_INST__ = factory({
            PET_ID, PET_STYLE_ID, PET_POS_KEY, PET_SLEEP_KEY,
            getState, playStageSfx, releaseOneShotModule,
          });
        }
        if (window.__AGY_PET_INST__) cb(window.__AGY_PET_INST__);
      })
      .catch(() => {});
  }

  function removeComposerPet() {
    if (window.__AGY_PET_INST__ && typeof window.__AGY_PET_INST__.removeComposerPet === 'function') {
      window.__AGY_PET_INST__.removeComposerPet();
      return;
    }
    if (window.__AGY_PET_AC__) {
      try { window.__AGY_PET_AC__.abort(); } catch (e) {}
      window.__AGY_PET_AC__ = null;
    }
    ['__AGY_PET_BUBBLE_T__', '__AGY_PET_ANIM_T__', '__AGY_PET_DONE_T__'].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
    });
    const old = document.getElementById(PET_ID);
    if (old) old.remove();
    const oldCss = document.getElementById(PET_STYLE_ID);
    if (oldCss) oldCss.remove();
    if (document.documentElement) delete document.documentElement.dataset.agyPet;
    window.__AGY_PET_INST__ = null;
  }

  function notifyPetTaskDone(durMs = 1500) {
    if (window.__AGY_PET_INST__ && typeof window.__AGY_PET_INST__.notifyPetTaskDone === 'function') {
      window.__AGY_PET_INST__.notifyPetTaskDone(durMs);
    }
  }

  function syncPetMood(isThinking) {
    if (window.__AGY_PET_INST__ && typeof window.__AGY_PET_INST__.syncPetMood === 'function') {
      window.__AGY_PET_INST__.syncPetMood(isThinking);
    }
  }

  function syncComposerPet(shell, enabled) {
    if (!enabled || !shell) {
      if (window.__AGY_PET_INST__ || document.getElementById(PET_ID) || document.getElementById(PET_STYLE_ID)) removeComposerPet();
      return;
    }
    if (!shell.querySelector('.surface-composer')) return;
    if (window.__AGY_PET_INST__) {
      window.__AGY_PET_INST__.syncComposerPet(shell, true);
      return;
    }
    withPet((m) => {
      const st = getState();
      const sh = findActiveShell();
      if (sh && st.composerPet !== false) m.syncComposerPet(sh, true);
    });
  }

  // ==================== N9: QUICK PROMPT TEMPLATES & SNIPPET PILL ====================
  const PROMPT_PILL_ID = 'agy-prompt-pill';
  const PROMPT_MENU_ID = 'agy-prompt-menu';
  const PROMPT_STORE_KEY = 'agy_prompt_templates_v1';
  const DEFAULT_PROMPTS = [
    { label: '⚡ Review code ngắn gọn', text: 'Review ngắn gọn đoạn code này: chỉ ra bug, lỗ hổng bảo mật và cách tối ưu gọn nhất.' },
    { label: '🛡 Phân tích Web / OWASP 2025', text: 'Phân tích nguyên nhân gốc lỗ hổng theo chuẩn OWASP Top 10 (2025), cơ chế bypass filter và hướng vá.' },
    { label: '🐍 Viết Python PoC sạch', text: 'Viết script Python PoC sạch, tối ưu (dùng requests/pwntools) và giải thích rõ từng bước payload.' },
    { label: '🧭 Walkthrough CTF từng bước', text: 'Hướng dẫn từng bước (Walkthrough / Guided mode) — đưa gợi ý tư duy, chưa đi thẳng vào flag ngay.' },
    { label: '🚀 Tối ưu hiệu năng & RAM', text: 'Kiểm tra bottleneck hiệu năng & RAM, đo số liệu trước/sau và đề xuất phương án tối ưu ít thay đổi nhất.' }
  ];

  function loadPromptTemplates() {
    try {
      const raw = localStorage.getItem(PROMPT_STORE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      }
    } catch (e) {}
    return DEFAULT_PROMPTS.slice();
  }

  function closePromptMenu() {
    if (window.__AGY_PROMPT_AC__) {
      try { window.__AGY_PROMPT_AC__.abort(); } catch (e) {}
      window.__AGY_PROMPT_AC__ = null;
    }
    const m = document.getElementById(PROMPT_MENU_ID);
    if (m) m.remove();
  }

  function insertTextIntoComposer(shell, text) {
    const comp = shell && shell.querySelector('.surface-composer');
    const ed = comp && comp.querySelector('[contenteditable="true"], textarea');
    if (!ed) return false;
    ed.focus();
    if (ed.tagName === 'TEXTAREA') {
      const proto = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
      const next = (ed.value ? ed.value + '\n' : '') + text;
      if (proto && proto.set) proto.set.call(ed, next);
      else ed.value = next;
      ed.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      try {
        document.execCommand('insertText', false, text);
      } catch (e) {
        ed.textContent = (ed.textContent ? ed.textContent + '\n' : '') + text;
        ed.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    return true;
  }

  function openPromptMenu(shell, anchorBtn) {
    if (document.getElementById(PROMPT_MENU_ID)) {
      closePromptMenu();
      return;
    }
    const menu = document.createElement('div');
    menu.id = PROMPT_MENU_ID;
    let addingMode = false;
    const render = (draftTitle = '', draftBody = '') => {
      const list = loadPromptTemplates();
      const formHtml = addingMode ? `
        <div class="agy-pm-form">
          <input type="text" data-pm-title placeholder="Tên mẫu (vd: 🛡 Audit SQLi)" value="${escapeHtml(draftTitle)}" maxlength="48" />
          <textarea data-pm-body rows="3" placeholder="Nội dung prompt chi tiết...">${escapeHtml(draftBody)}</textarea>
          <div class="agy-pm-form-acts">
            <button type="button" data-pm="cancel">Hủy</button>
            <button type="button" data-pm="save">Lưu mẫu</button>
          </div>
        </div>` : '';
      menu.innerHTML = `
        <div class="agy-pm-hdr">
          <span>✦ MẪU PROMPT NHANH (${list.length})</span>
          <span class="agy-pm-hdr-acts">
            <button type="button" data-pm="new" title="Tạo mẫu prompt mới">+ Tạo mới</button>
            <button type="button" data-pm="reset" title="Khôi phục 5 mẫu mặc định">↺</button>
          </span>
        </div>
        ${formHtml}
        <div class="agy-pm-list">
          ${list.map((it, idx) => `
            <div class="agy-pm-row">
              <button type="button" class="agy-pm-item" data-pm-idx="${idx}"><b>${escapeHtml(it.label)}</b><span>${escapeHtml(it.text.slice(0, 74))}${it.text.length > 74 ? '…' : ''}</span></button>
              <button type="button" class="agy-pm-del" data-pm-del="${idx}" title="Xóa mẫu này" aria-label="Xóa mẫu">×</button>
            </div>`).join('')}
        </div>
      `;
      if (addingMode) {
        const ti = menu.querySelector('[data-pm-title]');
        const tb = menu.querySelector('[data-pm-body]');
        if (ti && !draftTitle && draftBody) ti.focus();
        else if (tb && !draftBody) tb.focus();
        else if (ti) ti.focus();
      }
    };
    render();
    menu.addEventListener('click', (e) => {
      e.stopPropagation();
      const actEl = e.target && e.target.closest ? e.target.closest('[data-pm]') : null;
      if (actEl) {
        const act = actEl.dataset.pm;
        if (act === 'new') {
          addingMode = !addingMode;
          const comp = shell && shell.querySelector('.surface-composer');
          const ed = comp && comp.querySelector('[contenteditable="true"], textarea');
          const draft = ed ? ((ed.tagName === 'TEXTAREA' ? ed.value : ed.textContent) || '').trim() : '';
          render(draft ? `★ ${draft.slice(0, 24)}${draft.length > 24 ? '…' : ''}` : '', draft);
          return;
        }
        if (act === 'cancel') {
          addingMode = false;
          render();
          return;
        }
        if (act === 'reset') {
          addingMode = false;
          try { localStorage.removeItem(PROMPT_STORE_KEY); } catch (err) {}
          render();
          if (typeof showQuickToast === 'function') showQuickToast('↺ Đã khôi phục 5 mẫu prompt mặc định');
          return;
        }
        if (act === 'save') {
          const titleVal = (menu.querySelector('[data-pm-title]')?.value || '').trim().slice(0, 48);
          const bodyVal = (menu.querySelector('[data-pm-body]')?.value || '').trim().slice(0, 4000);
          if (!bodyVal) {
            if (typeof showQuickToast === 'function') showQuickToast('Hãy nhập nội dung prompt trước khi lưu');
            return;
          }
          const finalLabel = titleVal || `★ ${bodyVal.slice(0, 26)}${bodyVal.length > 26 ? '…' : ''}`;
          const cur = loadPromptTemplates();
          cur.unshift({ label: finalLabel, text: bodyVal });
          try { localStorage.setItem(PROMPT_STORE_KEY, JSON.stringify(cur.slice(0, 20))); } catch (err) {}
          addingMode = false;
          playStageSfx('skin');
          render();
          if (typeof showQuickToast === 'function') showQuickToast(`✦ Đã lưu mẫu: ${finalLabel}`);
          return;
        }
      }
      const delBtn = e.target && e.target.closest ? e.target.closest('[data-pm-del]') : null;
      if (delBtn) {
        const delIdx = parseInt(delBtn.dataset.pmDel, 10);
        const cur = loadPromptTemplates();
        if (Number.isFinite(delIdx) && delIdx >= 0 && delIdx < cur.length) {
          cur.splice(delIdx, 1);
          try {
            if (cur.length) localStorage.setItem(PROMPT_STORE_KEY, JSON.stringify(cur));
            else localStorage.removeItem(PROMPT_STORE_KEY);
          } catch (err) {}
          render();
          if (typeof showQuickToast === 'function') showQuickToast(cur.length ? '🗑 Đã xóa mẫu prompt' : '↺ Đã khôi phục mẫu mặc định');
        }
        return;
      }
      const btn = e.target && e.target.closest ? e.target.closest('[data-pm-idx]') : null;
      if (!btn) return;
      const idx = parseInt(btn.dataset.pmIdx, 10);
      const list = loadPromptTemplates();
      const pick = list[idx];
      if (pick) {
        insertTextIntoComposer(shell, pick.text);
        playStageSfx('skin');
      }
      closePromptMenu();
    });
    const r = anchorBtn.getBoundingClientRect();
    menu.style.left = `${Math.max(14, Math.min(window.innerWidth - 310, Math.round(r.left)))}px`;
    menu.style.bottom = `${Math.max(52, Math.round(window.innerHeight - r.top + 8))}px`;
    document.body.appendChild(menu);
    const ac = new AbortController();
    window.__AGY_PROMPT_AC__ = ac;
    setTimeout(() => {
      if (!window.__AGY_PROMPT_AC__) return;
      document.addEventListener('pointerdown', (ev) => {
        if (!menu.contains(ev.target) && !anchorBtn.contains(ev.target)) closePromptMenu();
      }, { capture: true, signal: ac.signal });
      window.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') { ev.preventDefault(); closePromptMenu(); }
      }, { capture: true, signal: ac.signal });
    }, 0);
  }

  // P19: Single delegated click handler on .agy-shell replacing per-button closures across Code/Table/J13 cards!
  const CODE_EXT_MAP = { python: 'py', py: 'py', javascript: 'js', js: 'js', jsx: 'jsx', typescript: 'ts', ts: 'ts', tsx: 'tsx', bash: 'sh', sh: 'sh', zsh: 'zsh', shell: 'sh', rust: 'rs', rs: 'rs', cpp: 'cpp', 'c++': 'cpp', c: 'c', sql: 'sql', json: 'json', yaml: 'yml', yml: 'yml', html: 'html', xml: 'xml', css: 'css', go: 'go', java: 'java', php: 'php', ruby: 'rb', md: 'md', markdown: 'md' };
  function bindShellDelegation(shell) {
    if (!shell || shell.dataset.agyDelegated === '1') return;
    shell.dataset.agyDelegated = '1';
    if (!window.__AGY_READER_AC__) window.__AGY_READER_AC__ = new AbortController();
    window.addEventListener('agy:telemetry', (ev) => {
      if (!document.hidden && ev && ev.detail) updateNormalSidebarTelemetryDom(ev.detail);
    }, { signal: window.__AGY_READER_AC__.signal });
    shell.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-agy-act]') : null;
      if (!btn || !shell.contains(btn)) return;
      const act = btn.dataset.agyAct;
      if (!act) return;
      e.stopPropagation();
      if (act === 'jfold') {
        const card = btn.closest('[data-testid="agent-response"]');
        if (!card) return;
        const folded = card.classList.toggle('agy-j-resp-folded');
        btn.textContent = folded ? 'Mở rộng' : 'Thu gọn';
        return;
      }
      if (act.startsWith('tbl-')) {
        const host = btn.closest('[data-agy-tbl-host="1"]') || btn.parentElement?.parentElement;
        const tbl = host ? host.querySelector('table') : null;
        if (!tbl) return;
        if (act === 'tbl-md') {
          const md = tableToMarkdown(tbl);
          recordCopyRing(md, 'MD');
          copyText(md).then(() => {
            btn.textContent = 'MD ✓'; btn.classList.add('active', 'agy-code-copied');
            setTimeout(() => { btn.textContent = 'Copy MD'; btn.classList.remove('active', 'agy-code-copied'); }, 1200);
          });
        } else if (act === 'tbl-csv') {
          const csv = tableToCsv(tbl);
          recordCopyRing(csv, 'CSV');
          copyText(csv).then(() => {
            btn.textContent = 'CSV ✓'; btn.classList.add('active', 'agy-code-copied');
            setTimeout(() => { btn.textContent = 'CSV'; btn.classList.remove('active', 'agy-code-copied'); }, 1200);
          });
        } else if (act === 'tbl-wide') {
          const rows = tbl.querySelectorAll('tr').length;
          const firstRow = tbl.querySelector('tr');
          const cols = firstRow ? firstRow.children.length : 0;
          openWideInspector('table', tbl, `Bảng số liệu (${cols} cột × ${rows} hàng)`);
        }
        return;
      }
      const pre = btn.closest('pre');
      if (!pre) return;
      const bar = pre.querySelector(':scope > .agy-code-bar');
      const codeEl = pre.querySelector('code') || pre;
      const rawCode = (codeEl.textContent || '').replace(/\n$/, '');
      const curLines = Math.max(1, rawCode ? rawCode.split('\n').length : 0);
      const lang = detectCodeLang(pre);
      const shortLang = LANG_SHORT[lang] || (lang ? lang.toUpperCase().slice(0, 6) : '');
      if (act === 'code-wrap') {
        const on = pre.classList.toggle('agy-code-wrap');
        btn.classList.toggle('active', on);
        btn.textContent = on ? 'Wrap ON' : 'Wrap';
      } else if (act === 'code-shcopy') {
        const cleaned = cleanShellText(codeEl.textContent || '');
        const lnCnt = Math.max(1, cleaned.split('\n').length);
        recordCopyRing(cleaned, 'SH');
        copyText(cleaned).then(() => {
          btn.textContent = `${lnCnt}L · Copied ✓`;
          btn.classList.add('active', 'agy-code-copied');
          setTimeout(() => { btn.textContent = '$ Copy'; btn.classList.remove('active', 'agy-code-copied'); }, 1350);
        });
      } else if (act === 'code-copy') {
        recordCopyRing(rawCode, shortLang || 'CODE');
        copyText(rawCode).then(() => {
          btn.textContent = `${curLines}L · Copied ✓`;
          btn.classList.add('active', 'agy-code-copied');
          setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('active', 'agy-code-copied'); }, 1350);
        });
      } else if (act === 'code-diffcopy') {
        const cleaned = cleanDiffText(codeEl.textContent || '');
        const lnCnt = Math.max(1, cleaned ? cleaned.split('\n').length : 0);
        recordCopyRing(cleaned, 'PATCH');
        copyText(cleaned).then(() => {
          btn.textContent = `${lnCnt}L · Patched ✓`;
          btn.classList.add('active', 'agy-code-copied');
          setTimeout(() => { btn.textContent = '+ Clean'; btn.classList.remove('active', 'agy-code-copied'); }, 1350);
        });
      } else if (act === 'code-save') {
        const ext = CODE_EXT_MAP[lang] || 'txt';
        const fname = `snippet-${Date.now().toString(36).slice(-4)}.${ext}`;
        const blob = new Blob([rawCode + '\n'], { type: 'text/plain;charset=utf-8' });
        const u = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = u; a.download = fname;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 3000);
        btn.textContent = '✓'; btn.classList.add('active', 'agy-code-copied');
        setTimeout(() => { btn.textContent = '↓'; btn.classList.remove('active', 'agy-code-copied'); }, 1100);
        if (typeof showQuickToast === 'function') showQuickToast(`↓ Đã tải ${fname}`);
      } else if (act === 'code-wide') {
        const lbl = shortLang ? `Code Inspector · ${shortLang} (${curLines} dòng)` : `Code Inspector (${curLines} dòng)`;
        openWideInspector('code', pre, lbl);
      } else if (act === 'code-fold' || act === 'code-expand') {
        pre.dataset.agyUserToggled = '1';
        const collapsed = act === 'code-expand' ? false : pre.classList.toggle('agy-code-collapsed');
        if (act === 'code-expand') pre.classList.remove('agy-code-collapsed');
        const fb = bar ? bar.querySelector('.agy-code-fold-btn') : null;
        if (fb) {
          fb.textContent = collapsed ? `Mở (${curLines}L)` : `Gọn (${curLines}L)`;
          fb.classList.toggle('active', collapsed);
        }
        let expBtn = pre.querySelector(':scope > .agy-code-expand-pill');
        if (collapsed) {
          if (!expBtn) {
            expBtn = document.createElement('button');
            expBtn.type = 'button';
            expBtn.className = 'agy-code-expand-pill';
            expBtn.dataset.agyAct = 'code-expand';
            pre.appendChild(expBtn);
          }
          expBtn.textContent = `▾ Mở rộng toàn bộ (${curLines} dòng${shortLang ? ` · ${shortLang}` : ''})`;
        } else if (expBtn) {
          expBtn.remove();
        }
      }
    }, { signal: window.__AGY_READER_AC__.signal });
  }

  // N12: Floating Selection Mini-Toolbar inside Chat (Copy / Quote to Composer / Save to Scratchpad)
  const SEL_TB_ID = 'agy-sel-toolbar';
  function removeSelToolbar() {
    const el = document.getElementById(SEL_TB_ID);
    if (el) el.remove();
  }
  function bindSelectionToolbar() {
    if (window.__AGY_SEL_AC__) return;
    const ac = new AbortController();
    window.__AGY_SEL_AC__ = ac;
    let tmr = 0;
    const checkSel = () => {
      const sel = window.getSelection ? window.getSelection() : null;
      if (!sel || sel.isCollapsed || !sel.rangeCount) { removeSelToolbar(); return; }
      const txt = String(sel.toString() || '').trim();
      if (txt.length < 4 || txt.length > 4000) { removeSelToolbar(); return; }
      const range = sel.getRangeAt(0);
      const anc = range.commonAncestorContainer;
      const hostEl = anc && anc.nodeType === 1 ? anc : (anc && anc.parentElement);
      if (!hostEl || !hostEl.closest || !hostEl.closest('[data-testid="agent-response"], [data-testid="user-message"]')) {
        removeSelToolbar();
        return;
      }
      if (hostEl.closest('#agy-sel-toolbar, input, textarea, [contenteditable="true"]')) return;
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width < 2 && rect.height < 2)) { removeSelToolbar(); return; }
      let tb = document.getElementById(SEL_TB_ID);
      if (!tb) {
        tb = document.createElement('div');
        tb.id = SEL_TB_ID;
        tb.innerHTML = `
          <button type="button" data-sel="copy">📋 Copy</button>
          <button type="button" data-sel="quote">💬 Trích dẫn</button>
          <button type="button" data-sel="scratch">📌 Scratchpad</button>
        `;
        tb.addEventListener('mousedown', (ev) => ev.preventDefault());
        tb.addEventListener('click', (ev) => {
          const b = ev.target && ev.target.closest ? ev.target.closest('[data-sel]') : null;
          if (!b) return;
          ev.stopPropagation();
          const curTxt = String(tb.dataset.selText || '').trim();
          const act = b.dataset.sel;
          removeSelToolbar();
          if (!curTxt) return;
          if (act === 'copy') {
            copyText(curTxt).then(() => { if (typeof showQuickToast === 'function') showQuickToast('📋 Đã copy trích đoạn'); });
          } else if (act === 'quote') {
            const quoted = curTxt.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n';
            insertTextIntoComposer(quoted);
            if (typeof showQuickToast === 'function') showQuickToast('💬 Đã trích dẫn vào ô chat');
          } else if (act === 'scratch') {
            try {
              const raw = localStorage.getItem(SCRATCH_STORE_KEY);
              const list = raw ? JSON.parse(raw) : [];
              const arr = Array.isArray(list) ? list : [];
              const firstLine = curTxt.split('\n')[0].trim().slice(0, 38) || 'Chat Clip';
              arr.unshift({ id: `clip_${Date.now().toString(36)}`, title: firstLine, tag: 'CLIP', body: curTxt });
              localStorage.setItem(SCRATCH_STORE_KEY, JSON.stringify(arr.slice(0, 32)));
              if (typeof showQuickToast === 'function') showQuickToast('📌 Đã lưu trích đoạn vào Scratchpad');
            } catch (e) {}
          }
        });
        document.body.appendChild(tb);
      }
      tb.dataset.selText = txt;
      const tbW = 248;
      const topPx = Math.max(44, Math.round(rect.top - 40));
      const leftPx = Math.max(14, Math.min(window.innerWidth - tbW - 14, Math.round(rect.left + rect.width * 0.5 - tbW * 0.5)));
      tb.style.top = `${topPx}px`;
      tb.style.left = `${leftPx}px`;
    };
    const schedule = () => {
      if (tmr) clearTimeout(tmr);
      tmr = setTimeout(() => { tmr = 0; checkSel(); }, 80);
    };
    document.addEventListener('mouseup', schedule, { passive: true, signal: ac.signal });
    document.addEventListener('keyup', schedule, { passive: true, signal: ac.signal });
    document.addEventListener('pointerdown', (e) => {
      const tb = document.getElementById(SEL_TB_ID);
      if (tb && !tb.contains(e.target)) removeSelToolbar();
    }, { capture: true, passive: true, signal: ac.signal });
    window.addEventListener('scroll', removeSelToolbar, { capture: true, passive: true, signal: ac.signal });
  }

  // J16: Dual-Mode Obsidian Minimal Sidebar Telemetry Dock (Normal Mode only — 0 extra timers, 1-click RAM Purge!)
  const NORM_TELEM_ID = 'agy-normal-sb-telem';
  function updateNormalSidebarTelemetryDom(dataOverride) {
    const el = document.getElementById(NORM_TELEM_ID);
    if (!el) return;
    const d = dataOverride || window.__AGY_LAST_TELEM__;
    const CIRC = 81.68;
    const setArc = (key, pct, txt) => {
      const arc = el.querySelector(`[data-ng-arc="${key}"]`);
      const val = el.querySelector(`[data-ng-val="${key}"]`);
      const p = Math.max(0.05, Math.min(1, Number(pct) || 0.05));
      if (arc) arc.style.strokeDashoffset = (CIRC * (1 - p)).toFixed(2);
      if (val && txt != null) val.textContent = txt;
    };
    if (d && d.memTotalMb) {
      const usedGb = Number(d.memUsedMb || 0) / 1024;
      const totGb = Math.max(1, Number(d.memTotalMb || 32768) / 1024);
      const ramPct = Math.max(0.05, Math.min(1, usedGb / totGb));
      setArc('mem', ramPct, `${Math.round(ramPct * 100)}%`);
      const ramSub = el.querySelector('[data-nt="ram"]');
      if (ramSub) ramSub.textContent = `${usedGb.toFixed(1)}/${totGb.toFixed(0)}G`;
    }
    const bi = window.__AGY_BATTERY_INFO__;
    const pwrPct = (bi && bi.supported && Number.isFinite(bi.level)) ? Math.max(0.05, Math.min(1, bi.level / 100)) : 1.0;
    const pwrTxt = (bi && bi.supported && Number.isFinite(bi.level)) ? `${bi.charging ? '⚡' : ''}${bi.level}%` : 'AC';
    setArc('pwr', pwrPct, pwrTxt);
    const st = getState();
    const mTxt = st.zenMode ? 'ZEN' : (st.wpMode === 'video' ? '4K' : 'IMG');
    setArc('mode', st.zenMode ? 0.45 : (st.wpMode === 'video' ? 0.85 : 0.65), mTxt);
  }
  function syncNormalSidebarTelemetry(shell, st) {
    const existing = document.getElementById(NORM_TELEM_ID);
    const show = Boolean(shell && st && !st.jarvisMode && !st.focusMode && st.microHud !== false);
    if (!show) {
      if (existing) existing.remove();
      if (typeof window.__AGY_SYNC_DOCKED_SETTINGS__ === 'function') window.__AGY_SYNC_DOCKED_SETTINGS__(null);
      return;
    }
    const sb = shell.querySelector('.bg-sidebar');
    if (!sb) return;
    let el = existing;
    if (!el || el.parentElement !== sb) {
      if (el) el.remove();
      el = document.createElement('div');
      el.id = NORM_TELEM_ID;
      el.title = 'Trái MEM: giải phóng RAM Antigravity · Phải MEM: System Purge toàn máy macOS (Touch ID) · ⚙: Antigravity Settings';
      const mkG = (k, cls, lbl, initV, tip) => `
        <div class="agy-nst-g ${cls}" data-ng="${k}" title="${tip}">
          <svg class="agy-nst-svg" viewBox="0 0 34 34" aria-hidden="true">
            <circle class="agy-nst-trk" cx="17" cy="17" r="13"></circle>
            <circle class="agy-nst-arc" data-ng-arc="${k}" cx="17" cy="17" r="13" stroke-dasharray="81.68" stroke-dashoffset="42"></circle>
          </svg>
          <span class="agy-nst-val" data-ng-val="${k}">${initV}</span>
          <span class="agy-nst-lbl">${lbl}</span>
        </div>`;
      el.innerHTML = `
        <div class="agy-nst-row" title="Click đúp để thu gọn / mở rộng thẻ Telemetry">
          <span class="agy-nst-title">OBSIDIAN</span>
          <span data-nt="ram">--/32G</span>
          <span class="agy-nst-right">
            <span>NORMAL</span>
            <button type="button" class="agy-nst-gear" data-nstudio="1" title="Custom Theme Studio (✦)" aria-label="Custom Theme Studio">✦</button>
            <button type="button" class="agy-nst-gear" data-nset="1" title="Antigravity Settings (⚙)" aria-label="Antigravity Settings">⚙</button>
          </span>
        </div>
        <div class="agy-nst-gauges">
          ${mkG('mem', 'agy-nst-p1', 'MEM · 🧹', '--%', 'Trái: dọn RAM Antigravity (0 mật khẩu) · Phải: System RAM Purge macOS (Touch ID)')}
          ${mkG('pwr', 'agy-nst-p2', 'PWR', 'AC', 'Bấm mở Quick Palette (⌃⌥K)')}
          ${mkG('mode', 'agy-nst-p3', 'MODE', '4K', 'Bấm chuyển sang J.A.R.V.I.S. Mode (⌃⌥J)')}
        </div>
      `;
      try {
        if (localStorage.getItem('agy_telem_compact_v1') === '1') el.dataset.compact = '1';
      } catch (e) {}
      el.addEventListener('dblclick', (e) => {
        if (!e.target || !e.target.closest || !e.target.closest('.agy-nst-row')) return;
        if (e.target.closest('button')) return;
        e.stopPropagation();
        const nextC = el.dataset.compact === '1' ? '0' : '1';
        if (nextC === '1') el.dataset.compact = '1';
        else delete el.dataset.compact;
        try { localStorage.setItem('agy_telem_compact_v1', nextC); } catch (err) {}
        playStageSfx('skin');
        if (typeof showQuickToast === 'function') {
          showQuickToast(nextC === '1' ? '⊟ Obsidian Dock: Chế độ Thu gọn' : '⊞ Obsidian Dock: Đầy đủ 3 đồng hồ');
        }
      });
      el.addEventListener('click', (e) => {
        const stu = e.target && e.target.closest ? e.target.closest('[data-nstudio]') : null;
        if (stu) {
          e.stopPropagation();
          playStageSfx('skin');
          if (typeof openCustomThemeModal === 'function') openCustomThemeModal();
          return;
        }
        const gear = e.target && e.target.closest ? e.target.closest('[data-nset]') : null;
        if (gear) {
          e.stopPropagation();
          playStageSfx('skin');
          if (typeof window.__AGY_OPEN_NATIVE_SETTINGS__ === 'function') window.__AGY_OPEN_NATIVE_SETTINGS__();
          return;
        }
        const g = e.target && e.target.closest ? e.target.closest('[data-ng]') : null;
        if (!g) return;
        e.stopPropagation();
        const k = g.dataset.ng;
        if (k === 'mem' && typeof window.__AGY_PURGE_RAM__ === 'function') {
          g.classList.add('agy-nst-purging');
          const vEl = g.querySelector('[data-ng-val="mem"]');
          if (vEl) vEl.textContent = 'GC..';
          window.__AGY_PURGE_RAM__().finally(() => {
            setTimeout(() => {
              if (g.isConnected) g.classList.remove('agy-nst-purging');
              updateNormalSidebarTelemetryDom();
            }, 520);
          });
        } else if (k === 'mode') {
          applyTheme({ jarvisMode: true }, { crossfade: true });
        } else if (window.__AGY_INTERNAL__ && typeof window.__AGY_INTERNAL__.openQuickPalette === 'function') {
          window.__AGY_INTERNAL__.openQuickPalette();
        }
      });
      el.addEventListener('contextmenu', (e) => {
        const gear = e.target && e.target.closest ? e.target.closest('[data-nset]') : null;
        if (gear) {
          e.preventDefault();
          e.stopPropagation();
          if (typeof openCustomThemeModal === 'function') openCustomThemeModal();
          return;
        }
        const g = e.target && e.target.closest ? e.target.closest('[data-ng="mem"]') : null;
        if (!g) return;
        e.preventDefault();
        e.stopPropagation();
        if (typeof window.__AGY_PURGE_RAM__ === 'function') {
          g.classList.add('agy-nst-purging');
          const vEl = g.querySelector('[data-ng-val="mem"]');
          if (vEl) vEl.textContent = 'SYS..';
          window.__AGY_PURGE_RAM__({ sys: true }).finally(() => {
            setTimeout(() => {
              if (g.isConnected) g.classList.remove('agy-nst-purging');
              updateNormalSidebarTelemetryDom();
            }, 520);
          });
        }
      });
      sb.appendChild(el);
    }
    if (typeof window.__AGY_SYNC_DOCKED_SETTINGS__ === 'function') window.__AGY_SYNC_DOCKED_SETTINGS__(sb);
    updateNormalSidebarTelemetryDom();
  }

  // N21: Live Sidebar Conversation Quick Filter (⌃⌥L, accentless Vietnamese match, 0 React DOM mutation)
  function normViText(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase();
  }

  function applySidebarFilter(sb, rawQuery) {
    if (!sb) return;
    const rows = sb.querySelectorAll('[data-testid="conversation-row-sidebar"]');
    const q = String(rawQuery || '').trim();
    const bar = sb.querySelector(`#${SB_FILTER_ID}`);
    const cntEl = bar ? bar.querySelector('.agy-sbf-cnt') : null;
    if (bar) bar.classList.toggle('has-q', Boolean(q));
    if (!q) {
      for (let i = 0; i < rows.length; i++) {
        if (rows[i].dataset.agySbHide) delete rows[i].dataset.agySbHide;
      }
      if (cntEl) cntEl.textContent = '';
      return;
    }
    const tokens = normViText(q).split(/\s+/).filter(Boolean);
    let matched = 0;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const hay = normViText(r.textContent);
      const ok = tokens.every((tk) => hay.includes(tk));
      if (ok) {
        if (r.dataset.agySbHide) delete r.dataset.agySbHide;
        matched += 1;
      } else if (r.dataset.agySbHide !== '1') {
        r.dataset.agySbHide = '1';
      }
    }
    if (cntEl) cntEl.textContent = `${matched}/${rows.length}`;
  }

  function syncSidebarFilter(shell) {
    const sb = shell ? shell.querySelector('.bg-sidebar') : null;
    if (!sb) return;
    const firstRow = sb.querySelector('[data-testid="conversation-row-sidebar"]');
    let scroller = firstRow ? firstRow.parentElement : null;
    while (scroller && scroller !== sb && scroller.parentElement !== sb) {
      scroller = scroller.parentElement;
    }
    if (!scroller || scroller.parentElement !== sb) return;
    let bar = document.getElementById(SB_FILTER_ID);
    if (!bar || bar.parentElement !== sb) {
      if (bar) bar.remove();
      bar = document.createElement('div');
      bar.id = SB_FILTER_ID;
      bar.innerHTML = '<span class="agy-sbf-ico" aria-hidden="true">⌕</span><input type="text" placeholder="Lọc hội thoại… (⌃⌥L)" aria-label="Lọc nhanh hội thoại Sidebar" autocomplete="off" spellcheck="false" /><span class="agy-sbf-cnt"></span><button type="button" class="agy-sbf-clr" title="Xóa bộ lọc (Esc)" aria-label="Xóa bộ lọc">✕</button>';
      const inp = bar.querySelector('input');
      const clr = bar.querySelector('.agy-sbf-clr');
      if (inp) {
        inp.addEventListener('input', () => applySidebarFilter(sb, inp.value));
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            inp.value = '';
            applySidebarFilter(sb, '');
            inp.blur();
          } else if (e.key === 'Enter') {
            const firstVis = sb.querySelector('[data-testid="conversation-row-sidebar"]:not([data-agy-sb-hide="1"])');
            if (firstVis) {
              e.preventDefault();
              firstVis.click();
            }
          }
        });
      }
      if (clr && inp) {
        clr.addEventListener('click', (e) => {
          e.stopPropagation();
          inp.value = '';
          applySidebarFilter(sb, '');
          inp.focus();
        });
      }
      sb.insertBefore(bar, scroller);
    } else if (bar.nextElementSibling !== scroller) {
      sb.insertBefore(bar, scroller);
    }
    const curInp = bar.querySelector('input');
    if (curInp && curInp.value.trim()) applySidebarFilter(sb, curInp.value);
  }

  // N10: Home Ambient Quick Pill (Normal Mode empty Home only — 1-click Scene / AMB-5 / Focus 25m)
  const HOME_PILL_ID = 'agy-home-quick-pill';
  function syncHomeQuickPill(shell, onHome, st) {
    const existing = document.getElementById(HOME_PILL_ID);
    const shouldShow = Boolean(shell && onHome && st && !st.focusMode && !st.jarvisMode && st.wpEnabled);
    if (!shouldShow) {
      if (existing) existing.remove();
      maybeDropHomeStyles();
      return;
    }
    ensureHomeStyles();
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
    let pill = existing;
    if (!pill || pill.parentElement !== mainBody) {
      if (pill) pill.remove();
      pill = document.createElement('div');
      pill.id = HOME_PILL_ID;
      pill.innerHTML = `
        <button type="button" data-hq="scene" title="Đổi sang cảnh video / ảnh nền tiếp theo (⌃⌥N)">🎬 Đổi cảnh</button>
        <span class="agy-hqp-sep"></span>
        <button type="button" data-hq="amb" title="Bật/tắt âm thanh nền AMB-5 Starship Cabin">🛸 AMB-5</button>
        <span class="agy-hqp-sep"></span>
        <button type="button" data-hq="pomo" title="Bắt đầu / tạm dừng phiên Focus Pomodoro">⏱ Focus 25m</button>
      `;
      pill.addEventListener('click', (e) => {
        const b = e.target && e.target.closest ? e.target.closest('[data-hq]') : null;
        if (!b) return;
        e.stopPropagation();
        const act = b.dataset.hq;
        if (act === 'scene') {
          if (typeof cycleNextScene === 'function') cycleNextScene(1, true);
        } else if (act === 'amb') {
          const curA = getState().ambientSound || 'off';
          const nextA = (curA === 'starship' || curA === 'brown') ? 'off' : 'starship';
          applyTheme({ ambientSound: nextA });
          if (typeof showQuickToast === 'function') showQuickToast(nextA === 'off' ? '🔇 Đã tắt AMB-5 Starship Cabin' : '🛸 Đã bật AMB-5 Starship Cabin');
        } else if (act === 'pomo') {
          togglePomo();
          setTimeout(() => syncHomeQuickPill(findActiveShell(), true, getState()), 60);
        }
      });
      mainBody.appendChild(pill);
    }
    const ambOn = st.ambientSound === 'starship' || st.ambientSound === 'brown';
    const ambBtn = pill.querySelector('[data-hq="amb"]');
    if (ambBtn) ambBtn.classList.toggle('is-on', ambOn);
    const ps = readPomo();
    const pomoBtn = pill.querySelector('[data-hq="pomo"]');
    if (pomoBtn) {
      const runningP = Boolean(ps && ps.active && !ps.paused);
      pomoBtn.classList.toggle('is-on', runningP);
      pomoBtn.textContent = (ps && ps.active) ? `⏱ ${fmtMMSS(ps.remSec)}` : '⏱ Focus 25m';
    }
  }

  function syncPromptPill(shell, enabled) {
    const old = document.getElementById(PROMPT_PILL_ID);
    if (!enabled || !shell) {
      closePromptMenu();
      if (old) old.remove();
      return;
    }
    const comp = shell.querySelector('.surface-composer');
    if (!comp) return;
    if (old && old.parentElement === comp) return;
    if (old) old.remove();
    const btn = document.createElement('button');
    btn.id = PROMPT_PILL_ID;
    btn.type = 'button';
    btn.textContent = '✦ Prompt';
    btn.title = 'Chèn nhanh mẫu prompt quen dùng (Review / OWASP / PoC / CTF)';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openPromptMenu(shell, btn);
    });
    comp.appendChild(btn);
  }

  // ==================== UX-3: TURN BOOKMARKS (★) & PINNED FILTER BAR ====================
  const PIN_BAR_ID = 'agy-pin-bar';
  function removePinBar() {
    const b = document.getElementById(PIN_BAR_ID);
    if (b) b.remove();
  }
  function syncTurnBookmarks(shell) {
    if (!shell) return;
    const convKey = getConvKey();
    const resCards = Array.from(shell.querySelectorAll('[data-testid="agent-response"]'));
    const userMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    const pins = getConvPins(convKey).filter((i) => i < Math.max(resCards.length, userMsgs.length));
    const pinSet = new Set(pins);

    for (let i = 0; i < resCards.length; i++) {
      const card = resCards[i];
      let star = card.querySelector(':scope > .agy-turn-star');
      if (!star) {
        star = document.createElement('button');
        star.type = 'button';
        star.className = 'agy-turn-star';
        star.title = 'Ghim câu trả lời quan trọng (★)';
        star.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(star.dataset.turnIdx);
          const added = toggleConvPin(getConvKey(), idx);
          playStageSfx(added ? 'skin' : 'pet_sleep');
          syncTurnBookmarks(findActiveShell());
          syncConvMap(findActiveShell(), Boolean(getState().convMap), Boolean(getState().focusMode));
          if (typeof showQuickToast === 'function') {
            showQuickToast(added ? `★ Đã ghim turn #${idx + 1}` : `☆ Đã bỏ ghim turn #${idx + 1}`);
          }
        });
        card.appendChild(star);
      }
      star.dataset.turnIdx = String(i);
      const isPin = pinSet.has(i);
      star.textContent = isPin ? '★' : '☆';
      star.classList.toggle('pinned', isPin);
    }

    const mainBody = getMainBody(shell);
    if (!mainBody || pins.length === 0) {
      removePinBar();
      return;
    }
    let bar = document.getElementById(PIN_BAR_ID);
    if (!bar || bar.parentElement !== mainBody) {
      if (bar) bar.remove();
      bar = document.createElement('div');
      bar.id = PIN_BAR_ID;
      mainBody.appendChild(bar);
    }
    const sig = `${convKey}|${pins.join(',')}`;
    if (bar.dataset.pinSig === sig) return;
    bar.dataset.pinSig = sig;
    bar.innerHTML = `<span class="agy-pb-lbl">★ ${pins.length} ghim</span>` + pins.slice(0, 8).map((idx) => {
      const preview = userMsgs[idx] ? extractUserPreview(userMsgs[idx], idx + 1).slice(0, 22) : `Turn #${idx + 1}`;
      return `<button type="button" class="agy-pb-chip" data-pin-idx="${idx}" title="${escapeHtml(preview)}">#${idx + 1} ${escapeHtml(preview)}</button>`;
    }).join('') + '<button type="button" class="agy-pb-exp" data-pin-export="1" title="Xuất chỉ các lượt đã ghim ★ ra Markdown (.md)">⬇ Export ★</button>';
    bar.onclick = (e) => {
      const exp = e.target.closest('button[data-pin-export]');
      if (exp) {
        e.stopPropagation();
        exportConversationMarkdown(true);
        return;
      }
      const btn = e.target.closest('button[data-pin-idx]');
      if (!btn) return;
      const idx = Number(btn.dataset.pinIdx);
      const cards = Array.from(shell.querySelectorAll('[data-testid="agent-response"]'));
      flashElement(cards[idx] || shell.querySelectorAll('[data-testid="user-message"]')[idx]);
    };
  }

  function syncThinkingFeedback(shell, st) {
    const thinking = shell.dataset.agyThinking === '1';
    const now = Date.now();
    const aurora = document.getElementById(AURORA_ID);
    const comp = shell.querySelector('.surface-composer');
    syncPetMood(thinking);
    if (thinking) {
      // J1 + J5: Token-Reactive Soft Wave Core & Specular Composer Rim pulse
      if (st.jarvisMode) {
        const lastPulse = window.__AGY_STREAM_PULSE_TS__ || 0;
        if ((now - lastPulse) >= 85) {
          const cards = shell.querySelectorAll('[data-testid="agent-response"]');
          const lastCard = cards.length ? cards[cards.length - 1] : null;
          const curLen = lastCard ? lastCard.textContent.length : 0;
          const prevLen = window.__AGY_STREAM_PREV_LEN__ || 0;
          if (!window.__AGY_STREAM_START_LEN__) window.__AGY_STREAM_START_LEN__ = curLen;
          if (curLen !== prevLen) {
            window.__AGY_STREAM_PREV_LEN__ = curLen;
            window.__AGY_STREAM_PULSE_TS__ = now;
            const delta = Math.abs(curLen - prevLen);
            const amp = Math.min(1, 0.36 + Math.min(delta, 90) / 140);
            if (typeof window.__AGY_JARVIS_STREAM_PULSE__ === 'function') window.__AGY_JARVIS_STREAM_PULSE__(amp);
            if (comp) comp.style.setProperty('--agy-stream-glow', amp.toFixed(2));
          }
        }
      }
      if (!window.__AGY_THINK_START__) {
        window.__AGY_THINK_START__ = now;
        window.__AGY_STREAM_START_LEN__ = 0;
        const lastStartSfx = window.__AGY_LAST_START_SFX_TS__ || 0;
        if ((now - lastStartSfx) >= 1800 && st.bootSfx) {
          window.__AGY_LAST_START_SFX_TS__ = now;
          playStageSfx('task_start');
        }
      }
      if (aurora && st.thinkingGlow !== false) {
        if (window.__AGY_AURORA_DONE_T__) {
          clearTimeout(window.__AGY_AURORA_DONE_T__);
          window.__AGY_AURORA_DONE_T__ = 0;
        }
        aurora.classList.remove('agy-aurora-done');
        aurora.classList.add('agy-aurora-active');
      }
      if (typeof window.__AGY_SYNC_SCROLL_PILL__ === 'function') window.__AGY_SYNC_SCROLL_PILL__();
    } else if (window.__AGY_THINK_START__) {
      const dur = now - window.__AGY_THINK_START__;
      window.__AGY_THINK_START__ = 0;
      if (comp) comp.style.removeProperty('--agy-stream-glow');

      // J5: Discreet translucent J.A.R.V.I.S. processing telemetry pill at end of finished card
      if (st.jarvisMode && dur >= 900) {
        const cards = shell.querySelectorAll('[data-testid="agent-response"]');
        const lastCard = cards.length ? cards[cards.length - 1] : null;
        if (lastCard) {
          const chars = Math.max(0, (lastCard.textContent.length || 0) - (window.__AGY_STREAM_START_LEN__ || 0));
          const sec = (dur / 1000).toFixed(1);
          const tokRate = chars > 24 ? Math.max(8, Math.round((chars / 4) / Math.max(0.4, dur / 1000))) : 0;
          let tp = lastCard.querySelector(':scope > .agy-j-resp-telem');
          if (!tp) {
            tp = document.createElement('div');
            tp.className = 'agy-j-resp-telem';
            lastCard.appendChild(tp);
          }
          tp.textContent = tokRate > 0 ? `◈ ${sec}s · ~${tokRate} tok/s · JW-4C` : `◈ ${sec}s · JW-4C`;
        }
      }
      window.__AGY_STREAM_START_LEN__ = 0;

      if (aurora) {
        aurora.classList.remove('agy-aurora-active');
        if (dur >= 600 && st.thinkingGlow !== false) {
          aurora.classList.add('agy-aurora-done');
          if (window.__AGY_AURORA_DONE_T__) clearTimeout(window.__AGY_AURORA_DONE_T__);
          window.__AGY_AURORA_DONE_T__ = setTimeout(() => {
            window.__AGY_AURORA_DONE_T__ = 0;
            const el = document.getElementById(AURORA_ID);
            if (el) el.classList.remove('agy-aurora-done');
          }, 680);
        }
      }
      const sc = window.__AGY_CRAFT_SCROLLER__;
      if (sc && (sc.scrollHeight - sc.clientHeight - sc.scrollTop) > 180) {
        window.__AGY_UNREAD_DONE__ = true;
      }
      if (typeof window.__AGY_SYNC_SCROLL_PILL__ === 'function') window.__AGY_SYNC_SCROLL_PILL__();
      const lastChime = window.__AGY_LAST_CHIME_TS__ || 0;
      if (dur >= 1200 && (now - lastChime) >= 2500) {
        window.__AGY_LAST_CHIME_TS__ = now;
        if (st.bootSfx) playStageSfx('task_done');
        if (st.jarvisMode && dur >= 3000) playJarvisVoiceCue('done');
        notifyPetTaskDone(dur);
      }
    } else if (aurora && aurora.classList.contains('agy-aurora-active')) {
      aurora.classList.remove('agy-aurora-active');
      if (comp) comp.style.removeProperty('--agy-stream-glow');
    }
  }

  function syncAll() {
    const shell = findActiveShell();
    const st = getState();
    if (!shell) return;
    syncThinkingFeedback(shell, st);
    syncAmbientAudio(st);
    syncPomoInterval();
    if (document.hidden) return;
    const mainBody = getMainBody(shell);
    const now = Date.now();
    const curPath = location.pathname;
    const pathChanged = Boolean(window.__AGY_DOM_SCAN_PATH__ && window.__AGY_DOM_SCAN_PATH__ !== curPath);
    if (pathChanged) {
      if (window.__AGY_ACTIVE_ROW__ && !window.__AGY_ACTIVE_ROW__.isConnected) window.__AGY_ACTIVE_ROW__ = null;
      if (window.__AGY_CRAFT_SCROLLER__ && !window.__AGY_CRAFT_SCROLLER__.isConnected) window.__AGY_CRAFT_SCROLLER__ = null;
      if (window.__AGY_SIDEBAR_SCROLLER__ && !window.__AGY_SIDEBAR_SCROLLER__.isConnected) window.__AGY_SIDEBAR_SCROLLER__ = null;
      if (window.__AGY_MAIN_BODY__ && !window.__AGY_MAIN_BODY__.isConnected) window.__AGY_MAIN_BODY__ = null;
      // P23: Evict stale popovers & release closed one-shot modal modules on conversation switch
      removeSelToolbar();
      closePromptMenu();
      const staleTip = document.getElementById('agy-rp-tip');
      if (staleTip) staleTip.remove();
      window.__AGY_STREAM_START_LEN__ = 0;
      window.__AGY_STREAM_PREV_LEN__ = 0;
      if (window.__AGY_INSPECT_INST__ && !document.getElementById(WIDE_ID) && !document.getElementById(FINDER_ID) && !document.getElementById(LB_ID)) {
        window.__AGY_INSPECT_INST__ = null;
        if (typeof releaseOneShotModule === 'function') releaseOneShotModule('inspect');
      }
      if (!document.getElementById('agy-quick-palette') && typeof releaseOneShotModule === 'function') {
        releaseOneShotModule('palette');
      }
    }
    const needHeavyScan = !window.__AGY_DOM_SCAN_TS__ || pathChanged || (now - window.__AGY_DOM_SCAN_TS__) > 650;

    let msgCnt = window.__AGY_LAST_MSG_CNT__;
    if (mainBody && (needHeavyScan || msgCnt < 0)) {
      msgCnt = mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]').length;
    }
    const hasChat = msgCnt > 0;
    syncHidePromo(shell, Boolean(st.hidePromo));
    if (st.autoCalm) bindAutoCalm();
    else unbindAutoCalm();
    bindV10Interactions();
    bindShellDelegation(shell);
    bindSelectionToolbar();
    const craftOn = Boolean(st.uiCraft);
    const { accent } = getActiveAccent();
    ensureStyles(accent, craftOn);
    syncMicroHud(shell, Boolean(st.microHud));
    syncNormalSidebarTelemetry(shell, st);
    syncSidebarFilter(shell);
    syncComposerPet(shell, st.composerPet !== false);
    syncPromptPill(shell, Boolean(craftOn && !st.focusMode));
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
    syncHomeQuickPill(shell, onHomeNow, st);
    if (document.documentElement && document.documentElement.dataset.agyRedact === '1') {
      applyRedactions(shell);
    }
    const isRunningNow = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    const justFinished = Boolean(window.__AGY_PREV_RUNNING__ && !isRunningNow);
    window.__AGY_PREV_RUNNING__ = isRunningNow;
    const contentChanged = pathChanged || window.__AGY_DOM_SCAN_CNT__ !== msgCnt || justFinished || !window.__AGY_DOM_SCAN_TS__;
    if (contentChanged || (isRunningNow && needHeavyScan)) {
      window.__AGY_DOM_SCAN_TS__ = now;
      window.__AGY_DOM_SCAN_CNT__ = msgCnt;
      window.__AGY_DOM_SCAN_PATH__ = curPath;
      if (craftOn && contentChanged) {
        const runSecondaryCraft = () => {
          const sh = findActiveShell();
          if (!sh || document.hidden) return;
          syncZoomableImages(sh);
          syncResponseTocs(sh, isRunningNow);
          syncSemanticCallouts(sh, isRunningNow);
        };
        if (msgCnt >= 16 && typeof requestIdleCallback === 'function') {
          if (window.__AGY_IDLE_CRAFT_ID__) {
            if (typeof cancelIdleCallback === 'function') cancelIdleCallback(window.__AGY_IDLE_CRAFT_ID__);
            else clearTimeout(window.__AGY_IDLE_CRAFT_ID__);
          }
          window.__AGY_IDLE_CRAFT_ID__ = requestIdleCallback(() => {
            window.__AGY_IDLE_CRAFT_ID__ = 0;
            runSecondaryCraft();
          }, { timeout: 260 });
        } else {
          runSecondaryCraft();
        }
        // N1: Mark latest response for Reading Spotlight + P8: mark older turns for content-visibility: auto RAM/paint savings
        const resCards = shell.querySelectorAll('[data-testid="agent-response"]');
        const keepHotFrom = Math.max(0, resCards.length - 4);
        for (let ri = 0; ri < resCards.length; ri++) {
          const card = resCards[ri];
          const isLast = ri === resCards.length - 1;
          if (isLast) {
            if (card.dataset.agyLatest !== '1') card.dataset.agyLatest = '1';
          } else if (card.dataset.agyLatest) {
            delete card.dataset.agyLatest;
          }
          if (!isRunningNow && ri < keepHotFrom) {
            if (card.dataset.agyOldTurn !== '1') card.dataset.agyOldTurn = '1';
          } else if (card.dataset.agyOldTurn) {
            delete card.dataset.agyOldTurn;
          }
          // P21: Virtualized offscreen trim for deep-old turns (>12 from bottom) + lazy async offscreen media
          if (!isRunningNow && ri < resCards.length - 12) {
            if (card.dataset.agyDeepOld !== '1') {
              card.dataset.agyDeepOld = '1';
              card.querySelectorAll('img').forEach((im) => {
                if (im.loading !== 'lazy') im.loading = 'lazy';
                if (im.decoding !== 'async') im.decoding = 'async';
              });
            }
          } else if (card.dataset.agyDeepOld) {
            delete card.dataset.agyDeepOld;
          }
          // J13: Tactical Response Telemetry Header + 1-click Fold on J.A.R.V.I.S. AI responses (0 per-card listeners via P19)
          if (st.jarvisMode && (!isRunningNow || ri < resCards.length - 1)) {
            let rh = card.querySelector(':scope > .agy-j-resp-hdr');
            const words = Math.max(1, (card.textContent || '').trim().split(/\s+/).filter(Boolean).length);
            if (!rh) {
              rh = document.createElement('div');
              rh.className = 'agy-j-resp-hdr';
              const sCode = String(st.jarvisStyle || 'malibu').toUpperCase();
              const showFold = words >= 45 || card.scrollHeight > 220;
              rh.innerHTML = `<span class="agy-j-rh-meta"><span>◈ J.A.R.V.I.S.</span><span class="agy-j-rh-sec">// ${escapeHtml(sCode)}</span><span>· ${words}w</span></span>${showFold ? '<button type="button" class="agy-j-rh-fold" data-agy-act="jfold">Thu gọn</button>' : ''}`;
              card.insertBefore(rh, card.firstChild);
            }
          }
        }
        syncTurnBookmarks(shell);
      }
      syncCodeBlocks(shell, Boolean(st.codeTools));
      if (contentChanged) syncTableTools(shell, Boolean(st.codeTools));
    }
    syncConvMap(shell, Boolean(st.convMap), Boolean(st.focusMode));
  }

  function cleanup() {
    if (window.__AGY_CODE_SLICE_RAF__) {
      cancelAnimationFrame(window.__AGY_CODE_SLICE_RAF__);
      window.__AGY_CODE_SLICE_RAF__ = 0;
    }
    if (window.__AGY_IDLE_CRAFT_ID__) {
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(window.__AGY_IDLE_CRAFT_ID__);
      else clearTimeout(window.__AGY_IDLE_CRAFT_ID__);
      window.__AGY_IDLE_CRAFT_ID__ = 0;
    }
    if (window.__AGY_TOC_AC__) {
      try { window.__AGY_TOC_AC__.abort(); } catch (e) {}
      window.__AGY_TOC_AC__ = null;
    }
    window.__AGY_DOM_SCAN_TS__ = 0;
    window.__AGY_DOM_SCAN_CNT__ = -1;
    removePinBar();
    unwrapRedactions();
    if (document.documentElement) delete document.documentElement.dataset.agyRedact;
    unbindAutoCalm();
    unbindHomeParallax();
    closeSystemInspector();
    removeAmbientClock();
    removeMicroHud();
    removeComposerPet();
    syncPromptPill(null, false);
    syncHomeQuickPill(null, false, null);
    syncNormalSidebarTelemetry(null, null);
    const rpTip = document.getElementById('agy-rp-tip');
    if (rpTip) rpTip.remove();
    removeSelToolbar();
    if (window.__AGY_SEL_AC__) { try { window.__AGY_SEL_AC__.abort(); } catch (e) {} window.__AGY_SEL_AC__ = null; }
    document.querySelectorAll('[data-agy-delegated]').forEach((el) => delete el.dataset.agyDelegated);
    removePinBar();
    window.__AGY_INSPECT_INST__ = null;
    if (window.__AGY_TOOLS_INST__ && typeof window.__AGY_TOOLS_INST__.closeAll === 'function') {
      try { window.__AGY_TOOLS_INST__.closeAll(); } catch (e) {}
    }
    if (window.__AGY_AMBIENT_INST__ && typeof window.__AGY_AMBIENT_INST__.cleanupAll === 'function') {
      try { window.__AGY_AMBIENT_INST__.cleanupAll(); } catch (e) {}
    }
    window.__AGY_AMBIENT_INST__ = null;
    window.__AGY_SFX_BUS__ = null;
    teardownCraftDom();
    if (window.__AGY_SFX_IDLE_T__) {
      clearTimeout(window.__AGY_SFX_IDLE_T__);
      window.__AGY_SFX_IDLE_T__ = 0;
    }
    if (window.__AGY_SFX_CTX__) {
      try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
      window.__AGY_SFX_CTX__ = null;
    }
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
    if (document.documentElement) delete document.documentElement.dataset.agyCraft;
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
  window.__AGY_AUDIO_LEVEL__ = () => {
    const eng = window.__AGY_AMBIENT_AUDIO__;
    return (eng && typeof eng.getBassLevel === 'function') ? eng.getBassLevel() : 0;
  };
  window.__AGY_UPDATE_MICRO_HUD__ = updateMicroHud;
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
  window.__AGY_FOCUS_SB_FILTER__ = () => {
    const sh = findActiveShell();
    if (sh) syncSidebarFilter(sh);
    const inp = document.querySelector(`#${SB_FILTER_ID} input`);
    if (inp) { inp.focus(); inp.select(); return true; }
    return false;
  };
  window.__AGY_EXPORT_MD__ = exportConversationMarkdown;
  window.__AGY_EXPORT_CODE__ = exportCodeBundle;
  window.__AGY_TOGGLE_REDACT__ = toggleRedactMode;
  window.__AGY_TOGGLE_FILMSTRIP__ = toggleFilmstripBar;
  window.__AGY_SFX__ = playStageSfx;
  window.__AGY_JARVIS_VOICE_CUE__ = playJarvisVoiceCue;
  syncAll();
  if (window.__AGY_V10_AC__) {
    window.addEventListener('pointermove', (e) => {
      window.__AGY_LAST_PTR__ = { x: e.clientX, y: e.clientY };
    }, { passive: true, signal: window.__AGY_V10_AC__.signal });
  }
};
