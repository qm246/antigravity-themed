window.__AGY_LAZY_STUDIO__ = function(ctx) {
  const {
    THEMES,
    THEME_KEYS,
    DEFAULT_THEME_KEY,
    DARK_BUBBLES,
    DARK_BUBBLE_KEYS,
    UI_PALETTE_KEYS,
    resolveUiTheme,
    PROFILE_FIELDS,
    extractProfileSnapshot,
    isVideoBatteryBlocked,
    ALL_STORAGE_KEYS,
    CHECK_SVG,
    INPUT_STYLES,
    showQuickToast,
    escapeHtml,
    canonicalMediaKey,
    isSameMediaUrl,
    deriveMediaName,
    getMediaLibrary,
    upsertSavedMedia,
    removeSavedMediaFromStore,
    normalizeGreetingLines,
    getState,
    resolveMediaUrl,
    sanitizeCssUrl,
    applyTheme,
    syncEmptyGreeting,
    cycleNextScene,
    mountBootSequence,
    triggerSketchBloomReveal,
  } = ctx;

  function ensureStudioStyles() {
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!baseMedia) return;
    const baseLink = document.getElementById('antigravity-custom-theme-base-css');
    const verMatch = baseLink ? String(baseLink.getAttribute('href') || '').match(/[?&]v=([^&]+)/) : null;
    const qs = verMatch ? `?v=${verMatch[1]}` : '';
    const wantHref = `${baseMedia}/engine/studio.css${qs}`;
    let el = document.getElementById('agy-studio-craft-style');
    if (el && el.tagName !== 'LINK') {
      el.remove();
      el = null;
    }
    if (!el) {
      el = document.createElement('link');
      el.id = 'agy-studio-craft-style';
      el.rel = 'stylesheet';
      el.href = wantHref;
      (document.head || document.documentElement).appendChild(el);
    } else if (el.getAttribute('href') !== wantHref) {
      el.href = wantHref;
    }
  }

  const PALETTE_META = {
    'auto': { label: 'Theo Preset gốc', desc: 'Giữ màu của preset nền', swatch: '#64748b', sec: '#94a3b8', bg: '#0c1018' },
    'obsidian_ash': { label: 'Obsidian Ash', desc: 'Đen than & viền bạc mảnh', swatch: '#cbd5e1', sec: '#64748b', bg: '#080a0f' },
    'gothic_mist': { label: 'Gothic Mist', desc: 'Sương lạnh & ánh trăng thép', swatch: '#94a3b8', sec: '#60a5fa', bg: '#090d15' },
    'storm_indigo': { label: 'Storm Indigo', desc: 'Bão đêm chàm dịu Night Sky', swatch: '#8b96ec', sec: '#5cb8e6', bg: '#090c16' },
    'amber_dusk': { label: 'Amber Dusk', desc: 'Hoàng hôn trầm dịu mắt khuya', swatch: '#cfa37a', sec: '#b0723b', bg: '#0f0c0a' },
    'crimson_noir': { label: 'Crimson Noir', desc: 'Đen tuyền nhấn đỏ trầm', swatch: '#c85a68', sec: '#963b47', bg: '#0e080b' },
    'abyssal_pitch': { label: 'Abyssal Pitch', desc: 'OLED đen sâu giảm chói tối đa', swatch: '#a1a1aa', sec: '#3f3f46', bg: '#050609' },
    'emerald_term': { label: 'Emerald Terminal', desc: 'Than tối nhấn xanh ngọc dịu', swatch: '#4ec79b', sec: '#268a68', bg: '#080e0d' },
    'adaptive': { label: 'Auto-Video Accent', desc: 'Trích màu hài hòa từ video', swatch: '#94a3b8', sec: '#64748b', bg: '#0a0e16' },
    'custom': { label: 'Màu tự chọn', desc: 'Phối màu từ Color Picker', swatch: '#cbd5e1', sec: '#94a3b8', bg: '#0a0d14' }
  };

  const BUBBLE_DESC = {
    'Obsidian Stealth': 'Đen lì tối giản • 0 glow, viền hairline bạc mảnh',
    'Gothic Fog': 'Sương mù lạnh & viền thép xám • Hợp video Rừng thông / Mưa',
    'Crimson Noir': 'Đen tuyền pha ánh đỏ ruby kín đáo • Gothic / Red Team',
    'Smoked Glass': 'Kính khói bán trong suốt xuyên sương mù • Bóng chữ sắc nét',
    'Tactical Terminal': 'Bo góc sắc 6px + thanh nhấn trái đồng bộ bảng màu Dark',
    'Frosted Obsidian': 'Kính tối cao cấp có vạch phản xạ đỉnh 1px sáng sắc nét',
    'Midnight Ink': 'Mực đêm sâu pha viền chàm dịu • Siêu hợp Night Sky 4K'
  };

  const INPUT_META = {
    'obsidian_glass': { label: 'Obsidian Specular Rim', desc: 'Kính tối đồng bộ Obsidian Craft với vạch sáng phản xạ đỉnh 1px & focus glow' },
    'pitch_stealth': { label: 'Pitch Stealth (Focus Reveal)', desc: 'Chìm tối hoàn toàn vào đáy màn hình, chỉ sáng viền dịu khi gõ' },
    'smoked_float': { label: 'Smoked Float (Kính khói nổi)', desc: 'Kính tối xuyên video với bóng đổ chiều sâu 3D, 0 live blur' },
    'gothic_slate': { label: 'Gothic Slate Double Border', desc: 'Viền kép kim loại xám thép / bạc xỉn sang trọng, không sticker' },
    'accent_bar': { label: 'Dark Accent Hairline', desc: 'Thân đen lì tối giản với thanh ánh màu siêu mảnh ở cạnh trên' },
    'sync': { label: 'Synced Ornament Frame', desc: 'Follows the active theme borders & decorative SVG ornament' },
    'double_gold': { label: 'Amber Gold Double Border', desc: 'Warm metallic double border with corner filigree' },
    'glass': { label: 'Translucent Crystal Glass', desc: 'Lets more of your background artwork shine through' },
    'minimal': { label: 'Minimal Clean', desc: 'Sleek subtle border without top decorative stickers' }
  };

  const FONT_LABELS = {
    'default': 'Mặc định',
    'sf_mono': 'SF Mono (macOS)',
    'jetbrains': 'JetBrains Mono',
    'fira': 'Fira Code'
  };

  const CHAT_WIDTH_LABELS = {
    'default': 'Mặc định',
    'compact': 'Gọn (740px)',
    'balanced': 'Cân đối (920px)',
    'wide': 'Rộng (1180px)',
    'full': 'Toàn chiều rộng'
  };

  const FOCAL_POINTS = [
    ['left top', 'Trên trái'], ['center top', 'Trên giữa'], ['right top', 'Trên phải'],
    ['left center', 'Giữa trái'], ['center center', 'Chính giữa'], ['right center', 'Giữa phải'],
    ['left bottom', 'Dưới trái'], ['center bottom', 'Dưới giữa'], ['right bottom', 'Dưới phải']
  ];

  const BUILTIN_COMBOS = [
    {
      id: 'frosted_obsidian',
      label: '✧ Frosted Obsidian',
      cfg: { uiPalette: 'obsidian_ash', bubbleName: 'Frosted Obsidian', inputStyle: 'obsidian_glass', vignette: 44, aiCardOpacity: 84, glowIntensity: 18, videoSpeed: 0.75, dimming: 60, uiRadius: 10, zebraTables: true }
    },
    {
      id: 'storm_night',
      label: '🌌 Storm Night Sky',
      cfg: { uiPalette: 'storm_indigo', bubbleName: 'Midnight Ink', inputStyle: 'obsidian_glass', vignette: 46, aiCardOpacity: 84, glowIntensity: 24, videoSpeed: 0.85, dimming: 56, uiRadius: 10, zebraTables: true }
    },
    {
      id: 'dark_video_pro',
      label: '⚡ Mist Pines Pro',
      cfg: { uiPalette: 'gothic_mist', bubbleName: 'Smoked Glass', inputStyle: 'smoked_float', vignette: 45, aiCardOpacity: 82, glowIntensity: 20, videoSpeed: 0.75, dimming: 58, uiRadius: 11, zebraTables: true }
    },
    {
      id: 'amber_study',
      label: '🕯 Amber Study Night',
      cfg: { uiPalette: 'amber_dusk', bubbleName: 'Frosted Obsidian', inputStyle: 'pitch_stealth', vignette: 50, aiCardOpacity: 86, glowIntensity: 16, videoSpeed: 0.75, dimming: 62, uiRadius: 10, zebraTables: true }
    },
    {
      id: 'crimson_redteam',
      label: '🔴 Crimson Red Team',
      cfg: { uiPalette: 'crimson_noir', bubbleName: 'Crimson Noir', inputStyle: 'accent_bar', vignette: 52, aiCardOpacity: 84, glowIntensity: 28, videoSpeed: 0.75, dimming: 64, uiRadius: 9, zebraTables: true }
    },
    {
      id: 'oled_code_night',
      label: '🖤 OLED Code Night',
      cfg: { uiPalette: 'abyssal_pitch', bubbleName: 'Tactical Terminal', inputStyle: 'pitch_stealth', vignette: 60, aiCardOpacity: 90, glowIntensity: 0, videoSpeed: 0.5, dimming: 76, uiRadius: 7, codeFont: 'sf_mono', zebraTables: true }
    }
  ];

  function getActiveMediaKey(st) {
    if (st.wpMode === 'video') {
      const th = THEMES[st.themeName] || {};
      return canonicalMediaKey(st.customVideo || th.wallpaperVideo || '');
    }
    const th = THEMES[st.themeName] || {};
    return canonicalMediaKey(st.customWp || th.wallpaper || '');
  }

  function getBubbleObj(name) {
    return (DARK_BUBBLES && DARK_BUBBLES[name]) || THEMES[name] || THEMES[DEFAULT_THEME_KEY];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }

  function hslToHex(h, s, l) {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }
    const toHex = (x) => Math.max(0, Math.min(255, Math.round(x * 255))).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function sampleAccentFromActiveMedia() {
    const vid = document.getElementById('agy-live-bg-video');
    const img = document.getElementById('agy-live-bg-img');
    const srcEl = (vid && vid.style.display !== 'none' && vid.readyState >= 2 && vid.videoWidth > 0)
      ? vid
      : (img && img.style.display !== 'none' && img.complete && img.naturalWidth > 0 ? img : null);
    if (!srcEl) return '';
    const canvas = document.createElement('canvas');
    const w = 48, h = 27;
    canvas.width = w;
    canvas.height = h;
    try {
      const g = canvas.getContext('2d', { willReadFrequently: true });
      if (!g) return '';
      g.drawImage(srcEl, 0, 0, w, h);
      const data = g.getImageData(0, 0, w, h).data;
      let rSum = 0, gSum = 0, bSum = 0, wSum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], gr = data[i + 1], b = data[i + 2];
        const max = Math.max(r, gr, b), min = Math.min(r, gr, b);
        const lum = (max + min) * 0.5;
        if (lum < 18 || lum > 240) continue;
        const sat = max > 0 ? (max - min) / max : 0;
        const weight = 0.25 + sat * 2.4;
        rSum += r * weight;
        gSum += gr * weight;
        bSum += b * weight;
        wSum += weight;
      }
      if (wSum <= 0) return '#94a3b8';
      const [hue, sat] = rgbToHsl(rSum / wSum, gSum / wSum, bSum / wSum);
      if (sat < 0.08) return '#94a3b8';
      const clampedS = Math.max(0.24, Math.min(0.56, sat * 0.9));
      const clampedL = 0.60;
      return hslToHex(hue, clampedS, clampedL);
    } catch (e) {
      return '';
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
  function compressAvatarFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 192;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const natW = img.naturalWidth || size;
          const natH = img.naturalHeight || size;
          const side = Math.min(natW, natH);
          const sx = Math.max(0, Math.floor((natW - side) / 2));
          const sy = Math.max(0, Math.floor((natH - side) / 2));
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const out = canvas.toDataURL('image/webp', 0.88);
          callback(out && out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png'));
        } catch (e) {
          callback(String(reader.result || ''));
        }
      };
      img.onerror = () => callback(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  function openCustomThemeModal() {
    ensureStudioStyles();
    let backdrop = document.getElementById('agy-custom-theme-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'agy-custom-theme-modal-backdrop';
      backdrop.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px;
        background: rgba(0, 0, 0, 0.72);
      `;

      backdrop.innerHTML = `
        <div id="agy-custom-theme-modal-dialog" style="background: rgba(8, 11, 18, 0.97); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 18px; width: 100%; max-width: 920px; height: 87vh; max-height: 870px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 28px 80px rgba(0, 0, 0, 0.92); font-family: system-ui, -apple-system, sans-serif;">
          <div id="agy-custom-theme-modal-header" style="display: flex; justify-content: space-between; align-items: center; padding: 15px 24px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: rgba(11, 15, 24, 0.92);">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
              <span style="font-size: 16px; font-weight: 600; color: #f8fafc; letter-spacing: -0.2px; white-space: nowrap;">Custom Theme Studio</span>
              <span id="agy-custom-theme-badge" style="font-size: 11px; padding: 2px 9px; border-radius: 9999px; background: rgba(148, 163, 184, 0.16); color: #cbd5e1; font-weight: 500; border: 1px solid rgba(148, 163, 184, 0.28); white-space: nowrap;">${THEME_KEYS.length} Preset${THEME_KEYS.length > 1 ? 's' : ''}</span>
              <span id="agy-studio-active-pill" style="font-size: 11px; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 280px;"></span>
            </div>
            <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0;">
              <div class="agy-st-search-wrap">
                <input id="agy-studio-search" type="search" placeholder="🔍 Tìm cài đặt..." autocomplete="off" spellcheck="false" style="width: 158px; height: 30px; padding: 0 10px; border-radius: 8px; background: rgba(0, 0, 0, 0.42); border: 1px solid rgba(255, 255, 255, 0.14); color: #f8fafc; font-size: 11.5px; outline: none; transition: border-color 0.15s ease, width 0.18s ease;" />
                <span id="agy-studio-search-cnt" class="agy-st-search-cnt" style="display: none;"></span>
              </div>
              <button id="agy-studio-dock-btn" type="button" title="Thu gọn Studio sang cạnh phải để vừa chỉnh vừa xem trực tiếp khung chat" style="background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.14); color: #e2e8f0; cursor: pointer; height: 30px; padding: 0 10px; border-radius: 8px; font-size: 11.5px; font-weight: 500; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; transition: all 0.15s ease;">◨ Dock phải</button>
              <button id="agy-theme-modal-close-btn" type="button" style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.12); color: #d4d4d8; cursor: pointer; width: 30px; height: 30px; border-radius: 8px; font-size: 15px; display: flex; align-items: center; justify-content: center; transition: all 0.15s ease;">✕</button>
            </div>
          </div>
          <div id="agy-theme-modal-body" style="flex: 1; overflow: hidden; display: flex; flex-direction: column; min-height: 0;"></div>
        </div>
      `;

      document.body.appendChild(backdrop);

      const dockBtn = backdrop.querySelector('#agy-studio-dock-btn');
      const searchIn = backdrop.querySelector('#agy-studio-search');
      const normVi = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
      const STUDIO_TAB_HINTS = [
        ['media', '🎬 Nền & Video', 'video nen backdrop dim toi vignette toc do speed upload thu vien anh poster xoay trong tam focal framing diem nhin'],
        ['style', '🎨 Màu & Khung', 'mau palette bubble khung chat composer font glass kinh opacity bo goc radius avatar table vien hairline obsidian storm aurora'],
        ['ux', '✨ Trải nghiệm', 'jarvis chroma energy malibu mark85 friday bifrost kimoyo tungsten tri-color pet kuro drone am thanh amb-5 nhac pomodoro dong ho micro-hud hud stealth tactical full boot intro ram voice mute pin battery doc compact balanced editorial'],
        ['adv', '⌘ Nâng cao', 'backup export import json rollback snapshot css custom greeting loi chao preset profile combo'],
      ];
      const ITEM_SEL = '.agy-st-tile, .agy-pal-card, .agy-preset-card, .agy-hud-card, .agy-read-preset-card, .agy-jarvis-skin-btn, .agy-bubble-card, .agy-input-card';
      const applyStudioSearch = () => {
        const bodyEl = backdrop.querySelector('#agy-theme-modal-body');
        if (!bodyEl || !searchIn) return;
        const rawQ = String(searchIn.value || '').trim();
        const q = normVi(rawQ);
        const cntEl = backdrop.querySelector('#agy-studio-search-cnt');
        let jumpBar = bodyEl.querySelector('#agy-studio-search-jumps');
        const cards = bodyEl.querySelectorAll('.agy-st-card');
        if (!q) {
          cards.forEach((c) => {
            c.style.display = '';
            c.querySelectorAll(ITEM_SEL).forEach((t) => { t.style.display = ''; });
          });
          if (cntEl) {
            cntEl.style.display = 'none';
            cntEl.textContent = '';
            cntEl.classList.remove('is-zero');
          }
          if (jumpBar) jumpBar.remove();
          return;
        }
        const tokens = q.split(/\s+/).filter(Boolean);
        const matchesAll = (hay) => tokens.every((tk) => hay.includes(tk));
        let matchCount = 0;
        cards.forEach((c) => {
          const items = c.querySelectorAll(ITEM_SEL);
          let itemHits = 0;
          if (items.length > 0) {
            items.forEach((t) => {
              const dsTxt = t.dataset ? Object.values(t.dataset).join(' ') : '';
              const th = matchesAll(normVi(`${t.textContent || ''} ${t.title || ''} ${dsTxt}`));
              t.style.display = th ? '' : 'none';
              if (th) itemHits += 1;
            });
          }
          const cardHit = itemHits > 0 || matchesAll(normVi(`${c.textContent || ''} ${c.dataset ? Object.values(c.dataset).join(' ') : ''}`));
          c.style.display = cardHit ? '' : 'none';
          if (cardHit) {
            matchCount += 1;
            if (items.length > 0 && itemHits === 0) {
              items.forEach((t) => { t.style.display = ''; });
            }
          }
        });
        if (cntEl) {
          cntEl.style.display = 'inline-flex';
          cntEl.textContent = matchCount > 0 ? `${matchCount} nhóm` : '0 khớp';
          cntEl.classList.toggle('is-zero', matchCount === 0);
        }
        const curTab = window.__AGY_STUDIO_TAB__ || 'media';
        const otherHits = STUDIO_TAB_HINTS.filter(([tid, , kw]) => tid !== curTab && matchesAll(normVi(kw)));
        if (otherHits.length > 0 || matchCount === 0) {
          if (!jumpBar) {
            jumpBar = document.createElement('div');
            jumpBar.id = 'agy-studio-search-jumps';
            jumpBar.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:7px 24px;border-bottom:1px solid rgba(255,255,255,0.08);background:rgba(12,17,28,0.85);font-size:11.5px;color:#94a3b8;';
            const tabsEl = bodyEl.querySelector('#agy-studio-tabs');
            if (tabsEl && tabsEl.parentNode) tabsEl.parentNode.insertBefore(jumpBar, tabsEl.nextSibling);
          }
          if (otherHits.length > 0) {
            jumpBar.innerHTML = `<span>${matchCount === 0 ? 'Không có trong tab này — chuyển tới:' : 'Cũng có trong:'}</span>` +
              otherHits.map(([tid, lbl]) => `<button type="button" data-sjump="${tid}" style="padding:3px 9px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.08);color:#f8fafc;font-size:11px;cursor:pointer;">${lbl}</button>`).join('');
            jumpBar.querySelectorAll('[data-sjump]').forEach((b) => {
              b.addEventListener('click', () => {
                window.__AGY_STUDIO_TAB__ = b.dataset.sjump;
                renderThemePanels(bodyEl);
                applyStudioSearch();
              });
            });
          } else {
            jumpBar.innerHTML = `<div id="agy-studio-search-empty" class="agy-st-search-empty"><span>Không tìm thấy cài đặt khớp “${escapeHtml(rawQ)}”</span><button type="button" id="agy-studio-search-clear" class="agy-st-search-clear">✕ Xóa lọc</button></div>`;
            const clrBtn = jumpBar.querySelector('#agy-studio-search-clear');
            if (clrBtn) {
              clrBtn.addEventListener('click', () => {
                searchIn.value = '';
                applyStudioSearch();
                searchIn.focus();
              });
            }
          }
        } else if (jumpBar) {
          jumpBar.remove();
        }
      };
      window.__AGY_STUDIO_APPLY_SEARCH__ = applyStudioSearch;
      if (searchIn) {
        searchIn.addEventListener('input', applyStudioSearch);
        searchIn.addEventListener('focus', () => { searchIn.style.borderColor = 'var(--agy-st-accent, #38bdf8)'; searchIn.style.width = '196px'; });
        searchIn.addEventListener('blur', () => { searchIn.style.borderColor = 'rgba(255,255,255,0.14)'; if (!searchIn.value) searchIn.style.width = '158px'; });
      }
      const syncDockUi = () => {
        const docked = Boolean(window.__AGY_STUDIO_DOCKED__);
        backdrop.classList.toggle('agy-studio-docked', docked);
        if (dockBtn) {
          dockBtn.textContent = docked ? '◫ Giữa màn hình' : '◨ Dock phải';
          dockBtn.style.borderColor = docked ? 'var(--agy-st-accent)' : 'rgba(255, 255, 255, 0.14)';
        }
      };
      syncDockUi();
      if (dockBtn) {
        dockBtn.addEventListener('click', () => {
          window.__AGY_STUDIO_DOCKED__ = !window.__AGY_STUDIO_DOCKED__;
          syncDockUi();
        });
      }

      const closeStudioModal = () => {
        if (typeof window.__AGY_CANCEL_HOVER_PV__ === 'function') {
          try { window.__AGY_CANCEL_HOVER_PV__(true); } catch (e) {}
        }
        if (window.__AGY_MODAL_AC__) {
          try { window.__AGY_MODAL_AC__.abort(); } catch (e) {}
          window.__AGY_MODAL_AC__ = null;
        }
        backdrop.querySelectorAll('video').forEach((v) => {
          try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
        });
        backdrop.remove();
        // P9: Reclaim 142KB Studio closure RAM 15s after closing (reloads from daemon RAM Gzip cache in <3ms)
        if (window.__AGY_STUDIO_GC_T__) clearTimeout(window.__AGY_STUDIO_GC_T__);
        window.__AGY_STUDIO_GC_T__ = setTimeout(() => {
          window.__AGY_STUDIO_GC_T__ = 0;
          if (!document.getElementById('agy-custom-theme-modal-backdrop') && typeof ctx.releaseOneShotModule === 'function') {
            ctx.releaseOneShotModule('studio');
          }
        }, 15000);
      };
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeStudioModal();
      });
      backdrop.querySelector('#agy-theme-modal-close-btn').addEventListener('click', closeStudioModal);
      if (window.__AGY_MODAL_AC__) {
        try { window.__AGY_MODAL_AC__.abort(); } catch (e) {}
      }
      window.__AGY_MODAL_AC__ = new AbortController();
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.contains(backdrop)) {
          closeStudioModal();
        }
      }, { signal: window.__AGY_MODAL_AC__.signal });
    } else {
      const dockBtn = backdrop.querySelector('#agy-studio-dock-btn');
      const docked = Boolean(window.__AGY_STUDIO_DOCKED__);
      backdrop.classList.toggle('agy-studio-docked', docked);
      if (dockBtn) {
        dockBtn.textContent = docked ? '◫ Giữa màn hình' : '◨ Dock phải';
        dockBtn.style.borderColor = docked ? 'var(--agy-st-accent)' : 'rgba(255, 255, 255, 0.14)';
      }
    }

    backdrop.style.display = 'flex';
    const body = backdrop.querySelector('#agy-theme-modal-body');
    renderThemePanels(body);
  }

  function renderThemePanels(container) {
    const st = getState();
    const baseTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY];
    const mainTheme = resolveUiTheme ? resolveUiTheme(baseTheme, st) : baseTheme;
    const effUserAv = st.userAvatar === 'none' ? '' : (st.userAvatar || baseTheme.userAvatar || '');
    const effAgentAv = st.agentAvatar === 'none' ? '' : (st.agentAvatar || baseTheme.agentAvatar || '');
    const cardIdleBg = mainTheme.cardBg || 'rgba(12, 14, 19, 0.82)';
    const cardActiveBg = mainTheme.cardSelectedBg || 'rgba(30, 36, 48, 0.68)';

    function renderBubbleCard(name, th) {
      const isSelected = name === st.bubbleName;
      const stickerTop = th.isOrnament ? Math.round((th.stickerTop || 0) * 0.85) : Math.round((th.stickerTop || 0) * 0.74);
      const stickerW = Math.round((th.stickerW || 0) * 0.78);
      const stickerH = th.isOrnament ? Math.round((th.stickerH || 0) * 0.8) : Math.round((th.stickerH || 0) * 0.78);
      const outerRadius = th.fixedRadius || (th.isScroll ? '6px' : `${st.uiRadius || 12}px`);
      const innerRadius = th.fixedRadius ? `calc(${th.fixedRadius} - 1px)` : (th.isScroll ? '4px' : `${Math.max(5, (st.uiRadius || 12) - 1)}px`);
      const desc = BUBBLE_DESC[name] || th.concept || '';
      const outerBg = th.accentBar
        ? `linear-gradient(90deg, ${mainTheme.primary} 0%, ${mainTheme.primary} 3px, rgba(255,255,255,0.10) 3px, rgba(255,255,255,0.08) 100%)`
        : th.frameBg;
      const outerPad = th.accentBar ? '1px 1px 1px 3px' : '1.2px';
      const glowShadow = th.glow && th.glow !== 'rgba(0, 0, 0, 0)' ? `, 0 0 10px ${th.glow}` : '';
      return `
        <div class="agy-bubble-card" data-name="${escapeHtml(name)}" style="position: relative; border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${isSelected ? cardActiveBg : cardIdleBg}; padding: 18px 16px 12px 16px; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; min-height: 108px; transition: border-color 0.15s ease, background-color 0.15s ease;">
          <div style="display: flex; justify-content: center; align-items: center; width: 100%; margin-top: 4px; margin-bottom: 10px;">
            <div style="position: relative; width: 196px; height: 44px; padding: ${outerPad}; border-radius: ${outerRadius}; background: ${outerBg}; box-shadow: 0 4px 14px rgba(0,0,0,0.5)${glowShadow};">
              <div style="position: relative; width: 100%; height: 100%; background: ${th.bg}; border: ${th.innerBorder || '1px solid ' + th.borderColor}; border-radius: ${innerRadius}; display: flex; align-items: center; padding: 0 14px;">
                ${th.sticker ? `<div style="position: absolute; top: ${stickerTop}px; right: 8px; width: ${stickerW}px; height: ${stickerH}px; background-image: url('${th.sticker}'); background-size: contain; background-position: ${th.isOrnament ? 'center' : 'bottom center'}; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
                <span style="font-size: 13px; font-weight: 500; color: ${th.textColor}; ${th.textShadow ? `text-shadow:${th.textShadow};` : ''}">Hello ✨</span>
              </div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="min-width: 0;">
              <div style="font-size: 13px; font-weight: 600; color: #e4e4e7;">${escapeHtml(name)}</div>
              ${desc ? `<div style="font-size: 11px; color: #a1a1aa; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(desc)}</div>` : ''}
            </div>
            <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
          </div>
        </div>
      `;
    }

    function composerPreviewStyle(key, activeBubbleTh) {
      if (key === 'obsidian_glass') {
        return { outerBg: `linear-gradient(180deg, rgba(255,255,255,0.32) 0%, ${mainTheme.borderColor || 'rgba(148,163,184,0.22)'} 18%, rgba(255,255,255,0.06) 100%)`, outerPad: '1.5px', innerBg: 'linear-gradient(165deg, rgba(10,14,23,0.88), rgba(5,7,13,0.95))', shadow: '0 10px 26px rgba(0,0,0,0.78)', showSticker: false };
      }
      if (key === 'pitch_stealth') {
        return { outerBg: 'rgba(255,255,255,0.10)', outerPad: '1px', innerBg: 'linear-gradient(160deg, rgba(7,9,14,0.92), rgba(4,6,10,0.96))', shadow: '0 4px 14px rgba(0,0,0,0.65)', showSticker: false };
      }
      if (key === 'smoked_float') {
        return { outerBg: 'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.05))', outerPad: '1.5px', innerBg: 'linear-gradient(160deg, rgba(9,12,18,0.62), rgba(5,7,12,0.74))', shadow: '0 10px 24px rgba(0,0,0,0.75)', showSticker: false };
      }
      if (key === 'gothic_slate') {
        return { outerBg: 'linear-gradient(135deg, rgba(148,163,184,0.46), rgba(51,65,85,0.22), rgba(203,213,225,0.34))', outerPad: '1.5px', innerBg: 'linear-gradient(145deg, rgba(11,14,21,0.93), rgba(6,8,13,0.96))', shadow: '0 6px 18px rgba(0,0,0,0.65)', showSticker: false };
      }
      if (key === 'accent_bar') {
        return { outerBg: `linear-gradient(180deg, ${mainTheme.primary} 0%, rgba(255,255,255,0.09) 12%, rgba(255,255,255,0.07) 100%)`, outerPad: '2px 1px 1px 1px', innerBg: 'linear-gradient(160deg, rgba(8,10,15,0.94), rgba(5,7,11,0.97))', shadow: '0 6px 18px rgba(0,0,0,0.65)', showSticker: false };
      }
      if (key === 'double_gold') {
        return { outerBg: 'linear-gradient(135deg, #f59e0b, #fbbf24)', outerPad: '1.5px', innerBg: 'linear-gradient(145deg, rgba(44,28,20,0.90), rgba(24,15,12,0.92))', shadow: '0 4px 14px rgba(0,0,0,0.45)', showSticker: Boolean(activeBubbleTh.sticker) };
      }
      return {
        outerBg: activeBubbleTh.frameBg,
        outerPad: '1.5px',
        innerBg: key === 'glass' ? (activeBubbleTh.inputGlassBg || 'rgba(20, 15, 13, 0.45)') : (activeBubbleTh.inputCardBg || 'rgba(26, 18, 15, 0.92)'),
        shadow: '0 4px 14px rgba(0,0,0,0.45)',
        showSticker: key !== 'minimal' && Boolean(activeBubbleTh.sticker)
      };
    }

    function renderComposerCard(key, item) {
      const isSelected = key === st.inputStyle;
      const activeBubbleTh = getBubbleObj(st.bubbleName);
      const pv = composerPreviewStyle(key, activeBubbleTh);
      const previewStickerStyle = activeBubbleTh.isOrnament
        ? 'top: -12px; right: 10px; width: 72px; height: 22px; background-position: center;'
        : 'top: -22px; right: 10px; width: 32px; height: 28px; background-position: bottom center;';
      return `
        <div class="agy-input-card" data-style="${key}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${isSelected ? cardActiveBg : cardIdleBg}; padding: 14px 16px; cursor: pointer; display: flex; flex-direction: column; gap: 11px; transition: border-color 0.15s ease, background-color 0.15s ease;">
          <div class="agy-input-preview-outer" style="position: relative; margin-top: 6px; padding: ${pv.outerPad}; border-radius: 10px; background: ${pv.outerBg}; box-shadow: ${pv.shadow};">
            <div class="agy-input-preview-sticker" style="position: absolute; ${previewStickerStyle} background-image: url('${activeBubbleTh.sticker || ''}'); background-size: contain; background-repeat: no-repeat; display: ${pv.showSticker ? 'block' : 'none'}; pointer-events: none;"></div>
            <div class="agy-input-preview-inner" style="background: ${pv.innerBg}; border-radius: 9px; padding: 8px 12px; font-size: 12px; color: #a1a1aa; display: flex; justify-content: space-between; align-items: center;">
              <span>Ask anything, @ to mention...</span>
              <span class="agy-input-preview-turbo" style="color: ${item.isDarkPack ? mainTheme.primary : activeBubbleTh.primary}; font-size: 11px;">Send →</span>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div>
              <div style="font-size: 13px; font-weight: 600; color: #e4e4e7;">${escapeHtml((INPUT_META[key] && INPUT_META[key].label) || key)}</div>
              <div style="font-size: 11.5px; color: #a1a1aa;">${escapeHtml((INPUT_META[key] && INPUT_META[key].desc) || '')}</div>
            </div>
            <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
          </div>
        </div>
      `;
    }

    const darkInputEntries = Object.entries(INPUT_STYLES).filter(([, it]) => it.isDarkPack);
    const classicInputEntries = Object.entries(INPUT_STYLES).filter(([, it]) => !it.isDarkPack);
    const speedChoices = [0.5, 0.75, 1.0, 1.25];
    const activeMediaKey = getActiveMediaKey(st);
    const hasCurrentMediaProfile = Boolean(activeMediaKey && st.mediaProfiles && st.mediaProfiles[activeMediaKey]);
    const batInfo = window.__AGY_BATTERY_INFO__;
    const batBadgeText = batInfo && batInfo.supported
      ? `🔋 ${batInfo.level}% (${batInfo.charging ? 'Đang sạc' : (isVideoBatteryBlocked && isVideoBatteryBlocked(st) ? 'Đã tự dừng video' : 'Dùng pin')})`
      : '🔋 Tự bảo vệ pin khi rút sạc';
    const curCustomHex = /^#[0-9a-fA-F]{6}$/.test(st.customAccentHex || '') ? st.customAccentHex : (mainTheme.primary || '#94a3b8');
    const savedProfileList = Array.isArray(st.savedProfiles) ? st.savedProfiles : [];
    const activeTab = window.__AGY_STUDIO_TAB__ || 'media';
    const dlgEl = document.getElementById('agy-custom-theme-modal-dialog');
    if (dlgEl) dlgEl.style.setProperty('--agy-st-accent', mainTheme.primary || '#94a3b8');
    const pillStatusEl = document.getElementById('agy-studio-active-pill');
    if (pillStatusEl) {
      const palLbl = (PALETTE_META[st.uiPalette] && PALETTE_META[st.uiPalette].label) || st.uiPalette;
      const vidItem = getMediaLibrary('video').find((v) => isSameMediaUrl(v.url, st.customVideo));
      const mediaLbl = st.wpMode === 'video' ? (vidItem ? vidItem.name : (st.customVideo ? deriveMediaName(st.customVideo, 'Video') : st.themeName)) : st.themeName;
      pillStatusEl.textContent = `· ${palLbl} · ${mediaLbl}`;
    }
    const curBubbleObj = getBubbleObj(st.bubbleName);
    const curCompPv = composerPreviewStyle(st.inputStyle, curBubbleObj);
    const previewOuterBg = curBubbleObj.accentBar
      ? `linear-gradient(90deg, ${mainTheme.primary} 0%, ${mainTheme.primary} 3px, rgba(255,255,255,0.10) 3px, rgba(255,255,255,0.08) 100%)`
      : curBubbleObj.frameBg;
    const previewRad = curBubbleObj.fixedRadius || `${st.uiRadius || 10}px`;
    const resolvePreviewBackdropUrl = () => {
      if (!st.wpEnabled || st.focusMode) return '';
      if (st.wpMode === 'video') {
        const vk = canonicalMediaKey(st.customVideo || baseTheme.wallpaperVideo || '');
        if (vk.startsWith('user_media/')) {
          const mf = vk.slice('user_media/'.length);
          const stem = mf.replace(/\.[^.\/]+$/, '').replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120);
          if (stem) return resolveMediaUrl(`user_media/.posters/${encodeURIComponent(stem)}.webp`);
        }
        return baseTheme.wallpaper ? resolveMediaUrl(baseTheme.wallpaper) : '';
      }
      const imgRel = st.customWp || baseTheme.wallpaper || '';
      return imgRel ? resolveMediaUrl(imgRel) : '';
    };
    const pvBgUrl = resolvePreviewBackdropUrl();
    const pvDimA = Math.min(0.90, Math.max(0.15, (Number(st.dimming) || 60) / 100 * 0.85)).toFixed(2);
    const pvVigA = Math.min(0.85, Math.max(0, (Number(st.vignette) || 0) / 100)).toFixed(2);
    const pvAiA = Math.min(0.95, Math.max(0.30, (Number(st.aiCardOpacity) || 82) / 100)).toFixed(2);
    const pvOvRgb = mainTheme.overlayRgb || '7, 10, 16';

    container.innerHTML = `
      <div id="agy-studio-tabs" class="agy-st-tabs">
        <button type="button" class="agy-st-tab${activeTab === 'media' ? ' active' : ''}" data-tab="media">🎬 Nền &amp; Video</button>
        <button type="button" class="agy-st-tab${activeTab === 'style' ? ' active' : ''}" data-tab="style">🎨 Màu &amp; Khung</button>
        <button type="button" class="agy-st-tab${activeTab === 'ux' ? ' active' : ''}" data-tab="ux">✨ Trải nghiệm</button>
        <button type="button" class="agy-st-tab${activeTab === 'adv' ? ' active' : ''}" data-tab="adv">⌘ Nâng cao</button>
        <div style="margin-left: auto; display: flex; align-items: center; gap: 6px;">
          <button id="agy-focus-mode-btn" type="button" title="Ẩn/hiện nhanh nền sang đen trơn (⌘⇧B)" style="padding: 4.5px 10px; border-radius: 8px; background: ${st.focusMode ? mainTheme.primary : 'rgba(255,255,255,0.07)'}; border: 1px solid ${st.focusMode ? mainTheme.primary : 'rgba(255,255,255,0.15)'}; color: ${st.focusMode ? '#090b10' : '#e4e4e7'}; font-size: 11.5px; font-weight: ${st.focusMode ? '600' : '500'}; cursor: pointer; white-space: nowrap;">
            ${st.focusMode ? '● Focus: ON' : 'Focus (⌘⇧B)'}
          </button>
          <button id="agy-reset-btn" type="button" style="padding: 4.5px 9px; border-radius: 8px; background: rgba(239, 68, 68, 0.13); border: 1px solid rgba(239, 68, 68, 0.34); color: #fca5a5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
            Reset
          </button>
        </div>
      </div>

      <div id="agy-theme-scroll-container" style="padding: 18px 26px 40px 26px; overflow-y: auto; flex: 1; color: #f4f4f5;">

        ${activeTab === 'media' ? `<div class="agy-tab-pane" data-pane="media" style="display: block;">
          <div class="agy-st-card" style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div class="agy-st-sec-title">Dark Video Studio &amp; Quick Controls</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Quản lý hình nền động 4K, căn khung, màu video và tự xoay vòng thư viện (0 live blur · 120fps).</div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #e4e4e7; cursor: pointer;">
                  <input id="agy-wp-toggle" type="checkbox" ${st.wpEnabled ? 'checked' : ''} />
                  Backdrop
                </label>
                <div style="display: inline-flex; border-radius: 8px; overflow: hidden; border: 1px solid ${mainTheme.borderColor}; background: rgba(0,0,0,0.34);">
                  <button id="agy-mode-image" type="button" style="padding: 4.5px 11px; font-size: 11.5px; cursor: pointer; border: none; background: ${st.wpMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'image' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'image' ? '600' : '400'};">Ảnh tĩnh</button>
                  <button id="agy-mode-video" type="button" style="padding: 4.5px 11px; font-size: 11.5px; cursor: pointer; border: none; border-left: 1px solid ${mainTheme.borderColor}; background: ${st.wpMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'video' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'video' ? '600' : '400'};">Video động</button>
                </div>
                <label style="padding: 4.5px 11px; border-radius: 8px; background: rgba(255, 255, 255, 0.09); border: 1px solid ${mainTheme.borderColor}; color: #f8fafc; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap;">
                  + Chọn Ảnh / Video
                  <input id="agy-wp-upload" type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/*" style="display: none;" />
                </label>
                <span id="agy-upload-status" style="font-size: 11.5px; color: #93c5fd;"></span>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 11.5px; color: #94a3b8;">Tốc độ:</span>
                <div style="display: inline-flex; border-radius: 7px; overflow: hidden; border: 1px solid rgba(255,255,255,0.14); background: rgba(0,0,0,0.34);">
                  ${speedChoices.map((spd, idx) => {
                    const active = Math.abs((st.videoSpeed || 1) - spd) < 0.05;
                    return `<button type="button" class="agy-speed-btn" data-speed="${spd}" style="padding: 3.5px 9px; font-size: 11px; cursor: pointer; border: none; ${idx > 0 ? 'border-left: 1px solid rgba(255,255,255,0.10);' : ''} background: ${active ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${active ? '#ffffff' : '#a1a1aa'}; font-weight: ${active ? '600' : '400'};">${spd}×</button>`;
                  }).join('')}
                </div>
                <button id="agy-video-pause-btn" type="button" title="Tạm dừng / phát tiếp video nền (⌃⌥P)" style="padding: 4px 10px; border-radius: 7px; background: ${st.videoPaused ? 'rgba(251,191,36,0.16)' : 'rgba(255,255,255,0.07)'}; border: 1px solid ${st.videoPaused ? 'rgba(251,191,36,0.4)' : 'rgba(255,255,255,0.14)'}; color: ${st.videoPaused ? '#fde68a' : '#e4e4e7'}; font-size: 11.5px; cursor: pointer;">
                  ${st.videoPaused ? '▶ Tiếp tục' : '⏸ Dừng'}
                </button>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Pha mờ nhẹ ở 0.4s cuối video để che điểm giật khi lặp về 0:00">
                  <input id="agy-smoothloop-toggle" type="checkbox" ${st.smoothLoop ? 'checked' : ''} />
                  Smooth Loop
                </label>
              </div>
              <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Tự nhớ bảng màu, độ tối, Vignette &amp; tốc độ riêng cho từng video">
                  <input id="agy-autoprofile-toggle" type="checkbox" ${st.autoMediaProfile ? 'checked' : ''} />
                  Nhớ theo Video
                </label>
                <button id="agy-rust-autotune-btn" type="button" title="Dùng Rust phân tích màu nhấn &amp; độ sáng tâm hình nền đang bật để tự phối Profile chuẩn" style="padding: 4px 10px; border-radius: 7px; background: rgba(56,189,248,0.14); border: 1px solid rgba(56,189,248,0.38); color: #7dd3fc; font-size: 11.5px; font-weight: 500; cursor: pointer;">
                  ✦ Auto-Tune (Rust)
                </button>
                <button id="agy-save-media-profile-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: ${hasCurrentMediaProfile ? 'rgba(52,211,153,0.14)' : 'rgba(255,255,255,0.08)'}; border: 1px solid ${hasCurrentMediaProfile ? 'rgba(52,211,153,0.38)' : 'rgba(255,255,255,0.16)'}; color: ${hasCurrentMediaProfile ? '#6ee7b7' : '#e4e4e7'}; font-size: 11.5px; cursor: pointer;">
                  ${hasCurrentMediaProfile ? '★ Cập nhật Profile nền' : '☆ Lưu Profile nền'}
                </button>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 11.5px; color: #94a3b8;">Khung 9 hướng:</span>
                  <div class="agy-focal-pad" style="${pvBgUrl ? `background-image: linear-gradient(rgba(5,8,14,0.45), rgba(5,8,14,0.60)), url('${sanitizeCssUrl(pvBgUrl)}'); background-size: cover; background-position: center;` : ''}">
                    ${FOCAL_POINTS.map(([pos, lbl]) => {
                      const active = (st.bgPos === 'auto' && pos === 'center center') || st.bgPos === pos;
                      return `<button type="button" class="agy-focal-dot${active ? ' is-active' : ''}" data-pos="${pos}" title="${lbl}" style="border-color: ${active ? '#ffffff' : 'rgba(255,255,255,0.28)'}; background: ${active ? mainTheme.primary : 'rgba(10,14,22,0.58)'};"></button>`;
                    }).join('')}
                  </div>
                  <span id="agy-focal-label" style="font-size: 11px; color: #cbd5e1; min-width: 68px;">${escapeHtml((FOCAL_POINTS.find(([p]) => (st.bgPos === 'auto' && p === 'center center') || st.bgPos === p) || ['', 'Chính giữa'])[1])}</span>
                </div>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                  Zoom <input id="agy-zoom-slider" type="range" min="100" max="130" value="${st.bgZoom}" style="width: 72px;" />
                  <strong id="agy-zoom-val" style="min-width: 34px; color: #e4e4e7;">${st.bgZoom}%</strong>
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                  Tương phản <input id="agy-vcon-slider" type="range" min="80" max="130" value="${st.videoContrast}" style="width: 66px;" />
                  <strong id="agy-vcon-val" style="min-width: 34px; color: #e4e4e7;">${st.videoContrast}%</strong>
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                  Bão hòa <input id="agy-vsat-slider" type="range" min="50" max="130" value="${st.videoSaturate}" style="width: 66px;" />
                  <strong id="agy-vsat-val" style="min-width: 34px; color: #e4e4e7;">${st.videoSaturate}%</strong>
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;" title="Tự chuyển mượt giữa các cảnh 4K trong thư viện (0 nháy đen nhờ A/B Buffer)">
                  Tự xoay cảnh:
                  <select id="agy-scene-rotate-select" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11.5px; cursor: pointer;">
                    <option value="off" ${st.sceneRotate === 'off' ? 'selected' : ''}>Tắt</option>
                    <option value="daynight" ${st.sceneRotate === 'daynight' ? 'selected' : ''}>Theo khung giờ (Sáng/Chiều/Đêm)</option>
                    <option value="15m" ${st.sceneRotate === '15m' ? 'selected' : ''}>Mỗi 15 phút</option>
                    <option value="30m" ${st.sceneRotate === '30m' ? 'selected' : ''}>Mỗi 30 phút</option>
                    <option value="session" ${st.sceneRotate === 'session' ? 'selected' : ''}>Mỗi phiên mở</option>
                  </select>
                </label>
                <button id="agy-next-scene-btn" type="button" title="Chuyển mượt sang video/ảnh tiếp theo (⌃⌥N)" style="padding: 3.5px 9px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); color: #f8fafc; font-size: 11.5px; cursor: pointer;">⏭ Đổi cảnh</button>
              </div>
            </div>
          </div>

          <div id="agy-presets-section"></div>
        </div>` : ''}

        ${activeTab === 'style' ? `<div class="agy-tab-pane" data-pane="style" style="display: block;">
          <div id="agy-studio-live-preview" class="agy-st-card" style="position: relative; overflow: hidden; background: ${pvBgUrl ? `url('${sanitizeCssUrl(pvBgUrl)}') center/cover no-repeat` : `radial-gradient(ellipse 70% 90% at 50% 0%, ${mainTheme.glow || 'rgba(148,163,184,0.18)'} 0%, rgba(5,7,12,0.96) 72%)`}; border-color: ${mainTheme.borderColor}; padding: 14px 16px;">
            <div id="agy-pv-scrim" style="position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, transparent 30%, rgba(3,5,9,${pvVigA}) 100%), linear-gradient(180deg, rgba(${pvOvRgb},${pvDimA}) 0%, rgba(${pvOvRgb},${pvDimA}) 100%);"></div>
            <div style="position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span id="agy-pv-title" style="font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: ${mainTheme.primary}; text-shadow: 0 1px 6px rgba(0,0,0,0.9);">Live Obsidian Stage Preview</span>
                <span id="agy-pv-hover-badge"></span>
              </div>
              <span id="agy-pv-meta" style="font-size: 11px; color: #cbd5e1; font-family: 'SF Mono', ui-monospace, monospace; text-shadow: 0 1px 4px rgba(0,0,0,0.9);">Dim ${st.dimming}% · Vig ${st.vignette}% · Card ${st.aiCardOpacity}% · ${st.uiRadius}px</span>
            </div>
            <div style="position: relative; z-index: 1; display: flex; flex-direction: column; gap: 9px;">
              <div style="display: flex; justify-content: flex-end;">
                <div id="agy-pv-bubble-outer" style="padding: ${curBubbleObj.accentBar ? '1px 1px 1px 3px' : '1.2px'}; border-radius: ${previewRad}; background: ${previewOuterBg}; box-shadow: 0 4px 16px rgba(0,0,0,0.5);">
                  <div id="agy-pv-bubble-inner" style="padding: 6px 12px; border-radius: calc(${previewRad} - 1px); background: ${curBubbleObj.bg}; border: ${curBubbleObj.innerBorder || '1px solid rgba(255,255,255,0.08)'}; color: ${curBubbleObj.textColor}; font-size: 12px;">
                    Kiểm tra lỗ hổng SQLi trên endpoint /api/search?q=
                  </div>
                </div>
              </div>
              <div id="agy-pv-ai-card" style="padding: 10px 13px; border-radius: ${st.uiRadius}px; background: rgba(${pvOvRgb}, ${pvAiA}); border: 1px solid ${mainTheme.aiCardBorder || 'rgba(255,255,255,0.12)'}; box-shadow: inset 0 1px 0 rgba(255,255,255,0.11), 0 8px 24px rgba(0,0,0,0.45);">
                <div style="border-left: 2.5px solid ${mainTheme.primary}; padding-left: 8px; font-size: 12.5px; font-weight: 600; color: #f8fafc; margin-bottom: 5px;">Phân tích nhanh</div>
                <div style="font-size: 11.5px; color: #cbd5e1; line-height: 1.5;">Tham số <code style="background: rgba(5,8,14,0.85); border: 1px solid rgba(255,255,255,0.12); border-radius: 4px; padding: 0.5px 5px; color: #e2e8f0; font-family: 'SF Mono', ui-monospace, monospace;">q</code> nối trực tiếp vào chuỗi truy vấn — cần dùng Prepared Statement.</div>
              </div>
              <div id="agy-pv-comp-outer" style="padding: ${curCompPv.outerPad}; border-radius: ${Math.min(18, (st.uiRadius || 10) + 2)}px; background: ${curCompPv.outerBg}; box-shadow: ${curCompPv.shadow};">
                <div id="agy-pv-comp-inner" style="padding: 7px 12px; border-radius: ${Math.min(16, (st.uiRadius || 10) + 1)}px; background: ${curCompPv.innerBg}; display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; color: #94a3b8;">
                  <span>Nhập câu hỏi, @ để đính kèm file...</span>
                  <span style="color: ${mainTheme.primary}; font-weight: 600;">Send →</span>
                </div>
              </div>
            </div>
          </div>

          <div class="agy-st-card" style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
              <div>
                <div class="agy-st-sec-title">Bảng màu Dark (Sidebar · Header · AI Card · Accent)</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Đổi tông màu toàn ứng dụng tức thì (7 tông tối + Auto-Video + Color Picker).</div>
              </div>
              <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                <label title="Tự chọn mã màu nhấn tùy ý" style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer;">
                  <input id="agy-accent-picker" type="color" value="${curCustomHex}" style="width: 15px; height: 15px; border: none; background: transparent; padding: 0; cursor: pointer;" />
                  <span id="agy-accent-hex-label" style="font-family: 'SF Mono', ui-monospace, monospace;">${curCustomHex}</span>
                </label>
                <button id="agy-sample-accent-btn" type="button" title="Lấy mẫu màu chủ đạo trầm từ khung hình video hiện tại" style="padding: 4.5px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                  🎨 Lấy màu từ Video
                </button>
              </div>
            </div>
            <div class="agy-pal-grid">
              ${UI_PALETTE_KEYS.map((key) => {
                const pal = PALETTE_META[key] || { label: key, desc: '', swatch: '#94a3b8', sec: '#64748b', bg: '#080b12' };
                const isSel = st.uiPalette === key;
                const dotColor = key === 'adaptive' ? (st.adaptiveHex || '#94a3b8') : (key === 'custom' ? curCustomHex : pal.swatch);
                const secColor = pal.sec || dotColor;
                return `
                  <button type="button" class="agy-palette-chip agy-pal-card${isSel ? ' is-selected' : ''}" data-palette="${key}" title="${escapeHtml(pal.desc)}">
                    <div class="agy-pal-strip" style="background: linear-gradient(135deg, ${pal.bg || '#080b12'}, rgba(255,255,255,0.035)); border-top: 2px solid ${dotColor};">
                      <span class="agy-pal-dots">
                        <i style="background: ${dotColor};"></i>
                        <i style="background: ${secColor};"></i>
                      </span>
                    </div>
                    <div class="agy-pal-info">
                      <span class="agy-pal-name">${escapeHtml(pal.label)}</span>
                      <span class="agy-pal-sub">${escapeHtml(pal.desc || '')}</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>

            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
              <span style="font-size: 11.5px; font-weight: 600; color: #e4e4e7;">Độ trong suốt kính nhanh (N15):</span>
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <button type="button" class="agy-glass-preset-btn" data-gpreset="crystal" style="padding: 4px 10px; border-radius: 999px; background: rgba(56,189,248,0.12); border: 1px solid rgba(56,189,248,0.34); color: #e0f2fe; font-size: 11px; cursor: pointer;">💎 Crystal Clear</button>
                <button type="button" class="agy-glass-preset-btn" data-gpreset="balanced" style="padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.20); color: #f8fafc; font-size: 11px; cursor: pointer;">◈ Balanced Obsidian</button>
                <button type="button" class="agy-glass-preset-btn" data-gpreset="deep" style="padding: 4px 10px; border-radius: 999px; background: rgba(15,23,42,0.72); border: 1px solid rgba(148,163,184,0.28); color: #cbd5e1; font-size: 11px; cursor: pointer;">🖤 Deep Ink</button>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                <span style="font-size: 12px; font-weight: 600; color: #e4e4e7;">Combo phối sẵn &amp; Preset cá nhân</span>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <input id="agy-new-profile-name" type="text" placeholder="Tên preset mới..." maxlength="28" style="width: 170px; padding: 4px 8px; border-radius: 7px; background: rgba(0,0,0,0.40); border: 1px solid rgba(255,255,255,0.16); color: #f4f4f5; font-size: 11.5px;" />
                  <button id="agy-save-profile-btn" type="button" style="padding: 4.5px 10px; border-radius: 7px; background: ${mainTheme.primary}; color: #090b10; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer; white-space: nowrap;">+ Lưu Preset</button>
                </div>
              </div>
              <div class="agy-preset-grid">
                ${BUILTIN_COMBOS.map((cb) => {
                  const pMeta = PALETTE_META[cb.cfg.uiPalette] || { label: cb.cfg.uiPalette, swatch: '#94a3b8' };
                  const bObj = getBubbleObj(cb.cfg.bubbleName);
                  const sw1 = pMeta.swatch || '#94a3b8';
                  const sw2 = bObj.primary || '#cbd5e1';
                  const isActiveCombo = st.uiPalette === cb.cfg.uiPalette && st.bubbleName === cb.cfg.bubbleName && st.inputStyle === cb.cfg.inputStyle;
                  const bgImg = pvBgUrl ? `background: linear-gradient(180deg, rgba(6,8,14,0.36), rgba(6,8,14,0.88)), url('${sanitizeCssUrl(pvBgUrl)}') center/cover no-repeat;` : `background: linear-gradient(135deg, rgba(15,20,32,0.92), rgba(6,8,14,0.98));`;
                  return `
                    <button type="button" class="agy-preset-card agy-combo-btn${isActiveCombo ? ' is-active-combo' : ''}" data-combo="${cb.id}" style="padding: 0; text-align: left; cursor: pointer; display: flex; flex-direction: column;">
                      <div style="height: 30px; width: 100%; ${bgImg} display: flex; align-items: center; justify-content: flex-end; gap: 4px; padding: 0 8px; border-bottom: 1px solid rgba(255,255,255,0.08);">
                        ${isActiveCombo ? `<span class="agy-combo-active-tag" style="border-color: ${sw1}; color: ${sw1};">✓ Active</span>` : ''}
                        <span style="width: 8px; height: 8px; border-radius: 50%; background: ${sw1}; border: 1px solid rgba(255,255,255,0.45);"></span>
                        <span style="width: 8px; height: 8px; border-radius: 50%; background: ${sw2}; border: 1px solid rgba(255,255,255,0.35);"></span>
                        <span style="width: 8px; height: 8px; border-radius: 50%; background: #090c14; border: 1px solid rgba(255,255,255,0.30);"></span>
                      </div>
                      <div style="padding: 7px 9px; display: flex; flex-direction: column; gap: 2px;">
                        <span style="font-size: 11.5px; font-weight: 600; color: #f8fafc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(cb.label)}</span>
                        <span style="font-size: 10px; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Dim ${cb.cfg.dimming}% · ${escapeHtml(pMeta.label)}</span>
                      </div>
                    </button>
                  `;
                }).join('')}
                ${savedProfileList.map((prof) => {
                  const pCfg = prof.cfg || {};
                  const pMeta = PALETTE_META[pCfg.uiPalette] || { label: pCfg.uiPalette || 'Auto', swatch: '#94a3b8' };
                  const bObj = getBubbleObj(pCfg.bubbleName || st.bubbleName);
                  const sw1 = (pCfg.uiPalette === 'custom' && pCfg.customAccentHex) ? pCfg.customAccentHex : (pMeta.swatch || '#94a3b8');
                  const sw2 = bObj.primary || '#cbd5e1';
                  let profBg = pvBgUrl;
                  if (prof.mediaKey && String(prof.mediaKey).startsWith('user_media/')) {
                    const mf = String(prof.mediaKey).slice('user_media/'.length);
                    if (/\.(mp4|webm|mov|m4v)$/i.test(mf)) {
                      const stem = mf.replace(/\.[^.\/]+$/, '').replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120);
                      if (stem) profBg = resolveMediaUrl(`user_media/.posters/${encodeURIComponent(stem)}.webp`);
                    } else {
                      profBg = resolveMediaUrl(prof.mediaKey);
                    }
                  }
                  const bgImg = profBg ? `background: linear-gradient(180deg, rgba(6,8,14,0.32), rgba(6,8,14,0.88)), url('${sanitizeCssUrl(profBg)}') center/cover no-repeat;` : `background: linear-gradient(135deg, rgba(16,22,34,0.92), rgba(6,8,14,0.98));`;
                  return `
                    <div class="agy-preset-card" style="display: flex; flex-direction: column;">
                      <button type="button" class="agy-user-profile-btn" data-pid="${escapeHtml(prof.id)}" style="padding: 0; background: transparent; border: none; text-align: left; cursor: pointer; display: flex; flex-direction: column; width: 100%;">
                        <div style="height: 30px; width: 100%; ${bgImg} display: flex; align-items: center; justify-content: flex-start; gap: 4px; padding: 0 26px 0 8px; border-bottom: 1px solid rgba(255,255,255,0.08);">
                          <span style="width: 8px; height: 8px; border-radius: 50%; background: ${sw1}; border: 1px solid rgba(255,255,255,0.45);"></span>
                          <span style="width: 8px; height: 8px; border-radius: 50%; background: ${sw2}; border: 1px solid rgba(255,255,255,0.35);"></span>
                        </div>
                        <div style="padding: 7px 9px; display: flex; flex-direction: column; gap: 2px;">
                          <span style="font-size: 11.5px; font-weight: 600; color: #f1f5f9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">★ ${escapeHtml(prof.name)}</span>
                          <span style="font-size: 10px; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Dim ${pCfg.dimming || st.dimming}% · ${escapeHtml(pMeta.label)}</span>
                        </div>
                      </button>
                      <button type="button" class="agy-user-profile-del" data-pid="${escapeHtml(prof.id)}" title="Xóa preset" style="position: absolute; top: 5px; right: 5px; width: 19px; height: 19px; border-radius: 5px; background: rgba(6,8,14,0.78); border: 1px solid rgba(255,255,255,0.16); color: #fca5a5; font-size: 10px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0;">✕</button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="agy-st-slider-grid" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 16px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <label style="display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #94a3b8;">
                <span style="display: flex; justify-content: space-between;"><span>Dim nền</span><strong id="agy-dim-val" style="color: #f8fafc;">${st.dimming}%</strong></span>
                <input id="agy-dim-slider" type="range" min="15" max="92" value="${st.dimming}" style="width: 100%;" />
              </label>
              <label style="display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #94a3b8;">
                <span style="display: flex; justify-content: space-between;"><span>Vignette 4 góc</span><strong id="agy-vig-val" style="color: #f8fafc;">${st.vignette}%</strong></span>
                <input id="agy-vig-slider" type="range" min="0" max="85" value="${st.vignette}" style="width: 100%;" />
              </label>
              <label style="display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #94a3b8;">
                <span style="display: flex; justify-content: space-between;"><span>Độ đậm AI Card</span><strong id="agy-aiop-val" style="color: #f8fafc;">${st.aiCardOpacity}%</strong></span>
                <input id="agy-aiop-slider" type="range" min="30" max="95" value="${st.aiCardOpacity}" style="width: 100%;" />
              </label>
              <label style="display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #94a3b8;">
                <span style="display: flex; justify-content: space-between;"><span>Cường độ Glow</span><strong id="agy-glow-val" style="color: #f8fafc;">${st.glowIntensity}%</strong></span>
                <input id="agy-glow-slider" type="range" min="0" max="100" value="${st.glowIntensity}" style="width: 100%;" />
              </label>
              <label style="display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #94a3b8;">
                <span style="display: flex; justify-content: space-between;"><span>Bo góc UI</span><strong id="agy-uirad-val" style="color: #f8fafc;">${st.uiRadius}px</strong></span>
                <input id="agy-uirad-slider" type="range" min="6" max="18" value="${st.uiRadius}" style="width: 100%;" />
              </label>
              <label style="display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #94a3b8;">
                <span style="display: flex; justify-content: space-between;"><span>Blur kính (ảnh tĩnh)</span><strong id="agy-blur-val" style="color: #f8fafc;">${st.glassBlur}px</strong></span>
                <input id="agy-blur-slider" type="range" min="0" max="16" value="${st.glassBlur}" style="width: 100%;" />
              </label>
            </div>
          </div>

          <div style="margin-bottom: 22px;">
            <div class="agy-st-sec-title" style="font-size: 14.5px;">User Chat Bubble</div>
            <div class="agy-st-sec-sub">Khung tin nhắn người dùng tối màu sắc nét (${DARK_BUBBLE_KEYS.length} mẫu Dark + ${THEME_KEYS.length} mẫu Classic).</div>
            <div class="agy-st-two-col" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px; margin-bottom: 12px;">
              ${DARK_BUBBLE_KEYS.map((name) => renderBubbleCard(name, DARK_BUBBLES[name])).join('')}
            </div>
            <div class="agy-st-two-col" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px;">
              ${THEME_KEYS.map((name) => renderBubbleCard(name, THEMES[name])).join('')}
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <div class="agy-st-sec-title" style="font-size: 14.5px;">Composer Style</div>
            <div class="agy-st-sec-sub">Khung nhập prompt đồng bộ Obsidian Craft (${darkInputEntries.length} mẫu Dark + ${classicInputEntries.length} mẫu Classic).</div>
            <div class="agy-st-two-col" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px; margin-bottom: 12px;">
              ${darkInputEntries.map(([key, item]) => renderComposerCard(key, item)).join('')}
            </div>
            <div class="agy-st-two-col" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px;">
              ${classicInputEntries.map(([key, item]) => renderComposerCard(key, item)).join('')}
            </div>
          </div>
        </div>` : ''}

        ${activeTab === 'ux' ? `<div class="agy-tab-pane" data-pane="ux" style="display: block;">
          <div class="agy-st-card">
            <div class="agy-st-sec-title">Đọc văn bản &amp; Hiển thị Code</div>
            <div class="agy-st-sec-sub">3 chế độ đọc nhanh 1 chạm hoặc tinh chỉnh cột chat, font monospace và độ thoáng.</div>
            <div class="agy-read-preset-grid">
              <button type="button" class="agy-read-preset-card${st.msgSpacing === 'compact' ? ' is-selected' : ''}" data-rpreset="compact">
                <span class="agy-rp-title">⌨ Compact Code</span>
                <span class="agy-rp-sub">94% · 1.50 · Wide · JetBrains</span>
              </button>
              <button type="button" class="agy-read-preset-card${(st.msgSpacing !== 'compact' && st.msgSpacing !== 'relaxed') ? ' is-selected' : ''}" data-rpreset="balanced">
                <span class="agy-rp-title">◈ Balanced Craft</span>
                <span class="agy-rp-sub">100% · 1.60 · Balanced · SF Mono</span>
              </button>
              <button type="button" class="agy-read-preset-card${st.msgSpacing === 'relaxed' ? ' is-selected' : ''}" data-rpreset="editorial">
                <span class="agy-rp-title">📖 Wide Editorial</span>
                <span class="agy-rp-sub">106% · 1.72 · Thoáng · Write-up</span>
              </button>
            </div>
            <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Khung đọc:
                <select id="agy-chat-width-select" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11.5px; cursor: pointer;">
                  ${Object.entries(CHAT_WIDTH_LABELS).map(([k, lbl]) => `<option value="${k}" ${st.chatWidth === k ? 'selected' : ''}>${escapeHtml(lbl)}</option>`).join('')}
                </select>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Font Code:
                <select id="agy-code-font-select" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11.5px; cursor: pointer;">
                  ${Object.entries(FONT_LABELS).map(([k, lbl]) => `<option value="${k}" ${st.codeFont === k ? 'selected' : ''}>${escapeHtml(lbl)}</option>`).join('')}
                </select>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Độ thoáng:
                <select id="agy-spacing-select" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11.5px; cursor: pointer;">
                  <option value="compact" ${st.msgSpacing === 'compact' ? 'selected' : ''}>Gọn</option>
                  <option value="normal" ${st.msgSpacing === 'normal' ? 'selected' : ''}>Chuẩn</option>
                  <option value="relaxed" ${st.msgSpacing === 'relaxed' ? 'selected' : ''}>Thoáng</option>
                </select>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Cỡ chữ <input id="agy-font-scale-slider" type="range" min="85" max="125" step="5" value="${st.fontScale}" style="width: 72px;" />
                <strong id="agy-font-scale-val" style="min-width: 34px; color: #f8fafc;">${st.fontScale}%</strong>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Giãn dòng <input id="agy-lh-slider" type="range" min="145" max="180" step="5" value="${st.lineHeight}" style="width: 72px;" />
                <strong id="agy-lh-val" style="min-width: 30px; color: #f8fafc;">${(st.lineHeight / 100).toFixed(2)}</strong>
              </label>
            </div>
          </div>

          <div class="agy-st-card">
            <div class="agy-st-sec-title">Immersive Focus Studio (Âm thanh nền 0 MB &amp; Pomodoro)</div>
            <div class="agy-st-sec-sub">Âm thanh Web Audio API sinh trực tiếp không tốn ổ cứng, tự dịu khi rời cửa sổ; kèm bộ đếm Focus tích hợp trên Edge Micro-HUD.</div>
            <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 10px;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Âm thanh nền:
                <select id="agy-amb-sound-select" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3.5px 9px; font-size: 11.5px; cursor: pointer;">
                  <option value="off" ${st.ambientSound === 'off' ? 'selected' : ''}>🔇 Tắt</option>
                  <option value="starship" ${(st.ambientSound === 'starship' || st.ambientSound === 'brown') ? 'selected' : ''}>🛸 AMB-5 Starship Cabin (Khoang tàu sâu)</option>
                  <option value="rain" ${st.ambientSound === 'rain' ? 'selected' : ''}>🌧 AMB-4 Midnight Rain (Mưa đêm)</option>
                  <option value="wind" ${st.ambientSound === 'wind' ? 'selected' : ''}>༄ AMB-6 Crystal Dawn Wind (Gió &amp; pha lê)</option>
                </select>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Âm lượng <input id="agy-amb-vol-slider" type="range" min="5" max="80" step="1" value="${st.ambientVol}" style="width: 84px;" />
                <strong id="agy-amb-vol-val" style="min-width: 32px; color: #f8fafc;">${st.ambientVol}%</strong>
              </label>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">
                Pomodoro:
                <select id="agy-pomo-preset-select" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3.5px 9px; font-size: 11.5px; cursor: pointer;">
                  <option value="25/5" ${st.pomoPreset === '25/5' ? 'selected' : ''}>25 / 5 phút (Chuẩn)</option>
                  <option value="50/10" ${st.pomoPreset === '50/10' ? 'selected' : ''}>50 / 10 phút (Deep Work)</option>
                  <option value="15/3" ${st.pomoPreset === '15/3' ? 'selected' : ''}>15 / 3 phút (Sprint)</option>
                </select>
              </label>
              <button id="agy-pomo-toggle-btn" type="button" style="padding: 4.5px 11px; border-radius: 7px; background: rgba(255,255,255,0.10); border: 1px solid ${mainTheme.borderColor}; color: #f8fafc; font-size: 11.5px; font-weight: 500; cursor: pointer;">⏱ Bắt đầu / Tạm dừng</button>
              <button id="agy-pomo-reset-btn" type="button" style="padding: 4.5px 10px; border-radius: 7px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1; font-size: 11.5px; cursor: pointer;">↺ Đặt lại</button>
            </div>
          </div>

          <div class="agy-st-card" style="display: flex; flex-direction: column; gap: 11px; border-color: ${st.jarvisMode ? 'rgba(var(--agy-accent-rgb, 84, 150, 232), 0.32)' : 'rgba(255, 255, 255, 0.10)'};">
            <div style="display: flex; flex-direction: column; gap: 9px;">
              <div>
                <div class="agy-st-sec-title">◈ J.A.R.V.I.S. HUD Mode (Bật/Tắt độc lập · ⌃⌥J)</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Giao diện Calm Stark Glass + Nền 3D JW-4C Silk Neural Aura (Logo Antigravity xoay 3D căn tâm theo đồng hồ · 0 MB ổ cứng · 0 tải khi OFF).</div>
              </div>
              <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px 16px;">
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #f8fafc; font-weight: 500; cursor: pointer; white-space: nowrap; flex-shrink: 0;">
                  <input id="agy-jarvis-mode-toggle" type="checkbox" ${st.jarvisMode ? 'checked' : ''} />
                  J.A.R.V.I.S. Mode
                </label>
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: #cbd5e1; cursor: pointer; white-space: nowrap; flex-shrink: 0;" title="Bật hình nền động WebGL2 3D Core (giải phóng video 4K) — hoặc tắt để phủ J.A.R.V.I.S. HUD lên video 4K">
                  <input id="agy-jarvis-bg-toggle" type="checkbox" ${st.jarvisBackdrop ? 'checked' : ''} />
                  Nền 3D WebGL2
                </label>
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: #cbd5e1; cursor: pointer; white-space: nowrap; flex-shrink: 0;" title="J.A.R.V.I.S. báo ngắn bằng giọng Anh khi bật Mode, xong tác vụ dài hoặc hết phiên Pomodoro">
                  <input id="agy-jarvis-voice-toggle" type="checkbox" ${st.jarvisVoiceCues !== false ? 'checked' : ''} />
                  Voice Cues
                </label>
              </div>
              <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px 9px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.06);">
                <select id="agy-jarvis-core-select" title="Chọn hình thái lõi 3D WebGL2" style="flex-shrink: 0; background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer;">
                  <option value="sphere" ${st.jarvisCore !== 'reactor' ? 'selected' : ''}>JW-4C Silk Neural</option>
                  <option value="reactor" ${st.jarvisCore === 'reactor' ? 'selected' : ''}>JW-4A Malibu Silk</option>
                </select>
                <select id="agy-jarvis-energy-select" title="Cường độ xoay & ánh sáng lõi JW-4C (Calm / Normal / Overdrive)" style="flex-shrink: 0; background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer;">
                  <option value="calm" ${st.jarvisEnergy === 'calm' ? 'selected' : ''}>🌙 Calm</option>
                  <option value="normal" ${(st.jarvisEnergy !== 'calm' && st.jarvisEnergy !== 'overdrive') ? 'selected' : ''}>◈ Normal</option>
                  <option value="overdrive" ${st.jarvisEnergy === 'overdrive' ? 'selected' : ''}>⚡ Overdrive</option>
                </select>
                <select id="agy-jarvis-glow-select" title="Cường độ ánh sáng viền & khung J.A.R.V.I.S. (Dịu / Chuẩn / Rực)" style="flex-shrink: 0; background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer;">
                  <option value="subtle" ${st.jarvisGlow === 'subtle' ? 'selected' : ''}>◐ Viền Dịu</option>
                  <option value="normal" ${(st.jarvisGlow !== 'subtle' && st.jarvisGlow !== 'vivid') ? 'selected' : ''}>◈ Viền Chuẩn</option>
                  <option value="vivid" ${st.jarvisGlow === 'vivid' ? 'selected' : ''}>✦ Viền Rực</option>
                </select>
                <select id="agy-jarvis-hud-select" title="Mật độ khung HUD J.A.R.V.I.S. (Stealth / Tactical / Full)" style="flex-shrink: 0; background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer;">
                  <option value="stealth" ${st.jarvisHud === 'stealth' ? 'selected' : ''}>◎ HUD Stealth</option>
                  <option value="tactical" ${(st.jarvisHud !== 'stealth' && st.jarvisHud !== 'full') ? 'selected' : ''}>◈ HUD Tactical</option>
                  <option value="full" ${st.jarvisHud === 'full' ? 'selected' : ''}>⊞ HUD Full</option>
                </select>
                <label style="display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: #cbd5e1; white-space: nowrap; flex-shrink: 0;" title="Độ rực & ánh sáng 3D WebGL2 J.A.R.V.I.S. (70%–140%, 0-recalc)">
                  Rực
                  <input id="agy-jarvis-chroma-slider" type="range" min="70" max="140" step="2" value="${st.jarvisChroma || 94}" style="width: 66px;" />
                  <strong id="agy-jarvis-chroma-val" style="min-width: 30px; color: #f8fafc;">${st.jarvisChroma || 94}%</strong>
                </label>
              </div>
            </div>
            <div class="agy-hud-preview-grid">
              ${[
                [
                  'stealth',
                  '◎ Stealth',
                  'Ẩn khung & header phụ',
                  '<rect x="1" y="1" width="86" height="40" rx="5" fill="#050912" stroke="rgba(148,163,184,0.22)"/><rect x="54" y="4" width="26" height="4" rx="2" fill="rgba(56,189,248,0.45)"/><circle cx="44" cy="21" r="8" fill="none" stroke="rgba(56,189,248,0.35)" stroke-dasharray="3 2"/><rect x="26" y="32" width="36" height="5" rx="2.5" fill="rgba(56,189,248,0.36)"/>'
                ],
                [
                  'tactical',
                  '◈ Tactical',
                  'Khung góc + chấm lưới',
                  '<rect x="1" y="1" width="86" height="40" rx="5" fill="#050912" stroke="rgba(56,189,248,0.30)"/><path d="M5 10V5h5M78 5h5v5M5 32v5h5M78 37h5v-5" fill="none" stroke="#38bdf8" stroke-width="1.4"/><rect x="54" y="4" width="24" height="4" rx="2" fill="rgba(56,189,248,0.55)"/><circle cx="44" cy="21" r="8" fill="none" stroke="#38bdf8" stroke-opacity="0.55"/><rect x="24" y="32" width="40" height="5" rx="2.5" fill="rgba(56,189,248,0.48)"/>'
                ],
                [
                  'full',
                  '⊞ Full Telemetry',
                  'Khung sáng + card telemetry',
                  '<rect x="1" y="1" width="86" height="40" rx="5" fill="#050912" stroke="#38bdf8"/><path d="M5 11V5h6M77 5h6v6M5 31v6h6M77 37h6v-6" fill="none" stroke="#ffb800" stroke-width="1.5"/><rect x="12" y="4" width="34" height="3" rx="1.5" fill="rgba(56,189,248,0.42)"/><rect x="52" y="4" width="26" height="4" rx="2" fill="#38bdf8"/><rect x="12" y="12" width="64" height="4" rx="1.5" fill="rgba(255,184,0,0.42)"/><circle cx="44" cy="23" r="6" fill="none" stroke="#38bdf8"/><rect x="22" y="32" width="44" height="5" rx="2.5" fill="#38bdf8" fill-opacity="0.65"/>'
                ]
              ].map(([id, title, sub, svgInner]) => {
                const isHudSel = ((st.jarvisHud === 'stealth' || st.jarvisHud === 'full') ? st.jarvisHud : 'tactical') === id;
                return `
                  <button type="button" class="agy-hud-card${isHudSel ? ' is-selected' : ''}" data-jhud="${id}">
                    <svg class="agy-hud-svg" viewBox="0 0 88 42" aria-hidden="true">${svgInner}</svg>
                    <div class="agy-hud-card-meta">
                      <span class="agy-hud-card-title">${title}</span>
                      <span class="agy-hud-card-sub">${sub}</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="agy-jarvis-skin-grid" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px;">
              ${[
                ['malibu', 'JP-2 Malibu Arc', '#38d2e8', '#e5b95c', '#9de7f4', 'Arc băng dịu · Vàng cát · Tối giản'],
                ['mark85', 'JP-3 MK-85 Nano', '#5ca0eb', '#e3a352', '#b8d8f8', 'Sapphire nhẹ · Vàng hổ phách · Titan'],
                ['friday', 'JP-5 F.R.I.D.A.Y.', '#5496e8', '#38cbb8', '#a5e4f5', 'Cobalt dịu · Ngọc nhạt · Sáng trong'],
                ['bifrost', 'JP-6 Stark Bifrost', '#e5b855', '#4bb8e5', '#a294ed', 'Vàng dịu · Lam băng · Chàm nhạt'],
                ['kimoyo', 'JP-7 Kimoyo Holo', '#4ebde8', '#a884e8', '#d8c2f8', 'Lam dịu · Tím oải hương · Thạch anh'],
                ['tungsten', 'JP-8 Tungsten Ops', '#dfb558', '#60b4dd', '#f1dc9b', 'Champagne trầm · Thép lam · Đêm']
              ].map(([id, lbl, c1, c2, c3, sub]) => {
                const active = st.jarvisStyle === id;
                return `
                  <button type="button" class="agy-jarvis-skin-btn${active ? ' is-active' : ''}" data-jskin="${id}" style="padding: 8px 10px 9px; border-radius: 11px; text-align: left; cursor: pointer; background: ${active ? 'linear-gradient(165deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))' : 'rgba(0,0,0,0.36)'}; border: 1px solid ${active ? c1 : 'rgba(255,255,255,0.11)'}; box-shadow: ${active ? `0 0 0 1px ${c1}44, 0 8px 20px rgba(0,0,0,0.45)` : 'none'}; display: flex; flex-direction: column; gap: 5px; transition: transform 0.14s ease, border-color 0.16s ease;">
                    <span style="display: block; width: 100%; height: 4px; border-radius: 999px; background: linear-gradient(90deg, ${c1} 0%, ${c2} 52%, ${c3} 100%); box-shadow: 0 0 10px ${c1}55;"></span>
                    <span style="display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px; font-weight: 600; color: #f8fafc;">
                      <span>${lbl}</span>
                      <span style="font-size: 10px; color: ${active ? c1 : '#64748b'};">${active ? '✓' : '◈'}</span>
                    </span>
                    <span style="font-size: 10px; color: #94a3b8; line-height: 1.25;">${sub}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="agy-st-card">
            <div class="agy-st-sec-title">Thẩm mỹ thông minh &amp; Bảo vệ Pin</div>
            <div class="agy-st-sec-sub">Công tắc gọn 1 chạm — mọi tính năng đều chạy nhẹ 120fps.</div>
            <div class="agy-st-tile-grid">
              <label class="agy-st-tile" title="Thú cưng tương tác ngồi trên thanh chat (Obsidian Cat Kuro / J.A.R.V.I.S. Mini-Drone) — click để nựng, chuột phải để ngủ, kéo ngang để đổi vị trí">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Composer Pet (Kuro / Drone)</div><div style="font-size: 10.5px; color: #94a3b8;">Pet tương tác trên thanh chat · tự biến hình theo Mode</div></div>
                <input id="agy-pet-toggle" type="checkbox" ${st.composerPet !== false ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Thanh điều khiển mini kín đáo ở góc trên phải khung chat (Video, Âm thanh, Pomodoro, Zen, Studio Dock)">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Edge Micro-HUD</div><div style="font-size: 10.5px; color: #94a3b8;">Thanh điều khiển 1 chạm kín đáo góc trên phải</div></div>
                <input id="agy-microhud-toggle" type="checkbox" ${st.microHud ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Ánh sáng viền kính 1px, mép cuộn mờ mềm, thanh tiến độ đọc &amp; Lightbox ảnh">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Obsidian Craft</div><div style="font-size: 10.5px; color: #94a3b8;">Viền kính, fade cuộn, thanh đọc &amp; lightbox</div></div>
                <input id="agy-uicraft-toggle" type="checkbox" ${st.uiCraft ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Hiển thị đồng hồ mảnh kiểu macOS Lock Screen trên màn hình New Conversation">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Ambient Zen Clock</div><div style="font-size: 10.5px; color: #94a3b8;">Đồng hồ + Telemetry Inspector (bấm pill để soi RAM)</div></div>
                <input id="agy-clock-toggle" type="checkbox" ${st.ambientClock ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Hiệu ứng chiều sâu 120Hz nhẹ theo con trỏ chuột trên màn hình Home (tự ngắt khi vào chat)">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Home Parallax (120Hz)</div><div style="font-size: 10.5px; color: #94a3b8;">Chiều sâu nền &amp; khung ngắm GPU (chỉ trang Home)</div></div>
                <input id="agy-parallax-toggle" type="checkbox" ${st.homeParallax ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Tự dịu nền tối và giảm nhẹ tốc độ video khi đang gõ prompt">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Auto-Calm khi gõ</div><div style="font-size: 10.5px; color: #94a3b8;">Hãm nhẹ video &amp; dịu tối lúc nhập prompt</div></div>
                <input id="agy-autocalm-toggle" type="checkbox" ${st.autoCalm ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Thu mờ Sidebar &amp; Header, tăng +15% độ tối tập trung đọc (⌃⌥Z)">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Zen Reader (⌃⌥Z)</div><div style="font-size: 10.5px; color: #94a3b8;">Làm mờ thanh bên &amp; tiêu đề khi đọc</div></div>
                <input id="agy-zen-toggle" type="checkbox" ${st.zenMode ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Nút Wrap, thu gọn code dài ≥55L, $ Copy shell &amp; Copy MD/CSV bảng">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Code &amp; Table Pro</div><div style="font-size: 10.5px; color: #94a3b8;">Wrap, $ Copy, tự gọn &amp; mở rộng 92%</div></div>
                <input id="agy-codetools-toggle" type="checkbox" ${st.codeTools ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Thanh chấm điều hướng Scroll-Spy + ghim chuột phải ★ bên mép phải">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Mini Chat Map &amp; Pin</div><div style="font-size: 10.5px; color: #94a3b8;">Scroll-spy trực tiếp &amp; chuột phải ghim ★</div></div>
                <input id="agy-convmap-toggle" type="checkbox" ${st.convMap ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Ẩn dòng Google AI Pro / Upgrade trong menu chọn Model">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Ẩn dòng AI Pro / Upgrade</div><div style="font-size: 10.5px; color: #94a3b8;">Giữ gọn menu chọn Model (giữ View Usage)</div></div>
                <input id="agy-hidepromo-toggle" type="checkbox" ${st.hidePromo ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Viền thở AI đang chạy</div><div style="font-size: 10.5px; color: #94a3b8;">Viền Composer phát nhịp thở nhẹ khi AI nghĩ</div></div>
                <input id="agy-thinking-toggle" type="checkbox" ${st.thinkingGlow ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Tự dịu Sáng / Tối / Đêm</div><div style="font-size: 10.5px; color: #94a3b8;">19h: +5% Dim · 22h–6h: +10% Dim &amp; tông ấm dịu mắt</div></div>
                <input id="agy-nightdim-toggle" type="checkbox" ${st.nightDim ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Nút ✨ Stealth</div><div style="font-size: 10.5px; color: #94a3b8;">Hòa tối vào Sidebar, chỉ sáng khi hover</div></div>
                <input id="agy-stealth-toggle" type="checkbox" ${st.stealthTrigger ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Zebra Table</div><div style="font-size: 10.5px; color: #94a3b8;">Tô xen kẽ hàng chẵn lẻ giúp soi số liệu</div></div>
                <input id="agy-zebra-toggle" type="checkbox" ${st.zebraTables ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Tạm dừng &amp; Ngủ đông khi ẩn</div><div style="font-size: 10.5px; color: #94a3b8;">Dừng sau 1.5s · Giải phóng Decoder GPU sau 90s ẩn</div></div>
                <input id="agy-pause-blur-toggle" type="checkbox" ${st.pauseOnBlur ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile" title="Tự giải phóng V8 Heap & hạ lõi về Calm 1.0x DPR khi tổng RAM > 82% trong 30s">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Auto-RAM Guard (&gt;82%)</div><div style="font-size: 10.5px; color: #94a3b8;">Tự chạy RAM Purge &amp; cảnh báo hổ phách khi thiếu RAM</div></div>
                <input id="agy-auto-ram-toggle" type="checkbox" ${st.autoRamGuard !== false ? 'checked' : ''} />
              </label>
              <label class="agy-st-tile">
                <div><div style="font-size: 12px; font-weight: 500; color: #f1f5f9;">Tự nén Video &gt;15MB</div><div style="font-size: 10.5px; color: #94a3b8;">Apple VideoToolbox HEVC (giữ chuẩn 4K / 2K chọn bên dưới)</div></div>
                <input id="agy-autoopt-toggle" type="checkbox" ${st.autoOptUpload ? 'checked' : ''} />
              </label>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8;">
                Độ phân giải tối ưu Video:
                <select id="agy-opt-res-select" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 2.5px 7px; font-size: 11.5px; cursor: pointer;">
                  <option value="3840" ${(st.optMaxDim || 3840) >= 3600 ? 'selected' : ''}>4K Nguyên bản (2160p)</option>
                  <option value="2560" ${(st.optMaxDim || 3840) >= 2400 && (st.optMaxDim || 3840) < 3600 ? 'selected' : ''}>2K Retina (1440p)</option>
                  <option value="1920" ${(st.optMaxDim || 3840) < 2400 ? 'selected' : ''}>1080p Siêu nhẹ</option>
                </select>
              </label>
              <span style="opacity: 0.25;">|</span>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-bat-saver-toggle" type="checkbox" ${st.batterySaver ? 'checked' : ''} />
                Tự dừng video khi pin ≤
              </label>
              <select id="agy-bat-thresh" style="background: rgba(0,0,0,0.44); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 2.5px 7px; font-size: 11.5px; cursor: pointer;">
                ${[20, 30, 40, 50].map((v) => `<option value="${v}" ${st.batteryThreshold === v ? 'selected' : ''}>${v}%</option>`).join('')}
              </select>
              <span style="font-size: 11px; color: #94a3b8;">${escapeHtml(batBadgeText)}</span>
            </div>
          </div>

          <div class="agy-st-card" style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div class="agy-st-sec-title">Boot Intro (Obsidian / J.A.R.V.I.S. MK-85), Âm thanh &amp; Câu chào</div>
                <div style="font-size: 11.5px; color: #94a3b8;">2 kịch bản Intro riêng biệt theo Mode + âm thanh hiệu ứng (Intro, bắt đầu/xong task, pet) &amp; lời chào.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                <button id="agy-replay-boot-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">Replay Intro (IN-2)</button>
                <button id="agy-replay-jarvis-boot-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(245,158,11,0.12); border: 1px solid rgba(245,158,11,0.42); color: #fde68a; font-size: 11.5px; cursor: pointer;">◈ J.A.R.V.I.S. Intro (IJ-2)</button>
                <button id="agy-studio-open-scratch" type="button" style="padding: 4px 9px; border-radius: 7px; background: rgba(56,189,248,0.10); border: 1px solid rgba(56,189,248,0.34); color: #bae6fd; font-size: 11.5px; cursor: pointer;">⌘ Scratch (⌃⌥D)</button>
                <button id="agy-studio-open-radial" type="button" style="padding: 4px 9px; border-radius: 7px; background: rgba(56,189,248,0.10); border: 1px solid rgba(56,189,248,0.34); color: #bae6fd; font-size: 11.5px; cursor: pointer;">◎ Radial (⌃⌥Space)</button>
                <button id="agy-replay-reveal-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">Replay Vẽ Nền</button>
                <button id="agy-custom-vg-toggle" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">Câu chào Custom ▾</button>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;"><input id="agy-boot-toggle" type="checkbox" ${st.bootIntro ? 'checked' : ''} /> Boot Intro</label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;"><input id="agy-reveal-toggle" type="checkbox" ${st.sketchReveal ? 'checked' : ''} /> Vẽ nền</label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Bật/tắt toàn bộ âm thanh hiệu ứng: Boot Intro, bắt đầu task, xong task, chuyển Mode &amp; Pet"><input id="agy-boot-sfx-toggle" type="checkbox" ${st.bootSfx ? 'checked' : ''} /> Âm thanh hiệu ứng</label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">Operator: <input id="agy-boot-op-input" type="text" maxlength="20" value="${escapeHtml(st.bootOperator || 'MINH')}" style="width: 78px; padding: 2.5px 7px; border-radius: 6px; background: rgba(0,0,0,0.44); border: 1px solid rgba(255,255,255,0.16); color: #f8fafc; font-size: 11.5px; font-family: monospace; text-transform: uppercase;" /></label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;"><input id="agy-greeting-toggle" type="checkbox" ${st.tawaGreeting ? 'checked' : ''} /> Câu chào</label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8;">Font lời chào:
                <select id="agy-greeting-font" style="padding: 2.5px 7px; border-radius: 6px; background: rgba(0,0,0,0.44); border: 1px solid rgba(255,255,255,0.16); color: #f8fafc; font-size: 11.5px; cursor: pointer;">
                  <option value="stark" ${(st.greetingFont || 'stark') === 'stark' ? 'selected' : ''}>Stark Display (SF Pro Light)</option>
                  <option value="editorial" ${st.greetingFont === 'editorial' ? 'selected' : ''}>Editorial Serif (New York)</option>
                  <option value="geometric" ${st.greetingFont === 'geometric' ? 'selected' : ''}>Geometric (Avenir Next)</option>
                  <option value="hud_mono" ${st.greetingFont === 'hud_mono' ? 'selected' : ''}>J.A.R.V.I.S. (SF Mono)</option>
                </select>
              </label>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 7px;">
                  <div id="agy-user-av-preview" style="width: 28px; height: 28px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.primary}; background: rgba(255,255,255,0.06) ${effUserAv ? `url('${effUserAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effUserAv ? '' : 'U'}</div>
                  <label style="padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer;">User<input id="agy-user-av-upload" type="file" accept="image/*" style="display: none;" /></label>
                  <button id="agy-user-av-clear" type="button" style="padding: 4px 7px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11px; cursor: pointer;">Off</button>
                </div>
                <div style="display: flex; align-items: center; gap: 7px;">
                  <div id="agy-agent-av-preview" style="width: 28px; height: 28px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.secondary || mainTheme.primary}; background: rgba(255,255,255,0.06) ${effAgentAv ? `url('${effAgentAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effAgentAv ? '' : 'AI'}</div>
                  <label style="padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer;">Agent<input id="agy-agent-av-upload" type="file" accept="image/*" style="display: none;" /></label>
                  <button id="agy-agent-av-clear" type="button" style="padding: 4px 7px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11px; cursor: pointer;">Off</button>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                <label style="display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: #94a3b8;">Size <input id="agy-av-size" type="range" min="22" max="52" value="${st.avatarSize}" style="width: 82px;" /><span id="agy-av-size-val" style="min-width: 32px; color: #e4e4e7;">${st.avatarSize}px</span></label>
                <label style="display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: #94a3b8;">Radius <input id="agy-av-rad" type="range" min="0" max="50" value="${st.avatarRadius}" style="width: 82px;" /><span id="agy-av-rad-val" style="min-width: 32px; color: #e4e4e7;">${st.avatarRadius}%</span></label>
              </div>
            </div>
            <div id="agy-custom-vg-box" style="display: none; grid-template-columns: 1fr; gap: 10px;">
              <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.32); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                  <span style="font-size: 12px; font-weight: 600; color: #f4f4f5;">Câu chào Custom (mỗi dòng 1 câu)</span>
                  <span id="agy-greeting-msg" style="font-size: 11px; color: #93c5fd;"></span>
                </div>
                <textarea id="agy-greeting-lines" rows="4" placeholder="Nhập câu chào riêng (hỗ trợ {time} = Good morning/afternoon/evening, {op} = tên Operator)..." style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.40); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 7px 9px; font-size: 12px; resize: vertical; line-height: 1.45;">${escapeHtml((st.customGreetings || []).join('\n'))}</textarea>
                <div style="display: flex; justify-content: flex-end; gap: 8px;">
                  <button id="agy-greeting-reset" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #d4d4d8; font-size: 11.5px; cursor: pointer;">Xóa hết</button>
                  <button id="agy-greeting-save" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Lưu câu chào</button>
                </div>
              </div>
            </div>
          </div>
        </div>` : ''}

        ${activeTab === 'adv' ? `<div class="agy-tab-pane" data-pane="adv" style="display: block;">
          <div class="agy-st-card">
            <div class="agy-st-sec-title">Bảng phím tắt nhanh</div>
            <div class="agy-st-sec-sub">Tất cả phím tắt dùng tổ hợp macOS không xung đột với editor.</div>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; font-size: 11.5px; color: #cbd5e1;">
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Quick Palette</span><span class="agy-st-kbd">⌃⌥K</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Tìm trong hội thoại</span><span class="agy-st-kbd">⌃⌥F</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Nhảy câu hỏi trước / sau</span><span class="agy-st-kbd">⌃⌥, / ⌃⌥.</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Nhảy tin nhắn đã ghim ★</span><span class="agy-st-kbd">⌃⌥G</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Zen Reader Mode</span><span class="agy-st-kbd">⌃⌥Z</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Focus Mode (Ẩn nền)</span><span class="agy-st-kbd">⌘⇧B</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Tạm dừng / Phát video</span><span class="agy-st-kbd">⌃⌥P</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Chuyển cảnh nền tiếp theo</span><span class="agy-st-kbd">⌃⌥N</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Thanh Filmstrip đổi cảnh nhanh</span><span class="agy-st-kbd">⌃⌥W</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Bật / tắt J.A.R.V.I.S. HUD Mode</span><span class="agy-st-kbd">⌃⌥J</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Che bí mật (Privacy Redact)</span><span class="agy-st-kbd">⌃⌥R</span></div>
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);"><span>Tăng / giảm Dim ±5%</span><span class="agy-st-kbd">⌃⌥↑ / ↓</span></div>
            </div>
          </div>

          <div class="agy-st-card" style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span class="agy-st-sec-title" style="margin: 0;">Custom CSS Snippet</span>
              <span style="font-size: 11px; color: #71717a;">Tránh dùng bộ chọn nặng hoặc bộ lọc làm mờ trực tiếp để giữ 120fps</span>
            </div>
            <textarea id="agy-custom-css-input" rows="5" placeholder="/* Ví dụ: tinh chỉnh riêng cho không gian làm việc */\n.agy-shell a { color: #93c5fd; }" style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.44); color: #e2e8f0; border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; padding: 9px 11px; font-family: 'SF Mono', ui-monospace, monospace; font-size: 11.5px; resize: vertical; line-height: 1.5;">${escapeHtml(st.customCss || '')}</textarea>
            <div style="display: flex; justify-content: flex-end; gap: 8px;">
              <button id="agy-custom-css-clear" type="button" style="padding: 4.5px 11px; border-radius: 7px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #d4d4d8; font-size: 11.5px; cursor: pointer;">Xóa CSS</button>
              <button id="agy-custom-css-save" type="button" style="padding: 4.5px 13px; border-radius: 7px; background: ${mainTheme.primary}; color: #090b10; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Áp dụng CSS</button>
            </div>
          </div>

          <div class="agy-st-card" style="display: flex; flex-direction: column; gap: 10px;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
              <div>
                <div class="agy-st-sec-title" style="margin: 0;">Sao lưu &amp; Chia sẻ cấu hình (JSON)</div>
                <div style="font-size: 11.5px; color: #94a3b8;">Xuất hoặc nhập nhanh toàn bộ thông số theme hiện tại.</div>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button id="agy-rollback-btn" type="button" title="Khôi phục bản cấu hình trước đó từ Rust Config Time-Machine" style="padding: 5px 12px; border-radius: 7px; background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.34); color: #7dd3fc; font-size: 11.5px; font-weight: 500; cursor: pointer;">↩ Rollback</button>
                <button id="agy-export-file-btn" type="button" title="Tải xuống file backup .json về máy" style="padding: 5px 12px; border-radius: 7px; background: rgba(52, 211, 153, 0.12); border: 1px solid rgba(52, 211, 153, 0.34); color: #6ee7b7; font-size: 11.5px; font-weight: 500; cursor: pointer;">↓ Tải .json</button>
                <label title="Nạp file backup .json từ máy" style="padding: 5px 12px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 11.5px; cursor: pointer;">↑ Nạp .json<input id="agy-import-file-in" type="file" accept=".json,application/json" style="display: none;" /></label>
                <button id="agy-export-btn" type="button" style="padding: 5px 12px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 11.5px; cursor: pointer;">Copy JSON</button>
                <button id="agy-import-toggle" type="button" style="padding: 5px 12px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 11.5px; cursor: pointer;">Dán JSON</button>
              </div>
            </div>
            <div id="agy-import-box" style="display: none; flex-direction: column; gap: 8px;">
              <textarea id="agy-import-text" rows="3" placeholder='Paste exported theme config JSON here...' style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.40); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; padding: 8px 10px; font-family: monospace; font-size: 12px; resize: vertical;"></textarea>
              <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px;">
                <span id="agy-import-msg" style="font-size: 12px; color: #fca5a5;"></span>
                <button id="agy-import-apply" type="button" style="padding: 5px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 12px; border: none; cursor: pointer;">Apply JSON</button>
              </div>
            </div>
          </div>
        </div>` : ''}

      </div>
    `;

    function refreshLivePreview(patch = {}) {
      const cur = { ...getState(), ...patch };
      const pvBaseTh = THEMES[cur.themeName] || THEMES[DEFAULT_THEME_KEY];
      const pvUiTh = resolveUiTheme ? resolveUiTheme(pvBaseTh, cur) : pvBaseTh;
      const effOvRgb = pvUiTh.overlayRgb || pvOvRgb;
      const effPrimary = pvUiTh.primary || mainTheme.primary;
      const bObj = getBubbleObj(cur.bubbleName);
      const cpv = composerPreviewStyle(cur.inputStyle, bObj);
      const pvBox = container.querySelector('#agy-studio-live-preview');
      const pvTitle = container.querySelector('#agy-pv-title');
      const scrim = container.querySelector('#agy-pv-scrim');
      const meta = container.querySelector('#agy-pv-meta');
      const bOut = container.querySelector('#agy-pv-bubble-outer');
      const bIn = container.querySelector('#agy-pv-bubble-inner');
      const aiC = container.querySelector('#agy-pv-ai-card');
      const cOut = container.querySelector('#agy-pv-comp-outer');
      const cIn = container.querySelector('#agy-pv-comp-inner');
      const dA = Math.min(0.90, Math.max(0.15, (Number(cur.dimming) || 60) / 100 * 0.85)).toFixed(2);
      const vA = Math.min(0.85, Math.max(0, (Number(cur.vignette) || 0) / 100)).toFixed(2);
      const aA = Math.min(0.95, Math.max(0.30, (Number(cur.aiCardOpacity) || 82) / 100)).toFixed(2);
      const rad = cur.uiRadius || 10;
      const bRad = bObj.fixedRadius || `${rad}px`;
      if (pvBox && pvUiTh.borderColor) pvBox.style.borderColor = pvUiTh.borderColor;
      if (pvTitle) pvTitle.style.color = effPrimary;
      if (scrim) scrim.style.background = `radial-gradient(ellipse at center, transparent 30%, rgba(3,5,9,${vA}) 100%), linear-gradient(180deg, rgba(${effOvRgb},${dA}) 0%, rgba(${effOvRgb},${dA}) 100%)`;
      if (meta) meta.textContent = `Dim ${cur.dimming}% · Vig ${cur.vignette}% · Card ${cur.aiCardOpacity}% · ${rad}px`;
      if (bOut) {
        bOut.style.padding = bObj.accentBar ? '1px 1px 1px 3px' : '1.2px';
        bOut.style.borderRadius = bRad;
        bOut.style.background = bObj.accentBar
          ? `linear-gradient(90deg, ${effPrimary} 0%, ${effPrimary} 3px, rgba(255,255,255,0.10) 3px, rgba(255,255,255,0.08) 100%)`
          : bObj.frameBg;
      }
      if (bIn) {
        bIn.style.borderRadius = `calc(${bRad} - 1px)`;
        bIn.style.background = bObj.bg;
        bIn.style.border = bObj.innerBorder || '1px solid rgba(255,255,255,0.08)';
        bIn.style.color = bObj.textColor;
      }
      if (aiC) {
        aiC.style.borderRadius = `${rad}px`;
        aiC.style.background = `rgba(${effOvRgb}, ${aA})`;
        if (pvUiTh.aiCardBorder) aiC.style.borderColor = pvUiTh.aiCardBorder;
        const aiHead = aiC.firstElementChild;
        if (aiHead) aiHead.style.borderLeftColor = effPrimary;
      }
      if (cOut) {
        cOut.style.padding = cpv.outerPad;
        cOut.style.borderRadius = `${Math.min(18, rad + 2)}px`;
        cOut.style.background = cpv.outerBg;
        cOut.style.boxShadow = cpv.shadow;
      }
      if (cIn) {
        cIn.style.borderRadius = `${Math.min(16, rad + 1)}px`;
        cIn.style.background = cpv.innerBg;
        const sendLbl = cIn.lastElementChild;
        if (sendLbl) sendLbl.style.color = effPrimary;
      }
    }

    let hoverPvInTimer = 0;
    let hoverPvOutTimer = 0;
    let hoverPvActive = false;
    let hoverPvEl = null;
    function setHoverBadge(text) {
      const badge = container.querySelector('#agy-pv-hover-badge');
      if (!badge) return;
      if (text) {
        badge.textContent = `👁 Xem trước: ${text}`;
        badge.classList.add('agy-pv-badge-on');
      } else {
        badge.textContent = '';
        badge.classList.remove('agy-pv-badge-on');
      }
    }
    function cancelHoverPreview(restoreDom = true) {
      if (hoverPvInTimer) { clearTimeout(hoverPvInTimer); hoverPvInTimer = 0; }
      if (hoverPvOutTimer) { clearTimeout(hoverPvOutTimer); hoverPvOutTimer = 0; }
      if (hoverPvEl) {
        hoverPvEl.classList.remove('agy-hover-previewing');
        hoverPvEl = null;
      }
      setHoverBadge('');
      if (hoverPvActive) {
        hoverPvActive = false;
        if (restoreDom) {
          applyTheme({}, { skipSave: true, previewOnly: true });
          refreshLivePreview({});
        }
      }
    }
    window.__AGY_CANCEL_HOVER_PV__ = cancelHoverPreview;
    function scheduleHoverPreview(el, patch, label) {
      if (hoverPvOutTimer) { clearTimeout(hoverPvOutTimer); hoverPvOutTimer = 0; }
      if (hoverPvInTimer) { clearTimeout(hoverPvInTimer); hoverPvInTimer = 0; }
      hoverPvInTimer = setTimeout(() => {
        hoverPvInTimer = 0;
        if (!el || !el.isConnected) return;
        if (hoverPvEl && hoverPvEl !== el) hoverPvEl.classList.remove('agy-hover-previewing');
        hoverPvEl = el;
        hoverPvEl.classList.add('agy-hover-previewing');
        hoverPvActive = true;
        setHoverBadge(label);
        applyTheme(patch, { skipSave: true, previewOnly: true });
        refreshLivePreview(patch);
      }, 105);
    }
    function scheduleHoverRestore() {
      if (hoverPvInTimer) { clearTimeout(hoverPvInTimer); hoverPvInTimer = 0; }
      if (hoverPvOutTimer) clearTimeout(hoverPvOutTimer);
      hoverPvOutTimer = setTimeout(() => {
        hoverPvOutTimer = 0;
        cancelHoverPreview(true);
      }, 95);
    }

    container.querySelectorAll('.agy-st-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        cancelHoverPreview(true);
        const target = tabBtn.dataset.tab || 'media';
        if (window.__AGY_STUDIO_TAB__ === target) return;
        window.__AGY_STUDIO_TAB__ = target;
        renderThemePanels(container);
      });
    });

    function updateInputPreviews(bName) {
      const activeTh = getBubbleObj(bName);
      container.querySelectorAll('.agy-input-card').forEach(card => {
        const key = card.dataset.style;
        const item = INPUT_STYLES[key] || {};
        const pv = composerPreviewStyle(key, activeTh);
        const outer = card.querySelector('.agy-input-preview-outer');
        if (outer) {
          outer.style.background = pv.outerBg;
          outer.style.padding = pv.outerPad;
          outer.style.boxShadow = pv.shadow;
        }
        const inner = card.querySelector('.agy-input-preview-inner');
        if (inner) {
          inner.style.background = pv.innerBg;
        }
        const sticker = card.querySelector('.agy-input-preview-sticker');
        if (sticker) {
          if (pv.showSticker && activeTh.sticker) {
            sticker.style.display = 'block';
            sticker.style.backgroundImage = `url('${activeTh.sticker}')`;
            if (activeTh.isOrnament) {
              sticker.style.top = '-12px';
              sticker.style.width = '72px';
              sticker.style.height = '22px';
              sticker.style.backgroundPosition = 'center';
            } else {
              sticker.style.top = '-22px';
              sticker.style.width = '32px';
              sticker.style.height = '28px';
              sticker.style.backgroundPosition = 'bottom center';
            }
          } else {
            sticker.style.display = 'none';
          }
        }
        const turbo = card.querySelector('.agy-input-preview-turbo');
        if (turbo) {
          turbo.style.color = item.isDarkPack ? mainTheme.primary : activeTh.primary;
        }
      });
    }

    const uiRadSlider = container.querySelector('#agy-uirad-slider');
    const uiRadVal = container.querySelector('#agy-uirad-val');
    if (uiRadSlider) {
      uiRadSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (uiRadVal) uiRadVal.textContent = v + 'px';
        applyTheme({ uiRadius: v }, { debounceSave: true });
        refreshLivePreview({ uiRadius: v });
      });
    }

    const zoomSlider = container.querySelector('#agy-zoom-slider');
    const zoomVal = container.querySelector('#agy-zoom-val');
    if (zoomSlider) {
      zoomSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (zoomVal) zoomVal.textContent = v + '%';
        applyTheme({ bgZoom: v }, { debounceSave: true });
      });
    }

    const vconSlider = container.querySelector('#agy-vcon-slider');
    const vconVal = container.querySelector('#agy-vcon-val');
    if (vconSlider) {
      vconSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (vconVal) vconVal.textContent = v + '%';
        applyTheme({ videoContrast: v }, { debounceSave: true });
      });
    }

    const vsatSlider = container.querySelector('#agy-vsat-slider');
    const vsatVal = container.querySelector('#agy-vsat-val');
    if (vsatSlider) {
      vsatSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (vsatVal) vsatVal.textContent = v + '%';
        applyTheme({ videoSaturate: v }, { debounceSave: true });
      });
    }

    const sceneRotSel = container.querySelector('#agy-scene-rotate-select');
    if (sceneRotSel) {
      sceneRotSel.addEventListener('change', (e) => {
        const mode = e.target.value || 'off';
        applyTheme({ sceneRotate: mode });
        const labels = { off: 'Tắt', daynight: 'Theo khung giờ', '15m': 'Mỗi 15 phút', '30m': 'Mỗi 30 phút', session: 'Mỗi phiên mở' };
        if (showQuickToast) showQuickToast(`⏭ Tự xoay cảnh: ${labels[mode] || mode}`);
      });
    }

    const nextSceneBtn = container.querySelector('#agy-next-scene-btn');
    if (nextSceneBtn) {
      nextSceneBtn.addEventListener('click', () => {
        if (typeof cycleNextScene === 'function') {
          cycleNextScene(1, true);
          renderPresetsSection();
        }
      });
    }

    const focalLbl = container.querySelector('#agy-focal-label');
    container.querySelectorAll('.agy-focal-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const pos = dot.dataset.pos || 'center center';
        applyTheme({ bgPos: pos });
        if (focalLbl) focalLbl.textContent = dot.title || pos;
        container.querySelectorAll('.agy-focal-dot').forEach((d) => {
          const isSel = d.dataset.pos === pos;
          d.classList.toggle('is-active', isSel);
          d.style.borderColor = isSel ? '#ffffff' : 'rgba(255,255,255,0.28)';
          d.style.background = isSel ? mainTheme.primary : 'rgba(10,14,22,0.58)';
        });
      });
    });

    const autoProfToggle = container.querySelector('#agy-autoprofile-toggle');
    if (autoProfToggle) {
      autoProfToggle.addEventListener('change', (e) => {
        applyTheme({ autoMediaProfile: e.target.checked });
      });
    }

    async function runRustAutoTune(targetUrl, btnEl, kindHint) {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      const cur = getState();
      const url = targetUrl || (cur.wpMode === 'video' ? (cur.customVideo || '') : (cur.customWp || ''));
      if (!base || !url) {
        if (showQuickToast) showQuickToast('Hãy chọn 1 ảnh/video cá nhân trước khi Auto-Tune');
        return;
      }
      const prevTxt = btnEl ? btnEl.textContent : '';
      if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = '⏳ Phân tích...';
      }
      try {
        const resp = await fetch(`${base}/analyze_media`, {
          method: 'POST',
          headers: mediaAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ url })
        });
        const data = resp.ok ? await resp.json() : null;
        if (!data || !data.ok || !data.profile) {
          const msg = (data && data.error) || 'Không thể phân tích hình nền này';
          if (showQuickToast) showQuickToast(msg);
          return;
        }
        const key = canonicalMediaKey(url);
        const latest = getState();
        const nextProfiles = { ...(latest.mediaProfiles || {}) };
        if (key) nextProfiles[key] = data.profile;
        const patch = { ...data.profile, mediaProfiles: nextProfiles };
        if (kindHint === 'video') {
          patch.wpMode = 'video';
          patch.customVideo = url;
          patch.wpEnabled = true;
        } else if (kindHint === 'image') {
          patch.wpMode = 'image';
          patch.customWp = url;
          patch.wpEnabled = true;
        }
        applyTheme(patch, { crossfade: true });
        const a = data.analysis || {};
        if (showQuickToast) {
          const wcag = a.wcagGrade ? ` · WCAG ${a.wcagGrade}${a.textContrast ? ` (${a.textContrast}:1)` : ''}` : '';
          showQuickToast(`✦ Auto-Tune: ${a.mood || 'Synced'} · Dim ${data.profile.dimming}%${wcag}`);
        }
        renderThemePanels(container);
      } catch (err) {
        if (showQuickToast) showQuickToast('Lỗi kết nối Rust daemon khi Auto-Tune');
      } finally {
        if (btnEl && btnEl.isConnected) {
          btnEl.disabled = false;
          btnEl.textContent = prevTxt;
        }
      }
    }

    async function runRustOptimizeVideo(targetUrl, btnEl, preset = 'hevc4k') {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base || !targetUrl) return;
      const maxDim = Number(getState().optMaxDim) || 3840;
      const resTag = maxDim >= 3600 ? '4K' : (maxDim >= 2400 ? '2K' : '1080p');
      const res120Tag = maxDim >= 2400 ? '2K' : '1080p';
      const isSmooth60 = preset === 'smooth60';
      const isSmooth120 = preset === 'smooth120';
      const isSmooth = isSmooth60 || isSmooth120;
      const prevTxt = btnEl ? btnEl.textContent : '';
      if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = isSmooth120 ? '⏳ 120...' : (isSmooth60 ? '⏳ 60...' : '⏳ Nén...');
      }
      if (uploadStatus) {
        uploadStatus.textContent = isSmooth120
          ? `Đang nội suy Apple Silicon Optical Flow → ${res120Tag} 120fps HEVC (~30–50s)...`
          : (isSmooth60
            ? `Đang nội suy Apple Silicon Optical Flow → ${resTag} 60fps HEVC (~20–40s)...`
            : `Đang nén video bằng Apple VideoToolbox (${resTag} HEVC)...`);
      }
      try {
        const resp = await fetch(`${base}/optimize_media`, {
          method: 'POST',
          headers: mediaAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ url: targetUrl, preset, maxDim })
        });
        const data = await resp.json().catch(() => null);
        if (!resp.ok || !data || !data.ok) {
          const msg = (data && data.error) || 'Không thể xử lý video này';
          if (uploadStatus) uploadStatus.textContent = msg;
          if (showQuickToast) showQuickToast(msg);
          return;
        }
        if (data.media) {
          window.__AGY_USER_MEDIA__ = data.media;
        }
        if (data.optimized) {
          const mbOld = (data.origBytes / (1024 * 1024)).toFixed(1);
          const mbNew = (data.newBytes / (1024 * 1024)).toFixed(1);
          const vm = data.videoMeta || null;
          const specStr = vm
            ? [vm.resLabel, vm.fps > 0 ? `${vm.fps}fps` : '', vm.codec].filter(Boolean).join(' · ')
            : (isSmooth120 ? '1080p · 120fps · HEVC' : (isSmooth60 ? '1080p · 60fps · HEVC' : 'HEVC'));
          const msg = isSmooth
            ? `⚡ Optical Flow xong: ${specStr} (${mbOld} → ${mbNew} MB)`
            : `⚡ Đã nén: ${mbOld} MB → ${mbNew} MB (-${data.savedPct}%)`;
          if (uploadStatus) uploadStatus.textContent = msg;
          if (showQuickToast) showQuickToast(msg);
          const cur = getState();
          if (isSameMediaUrl(cur.customVideo, targetUrl)) {
            const vid = document.getElementById('agy-live-bg-video');
            if (vid) {
              const srcBase = resolveMediaUrl(targetUrl);
              vid.src = `${srcBase}${srcBase.includes('?') ? '&' : '?'}opt=${Date.now()}`;
              vid.load();
              if (!cur.videoPaused) vid.play().catch(() => {});
            }
          }
        } else {
          const msg = 'Video đã tối ưu sẵn, giữ nguyên bản gốc ✓';
          if (uploadStatus) uploadStatus.textContent = msg;
          if (showQuickToast) showQuickToast(msg);
        }
        renderPresetsSection();
      } catch (err) {
        if (uploadStatus) uploadStatus.textContent = 'Lỗi kết nối khi xử lý video';
      } finally {
        if (btnEl && btnEl.isConnected) {
          btnEl.disabled = false;
          btnEl.textContent = prevTxt;
        }
      }
    }

    const rustTuneBtn = container.querySelector('#agy-rust-autotune-btn');
    if (rustTuneBtn) {
      rustTuneBtn.addEventListener('click', () => runRustAutoTune('', rustTuneBtn, ''));
    }

    const saveMediaProfBtn = container.querySelector('#agy-save-media-profile-btn');
    if (saveMediaProfBtn) {
      saveMediaProfBtn.addEventListener('click', () => {
        const cur = getState();
        const mKey = getActiveMediaKey(cur);
        if (!mKey) {
          if (showQuickToast) showQuickToast('Chưa có ảnh/video nền đang hoạt động để lưu Profile');
          return;
        }
        const nextProfiles = { ...(cur.mediaProfiles || {}), [mKey]: extractProfileSnapshot(cur) };
        applyTheme({ mediaProfiles: nextProfiles });
        if (showQuickToast) showQuickToast('Đã lưu cấu hình riêng cho nền hiện tại ★');
        renderThemePanels(container);
      });
    }

    const accentPicker = container.querySelector('#agy-accent-picker');
    const accentHexLabel = container.querySelector('#agy-accent-hex-label');
    if (accentPicker) {
      accentPicker.addEventListener('input', (e) => {
        const hex = String(e.target.value || '#94a3b8');
        if (accentHexLabel) accentHexLabel.textContent = hex;
        applyTheme({ uiPalette: 'custom', customAccentHex: hex }, { debounceSave: true });
      });
      accentPicker.addEventListener('change', () => renderThemePanels(container));
    }

    container.querySelectorAll('.agy-combo-btn').forEach((btn) => {
      const combo = BUILTIN_COMBOS.find((c) => c.id === btn.dataset.combo);
      if (combo) {
        btn.addEventListener('mouseenter', () => {
          scheduleHoverPreview(btn, { ...combo.cfg, focusMode: false }, combo.label);
        });
        btn.addEventListener('mouseleave', scheduleHoverRestore);
      }
      btn.addEventListener('click', () => {
        cancelHoverPreview(false);
        if (!combo) return;
        applyTheme({ ...combo.cfg, focusMode: false, videoPaused: false, wpEnabled: true }, { crossfade: true });
        if (showQuickToast) showQuickToast(`Đã áp dụng ${combo.label}`);
        renderThemePanels(container);
      });
    });

    const newProfInput = container.querySelector('#agy-new-profile-name');
    const saveProfBtn = container.querySelector('#agy-save-profile-btn');
    if (saveProfBtn && newProfInput) {
      saveProfBtn.addEventListener('click', () => {
        const name = String(newProfInput.value || '').trim();
        if (!name) {
          if (showQuickToast) showQuickToast('Hãy nhập tên cho Preset cá nhân trước');
          newProfInput.focus();
          return;
        }
        const cur = getState();
        const list = Array.isArray(cur.savedProfiles) ? cur.savedProfiles.slice() : [];
        const snap = extractProfileSnapshot(cur);
        const mediaKey = getActiveMediaKey(cur);
        const existingIdx = list.findIndex((p) => String(p.name || '').toLowerCase() === name.toLowerCase());
        if (existingIdx >= 0) {
          list[existingIdx] = { ...list[existingIdx], name, cfg: snap, mediaKey };
        } else {
          list.push({ id: `p_${Date.now()}`, name, cfg: snap, mediaKey });
        }
        applyTheme({ savedProfiles: list });
        if (showQuickToast) showQuickToast(`Đã lưu Preset "${name}" ★`);
        renderThemePanels(container);
      });
    }

    container.querySelectorAll('.agy-user-profile-btn').forEach((btn) => {
      const cardWrap = btn.closest('.agy-preset-card') || btn;
      btn.addEventListener('mouseenter', () => {
        const found = (getState().savedProfiles || []).find((p) => p.id === btn.dataset.pid);
        if (found && found.cfg) {
          scheduleHoverPreview(cardWrap, { ...found.cfg, focusMode: false }, found.name || 'Preset');
        }
      });
      btn.addEventListener('mouseleave', scheduleHoverRestore);
      btn.addEventListener('click', () => {
        cancelHoverPreview(false);
        const cur = getState();
        const found = (cur.savedProfiles || []).find((p) => p.id === btn.dataset.pid);
        if (!found || !found.cfg) return;
        applyTheme({ ...found.cfg, focusMode: false }, { crossfade: true });
        if (showQuickToast) showQuickToast(`Đã áp dụng Preset "${found.name}"`);
        renderThemePanels(container);
      });
    });

    container.querySelectorAll('.agy-user-profile-del').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = getState();
        const next = (cur.savedProfiles || []).filter((p) => p.id !== btn.dataset.pid);
        applyTheme({ savedProfiles: next });
        renderThemePanels(container);
      });
    });

    const batSaverToggle = container.querySelector('#agy-bat-saver-toggle');
    if (batSaverToggle) {
      batSaverToggle.addEventListener('change', (e) => {
        applyTheme({ batterySaver: e.target.checked });
        renderThemePanels(container);
      });
    }

    const jarvisModeToggle = container.querySelector('#agy-jarvis-mode-toggle');
    if (jarvisModeToggle) {
      jarvisModeToggle.addEventListener('change', (e) => {
        const next = Boolean(e.target.checked);
        applyTheme({ jarvisMode: next }, { crossfade: true });
        if (showQuickToast) showQuickToast(next ? '◈ J.A.R.V.I.S. HUD Mode: BẬT (⌃⌥J)' : '◈ J.A.R.V.I.S. HUD Mode: TẮT');
        renderThemePanels(container);
      });
    }

    const jarvisBgToggle = container.querySelector('#agy-jarvis-bg-toggle');
    if (jarvisBgToggle) {
      jarvisBgToggle.addEventListener('change', (e) => {
        const next = Boolean(e.target.checked);
        applyTheme({ jarvisBackdrop: next });
        if (showQuickToast) showQuickToast(next ? '◈ Đã bật nền động WebGL2 3D Core' : '◈ Đã chuyển sang phủ J.A.R.V.I.S. HUD trên Video 4K');
      });
    }

    const jarvisVoiceToggle = container.querySelector('#agy-jarvis-voice-toggle');
    if (jarvisVoiceToggle) {
      jarvisVoiceToggle.addEventListener('change', (e) => {
        const next = Boolean(e.target.checked);
        applyTheme({ jarvisVoiceCues: next });
        if (showQuickToast) showQuickToast(next ? '🎙 J.A.R.V.I.S. Voice Cues: BẬT' : '🔇 J.A.R.V.I.S. Voice Cues: TẮT');
      });
    }

    const jarvisCoreSel = container.querySelector('#agy-jarvis-core-select');
    if (jarvisCoreSel) {
      jarvisCoreSel.addEventListener('change', (e) => {
        const cMode = e.target.value === 'reactor' ? 'reactor' : 'sphere';
        applyTheme({ jarvisMode: true, jarvisCore: cMode });
        if (showQuickToast) showQuickToast(cMode === 'reactor' ? '◈ J.A.R.V.I.S. Core: JW-4A Malibu Silk' : '◈ J.A.R.V.I.S. Core: JW-4C Silk Neural');
      });
    }

    // N15: 3 Adaptive Glass Intensity Presets (Crystal Clear / Balanced Obsidian / Deep Ink)
    const GLASS_PRESETS = {
      crystal: { label: '💎 Crystal Clear', cfg: { dimming: 44, aiCardOpacity: 64, vignette: 18, glowIntensity: 100 } },
      balanced: { label: '◈ Balanced Obsidian', cfg: { dimming: 66, aiCardOpacity: 76, vignette: 30, glowIntensity: 85 } },
      deep: { label: '🖤 Deep Ink', cfg: { dimming: 82, aiCardOpacity: 90, vignette: 46, glowIntensity: 55 } }
    };
    container.querySelectorAll('.agy-glass-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gp = GLASS_PRESETS[btn.dataset.gpreset];
        if (!gp) return;
        applyTheme(gp.cfg);
        refreshLivePreview(gp.cfg);
        if (showQuickToast) showQuickToast(`Độ trong suốt kính: ${gp.label}`);
        renderThemePanels(container);
      });
    });

    const jarvisEnergySel = container.querySelector('#agy-jarvis-energy-select');
    if (jarvisEnergySel) {
      jarvisEnergySel.addEventListener('change', (e) => {
        const em = (e.target.value === 'calm' || e.target.value === 'overdrive') ? e.target.value : 'normal';
        applyTheme(getState().jarvisMode ? { jarvisEnergy: em } : { jarvisMode: true, jarvisEnergy: em });
        if (showQuickToast) {
          const m = { calm: '🌙 JW-4C Energy: Calm (Dịu nhẹ)', normal: '◈ JW-4C Energy: Normal', overdrive: '⚡ JW-4C Energy: Overdrive' };
          showQuickToast(m[em]);
        }
      });
    }

    const jarvisGlowSel = container.querySelector('#agy-jarvis-glow-select');
    if (jarvisGlowSel) {
      jarvisGlowSel.addEventListener('change', (e) => {
        const gv = (e.target.value === 'subtle' || e.target.value === 'vivid') ? e.target.value : 'normal';
        applyTheme(getState().jarvisMode ? { jarvisGlow: gv } : { jarvisMode: true, jarvisGlow: gv });
        if (showQuickToast) {
          const m = { subtle: '◐ Viền J.A.R.V.I.S.: Dịu nhẹ', normal: '◈ Viền J.A.R.V.I.S.: Chuẩn', vivid: '✦ Viền J.A.R.V.I.S.: Rực sáng' };
          showQuickToast(m[gv]);
        }
      });
    }

    const jarvisHudSel = container.querySelector('#agy-jarvis-hud-select');
    const syncHudCards = (hv) => {
      if (jarvisHudSel) jarvisHudSel.value = hv;
      container.querySelectorAll('.agy-hud-card').forEach((c) => {
        c.classList.toggle('is-selected', (c.dataset.jhud || 'tactical') === hv);
      });
    };
    const applyHudChoice = (raw) => {
      const hv = (raw === 'stealth' || raw === 'full') ? raw : 'tactical';
      applyTheme(getState().jarvisMode ? { jarvisHud: hv } : { jarvisMode: true, jarvisHud: hv });
      syncHudCards(hv);
      if (showQuickToast) {
        const m = { stealth: '◎ HUD Stealth (Ẩn khung thừa)', tactical: '◈ HUD Tactical (Cân đối)', full: '⊞ HUD Full (Telemetry tối đa)' };
        showQuickToast(m[hv]);
      }
    };
    if (jarvisHudSel) {
      jarvisHudSel.addEventListener('change', (e) => applyHudChoice(e.target.value));
    }
    container.querySelectorAll('.agy-hud-card').forEach((card) => {
      card.addEventListener('click', () => applyHudChoice(card.dataset.jhud));
    });

    const jarvisChromaSl = container.querySelector('#agy-jarvis-chroma-slider');
    const jarvisChromaVal = container.querySelector('#agy-jarvis-chroma-val');
    if (jarvisChromaSl) {
      jarvisChromaSl.addEventListener('input', (e) => {
        const v = Math.max(70, Math.min(140, parseInt(e.target.value, 10) || 94));
        if (jarvisChromaVal) jarvisChromaVal.textContent = `${v}%`;
        applyTheme(getState().jarvisMode ? { jarvisChroma: v } : { jarvisMode: true, jarvisChroma: v }, { debounceSave: true });
      });
    }

    const autoRamToggle = container.querySelector('#agy-auto-ram-toggle');
    if (autoRamToggle) {
      autoRamToggle.addEventListener('change', (e) => {
        applyTheme({ autoRamGuard: e.target.checked });
        if (showQuickToast) showQuickToast(e.target.checked ? '🛡 Đã bật Auto-RAM Guard (>82%)' : 'Tắt Auto-RAM Guard');
      });
    }

    container.querySelectorAll('.agy-jarvis-skin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const skin = btn.dataset.jskin || 'malibu';
        const alreadyOn = Boolean(getState().jarvisMode);
        applyTheme(alreadyOn ? { jarvisStyle: skin } : { jarvisMode: true, jarvisStyle: skin }, { crossfade: !alreadyOn });
        if (showQuickToast) showQuickToast(`◈ J.A.R.V.I.S. Tri-Color: ${skin.toUpperCase()}`);
        renderThemePanels(container);
      });
    });

    const batThreshSel = container.querySelector('#agy-bat-thresh');
    if (batThreshSel) {
      batThreshSel.addEventListener('change', (e) => {
        const v = parseInt(e.target.value, 10);
        if (Number.isFinite(v)) applyTheme({ batteryThreshold: v });
        renderThemePanels(container);
      });
    }

    const pauseBlurToggle = container.querySelector('#agy-pause-blur-toggle');
    if (pauseBlurToggle) {
      pauseBlurToggle.addEventListener('change', (e) => {
        applyTheme({ pauseOnBlur: e.target.checked });
      });
    }
    const nightDimToggle = container.querySelector('#agy-nightdim-toggle');
    if (nightDimToggle) {
      nightDimToggle.addEventListener('change', (e) => {
        applyTheme({ nightDim: e.target.checked });
      });
    }
    const thinkingToggle = container.querySelector('#agy-thinking-toggle');
    if (thinkingToggle) {
      thinkingToggle.addEventListener('change', (e) => {
        applyTheme({ thinkingGlow: e.target.checked });
      });
    }
    const autoOptToggle = container.querySelector('#agy-autoopt-toggle');
    if (autoOptToggle) {
      autoOptToggle.addEventListener('change', (e) => {
        applyTheme({ autoOptUpload: e.target.checked });
      });
    }
    const optResSel = container.querySelector('#agy-opt-res-select');
    if (optResSel) {
      optResSel.addEventListener('change', (e) => {
        const v = parseInt(e.target.value, 10);
        if (Number.isFinite(v)) {
          applyTheme({ optMaxDim: v });
          renderPresetsSection();
        }
      });
    }
    const stealthToggle = container.querySelector('#agy-stealth-toggle');
    if (stealthToggle) {
      stealthToggle.addEventListener('change', (e) => {
        applyTheme({ stealthTrigger: e.target.checked });
      });
    }
    const zenToggle = container.querySelector('#agy-zen-toggle');
    if (zenToggle) {
      zenToggle.addEventListener('change', (e) => {
        applyTheme({ zenMode: e.target.checked });
      });
    }
    const smoothLoopToggle = container.querySelector('#agy-smoothloop-toggle');
    if (smoothLoopToggle) {
      smoothLoopToggle.addEventListener('change', (e) => {
        applyTheme({ smoothLoop: e.target.checked });
      });
    }
    const codeToolsToggle = container.querySelector('#agy-codetools-toggle');
    if (codeToolsToggle) {
      codeToolsToggle.addEventListener('change', (e) => {
        applyTheme({ codeTools: e.target.checked });
      });
    }
    const convMapToggle = container.querySelector('#agy-convmap-toggle');
    if (convMapToggle) {
      convMapToggle.addEventListener('change', (e) => {
        applyTheme({ convMap: e.target.checked });
      });
    }
    const hidePromoToggle = container.querySelector('#agy-hidepromo-toggle');
    if (hidePromoToggle) {
      hidePromoToggle.addEventListener('change', (e) => {
        applyTheme({ hidePromo: e.target.checked });
      });
    }
    const autoCalmToggle = container.querySelector('#agy-autocalm-toggle');
    if (autoCalmToggle) {
      autoCalmToggle.addEventListener('change', (e) => {
        applyTheme({ autoCalm: e.target.checked });
      });
    }
    const uiCraftToggle = container.querySelector('#agy-uicraft-toggle');
    if (uiCraftToggle) {
      uiCraftToggle.addEventListener('change', (e) => {
        applyTheme({ uiCraft: e.target.checked });
      });
    }
    const clockToggle = container.querySelector('#agy-clock-toggle');
    if (clockToggle) {
      clockToggle.addEventListener('change', (e) => {
        applyTheme({ ambientClock: e.target.checked });
      });
    }
    const parallaxToggle = container.querySelector('#agy-parallax-toggle');
    if (parallaxToggle) {
      parallaxToggle.addEventListener('change', (e) => {
        applyTheme({ homeParallax: e.target.checked });
      });
    }
    const petToggle = container.querySelector('#agy-pet-toggle');
    if (petToggle) {
      petToggle.addEventListener('change', (e) => {
        applyTheme({ composerPet: e.target.checked });
      });
    }
    const microHudToggle = container.querySelector('#agy-microhud-toggle');
    if (microHudToggle) {
      microHudToggle.addEventListener('change', (e) => {
        applyTheme({ microHud: e.target.checked });
      });
    }
    const ambSoundSel = container.querySelector('#agy-amb-sound-select');
    if (ambSoundSel) {
      ambSoundSel.addEventListener('change', (e) => {
        const mode = e.target.value;
        if (typeof window.__AGY_SET_AMBIENT_SOUND__ === 'function') window.__AGY_SET_AMBIENT_SOUND__(mode, false);
        else applyTheme({ ambientSound: mode });
      });
    }
    const ambVolSlider = container.querySelector('#agy-amb-vol-slider');
    const ambVolVal = container.querySelector('#agy-amb-vol-val');
    if (ambVolSlider) {
      ambVolSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (ambVolVal) ambVolVal.textContent = v + '%';
        applyTheme({ ambientVol: v }, { debounceSave: true });
      });
    }
    const pomoSel = container.querySelector('#agy-pomo-preset-select');
    if (pomoSel) {
      pomoSel.addEventListener('change', (e) => {
        applyTheme({ pomoPreset: e.target.value });
        if (typeof window.__AGY_POMO_RESET__ === 'function') window.__AGY_POMO_RESET__(true);
      });
    }
    const pomoToggleBtn = container.querySelector('#agy-pomo-toggle-btn');
    if (pomoToggleBtn) {
      pomoToggleBtn.addEventListener('click', () => {
        if (typeof window.__AGY_POMO_TOGGLE__ === 'function') window.__AGY_POMO_TOGGLE__();
      });
    }
    const pomoResetBtn = container.querySelector('#agy-pomo-reset-btn');
    if (pomoResetBtn) {
      pomoResetBtn.addEventListener('click', () => {
        if (typeof window.__AGY_POMO_RESET__ === 'function') window.__AGY_POMO_RESET__(false);
      });
    }
    const lhSlider = container.querySelector('#agy-lh-slider');
    const lhVal = container.querySelector('#agy-lh-val');
    if (lhSlider) {
      lhSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (lhVal) lhVal.textContent = (v / 100).toFixed(2);
        applyTheme({ lineHeight: v }, { debounceSave: true });
      });
    }
    const READING_PRESET_MAP = {
      compact: { fontScale: 94, lineHeight: 150, msgSpacing: 'compact', chatWidth: 'wide', codeFont: 'jetbrains', label: '⌨ Compact Code (Wide)' },
      balanced: { fontScale: 100, lineHeight: 160, msgSpacing: 'normal', chatWidth: 'balanced', codeFont: 'sf_mono', label: '◈ Balanced Craft' },
      editorial: { fontScale: 106, lineHeight: 172, msgSpacing: 'relaxed', chatWidth: 'balanced', codeFont: 'sf_mono', label: '📖 Wide Editorial (1.72)' },
    };
    container.querySelectorAll('.agy-read-preset-card').forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.dataset.rpreset || 'balanced';
        const rp = READING_PRESET_MAP[key];
        if (!rp) return;
        const { label, ...cfg } = rp;
        applyTheme(cfg);
        if (showQuickToast) showQuickToast(label);
        renderThemePanels(container);
      });
    });

    const spacingSel = container.querySelector('#agy-spacing-select');
    if (spacingSel) {
      spacingSel.addEventListener('change', (e) => {
        applyTheme({ msgSpacing: e.target.value });
      });
    }

    const codeFontSel = container.querySelector('#agy-code-font-select');
    if (codeFontSel) {
      codeFontSel.addEventListener('change', (e) => {
        applyTheme({ codeFont: e.target.value });
      });
    }

    const zebraToggle = container.querySelector('#agy-zebra-toggle');
    if (zebraToggle) {
      zebraToggle.addEventListener('change', (e) => {
        applyTheme({ zebraTables: e.target.checked });
      });
    }

    const chatWidthSel = container.querySelector('#agy-chat-width-select');
    if (chatWidthSel) {
      chatWidthSel.addEventListener('change', (e) => {
        applyTheme({ chatWidth: e.target.value });
      });
    }

    const fontScaleSlider = container.querySelector('#agy-font-scale-slider');
    const fontScaleVal = container.querySelector('#agy-font-scale-val');
    if (fontScaleSlider) {
      fontScaleSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (fontScaleVal) fontScaleVal.textContent = v + '%';
        applyTheme({ fontScale: v }, { debounceSave: true });
      });
    }

    const customCssInput = container.querySelector('#agy-custom-css-input');
    const customCssSave = container.querySelector('#agy-custom-css-save');
    const customCssClear = container.querySelector('#agy-custom-css-clear');
    if (customCssSave && customCssInput) {
      customCssSave.addEventListener('click', () => {
        const css = String(customCssInput.value || '').slice(0, 16384);
        applyTheme({ customCss: css });
        if (showQuickToast) showQuickToast(css.trim() ? 'Đã áp dụng Custom CSS ✓' : 'Đã xóa Custom CSS');
      });
    }
    if (customCssClear && customCssInput) {
      customCssClear.addEventListener('click', () => {
        customCssInput.value = '';
        applyTheme({ customCss: '' });
        if (showQuickToast) showQuickToast('Đã xóa Custom CSS');
      });
    }

    const focusBtn = container.querySelector('#agy-focus-mode-btn');
    if (focusBtn) {
      focusBtn.addEventListener('click', () => {
        const next = !getState().focusMode;
        applyTheme({ focusMode: next });
        if (showQuickToast) showQuickToast(next ? 'Focus Mode: BẬT (⌘⇧B)' : 'Focus Mode: TẮT');
        renderThemePanels(container);
      });
    }

    const pauseBtn = container.querySelector('#agy-video-pause-btn');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        const next = !getState().videoPaused;
        applyTheme({ videoPaused: next });
        renderThemePanels(container);
      });
    }

    container.querySelectorAll('.agy-speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const spd = parseFloat(btn.dataset.speed);
        if (!Number.isFinite(spd)) return;
        applyTheme({ videoSpeed: spd });
        container.querySelectorAll('.agy-speed-btn').forEach((b) => {
          const isSel = Math.abs(parseFloat(b.dataset.speed) - spd) < 0.05;
          b.style.background = isSel ? 'rgba(255,255,255,0.18)' : 'transparent';
          b.style.color = isSel ? '#ffffff' : '#a1a1aa';
          b.style.fontWeight = isSel ? '600' : '400';
        });
      });
    });

    const vigSlider = container.querySelector('#agy-vig-slider');
    const vigVal = container.querySelector('#agy-vig-val');
    if (vigSlider) {
      vigSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (vigVal) vigVal.textContent = v + '%';
        applyTheme({ vignette: v }, { debounceSave: true });
        refreshLivePreview({ vignette: v });
      });
    }

    const aiOpSlider = container.querySelector('#agy-aiop-slider');
    const aiOpVal = container.querySelector('#agy-aiop-val');
    if (aiOpSlider) {
      aiOpSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (aiOpVal) aiOpVal.textContent = v + '%';
        applyTheme({ aiCardOpacity: v }, { debounceSave: true });
        refreshLivePreview({ aiCardOpacity: v });
      });
    }

    const glowSlider = container.querySelector('#agy-glow-slider');
    const glowVal = container.querySelector('#agy-glow-val');
    if (glowSlider) {
      glowSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (glowVal) glowVal.textContent = v + '%';
        applyTheme({ glowIntensity: v }, { debounceSave: true });
      });
    }

    container.querySelectorAll('.agy-palette-chip').forEach((chip) => {
      const key = chip.dataset.palette || 'auto';
      const palLabel = (PALETTE_META[key] && PALETTE_META[key].label) || key;
      chip.addEventListener('mouseenter', () => {
        scheduleHoverPreview(chip, { uiPalette: key }, palLabel);
      });
      chip.addEventListener('mouseleave', scheduleHoverRestore);
      chip.addEventListener('click', () => {
        cancelHoverPreview(false);
        if (key === 'adaptive' && !getState().adaptiveHex) {
          const sampled = sampleAccentFromActiveMedia() || '#94a3b8';
          applyTheme({ uiPalette: 'adaptive', adaptiveHex: sampled });
        } else {
          applyTheme({ uiPalette: key });
        }
        renderThemePanels(container);
      });
    });

    const sampleBtn = container.querySelector('#agy-sample-accent-btn');
    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        const hex = sampleAccentFromActiveMedia();
        if (!hex) {
          if (showQuickToast) showQuickToast('Chưa đọc được khung hình (hãy bật Video/Ảnh nền trước)');
          return;
        }
        applyTheme({ uiPalette: 'adaptive', adaptiveHex: hex });
        if (showQuickToast) showQuickToast(`Auto-Accent từ nền: ${hex}`);
        renderThemePanels(container);
      });
    }

    const extrasToggle = container.querySelector('#agy-extras-toggle');
    const extrasPanel = container.querySelector('#agy-extras-panel');
    const extrasArrow = container.querySelector('#agy-extras-arrow');
    if (extrasToggle && extrasPanel) {
      extrasToggle.addEventListener('click', () => {
        const hidden = extrasPanel.style.display === 'none';
        extrasPanel.style.display = hidden ? 'flex' : 'none';
        if (extrasArrow) extrasArrow.textContent = hidden ? 'Thu gọn ▴' : 'Mở rộng ▾';
      });
    }

    const slider = container.querySelector('#agy-dim-slider');
    const valLabel = container.querySelector('#agy-dim-val');
    if (slider) {
      slider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (valLabel) valLabel.textContent = v + '%';
        applyTheme({ dimming: v }, { debounceSave: true });
        refreshLivePreview({ dimming: v });
      });
    }

    const wpToggle = container.querySelector('#agy-wp-toggle');
    if (wpToggle) {
      wpToggle.addEventListener('change', (e) => {
        applyTheme({ wpEnabled: e.target.checked });
      });
    }

    const modeImgBtn = container.querySelector('#agy-mode-image');
    const modeVidBtn = container.querySelector('#agy-mode-video');
    const uploadStatus = container.querySelector('#agy-upload-status');
    function syncModeButtons(activeMode) {
      if (modeImgBtn) {
        modeImgBtn.style.background = activeMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeImgBtn.style.color = activeMode === 'image' ? '#ffffff' : '#a1a1aa';
        modeImgBtn.style.fontWeight = activeMode === 'image' ? '600' : '400';
      }
      if (modeVidBtn) {
        modeVidBtn.style.background = activeMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeVidBtn.style.color = activeMode === 'video' ? '#ffffff' : '#a1a1aa';
        modeVidBtn.style.fontWeight = activeMode === 'video' ? '600' : '400';
      }
    }
    if (modeImgBtn) {
      modeImgBtn.addEventListener('click', () => {
        applyTheme({ wpMode: 'image', wpEnabled: true });
        syncModeButtons('image');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = '';
        renderPresetsSection();
      });
    }
    if (modeVidBtn) {
      modeVidBtn.addEventListener('click', () => {
        const curSt = getState();
        const curTh = THEMES[curSt.themeName] || {};
        const hasVid = Boolean(curSt.customVideo || curTh.wallpaperVideo);
        applyTheme({ wpMode: 'video', wpEnabled: true });
        syncModeButtons('video');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) {
          uploadStatus.textContent = hasVid ? '' : 'Hãy chọn một Video đã lưu bên dưới hoặc tải video .mp4 mới';
        }
        renderPresetsSection();
      });
    }

    const bootToggle = container.querySelector('#agy-boot-toggle');
    if (bootToggle) {
      bootToggle.addEventListener('change', (e) => {
        applyTheme({ bootIntro: e.target.checked });
      });
    }
    const revealToggle = container.querySelector('#agy-reveal-toggle');
    if (revealToggle) {
      revealToggle.addEventListener('change', (e) => {
        applyTheme({ sketchReveal: e.target.checked });
      });
    }
    const bootSfxToggle = container.querySelector('#agy-boot-sfx-toggle');
    if (bootSfxToggle) {
      bootSfxToggle.addEventListener('change', (e) => {
        applyTheme({ bootSfx: e.target.checked });
      });
    }
    const bootOpInput = container.querySelector('#agy-boot-op-input');
    if (bootOpInput) {
      bootOpInput.addEventListener('change', (e) => {
        const op = String(e.target.value || '').trim().toUpperCase().slice(0, 20) || 'MINH';
        e.target.value = op;
        applyTheme({ bootOperator: op });
      });
    }
    const greetingToggle = container.querySelector('#agy-greeting-toggle');
    if (greetingToggle) {
      greetingToggle.addEventListener('change', (e) => {
        applyTheme({ tawaGreeting: e.target.checked });
      });
    }
    const greetingFontSel = container.querySelector('#agy-greeting-font');
    if (greetingFontSel) {
      greetingFontSel.addEventListener('change', (e) => {
        applyTheme({ greetingFont: e.target.value });
      });
    }
    function closeHostModalsForPreview() {
      const bd = document.getElementById('agy-custom-theme-modal-backdrop');
      if (bd) bd.style.display = 'none';
      const settingsBox = document.querySelector('.settings-modal-container');
      if (settingsBox) {
        const sr = settingsBox.getBoundingClientRect();
        const closeBtn = Array.from(settingsBox.querySelectorAll('button')).find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.top - sr.top) < 64 && (sr.right - r.right) < 64;
        });
        if (closeBtn) {
          closeBtn.click();
        } else {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
        }
      }
    }
    const replayBootBtn = container.querySelector('#agy-replay-boot-btn');
    if (replayBootBtn) {
      replayBootBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        mountBootSequence(true);
      });
    }
    const replayJarvisBootBtn = container.querySelector('#agy-replay-jarvis-boot-btn');
    if (replayJarvisBootBtn) {
      replayJarvisBootBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        mountBootSequence(true, 'jarvis');
      });
    }
    const studioScratchBtn = container.querySelector('#agy-studio-open-scratch');
    if (studioScratchBtn) {
      studioScratchBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        if (typeof window.__AGY_TOGGLE_SCRATCH__ === 'function') window.__AGY_TOGGLE_SCRATCH__();
      });
    }
    const studioRadialBtn = container.querySelector('#agy-studio-open-radial');
    if (studioRadialBtn) {
      studioRadialBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        if (typeof window.__AGY_TOGGLE_RADIAL__ === 'function') window.__AGY_TOGGLE_RADIAL__();
      });
    }
    const replayRevealBtn = container.querySelector('#agy-replay-reveal-btn');
    if (replayRevealBtn) {
      replayRevealBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        if (typeof triggerSketchBloomReveal === 'function') triggerSketchBloomReveal(false);
      });
    }

    function compressWallpaperImageFile(file, maxDim = 2560) {
      if (!file || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        return Promise.resolve(file);
      }
      const lowerName = String(file.name || '').toLowerCase();
      const lowerType = String(file.type || '').toLowerCase();
      if (lowerType === 'image/gif' || lowerType === 'image/svg+xml' || /\.(gif|svg)$/i.test(lowerName)) {
        return Promise.resolve(file);
      }
      return new Promise((resolve) => {
        const objUrl = URL.createObjectURL(file);
        const img = new Image();
        const cleanup = () => { try { URL.revokeObjectURL(objUrl); } catch (e) {} };
        img.onload = () => {
          try {
            const natW = img.naturalWidth || 0;
            const natH = img.naturalHeight || 0;
            const longest = Math.max(natW, natH);
            if (!longest || (longest <= maxDim && file.size <= 1.5 * 1024 * 1024)) {
              cleanup();
              resolve(file);
              return;
            }
            const scale = longest > maxDim ? (maxDim / longest) : 1;
            const targetW = Math.max(1, Math.round(natW * scale));
            const targetH = Math.max(1, Math.round(natH * scale));
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              cleanup();
              resolve(file);
              return;
            }
            ctx.drawImage(img, 0, 0, targetW, targetH);
            cleanup();
            if (typeof canvas.toBlob === 'function') {
              canvas.toBlob((blob) => {
                canvas.width = 0;
                canvas.height = 0;
                if (blob && blob.size > 0 && (longest > maxDim || blob.size < file.size)) {
                  const base = String(file.name || 'wallpaper').replace(/\.[^.]+$/, '');
                  resolve(new File([blob], `${base}.webp`, { type: 'image/webp' }));
                } else {
                  resolve(file);
                }
              }, 'image/webp', 0.88);
            } else {
              canvas.width = 0;
              canvas.height = 0;
              resolve(file);
            }
          } catch (e) {
            cleanup();
            resolve(file);
          }
        };
        img.onerror = () => {
          cleanup();
          resolve(file);
        };
        img.src = objUrl;
      });
    }

    function mediaAuthHeaders(extra) {
      const headers = Object.assign({}, extra || {});
      if (window.__AGY_MEDIA_TOKEN__) {
        headers['X-Agy-Token'] = String(window.__AGY_MEDIA_TOKEN__);
      }
      return headers;
    }

    async function uploadMediaToServer(file, fallbackName, optimizeVideo = false) {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return null;
      try {
        const maxDim = Number(getState().optMaxDim) || 3840;
        const optQs = optimizeVideo ? `&optimize=1&maxDim=${maxDim}` : '';
        const resp = await fetch(`${base}/upload?name=${encodeURIComponent(file.name || fallbackName)}${optQs}`, {
          method: 'POST',
          headers: mediaAuthHeaders({ 'Content-Type': file.type || 'application/octet-stream' }),
          body: file
        });
        if (resp.ok) {
          const info = await resp.json();
          if (info && info.url) return info;
        }
      } catch (err) {}
      return null;
    }

    function triggerRevealOnReady(kind) {
      if (!getState().sketchReveal || typeof triggerSketchBloomReveal !== 'function') return;
      if (kind === 'video') {
        const vidEl = document.getElementById('agy-live-bg-video');
        if (vidEl) {
          let fired = false;
          const onReady = () => {
            if (fired) return;
            fired = true;
            triggerSketchBloomReveal(false);
          };
          if (vidEl.readyState >= 2) onReady();
          else {
            vidEl.addEventListener('loadeddata', onReady, { once: true });
            setTimeout(onReady, 650);
          }
        }
      } else {
        const imgEl = document.getElementById('agy-live-bg-img');
        if (imgEl) {
          let fired = false;
          const onReady = () => {
            if (fired) return;
            fired = true;
            triggerSketchBloomReveal(false);
          };
          if (imgEl.complete) onReady();
          else {
            imgEl.addEventListener('load', onReady, { once: true });
            setTimeout(onReady, 500);
          }
        }
      }
    }

    const wpUpload = container.querySelector('#agy-wp-upload');
    if (wpUpload) wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|m4v)$/i.test(file.name || '');
      const kind = isVideo ? 'video' : 'image';
      const maxDim = Number(getState().optMaxDim) || 3840;
      const resLabel = maxDim >= 3600 ? '4K' : (maxDim >= 2400 ? '2K' : '1080p');
      const wantAutoOpt = Boolean(isVideo && getState().autoOptUpload && file.size > 15 * 1024 * 1024);
      if (uploadStatus) {
        uploadStatus.textContent = wantAutoOpt
          ? `Video > 15MB — đang nén VideoToolbox ${resLabel} HEVC & nạp...`
          : (isVideo ? 'Đang nạp video...' : 'Đang tối ưu 4K & nạp ảnh nền...');
      }

      const preparedFile = isVideo ? file : await compressWallpaperImageFile(file, 3840);
      const uploaded = await uploadMediaToServer(preparedFile, isVideo ? 'custom.mp4' : 'custom.webp', wantAutoOpt);
      let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
      const displayName = (uploaded && uploaded.name) || preparedFile.name || (isVideo ? 'Custom Video' : 'Custom Image');

      if (!mediaUrl) {
        if (isVideo) {
          mediaUrl = URL.createObjectURL(preparedFile);
        } else {
          mediaUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(preparedFile);
          });
        }
      }

      wpUpload.value = '';
      if (!mediaUrl) {
        if (uploadStatus) uploadStatus.textContent = 'Không đọc được tệp đã chọn!';
        return;
      }

      const nextList = upsertSavedMedia(kind, {
        url: mediaUrl,
        name: displayName,
        addedAt: Date.now()
      });

      if (isVideo) {
        applyTheme({ wpMode: 'video', customVideo: mediaUrl, savedVideos: nextList, wpEnabled: true });
        syncModeButtons('video');
        if (uploadStatus) {
          if (uploaded && uploaded.duplicate) {
            uploadStatus.textContent = 'Đã chọn lại video đã lưu!';
          } else if (uploaded && uploaded.optimized) {
            const savedMb = ((uploaded.savedBytes || 0) / 1048576).toFixed(1);
            uploadStatus.textContent = `Đã nén VideoToolbox (-${savedMb} MB) & cập nhật video nền!`;
          } else {
            uploadStatus.textContent = 'Đã lưu & cập nhật video nền!';
          }
        }
      } else {
        applyTheme({ wpMode: 'image', customWp: mediaUrl, savedImages: nextList, wpEnabled: true });
        syncModeButtons('image');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Đã chọn lại ảnh đã lưu!' : 'Đã lưu & cập nhật ảnh nền!';
      }
      if (wpToggle) wpToggle.checked = true;
      renderPresetsSection();
      triggerRevealOnReady(kind);
    });

    const userAvUpload = container.querySelector('#agy-user-av-upload');
    const userAvPreview = container.querySelector('#agy-user-av-preview');
    const userAvClear = container.querySelector('#agy-user-av-clear');
    const agentAvUpload = container.querySelector('#agy-agent-av-upload');
    const agentAvPreview = container.querySelector('#agy-agent-av-preview');
    const agentAvClear = container.querySelector('#agy-agent-av-clear');

    function syncAvPreview(el, url, fallbackText) {
      if (!el) return;
      if (url) {
        el.style.backgroundImage = `url("${url}")`;
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
        el.textContent = '';
      } else {
        el.style.backgroundImage = 'none';
        el.textContent = fallbackText;
      }
    }

    if (userAvUpload) {
      userAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ userAvatar: dataUrl });
          syncAvPreview(userAvPreview, dataUrl, 'U');
        });
      });
    }
    if (userAvClear) {
      userAvClear.addEventListener('click', () => {
        applyTheme({ userAvatar: 'none' });
        syncAvPreview(userAvPreview, '', 'U');
      });
    }
    if (agentAvUpload) {
      agentAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ agentAvatar: dataUrl });
          syncAvPreview(agentAvPreview, dataUrl, 'AI');
        });
      });
    }
    if (agentAvClear) {
      agentAvClear.addEventListener('click', () => {
        applyTheme({ agentAvatar: 'none' });
        syncAvPreview(agentAvPreview, '', 'AI');
      });
    }

    const blurSlider = container.querySelector('#agy-blur-slider');
    const blurLabel = container.querySelector('#agy-blur-val');
    if (blurSlider) {
      blurSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (blurLabel) blurLabel.textContent = v + 'px';
        applyTheme({ glassBlur: v }, { debounceSave: true });
      });
    }

    const avSizeSlider = container.querySelector('#agy-av-size');
    const avSizeVal = container.querySelector('#agy-av-size-val');
    if (avSizeSlider) {
      avSizeSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avSizeVal) avSizeVal.textContent = v + 'px';
        applyTheme({ avatarSize: v }, { debounceSave: true });
      });
    }

    const avRadSlider = container.querySelector('#agy-av-rad');
    const avRadVal = container.querySelector('#agy-av-rad-val');
    if (avRadSlider) {
      avRadSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avRadVal) avRadVal.textContent = v + '%';
        if (userAvPreview) userAvPreview.style.borderRadius = v + '%';
        if (agentAvPreview) agentAvPreview.style.borderRadius = v + '%';
        applyTheme({ avatarRadius: v }, { debounceSave: true });
      });
    }

    const rollbackBtn = container.querySelector('#agy-rollback-btn');
    if (rollbackBtn) {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (base) {
        fetch(`${base}/config_history`, { headers: mediaAuthHeaders() })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d && d.ok && Array.isArray(d.snapshots) && rollbackBtn.isConnected) {
              rollbackBtn.textContent = d.snapshots.length > 0 ? `↩ Rollback (${d.snapshots.length})` : '↩ Rollback';
            }
          })
          .catch(() => {});
      }
      rollbackBtn.addEventListener('click', async () => {
        if (!base) {
          if (showQuickToast) showQuickToast('Rust daemon chưa kết nối');
          return;
        }
        rollbackBtn.disabled = true;
        try {
          const resp = await fetch(`${base}/rollback_config`, {
            method: 'POST',
            headers: mediaAuthHeaders({ 'Content-Type': 'application/json' }),
            body: '{}'
          });
          const data = await resp.json().catch(() => null);
          if (!resp.ok || !data || !data.ok || !data.config) {
            if (showQuickToast) showQuickToast((data && data.error) || 'Chưa có snapshot để khôi phục');
            return;
          }
          applyTheme(data.config, { skipSave: true, crossfade: true });
          if (showQuickToast) showQuickToast('↩ Đã khôi phục cấu hình trước đó (Time-Machine)');
          renderThemePanels(container);
        } catch (err) {
          if (showQuickToast) showQuickToast('Lỗi kết nối khi Rollback');
        } finally {
          if (rollbackBtn.isConnected) rollbackBtn.disabled = false;
        }
      });
    }

    const exportFileBtn = container.querySelector('#agy-export-file-btn');
    const importFileIn = container.querySelector('#agy-import-file-in');
    const exportBtn = container.querySelector('#agy-export-btn');
    const importToggle = container.querySelector('#agy-import-toggle');
    const importBox = container.querySelector('#agy-import-box');
    const importText = container.querySelector('#agy-import-text');
    const importApply = container.querySelector('#agy-import-apply');
    const importMsg = container.querySelector('#agy-import-msg');

    const CONFIG_IMPORT_KEYS = ['themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'wpMode', 'customWp', 'customVideo', 'savedImages', 'savedVideos', 'customGreetings', 'greetingFont', 'userAvatar', 'agentAvatar', 'glassBlur', 'avatarSize', 'avatarRadius', 'bootIntro', 'bootOperator', 'bootSfx', 'sketchReveal', 'tawaGreeting', 'uiPalette', 'adaptiveHex', 'customAccentHex', 'aiCardOpacity', 'glowIntensity', 'vignette', 'videoSpeed', 'videoPaused', 'pauseOnBlur', 'videoContrast', 'videoSaturate', 'thinkingGlow', 'nightDim', 'stealthTrigger', 'autoOptUpload', 'optMaxDim', 'zenMode', 'smoothLoop', 'codeTools', 'convMap', 'lineHeight', 'msgSpacing', 'hidePromo', 'autoCalm', 'uiCraft', 'ambientClock', 'homeParallax', 'microHud', 'composerPet', 'jarvisMode', 'jarvisBackdrop', 'jarvisVoiceCues', 'jarvisStyle', 'jarvisCore', 'jarvisEnergy', 'jarvisChroma', 'jarvisGlow', 'autoRamGuard', 'masterMute', 'ambientSound', 'ambientVol', 'pomoPreset', 'focusMode', 'uiRadius', 'bgPos', 'bgZoom', 'batterySaver', 'batteryThreshold', 'codeFont', 'zebraTables', 'autoMediaProfile', 'mediaProfiles', 'savedProfiles', 'chatWidth', 'fontScale', 'customCss'];
    const buildFullBackupPayload = () => {
      const payload = {
        _schema: 'agy-theme-profile-v2',
        _exportedAt: new Date().toISOString(),
        ...getState(),
      };
      try {
        const pt = localStorage.getItem('agy_prompt_templates_v1');
        if (pt) payload._promptTemplates = JSON.parse(pt);
        const cs = localStorage.getItem('agy_clock_style_v1');
        if (cs) payload._clockStyle = cs;
        const pp = localStorage.getItem('agy_pet_right_v1');
        if (pp) payload._petPos = pp;
      } catch (e) {}
      return payload;
    };
    const applyImportedJson = (rawText) => {
      const parsed = JSON.parse(String(rawText || '').trim());
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Config must be a JSON object');
      }
      const allowed = {};
      let appliedCount = 0;
      CONFIG_IMPORT_KEYS.forEach((k) => {
        if (parsed[k] !== undefined) {
          allowed[k] = parsed[k];
          appliedCount += 1;
        }
      });
      let extrasCount = 0;
      try {
        if (Array.isArray(parsed._promptTemplates) && parsed._promptTemplates.length) {
          localStorage.setItem('agy_prompt_templates_v1', JSON.stringify(parsed._promptTemplates.slice(0, 32)));
          extrasCount += 1;
        }
        if (parsed._clockStyle === 'minimal' || parsed._clockStyle === 'editorial') {
          localStorage.setItem('agy_clock_style_v1', parsed._clockStyle);
          extrasCount += 1;
        }
        if (parsed._petPos !== undefined && Number.isFinite(Number(parsed._petPos))) {
          localStorage.setItem('agy_pet_right_v1', String(Math.max(8, Math.min(720, Math.round(Number(parsed._petPos))))));
          extrasCount += 1;
        }
      } catch (e) {}
      applyTheme(allowed, { crossfade: true });
      renderThemePanels(container);
      return { appliedCount, extrasCount };
    };

    if (exportFileBtn) {
      exportFileBtn.addEventListener('click', () => {
        const json = JSON.stringify(buildFullBackupPayload(), null, 2);
        const dateStr = new Date().toISOString().slice(0, 10);
        const fname = `antigravity-theme-backup-${dateStr}.json`;
        const blob = new Blob([json + '\n'], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        if (showQuickToast) showQuickToast(`↓ Đã lưu full backup (v2) → ${fname}`);
      });
    }
    if (importFileIn) {
      importFileIn.addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        try {
          const rep = applyImportedJson(await f.text());
          const extNote = rep.extrasCount ? ` + ${rep.extrasCount} tiện ích` : '';
          if (showQuickToast) showQuickToast(`✓ Đã khôi phục ${rep.appliedCount} mục${extNote} từ ${f.name}`);
        } catch (err) {
          if (showQuickToast) showQuickToast('File JSON không hợp lệ: ' + err.message);
        } finally {
          importFileIn.value = '';
        }
      });
    }
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const json = JSON.stringify(buildFullBackupPayload(), null, 2);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(json).then(() => {
            exportBtn.textContent = 'Copied ✓';
            setTimeout(() => { exportBtn.textContent = 'Copy JSON'; }, 1500);
          }).catch(() => {
            if (importBox && importText) {
              importBox.style.display = 'flex';
              importText.value = json;
              importText.select();
            }
          });
        } else if (importBox && importText) {
          importBox.style.display = 'flex';
          importText.value = json;
          importText.select();
        }
      });
    }
    if (importToggle && importBox) {
      importToggle.addEventListener('click', () => {
        importBox.style.display = importBox.style.display === 'none' ? 'flex' : 'none';
        if (importMsg) importMsg.textContent = '';
      });
    }
    if (importApply && importText) {
      importApply.addEventListener('click', () => {
        try {
          applyImportedJson(importText.value);
          if (showQuickToast) showQuickToast('✓ Đã áp dụng cấu hình JSON');
        } catch (err) {
          if (importMsg) importMsg.textContent = 'Invalid JSON: ' + err.message;
        }
      });
    }

    const resetBtn = container.querySelector('#agy-reset-btn');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      (ALL_STORAGE_KEYS || []).forEach((k) => { if (k) localStorage.removeItem(k); });
      const defTh = THEMES[DEFAULT_THEME_KEY] || {};
      const defMode = defTh.wallpaperVideo ? 'video' : 'image';
      applyTheme({
        themeName: DEFAULT_THEME_KEY,
        bubbleName: DEFAULT_THEME_KEY,
        inputStyle: 'sync',
        dimming: 69,
        wpEnabled: true,
        wpMode: defMode,
        customWp: '',
        customVideo: '',
        customGreetings: [],
        userAvatar: '',
        agentAvatar: '',
        glassBlur: 3,
        avatarSize: 32,
        avatarRadius: 50,
        bootIntro: true,
        sketchReveal: true,
        tawaGreeting: true,
        uiPalette: 'auto',
        adaptiveHex: '',
        customAccentHex: '',
        aiCardOpacity: 74,
        glowIntensity: 100,
        vignette: 0,
        videoSpeed: 1.0,
        videoPaused: false,
        focusMode: false,
        uiRadius: 12,
        bgPos: 'auto',
        bgZoom: 100,
        batterySaver: true,
        batteryThreshold: 30,
        codeFont: 'default',
        zebraTables: true,
        autoMediaProfile: true,
        mediaProfiles: {},
        savedProfiles: [],
        chatWidth: 'default',
        fontScale: 100,
        customCss: '',
        bootOperator: 'MINH',
        bootSfx: true,
        pauseOnBlur: true,
        videoContrast: 100,
        videoSaturate: 100,
        thinkingGlow: true,
        nightDim: false,
        stealthTrigger: true,
        autoOptUpload: true,
        optMaxDim: 3840,
        zenMode: false,
        smoothLoop: false,
        codeTools: true,
        convMap: true,
        lineHeight: 160,
        msgSpacing: 'normal',
        hidePromo: true,
        autoCalm: true,
        uiCraft: true,
        ambientClock: true,
        homeParallax: true,
        microHud: true,
        ambientSound: 'off',
        ambientVol: 28,
        pomoPreset: '25/5'
      });
      window.__AGY_GREETING_NEED_FRESH__ = true;
      syncEmptyGreeting();
      renderThemePanels(container);
    });

    const customVgToggle = container.querySelector('#agy-custom-vg-toggle');
    const customVgBox = container.querySelector('#agy-custom-vg-box');
    const greetingLinesEl = container.querySelector('#agy-greeting-lines');
    const greetingSaveBtn = container.querySelector('#agy-greeting-save');
    const greetingResetBtn = container.querySelector('#agy-greeting-reset');
    const greetingMsgEl = container.querySelector('#agy-greeting-msg');

    if (customVgToggle && customVgBox) {
      customVgToggle.addEventListener('click', () => {
        const isHidden = customVgBox.style.display === 'none';
        customVgBox.style.display = isHidden ? 'grid' : 'none';
        customVgToggle.textContent = isHidden ? 'Câu chào Custom ▴' : 'Câu chào Custom ▾';
      });
    }
    if (greetingSaveBtn && greetingLinesEl) {
      greetingSaveBtn.addEventListener('click', () => {
        const lines = normalizeGreetingLines(greetingLinesEl.value.split(/\r?\n/));
        applyTheme({ customGreetings: lines, tawaGreeting: true });
        if (greetingToggle) greetingToggle.checked = true;
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = lines.length > 0 ? `Đã lưu (${lines.length} câu)` : 'Đã xóa câu chào custom';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }
    if (greetingResetBtn && greetingLinesEl) {
      greetingResetBtn.addEventListener('click', () => {
        greetingLinesEl.value = '';
        applyTheme({ customGreetings: [] });
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = 'Đã xóa danh sách câu chào';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }

    async function deleteSavedMediaItem(kind, targetUrl) {
      const isVideo = kind === 'video';
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (base && canonicalMediaKey(targetUrl).startsWith('user_media/')) {
        try {
          const resp = await fetch(`${base}/delete_media`, {
            method: 'POST',
            headers: mediaAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ url: targetUrl })
          });
          if (resp.ok) {
            const info = await resp.json();
            if (info && info.media) {
              window.__AGY_USER_MEDIA__ = info.media;
            }
          }
        } catch (err) {}
      }

      const nextList = removeSavedMediaFromStore(kind, targetUrl);
      const curSt = getState();
      const patch = isVideo ? { savedVideos: nextList } : { savedImages: nextList };
      if (isVideo && isSameMediaUrl(curSt.customVideo, targetUrl)) {
        patch.customVideo = '';
      } else if (!isVideo && isSameMediaUrl(curSt.customWp, targetUrl)) {
        patch.customWp = '';
      }
      applyTheme(patch);
      if (uploadStatus) {
        uploadStatus.textContent = isVideo ? 'Đã xóa video khỏi thư viện!' : 'Đã xóa ảnh khỏi thư viện!';
      }
      renderPresetsSection();
    }

    function renderPresetsSection() {
      const host = container.querySelector('#agy-presets-section');
      if (!host) return;
      const curSt = getState();
      const isVideoTab = curSt.wpMode === 'video';
      const builtInKeys = THEME_KEYS.filter((name) => {
        const th = THEMES[name] || {};
        const isLive = Boolean(th.wallpaperVideo || th.mediaType === 'video');
        return isVideoTab ? isLive : !isLive;
      });
      const savedItems = getMediaLibrary(isVideoTab ? 'video' : 'image');
      const totalCount = builtInKeys.length + savedItems.length;

      const headerBadge = document.getElementById('agy-custom-theme-badge');
      if (headerBadge) {
        headerBadge.textContent = `${totalCount} ${isVideoTab ? 'Video' : 'Ảnh'}`;
      }

      const builtInHtml = builtInKeys.map((name) => {
        const th = THEMES[name];
        const activeCustom = isVideoTab ? curSt.customVideo : curSt.customWp;
        const isSelected = name === curSt.themeName && !activeCustom;
        const wpThumb = resolveMediaUrl(th.wallpaper);
        const thumbBg = wpThumb
          ? `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(14,12,12,0.85)), url('${sanitizeCssUrl(wpThumb)}')`
          : (th.pureBg || th.bg);
        const thumbOrnamentStyle = th.isOrnament
          ? 'right: 10px; bottom: 8px; width: 76px; height: 24px; background-position: center;'
          : 'right: 12px; bottom: 4px; width: 42px; height: 38px; background-position: bottom center;';
        return `
          <div class="agy-preset-card" data-name="${escapeHtml(name)}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; background-image: ${thumbBg}; background-size: cover; background-position: ${th.bgPosition || 'center'}; position: relative; display: flex; align-items: flex-end; padding: 8px 14px;">
              ${th.sticker ? `<div style="position: absolute; ${thumbOrnamentStyle} background-image: url('${th.sticker}'); background-size: contain; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
              <span style="font-size: 13.5px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.7);">${escapeHtml(name)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${escapeHtml(th.concept || '')}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      const savedHtml = savedItems.map((item) => {
        const resolvedUrl = resolveMediaUrl(item.url);
        const isSelected = isVideoTab
          ? isSameMediaUrl(curSt.customVideo, item.url)
          : isSameMediaUrl(curSt.customWp, item.url);
        const displayName = item.name || deriveMediaName(item.url, isVideoTab ? 'Saved Video' : 'Saved Image');
        const deleteBtnHtml = `
          <button type="button" class="agy-saved-delete-btn" data-url="${escapeHtml(item.url)}" title="Xóa khỏi thư viện" style="position: absolute; top: 8px; right: 8px; z-index: 4; width: 24px; height: 24px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(10, 12, 18, 0.72); color: #fca5a5; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; transition: background-color 0.15s ease, border-color 0.15s ease;">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        `;
        const itemKey = canonicalMediaKey(item.url);
        const hasProf = Boolean(itemKey && curSt.mediaProfiles && curSt.mediaProfiles[itemKey]);
        const srvList = window.__AGY_USER_MEDIA__ ? (isVideoTab ? window.__AGY_USER_MEDIA__.videos : window.__AGY_USER_MEDIA__.images) : [];
        const srvMeta = Array.isArray(srvList) ? srvList.find((x) => canonicalMediaKey(x.url) === itemKey) : null;
        const sizeBytes = srvMeta && Number(srvMeta.size) > 0 ? Number(srvMeta.size) : 0;
        const sizeMb = sizeBytes ? (sizeBytes / (1024 * 1024)) : 0;
        const vMeta = srvMeta && srvMeta.videoMeta ? srvMeta.videoMeta : null;
        const isUserVid = Boolean(isVideoTab && itemKey.startsWith('user_media/'));
        const curFps = (vMeta && vMeta.fps > 0) ? Number(vMeta.fps) : 0;
        const isHeavyVid = Boolean(isUserVid && (sizeMb >= 12 || (vMeta && vMeta.heavy)));
        const isSmoothVid = Boolean(isUserVid && curFps >= 55);
        const vidSpecParts = [];
        if (vMeta && vMeta.resLabel) vidSpecParts.push(vMeta.resLabel);
        if (curFps > 0) vidSpecParts.push(`${curFps}fps`);
        if (vMeta && vMeta.codec) vidSpecParts.push(vMeta.codec);
        const vidBadgeText = vidSpecParts.length ? vidSpecParts.join(' · ') : 'VIDEO';
        const vidBadgeColor = isHeavyVid
          ? 'border: 1px solid rgba(251, 191, 36, 0.45); color: #fde68a;'
          : (isSmoothVid
            ? 'border: 1px solid rgba(52, 211, 153, 0.45); color: #6ee7b7;'
            : 'border: 1px solid rgba(56, 189, 248, 0.35); color: #bae6fd;');
        const mediaFile = itemKey.startsWith('user_media/') ? itemKey.slice('user_media/'.length) : '';
        const posterStem = mediaFile ? mediaFile.replace(/\.[^.\/]+$/, '').replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120) : '';
        const posterThumbUrl = posterStem ? resolveMediaUrl(`user_media/.posters/${encodeURIComponent(posterStem)}.webp`) : '';
        const previewInner = isVideoTab
          ? `
            <div class="agy-vid-thumb-host" data-vid-src="${escapeHtml(resolvedUrl)}" style="position: absolute; inset: 0; overflow: hidden; pointer-events: none;">
              ${posterThumbUrl ? `<img src="${escapeHtml(posterThumbUrl)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none;" />` : ''}
            </div>
            <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)); pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 9.5px; font-weight: 600; letter-spacing: 0.35px; padding: 2px 6.5px; border-radius: 9999px; background: rgba(15, 23, 42, 0.80); font-family: 'SF Mono', ui-monospace, monospace; ${vidBadgeColor}">${escapeHtml(vidBadgeText)}</span>
          `
          : `
            <div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)), url('${sanitizeCssUrl(resolvedUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(251, 191, 36, 0.35); color: #fde68a;">ẢNH</span>
          `;

        const sizeLabel = sizeBytes
          ? ` · <span style="color:${sizeMb >= 15 ? '#fbbf24' : '#94a3b8'};">${sizeMb.toFixed(1)} MB</span>`
          : '';
        const optDim = Number(getState().optMaxDim) || 3840;
        const optTag = optDim >= 3600 ? '4K' : (optDim >= 2400 ? '2K' : '1080p');
        const opt120Tag = optDim >= 2400 ? '2K' : '1080p';
        const smooth60Btn = (isUserVid && curFps < 55)
          ? `<button type="button" class="agy-saved-opt-btn" data-url="${escapeHtml(item.url)}" data-preset="smooth60" title="Nội suy Apple Silicon Optical Flow → ${optTag} 60fps HEVC + seamless loop" style="padding: 2px 6.5px; border-radius: 6px; border: 1px solid rgba(52,211,153,0.42); background: rgba(52,211,153,0.14); color: #6ee7b7; font-size: 10.5px; font-weight: 500; cursor: pointer;">⚡ 60</button>`
          : '';
        const smooth120Btn = (isUserVid && curFps < 110)
          ? `<button type="button" class="agy-saved-opt-btn" data-url="${escapeHtml(item.url)}" data-preset="smooth120" title="Nội suy Apple Silicon Optical Flow → ${opt120Tag} 120fps HEVC cho màn ProMotion 120Hz" style="padding: 2px 6.5px; border-radius: 6px; border: 1px solid rgba(192,132,252,0.42); background: rgba(192,132,252,0.14); color: #e9d5ff; font-size: 10.5px; font-weight: 500; cursor: pointer;">120Hz</button>`
          : '';
        const compressBtn = (isHeavyVid && curFps >= 55)
          ? `<button type="button" class="agy-saved-opt-btn" data-url="${escapeHtml(item.url)}" data-preset="${optDim >= 2400 ? 'hevc4k' : 'hevc1080p'}" title="Nén nhẹ video bằng Apple Silicon VideoToolbox (${optTag} HEVC)" style="padding: 2px 6.5px; border-radius: 6px; border: 1px solid rgba(251,191,36,0.38); background: rgba(251,191,36,0.14); color: #fde68a; font-size: 10.5px; font-weight: 500; cursor: pointer;">⚡ Nén</button>`
          : '';
        const cardActionsHtml = `
          <div style="display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0;">
            <button type="button" class="agy-saved-tune-btn" data-url="${escapeHtml(item.url)}" data-kind="${isVideoTab ? 'video' : 'image'}" title="Rust Auto-Tune màu &amp; độ sáng cho nền này" style="padding: 2px 6.5px; border-radius: 6px; border: 1px solid rgba(56,189,248,0.34); background: rgba(56,189,248,0.12); color: #7dd3fc; font-size: 10.5px; font-weight: 500; cursor: pointer;">✦ Tune</button>
            ${smooth60Btn}${smooth120Btn}${compressBtn}
            <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
          </div>
        `;
        return `
          <div class="agy-saved-media-card" data-url="${escapeHtml(item.url)}" data-kind="${isVideoTab ? 'video' : 'image'}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${cardIdleBg}; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 14px; background: rgba(18, 20, 28, 0.9);">
              ${previewInner}
              ${deleteBtnHtml}
              <span style="position: relative; z-index: 3; font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(displayName)}</span>
            </div>
            <div style="padding: 9px 12px; display: flex; justify-content: space-between; align-items: center; gap: 6px;">
              <span style="font-size: 11.5px; color: #a1a1aa; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${hasProf ? '<span style="color:#6ee7b7;">★ Profile</span>' : (isVideoTab ? 'Video' : 'Ảnh')}${sizeLabel}</span>
              ${cardActionsHtml}
            </div>
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Theme Presets — ${isVideoTab ? 'Video động' : 'Ảnh tĩnh'} (${totalCount})</div>
        <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">${isVideoTab ? 'Live wallpaper mặc định & toàn bộ video nền bạn đã từng chọn.' : 'Preset tĩnh mặc định & toàn bộ ảnh nền bạn đã từng chọn.'}</div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
          ${builtInHtml}
          ${savedHtml}
        </div>
      `;

      host.querySelectorAll('.agy-preset-card').forEach((card) => {
        card.addEventListener('click', () => {
          const name = card.dataset.name;
          if (isVideoTab) {
            applyTheme({ themeName: name, bubbleName: name, customVideo: '', wpMode: 'video', wpEnabled: true });
          } else {
            applyTheme({ themeName: name, bubbleName: name, customWp: '', wpMode: 'image', wpEnabled: true });
          }
          if (wpToggle) wpToggle.checked = true;
          if (uploadStatus) uploadStatus.textContent = '';

          container.querySelectorAll('.agy-bubble-card').forEach((b) => {
            const isSel = b.dataset.name === name;
            b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
            b.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
            const slot = b.querySelector('.agy-card-check-slot');
            if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
          });

          updateInputPreviews(name);
          renderPresetsSection();
          triggerRevealOnReady(isVideoTab ? 'video' : 'image');
        });
      });

      host.querySelectorAll('.agy-saved-media-card').forEach((card) => {
        const thumbHost = card.querySelector('.agy-vid-thumb-host');
        if (thumbHost) {
          let hoverVid = null;
          const releaseHoverVid = () => {
            if (!hoverVid) return;
            try {
              hoverVid.pause();
              hoverVid.removeAttribute('src');
              hoverVid.load();
              hoverVid.remove();
            } catch (e) {}
            hoverVid = null;
          };
          card.addEventListener('mouseenter', () => {
            const vSrc = thumbHost.dataset.vidSrc || '';
            if (!vSrc || hoverVid) return;
            const v = document.createElement('video');
            v.muted = true;
            v.loop = true;
            v.playsInline = true;
            v.preload = 'metadata';
            v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:0;transition:opacity 0.18s ease;';
            v.addEventListener('loadeddata', () => { if (hoverVid === v) v.style.opacity = '1'; }, { once: true });
            v.src = vSrc;
            thumbHost.appendChild(v);
            hoverVid = v;
            v.play().catch(() => {});
          });
          card.addEventListener('mouseleave', releaseHoverVid);
        }
        card.addEventListener('click', () => {
          const url = card.dataset.url || '';
          const kind = card.dataset.kind || 'image';
          if (!url) return;
          const cur = getState();
          const prevKey = getActiveMediaKey(cur);
          const nextKey = canonicalMediaKey(url);
          const profiles = { ...(cur.mediaProfiles || {}) };
          if (cur.autoMediaProfile && prevKey && prevKey !== nextKey) {
            profiles[prevKey] = extractProfileSnapshot(cur);
          }
          const restored = (cur.autoMediaProfile && nextKey && profiles[nextKey]) ? profiles[nextKey] : null;
          const patch = kind === 'video'
            ? { ...(restored || {}), wpMode: 'video', customVideo: url, wpEnabled: true, mediaProfiles: profiles }
            : { ...(restored || {}), wpMode: 'image', customWp: url, wpEnabled: true, mediaProfiles: profiles };
          applyTheme(patch);
          if (restored && showQuickToast) {
            showQuickToast('Đã khôi phục Profile riêng cho nền này ★');
          }
          renderThemePanels(container);
          triggerRevealOnReady(kind);
        });
      });

      host.querySelectorAll('.agy-saved-tune-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          const url = btn.dataset.url || '';
          const kind = btn.dataset.kind || 'video';
          if (url) runRustAutoTune(url, btn, kind);
        });
      });

      host.querySelectorAll('.agy-saved-opt-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          const url = btn.dataset.url || '';
          const preset = btn.dataset.preset || 'hevc1080p';
          if (url) runRustOptimizeVideo(url, btn, preset);
        });
      });

      host.querySelectorAll('.agy-saved-delete-btn').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          btn.style.background = 'rgba(220, 38, 38, 0.85)';
          btn.style.borderColor = 'rgba(248, 113, 113, 0.9)';
          btn.style.color = '#ffffff';
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.background = 'rgba(10, 12, 18, 0.72)';
          btn.style.borderColor = 'rgba(255, 255, 255, 0.22)';
          btn.style.color = '#fca5a5';
        });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          const url = btn.dataset.url || '';
          if (!url) return;
          deleteSavedMediaItem(isVideoTab ? 'video' : 'image', url);
        });
      });
    }

    if (activeTab === 'media') {
      renderPresetsSection();
      (async () => {
        const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
        if (!base) return;
        try {
          const resp = await fetch(`${base}/user_media_list`, { headers: mediaAuthHeaders() });
          if (!resp.ok) return;
          const info = await resp.json();
          if (info && info.ok) {
            window.__AGY_USER_MEDIA__ = {
              images: Array.isArray(info.images) ? info.images : [],
              videos: Array.isArray(info.videos) ? info.videos : [],
              audios: Array.isArray(info.audios) ? info.audios : []
            };
            if (document.body.contains(container) && window.__AGY_STUDIO_TAB__ === 'media') {
              renderPresetsSection();
            }
          }
        } catch (err) {}
      })();
    }

    if (window.__AGY_MODAL_AC__ && !container.dataset.agySseMediaBound) {
      container.dataset.agySseMediaBound = '1';
      window.addEventListener('agy:media-changed', () => {
        if (document.body.contains(container) && window.__AGY_STUDIO_TAB__ === 'media') {
          renderPresetsSection();
          if (showQuickToast) showQuickToast('✦ Thư viện media vừa đồng bộ');
        }
      }, { signal: window.__AGY_MODAL_AC__.signal });
    }

    container.querySelectorAll('.agy-bubble-card').forEach(card => {
      card.addEventListener('click', () => {
        const name = card.dataset.name;
        applyTheme({ bubbleName: name });

        container.querySelectorAll('.agy-bubble-card').forEach(b => {
          const isSel = b.dataset.name === name;
          b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
          b.style.background = isSel ? cardActiveBg : cardIdleBg;
          const slot = b.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });

        updateInputPreviews(name);
        refreshLivePreview({ bubbleName: name });
      });
    });

    container.querySelectorAll('.agy-input-card').forEach(card => {
      card.addEventListener('click', () => {
        const styleKey = card.dataset.style;
        applyTheme({ inputStyle: styleKey });

        container.querySelectorAll('.agy-input-card').forEach(c => {
          const isSel = c.dataset.style === styleKey;
          c.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
          c.style.background = isSel ? cardActiveBg : cardIdleBg;
          const slot = c.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });
        refreshLivePreview({ inputStyle: styleKey });
      });
    });

    if (typeof window.__AGY_STUDIO_APPLY_SEARCH__ === 'function') {
      const sEl = document.getElementById('agy-studio-search');
      if (sEl && sEl.value) window.__AGY_STUDIO_APPLY_SEARCH__();
    }
  }

  return openCustomThemeModal();
};
