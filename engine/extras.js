window.__AGY_LAZY_EXTRAS__ = function(helpers) {
  const {
    findActiveShell,
    getState,
    applyTheme,
    getActiveAccent,
    escapeHtml,
    copyText,
    recordCopyRing,
    insertTextIntoComposer,
    playStageSfx,
    showQuickToast,
    ensureStyles,
    STYLE_ID,
    getMediaLibrary,
    deriveMediaName,
    isSameMediaUrl,
    canonicalMediaKey,
    extractProfileSnapshot,
    resolveMediaUrl,
    SCRATCH_STORE_KEY,
    releaseOneShotModule,
  } = helpers;

  const FILMSTRIP_ID = 'agy-filmstrip-bar';
  const PROMPT_MENU_ID = 'agy-prompt-menu';
  const PROMPT_STORE_KEY = 'agy_prompt_templates_v1';
  const SEL_TB_ID = 'agy-sel-toolbar';
  const CYBER_PEEK_ID = 'agy-cyber-peek-pop';
  const REDACT_RE = /(?:eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*|Bearer\s+[A-Za-z0-9._~+/-]{14,}=*|\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{18,}|AKIA[0-9A-Z]{16})\b|\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b|\/Users\/[A-Za-z0-9._-]+)/g;
  const DEFAULT_PROMPTS = [
    { label: '⚡ Review code ngắn gọn', text: 'Review ngắn gọn đoạn code này: chỉ ra bug, lỗ hổng bảo mật và cách tối ưu gọn nhất.' },
    { label: '🛡 Phân tích Web / OWASP 2025', text: 'Phân tích nguyên nhân gốc lỗ hổng theo chuẩn OWASP Top 10 (2025), cơ chế bypass filter và hướng vá.' },
    { label: '🐍 Viết Python PoC sạch', text: 'Viết script Python PoC sạch, tối ưu (dùng requests/pwntools) và giải thích rõ từng bước payload.' },
    { label: '🧭 Walkthrough CTF từng bước', text: 'Hướng dẫn từng bước (Walkthrough / Guided mode) — đưa gợi ý tư duy, chưa đi thẳng vào flag ngay.' },
    { label: '🚀 Tối ưu hiệu năng & RAM', text: 'Kiểm tra bottleneck hiệu năng & RAM, đo số liệu trước/sau và đề xuất phương án tối ưu ít thay đổi nhất.' }
  ];

  // P33: Auto-release lazy extras 8s after all on-demand tools close & Redact Mode is off
  function scheduleExtrasGc() {
    if (window.__AGY_EXTRAS_GC_T__) clearTimeout(window.__AGY_EXTRAS_GC_T__);
    window.__AGY_EXTRAS_GC_T__ = setTimeout(() => {
      window.__AGY_EXTRAS_GC_T__ = 0;
      const redactOn = document.documentElement && document.documentElement.dataset.agyRedact === '1';
      if (redactOn || document.getElementById(FILMSTRIP_ID) || document.getElementById(PROMPT_MENU_ID) || document.getElementById(SEL_TB_ID) || document.getElementById(CYBER_PEEK_ID)) return;
      window.__AGY_EXTRAS_INST__ = null;
      if (typeof releaseOneShotModule === 'function') releaseOneShotModule('extras');
    }, 8000);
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
    scheduleExtrasGc();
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
      scheduleExtrasGc();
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
    bar.innerHTML = `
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
      scheduleExtrasGc();
    }
    return next;
  }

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
    scheduleExtrasGc();
  }

  function openPromptMenu(shell, anchorBtn) {
    if (document.getElementById(PROMPT_MENU_ID)) {
      closePromptMenu();
      return;
    }
    const btnAnchor = anchorBtn || document.getElementById('agy-prompt-pill');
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
    if (btnAnchor) {
      const r = btnAnchor.getBoundingClientRect();
      menu.style.left = `${Math.max(14, Math.min(window.innerWidth - 310, Math.round(r.left)))}px`;
      menu.style.bottom = `${Math.max(52, Math.round(window.innerHeight - r.top + 8))}px`;
    } else {
      menu.style.left = '24px';
      menu.style.bottom = '72px';
    }
    document.body.appendChild(menu);
    const ac = new AbortController();
    window.__AGY_PROMPT_AC__ = ac;
    setTimeout(() => {
      if (!window.__AGY_PROMPT_AC__) return;
      document.addEventListener('pointerdown', (ev) => {
        if (!menu.contains(ev.target) && (!btnAnchor || !btnAnchor.contains(ev.target))) closePromptMenu();
      }, { capture: true, signal: ac.signal });
      window.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') { ev.preventDefault(); closePromptMenu(); }
      }, { capture: true, signal: ac.signal });
    }, 0);
  }

  function decodeB64UrlBytes(str) {
    let b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function formatEpochPair(sec) {
    const d = new Date(sec * 1000);
    if (!Number.isFinite(d.getTime())) return '';
    return `${d.toISOString()} (${d.toLocaleString('vi-VN', { hour12: false })})`;
  }

  function detectCyberToken(rawTxt) {
    const s = String(rawTxt || '').trim().replace(/^Bearer\s+/i, '');
    if (!s || s.length > 4000) return null;

    const jwtM = s.match(/^([A-Za-z0-9_-]{8,})\.([A-Za-z0-9_-]{8,})\.([A-Za-z0-9_-]*)$/);
    if (jwtM) {
      try {
        const dec = new TextDecoder('utf-8', { fatal: false });
        const hdr = JSON.parse(dec.decode(decodeB64UrlBytes(jwtM[1])));
        const pay = JSON.parse(dec.decode(decodeB64UrlBytes(jwtM[2])));
        const claims = [];
        ['iat', 'nbf', 'exp'].forEach((k) => {
          if (typeof pay[k] === 'number' && pay[k] > 946684800 && pay[k] < 4102444800) {
            claims.push(`${k}: ${formatEpochPair(pay[k])}`);
          }
        });
        const out = [
          '// HEADER',
          JSON.stringify(hdr, null, 2),
          '',
          '// PAYLOAD',
          JSON.stringify(pay, null, 2),
          ...(claims.length ? ['', '// TIMESTAMPS', ...claims] : [])
        ].join('\n');
        return { kind: 'JWT', badge: 'JWT', decoded: out };
      } catch (e) {}
    }

    if (/^\d{10}(?:\.\d{1,6})?$/.test(s)) {
      const sec = parseFloat(s);
      if (sec >= 946684800 && sec <= 4102444800) {
        return { kind: 'Epoch', badge: 'EPOCH', decoded: `Seconds: ${sec}\nUTC/Local: ${formatEpochPair(sec)}` };
      }
    }
    if (/^\d{13}$/.test(s)) {
      const ms = Number(s);
      if (ms >= 946684800000 && ms <= 4102444800000) {
        return { kind: 'Epoch', badge: 'EPOCH ms', decoded: `Millis: ${ms}\nUTC/Local: ${formatEpochPair(ms / 1000)}` };
      }
    }

    const hexNorm = s.replace(/^0x/i, '').replace(/[\s:]+/g, '');
    if (hexNorm.length >= 6 && hexNorm.length % 2 === 0 && /^[0-9a-fA-F]+$/.test(hexNorm) && !/^\d+$/.test(hexNorm)) {
      try {
        const bytes = new Uint8Array(hexNorm.length / 2);
        let printCnt = 0;
        for (let i = 0; i < bytes.length; i++) {
          const b = parseInt(hexNorm.slice(i * 2, i * 2 + 2), 16);
          bytes[i] = b;
          if ((b >= 32 && b <= 126) || b === 9 || b === 10 || b === 13) printCnt++;
        }
        const utf8 = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
        const lines = [`Bytes (${bytes.length}): ${hexNorm.toUpperCase()}`];
        if (bytes.length <= 8) lines.push(`Uint64 BE: ${BigInt('0x' + hexNorm).toString()}`);
        if (printCnt / bytes.length >= 0.75) lines.push(`ASCII/UTF-8:\n${utf8}`);
        return { kind: 'Hex', badge: 'HEX', decoded: lines.join('\n') };
      } catch (e) {}
    }

    if (s.length >= 8 && /^[A-Za-z0-9+/_-]+={0,2}$/.test(s) && !/^[a-z]+$/i.test(s)) {
      try {
        const bytes = decodeB64UrlBytes(s);
        if (bytes.length >= 3) {
          const utf8 = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
          let printCnt = 0;
          for (let i = 0; i < utf8.length; i++) {
            const c = utf8.charCodeAt(i);
            if ((c >= 32 && c <= 126) || c === 9 || c === 10 || c === 13 || c >= 160) printCnt++;
          }
          const isJson = (utf8.startsWith('{') || utf8.startsWith('[')) && (() => { try { JSON.parse(utf8); return true; } catch (_) { return false; } })();
          const hasB64Cue = /[+/=_-]/.test(s) || /\d/.test(s) || isJson;
          if (hasB64Cue && utf8.length > 0 && printCnt / utf8.length >= 0.85) {
            let pretty = utf8;
            if (isJson) {
              try { pretty = JSON.stringify(JSON.parse(utf8), null, 2); } catch (_) {}
            }
            const hexPreview = Array.from(bytes.slice(0, 24)).map((b) => b.toString(16).padStart(2, '0')).join(' ') + (bytes.length > 24 ? ' …' : '');
            return { kind: 'Base64', badge: 'BASE64', decoded: `${pretty}\n\n[Bytes: ${bytes.length} · Hex: ${hexPreview}]` };
          }
        }
      } catch (e) {}
    }
    return null;
  }

  function closeCyberPeek() {
    if (window.__AGY_CYBER_AC__) {
      try { window.__AGY_CYBER_AC__.abort(); } catch (e) {}
      window.__AGY_CYBER_AC__ = null;
    }
    const pop = document.getElementById(CYBER_PEEK_ID);
    if (pop) pop.remove();
    if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
    scheduleExtrasGc();
  }

  function openCyberPeek(cyber, rect) {
    if (!cyber || !document.body) return;
    closeCyberPeek();
    if (typeof window.__AGY_ENSURE_OVERLAYS_CSS__ === 'function') window.__AGY_ENSURE_OVERLAYS_CSS__();
    const pop = document.createElement('div');
    pop.id = CYBER_PEEK_ID;
    pop.innerHTML = `
      <div class="agy-cp-hdr">
        <span class="agy-cp-title"><span class="agy-cp-badge">${escapeHtml(cyber.badge)}</span> Cyber-Peek Offline</span>
        <span class="agy-cp-acts">
          <button type="button" class="agy-cp-btn" data-cp="copy">Copy Decoded</button>
          <button type="button" class="agy-cp-btn" data-cp="close" aria-label="Đóng">✕</button>
        </span>
      </div>
      <pre class="agy-cp-pre"></pre>
    `;
    const pre = pop.querySelector('.agy-cp-pre');
    if (pre) pre.textContent = cyber.decoded;
    pop.addEventListener('click', (ev) => {
      const b = ev.target && ev.target.closest ? ev.target.closest('[data-cp]') : null;
      if (!b) return;
      ev.stopPropagation();
      if (b.dataset.cp === 'close') {
        closeCyberPeek();
      } else if (b.dataset.cp === 'copy') {
        if (typeof recordCopyRing === 'function') recordCopyRing(cyber.decoded, cyber.badge);
        copyText(cyber.decoded).then(() => {
          b.textContent = '✓ Copied';
          if (typeof showQuickToast === 'function') showQuickToast(`🛡 Đã copy kết quả ${cyber.badge}`);
          setTimeout(() => { if (b.isConnected) b.textContent = 'Copy Decoded'; }, 1000);
        });
      }
    });
    const popW = Math.min(460, window.innerWidth - 28);
    const leftPx = Math.max(14, Math.min(window.innerWidth - popW - 14, Math.round((rect?.left || 40) + (rect?.width || 0) * 0.5 - popW * 0.5)));
    const topPx = rect && rect.bottom + 240 < window.innerHeight
      ? Math.round(rect.bottom + 8)
      : Math.max(44, Math.round((rect?.top || 120) - 220));
    pop.style.left = `${leftPx}px`;
    pop.style.top = `${topPx}px`;
    document.body.appendChild(pop);

    const ac = new AbortController();
    window.__AGY_CYBER_AC__ = ac;
    setTimeout(() => {
      if (!window.__AGY_CYBER_AC__) return;
      document.addEventListener('pointerdown', (ev) => {
        if (!pop.contains(ev.target)) closeCyberPeek();
      }, { capture: true, signal: ac.signal });
      window.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') { ev.preventDefault(); closeCyberPeek(); }
      }, { capture: true, signal: ac.signal });
    }, 0);
  }

  let selCyberMatch = null;
  let selCyberRect = null;

  function removeSelToolbar() {
    const el = document.getElementById(SEL_TB_ID);
    if (el) el.remove();
    scheduleExtrasGc();
  }

  function showSelectionToolbar(txt, rect) {
    if (!txt || !rect) return;
    const cyber = detectCyberToken(txt);
    selCyberMatch = cyber;
    selCyberRect = rect;
    let tb = document.getElementById(SEL_TB_ID);
    if (!tb) {
      tb = document.createElement('div');
      tb.id = SEL_TB_ID;
      tb.innerHTML = `
        <button type="button" data-sel="copy">📋 Copy</button>
        <button type="button" data-sel="quote">💬 Trích dẫn</button>
        <button type="button" data-sel="scratch">📌 Scratchpad</button>
        <button type="button" data-sel="decode" class="agy-sel-decode" style="display:none;">🛡 Decode</button>
      `;
      tb.addEventListener('mousedown', (ev) => ev.preventDefault());
      tb.addEventListener('click', (ev) => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-sel]') : null;
        if (!b) return;
        ev.stopPropagation();
        const curTxt = String(tb.dataset.selText || '').trim();
        const act = b.dataset.sel;
        const cyberSnap = selCyberMatch;
        const rectSnap = selCyberRect;
        removeSelToolbar();
        if (!curTxt) return;
        if (act === 'decode' && cyberSnap) {
          if (typeof playStageSfx === 'function') playStageSfx('skin');
          openCyberPeek(cyberSnap, rectSnap);
        } else if (act === 'copy') {
          if (typeof recordCopyRing === 'function') recordCopyRing(curTxt, 'CLIP');
          copyText(curTxt).then(() => { if (typeof showQuickToast === 'function') showQuickToast('📋 Đã copy trích đoạn'); });
        } else if (act === 'quote') {
          const quoted = curTxt.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n';
          insertTextIntoComposer(findActiveShell(), quoted);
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
    const decBtn = tb.querySelector('[data-sel="decode"]');
    if (decBtn) {
      if (cyber) {
        decBtn.style.display = 'inline-flex';
        decBtn.textContent = `🛡 ${cyber.kind}`;
      } else {
        decBtn.style.display = 'none';
      }
    }
    tb.dataset.selText = txt;
    const tbW = cyber ? 332 : 248;
    const topPx = Math.max(44, Math.round(rect.top - 40));
    const leftPx = Math.max(14, Math.min(window.innerWidth - tbW - 14, Math.round(rect.left + rect.width * 0.5 - tbW * 0.5)));
    tb.style.top = `${topPx}px`;
    tb.style.left = `${leftPx}px`;
  }

  return {
    toggleFilmstripBar,
    closeFilmstripBar,
    applyRedactions,
    unwrapRedactions,
    toggleRedactMode,
    openPromptMenu,
    closePromptMenu,
    showSelectionToolbar,
    removeSelToolbar,
    closeCyberPeek,
  };
};
