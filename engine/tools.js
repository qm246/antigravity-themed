window.__AGY_LAZY_TOOLS__ = function(ctx) {
  const {
    getState,
    findActiveShell,
    escapeHtml,
    showQuickToast,
    applyTheme,
    cycleNextScene,
  } = ctx;

  const SCRATCH_ID = 'agy-scratch-drawer';
  const RADIAL_ID = 'agy-radial-menu';
  const SCRATCH_STORE_KEY = 'agy_scratch_v1';

  const DEFAULT_SCRATCH = [
    { id: 'sqli', title: 'SQLi Union / Auth Probe', tag: 'CTF', body: "' UNION SELECT NULL,version(),current_database()--" },
    { id: 'curl', title: 'Curl Full Headers + Redirects', tag: 'NET', body: 'curl -sSk -i -L -H "User-Agent: Mozilla/5.0" "$TARGET"' },
    { id: 'nvd', title: 'NVD CVE 2.0 Quick Query', tag: 'NCKH', body: 'https://services.nvd.nist.gov/rest/json/cves/2.0?keywordSearch=' },
    { id: 'walk', title: 'CTF Mode 2 · Guided Walkthrough', tag: 'PROMPT', body: 'Chế độ Mode 2 (Walkthrough): chỉ gợi ý từng bước tư duy, chưa đưa flag/payload ngay.' },
    { id: 'diff', title: 'Review Git Diff (Ngắn gọn)', tag: 'DEV', body: 'Review git diff hiện tại: tìm bug logic, edge-case hiệu năng và kiểm tra invariant bảo mật.' },
  ];

  function copyStr(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch(() => {});
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;left:-9999px;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    } catch (e) {}
    return Promise.resolve();
  }

  function playSfx(kind) {
    if (typeof window.__AGY_SFX__ === 'function') window.__AGY_SFX__(kind);
  }

  function loadScratchItems() {
    try {
      const raw = localStorage.getItem(SCRATCH_STORE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr.slice(0, 32);
      }
    } catch (e) {}
    return DEFAULT_SCRATCH.slice();
  }

  function saveScratchItems(list) {
    try { localStorage.setItem(SCRATCH_STORE_KEY, JSON.stringify(list.slice(0, 32))); } catch (e) {}
  }

  function insertIntoComposer(text) {
    const shell = findActiveShell();
    const box = shell && shell.querySelector('.surface-composer [contenteditable="true"], .surface-composer textarea');
    if (box) {
      box.focus();
      if (box.tagName === 'TEXTAREA') {
        const s = box.selectionStart || box.value.length;
        box.value = box.value.slice(0, s) + text + box.value.slice(box.selectionEnd || s);
        box.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        try { document.execCommand('insertText', false, text); } catch (e) { box.textContent += text; }
      }
      if (typeof showQuickToast === 'function') showQuickToast('⌘ Đã chèn vào khung chat ✓');
      return true;
    }
    copyStr(text);
    if (typeof showQuickToast === 'function') showQuickToast('⌘ Đã sao chép snippet ✓');
    return false;
  }

  function closeScratchDrawer() {
    if (window.__AGY_SCRATCH_AC__) {
      try { window.__AGY_SCRATCH_AC__.abort(); } catch (e) {}
      window.__AGY_SCRATCH_AC__ = null;
    }
    const el = document.getElementById(SCRATCH_ID);
    if (el) el.remove();
    if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
  }

  function closeRadialMenu() {
    if (window.__AGY_RADIAL_AC__) {
      try { window.__AGY_RADIAL_AC__.abort(); } catch (e) {}
      window.__AGY_RADIAL_AC__ = null;
    }
    const el = document.getElementById(RADIAL_ID);
    if (el) el.remove();
    if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
  }

  function toggleScratchDrawer() {
    if (document.getElementById(SCRATCH_ID)) {
      closeScratchDrawer();
      return;
    }
    closeRadialMenu();
    if (typeof window.__AGY_ENSURE_OVERLAYS_CSS__ === 'function') window.__AGY_ENSURE_OVERLAYS_CSS__();
    const drawer = document.createElement('aside');
    drawer.id = SCRATCH_ID;
    drawer.innerHTML = `
      <div class="agy-sd-hdr">
        <div><strong>Quick Scratch &amp; Payloads</strong><span>⌃⌥D · 1-click chèn vào khung chat</span></div>
        <button type="button" class="agy-sd-close" title="Đóng (Esc)">✕</button>
      </div>
      <div class="agy-sd-list"></div>
      <form class="agy-sd-add">
        <input class="agy-sd-in-title" type="text" placeholder="Tên snippet mới (vd: XSS Polyglot)" maxlength="44" required />
        <textarea class="agy-sd-in-body" rows="2" placeholder="Nội dung lệnh / payload / prompt..." required></textarea>
        <button type="submit" class="agy-sd-save">+ Lưu snippet</button>
      </form>
    `;
    const listEl = drawer.querySelector('.agy-sd-list');
    const renderList = () => {
      const items = loadScratchItems();
      listEl.innerHTML = items.map((it, idx) => `
        <div class="agy-sd-item" data-idx="${idx}">
          <div class="agy-sd-it-top">
            <span class="agy-sd-it-title">${escapeHtml(it.title)}</span>
            <span class="agy-sd-it-tag">${escapeHtml(it.tag || 'NOTE')}</span>
          </div>
          <pre class="agy-sd-it-code">${escapeHtml(it.body)}</pre>
          <div class="agy-sd-it-act">
            <button type="button" data-act="ins">Chèn vào chat</button>
            <button type="button" data-act="cp">Copy</button>
            <button type="button" data-act="del" title="Xóa">✕</button>
          </div>
        </div>
      `).join('');
    };
    renderList();

    const ac = new AbortController();
    window.__AGY_SCRATCH_AC__ = ac;
    drawer.querySelector('.agy-sd-close').addEventListener('click', closeScratchDrawer, { signal: ac.signal });
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const row = btn.closest('.agy-sd-item');
      const idx = Number(row && row.dataset.idx);
      const items = loadScratchItems();
      const it = items[idx];
      if (!it) return;
      const act = btn.dataset.act;
      if (act === 'ins') {
        insertIntoComposer(it.body);
        closeScratchDrawer();
      } else if (act === 'cp') {
        copyStr(it.body);
        btn.textContent = 'Copied ✓';
        setTimeout(() => { btn.textContent = 'Copy'; }, 950);
      } else if (act === 'del') {
        items.splice(idx, 1);
        saveScratchItems(items);
        renderList();
      }
    }, { signal: ac.signal });
    drawer.querySelector('.agy-sd-add').addEventListener('submit', (e) => {
      e.preventDefault();
      const tIn = drawer.querySelector('.agy-sd-in-title');
      const bIn = drawer.querySelector('.agy-sd-in-body');
      const title = (tIn.value || '').trim();
      const body = (bIn.value || '').trim();
      if (!title || !body) return;
      const items = loadScratchItems();
      items.unshift({ id: 'u_' + Date.now().toString(36), title, tag: 'USER', body });
      saveScratchItems(items);
      tIn.value = '';
      bIn.value = '';
      renderList();
      if (typeof showQuickToast === 'function') showQuickToast('⌘ Đã lưu snippet mới ✓');
    }, { signal: ac.signal });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeScratchDrawer(); }
    }, { capture: true, signal: ac.signal });

    document.body.appendChild(drawer);
    playSfx('skin');
  }

  function toggleRadialMenu() {
    if (document.getElementById(RADIAL_ID)) {
      closeRadialMenu();
      return;
    }
    closeScratchDrawer();
    if (typeof window.__AGY_ENSURE_OVERLAYS_CSS__ === 'function') window.__AGY_ENSURE_OVERLAYS_CSS__();
    const st = getState();
    const isJ = Boolean(st.jarvisMode);
    const ptr = window.__AGY_LAST_PTR__ || { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const cx = Math.max(150, Math.min(window.innerWidth - 150, ptr.x || window.innerWidth * 0.5));
    const cy = Math.max(150, Math.min(window.innerHeight - 150, ptr.y || window.innerHeight * 0.5));

    const actions = [
      { id: 'jarvis', icon: '◈', lbl: isJ ? 'Tắt J.A.R.V.I.S.' : 'Bật J.A.R.V.I.S.' },
      { id: 'skin', icon: '✦', lbl: isJ ? 'Đổi Skin HUD' : 'Đổi cảnh nền' },
      { id: 'core', icon: '◎', lbl: isJ ? 'Core JW-4C/4A' : (st.videoPaused ? 'Phát video' : 'Tạm dừng nền') },
      { id: 'scratch', icon: '⌘', lbl: 'Scratch ⌃⌥D' },
      { id: 'pomo', icon: '⏱', lbl: 'Pomodoro' },
      { id: 'sfx', icon: '♪', lbl: st.bootSfx !== false ? 'Tắt SFX' : 'Bật SFX' },
    ];

    const root = document.createElement('div');
    root.id = RADIAL_ID;
    root.innerHTML = `<div class="agy-rad-hub" style="left:${Math.round(cx)}px;top:${Math.round(cy)}px;">
      <div class="agy-rad-center"><span>${isJ ? 'J.A.R.V.I.S.' : 'STUDIO'}</span><b>⌃⌥Space</b></div>
      ${actions.map((a, i) => {
        const ang = (-Math.PI / 2) + (i / actions.length) * Math.PI * 2;
        const x = Math.round(Math.cos(ang) * 96);
        const y = Math.round(Math.sin(ang) * 96);
        return `<button type="button" class="agy-rad-item" data-rad="${a.id}" style="--rx:${x}px;--ry:${y}px;"><i>${a.icon}</i><span>${a.lbl}</span></button>`;
      }).join('')}
    </div>`;

    const ac = new AbortController();
    window.__AGY_RADIAL_AC__ = ac;
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-rad]');
      closeRadialMenu();
      if (!btn) return;
      const act = btn.dataset.rad;
      if (act === 'jarvis') {
        const next = !getState().jarvisMode;
        applyTheme({ jarvisMode: next }, { crossfade: true });
        if (typeof showQuickToast === 'function') showQuickToast(next ? '◈ J.A.R.V.I.S. Mode: BẬT' : '◈ J.A.R.V.I.S. Mode: TẮT');
      } else if (act === 'skin') {
        if (getState().jarvisMode && typeof window.__AGY_JARVIS_CYCLE_SKIN__ === 'function') window.__AGY_JARVIS_CYCLE_SKIN__();
        else if (typeof cycleNextScene === 'function') cycleNextScene(1, true);
      } else if (act === 'core') {
        if (getState().jarvisMode && typeof window.__AGY_JARVIS_TOGGLE_CORE__ === 'function') window.__AGY_JARVIS_TOGGLE_CORE__();
        else applyTheme({ videoPaused: !getState().videoPaused });
      } else if (act === 'scratch') {
        toggleScratchDrawer();
      } else if (act === 'pomo') {
        if (typeof window.__AGY_POMO_TOGGLE__ === 'function') window.__AGY_POMO_TOGGLE__();
      } else if (act === 'sfx') {
        const nextSfx = getState().bootSfx === false;
        applyTheme({ bootSfx: nextSfx });
        if (typeof showQuickToast === 'function') showQuickToast(nextSfx ? '♪ Âm thanh tương tác: BẬT' : '♪ Âm thanh tương tác: TẮT');
      }
    }, { signal: ac.signal });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRadialMenu(); }
    }, { capture: true, signal: ac.signal });

    document.body.appendChild(root);
    playSfx('skin');
  }

  return { toggleScratchDrawer, toggleRadialMenu, closeAll: () => { closeScratchDrawer(); closeRadialMenu(); } };
};
