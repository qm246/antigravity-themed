window.__AGY_LAZY_READER__ = function(ctx) {
  const {
    THEMES,
    DEFAULT_THEME_KEY,
    resolveUiTheme,
    getState,
    findActiveShell,
    escapeHtml,
  } = ctx;

  const STYLE_ID = 'agy-reader-styles';
  const MAP_ID = 'agy-conv-map';
  const TIP_ID = 'agy-conv-map-tip';

  function ensureStyles(accent) {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.dataset.accent === accent) return;
    el.dataset.accent = accent;
    el.textContent = `
      .agy-shell [data-testid="agent-response"] pre[data-agy-code-ready="1"] {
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
      .agy-shell [data-testid="agent-response"] pre:hover > .agy-code-bar,
      .agy-shell [data-testid="agent-response"] pre.agy-code-collapsed > .agy-code-bar,
      .agy-shell [data-testid="agent-response"] pre.agy-code-wrap > .agy-code-bar {
        opacity: 0.94;
        pointer-events: auto;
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
      .agy-shell [data-testid="agent-response"] pre.agy-code-wrap,
      .agy-shell [data-testid="agent-response"] pre.agy-code-wrap code {
        white-space: pre-wrap !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
      }
      .agy-shell [data-testid="agent-response"] pre.agy-code-collapsed {
        max-height: 224px !important;
        overflow: hidden !important;
      }
      .agy-shell [data-testid="agent-response"] pre.agy-code-collapsed::after {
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
        opacity: 0.26;
        transition: opacity 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        user-select: none;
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
        background: rgba(203, 213, 225, 0.45);
        transition: width 0.14s ease, background 0.14s ease;
      }
      #${MAP_ID} .agy-map-dot:hover::before {
        width: 12px;
        background: ${accent};
      }
      #${TIP_ID} {
        position: fixed;
        z-index: 41;
        max-width: 260px;
        padding: 5px 10px;
        border-radius: 8px;
        background: rgba(7, 9, 15, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #e2e8f0;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 11.5px;
        line-height: 1.35;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.72);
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
    `;
  }

  function syncCodeBlocks(shell, enabled) {
    const pres = shell.querySelectorAll('[data-testid="agent-response"] pre');
    if (!enabled) {
      pres.forEach((pre) => {
        const bar = pre.querySelector(':scope > .agy-code-bar');
        if (bar) bar.remove();
        pre.classList.remove('agy-code-wrap', 'agy-code-collapsed');
        delete pre.dataset.agyCodeReady;
      });
      return;
    }
    const isRunning = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    pres.forEach((pre) => {
      const text = (pre.textContent || '');
      const lineCount = text ? text.split('\n').length : 0;
      const isLong = !isRunning && (lineCount >= 26 || pre.scrollHeight > 440);
      let bar = pre.querySelector(':scope > .agy-code-bar');
      if (!bar) {
        pre.dataset.agyCodeReady = '1';
        bar = document.createElement('div');
        bar.className = 'agy-code-bar';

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

      let foldBtn = bar.querySelector('.agy-code-fold-btn');
      if (isLong && !foldBtn) {
        foldBtn = document.createElement('button');
        foldBtn.type = 'button';
        foldBtn.className = 'agy-code-pill agy-code-fold-btn';
        const syncLbl = () => {
          const collapsed = pre.classList.contains('agy-code-collapsed');
          const curLines = Math.max(1, (pre.textContent || '').split('\n').length);
          foldBtn.textContent = collapsed ? `Mở (${curLines}L)` : `Gọn (${curLines}L)`;
          foldBtn.classList.toggle('active', collapsed);
        };
        foldBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          pre.classList.toggle('agy-code-collapsed');
          syncLbl();
        });
        syncLbl();
        bar.insertBefore(foldBtn, bar.firstChild);
      }
    });
  }

  function removeConvMap() {
    const m = document.getElementById(MAP_ID);
    if (m) m.remove();
    const t = document.getElementById(TIP_ID);
    if (t) t.remove();
    window.__AGY_MAP_SIG__ = '';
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
    const maxItems = 24;
    const offset = msgs.length > maxItems ? msgs.length - maxItems : 0;
    const slice = msgs.slice(offset);
    const sig = `${msgs.length}|${slice.map((m) => (m.textContent || '').trim().slice(0, 18)).join('~')}`;
    if (window.__AGY_MAP_SIG__ === sig && document.getElementById(MAP_ID)) return;
    window.__AGY_MAP_SIG__ = sig;

    let rail = document.getElementById(MAP_ID);
    if (!rail) {
      rail = document.createElement('nav');
      rail.id = MAP_ID;
      rail.setAttribute('aria-label', 'Conversation Map');
      document.body.appendChild(rail);
    }
    let tip = document.getElementById(TIP_ID);
    if (!tip) {
      tip = document.createElement('div');
      tip.id = TIP_ID;
      document.body.appendChild(tip);
    }

    const html = [
      '<button type="button" class="agy-map-nav" data-nav="top" title="Lên đầu cuộc trò chuyện">↑</button>',
      ...slice.map((m, idx) => {
        const num = offset + idx + 1;
        const preview = (m.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 68) || `Câu hỏi #${num}`;
        return `<button type="button" class="agy-map-dot" data-m-idx="${offset + idx}" data-tip="#${num} · ${escapeHtml(preview)}"></button>`;
      }),
      '<button type="button" class="agy-map-nav" data-nav="bottom" title="Xuống cuối cuộc trò chuyện">↓</button>',
    ].join('');
    rail.innerHTML = html;

    const hideTip = () => { tip.style.display = 'none'; };
    rail.onmouseleave = hideTip;

    rail.querySelectorAll('.agy-map-nav').forEach((btn) => {
      btn.addEventListener('click', () => {
        const curMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
        const target = btn.dataset.nav === 'top'
          ? curMsgs[0]
          : (shell.querySelector('[data-testid="agent-response"]:last-of-type') || curMsgs[curMsgs.length - 1]);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: btn.dataset.nav === 'top' ? 'start' : 'end' });
      });
    });

    rail.querySelectorAll('.agy-map-dot').forEach((dot) => {
      dot.addEventListener('mouseenter', () => {
        const rect = dot.getBoundingClientRect();
        tip.textContent = dot.dataset.tip || '';
        tip.style.display = 'block';
        tip.style.right = `${Math.max(36, window.innerWidth - rect.left + 10)}px`;
        tip.style.top = `${Math.max(12, Math.min(window.innerHeight - 40, rect.top - 10))}px`;
      });
      dot.addEventListener('mouseleave', hideTip);
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.dataset.mIdx || '0', 10);
        const curMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
        const target = curMsgs[idx];
        if (!target) return;
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('agy-jump-flash');
        void target.offsetWidth;
        target.classList.add('agy-jump-flash');
      });
    });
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
    if (!st.codeTools && !st.convMap) {
      removeConvMap();
      syncCodeBlocks(shell, false);
      return;
    }
    const baseTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const uiTh = resolveUiTheme(baseTh, st);
    ensureStyles(uiTh.primary || '#94a3b8');
    syncCodeBlocks(shell, Boolean(st.codeTools));
    syncConvMap(shell, Boolean(st.convMap), Boolean(st.focusMode));
  }

  function cleanup() {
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
  syncAll();
};
