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
    rotateNextVideo,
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
    mountBootSequence,
    triggerSketchBloomReveal,
  } = ctx;

  const PALETTE_META = {
    'auto': { label: 'Theo Preset gốc', desc: 'Giữ màu sidebar & viền của preset nền hiện tại', swatch: '#64748b' },
    'obsidian_ash': { label: 'Obsidian Ash', desc: 'Đen than & viền bạc mảnh tối giản', swatch: '#94a3b8' },
    'gothic_mist': { label: 'Gothic Mist', desc: 'Sương mù lạnh & ánh trăng xám thép (hợp lâu đài/mưa)', swatch: '#64748b' },
    'crimson_noir': { label: 'Crimson Noir', desc: 'Đen tuyền pha nhấn đỏ ruby tối kiểu Gothic', swatch: '#b91c1c' },
    'abyssal_pitch': { label: 'Abyssal Pitch', desc: 'Siêu tối gần OLED đen sâu, giảm chói tối đa', swatch: '#3f3f46' },
    'emerald_term': { label: 'Emerald Terminal', desc: 'Than tối kèm nhấn xanh terminal dịu mắt', swatch: '#10b981' },
    'adaptive': { label: 'Auto-Video Accent', desc: 'Tự lấy tông màu trầm hài hòa từ khung hình video', swatch: '#94a3b8' },
    'custom': { label: 'Màu tự chọn', desc: 'Phối màu nhấn tùy chỉnh từ Color Picker', swatch: '#94a3b8' }
  };

  const BUBBLE_DESC = {
    'Obsidian Stealth': 'Đen lì tối giản • 0 glow, viền hairline bạc mảnh',
    'Gothic Fog': 'Sương mù lạnh & viền thép xám • Hợp video Gothic/Mưa',
    'Crimson Noir': 'Đen tuyền pha ánh đỏ ruby kín đáo • Gothic / Red Team',
    'Smoked Glass': 'Kính khói bán trong suốt xuyên sương mù • Bóng chữ sắc nét',
    'Tactical Terminal': 'Bo góc sắc 6px + thanh nhấn trái đồng bộ bảng màu Dark'
  };

  const INPUT_META = {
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

  const PLAYLIST_INTERVALS = [
    [0, 'Mỗi lần mở app'],
    [15, 'Mỗi 15 phút'],
    [30, 'Mỗi 30 phút'],
    [60, 'Mỗi 60 phút']
  ];

  const FOCAL_POINTS = [
    ['left top', 'Trên trái'], ['center top', 'Trên giữa'], ['right top', 'Trên phải'],
    ['left center', 'Giữa trái'], ['center center', 'Chính giữa'], ['right center', 'Giữa phải'],
    ['left bottom', 'Dưới trái'], ['center bottom', 'Dưới giữa'], ['right bottom', 'Dưới phải']
  ];

  const BUILTIN_COMBOS = [
    {
      id: 'dark_video_pro',
      label: '⚡ Gothic Video Pro',
      cfg: { uiPalette: 'gothic_mist', bubbleName: 'Gothic Fog', inputStyle: 'pitch_stealth', vignette: 45, aiCardOpacity: 82, glowIntensity: 20, videoSpeed: 0.75, dimming: 58, uiRadius: 11, zebraTables: true }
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
        <style id="agy-studio-craft-style">
          @keyframes agyStudioPop {
            0% { opacity: 0; transform: scale(0.975) translateY(8px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
          }
          #agy-custom-theme-modal-dialog {
            animation: agyStudioPop 0.18s cubic-bezier(0.22, 1, 0.36, 1);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 30px 84px rgba(0, 0, 0, 0.92) !important;
          }
          #agy-theme-modal-body::-webkit-scrollbar { width: 6px; }
          #agy-theme-modal-body::-webkit-scrollbar-track { background: transparent; }
          #agy-theme-modal-body::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.16); border-radius: 999px; }
          #agy-theme-modal-body::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.30); }
          #agy-custom-theme-modal-dialog input[type="checkbox"] {
            -webkit-appearance: none;
            appearance: none;
            position: relative;
            width: 28px;
            height: 16px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.13);
            border: 1px solid rgba(255, 255, 255, 0.16);
            cursor: pointer;
            flex-shrink: 0;
            transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
          }
          #agy-custom-theme-modal-dialog input[type="checkbox"]::after {
            content: "";
            position: absolute;
            top: 1.5px;
            left: 1.5px;
            width: 11px;
            height: 11px;
            border-radius: 50%;
            background: #cbd5e1;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
            transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background 0.18s ease;
          }
          #agy-custom-theme-modal-dialog input[type="checkbox"]:checked {
            background: rgba(148, 163, 184, 0.42);
            border-color: rgba(248, 250, 252, 0.42);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
          }
          #agy-custom-theme-modal-dialog input[type="checkbox"]:checked::after {
            transform: translateX(12px);
            background: #ffffff;
          }
          #agy-custom-theme-modal-dialog input[type="range"] {
            -webkit-appearance: none;
            appearance: none;
            height: 4px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.14);
            outline: none;
            cursor: pointer;
          }
          #agy-custom-theme-modal-dialog input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 13px;
            height: 13px;
            border-radius: 50%;
            background: #f8fafc;
            border: 1.5px solid rgba(15, 23, 42, 0.55);
            box-shadow: 0 1px 6px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.22);
            transition: transform 0.14s ease, box-shadow 0.14s ease;
          }
          #agy-custom-theme-modal-dialog input[type="range"]::-webkit-slider-thumb:hover {
            transform: scale(1.16);
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.78), 0 0 0 3px rgba(255, 255, 255, 0.14);
          }
          #agy-custom-theme-modal-dialog .agy-bubble-card,
          #agy-custom-theme-modal-dialog .agy-input-card,
          #agy-custom-theme-modal-dialog .agy-saved-media-card {
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
            transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.16s ease !important;
          }
          #agy-custom-theme-modal-dialog .agy-bubble-card:hover,
          #agy-custom-theme-modal-dialog .agy-input-card:hover,
          #agy-custom-theme-modal-dialog .agy-saved-media-card:hover {
            transform: translateY(-1px);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 8px 22px rgba(0, 0, 0, 0.52);
          }
          #agy-custom-theme-modal-dialog button:hover {
            filter: brightness(1.12);
          }
        </style>
        <div id="agy-custom-theme-modal-dialog" style="background: rgba(16, 12, 11, 0.97); border: 1.2px solid rgba(212, 148, 106, 0.35); border-radius: 18px; width: 100%; max-width: 900px; height: 86vh; max-height: 860px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.9), 0 0 32px rgba(224, 142, 85, 0.25); font-family: system-ui, -apple-system, sans-serif;">
          <div id="agy-custom-theme-modal-header" style="display: flex; justify-content: space-between; align-items: center; padding: 18px 26px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: rgba(22, 16, 14, 0.85);">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 17px; font-weight: 600; color: #f4f4f5; letter-spacing: -0.2px;">Custom Theme Studio</span>
              <span id="agy-custom-theme-badge" style="font-size: 11.5px; padding: 2.5px 9px; border-radius: 9999px; background: rgba(224, 142, 85, 0.2); color: #e08e55; font-weight: 500; border: 1px solid rgba(224, 142, 85, 0.3);">${THEME_KEYS.length} Preset${THEME_KEYS.length > 1 ? 's' : ''}</span>
            </div>
            <button id="agy-theme-modal-close-btn" type="button" style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); color: #d4d4d8; cursor: pointer; width: 30px; height: 30px; border-radius: 8px; font-size: 15px; display: flex; align-items: center; justify-content: center; transition: all 0.15s ease;">✕</button>
          </div>
          <div id="agy-theme-modal-body" style="flex: 1; overflow-y: auto; height: 100%;"></div>
        </div>
      `;

      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.style.display = 'none';
      });
      backdrop.querySelector('#agy-theme-modal-close-btn').addEventListener('click', () => {
        backdrop.style.display = 'none';
      });
      if (window.__AGY_MODAL_AC__) {
        try { window.__AGY_MODAL_AC__.abort(); } catch (e) {}
      }
      window.__AGY_MODAL_AC__ = new AbortController();
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.style.display !== 'none') {
          backdrop.style.display = 'none';
        }
      }, { signal: window.__AGY_MODAL_AC__.signal });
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

    container.innerHTML = `
      <div id="agy-theme-scroll-container" style="padding: 20px 28px 48px 28px; max-width: 880px; margin: 0 auto; overflow-y: auto; height: 100%; color: #f4f4f5;">
        <div style="border: 1px solid ${mainTheme.borderColor}; background: ${cardIdleBg}; border-radius: 12px; padding: 15px 18px; margin-bottom: 18px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <div>
              <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Dark Video Studio &amp; Quick Controls</div>
              <div style="font-size: 12px; color: #a1a1aa;">Tinh chỉnh nền động, khung hình, độ tối đọc code, bảng màu Dark và bảo vệ pin (0 live blur · 120fps).</div>
            </div>
            <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
              <button id="agy-focus-mode-btn" type="button" title="Ẩn/hiện nhanh nền sang đen trơn (Phím tắt: Cmd+Shift+B)" style="padding: 5px 10px; border-radius: 8px; background: ${st.focusMode ? mainTheme.primary : 'rgba(255,255,255,0.07)'}; border: 1px solid ${st.focusMode ? mainTheme.primary : 'rgba(255,255,255,0.16)'}; color: ${st.focusMode ? '#090b10' : '#e4e4e7'}; font-size: 12px; font-weight: ${st.focusMode ? '600' : '500'}; cursor: pointer; white-space: nowrap;">
                ${st.focusMode ? '● Focus Mode: ON' : 'Focus Mode (⌘⇧B)'}
              </button>
              <button id="agy-reset-btn" type="button" style="padding: 5px 10px; border-radius: 8px; background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.35); color: #fca5a5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Reset
              </button>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-wp-toggle" type="checkbox" ${st.wpEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Backdrop
              </label>
              <div style="display: inline-flex; border-radius: 8px; overflow: hidden; border: 1px solid ${mainTheme.borderColor}; background: rgba(0,0,0,0.32);">
                <button id="agy-mode-image" type="button" style="padding: 4px 10px; font-size: 11.5px; cursor: pointer; border: none; background: ${st.wpMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'image' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'image' ? '600' : '400'};">Ảnh tĩnh</button>
                <button id="agy-mode-video" type="button" style="padding: 4px 10px; font-size: 11.5px; cursor: pointer; border: none; border-left: 1px solid ${mainTheme.borderColor}; background: ${st.wpMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'video' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'video' ? '600' : '400'};">Video động</button>
              </div>
              <label style="padding: 4.5px 10px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                + Chọn Ảnh / Video
                <input id="agy-wp-upload" type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/*" style="display: none;" />
              </label>
              <span id="agy-upload-status" style="font-size: 11.5px; color: #93c5fd;"></span>
            </div>
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <span style="font-size: 11.5px; color: #a1a1aa;">Tốc độ:</span>
              <div style="display: inline-flex; border-radius: 7px; overflow: hidden; border: 1px solid rgba(255,255,255,0.14); background: rgba(0,0,0,0.32);">
                ${speedChoices.map((spd, idx) => {
                  const active = Math.abs((st.videoSpeed || 1) - spd) < 0.05;
                  return `<button type="button" class="agy-speed-btn" data-speed="${spd}" style="padding: 3.5px 8px; font-size: 11px; cursor: pointer; border: none; ${idx > 0 ? 'border-left: 1px solid rgba(255,255,255,0.10);' : ''} background: ${active ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${active ? '#ffffff' : '#a1a1aa'}; font-weight: ${active ? '600' : '400'};">${spd}×</button>`;
                }).join('')}
              </div>
              <button id="agy-video-pause-btn" type="button" title="Tạm dừng / phát tiếp video nền (tiết kiệm pin)" style="padding: 4px 9px; border-radius: 7px; background: ${st.videoPaused ? 'rgba(251,191,36,0.16)' : 'rgba(255,255,255,0.07)'}; border: 1px solid ${st.videoPaused ? 'rgba(251,191,36,0.4)' : 'rgba(255,255,255,0.14)'}; color: ${st.videoPaused ? '#fde68a' : '#e4e4e7'}; font-size: 11.5px; cursor: pointer;">
                ${st.videoPaused ? '▶ Tiếp tục' : '⏸ Dừng'}
              </button>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 10px 14px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <label style="display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #a1a1aa;">
              <span style="display: flex; justify-content: space-between;"><span>Dim nền</span><strong id="agy-dim-val" style="color: #e4e4e7;">${st.dimming}%</strong></span>
              <input id="agy-dim-slider" type="range" min="15" max="92" value="${st.dimming}" style="width: 100%; cursor: pointer; accent-color: #ffffff; height: 4px;" />
            </label>
            <label style="display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #a1a1aa;">
              <span style="display: flex; justify-content: space-between;"><span>Vignette 4 góc</span><strong id="agy-vig-val" style="color: #e4e4e7;">${st.vignette}%</strong></span>
              <input id="agy-vig-slider" type="range" min="0" max="85" value="${st.vignette}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
            </label>
            <label style="display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #a1a1aa;">
              <span style="display: flex; justify-content: space-between;"><span>Độ đậm AI Card</span><strong id="agy-aiop-val" style="color: #e4e4e7;">${st.aiCardOpacity}%</strong></span>
              <input id="agy-aiop-slider" type="range" min="30" max="95" value="${st.aiCardOpacity}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
            </label>
            <label style="display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #a1a1aa;">
              <span style="display: flex; justify-content: space-between;"><span>Cường độ Glow</span><strong id="agy-glow-val" style="color: #e4e4e7;">${st.glowIntensity}%</strong></span>
              <input id="agy-glow-slider" type="range" min="0" max="100" value="${st.glowIntensity}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
            </label>
            <label style="display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #a1a1aa;">
              <span style="display: flex; justify-content: space-between;"><span>Bo góc UI</span><strong id="agy-uirad-val" style="color: #e4e4e7;">${st.uiRadius}px</strong></span>
              <input id="agy-uirad-slider" type="range" min="6" max="18" value="${st.uiRadius}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
            </label>
            <label style="display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #a1a1aa;">
              <span style="display: flex; justify-content: space-between;"><span>Blur kính (ảnh tĩnh)</span><strong id="agy-blur-val" style="color: #e4e4e7;">${st.glassBlur}px</strong></span>
              <input id="agy-blur-slider" type="range" min="0" max="16" value="${st.glassBlur}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
            </label>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 11.5px; color: #a1a1aa;">Căn khung 9 hướng:</span>
                <div style="display: grid; grid-template-columns: repeat(3, 14px); gap: 3px; padding: 4px; border-radius: 7px; background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.12);">
                  ${FOCAL_POINTS.map(([pos, lbl]) => {
                    const active = (st.bgPos === 'auto' && pos === 'center center') || st.bgPos === pos;
                    return `<button type="button" class="agy-focal-dot" data-pos="${pos}" title="${lbl}" style="width: 14px; height: 14px; border-radius: 3px; border: 1px solid ${active ? '#ffffff' : 'rgba(255,255,255,0.22)'}; background: ${active ? mainTheme.primary : 'rgba(255,255,255,0.08)'}; cursor: pointer; padding: 0;"></button>`;
                  }).join('')}
                </div>
              </div>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Zoom
                <input id="agy-zoom-slider" type="range" min="100" max="130" value="${st.bgZoom}" style="width: 74px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <strong id="agy-zoom-val" style="min-width: 34px; color: #e4e4e7;">${st.bgZoom}%</strong>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Tương phản
                <input id="agy-vcon-slider" type="range" min="80" max="130" value="${st.videoContrast}" style="width: 68px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <strong id="agy-vcon-val" style="min-width: 34px; color: #e4e4e7;">${st.videoContrast}%</strong>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Bão hòa
                <input id="agy-vsat-slider" type="range" min="50" max="130" value="${st.videoSaturate}" style="width: 68px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <strong id="agy-vsat-val" style="min-width: 34px; color: #e4e4e7;">${st.videoSaturate}%</strong>
              </label>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Tự nhớ bảng màu, độ tối, Vignette & tốc độ riêng cho từng ảnh/video khi bạn chuyển đổi">
                <input id="agy-autoprofile-toggle" type="checkbox" ${st.autoMediaProfile ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Nhớ theo từng Video
              </label>
              <button id="agy-save-media-profile-btn" type="button" style="padding: 3.5px 9px; border-radius: 7px; background: ${hasCurrentMediaProfile ? 'rgba(52,211,153,0.14)' : 'rgba(255,255,255,0.08)'}; border: 1px solid ${hasCurrentMediaProfile ? 'rgba(52,211,153,0.38)' : 'rgba(255,255,255,0.16)'}; color: ${hasCurrentMediaProfile ? '#6ee7b7' : '#e4e4e7'}; font-size: 11.5px; cursor: pointer;">
                ${hasCurrentMediaProfile ? '★ Cập nhật Profile nền này' : '☆ Lưu Profile nền này'}
              </button>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
              <div>
                <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Bảng màu giao diện Dark (Sidebar · Header · AI Card · Code)</span>
              </div>
              <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                <label title="Tự chọn mã màu nhấn tùy ý" style="display: inline-flex; align-items: center; gap: 6px; padding: 3.5px 9px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer;">
                  <input id="agy-accent-picker" type="color" value="${curCustomHex}" style="width: 16px; height: 16px; border: none; background: transparent; padding: 0; cursor: pointer;" />
                  <span id="agy-accent-hex-label">${curCustomHex}</span>
                </label>
                <button id="agy-sample-accent-btn" type="button" title="Lấy mẫu màu chủ đạo trầm từ khung hình video hiện tại" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                  🎨 Lấy màu từ Video
                </button>
              </div>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 7px;">
              ${UI_PALETTE_KEYS.map((key) => {
                const pal = PALETTE_META[key] || { label: key, desc: '', swatch: '#94a3b8' };
                const isSel = st.uiPalette === key;
                const dotColor = key === 'adaptive'
                  ? (st.adaptiveHex || '#94a3b8')
                  : (key === 'custom' ? curCustomHex : pal.swatch);
                return `
                  <button type="button" class="agy-palette-chip" data-palette="${key}" title="${escapeHtml(pal.desc)}" style="display: inline-flex; align-items: center; gap: 6px; padding: 4.5px 10px; border-radius: 9999px; cursor: pointer; font-size: 11.5px; font-weight: ${isSel ? '600' : '400'}; border: ${isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255,255,255,0.14)'}; background: ${isSel ? cardActiveBg : 'rgba(0,0,0,0.34)'}; color: ${isSel ? '#ffffff' : '#d4d4d8'};">
                    <span style="width: 9px; height: 9px; border-radius: 50%; background: ${dotColor}; border: 1px solid rgba(255,255,255,0.35); flex-shrink: 0;"></span>
                    <span>${escapeHtml(pal.label)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
              <span style="font-size: 12px; font-weight: 600; color: #e4e4e7;">Bộ Preset nhanh &amp; Preset cá nhân</span>
              <div style="display: flex; align-items: center; gap: 6px;">
                <input id="agy-new-profile-name" type="text" placeholder="Tên preset (vd: Castle Night)..." maxlength="28" style="width: 175px; padding: 4px 8px; border-radius: 7px; background: rgba(0,0,0,0.38); border: 1px solid rgba(255,255,255,0.16); color: #f4f4f5; font-size: 11.5px;" />
                <button id="agy-save-profile-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: ${mainTheme.primary}; color: #090b10; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer; white-space: nowrap;">+ Lưu Preset</button>
              </div>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${BUILTIN_COMBOS.map((cb) => `
                <button type="button" class="agy-combo-btn" data-combo="${cb.id}" style="padding: 4px 10px; border-radius: 8px; background: rgba(148,163,184,0.14); border: 1px solid ${mainTheme.borderColor}; color: #f8fafc; font-size: 11.5px; font-weight: 500; cursor: pointer;">${escapeHtml(cb.label)}</button>
              `).join('')}
              ${savedProfileList.map((prof) => `
                <span style="display: inline-flex; align-items: center; border-radius: 8px; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.16); overflow: hidden;">
                  <button type="button" class="agy-user-profile-btn" data-pid="${escapeHtml(prof.id)}" style="padding: 4px 9px; background: transparent; border: none; color: #f1f5f9; font-size: 11.5px; cursor: pointer;">★ ${escapeHtml(prof.name)}</button>
                  <button type="button" class="agy-user-profile-del" data-pid="${escapeHtml(prof.id)}" title="Xóa preset" style="padding: 4px 6px; background: transparent; border: none; border-left: 1px solid rgba(255,255,255,0.10); color: #fca5a5; font-size: 10.5px; cursor: pointer;">✕</button>
                </span>
              `).join('')}
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-bat-saver-toggle" type="checkbox" ${st.batterySaver ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Tự dừng video khi pin ≤
              </label>
              <select id="agy-bat-thresh" style="background: rgba(0,0,0,0.42); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 2px 6px; font-size: 11.5px; cursor: pointer;">
                ${[20, 30, 40, 50].map((v) => `<option value="${v}" ${st.batteryThreshold === v ? 'selected' : ''}>${v}%</option>`).join('')}
              </select>
              <span style="font-size: 11px; color: #94a3b8;">${escapeHtml(batBadgeText)}</span>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Tự tạm dừng video sau 1.5s khi bạn chuyển sang ứng dụng khác (Burp, VS Code...)">
                <input id="agy-pause-blur-toggle" type="checkbox" ${st.pauseOnBlur ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Tạm dừng khi mất focus
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Tự động cộng +8% độ tối &amp; giảm -10% bão hòa video từ 22:00 đến 06:00">
                <input id="agy-nightdim-toggle" type="checkbox" ${st.nightDim ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Dịu mắt đêm (22h–6h)
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Viền khung nhập chat sáng thở nhẹ theo màu nhấn khi AI đang xử lý">
                <input id="agy-thinking-toggle" type="checkbox" ${st.thinkingGlow ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Viền thở AI chạy
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Tự nén video nặng &gt; 15 MB về 1080p bằng Apple VideoToolbox khi tải lên">
                <input id="agy-autoopt-toggle" type="checkbox" ${st.autoOptUpload ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Tự nén Video &gt;15MB
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Làm nút Custom theme ở thanh bên hòa màu tối, chỉ sáng màu khi rê chuột vào">
                <input id="agy-stealth-toggle" type="checkbox" ${st.stealthTrigger ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Nút ✨ Stealth
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Thu mờ thanh bên và tăng +15% độ tối để tập trung đọc/code (⌃⌥Z)">
                <input id="agy-zen-toggle" type="checkbox" ${st.zenMode ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Zen Reader (⌃⌥Z)
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Pha mờ nhẹ ở 0.4s cuối video để che điểm giật khi lặp lại về 0:00">
                <input id="agy-smoothloop-toggle" type="checkbox" ${st.smoothLoop ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Smooth Loop
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Thêm nút Wrap &amp; Thu gọn/Mở rộng trên khối code dài">
                <input id="agy-codetools-toggle" type="checkbox" ${st.codeTools ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Code Fold/Wrap
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Thanh chấm điều hướng nhảy nhanh giữa các câu hỏi ở mép phải (hiện khi ≥ 3 tin nhắn)">
                <input id="agy-convmap-toggle" type="checkbox" ${st.convMap ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Chat Map
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Ẩn dòng quảng cáo Google AI Pro / Upgrade trong menu chọn Model">
                <input id="agy-hidepromo-toggle" type="checkbox" ${st.hidePromo ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Ẩn nút Upgrade
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Tự làm dịu nền tối và giảm nhẹ tốc độ video khi đang gõ trong ô prompt">
                <input id="agy-autocalm-toggle" type="checkbox" ${st.autoCalm ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Auto-Calm khi gõ
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;" title="Ánh sáng viền kính 1px, mép cuộn mờ mềm, chỉ tiến độ đọc &amp; nhấn tinh tế Heading">
                <input id="agy-uicraft-toggle" type="checkbox" ${st.uiCraft ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Obsidian Craft
              </label>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Font Code:
                <select id="agy-code-font-select" style="background: rgba(0,0,0,0.42); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 2.5px 7px; font-size: 11.5px; cursor: pointer;">
                  ${Object.entries(FONT_LABELS).map(([k, lbl]) => `<option value="${k}" ${st.codeFont === k ? 'selected' : ''}>${escapeHtml(lbl)}</option>`).join('')}
                </select>
              </label>
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-zebra-toggle" type="checkbox" ${st.zebraTables ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Zebra Table
              </label>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-playlist-toggle" type="checkbox" ${st.playlistEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Auto-Rotate Video
              </label>
              <select id="agy-playlist-interval" style="background: rgba(0,0,0,0.42); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 2px 6px; font-size: 11.5px; cursor: pointer;">
                ${PLAYLIST_INTERVALS.map(([m, lbl]) => `<option value="${m}" ${st.playlistIntervalMin === m ? 'selected' : ''}>${escapeHtml(lbl)}</option>`).join('')}
              </select>
              <label style="display: flex; align-items: center; gap: 4px; font-size: 11.5px; color: #a1a1aa; cursor: pointer;">
                <input id="agy-playlist-shuffle" type="checkbox" ${st.playlistShuffle ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Shuffle
              </label>
              <button id="agy-playlist-next-btn" type="button" title="Chuyển ngay sang video tiếp theo trong thư viện" style="padding: 3px 8px; border-radius: 6px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #f4f4f5; font-size: 11px; cursor: pointer;">⏭ Next</button>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Khung đọc:
                <select id="agy-chat-width-select" style="background: rgba(0,0,0,0.42); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 2.5px 7px; font-size: 11.5px; cursor: pointer;">
                  ${Object.entries(CHAT_WIDTH_LABELS).map(([k, lbl]) => `<option value="${k}" ${st.chatWidth === k ? 'selected' : ''}>${escapeHtml(lbl)}</option>`).join('')}
                </select>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Cỡ chữ
                <input id="agy-font-scale-slider" type="range" min="85" max="125" step="5" value="${st.fontScale}" style="width: 66px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <strong id="agy-font-scale-val" style="min-width: 34px; color: #e4e4e7;">${st.fontScale}%</strong>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Giãn dòng
                <input id="agy-lh-slider" type="range" min="145" max="180" step="5" value="${st.lineHeight}" style="width: 64px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <strong id="agy-lh-val" style="min-width: 30px; color: #e4e4e7;">${(st.lineHeight / 100).toFixed(2)}</strong>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #a1a1aa;">
                Độ thoáng:
                <select id="agy-spacing-select" style="background: rgba(0,0,0,0.42); color: #f4f4f5; border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 2.5px 7px; font-size: 11.5px; cursor: pointer;">
                  <option value="compact" ${st.msgSpacing === 'compact' ? 'selected' : ''}>Gọn</option>
                  <option value="normal" ${st.msgSpacing === 'normal' ? 'selected' : ''}>Chuẩn</option>
                  <option value="relaxed" ${st.msgSpacing === 'relaxed' ? 'selected' : ''}>Thoáng</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        <div style="margin-bottom: 24px;">
          <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 3px;">User Chat Bubble</div>
          <div style="font-size: 12px; color: #a1a1aa; margin-bottom: 12px;">Phối khung tin nhắn người dùng độc lập — nhóm Dark Video tắt glow chói &amp; họa tiết rườm rà.</div>
          <div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.4px; text-transform: uppercase; color: #94a3b8; margin-bottom: 8px;">Dark Video Styles (${DARK_BUBBLE_KEYS.length})</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px; margin-bottom: 14px;">
            ${DARK_BUBBLE_KEYS.map((name) => renderBubbleCard(name, DARK_BUBBLES[name])).join('')}
          </div>
          <div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.4px; text-transform: uppercase; color: #71717a; margin-bottom: 8px;">Classic Theme Bubbles (${THEME_KEYS.length})</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px;">
            ${THEME_KEYS.map((name) => renderBubbleCard(name, THEMES[name])).join('')}
          </div>
        </div>

        <div style="margin-bottom: 24px;">
          <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 3px;">Composer Style</div>
          <div style="font-size: 12px; color: #a1a1aa; margin-bottom: 12px;">Tùy biến khung nhập chat tối màu, giữ nguyên phím tắt và nút đính kèm.</div>
          <div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.4px; text-transform: uppercase; color: #94a3b8; margin-bottom: 8px;">Dark Focus Styles (${darkInputEntries.length})</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px; margin-bottom: 14px;">
            ${darkInputEntries.map(([key, item]) => renderComposerCard(key, item)).join('')}
          </div>
          <div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.4px; text-transform: uppercase; color: #71717a; margin-bottom: 8px;">Classic Composer Styles (${classicInputEntries.length})</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px;">
            ${classicInputEntries.map(([key, item]) => renderComposerCard(key, item)).join('')}
          </div>
        </div>

        <div id="agy-presets-section" style="margin-bottom: 22px;"></div>

        <div style="border: 1px solid rgba(255,255,255,0.12); background: ${cardIdleBg}; border-radius: 12px; padding: 12px 16px;">
          <button id="agy-extras-toggle" type="button" style="width: 100%; display: flex; justify-content: space-between; align-items: center; background: transparent; border: none; color: #e4e4e7; font-size: 13.5px; font-weight: 600; cursor: pointer; padding: 2px 0;">
            <span>Tiện ích mở rộng (Avatars · Boot Endfield · Câu chào · Custom CSS · Export/Import JSON)</span>
            <span id="agy-extras-arrow" style="color: #94a3b8; font-size: 12px;">Mở rộng ▾</span>
          </button>
          <div id="agy-extras-panel" style="display: none; flex-direction: column; gap: 14px; padding-top: 14px; margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.08);">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
              <div>
                <div style="font-size: 13px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Chat Avatars (User &amp; AI Agent)</div>
                <div style="font-size: 11.5px; color: #a1a1aa;">Ảnh đại diện cạnh khung chat (tự nén WebP).</div>
              </div>
              <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 7px;">
                  <div id="agy-user-av-preview" style="width: 28px; height: 28px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.primary}; background: rgba(255,255,255,0.06) ${effUserAv ? `url('${effUserAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effUserAv ? '' : 'U'}</div>
                  <label style="padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                    User
                    <input id="agy-user-av-upload" type="file" accept="image/*" style="display: none;" />
                  </label>
                  <button id="agy-user-av-clear" type="button" style="padding: 4px 7px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11px; cursor: pointer;">Off</button>
                </div>
                <div style="display: flex; align-items: center; gap: 7px;">
                  <div id="agy-agent-av-preview" style="width: 28px; height: 28px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.secondary || mainTheme.primary}; background: rgba(255,255,255,0.06) ${effAgentAv ? `url('${effAgentAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effAgentAv ? '' : 'AI'}</div>
                  <label style="padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                    Agent
                    <input id="agy-agent-av-upload" type="file" accept="image/*" style="display: none;" />
                  </label>
                  <button id="agy-agent-av-clear" type="button" style="padding: 4px 7px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11px; cursor: pointer;">Off</button>
                </div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: #a1a1aa;">
                Size
                <input id="agy-av-size" type="range" min="22" max="52" value="${st.avatarSize}" style="width: 96px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <span id="agy-av-size-val" style="min-width: 34px;">${st.avatarSize}px</span>
              </label>
              <label style="display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: #a1a1aa;">
                Corner Radius
                <input id="agy-av-rad" type="range" min="0" max="50" value="${st.avatarRadius}" style="width: 96px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 4px;" />
                <span id="agy-av-rad-val" style="min-width: 34px;">${st.avatarRadius}%</span>
              </label>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                  <input id="agy-boot-toggle" type="checkbox" ${st.bootIntro ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                  Boot Intro (Endfield)
                </label>
                <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #a1a1aa; cursor: pointer;" title="Âm click synth cực nhỏ khi chạy Endfield Tactical (không có giọng nói)">
                  <input id="agy-boot-sfx-toggle" type="checkbox" ${st.bootSfx ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                  Âm click nhỏ
                </label>
                <label style="display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #a1a1aa;">
                  Operator:
                  <input id="agy-boot-op-input" type="text" maxlength="20" value="${escapeHtml(st.bootOperator || 'MINH')}" style="width: 78px; padding: 2px 6px; border-radius: 6px; background: rgba(0,0,0,0.42); border: 1px solid rgba(255,255,255,0.16); color: #f4f4f5; font-size: 11.5px; font-family: monospace; text-transform: uppercase;" />
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                  <input id="agy-sketch-toggle" type="checkbox" ${st.sketchReveal ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                  Vẽ nét → Loang màu
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                  <input id="agy-greeting-toggle" type="checkbox" ${st.tawaGreeting ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                  Câu chào Custom
                </label>
              </div>
              <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                <button id="agy-custom-vg-toggle" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                  Câu chào Custom ▾
                </button>
                <button id="agy-replay-boot-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                  Replay Intro
                </button>
                <button id="agy-replay-reveal-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                  Replay Vẽ Nền
                </button>
              </div>
            </div>
            <div style="font-size: 11px; color: #71717a; display: flex; flex-wrap: wrap; gap: 10px;">
              <span>Phím tắt:</span>
              <code>⌃⌥K</code><span>Quick Palette</span>
              <code>⌃⌥Z</code><span>Zen Reader</span>
              <code>⌘⇧B</code><span>Focus</span>
              <code>⌃⌥P</code><span>Pause/Play</span>
              <code>⌃⌥]</code><span>Next Video</span>
              <code>⌃⌥↑/↓</code><span>Dim ±5%</span>
            </div>

            <div id="agy-custom-vg-box" style="display: none; grid-template-columns: 1fr; gap: 14px;">
              <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                  <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Câu chào Custom (mỗi dòng 1 câu)</span>
                  <span id="agy-greeting-msg" style="font-size: 11px; color: #93c5fd;"></span>
                </div>
                <textarea id="agy-greeting-lines" rows="4" placeholder="Nhập câu chào riêng của bạn (mỗi dòng 1 câu)..." style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.38); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 7px 9px; font-size: 12px; resize: vertical; line-height: 1.45;">${escapeHtml((st.customGreetings || []).join('\n'))}</textarea>
                <div style="display: flex; justify-content: flex-end; gap: 8px;">
                  <button id="agy-greeting-reset" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #d4d4d8; font-size: 11.5px; cursor: pointer;">Xóa hết</button>
                  <button id="agy-greeting-save" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Lưu câu chào</button>
                </div>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 7px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 12px; font-weight: 600; color: #f4f4f5;">Custom CSS Snippet (Nâng cao)</span>
                <span style="font-size: 11px; color: #71717a;">Tránh dùng bộ chọn nặng hoặc bộ lọc làm mờ trực tiếp để giữ 120fps</span>
              </div>
              <textarea id="agy-custom-css-input" rows="4" placeholder="/* Ví dụ: đổi màu liên kết hoặc tinh chỉnh riêng */\n.agy-shell a { color: #93c5fd; }" style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.42); color: #e2e8f0; border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; padding: 8px 10px; font-family: 'SF Mono', ui-monospace, monospace; font-size: 11.5px; resize: vertical; line-height: 1.45;">${escapeHtml(st.customCss || '')}</textarea>
              <div style="display: flex; justify-content: flex-end; gap: 8px;">
                <button id="agy-custom-css-clear" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #d4d4d8; font-size: 11.5px; cursor: pointer;">Xóa CSS</button>
                <button id="agy-custom-css-save" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090b10; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Áp dụng CSS</button>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);">
              <span style="font-size: 12px; color: #a1a1aa;">Sao lưu hoặc chia sẻ cấu hình hiện tại (JSON):</span>
              <div style="display: flex; gap: 8px;">
                <button id="agy-export-btn" type="button" style="padding: 4.5px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 11.5px; cursor: pointer;">Export JSON</button>
                <button id="agy-import-toggle" type="button" style="padding: 4.5px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 11.5px; cursor: pointer;">Import JSON</button>
              </div>
            </div>
            <div id="agy-import-box" style="display: none; flex-direction: column; gap: 8px;">
              <textarea id="agy-import-text" rows="3" placeholder='Paste exported theme config JSON here...' style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.35); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; padding: 8px 10px; font-family: monospace; font-size: 12px; resize: vertical;"></textarea>
              <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px;">
                <span id="agy-import-msg" style="font-size: 12px; color: #fca5a5;"></span>
                <button id="agy-import-apply" type="button" style="padding: 5px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 12px; border: none; cursor: pointer;">Apply JSON</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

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

    container.querySelectorAll('.agy-focal-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const pos = dot.dataset.pos || 'center center';
        applyTheme({ bgPos: pos });
        container.querySelectorAll('.agy-focal-dot').forEach((d) => {
          const isSel = d.dataset.pos === pos;
          d.style.borderColor = isSel ? '#ffffff' : 'rgba(255,255,255,0.22)';
          d.style.background = isSel ? mainTheme.primary : 'rgba(255,255,255,0.08)';
        });
      });
    });

    const autoProfToggle = container.querySelector('#agy-autoprofile-toggle');
    if (autoProfToggle) {
      autoProfToggle.addEventListener('change', (e) => {
        applyTheme({ autoMediaProfile: e.target.checked });
      });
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
      btn.addEventListener('click', () => {
        const combo = BUILTIN_COMBOS.find((c) => c.id === btn.dataset.combo);
        if (!combo) return;
        applyTheme({ ...combo.cfg, focusMode: false, videoPaused: false, wpEnabled: true });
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
        const existingIdx = list.findIndex((p) => String(p.name || '').toLowerCase() === name.toLowerCase());
        if (existingIdx >= 0) {
          list[existingIdx] = { ...list[existingIdx], name, cfg: snap };
        } else {
          list.push({ id: `p_${Date.now()}`, name, cfg: snap });
        }
        applyTheme({ savedProfiles: list });
        if (showQuickToast) showQuickToast(`Đã lưu Preset "${name}" ★`);
        renderThemePanels(container);
      });
    }

    container.querySelectorAll('.agy-user-profile-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = getState();
        const found = (cur.savedProfiles || []).find((p) => p.id === btn.dataset.pid);
        if (!found || !found.cfg) return;
        applyTheme({ ...found.cfg, focusMode: false });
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
    const lhSlider = container.querySelector('#agy-lh-slider');
    const lhVal = container.querySelector('#agy-lh-val');
    if (lhSlider) {
      lhSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (lhVal) lhVal.textContent = (v / 100).toFixed(2);
        applyTheme({ lineHeight: v }, { debounceSave: true });
      });
    }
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

    const playlistToggle = container.querySelector('#agy-playlist-toggle');
    if (playlistToggle) {
      playlistToggle.addEventListener('change', (e) => {
        applyTheme({ playlistEnabled: e.target.checked });
      });
    }

    const playlistIntSel = container.querySelector('#agy-playlist-interval');
    if (playlistIntSel) {
      playlistIntSel.addEventListener('change', (e) => {
        const mins = parseInt(e.target.value, 10);
        if (Number.isFinite(mins)) applyTheme({ playlistIntervalMin: mins });
      });
    }

    const playlistShuf = container.querySelector('#agy-playlist-shuffle');
    if (playlistShuf) {
      playlistShuf.addEventListener('change', (e) => {
        applyTheme({ playlistShuffle: e.target.checked });
      });
    }

    const playlistNextBtn = container.querySelector('#agy-playlist-next-btn');
    if (playlistNextBtn) {
      playlistNextBtn.addEventListener('click', () => {
        if (rotateNextVideo && rotateNextVideo(true)) {
          renderThemePanels(container);
        }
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
      });
    }

    const aiOpSlider = container.querySelector('#agy-aiop-slider');
    const aiOpVal = container.querySelector('#agy-aiop-val');
    if (aiOpSlider) {
      aiOpSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (aiOpVal) aiOpVal.textContent = v + '%';
        applyTheme({ aiCardOpacity: v }, { debounceSave: true });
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
      chip.addEventListener('click', () => {
        const key = chip.dataset.palette || 'auto';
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
    slider.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      valLabel.textContent = v + '%';
      applyTheme({ dimming: v }, { debounceSave: true });
    });

    const wpToggle = container.querySelector('#agy-wp-toggle');
    wpToggle.addEventListener('change', (e) => {
      applyTheme({ wpEnabled: e.target.checked });
    });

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
    const sketchToggle = container.querySelector('#agy-sketch-toggle');
    if (sketchToggle) {
      sketchToggle.addEventListener('change', (e) => {
        applyTheme({ sketchReveal: e.target.checked });
      });
    }
    const greetingToggle = container.querySelector('#agy-greeting-toggle');
    if (greetingToggle) {
      greetingToggle.addEventListener('change', (e) => {
        applyTheme({ tawaGreeting: e.target.checked });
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
    const replayRevealBtn = container.querySelector('#agy-replay-reveal-btn');
    if (replayRevealBtn) {
      replayRevealBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        setTimeout(() => triggerSketchBloomReveal(false), 120);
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
        const optQs = optimizeVideo ? '&optimize=1' : '';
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
      if (!getState().sketchReveal) return;
      if (kind === 'video') {
        const vidEl = document.getElementById('agy-live-bg-video');
        if (vidEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (vidEl.readyState >= 2) onReady();
          else vidEl.addEventListener('loadeddata', onReady, { once: true });
        }
      } else {
        const imgEl = document.getElementById('agy-live-bg-img');
        if (imgEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (imgEl.complete) onReady();
          else imgEl.addEventListener('load', onReady, { once: true });
        }
      }
    }

    const wpUpload = container.querySelector('#agy-wp-upload');
    wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|m4v)$/i.test(file.name || '');
      const kind = isVideo ? 'video' : 'image';
      const wantAutoOpt = Boolean(isVideo && getState().autoOptUpload && file.size > 15 * 1024 * 1024);
      if (uploadStatus) {
        uploadStatus.textContent = wantAutoOpt
          ? 'Video > 15MB — đang nén VideoToolbox 1080p & nạp...'
          : (isVideo ? 'Đang nạp video...' : 'Đang tối ưu & nạp ảnh nền...');
      }

      const preparedFile = isVideo ? file : await compressWallpaperImageFile(file, 2560);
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

    const exportBtn = container.querySelector('#agy-export-btn');
    const importToggle = container.querySelector('#agy-import-toggle');
    const importBox = container.querySelector('#agy-import-box');
    const importText = container.querySelector('#agy-import-text');
    const importApply = container.querySelector('#agy-import-apply');
    const importMsg = container.querySelector('#agy-import-msg');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const json = JSON.stringify(getState(), null, 2);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(json).then(() => {
            exportBtn.textContent = 'Copied ✓';
            setTimeout(() => { exportBtn.textContent = 'Export JSON'; }, 1500);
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
          const parsed = JSON.parse(importText.value.trim());
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Config must be a JSON object');
          }
          const allowed = {};
          const keys = ['themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'wpMode', 'customWp', 'customVideo', 'savedImages', 'savedVideos', 'taskVoices', 'taskVoiceEnabled', 'taskVoiceVol', 'customGreetings', 'userAvatar', 'agentAvatar', 'glassBlur', 'avatarSize', 'avatarRadius', 'bootIntro', 'bootOperator', 'bootSfx', 'sketchReveal', 'tawaGreeting', 'uiPalette', 'adaptiveHex', 'customAccentHex', 'aiCardOpacity', 'glowIntensity', 'vignette', 'videoSpeed', 'videoPaused', 'pauseOnBlur', 'videoContrast', 'videoSaturate', 'thinkingGlow', 'nightDim', 'stealthTrigger', 'autoOptUpload', 'zenMode', 'smoothLoop', 'codeTools', 'convMap', 'lineHeight', 'msgSpacing', 'hidePromo', 'autoCalm', 'uiCraft', 'focusMode', 'uiRadius', 'bgPos', 'bgZoom', 'batterySaver', 'batteryThreshold', 'codeFont', 'zebraTables', 'autoMediaProfile', 'mediaProfiles', 'savedProfiles', 'playlistEnabled', 'playlistIntervalMin', 'playlistShuffle', 'chatWidth', 'fontScale', 'customCss'];
          keys.forEach((k) => {
            if (parsed[k] !== undefined) allowed[k] = parsed[k];
          });
          applyTheme(allowed);
          renderThemePanels(container);
        } catch (err) {
          if (importMsg) importMsg.textContent = 'Invalid JSON: ' + err.message;
        }
      });
    }

    const resetBtn = container.querySelector('#agy-reset-btn');
    resetBtn.addEventListener('click', () => {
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
        taskVoiceEnabled: false,
        taskVoiceVol: 0,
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
        playlistEnabled: false,
        playlistIntervalMin: 30,
        playlistShuffle: false,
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
        zenMode: false,
        smoothLoop: false,
        codeTools: true,
        convMap: true,
        lineHeight: 160,
        msgSpacing: 'normal',
        hidePromo: true,
        autoCalm: true,
        uiCraft: true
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
      const isAudio = kind === 'audio';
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
      const patch = isVideo ? { savedVideos: nextList } : (isAudio ? { taskVoices: nextList } : { savedImages: nextList });
      if (isVideo && isSameMediaUrl(curSt.customVideo, targetUrl)) {
        patch.customVideo = '';
      } else if (!isVideo && !isAudio && isSameMediaUrl(curSt.customWp, targetUrl)) {
        patch.customWp = '';
      }
      applyTheme(patch);
      if (uploadStatus) {
        uploadStatus.textContent = isVideo ? 'Đã xóa video khỏi thư viện!' : (isAudio ? 'Đã xóa voice khỏi danh sách!' : 'Đã xóa ảnh khỏi thư viện!');
      }
      if (!isAudio) {
        renderPresetsSection();
      }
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
        const previewInner = isVideoTab
          ? `
            <video class="agy-saved-vid-thumb" src="${escapeHtml(resolvedUrl)}#t=0.5" muted loop playsinline preload="metadata" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none;"></video>
            <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)); pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(56, 189, 248, 0.35); color: #bae6fd;">VIDEO</span>
          `
          : `
            <div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)), url('${sanitizeCssUrl(resolvedUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(251, 191, 36, 0.35); color: #fde68a;">ẢNH</span>
          `;

        const itemKey = canonicalMediaKey(item.url);
        const hasProf = Boolean(itemKey && curSt.mediaProfiles && curSt.mediaProfiles[itemKey]);
        return `
          <div class="agy-saved-media-card" data-url="${escapeHtml(item.url)}" data-kind="${isVideoTab ? 'video' : 'image'}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${cardIdleBg}; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 14px; background: rgba(18, 20, 28, 0.9);">
              ${previewInner}
              ${deleteBtnHtml}
              <span style="position: relative; z-index: 3; font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(displayName)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${isVideoTab ? 'Video đã lưu' : 'Ảnh tĩnh đã lưu'}${hasProf ? ' · <span style="color:#6ee7b7;">★ Có Profile</span>' : ''}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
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
        });
      });

      host.querySelectorAll('.agy-saved-media-card').forEach((card) => {
        const vidThumb = card.querySelector('.agy-saved-vid-thumb');
        if (vidThumb) {
          card.addEventListener('mouseenter', () => {
            vidThumb.play().catch(() => {});
          });
          card.addEventListener('mouseleave', () => {
            vidThumb.pause();
          });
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
          if (document.body.contains(container)) {
            renderPresetsSection();
          }
        }
      } catch (err) {}
    })();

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
      });
    });
  }

  return openCustomThemeModal();
};
