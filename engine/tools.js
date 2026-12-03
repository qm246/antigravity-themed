window.__AGY_LAZY_TOOLS__ = function(ctx) {
  const {
    getState,
    findActiveShell,
    escapeHtml,
    showQuickToast,
  } = ctx;

  const SCRATCH_ID = 'agy-scratch-drawer';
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

  function toggleScratchDrawer() {
    if (document.getElementById(SCRATCH_ID)) {
      closeScratchDrawer();
      return;
    }
    if (typeof window.__AGY_ENSURE_OVERLAYS_CSS__ === 'function') window.__AGY_ENSURE_OVERLAYS_CSS__();
    const drawer = document.createElement('aside');
    drawer.id = SCRATCH_ID;
    drawer.innerHTML = `
      <div class="agy-sd-hdr">
        <div><strong>Quick Scratch &amp; Payloads</strong><span>⌃⌥D · 1-click chèn vào khung chat</span></div>
        <button type="button" class="agy-sd-close" title="Đóng (Esc)">✕</button>
      </div>
      <div class="agy-sd-tabs">
        <button type="button" class="agy-sd-tab is-active" data-tab="snippets">Snippets</button>
        <button type="button" class="agy-sd-tab" data-tab="recent">Copy gần đây</button>
      </div>
      <div class="agy-sd-list"></div>
      <form class="agy-sd-add">
        <input class="agy-sd-in-title" type="text" placeholder="Tên snippet mới (vd: XSS Polyglot)" maxlength="44" required />
        <textarea class="agy-sd-in-body" rows="2" placeholder="Nội dung lệnh / payload / prompt..." required></textarea>
        <button type="submit" class="agy-sd-save">+ Lưu snippet</button>
      </form>
    `;
    const listEl = drawer.querySelector('.agy-sd-list');
    const addForm = drawer.querySelector('.agy-sd-add');
    const tabBtns = drawer.querySelectorAll('.agy-sd-tab[data-tab]');
    let activeTab = 'snippets';
    const renderList = () => {
      const items = loadScratchItems();
      const ring = Array.isArray(window.__AGY_COPY_RING__) ? window.__AGY_COPY_RING__ : [];
      tabBtns.forEach((b) => {
        const t = b.dataset.tab;
        b.classList.toggle('is-active', t === activeTab);
        b.textContent = t === 'snippets' ? `Snippets (${items.length})` : `Copy gần đây (${ring.length})`;
      });
      if (addForm) addForm.style.display = activeTab === 'snippets' ? 'flex' : 'none';
      if (activeTab === 'recent') {
        if (!ring.length) {
          listEl.innerHTML = '<div class="agy-sd-empty">Chưa có đoạn code/lệnh nào được copy trong phiên này.<br/>Bấm Copy / $ Copy / + Clean trên khung code để lưu tự động.</div>';
          return;
        }
        listEl.innerHTML = ring.map((it, idx) => `
          <div class="agy-sd-item" data-ridx="${idx}">
            <div class="agy-sd-it-top">
              <span class="agy-sd-it-meta"><span class="agy-sd-it-tag">${escapeHtml(it.tag || 'CODE')}</span><span class="agy-sd-it-time">${escapeHtml(it.time || '')}</span></span>
            </div>
            <pre class="agy-sd-it-code">${escapeHtml(it.text)}</pre>
            <div class="agy-sd-it-act">
              <button type="button" data-ract="ins">Chèn vào chat</button>
              <button type="button" data-ract="cp">Copy</button>
              <button type="button" data-ract="save" title="Lưu vĩnh viễn vào Snippets">+ Lưu</button>
            </div>
          </div>
        `).join('');
        return;
      }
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
    tabBtns.forEach((b) => {
      b.addEventListener('click', () => {
        activeTab = b.dataset.tab === 'recent' ? 'recent' : 'snippets';
        renderList();
      }, { signal: ac.signal });
    });
    listEl.addEventListener('click', (e) => {
      const rBtn = e.target.closest('button[data-ract]');
      if (rBtn) {
        const row = rBtn.closest('.agy-sd-item');
        const rIdx = Number(row && row.dataset.ridx);
        const ring = Array.isArray(window.__AGY_COPY_RING__) ? window.__AGY_COPY_RING__ : [];
        const entry = ring[rIdx];
        if (!entry) return;
        const rAct = rBtn.dataset.ract;
        if (rAct === 'ins') {
          insertIntoComposer(entry.text);
          closeScratchDrawer();
        } else if (rAct === 'cp') {
          copyStr(entry.text);
          rBtn.textContent = 'Copied ✓';
          setTimeout(() => { rBtn.textContent = 'Copy'; }, 950);
        } else if (rAct === 'save') {
          const items = loadScratchItems();
          const firstLine = entry.text.split('\n')[0].trim().slice(0, 32) || 'Copied Snippet';
          items.unshift({ id: 'c_' + Date.now().toString(36), title: firstLine, tag: entry.tag || 'CODE', body: entry.text });
          saveScratchItems(items);
          renderList();
          if (typeof showQuickToast === 'function') showQuickToast('⌘ Đã lưu vào Snippets ✓');
        }
        return;
      }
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

  return { toggleScratchDrawer, closeAll: () => { closeScratchDrawer(); } };
};
