window.__AGY_LAZY_PALETTE__ = function(ctx, mode = 'palette') {
  const {
    THEMES,
    DEFAULT_THEME_KEY,
    resolveUiTheme,
    getState,
    applyTheme,
    getMediaLibrary,
    canonicalMediaKey,
    extractProfileSnapshot,
    showQuickToast,
    escapeHtml,
    cycleNextScene,
    mountBootSequence,
    openCustomThemeModal,
    loadLazyModule,
  } = ctx;

  // U1: Keyboard Shortcut Cheat Sheet Overlay (⌃⌥/, lazy-loaded via palette.js, 0 KB when closed)
  const SHEET_ID = 'agy-shortcut-sheet-backdrop';
  function openShortcutCheatSheet() {
    const prevSheet = document.getElementById(SHEET_ID);
    if (prevSheet) {
      if (typeof window.__AGY_SHORTCUTS_CLOSE__ === 'function') window.__AGY_SHORTCUTS_CLOSE__();
      else prevSheet.remove();
      return;
    }
    const prevPal = document.getElementById('agy-quick-palette-backdrop');
    if (prevPal) {
      if (typeof window.__AGY_PALETTE_CLOSE__ === 'function') window.__AGY_PALETTE_CLOSE__();
      else prevPal.remove();
    }
    const stS = getState();
    const isJ = Boolean(stS.jarvisMode);
    const baseS = THEMES[stS.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const uiS = resolveUiTheme(baseS, stS);
    const acc = isJ ? 'var(--agy-j-accent, #38bdf8)' : (uiS.primary || '#94a3b8');
    const secAcc = isJ ? 'var(--agy-j-sec, #ffb800)' : acc;
    const topBar = isJ
      ? 'linear-gradient(90deg, var(--agy-j-accent, #00e5ff), var(--agy-j-sec, #ffb800), var(--agy-j-hi, #ffffff))'
      : `linear-gradient(90deg, transparent, ${acc}, transparent)`;

    const groups = [
      {
        title: 'GIAO DIỆN & CHẾ ĐỘ',
        items: [
          ['⌃⌥K', 'Mở Quick Command Palette'],
          ['⌃⌥J', 'Chuyển đổi J.A.R.V.I.S. ↔ Normal Mode'],
          ['⌃⌥E', 'Golden Amber Eye-Care dịu mắt (2 Mode)'],
          ['⌃⌥Z', 'Bật / tắt Zen Reader tập trung'],
          ['⌘⇧B', 'Focus Mode (ẩn nền tạm thời)'],
          ['⌃⌥S', 'Clean Screenshot Mode (chụp sạch)'],
          ['⌃⌥/', 'Mở / đóng bảng phím tắt này'],
        ],
      },
      {
        title: 'NỀN, VIDEO & ÁNH SÁNG',
        items: [
          ['⌃⌥P', 'Tạm dừng / phát tiếp video nền'],
          ['⌃⌥N', 'Chuyển cảnh video / ảnh kế tiếp'],
          ['⌃⌥W', 'Bật thanh Filmstrip chọn cảnh'],
          ['⌃⌥↑ / ↓', 'Tăng / giảm độ tối nền (Dim ±5%)'],
        ],
      },
      {
        title: 'HỘI THOẠI & BẢO MẬT',
        items: [
          ['⌃⌥F', 'Tìm kiếm nhanh trong cuộc trò chuyện'],
          ['⌃⌥L', 'Lọc nhanh danh sách hội thoại Sidebar'],
          ['⌃⌥G', 'Nhảy qua các lượt đã ghim ★'],
          ['⌃⌥D', 'Mở Scratchpad ghi chú / PoC nhanh'],
          ['⌃⌥R', 'Che dữ liệu nhạy cảm (Redact Mode)'],
        ],
      },
      {
        title: 'THAO TÁC CHUỘT NHANH (DUAL-MODE)',
        items: [
          ['Trái MEM · 🧹', 'Dọn RAM Antigravity + Daemon (0 mật khẩu)'],
          ['Phải MEM · 🧹', 'System RAM Purge toàn máy macOS (Touch ID)'],
          ['Click lõi Core', 'Đổi bảng màu J.A.R.V.I.S. / Phải: Arc Ring'],
          ['Click 🔊 / 🔇', 'Master Mute toàn bộ AMB-5 + SFX + Voice'],
          ['Pet · Shift+Click / Kéo', 'Chơi ném bóng/Arc · Dời Pet · Chuột phải ngủ Zzz'],
        ],
      },
    ];

    const sheet = document.createElement('div');
    sheet.id = SHEET_ID;
    sheet.style.cssText = 'position:fixed;inset:0;z-index:2147482410;background:rgba(4,6,12,0.72);display:flex;align-items:center;justify-content:center;padding:24px;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;';

    const card = document.createElement('div');
    card.style.cssText = `position:relative;width:760px;max-width:94vw;max-height:84vh;overflow:auto;border-radius:16px;background:linear-gradient(168deg,rgba(12,16,26,0.97),rgba(7,10,17,0.98));border:1px solid ${isJ ? 'rgba(var(--agy-j-rgb,56,189,248),0.36)' : 'rgba(255,255,255,0.14)'};box-shadow:inset 0 1px 0 rgba(255,255,255,0.14),0 28px 80px rgba(0,0,0,0.82);color:#e2e8f0;padding:18px 20px 16px;`;

    card.innerHTML = `
      <div style="position:absolute;top:0;left:0;right:0;height:2px;background:${topBar};opacity:0.88;border-radius:16px 16px 0 0;"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="font-size:15px;color:${acc};">${isJ ? '◈' : '⌨'}</span>
          <div>
            <div style="font-size:14px;font-weight:600;color:#f8fafc;letter-spacing:0.01em;">Bảng phím tắt & Thao tác nhanh</div>
            <div style="font-size:10.5px;color:#94a3b8;font-family:'SF Mono',ui-monospace,monospace;letter-spacing:0.06em;">${isJ ? 'J.A.R.V.I.S. // TACTICAL KEYBIND MATRIX' : 'OBSIDIAN CRAFT // SHORTCUT CHEAT SHEET'}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-family:'SF Mono',ui-monospace,monospace;font-size:10px;color:#94a3b8;padding:3px 7px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.10);">ESC / ⌃⌥/</span>
          <button type="button" data-sc-close="1" style="border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:#cbd5e1;width:26px;height:26px;border-radius:8px;cursor:pointer;font-size:14px;line-height:1;">×</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px;">
        ${groups.map((g) => `
          <div style="padding:11px 13px;border-radius:12px;background:rgba(255,255,255,0.028);border:1px solid rgba(255,255,255,0.07);">
            <div style="font-family:'SF Mono',ui-monospace,monospace;font-size:9.5px;font-weight:700;letter-spacing:0.12em;color:${secAcc};margin-bottom:8px;">${escapeHtml(g.title)}</div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${g.items.map(([k, desc]) => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:11.8px;line-height:1.35;">
                  <span style="color:#cbd5e1;">${escapeHtml(desc)}</span>
                  <kbd style="flex-shrink:0;padding:2px 7px;border-radius:6px;background:rgba(6,9,17,0.88);border:1px solid rgba(255,255,255,0.15);color:#f8fafc;font-family:'SF Mono',ui-monospace,monospace;font-size:10.5px;white-space:nowrap;">${escapeHtml(k)}</kbd>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:#64748b;">
        <span>Tip: Nhấn <strong style="color:#cbd5e1;">⌃⌥K</strong> để tìm lệnh theo từ khóa tiếng Việt hoặc tiếng Anh</span>
        <span>0 live blur · Lazy module</span>
      </div>
    `;

    sheet.appendChild(card);
    document.body.appendChild(sheet);

    const scAc = new AbortController();
    const closeSheet = () => {
      try { scAc.abort(); } catch (e) {}
      if (window.__AGY_SHORTCUTS_CLOSE__ === closeSheet) window.__AGY_SHORTCUTS_CLOSE__ = null;
      sheet.remove();
      if (window.__AGY_PALETTE_GC_T__) clearTimeout(window.__AGY_PALETTE_GC_T__);
      window.__AGY_PALETTE_GC_T__ = setTimeout(() => {
        window.__AGY_PALETTE_GC_T__ = 0;
        if (!document.getElementById('agy-quick-palette-backdrop') && !document.getElementById(SHEET_ID) && typeof ctx.releaseOneShotModule === 'function') {
          ctx.releaseOneShotModule('palette');
        }
      }, 8000);
    };
    window.__AGY_SHORTCUTS_CLOSE__ = closeSheet;
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet || (e.target && e.target.closest && e.target.closest('[data-sc-close]'))) closeSheet();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || (e.ctrlKey && e.altKey && e.code === 'Slash')) {
        e.preventDefault();
        e.stopPropagation();
        closeSheet();
      }
    }, { capture: true, signal: scAc.signal });
  }

  if (mode === 'shortcuts') {
    openShortcutCheatSheet();
    return;
  }

  const EXISTING_ID = 'agy-quick-palette-backdrop';
  const existing = document.getElementById(EXISTING_ID);
  if (existing) {
    if (typeof window.__AGY_PALETTE_CLOSE__ === 'function') window.__AGY_PALETTE_CLOSE__();
    else existing.remove();
    return;
  }

  const st = getState();
  const baseTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
  const uiTh = resolveUiTheme(baseTh, st);
  const accent = uiTh.primary || '#94a3b8';

  const PALETTES = [
    ['obsidian_ash', 'Obsidian Ash', 'Đen than & viền bạc mảnh tối giản'],
    ['gothic_mist', 'Gothic Mist', 'Sương mù lạnh & ánh trăng xám thép'],
    ['storm_indigo', 'Storm Indigo', 'Bão đêm chàm lạnh — hợp Night Sky / mưa'],
    ['amber_dusk', 'Amber Dusk', 'Hoàng hôn trầm cổ điển — dịu mắt đọc đêm'],
    ['crimson_noir', 'Crimson Noir', 'Đen tuyền pha nhấn đỏ ruby trầm'],
    ['abyssal_pitch', 'Abyssal Pitch', 'Siêu tối OLED đen sâu, giảm chói'],
    ['emerald_term', 'Emerald Terminal', 'Than tối kèm nhấn xanh terminal dịu'],
    ['adaptive', 'Auto-Video Accent', 'Tự trích màu từ video nền'],
    ['auto', 'Auto Theme', 'Theo preset gốc'],
  ];

  const COMBOS = [
    {
      label: 'Combo: Frosted Obsidian',
      hint: 'Obsidian Ash · Specular Rim · Dim 28%',
      cfg: { uiPalette: 'obsidian_ash', bubbleName: 'Frosted Obsidian', inputStyle: 'obsidian_glass', dimming: 28, vignette: 16, aiCardOpacity: 36, glowIntensity: 18, uiRadius: 10 }
    },
    {
      label: 'Combo: Storm Night Sky',
      hint: 'Storm Indigo · Midnight Ink · Dim 28%',
      cfg: { uiPalette: 'storm_indigo', bubbleName: 'Midnight Ink', inputStyle: 'obsidian_glass', dimming: 28, vignette: 16, aiCardOpacity: 36, glowIntensity: 24, uiRadius: 10 }
    },
    {
      label: 'Combo: Mist Pines',
      hint: 'Gothic Mist · Smoked Glass · Dim 26%',
      cfg: { uiPalette: 'gothic_mist', bubbleName: 'Smoked Glass', inputStyle: 'smoked_float', dimming: 26, vignette: 14, aiCardOpacity: 34, glowIntensity: 20, uiRadius: 11 }
    },
    {
      label: 'Combo: Amber Study Night',
      hint: 'Amber Dusk · Frosted Obsidian · Dim 32%',
      cfg: { uiPalette: 'amber_dusk', bubbleName: 'Frosted Obsidian', inputStyle: 'pitch_stealth', dimming: 32, vignette: 18, aiCardOpacity: 38, glowIntensity: 16, uiRadius: 10 }
    },
    {
      label: 'Combo: Tactical Crimson',
      hint: 'Crimson Noir · Tactical · Dim 34%',
      cfg: { uiPalette: 'crimson_noir', bubbleName: 'Tactical Terminal', inputStyle: 'accent_bar', dimming: 34, vignette: 20, aiCardOpacity: 40, glowIntensity: 28, uiRadius: 9 }
    },
    {
      label: 'Combo: OLED Code Night',
      hint: 'Abyssal Pitch · Dim 44%',
      cfg: { uiPalette: 'abyssal_pitch', bubbleName: 'Tactical Terminal', inputStyle: 'pitch_stealth', dimming: 44, vignette: 24, aiCardOpacity: 46, glowIntensity: 0, uiRadius: 7 }
    }
  ];

  function switchMedia(kind, item) {
    const cur = getState();
    const prevKey = canonicalMediaKey(cur.wpMode === 'video' ? (cur.customVideo || '') : (cur.customWp || ''));
    const nextKey = canonicalMediaKey(item.url);
    const profiles = { ...(cur.mediaProfiles || {}) };
    if (cur.autoMediaProfile && prevKey && prevKey !== nextKey) {
      profiles[prevKey] = extractProfileSnapshot(cur);
    }
    const restored = (cur.autoMediaProfile && nextKey && profiles[nextKey]) ? profiles[nextKey] : null;
    const patch = kind === 'video'
      ? { ...(restored || {}), wpMode: 'video', customVideo: item.url, wpEnabled: true, focusMode: false, mediaProfiles: profiles }
      : { ...(restored || {}), wpMode: 'image', customWp: item.url, wpEnabled: true, focusMode: false, mediaProfiles: profiles };
    applyTheme(patch);
    showQuickToast(`${kind === 'video' ? '🎬' : '🖼'} ${item.name || 'Media'}`);
  }

  function copyClip(text, toastLabel) {
    const done = () => showQuickToast(toastLabel || 'Đã copy vào clipboard');
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.cssText = 'position:fixed;left:-9999px;opacity:0;';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        } catch (e) {}
        done();
      });
    } else {
      done();
    }
  }

  // Pure-JS UTF-8 safe codecs + RFC 1321 MD5 (100% offline, 0 bytes in theme_payload.js)
  const utf8Enc = (s) => new TextEncoder().encode(String(s));
  const utf8Dec = (u8) => new TextDecoder('utf-8', { fatal: false }).decode(u8);
  function toBase64(str, urlSafe) {
    const bytes = utf8Enc(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
  }
  function fromBase64(raw) {
    let s = String(raw || '').trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
    if (!s) return null;
    while (s.length % 4) s += '=';
    try {
      const bin = atob(s);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return utf8Dec(u8);
    } catch (e) {
      return null;
    }
  }
  function toHexStr(str) {
    const bytes = utf8Enc(str);
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
    return out;
  }
  function fromHexStr(raw) {
    const clean = String(raw || '').trim().replace(/0x|\\x/gi, '').replace(/[\s:_-]+/g, '');
    if (!clean || clean.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(clean)) return null;
    const u8 = new Uint8Array(clean.length / 2);
    for (let i = 0; i < u8.length; i++) u8[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    return utf8Dec(u8);
  }
  function decodeHtmlEntities(raw) {
    const map = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
    return String(raw || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, g) => {
      const low = g.toLowerCase();
      if (low in map) return map[low];
      if (low.startsWith('#x')) {
        const cp = parseInt(low.slice(2), 16);
        return Number.isFinite(cp) && cp <= 0x10ffff ? String.fromCodePoint(cp) : m;
      }
      if (low.startsWith('#')) {
        const cp = parseInt(low.slice(1), 10);
        return Number.isFinite(cp) && cp <= 0x10ffff ? String.fromCodePoint(cp) : m;
      }
      return m;
    });
  }
  function md5Hex(str) {
    const bytes = utf8Enc(str);
    const n = bytes.length;
    const wordsLen = (((n + 8) >>> 6) + 1) << 4;
    const w = new Uint32Array(wordsLen);
    for (let i = 0; i < n; i++) w[i >>> 2] |= bytes[i] << ((i & 3) << 3);
    w[n >>> 2] |= 0x80 << ((n & 3) << 3);
    w[wordsLen - 2] = (n << 3) >>> 0;
    w[wordsLen - 1] = n >>> 29;
    let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;
    const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
    const K = new Uint32Array(64);
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
    for (let i = 0; i < wordsLen; i += 16) {
      let A = a, B = b, C = c, D = d;
      for (let j = 0; j < 64; j++) {
        let f, g;
        if (j < 16) { f = (B & C) | (~B & D); g = j; }
        else if (j < 32) { f = (D & B) | (~D & C); g = (5 * j + 1) & 15; }
        else if (j < 48) { f = B ^ C ^ D; g = (3 * j + 5) & 15; }
        else { f = C ^ (B | ~D); g = (7 * j) & 15; }
        const tmp = D;
        D = C;
        C = B;
        const x = (A + f + K[j] + w[i + g]) >>> 0;
        const r = S[j];
        B = (B + (((x << r) | (x >>> (32 - r))) >>> 0)) >>> 0;
        A = tmp;
      }
      a = (a + A) >>> 0; b = (b + B) >>> 0; c = (c + C) >>> 0; d = (d + D) >>> 0;
    }
    return [a, b, c, d].map((v) => {
      let h = '';
      for (let i = 0; i < 4; i++) h += ((v >>> (i * 8)) & 255).toString(16).padStart(2, '0');
      return h;
    }).join('');
  }
  function parseJwtToken(raw) {
    const tok = String(raw || '').trim().replace(/^bearer\s+/i, '');
    const parts = tok.split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1]) return null;
    const hStr = fromBase64(parts[0]);
    const pStr = fromBase64(parts[1]);
    if (!hStr || !pStr) return null;
    try {
      const header = JSON.parse(hStr);
      const payload = JSON.parse(pStr);
      if (!header || typeof header !== 'object' || !payload || typeof payload !== 'object') return null;
      return { header, payload, sig: parts[2] || '' };
    } catch (e) {
      return null;
    }
  }
  function fmtRelDuration(sec) {
    const a = Math.abs(Math.round(sec));
    if (a < 60) return `${a}s`;
    if (a < 3600) return `${Math.floor(a / 60)}m ${a % 60}s`;
    if (a < 86400) return `${Math.floor(a / 3600)}h ${Math.floor((a % 3600) / 60)}m`;
    return `${Math.floor(a / 86400)}d ${Math.floor((a % 86400) / 3600)}h`;
  }

  function parseTimestampInput(raw) {
    const s = String(raw || '').trim();
    if (!s || /^now$/i.test(s)) {
      return { date: new Date(), unit: 'NOW', fromUnix: false };
    }
    if (/^-?\d+(\.\d+)?$/.test(s)) {
      const num = Number(s);
      if (!Number.isFinite(num)) return null;
      const abs = Math.abs(num);
      let ms, unit;
      if (abs < 1e11) { ms = Math.round(num * 1000); unit = 'UNIX SEC'; }
      else if (abs < 1e14) { ms = Math.round(num); unit = 'UNIX MS'; }
      else if (abs < 1e17) { ms = Math.round(num / 1000); unit = 'UNIX µS'; }
      else { ms = Math.round(num / 1e6); unit = 'UNIX NS'; }
      const d = new Date(ms);
      return Number.isFinite(d.getTime()) ? { date: d, unit, fromUnix: true } : null;
    }
    const normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(s) ? s.replace(/\s+/, 'T') : s;
    const ms = Date.parse(normalized);
    if (!Number.isFinite(ms)) return null;
    return { date: new Date(ms), unit: 'DATE / ISO', fromUnix: false };
  }

  let hashCache = { input: '', sha1: '', sha256: '', sha512: '' };
  let hashGen = 0;
  let previewHtml = '';
  const normVi = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();

  function buildCodecActions(rawQuery) {
    previewHtml = '';
    const trimmed = String(rawQuery || '').trim();
    if (!trimmed) return null;

    // Auto-detect pasted JWT even without typing "jwt "
    const jwtMatch = trimmed.match(/^jwt(?:\s+([\s\S]+))?$/i);
    const autoJwt = !jwtMatch && /^eyJ[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]*$/.test(trimmed);
    if (jwtMatch || autoJwt) {
      const tok = autoJwt ? trimmed : (jwtMatch[1] || '').trim();
      if (!tok) {
        return [{
          icon: '🔑',
          title: 'JWT Inspector — Dán token sau "jwt " (hoặc dán thẳng eyJ...)',
          meta: '100% Offline',
          run: () => {}
        }];
      }
      const parsed = parseJwtToken(tok);
      if (!parsed) {
        return [{
          icon: '⚠',
          title: 'JWT không hợp lệ (cần dạng header.payload.signature Base64URL)',
          meta: 'Parse error',
          run: () => {}
        }];
      }
      const hJson = JSON.stringify(parsed.header, null, 2);
      const pJson = JSON.stringify(parsed.payload, null, 2);
      const fullJson = JSON.stringify({ header: parsed.header, payload: parsed.payload }, null, 2);
      const alg = String(parsed.header.alg || 'unknown');
      const nowSec = Math.floor(Date.now() / 1000);
      let expBadge = '<span style="color:#94a3b8;">NO EXP</span>';
      if (typeof parsed.payload.exp === 'number') {
        const diff = parsed.payload.exp - nowSec;
        const dtStr = new Date(parsed.payload.exp * 1000).toLocaleString('vi-VN');
        expBadge = diff > 0
          ? `<span style="color:#34d399;">✓ CÒN HẠN (${fmtRelDuration(diff)} · ${escapeHtml(dtStr)})</span>`
          : `<span style="color:#fb7185;">⚠ HẾT HẠN (${fmtRelDuration(diff)} trước · ${escapeHtml(dtStr)})</span>`;
      }
      const iatNote = typeof parsed.payload.iat === 'number'
        ? ` · iat ${escapeHtml(new Date(parsed.payload.iat * 1000).toLocaleString('vi-VN'))}`
        : '';
      previewHtml = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px;font-size:10px;">
          <span>ALG <b style="color:${alg.toLowerCase() === 'none' ? '#fb7185' : accent};">${escapeHtml(alg)}</b>${iatNote}</span>
          <span>${expBadge}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1.6fr;gap:7px;">
          <div style="background:rgba(3,5,10,0.82);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:6px 8px;min-width:0;">
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:3px;">HEADER</div>
            <pre style="margin:0;white-space:pre-wrap;word-break:break-all;font-size:10.5px;line-height:1.4;color:#cbd5e1;max-height:110px;overflow:auto;">${escapeHtml(hJson)}</pre>
          </div>
          <div style="background:rgba(3,5,10,0.82);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:6px 8px;min-width:0;">
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:3px;">PAYLOAD</div>
            <pre style="margin:0;white-space:pre-wrap;word-break:break-all;font-size:10.5px;line-height:1.4;color:#f8fafc;max-height:110px;overflow:auto;">${escapeHtml(pJson)}</pre>
          </div>
        </div>
      `;
      return [
        { icon: '📋', title: 'Copy Payload JSON', meta: `alg: ${alg}`, run: () => copyClip(pJson, '🔑 Đã copy JWT Payload JSON') },
        { icon: '📋', title: 'Copy Header JSON', meta: parsed.sig ? 'Signed' : 'Unsigned', run: () => copyClip(hJson, '🔑 Đã copy JWT Header JSON') },
        { icon: '📋', title: 'Copy Full Decoded JWT (Header + Payload)', meta: 'JSON', run: () => copyClip(fullJson, '🔑 Đã copy JWT JSON đầy đủ') }
      ];
    }

    const mkCopy = (icon, label, val, meta) => ({
      icon,
      title: `${label}: ${val.length > 72 ? val.slice(0, 72) + '…' : val}`,
      meta: meta || 'Enter Copy',
      run: () => copyClip(val, `✓ Đã copy ${label}`)
    });

    // Timestamp & Epoch Converter: "ts [now|unix|iso]" or pasted 10/13/16-digit Unix timestamp
    const tsMatch = trimmed.match(/^ts(?:\s+([\s\S]+))?$/i);
    const autoTs = !tsMatch && /^[12]\d{9}(?:\d{3}){0,2}$/.test(trimmed);
    if (tsMatch || autoTs) {
      const arg = autoTs ? trimmed : (tsMatch[1] || '').trim();
      const parsed = parseTimestampInput(arg);
      if (!parsed) {
        return [{
          icon: '⚠',
          title: 'Timestamp không hợp lệ — thử: ts now, ts 1764500000, hoặc ts 2026-11-30T10:00:00Z',
          meta: 'Parse error',
          run: () => {}
        }];
      }
      const d = parsed.date;
      const ms = d.getTime();
      const sec = Math.floor(ms / 1000);
      const isoStr = d.toISOString();
      const localStr = d.toLocaleString('vi-VN', { hour12: false });
      const diffSec = Math.round((ms - Date.now()) / 1000);
      const relBadge = Math.abs(diffSec) < 2
        ? '<span style="color:#34d399;">● HIỆN TẠI</span>'
        : (diffSec > 0
          ? `<span style="color:#34d399;">→ Còn ${fmtRelDuration(diffSec)} nữa</span>`
          : `<span style="color:#fbbf24;">↺ ${fmtRelDuration(diffSec)} trước</span>`);
      previewHtml = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px;font-size:10px;">
          <span>EPOCH <b style="color:${accent};">${parsed.unit}</b></span>
          <span>${relBadge}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:10.5px;">
          <div style="background:rgba(3,5,10,0.82);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:6px 8px;">
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:2px;">LOCAL (VN)</div>
            <div style="color:#f8fafc;">${escapeHtml(localStr)}</div>
          </div>
          <div style="background:rgba(3,5,10,0.82);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:6px 8px;">
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:2px;">UTC / ISO-8601</div>
            <div style="color:#cbd5e1;">${escapeHtml(isoStr)}</div>
          </div>
          <div style="background:rgba(3,5,10,0.82);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:6px 8px;">
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:2px;">UNIX SECONDS</div>
            <div style="color:${accent};">${sec}</div>
          </div>
          <div style="background:rgba(3,5,10,0.82);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:6px 8px;">
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:2px;">UNIX MILLIS</div>
            <div style="color:#cbd5e1;">${ms}</div>
          </div>
        </div>
      `;
      return parsed.fromUnix
        ? [
          mkCopy('⏱', 'Local VN', localStr, 'Local'),
          mkCopy('⏱', 'UTC ISO', isoStr, 'ISO-8601'),
          mkCopy('⏱', 'Unix sec', String(sec), '10-digit'),
          mkCopy('⏱', 'Unix ms', String(ms), '13-digit')
        ]
        : [
          mkCopy('⏱', 'Unix sec', String(sec), '10-digit'),
          mkCopy('⏱', 'Unix ms', String(ms), '13-digit'),
          mkCopy('⏱', 'UTC ISO', isoStr, 'ISO-8601'),
          mkCopy('⏱', 'Local VN', localStr, 'Local')
        ];
    }

    // JSON Pretty / Minify: "json <raw>" or raw pasted {...} / [...]
    const jsonMatch = trimmed.match(/^json(?:\s+([\s\S]+))?$/i);
    const looksLikeJson = !jsonMatch && trimmed.length >= 6 && (
      (trimmed[0] === '{' && trimmed[trimmed.length - 1] === '}') ||
      (trimmed[0] === '[' && trimmed[trimmed.length - 1] === ']')
    );
    if (jsonMatch || looksLikeJson) {
      const rawJson = looksLikeJson ? trimmed : (jsonMatch[1] || '').trim();
      if (!rawJson) {
        return [{
          icon: '{}',
          title: 'JSON Formatter — Dán JSON sau "json " (hoặc dán thẳng {...} / [...])',
          meta: '100% Offline',
          run: () => {}
        }];
      }
      let parsedObj;
      try {
        parsedObj = JSON.parse(rawJson);
      } catch (err) {
        if (looksLikeJson) {
          parsedObj = undefined;
        } else {
          const msg = (err && err.message) ? String(err.message) : 'SyntaxError';
          previewHtml = `<div style="font-size:10px;color:#fb7185;">⚠ JSON Error: ${escapeHtml(msg)}</div>`;
          return [{
            icon: '⚠',
            title: `JSON không hợp lệ: ${msg.slice(0, 70)}`,
            meta: 'Parse error',
            run: () => {}
          }];
        }
      }
      if (parsedObj !== undefined) {
        const pretty = JSON.stringify(parsedObj, null, 2);
        const mini = JSON.stringify(parsedObj);
        const minBytes = utf8Enc(mini).length;
        const isArr = Array.isArray(parsedObj);
        const isObj = !isArr && parsedObj !== null && typeof parsedObj === 'object';
        const keys = isObj ? Object.keys(parsedObj) : [];
        const shapeBadge = isArr ? `ARRAY [${parsedObj.length}]` : (isObj ? `OBJECT {${keys.length} keys}` : typeof parsedObj);
        const shownPretty = pretty.length > 6000 ? pretty.slice(0, 6000) + '\n… (truncated preview — Enter copies full JSON)' : pretty;
        previewHtml = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:10px;">
            <span style="color:#34d399;">✓ JSON VALID · <b style="color:${accent};">${escapeHtml(shapeBadge)}</b></span>
            <span style="color:#94a3b8;">${minBytes} B min · ${pretty.split('\n').length} lines</span>
          </div>
          <pre style="margin:0;background:rgba(3,5,10,0.82);border:1px solid rgba(255,255,255,0.08);border-radius:7px;padding:7px 9px;white-space:pre-wrap;word-break:break-all;font-size:10.5px;line-height:1.42;color:#f8fafc;max-height:132px;overflow:auto;">${escapeHtml(shownPretty)}</pre>
        `;
        const rows = [
          { icon: '{}', title: `Copy Pretty JSON (2-space · ${pretty.split('\n').length} lines)`, meta: 'Enter Copy', run: () => copyClip(pretty, '{} Đã copy Pretty JSON') },
          { icon: '{}', title: `Copy Minified JSON (${minBytes} B)`, meta: '1-line', run: () => copyClip(mini, '{} Đã copy Minified JSON') }
        ];
        if (keys.length > 0) {
          const keyStr = keys.join(', ');
          rows.push({ icon: '⋯', title: `Copy Top-Level Keys (${keys.length}): ${keyStr.length > 48 ? keyStr.slice(0, 48) + '…' : keyStr}`, meta: 'Keys', run: () => copyClip(keyStr, '✓ Đã copy JSON Keys') });
        }
        return rows;
      }
    }

    // ── Offline CIDR Subnet Calculator (`cidr 192.168.1.42/24`) ──
    const cidrM = trimmed.match(/^cidr(?:\s+([\s\S]*))?$/i);
    if (cidrM) {
      const arg = (cidrM[1] || '').trim();
      const ipM = arg.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/);
      if (!ipM) {
        return [{ icon: '🌐', title: 'CIDR Calculator — ví dụ: cidr 192.168.1.42/24 hoặc cidr 10.0.0.1/28', meta: 'Offline Net', run: () => {} }];
      }
      const oct = [1, 2, 3, 4].map((i) => parseInt(ipM[i], 10));
      const pfx = ipM[5] !== undefined ? parseInt(ipM[5], 10) : 24;
      if (oct.some((o) => o < 0 || o > 255) || pfx < 0 || pfx > 32) {
        return [{ icon: '⚠', title: 'Địa chỉ IPv4 hoặc Prefix (/0../32) không hợp lệ', meta: 'Error', run: () => {} }];
      }
      const ipInt = (((oct[0] << 24) | (oct[1] << 16) | (oct[2] << 8) | oct[3]) >>> 0);
      const mask = pfx === 0 ? 0 : ((0xFFFFFFFF << (32 - pfx)) >>> 0);
      const wild = (~mask) >>> 0;
      const net = (ipInt & mask) >>> 0;
      const bcast = (net | wild) >>> 0;
      const toIp = (n) => `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
      const total = Math.pow(2, 32 - pfx);
      const usable = pfx >= 31 ? total : Math.max(0, total - 2);
      const firstH = pfx >= 31 ? toIp(net) : toIp((net + 1) >>> 0);
      const lastH = pfx >= 31 ? toIp(bcast) : toIp((bcast - 1) >>> 0);
      const hexIp = '0x' + ipInt.toString(16).padStart(8, '0').toUpperCase();
      const summary = `${toIp(net)}/${pfx} | Mask ${toIp(mask)} | Range ${firstH} - ${lastH} (${usable} hosts)`;
      previewHtml = `
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px;font-size:11px;line-height:1.45;color:#e2e8f0;">
          <div><span style="color:#64748b;">Network:</span> <b style="color:${accent};">${toIp(net)}/${pfx}</b></div>
          <div><span style="color:#64748b;">Broadcast:</span> <b>${toIp(bcast)}</b></div>
          <div><span style="color:#64748b;">Netmask:</span> ${toIp(mask)}</div>
          <div><span style="color:#64748b;">Wildcard:</span> ${toIp(wild)}</div>
          <div><span style="color:#64748b;">Host Range:</span> ${firstH} – ${lastH}</div>
          <div><span style="color:#64748b;">Usable / Hex:</span> ${usable.toLocaleString()} · ${hexIp}</div>
        </div>
      `;
      return [
        mkCopy('🌐', 'CIDR Summary', summary, `${usable} hosts`),
        mkCopy('🌐', 'Network/Prefix', `${toIp(net)}/${pfx}`, 'Subnet'),
        mkCopy('0x', 'IPv4 Hex / Int', `${hexIp} (${ipInt})`, '32-bit')
      ];
    }

    // ── Offline Unix Chmod Converter (`chmod 755` / `chmod 4755` / `chmod rwxr-xr-x`) ──
    const chmM = trimmed.match(/^chmod(?:\s+([\s\S]*))?$/i);
    if (chmM) {
      const arg = (chmM[1] || '').trim();
      if (!arg) return [{ icon: '🔐', title: 'Unix Chmod — ví dụ: chmod 755, chmod 4755, hoặc chmod rwxr-xr-x', meta: 'Offline POSIX', run: () => {} }];
      let octNum = -1;
      if (/^[0-7]{3,4}$/.test(arg)) {
        octNum = parseInt(arg, 8);
      } else if (/^[-dlcbps]?([r-][w-][xsStT-]){3}$/.test(arg)) {
        const s = arg.length === 10 ? arg.slice(1) : arg;
        let sp = 0;
        const tri = (off, spBit, lo, hi) => {
          let v = 0;
          if (s[off] === 'r') v |= 4;
          if (s[off + 1] === 'w') v |= 2;
          const c = s[off + 2];
          if (c === 'x' || c === lo) v |= 1;
          if (c === lo || c === hi) sp |= spBit;
          return v;
        };
        octNum = (sp << 9) | (tri(0, 4, 's', 'S') << 6) | (tri(3, 2, 's', 'S') << 3) | tri(6, 1, 't', 'T');
      }
      if (octNum < 0) return [{ icon: '⚠', title: 'Định dạng chmod không hợp lệ (thử 755, 0644, 4755, rwxr-xr-x)', meta: 'Error', run: () => {} }];
      const sp = (octNum >> 9) & 7, u = (octNum >> 6) & 7, g = (octNum >> 3) & 7, o = octNum & 7;
      const fmtTri = (v, spBit, lo, hi) =>
        (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + ((sp & spBit) ? (v & 1 ? lo : hi) : (v & 1 ? 'x' : '-'));
      const sym = fmtTri(u, 4, 's', 'S') + fmtTri(g, 2, 's', 'S') + fmtTri(o, 1, 't', 'T');
      const octStr = sp ? `${sp}${u}${g}${o}` : `${u}${g}${o}`;
      const flags = [sp & 4 ? 'SUID' : '', sp & 2 ? 'SGID' : '', sp & 1 ? 'Sticky' : ''].filter(Boolean).join(' + ') || 'Standard';
      previewHtml = `<div style="font-size:11px;color:#e2e8f0;line-height:1.5;"><b style="color:${accent};font-size:13px;">${octStr}</b> ↔ <b style="color:#6ee7b7;font-size:13px;">${sym}</b> · <span style="color:#94a3b8;">${flags}</span><div style="color:#94a3b8;font-size:10.5px;margin-top:3px;">Owner(${u}): ${fmtTri(u,4,'s','S')} · Group(${g}): ${fmtTri(g,2,'s','S')} · Other(${o}): ${fmtTri(o,1,'t','T')}</div></div>`;
      return [
        mkCopy('🔐', 'chmod command', `chmod ${octStr}`, flags),
        mkCopy('🔐', 'Symbolic', sym, 'POSIX')
      ];
    }

    // ── Offline HTTP Status & OWASP Security Header Reference (`http 403` / `http csp`) ──
    const httpM = trimmed.match(/^http(?:\s+([\s\S]*))?$/i);
    if (httpM) {
      const qh = normVi(httpM[1] || '').trim();
      const HTTP_REF = [
        ['200', 'OK — Request succeeded', '200 OK'],
        ['204', 'No Content — Success, empty body (CORS preflight/DELETE)', '204 No Content'],
        ['206', 'Partial Content — Byte-range streaming (video/download)', '206 Partial Content'],
        ['301', 'Moved Permanently — Permanent redirect (cached)', '301 Moved Permanently'],
        ['302', 'Found — Temporary redirect (often POST->GET)', '302 Found'],
        ['304', 'Not Modified — Client ETag/Cache valid (0 body bytes)', '304 Not Modified'],
        ['307', 'Temporary Redirect — Preserves HTTP method & body', '307 Temporary Redirect'],
        ['400', 'Bad Request — Malformed syntax/validation error', '400 Bad Request'],
        ['401', 'Unauthorized — Missing/invalid auth credentials (JWT/Session)', '401 Unauthorized'],
        ['403', 'Forbidden — Authenticated but lacks permission / WAF block', '403 Forbidden'],
        ['404', 'Not Found — Resource does not exist (or hidden)', '404 Not Found'],
        ['405', 'Method Not Allowed — Check Allow header (GET/POST/PUT)', '405 Method Not Allowed'],
        ['429', 'Too Many Requests — Rate limit hit (check Retry-After)', '429 Too Many Requests'],
        ['500', 'Internal Server Error — Unhandled exception (check stack/SQLi)', '500 Internal Server Error'],
        ['502', 'Bad Gateway — Upstream proxy/backend down', '502 Bad Gateway'],
        ['503', 'Service Unavailable — Overloaded/maintenance', '503 Service Unavailable'],
        ['csp', 'Content-Security-Policy — Chặn XSS & inline script injection', "Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'"],
        ['hsts', 'Strict-Transport-Security — Ép HTTPS chống downgrade/MITM', 'Strict-Transport-Security: max-age=31536000; includeSubDomains; preload'],
        ['cors', 'Access-Control-Allow-Origin — Kiểm soát chia sẻ chéo nguồn (tránh * + Credentials)', 'Access-Control-Allow-Origin: https://trusted.example'],
        ['cookie', 'Set-Cookie Secure Flags — Chống XSS/CSRF đánh cắp session', 'Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax; Path=/'],
        ['xcto', 'X-Content-Type-Options — Chặn MIME sniffing', 'X-Content-Type-Options: nosniff'],
        ['xfo', 'X-Frame-Options — Chống Clickjacking iframe', 'X-Frame-Options: DENY'],
      ];
      const matched = qh ? HTTP_REF.filter(([k, d]) => normVi(k).includes(qh) || normVi(d).includes(qh)) : HTTP_REF.slice(0, 8);
      if (!matched.length) return [{ icon: '⚠', title: `Không thấy mục HTTP/Header khớp "${qh}" (thử: 403, 304, csp, cors, cookie)`, meta: 'HTTP Ref', run: () => {} }];
      return matched.slice(0, 8).map(([k, desc, val]) => ({
        icon: '⚡',
        title: `${k.toUpperCase()} — ${desc}`,
        meta: 'Copy',
        run: () => copyClip(val, `⚡ Đã copy: ${k.toUpperCase()}`)
      }));
    }

    // ── Personal InfoSec & Dev Snippet Vault (`vault` or `>` prefix) ──
    const vaultM = trimmed.match(/^(?:vault|>)(?:\s+([\s\S]*))?$/i);
    if (vaultM) {
      const VAULT_KEY = 'agy_snippet_vault_v1';
      const DEFAULT_VAULT = [
        { name: 'SQLi Auth Bypass Probe', tag: 'CTF', body: "' OR 1=1-- -" },
        { name: 'SQLi Union Column Probe', tag: 'CTF', body: "' ORDER BY 1-- -" },
        { name: 'ffuf Dir Fuzzing', tag: 'Recon', body: 'ffuf -u https://TARGET/FUZZ -w /usr/share/seclists/Discovery/Web-Content/common.txt -mc 200,301,302,403' },
        { name: 'nmap Fast Service Scan', tag: 'Recon', body: 'nmap -sC -sV -T4 --min-rate 1000 -oN scan.txt TARGET' },
        { name: 'curl Inspect Security Headers', tag: 'Web', body: 'curl -sSI https://TARGET | grep -iE "strict-transport|content-security|x-frame|set-cookie|server"' },
        { name: 'Python Requests CTF Skeleton', tag: 'Python', body: 'import requests\ns = requests.Session()\nr = s.get("http://TARGET/", timeout=5)\nprint(r.status_code, len(r.text))' },
      ];
      const readVault = () => {
        try {
          const raw = localStorage.getItem(VAULT_KEY);
          const arr = raw ? JSON.parse(raw) : null;
          return Array.isArray(arr) && arr.length ? arr : DEFAULT_VAULT.slice();
        } catch (e) { return DEFAULT_VAULT.slice(); }
      };
      const saveVault = (arr) => { try { localStorage.setItem(VAULT_KEY, JSON.stringify(arr)); } catch (e) {} };
      const vArg = (vaultM[1] || '').trim();
      const addM = vArg.match(/^add\s+([^:]+?)\s*::\s*([\s\S]+)$/i);
      if (addM) {
        const sName = addM[1].trim().slice(0, 48);
        const sBody = addM[2].trim();
        return [{
          icon: '＋',
          title: `Lưu vào Vault: "${sName}"`,
          meta: 'Enter để lưu',
          run: () => {
            const list = readVault();
            list.unshift({ name: sName, tag: 'Custom', body: sBody });
            saveVault(list.slice(0, 40));
            showQuickToast(`🗄 Đã lưu snippet "${sName}" vào Vault`);
          }
        }];
      }
      const delM = vArg.match(/^del\s+([\s\S]+)$/i);
      if (delM) {
        const qd = normVi(delM[1]).trim();
        const list = readVault();
        const found = list.filter((it) => normVi(it.name).includes(qd));
        if (!found.length) return [{ icon: '⚠', title: `Không tìm thấy snippet "${qd}" để xóa`, meta: 'Vault', run: () => {} }];
        return found.slice(0, 6).map((it) => ({
          icon: '🗑',
          title: `Xóa khỏi Vault: ${it.name}`,
          meta: it.tag || 'Snippet',
          run: () => {
            saveVault(list.filter((x) => x.name !== it.name));
            showQuickToast(`🗑 Đã xóa "${it.name}" khỏi Vault`);
          }
        }));
      }
      const list = readVault();
      const ql = normVi(vArg).trim();
      const hits = ql ? list.filter((it) => normVi(`${it.name} ${it.tag} ${it.body}`).includes(ql)) : list;
      if (!hits.length) {
        return [{ icon: '🗄', title: 'Chưa có snippet khớp — thêm mới: vault add Tên :: Nội dung', meta: 'Vault', run: () => {} }];
      }
      previewHtml = `<div style="font-size:10px;color:#94a3b8;">🗄 InfoSec/Dev Vault (${list.length} mục) · Thêm mới: <code style="color:${accent};">vault add Tên :: Nội dung</code> · Xóa: <code style="color:${accent};">vault del Tên</code></div>`;
      return hits.slice(0, 10).map((it) => ({
        icon: '🗄',
        title: `${it.name} — ${it.body.length > 48 ? it.body.slice(0, 48) + '…' : it.body}`,
        meta: it.tag || 'Copy',
        run: () => copyClip(it.body, `🗄 Đã copy snippet: ${it.name}`)
      }));
    }

    const m = trimmed.match(/^(b64u|b64d|b64|url2|urld|url|hexd|hex|htmld|html|hash)\s+([\s\S]+)$/i);
    if (!m) {
      if (/^(codec|b64|b64u|b64d|url|url2|urld|hex|hexd|html|htmld|hash)$/i.test(trimmed)) {
        return [{
          icon: '⇄',
          title: 'Offline Tools: b64 / url / hex / html / hash / jwt / ts / json / cidr / chmod / http / vault',
          meta: 'Nhập thêm dữ liệu',
          run: () => {}
        }];
      }
      return null;
    }

    const cmd = m[1].toLowerCase();
    const arg = m[2];

    if (cmd === 'b64' || cmd === 'b64u') {
      const std = toBase64(arg, false);
      const uSafe = toBase64(arg, true);
      return cmd === 'b64u'
        ? [mkCopy('⇄', 'Base64URL', uSafe, `${uSafe.length} chars`), mkCopy('⇄', 'Base64', std, 'Standard')]
        : [mkCopy('⇄', 'Base64', std, `${std.length} chars`), mkCopy('⇄', 'Base64URL', uSafe, 'URL-safe')];
    }
    if (cmd === 'b64d') {
      const dec = fromBase64(arg);
      if (dec === null) return [{ icon: '⚠', title: 'Chuỗi Base64 không hợp lệ', meta: 'Error', run: () => {} }];
      previewHtml = `<div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:3px;">BASE64 DECODED (${dec.length} CHARS)</div><pre style="margin:0;white-space:pre-wrap;word-break:break-all;font-size:11px;line-height:1.45;color:#f8fafc;max-height:110px;overflow:auto;">${escapeHtml(dec)}</pre>`;
      return [mkCopy('⇄', 'Decoded', dec, 'UTF-8')];
    }
    if (cmd === 'url' || cmd === 'url2') {
      const once = encodeURIComponent(arg);
      const twice = encodeURIComponent(once);
      return cmd === 'url2'
        ? [mkCopy('%', 'Double URL', twice, '2× Encode'), mkCopy('%', 'URL', once, '1× Encode')]
        : [mkCopy('%', 'URL', once, '1× Encode'), mkCopy('%', 'Double URL', twice, '2× Encode')];
    }
    if (cmd === 'urld') {
      let dec = arg;
      try { dec = decodeURIComponent(arg.replace(/\+/g, ' ')); } catch (e) {
        try { dec = decodeURIComponent(arg); } catch (e2) {
          return [{ icon: '⚠', title: 'Chuỗi URL-encoded không hợp lệ', meta: 'Error', run: () => {} }];
        }
      }
      previewHtml = `<div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:3px;">URL DECODED</div><pre style="margin:0;white-space:pre-wrap;word-break:break-all;font-size:11px;line-height:1.45;color:#f8fafc;max-height:110px;overflow:auto;">${escapeHtml(dec)}</pre>`;
      return [mkCopy('%', 'URL Decoded', dec, 'UTF-8')];
    }
    if (cmd === 'hex') {
      const hx = toHexStr(arg);
      return [
        mkCopy('0x', 'Hex', hx, `${hx.length / 2} B`),
        mkCopy('0x', '0x Hex', `0x${hx}`, 'Literal')
      ];
    }
    if (cmd === 'hexd') {
      const dec = fromHexStr(arg);
      if (dec === null) return [{ icon: '⚠', title: 'Chuỗi Hex không hợp lệ (cần số lượng ký tự hex chẵn)', meta: 'Error', run: () => {} }];
      previewHtml = `<div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:3px;">HEX DECODED</div><pre style="margin:0;white-space:pre-wrap;word-break:break-all;font-size:11px;line-height:1.45;color:#f8fafc;max-height:110px;overflow:auto;">${escapeHtml(dec)}</pre>`;
      return [mkCopy('0x', 'Hex Decoded', dec, 'UTF-8')];
    }
    if (cmd === 'html') {
      const enc = escapeHtml(arg);
      const num = Array.from(arg).map((ch) => `&#x${ch.codePointAt(0).toString(16)};`).join('');
      return [
        mkCopy('&', 'HTML Entity', enc, 'Named'),
        mkCopy('&', 'Hex Entity', num, 'Numeric')
      ];
    }
    if (cmd === 'htmld') {
      const dec = decodeHtmlEntities(arg);
      return [mkCopy('&', 'HTML Decoded', dec, 'UTF-8')];
    }
    if (cmd === 'hash') {
      const md5 = md5Hex(arg);
      if (hashCache.input !== arg) {
        hashCache = { input: arg, sha1: '...', sha256: '...', sha512: '...' };
        const myG = ++hashGen;
        if (window.crypto && window.crypto.subtle) {
          const buf = utf8Enc(arg);
          const toH = (ab) => Array.from(new Uint8Array(ab)).map((b) => b.toString(16).padStart(2, '0')).join('');
          Promise.all([
            crypto.subtle.digest('SHA-256', buf).then(toH),
            crypto.subtle.digest('SHA-1', buf).then(toH),
            crypto.subtle.digest('SHA-512', buf).then(toH)
          ]).then(([s256, s1, s512]) => {
            if (myG !== hashGen || !box.isConnected) return;
            hashCache = { input: arg, sha1: s1, sha256: s256, sha512: s512 };
            render();
          }).catch(() => {});
        }
      }
      return [
        mkCopy('#', 'SHA-256', hashCache.sha256, '256-bit'),
        mkCopy('#', 'MD5', md5, '128-bit'),
        mkCopy('#', 'SHA-1', hashCache.sha1, '160-bit'),
        mkCopy('#', 'SHA-512', hashCache.sha512, '512-bit')
      ];
    }
    return null;
  }

  function buildCatalogItems() {
    const cur = getState();
    const items = [];

    items.push(
      {
        icon: '◎',
        title: cur.zenMode ? 'Tắt Zen Reader Mode (Hiện lại Sidebar & Header)' : 'Bật Zen Reader Mode (Mờ Sidebar + Header + Tối sâu)',
        meta: '⌃⌥Z',
        kw: 'zen reader tap trung sidebar header doc',
        run: () => {
          const next = !cur.zenMode;
          applyTheme({ zenMode: next });
          showQuickToast(next ? 'Zen Reader: BẬT (⌃⌥Z)' : 'Zen Reader: TẮT');
        }
      },
      {
        icon: '⊘',
        title: cur.hidePromo ? 'Hiện lại dòng Google AI Pro / Upgrade' : 'Ẩn dòng Google AI Pro / Upgrade ở Sidebar',
        meta: cur.hidePromo ? 'Đang ẩn' : 'Đang hiện',
        kw: 'upgrade promo ai pro an footer sidebar',
        run: () => {
          const next = !cur.hidePromo;
          applyTheme({ hidePromo: next });
          showQuickToast(next ? 'Đã ẩn dòng Google AI Pro / Upgrade' : 'Đã hiện lại dòng Upgrade');
        }
      },
      {
        icon: '⚡',
        title: 'Trim Rust Daemon RAM & Dọn bộ nhớ đệm (malloc_zone_pressure_relief)',
        meta: 'Rust Native',
        kw: 'trim ram clean memory daemon free gc optimize toi uu bo nho',
        run: () => {
          const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
          if (!base) { showQuickToast('Chưa kết nối Rust Media Server'); return; }
          const headers = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
          fetch(`${base}/trim_ram`, { method: 'POST', headers })
            .then((r) => (r.ok ? r.json() : null))
            .then((res) => {
              if (res && res.ok) showQuickToast(`⚡ Daemon RAM: ${(res.afterKb / 1024).toFixed(2)} MB (giải phóng ${res.freedKb} KB)`);
              else showQuickToast('Không thể trim RAM lúc này');
            })
            .catch(() => showQuickToast('Lỗi kết nối khi trim RAM'));
        }
      },
      {
        icon: '≡',
        title: 'Reading Preset: SF Pro Clean (100% · Giãn 1.60 · Balanced)',
        meta: cur.msgSpacing === 'normal' && cur.lineHeight === 160 && cur.fontScale === 100 ? 'Đang dùng' : 'Apple Clean',
        kw: 'reading preset typography sf pro clean chuan normal macos',
        run: () => {
          applyTheme({ fontScale: 100, lineHeight: 160, msgSpacing: 'normal', chatWidth: 'balanced', codeFont: 'sf_mono' });
          showQuickToast('≡ Reading Preset: SF Pro Clean');
        }
      },
      {
        icon: '≡',
        title: 'Reading Preset: Technical Compact (94% · Giãn 1.50 · Wide · Code)',
        meta: cur.msgSpacing === 'compact' && cur.chatWidth === 'wide' ? 'Đang dùng' : 'CTF / Code',
        kw: 'reading preset typography technical compact code wide jetbrains ctf',
        run: () => {
          applyTheme({ fontScale: 94, lineHeight: 150, msgSpacing: 'compact', chatWidth: 'wide', codeFont: 'jetbrains' });
          showQuickToast('≡ Reading Preset: Technical Compact (Wide)');
        }
      },
      {
        icon: '≡',
        title: 'Reading Preset: Editorial Comfortable (106% · Giãn 1.72 · Thoáng)',
        meta: cur.msgSpacing === 'relaxed' && cur.lineHeight >= 170 ? 'Đang dùng' : 'Long-Form',
        kw: 'reading preset typography editorial comfortable thoang relaxed doc sach',
        run: () => {
          applyTheme({ fontScale: 106, lineHeight: 172, msgSpacing: 'relaxed', chatWidth: 'balanced', codeFont: 'sf_mono' });
          showQuickToast('≡ Reading Preset: Editorial Comfortable (1.72)');
        }
      },
      {
        icon: '∞',
        title: cur.smoothLoop ? 'Tắt Smooth Loop Seam' : 'Bật Smooth Loop Seam (Làm mượt điểm lặp video)',
        meta: cur.smoothLoop ? 'Đang bật' : 'Đang tắt',
        kw: 'loop smooth lap video muot',
        run: () => {
          const next = !cur.smoothLoop;
          applyTheme({ smoothLoop: next });
          showQuickToast(next ? 'Smooth Loop Seam: BẬT' : 'Smooth Loop Seam: TẮT');
        }
      },
      {
        icon: '◌',
        title: cur.autoCalm ? 'Tắt Auto-Calm nền khi gõ prompt' : 'Bật Auto-Calm nền khi gõ prompt (Tự dịu & giảm tốc)',
        meta: cur.autoCalm ? 'Đang bật' : 'Đang tắt',
        kw: 'auto calm typing go diu nen tap trung',
        run: () => {
          const next = !cur.autoCalm;
          applyTheme({ autoCalm: next });
          showQuickToast(next ? 'Auto-Calm khi gõ: BẬT' : 'Auto-Calm khi gõ: TẮT');
        }
      },
      {
        icon: '✧',
        title: cur.uiCraft ? 'Tắt Obsidian Craft (Viền kính, Mép cuộn, Chỉ đọc)' : 'Bật Obsidian Craft (Viền kính 1px, Mép cuộn mềm, Chỉ tiến độ đọc)',
        meta: cur.uiCraft ? 'Đang bật' : 'Đang tắt',
        kw: 'obsidian craft rim fade hairline progress glass polish dep',
        run: () => {
          const next = !cur.uiCraft;
          applyTheme({ uiCraft: next });
          showQuickToast(next ? 'Obsidian Craft: BẬT' : 'Obsidian Craft: TẮT');
        }
      },
      {
        icon: '◷',
        title: cur.ambientClock ? 'Tắt Stark HUD Clock & Telemetry (Trang New Chat)' : 'Bật Stark HUD Clock & Telemetry (Đồng hồ + CPU/RAM/Pin)',
        meta: cur.ambientClock ? 'Đang bật' : 'Đang tắt',
        kw: 'ambient clock stark hud telemetry cpu ram pin dong ho new chat jarvis',
        run: () => {
          const next = !cur.ambientClock;
          applyTheme({ ambientClock: next });
          showQuickToast(next ? 'Stark HUD Clock & Telemetry: BẬT' : 'Stark HUD Clock & Telemetry: TẮT');
        }
      },
      {
        icon: '🌧',
        title: 'Âm thanh nền: Pine Rain (Mưa rừng thông)',
        meta: cur.ambientSound === 'rain' ? 'Đang phát' : '0 MB WebAudio',
        kw: 'ambient sound rain mua rung thong audio focus',
        run: () => { if (typeof window.__AGY_SET_AMBIENT_SOUND__ === 'function') window.__AGY_SET_AMBIENT_SOUND__('rain'); else applyTheme({ ambientSound: 'rain' }); }
      },
      {
        icon: '〰',
        title: 'Âm thanh nền: Obsidian Brown Noise (Ồn nâu trầm)',
        meta: cur.ambientSound === 'brown' ? 'Đang phát' : '0 MB WebAudio',
        kw: 'ambient sound brown noise on nau tap trung focus',
        run: () => { if (typeof window.__AGY_SET_AMBIENT_SOUND__ === 'function') window.__AGY_SET_AMBIENT_SOUND__('brown'); else applyTheme({ ambientSound: 'brown' }); }
      },
      {
        icon: '༄',
        title: 'Âm thanh nền: Night Wind (Gió đêm)',
        meta: cur.ambientSound === 'wind' ? 'Đang phát' : '0 MB WebAudio',
        kw: 'ambient sound wind gio dem night sky',
        run: () => { if (typeof window.__AGY_SET_AMBIENT_SOUND__ === 'function') window.__AGY_SET_AMBIENT_SOUND__('wind'); else applyTheme({ ambientSound: 'wind' }); }
      },
      {
        icon: '🔇',
        title: 'Tắt âm thanh nền (Ambient Soundscape Off)',
        meta: cur.ambientSound === 'off' ? 'Đang tắt' : 'Tắt ngay',
        kw: 'mute off tat am thanh soundscape',
        run: () => { if (typeof window.__AGY_SET_AMBIENT_SOUND__ === 'function') window.__AGY_SET_AMBIENT_SOUND__('off'); else applyTheme({ ambientSound: 'off' }); }
      },
      {
        icon: '◨',
        title: cur.microHud ? 'Tắt Edge Micro-HUD (Thanh mini góc trên phải)' : 'Bật Edge Micro-HUD (Thanh mini góc trên phải)',
        meta: cur.microHud ? 'Đang bật' : 'Đang tắt',
        kw: 'micro hud pill quick controls goc tren phai',
        run: () => {
          const next = !cur.microHud;
          applyTheme({ microHud: next });
          showQuickToast(next ? 'Edge Micro-HUD: BẬT' : 'Edge Micro-HUD: TẮT');
        }
      },
      {
        icon: '◨',
        title: 'Mở Studio ở chế độ Dock phải (Live Tuning)',
        meta: '440px Drawer',
        kw: 'studio dock live tuning phai drawer',
        run: () => { window.__AGY_STUDIO_DOCKED__ = true; openCustomThemeModal(); }
      },
      {
        icon: '↑',
        title: 'Nhảy về câu hỏi trước đó (Previous Turn)',
        meta: '⌃⌥,',
        kw: 'prev previous turn cau hoi truoc nhay',
        run: () => { if (typeof window.__AGY_STEP_TURN__ === 'function') window.__AGY_STEP_TURN__(-1); }
      },
      {
        icon: '↓',
        title: 'Nhảy tới câu hỏi tiếp theo (Next Turn)',
        meta: '⌃⌥.',
        kw: 'next turn cau hoi tiep sau nhay',
        run: () => { if (typeof window.__AGY_STEP_TURN__ === 'function') window.__AGY_STEP_TURN__(1); }
      },
      {
        icon: '★',
        title: 'Nhảy tới tin nhắn đã ghim (Pinned Bookmark)',
        meta: '⌃⌥G',
        kw: 'pin bookmark ghim nhay sao',
        run: () => { if (typeof window.__AGY_JUMP_PIN__ === 'function') window.__AGY_JUMP_PIN__(); }
      },
      {
        icon: '⌕',
        title: 'Tìm nhanh trong cuộc trò chuyện (In-Chat Finder)',
        meta: '⌃⌥F',
        kw: 'find search tim kiem trong chat payload code',
        run: () => { if (typeof window.__AGY_OPEN_FINDER__ === 'function') window.__AGY_OPEN_FINDER__(); }
      },
      {
        icon: '⚲',
        title: 'Lọc nhanh hội thoại Sidebar (Sidebar Filter)',
        meta: '⌃⌥L',
        kw: 'sidebar filter loc hoi thoai conversation tim',
        run: () => { if (typeof window.__AGY_FOCUS_SB_FILTER__ === 'function') window.__AGY_FOCUS_SB_FILTER__(); }
      },
      {
        icon: '⤓',
        title: 'Xuất toàn bộ cuộc trò chuyện → Markdown (.md)',
        meta: 'Export MD',
        kw: 'export markdown luu file notion writeup ctf nckh',
        run: () => { if (typeof window.__AGY_EXPORT_MD__ === 'function') window.__AGY_EXPORT_MD__(false); }
      },
      {
        icon: '★',
        title: 'Xuất riêng các lượt đã ghim ★ → Markdown (.md)',
        meta: 'Export Pins',
        kw: 'export pin bookmark markdown ghim notion writeup',
        run: () => { if (typeof window.__AGY_EXPORT_MD__ === 'function') window.__AGY_EXPORT_MD__(true); }
      },
      {
        icon: '⌘',
        title: 'Xuất toàn bộ Code Blocks → Markdown (.md)',
        meta: 'Code .md',
        kw: 'export code blocks bundle markdown snippet poc nckh',
        run: () => { if (typeof window.__AGY_EXPORT_CODE__ === 'function') window.__AGY_EXPORT_CODE__(''); }
      },
      {
        icon: '>$',
        title: 'Xuất riêng lệnh Shell / Bash → Script (.sh)',
        meta: 'Shell .sh',
        kw: 'export shell bash script zsh sh ctf commands',
        run: () => { if (typeof window.__AGY_EXPORT_CODE__ === 'function') window.__AGY_EXPORT_CODE__('sh'); }
      },
      {
        icon: 'py',
        title: 'Xuất riêng script Python → (.py)',
        meta: 'Python .py',
        kw: 'export python script exploit nckh',
        run: () => { if (typeof window.__AGY_EXPORT_CODE__ === 'function') window.__AGY_EXPORT_CODE__('py'); }
      },
      {
        icon: '⇄',
        title: 'So sánh 2 khối Code (Code Diff Comparator)',
        meta: 'Diff',
        kw: 'diff compare so sanh code block patch wide inspector',
        run: () => { if (typeof window.__AGY_OPEN_DIFF_COMPARE__ === 'function') window.__AGY_OPEN_DIFF_COMPARE__(); }
      },
      {
        icon: '◈',
        title: cur.focusMode ? 'Tắt Focus Mode (Hiện lại nền)' : 'Bật Focus Mode (Ẩn nền nhanh)',
        meta: '⌘⇧B',
        kw: 'focus an nen hide background',
        run: () => {
          const next = !cur.focusMode;
          applyTheme({ focusMode: next });
          showQuickToast(next ? 'Focus Mode: BẬT' : 'Focus Mode: TẮT');
        }
      },
      {
        icon: '◈',
        title: cur.jarvisMode
          ? 'Tắt J.A.R.V.I.S. HUD Mode (Quay về Obsidian Craft)'
          : 'Bật J.A.R.V.I.S. HUD Mode + Nền động 3D Neural Core',
        meta: '⌃⌥J',
        kw: 'jarvis stark hud fui iron man mode 3d hologram bat tat',
        run: () => {
          const next = !cur.jarvisMode;
          applyTheme({ jarvisMode: next }, { crossfade: true });
          showQuickToast(next ? '◈ J.A.R.V.I.S. HUD Mode: BẬT (⌃⌥J)' : '◈ J.A.R.V.I.S. HUD Mode: TẮT');
        }
      },
      {
        icon: '✦',
        title: cur.jarvisBackdrop
          ? 'J.A.R.V.I.S. Nền động: Chuyển sang phủ HUD lên Video 4K'
          : 'J.A.R.V.I.S. Nền động: Bật 3D Fibonacci Neural Core (0 MB)',
        meta: cur.jarvisBackdrop ? '3D Core' : '4K Video',
        kw: 'jarvis backdrop wallpaper nen dong 3d fibonacci core hologram',
        run: () => {
          const next = !cur.jarvisBackdrop;
          applyTheme({ jarvisMode: true, jarvisBackdrop: next });
          showQuickToast(next ? '◈ J.A.R.V.I.S. Nền động 3D Core: BẬT' : '◈ Phủ J.A.R.V.I.S. HUD lên Video 4K');
        }
      },
      {
        icon: '⚛',
        title: cur.jarvisCore === 'reactor'
          ? 'J.A.R.V.I.S. 3D Core: Đổi sang Fibonacci Neural Sphere'
          : 'J.A.R.V.I.S. 3D Core: Đổi sang Arc Reactor Mark 85 Blueprint',
        meta: cur.jarvisCore === 'reactor' ? 'Reactor' : 'Sphere',
        kw: 'jarvis core sphere reactor arc mark 85 3d webgl',
        run: () => {
          const next = cur.jarvisCore === 'reactor' ? 'sphere' : 'reactor';
          applyTheme({ jarvisMode: true, jarvisCore: next });
          showQuickToast(next === 'reactor' ? '⚛ J.A.R.V.I.S. Core: JW-4A Malibu Silk' : '⚛ J.A.R.V.I.S. Core: JW-4C Silk Neural');
        }
      },
      {
        icon: '⚡',
        title: 'Đổi năng lượng lõi J.A.R.V.I.S. (Calm ↔ Normal ↔ Overdrive)',
        meta: (cur.jarvisEnergy || 'normal').toUpperCase(),
        kw: 'jarvis energy calm normal overdrive toc do do sang loi jw4c',
        run: () => {
          const order = ['calm', 'normal', 'overdrive'];
          const next = order[(order.indexOf(cur.jarvisEnergy || 'normal') + 1) % order.length];
          applyTheme(cur.jarvisMode ? { jarvisEnergy: next } : { jarvisMode: true, jarvisEnergy: next });
          showQuickToast(`⚡ J.A.R.V.I.S. Energy: ${next.toUpperCase()}`);
        }
      },
      {
        icon: '⊞',
        title: 'Đổi mật độ HUD J.A.R.V.I.S. (Stealth ↔ Tactical ↔ Full)',
        meta: (cur.jarvisHud || 'tactical').toUpperCase(),
        kw: 'jarvis hud density stealth tactical full an khung minimal telemetry',
        run: () => {
          const order = ['stealth', 'tactical', 'full'];
          const next = order[(order.indexOf(cur.jarvisHud || 'tactical') + 1) % order.length];
          applyTheme(cur.jarvisMode ? { jarvisHud: next } : { jarvisMode: true, jarvisHud: next });
          showQuickToast(`⊞ J.A.R.V.I.S. HUD: ${next.toUpperCase()}`);
        }
      },
      {
        icon: '◆',
        dot: '#38d2e8',
        title: 'J.A.R.V.I.S. Skin: JP-2 Malibu Arc',
        meta: cur.jarvisStyle === 'malibu' && cur.jarvisMode ? 'Active' : 'JP-2',
        kw: 'jarvis skin jp2 malibu arc palladium cyan gold stark lab calm',
        run: () => { applyTheme(cur.jarvisMode ? { jarvisStyle: 'malibu' } : { jarvisMode: true, jarvisStyle: 'malibu' }); showQuickToast('◈ JP-2 · Malibu Arc'); }
      },
      {
        icon: '◆',
        dot: '#5ca0eb',
        title: 'J.A.R.V.I.S. Skin: JP-3 MK-85 Nano',
        meta: cur.jarvisStyle === 'mark85' && cur.jarvisMode ? 'Active' : 'JP-3',
        kw: 'jarvis skin jp3 mark85 nano titanium endgame stealth sapphire gold',
        run: () => { applyTheme(cur.jarvisMode ? { jarvisStyle: 'mark85' } : { jarvisMode: true, jarvisStyle: 'mark85' }); showQuickToast('◈ JP-3 · MK-85 Nano'); }
      },
      {
        icon: '◆',
        dot: '#5496e8',
        title: 'J.A.R.V.I.S. Skin: JP-5 F.R.I.D.A.Y.',
        meta: cur.jarvisStyle === 'friday' && cur.jarvisMode ? 'Active' : 'JP-5',
        kw: 'jarvis skin jp5 friday quantum sapphire cobalt jade silver ai',
        run: () => { applyTheme(cur.jarvisMode ? { jarvisStyle: 'friday' } : { jarvisMode: true, jarvisStyle: 'friday' }); showQuickToast('◈ JP-5 · F.R.I.D.A.Y.'); }
      },
      {
        icon: '◆',
        dot: '#e5b855',
        title: 'J.A.R.V.I.S. Skin: JP-6 Stark Bifrost',
        meta: cur.jarvisStyle === 'bifrost' && cur.jarvisMode ? 'Active' : 'JP-6',
        kw: 'jarvis skin jp6 stark bifrost prism gold azure indigo',
        run: () => { applyTheme(cur.jarvisMode ? { jarvisStyle: 'bifrost' } : { jarvisMode: true, jarvisStyle: 'bifrost' }); showQuickToast('◈ JP-6 · Stark Bifrost'); }
      },
      {
        icon: '◆',
        dot: '#4ebde8',
        title: 'J.A.R.V.I.S. Skin: JP-7 Kimoyo Holo',
        meta: cur.jarvisStyle === 'kimoyo' && cur.jarvisMode ? 'Active' : 'JP-7',
        kw: 'jarvis skin jp7 wakanda kimoyo holo vibranium azure violet',
        run: () => { applyTheme(cur.jarvisMode ? { jarvisStyle: 'kimoyo' } : { jarvisMode: true, jarvisStyle: 'kimoyo' }); showQuickToast('◈ JP-7 · Kimoyo Holo'); }
      },
      {
        icon: '◆',
        dot: '#dfb558',
        title: 'J.A.R.V.I.S. Skin: JP-8 Stealth Tungsten',
        meta: cur.jarvisStyle === 'tungsten' && cur.jarvisMode ? 'Active' : 'JP-8',
        kw: 'jarvis skin jp8 orbital stealth tungsten night ops calm champagne',
        run: () => { applyTheme(cur.jarvisMode ? { jarvisStyle: 'tungsten' } : { jarvisMode: true, jarvisStyle: 'tungsten' }); showQuickToast('◈ JP-8 · Stealth Tungsten'); }
      },
      {
        icon: '🟠',
        dot: '#f5a623',
        title: cur.eyeCareAmber ? 'Tắt Golden Amber Eye-Care (Về màu gốc)' : 'Bật Golden Amber Eye-Care (Bảo vệ mắt 2 Mode)',
        meta: '⌃⌥E',
        kw: 'eyecare amber golden ho phach diu mat bao ve mat blue light filter',
        run: () => {
          const next = !cur.eyeCareAmber;
          applyTheme({ eyeCareAmber: next });
          showQuickToast(next ? '🟠 Golden Amber Eye-Care: BẬT (⌃⌥E)' : '🟠 Golden Amber Eye-Care: TẮT');
        }
      },
      {
        icon: '⚡',
        dot: '#38d9f0',
        title: 'J.A.R.V.I.S. Khởi tạo lõi: V4 Zone Storm',
        meta: 'Ignite V4',
        kw: 'jarvis ignite v4 zone storm set lightning core animation replay',
        run: () => {
          if (!cur.jarvisMode) applyTheme({ jarvisMode: true }, { crossfade: true });
          const fire = (n = 0) => {
            if (typeof window.__AGY_JARVIS_IGNITE__ === 'function') {
              window.__AGY_JARVIS_IGNITE__('v4');
              showQuickToast('⚡ J.A.R.V.I.S. Ignition: V4 Zone Storm');
            } else if (n < 18) setTimeout(() => fire(n + 1), 120);
          };
          setTimeout(() => fire(0), cur.jarvisMode ? 20 : 180);
        }
      },
      {
        icon: '◈',
        dot: '#38d9f0',
        title: 'J.A.R.V.I.S. Khởi tạo lõi: V1 Neural Wake',
        meta: 'Ignite V1',
        kw: 'jarvis ignite v1 neural wake edge matrix core animation replay',
        run: () => {
          if (!cur.jarvisMode) applyTheme({ jarvisMode: true }, { crossfade: true });
          const fire = (n = 0) => {
            if (typeof window.__AGY_JARVIS_IGNITE__ === 'function') {
              window.__AGY_JARVIS_IGNITE__('v1');
              showQuickToast('◈ J.A.R.V.I.S. Ignition: V1 Neural Wake');
            } else if (n < 18) setTimeout(() => fire(n + 1), 120);
          };
          setTimeout(() => fire(0), cur.jarvisMode ? 20 : 180);
        }
      },
      {
        icon: '⚡',
        dot: '#38bdf8',
        title: cur.jarvisArcs !== false ? 'Tắt tia sét nền J.A.R.V.I.S. (V-ARC)' : 'Bật tia sét nền J.A.R.V.I.S. (V-ARC)',
        meta: cur.jarvisArcs !== false ? 'Đang bật' : 'Đang tắt',
        kw: 'jarvis v-arc set tia set sparks ambient lightning plasma',
        run: () => {
          const next = cur.jarvisArcs === false;
          applyTheme({ jarvisArcs: next });
          showQuickToast(next ? '⚡ Tia sét V-ARC: BẬT' : '⚡ Tia sét V-ARC: TẮT');
        }
      },
      {
        icon: '🔊',
        dot: '#34d399',
        title: cur.jarvisArcSfx !== false ? 'Tắt âm thanh tia sét V-ARC (AB-2)' : 'Bật âm thanh tia sét V-ARC (AB-2)',
        meta: cur.jarvisArcSfx !== false ? `${cur.jarvisArcSfxVol ?? 35}% · ${cur.jarvisArcSfxScope === 'active' ? 'Surge/Hold' : 'Tất cả'}` : 'Đang tắt',
        kw: 'jarvis arc sfx ab-2 am thanh tia set tieng set lightning sound thunder',
        run: () => {
          const next = cur.jarvisArcSfx === false;
          applyTheme({ jarvisArcSfx: next });
          showQuickToast(next ? '🔊 Tiếng sét AB-2: BẬT' : '🔇 Tiếng sét AB-2: TẮT');
        }
      },
      {
        icon: '◈',
        dot: '#8b9cf9',
        title: 'Đổi phạm vi tiếng sét V-ARC (Tất cả Êm ↔ Chỉ Surge & Tương tác)',
        meta: cur.jarvisArcSfxScope === 'active' ? 'Chỉ Surge/Hold' : 'Tất cả (Êm)',
        kw: 'jarvis arc sfx scope all active surge hold pham vi tieng set ab-2',
        run: () => {
          const next = cur.jarvisArcSfxScope === 'active' ? 'all' : 'active';
          applyTheme({ jarvisArcSfxScope: next });
          showQuickToast(next === 'active' ? '⚡ Tiếng sét AB-2: Chỉ Surge, V4 & Plasma Hold' : '⚡ Tiếng sét AB-2: Phát tất cả ở mức êm');
        }
      },
      {
        icon: '◔',
        dot: '#94a3b8',
        title: 'Đổi kiểu đồng hồ Home (Editorial / Orbital 24h / Minimal Zen)',
        meta: (() => {
          let cs = 'editorial';
          try {
            cs = typeof window.__AGY_GET_CLOCK_STYLE__ === 'function'
              ? window.__AGY_GET_CLOCK_STYLE__()
              : (localStorage.getItem('agy_clock_style_v1') || 'editorial');
          } catch (e) {}
          return cs === 'orbital' ? 'Orbital 24h' : (cs === 'minimal' ? 'Minimal Zen' : 'Editorial');
        })(),
        kw: 'clock orbital 24h editorial minimal zen dong ho home c1',
        run: () => {
          if (typeof window.__AGY_CYCLE_CLOCK_STYLE__ === 'function') window.__AGY_CYCLE_CLOCK_STYLE__();
          else showQuickToast('Hãy về màn hình New Conversation để đổi kiểu đồng hồ');
        }
      },
      {
        icon: '✕',
        dot: '#fb7185',
        title: window.__AGY_TURN_FILTER__ === 'err' ? 'Bỏ lọc Turn Lỗi (ERR)' : 'Lọc Turn có Lỗi (ERR)',
        meta: window.__AGY_TURN_FILTER__ === 'err' ? 'Active' : 'Filter',
        kw: 'loc turn loi error log debug terminal stderr fail',
        run: () => { if (typeof window.__AGY_SET_TURN_FILTER__ === 'function') window.__AGY_SET_TURN_FILTER__('err'); }
      },
      {
        icon: '±',
        dot: '#38bdf8',
        title: window.__AGY_TURN_FILTER__ === 'diff' ? 'Bỏ lọc Turn Diff' : 'Lọc Turn có Diff Patch',
        meta: window.__AGY_TURN_FILTER__ === 'diff' ? 'Active' : 'Filter',
        kw: 'loc turn diff patch thay doi code git',
        run: () => { if (typeof window.__AGY_SET_TURN_FILTER__ === 'function') window.__AGY_SET_TURN_FILTER__('diff'); }
      },
      {
        icon: '🛡',
        dot: '#fbbf24',
        title: window.__AGY_TURN_FILTER__ === 'cve' ? 'Bỏ lọc Turn CVE' : 'Lọc Turn có CVE',
        meta: window.__AGY_TURN_FILTER__ === 'cve' ? 'Active' : 'Filter',
        kw: 'loc turn cve lo hong bao mat pentest security',
        run: () => { if (typeof window.__AGY_SET_TURN_FILTER__ === 'function') window.__AGY_SET_TURN_FILTER__('cve'); }
      },
      ...(window.__AGY_TURN_FILTER__ ? [{
        icon: '↺',
        title: 'Bỏ lọc Turn (Hiện tất cả lượt chat)',
        meta: 'Clear',
        kw: 'bo loc turn hien tat ca reset clear filter',
        run: () => { if (typeof window.__AGY_SET_TURN_FILTER__ === 'function') window.__AGY_SET_TURN_FILTER__(''); }
      }] : []),
      {
        icon: '🧹',
        title: 'Giải phóng RAM Antigravity (V8 Major GC + VRAM + Daemon)',
        meta: 'RAM Purge',
        kw: 'ram purge gc memory trim giai phong bo nho toi uu cache v8',
        run: () => { if (typeof window.__AGY_PURGE_RAM__ === 'function') window.__AGY_PURGE_RAM__(); }
      },
      {
        icon: '⚡',
        title: 'System RAM Purge toàn máy macOS (Xả Inactive File Cache · Touch ID)',
        meta: 'macOS Purge',
        kw: 'system ram purge macos inactive cache giai phong ram may touch id',
        run: () => { if (typeof window.__AGY_PURGE_RAM__ === 'function') window.__AGY_PURGE_RAM__({ sys: true }); }
      },
      {
        icon: cur.masterMute ? '🔊' : '🔇',
        title: cur.masterMute ? 'Bật lại toàn bộ âm thanh (Tắt Master Mute)' : 'Tắt toàn bộ âm thanh ngay (Master Mute · AMB-5 / SFX / Voice)',
        meta: cur.masterMute ? 'Muted' : 'Sound ON',
        kw: 'mute tat am thanh im lang sound sfx voice amb5',
        run: () => { if (typeof window.__AGY_TOGGLE_MUTE__ === 'function') window.__AGY_TOGGLE_MUTE__(); }
      },
      {
        icon: '💎',
        title: 'Độ trong suốt kính: Crystal Clear (Sáng trong khoe Video 4K)',
        meta: 'Dim 18%',
        kw: 'glass preset crystal clear trong suot video 4k normal mode',
        run: () => { applyTheme({ dimming: 18, aiCardOpacity: 24, vignette: 8, glowIntensity: 85 }); showQuickToast('💎 Kính: Crystal Clear'); }
      },
      {
        icon: '◈',
        title: 'Độ trong suốt kính: Balanced Obsidian (Cân bằng chuẩn)',
        meta: 'Dim 28%',
        kw: 'glass preset balanced obsidian can bang normal mode',
        run: () => { applyTheme({ dimming: 28, aiCardOpacity: 36, vignette: 16, glowIntensity: 65 }); showQuickToast('◈ Kính: Balanced Obsidian'); }
      },
      {
        icon: '🖤',
        title: 'Độ trong suốt kính: Deep Ink (Tối sâu tập trung đọc code)',
        meta: 'Dim 56%',
        kw: 'glass preset deep ink toi sau tap trung code normal mode',
        run: () => { applyTheme({ dimming: 56, aiCardOpacity: 64, vignette: 32, glowIntensity: 45 }); showQuickToast('🖤 Kính: Deep Ink'); }
      },
      {
        icon: '🎞',
        title: 'Mở thanh Filmstrip Scene Bar (Chọn nhanh hình nền / Video 4K)',
        meta: '⌃⌥W',
        kw: 'filmstrip scene bar wallpaper video chon nhanh hinh nen thu vien',
        run: () => { if (typeof window.__AGY_TOGGLE_FILMSTRIP__ === 'function') window.__AGY_TOGGLE_FILMSTRIP__(); }
      },
      {
        icon: '⏭',
        title: 'Chuyển cảnh nền tiếp theo (Next Video / Wallpaper)',
        meta: '⌃⌥N',
        kw: 'next scene wallpaper video playlist doi canh chuyen nen',
        run: () => { if (typeof cycleNextScene === 'function') cycleNextScene(1, true); }
      },
      {
        icon: cur.videoPaused ? '▶' : '⏸',
        title: cur.videoPaused ? 'Phát tiếp Video nền' : 'Tạm dừng Video nền',
        meta: '⌃⌥P',
        kw: 'pause play video dung phat',
        run: () => {
          const next = !cur.videoPaused;
          applyTheme({ videoPaused: next });
          showQuickToast(next ? '⏸ Đã tạm dừng video' : '▶ Tiếp tục phát video');
        }
      },
      {
        icon: '🛡',
        title: document.documentElement.dataset.agyRedact === '1'
          ? 'Tắt Privacy Redaction (Hiện lại Token, API Key, IP, Path)'
          : 'Bật Privacy Redaction (Che tự động JWT, API Key, Bearer, IP, /Users)',
        meta: '⌃⌥R',
        kw: 'redact privacy mask token jwt api key ip che bi mat chup anh clean shot pro',
        run: () => { if (typeof window.__AGY_TOGGLE_REDACT__ === 'function') window.__AGY_TOGGLE_REDACT__(); }
      },
      {
        icon: '📷',
        title: document.documentElement.dataset.agyCleanShot === '1'
          ? 'Tắt Clean Screenshot Mode (Hiện lại Sidebar & HUD)'
          : 'Bật Clean Screenshot Mode (Ẩn Sidebar, Operator & HUD để chụp sạch)',
        meta: '⌃⌥S',
        kw: 'clean screenshot privacy chup man hinh an sidebar rieng tu',
        run: () => { if (typeof window.__AGY_TOGGLE_CLEAN_SHOT__ === 'function') window.__AGY_TOGGLE_CLEAN_SHOT__(); }
      },
      {
        icon: '☾',
        title: cur.nightDim ? 'Tắt Tự dịu Sáng / Tối / Đêm' : 'Bật Tự dịu Sáng / Tối / Đêm (19h +5% · 22h +10% & tông ấm)',
        meta: cur.nightDim ? 'Đang bật' : 'Đang tắt',
        kw: 'night circadian dem toi diu mat day evening',
        run: () => {
          const next = !cur.nightDim;
          applyTheme({ nightDim: next });
          showQuickToast(next ? '☾ Auto Day/Night Profile: BẬT' : '☾ Auto Day/Night Profile: TẮT');
        }
      },
      {
        icon: '✦',
        title: cur.thinkingGlow ? 'Tắt Arc-Reactor Thinking Core (Viền & Tia năng lượng)' : 'Bật Arc-Reactor Thinking Core (Viền & Tia năng lượng AI)',
        meta: cur.thinkingGlow ? 'Đang bật' : 'Đang tắt',
        kw: 'thinking glow arc reactor jarvis composer vien tho',
        run: () => {
          const next = !cur.thinkingGlow;
          applyTheme({ thinkingGlow: next });
          showQuickToast(next ? 'Arc-Reactor Thinking Core: BẬT' : 'Arc-Reactor Thinking Core: TẮT');
        }
      },
      {
        icon: '🐾',
        title: cur.composerPet !== false
          ? 'Ẩn Pet trên thanh chat (Yuki Shiba / Solaris Drone)'
          : 'Hiện Pet tương tác trên thanh chat (Yuki Shiba / Solaris Drone)',
        meta: cur.composerPet !== false ? 'Đang bật' : 'Đang tắt',
        kw: 'pet shiba yuki solaris kuro cat meo drone companion thu cung thanh chat composer',
        run: () => {
          const next = cur.composerPet === false;
          applyTheme({ composerPet: next });
          showQuickToast(next ? '🐾 Composer Pet: BẬT (Click để nựng · Shift+Click ném bóng · Kéo ngang)' : '🐾 Composer Pet: TẮT');
        }
      },
      ...(cur.composerPet !== false ? [{
        icon: '🎾',
        title: 'Chơi ném bóng / Bắn tia Arc với Pet (Yuki Shiba / Solaris)',
        meta: 'Shift+Click',
        kw: 'pet fetch ball arc crystal yuki solaris choi nem bong laser',
        run: () => {
          if (typeof window.__AGY_PET_PLAY_NOW__ === 'function' && window.__AGY_PET_PLAY_NOW__()) {
            showQuickToast('🎾 Pet đang chạy bắt bóng / Arc Crystal!');
          } else {
            showQuickToast('🐾 Pet đang ngủ hoặc chưa sẵn sàng trên thanh chat');
          }
        }
      }] : []),
      ...(cur.jarvisMode && cur.composerPet !== false ? [{
        icon: '⚡',
        title: 'Solaris Drone: Phóng tia sét vào khung chat / Lõi Core',
        meta: 'Arc Strike',
        kw: 'pet solaris lightning arc strike set khung chat composer rim minicore bifrost loi 3d jarvis',
        run: () => {
          if (typeof window.__AGY_PET_LONG_ARC__ === 'function' && window.__AGY_PET_LONG_ARC__('auto')) {
            showQuickToast('⚡ Solaris Drone đang phóng tia sét plasma!');
          } else {
            showQuickToast('🐾 Solaris đang ngủ hoặc chưa bật ⚡ Tia sét V-ARC');
          }
        }
      }] : []),
      {
        icon: '🔊',
        title: cur.bootSfx !== false
          ? 'Tắt âm thanh hiệu ứng (Intro / Bắt đầu & Xong task / Pet)'
          : 'Bật âm thanh hiệu ứng (Intro / Bắt đầu & Xong task / Pet)',
        meta: cur.bootSfx !== false ? 'Đang bật' : 'Đang tắt',
        kw: 'sfx sound am thanh hieu ung chime task start done intro pet',
        run: () => {
          const next = cur.bootSfx === false;
          applyTheme({ bootSfx: next });
          if (next && typeof window.__AGY_SFX__ === 'function') window.__AGY_SFX__('task_start', { force: true });
          showQuickToast(next ? '🔊 Âm thanh hiệu ứng: BẬT' : '🔇 Âm thanh hiệu ứng: TẮT');
        }
      },
      {
        icon: '↻',
        title: 'Chạy lại Boot Intro (Tự động theo Mode hiện tại)',
        meta: cur.jarvisMode ? 'J.A.R.V.I.S.' : 'Obsidian',
        kw: 'replay boot intro khoi dong obsidian jarvis',
        run: () => mountBootSequence(true)
      },
      {
        icon: '◈',
        title: 'Xem trước J.A.R.V.I.S. Helmet Boot Intro (MK-85 Cinematic)',
        meta: '~6.4s FUI',
        kw: 'replay boot intro jarvis stark helmet iron man mk85',
        run: () => mountBootSequence(true, 'jarvis')
      },
      {
        icon: '✦',
        title: 'Xem trước Obsidian Studio Boot Intro (Normal Mode)',
        meta: '~5.6s Studio',
        kw: 'replay boot intro obsidian studio normal mode',
        run: () => mountBootSequence(true, 'normal')
      },
      {
        icon: '✦',
        title: 'Rust Auto-Tune Profile cho hình nền đang bật',
        meta: 'Auto Color/Dim',
        kw: 'rust auto tune profile mau nen analyze optimize dep dong bo',
        run: () => {
          const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
          const stNow = getState();
          const url = stNow.wpMode === 'video' ? (stNow.customVideo || '') : (stNow.customWp || '');
          if (!base || !url) {
            showQuickToast('Hãy chọn 1 ảnh/video cá nhân trước khi Auto-Tune');
            return;
          }
          const hdrs = { 'Content-Type': 'application/json' };
          if (window.__AGY_MEDIA_TOKEN__) hdrs['X-Agy-Token'] = String(window.__AGY_MEDIA_TOKEN__);
          showQuickToast('✦ Rust đang phân tích màu & ánh sáng nền...');
          fetch(`${base}/analyze_media`, { method: 'POST', headers: hdrs, body: JSON.stringify({ url }) })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (!d || !d.ok || !d.profile) {
                showQuickToast('Không thể phân tích hình nền này');
                return;
              }
              const key = canonicalMediaKey(url);
              const profiles = { ...(getState().mediaProfiles || {}) };
              if (key) profiles[key] = d.profile;
              applyTheme({ ...d.profile, mediaProfiles: profiles });
              const a = d.analysis || {};
              const wcag = a.wcagGrade ? ` · WCAG ${a.wcagGrade}${a.textContrast ? ` (${a.textContrast}:1)` : ''}` : '';
              showQuickToast(`✦ Auto-Tune: ${a.mood || 'Custom'} · Dim ${d.profile.dimming}%${wcag}`);
            })
            .catch(() => showQuickToast('Lỗi kết nối Rust daemon'));
        }
      },
      {
        icon: '↩',
        title: 'Rollback Config (Khôi phục snapshot trước từ Time-Machine)',
        meta: 'Time-Machine',
        kw: 'rollback undo restore khoi phuc backup snapshot config rust',
        run: () => {
          const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
          if (!base) {
            showQuickToast('Rust daemon chưa kết nối');
            return;
          }
          const hdrs = { 'Content-Type': 'application/json' };
          if (window.__AGY_MEDIA_TOKEN__) hdrs['X-Agy-Token'] = String(window.__AGY_MEDIA_TOKEN__);
          fetch(`${base}/rollback_config`, { method: 'POST', headers: hdrs, body: '{}' })
            .then((r) => r.json().catch(() => null).then((d) => ({ ok: r.ok, d })))
            .then(({ ok, d }) => {
              if (!ok || !d || !d.ok || !d.config) {
                showQuickToast((d && d.error) || 'Chưa có snapshot cấu hình để khôi phục');
                return;
              }
              applyTheme(d.config, { skipSave: true, crossfade: true });
              showQuickToast('↩ Đã khôi phục cấu hình trước đó (Time-Machine)');
            })
            .catch(() => showQuickToast('Lỗi kết nối Rust daemon'));
        }
      },
      {
        icon: '⌨',
        title: 'Mở bảng tra cứu phím tắt (Shortcut Cheat Sheet)',
        meta: '⌃⌥/',
        kw: 'shortcut cheat sheet phim tat huong dan keybind help ?',
        run: () => openShortcutCheatSheet()
      },
      {
        icon: '💾',
        title: 'Xuất Backup cấu hình đầy đủ (.json + Prompt Templates)',
        meta: 'Profile v2',
        kw: 'export backup profile json sao luu cai dat prompt templates',
        run: () => {
          const payload = { _schema: 'agy-theme-profile-v2', _exportedAt: new Date().toISOString(), ...getState() };
          try {
            const pt = localStorage.getItem('agy_prompt_templates_v1');
            if (pt) payload._promptTemplates = JSON.parse(pt);
            const cs = localStorage.getItem('agy_clock_style_v1');
            if (cs) payload._clockStyle = cs;
            const pp = localStorage.getItem('agy_pet_right_v1');
            if (pp) payload._petPos = pp;
          } catch (e) {}
          const dateStr = new Date().toISOString().slice(0, 10);
          const fname = `antigravity-theme-backup-${dateStr}.json`;
          const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = fname;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          showQuickToast(`💾 Đã xuất Profile Backup → ${fname}`);
        }
      },
      {
        icon: '⚙',
        title: 'Mở Custom Theme Studio đầy đủ',
        meta: 'Studio',
        kw: 'studio settings cai dat mo',
        run: () => openCustomThemeModal()
      }
    );

    COMBOS.forEach((cb) => {
      items.push({
        icon: '★',
        title: cb.label,
        meta: cb.hint,
        kw: 'combo preset ' + cb.label.toLowerCase(),
        run: () => {
          applyTheme({ ...cb.cfg, focusMode: false, videoPaused: false, wpEnabled: true });
          showQuickToast(`Đã áp dụng ${cb.label}`);
        }
      });
    });

    (cur.savedProfiles || []).forEach((prof) => {
      if (!prof || !prof.cfg) return;
      items.push({
        icon: '★',
        title: `Preset: ${prof.name}`,
        meta: 'Cá nhân',
        kw: 'preset profile ' + String(prof.name || '').toLowerCase(),
        run: () => {
          applyTheme({ ...prof.cfg, focusMode: false });
          showQuickToast(`Đã áp dụng Preset "${prof.name}"`);
        }
      });
    });

    PALETTES.forEach(([key, label, desc]) => {
      items.push({
        icon: '●',
        title: `Bảng màu: ${label}`,
        meta: cur.uiPalette === key ? 'Đang dùng' : desc,
        kw: `palette mau ${key} ${label.toLowerCase()}`,
        run: () => {
          applyTheme({ uiPalette: key });
          showQuickToast(`Bảng màu: ${label}`);
        }
      });
    });

    getMediaLibrary('video').forEach((v) => {
      items.push({
        icon: '🎬',
        title: v.name || 'Saved Video',
        meta: 'Video',
        kw: 'video nen ' + String(v.name || '').toLowerCase(),
        run: () => switchMedia('video', v)
      });
    });

    getMediaLibrary('image').forEach((im) => {
      items.push({
        icon: '🖼',
        title: im.name || 'Saved Image',
        meta: 'Ảnh nền',
        kw: 'image anh nen ' + String(im.name || '').toLowerCase(),
        run: () => switchMedia('image', im)
      });
    });

    (window.__AGY_LOCAL_PORTS__ || []).forEach((p) => {
      if (!p || !p.port) return;
      const url = `http://127.0.0.1:${p.port}`;
      items.push({
        icon: '◉',
        title: `Port :${p.port} — ${p.service || 'TCP'} (${p.process || 'proc'})`,
        meta: `PID ${p.pid} · Copy URL`,
        kw: `port radar listen tcp local ${p.port} ${p.process || ''} ${p.service || ''} ${p.addr || ''}`,
        run: () => {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(url).then(() => showQuickToast(`◉ Đã copy ${url}`)).catch(() => showQuickToast(url));
          } else {
            showQuickToast(url);
          }
        }
      });
    });

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      it._hay = normVi(`${it.title} ${it.meta || ''} ${it.kw || ''}`);
    }
    return items;
  }

  let catalogCache = null;
  function getCatalogItems(rebuild = false) {
    if (!catalogCache || rebuild) catalogCache = buildCatalogItems();
    return catalogCache;
  }

  function buildActions(query) {
    const codecItems = buildCodecActions(query);
    if (codecItems) return codecItems;
    const q = normVi(query).trim();
    const dyn = [];
    const dimMatch = q.match(/^(?:dim\s*)?(\d{1,2})$/);
    if (dimMatch) {
      const target = Math.max(0, Math.min(92, parseInt(dimMatch[1], 10)));
      dyn.push({
        icon: '◐',
        title: `Đặt độ tối nền (Dim): ${target}%`,
        meta: 'Áp dụng ngay',
        run: () => { applyTheme({ dimming: target }); showQuickToast(`Độ tối nền: ${target}%`); }
      });
    }
    const cat = getCatalogItems(false);
    if (!q) return dyn.length ? dyn.concat(cat).slice(0, 14) : cat.slice(0, 14);
    const toks = q.split(/\s+/).filter(Boolean);
    const out = dyn.slice();
    for (let i = 0; i < cat.length && out.length < 14; i++) {
      const hay = cat[i]._hay;
      let ok = true;
      for (let ti = 0; ti < toks.length; ti++) {
        if (!hay.includes(toks[ti])) { ok = false; break; }
      }
      if (ok) out.push(cat[i]);
    }
    return out;
  }

  const backdrop = document.createElement('div');
  backdrop.id = EXISTING_ID;
  backdrop.style.cssText = 'position:fixed;inset:0;z-index:2147482500;background:rgba(2,4,9,0.64);display:flex;align-items:flex-start;justify-content:center;padding-top:13vh;font-family:system-ui,-apple-system,sans-serif;';

  const opName = escapeHtml(String(st.bootOperator || 'MINH').trim().toUpperCase());
  const box = document.createElement('div');
  box.style.cssText = 'position:relative;width:min(540px,92vw);background:rgba(7,10,17,0.97);border:1px solid rgba(255,255,255,0.12);border-radius:14px;box-shadow:0 22px 64px rgba(0,0,0,0.84),0 0 0 1px rgba(255,255,255,0.04);overflow:hidden;color:#f1f5f9;';

  box.innerHTML = `
    <div style="height:1.5px;background:linear-gradient(90deg,transparent 0%,${accent} 50%,transparent 100%);opacity:0.85;"></div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 15px 0;font-family:'SF Mono',ui-monospace,monospace;font-size:9.5px;letter-spacing:0.16em;color:rgba(148,163,184,0.72);">
      <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:5px;height:5px;border-radius:999px;background:${accent};box-shadow:0 0 8px ${accent};"></span>J.A.R.V.I.S. COMMAND DECK · <span style="color:${accent};font-weight:600;">${opName}</span></span>
      <span style="opacity:0.75;">⌃⌥K</span>
    </div>
    <div style="display:flex;align-items:center;gap:10px;padding:10px 15px 11px;border-bottom:1px solid rgba(255,255,255,0.08);">
      <span style="color:${accent};font-size:14px;">✦</span>
      <input id="agy-pal-input" type="text" placeholder="Lệnh: b64d, url, hex, jwt, hash, ts, json, dim 65, clean, focus..." autocomplete="off" spellcheck="false" style="flex:1;background:transparent;border:none!important;outline:none!important;box-shadow:none!important;color:#f8fafc;font-size:13.5px;" />
      <span style="font-size:10px;color:#71717a;font-family:'SF Mono',ui-monospace,monospace;padding:2px 6px;border-radius:5px;border:1px solid rgba(255,255,255,0.10);">ESC</span>
    </div>
    <div id="agy-pal-preview" style="display:none;padding:9px 14px;border-bottom:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.02);font-family:'SF Mono',ui-monospace,monospace;"></div>
    <div id="agy-pal-list" style="max-height:330px;overflow-y:auto;padding:6px;"></div>
    <div id="agy-pal-ports" style="display:none;align-items:center;gap:6px;padding:6px 14px;border-top:1px solid rgba(255,255,255,0.06);background:rgba(255,255,255,0.015);overflow-x:auto;white-space:nowrap;font-family:'SF Mono',ui-monospace,monospace;font-size:10px;color:#94a3b8;"></div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 14px;border-top:1px solid rgba(255,255,255,0.07);font-size:10.5px;color:#71717a;">
      <span>↑↓ chọn · Enter áp dụng</span>
      <span id="agy-pal-telem" style="font-family:'SF Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums;color:rgba(203,213,225,0.72);"></span>
    </div>
  `;
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);

  const telemEl = box.querySelector('#agy-pal-telem');
  const formatPalTelem = (t) => {
    if (!t) return '';
    const bits = [];
    if (t.agyRamMb > 0) {
      const agyStr = t.agyRamMb >= 1024 ? `${(t.agyRamMb / 1024).toFixed(2)}G` : `${t.agyRamMb}M`;
      bits.push(`AGY ${agyStr}${t.agyProcCount ? `(${t.agyProcCount})` : ''}`);
    }
    if (t.daemonRamKb > 0) bits.push(`DMN ${(t.daemonRamKb / 1024).toFixed(1)}M`);
    if (typeof t.cpuPct === 'number') bits.push(`CPU ${t.cpuPct}%`);
    if (typeof t.batteryPct === 'number') bits.push(`PWR ${t.batteryPct}%${t.charging ? '⚡' : ''}`);
    return bits.join(' · ');
  };
  if (telemEl && window.__AGY_LAST_TELEM__) telemEl.textContent = formatPalTelem(window.__AGY_LAST_TELEM__);
  const mediaBase = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
  const portsEl = box.querySelector('#agy-pal-ports');
  const renderPortBar = (ports) => {
    if (!portsEl || !portsEl.isConnected || !Array.isArray(ports) || ports.length === 0) return;
    const shown = ports.slice(0, 8);
    portsEl.style.display = 'flex';
    portsEl.innerHTML = `<span style="color:${accent};letter-spacing:0.12em;font-weight:600;flex-shrink:0;">PORTS</span>` + shown.map((p) =>
      `<button type="button" data-port="${p.port}" title="${escapeHtml(`${p.service} · ${p.process} (PID ${p.pid}) @ ${p.addr}:${p.port} — Click để copy URL`)}" style="padding:2px 6.5px;border-radius:5px;border:1px solid rgba(255,255,255,0.11);background:rgba(255,255,255,0.04);color:#cbd5e1;font-family:inherit;font-size:10px;cursor:pointer;flex-shrink:0;">:${p.port} <span style="color:#64748b;">${escapeHtml(String(p.service || p.process || '').slice(0, 12))}</span></button>`
    ).join('');
    portsEl.querySelectorAll('button[data-port]').forEach((b) => {
      b.addEventListener('click', () => {
        const u = `http://127.0.0.1:${b.dataset.port}`;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(u).then(() => showQuickToast(`◉ Đã copy ${u}`)).catch(() => showQuickToast(u));
        } else {
          showQuickToast(u);
        }
      });
    });
  };
  if (Array.isArray(window.__AGY_LOCAL_PORTS__) && window.__AGY_LOCAL_PORTS__.length) {
    renderPortBar(window.__AGY_LOCAL_PORTS__);
  }
  if (mediaBase) {
    const hdrs = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
    if (telemEl) {
      fetch(`${mediaBase}/sys_telemetry`, { headers: hdrs })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && d.ok && telemEl.isConnected) {
            window.__AGY_LAST_TELEM__ = d;
            telemEl.textContent = formatPalTelem(d);
          }
        })
        .catch(() => {});
    }
    fetch(`${mediaBase}/local_ports`, { headers: hdrs })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.ok && Array.isArray(d.ports) && box.isConnected) {
          window.__AGY_LOCAL_PORTS__ = d.ports;
          renderPortBar(d.ports);
          getCatalogItems(true);
          if (input && input.value.trim()) render();
        }
      })
      .catch(() => {});
  }

  const input = box.querySelector('#agy-pal-input');
  const previewEl = box.querySelector('#agy-pal-preview');
  const listEl = box.querySelector('#agy-pal-list');
  const prevFocusEl = (document.activeElement && document.activeElement !== document.body && document.activeElement.isConnected)
    ? document.activeElement
    : null;
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Quick Command Palette');
  let filtered = [];
  let listButtons = [];
  let selIdx = 0;

  const palAc = new AbortController();
  function close(restoreFocus = true) {
    try { palAc.abort(); } catch (e) {}
    if (window.__AGY_PALETTE_CLOSE__ === close) window.__AGY_PALETTE_CLOSE__ = null;
    backdrop.remove();
    if (restoreFocus && prevFocusEl && prevFocusEl.isConnected && typeof prevFocusEl.focus === 'function') {
      try { prevFocusEl.focus({ preventScroll: true }); } catch (e) {}
    }
    // P16: Auto-release lazy palette factory 8s after closing to keep V8 heap slim
    if (window.__AGY_PALETTE_GC_T__) clearTimeout(window.__AGY_PALETTE_GC_T__);
    window.__AGY_PALETTE_GC_T__ = setTimeout(() => {
      window.__AGY_PALETTE_GC_T__ = 0;
      if (!document.getElementById('agy-quick-palette-backdrop') && !document.getElementById(SHEET_ID) && typeof ctx.releaseOneShotModule === 'function') {
        ctx.releaseOneShotModule('palette');
      }
    }, 8000);
  }
  window.__AGY_PALETTE_CLOSE__ = close;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || (e.ctrlKey && e.altKey && e.code === 'KeyK')) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }, { capture: true, signal: palAc.signal });

  function stylePalRow(btn, active) {
    if (!btn) return;
    btn.style.background = active ? 'rgba(255,255,255,0.11)' : 'transparent';
    btn.style.color = active ? '#ffffff' : '#d4d4d8';
    const ic = btn.firstElementChild && btn.firstElementChild.firstElementChild;
    if (ic) ic.style.color = active ? accent : '#94a3b8';
  }

  function updateSelection(nextIdx, scrollIntoView = false) {
    if (!filtered.length) return;
    const bounded = Math.max(0, Math.min(filtered.length - 1, nextIdx));
    if (bounded === selIdx && listButtons[selIdx]) return;
    const prev = selIdx;
    selIdx = bounded;
    if (listButtons[prev]) stylePalRow(listButtons[prev], false);
    if (listButtons[selIdx]) {
      stylePalRow(listButtons[selIdx], true);
      if (scrollIntoView) {
        try { listButtons[selIdx].scrollIntoView({ block: 'nearest' }); } catch (e) {}
      }
    }
  }

  function render() {
    filtered = buildActions(input.value);
    if (previewEl) {
      if (previewHtml) {
        previewEl.style.display = 'block';
        previewEl.innerHTML = previewHtml;
      } else {
        previewEl.style.display = 'none';
        previewEl.innerHTML = '';
      }
    }
    if (selIdx >= filtered.length) selIdx = Math.max(0, filtered.length - 1);
    if (filtered.length === 0) {
      listButtons = [];
      listEl.innerHTML = '<div style="padding:18px;text-align:center;font-size:12.5px;color:#71717a;">Không tìm thấy lệnh phù hợp</div>';
      return;
    }
    listEl.innerHTML = filtered.map((it, idx) => {
      const active = idx === selIdx;
      return `
        <button type="button" data-idx="${idx}" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 11px;border-radius:8px;border:none;cursor:pointer;text-align:left;transition:background-color 0.14s ease,color 0.14s ease;background:${active ? 'rgba(255,255,255,0.11)' : 'transparent'};color:${active ? '#ffffff' : '#d4d4d8'};">
          <span style="display:flex;align-items:center;gap:9px;min-width:0;">
            <span style="width:18px;text-align:center;color:${active ? accent : '#94a3b8'};font-size:12.5px;flex-shrink:0;">${it.icon}</span>
            ${it.dot ? `<span class="agy-pal-swatch" style="width:8px;height:8px;border-radius:50%;background:${escapeHtml(it.dot)};flex-shrink:0;box-shadow:0 0 0 1px rgba(255,255,255,0.20);"></span>` : ''}
            <span style="font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.title)}</span>
          </span>
          <span style="font-size:11px;color:#71717a;flex-shrink:0;font-family:ui-monospace,monospace;">${escapeHtml(it.meta || '')}</span>
        </button>
      `;
    }).join('');
    listButtons = Array.from(listEl.querySelectorAll('button[data-idx]'));
    for (let i = 0; i < listButtons.length; i++) {
      const btn = listButtons[i];
      btn.addEventListener('mouseenter', () => {
        updateSelection(parseInt(btn.dataset.idx, 10) || 0, false);
      });
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10) || 0;
        const picked = filtered[idx];
        close(false);
        if (picked && typeof picked.run === 'function') picked.run();
      });
    }
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  input.addEventListener('input', () => {
    selIdx = 0;
    render();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || (e.ctrlKey && e.altKey && e.code === 'KeyK')) {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) updateSelection((selIdx + 1) % filtered.length, true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) updateSelection((selIdx - 1 + filtered.length) % filtered.length, true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = filtered[selIdx];
      close(false);
      if (picked && typeof picked.run === 'function') picked.run();
    }
  });

  render();
  input.focus();
};
