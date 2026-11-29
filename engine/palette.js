window.__AGY_LAZY_PALETTE__ = function(ctx) {
  const {
    THEMES,
    DEFAULT_THEME_KEY,
    resolveUiTheme,
    getState,
    applyTheme,
    getMediaLibrary,
    canonicalMediaKey,
    extractProfileSnapshot,
    rotateNextVideo,
    showQuickToast,
    escapeHtml,
    mountBootSequence,
    openCustomThemeModal,
  } = ctx;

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
      hint: 'Obsidian Ash · Specular Rim · Dim 60%',
      cfg: { uiPalette: 'obsidian_ash', bubbleName: 'Frosted Obsidian', inputStyle: 'obsidian_glass', dimming: 60, vignette: 44, aiCardOpacity: 84, glowIntensity: 18, videoSpeed: 0.75, uiRadius: 10 }
    },
    {
      label: 'Combo: Storm Night Sky',
      hint: 'Storm Indigo · Midnight Ink · Dim 56%',
      cfg: { uiPalette: 'storm_indigo', bubbleName: 'Midnight Ink', inputStyle: 'obsidian_glass', dimming: 56, vignette: 46, aiCardOpacity: 84, glowIntensity: 24, videoSpeed: 0.85, uiRadius: 10 }
    },
    {
      label: 'Combo: Mist Pines',
      hint: 'Gothic Mist · Smoked Glass · Dim 58%',
      cfg: { uiPalette: 'gothic_mist', bubbleName: 'Smoked Glass', inputStyle: 'smoked_float', dimming: 58, vignette: 45, aiCardOpacity: 82, glowIntensity: 20, videoSpeed: 0.75, uiRadius: 11 }
    },
    {
      label: 'Combo: Amber Study Night',
      hint: 'Amber Dusk · Frosted Obsidian · Dim 62%',
      cfg: { uiPalette: 'amber_dusk', bubbleName: 'Frosted Obsidian', inputStyle: 'pitch_stealth', dimming: 62, vignette: 50, aiCardOpacity: 86, glowIntensity: 16, videoSpeed: 0.75, uiRadius: 10 }
    },
    {
      label: 'Combo: Tactical Crimson',
      hint: 'Crimson Noir · Tactical · Dim 64%',
      cfg: { uiPalette: 'crimson_noir', bubbleName: 'Tactical Terminal', inputStyle: 'accent_bar', dimming: 64, vignette: 48, aiCardOpacity: 85, glowIntensity: 25, videoSpeed: 0.85, uiRadius: 8 }
    },
    {
      label: 'Combo: OLED Code Night',
      hint: 'Abyssal Pitch · Dim 74%',
      cfg: { uiPalette: 'abyssal_pitch', bubbleName: 'Tactical Terminal', inputStyle: 'pitch_stealth', dimming: 74, vignette: 58, aiCardOpacity: 88, glowIntensity: 0, videoSpeed: 0.55, uiRadius: 8 }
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

  function buildActions(query) {
    const cur = getState();
    const q = String(query || '').trim().toLowerCase();
    const items = [];

    const dimMatch = q.match(/^(?:dim\s*)?(\d{2})$/);
    if (dimMatch) {
      const target = Math.max(15, Math.min(92, parseInt(dimMatch[1], 10)));
      items.push({
        icon: '◐',
        title: `Đặt độ tối nền (Dim): ${target}%`,
        meta: 'Áp dụng ngay',
        run: () => { applyTheme({ dimming: target }); showQuickToast(`Độ tối nền: ${target}%`); }
      });
    }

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
        icon: '≡',
        title: 'Độ thoáng đọc: Thoáng (Relaxed · Giãn dòng 1.70)',
        meta: cur.msgSpacing === 'relaxed' ? 'Đang dùng' : 'Notion-like',
        kw: 'typography thoang relaxed gian dong spacing',
        run: () => {
          applyTheme({ msgSpacing: 'relaxed', lineHeight: 170 });
          showQuickToast('Độ thoáng đọc: Thoáng (1.70)');
        }
      },
      {
        icon: '≡',
        title: 'Độ thoáng đọc: Chuẩn (Normal · Giãn dòng 1.60)',
        meta: cur.msgSpacing === 'normal' ? 'Đang dùng' : 'Mặc định',
        kw: 'typography chuan normal gian dong spacing',
        run: () => {
          applyTheme({ msgSpacing: 'normal', lineHeight: 160 });
          showQuickToast('Độ thoáng đọc: Chuẩn (1.60)');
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
        icon: '⏱',
        title: 'Pomodoro Focus: Bắt đầu / Tạm dừng phiên tập trung',
        meta: cur.pomoPreset || '25/5',
        kw: 'pomodoro focus timer dem nguoc hoc tap ctf',
        run: () => { if (typeof window.__AGY_POMO_TOGGLE__ === 'function') window.__AGY_POMO_TOGGLE__(); }
      },
      {
        icon: '↺',
        title: 'Pomodoro Focus: Đặt lại đồng hồ',
        meta: 'Reset',
        kw: 'pomodoro reset dat lai timer',
        run: () => { if (typeof window.__AGY_POMO_RESET__ === 'function') window.__AGY_POMO_RESET__(false); }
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
        icon: '⏭',
        title: 'Chuyển Video tiếp theo (Playlist Next)',
        meta: '⌃⌥]',
        kw: 'next playlist chuyen video',
        run: () => { if (!rotateNextVideo(true)) showQuickToast('Cần ít nhất 2 video trong thư viện'); }
      },
      {
        icon: '☾',
        title: cur.nightDim ? 'Tắt Chế độ Dịu mắt Đêm (22h–6h)' : 'Bật Chế độ Dịu mắt Đêm (+8% Dim sau 22h)',
        meta: cur.nightDim ? 'Đang bật' : 'Đang tắt',
        kw: 'night circadian dem diu mat',
        run: () => {
          const next = !cur.nightDim;
          applyTheme({ nightDim: next });
          showQuickToast(next ? '☾ Night Dim (22h–6h): BẬT' : '☾ Night Dim: TẮT');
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
        icon: '↻',
        title: 'Chạy lại J.A.R.V.I.S. Holographic Boot Intro',
        meta: 'J.A.R.V.I.S.',
        kw: 'replay boot intro jarvis stark khoi dong',
        run: () => mountBootSequence(true)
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

    if (!q) return items.slice(0, 14);
    const toks = q.split(/\s+/).filter(Boolean);
    return items.filter((it) => {
      const hay = `${it.title} ${it.meta || ''} ${it.kw || ''}`.toLowerCase();
      return toks.every((t) => hay.includes(t));
    }).slice(0, 14);
  }

  const backdrop = document.createElement('div');
  backdrop.id = EXISTING_ID;
  backdrop.style.cssText = 'position:fixed;inset:0;z-index:2147482500;background:rgba(2,4,9,0.64);display:flex;align-items:flex-start;justify-content:center;padding-top:13vh;font-family:system-ui,-apple-system,sans-serif;';

  const opName = escapeHtml(String(st.bootOperator || 'MINH').trim().toUpperCase());
  const box = document.createElement('div');
  box.style.cssText = `position:relative;width:min(540px,92vw);background:rgba(7,10,17,0.97);border:1px solid rgba(255,255,255,0.14);border-radius:14px;box-shadow:0 26px 76px rgba(0,0,0,0.88),0 0 0 1px rgba(255,255,255,0.04),0 0 28px ${uiTh.glow || 'rgba(56,189,248,0.16)'};overflow:hidden;color:#f1f5f9;`;

  box.innerHTML = `
    <div style="height:1.5px;background:linear-gradient(90deg,transparent 0%,${accent} 50%,transparent 100%);opacity:0.85;"></div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 15px 0;font-family:'SF Mono',ui-monospace,monospace;font-size:9.5px;letter-spacing:0.16em;color:rgba(148,163,184,0.72);">
      <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:5px;height:5px;border-radius:999px;background:${accent};box-shadow:0 0 8px ${accent};"></span>J.A.R.V.I.S. COMMAND DECK · <span style="color:${accent};font-weight:600;">${opName}</span></span>
      <span style="opacity:0.75;">⌃⌥K</span>
    </div>
    <div style="display:flex;align-items:center;gap:10px;padding:10px 15px 11px;border-bottom:1px solid rgba(255,255,255,0.08);">
      <span style="color:${accent};font-size:14px;">✦</span>
      <input id="agy-pal-input" type="text" placeholder="Gõ lệnh: jarvis, focus, pause, next, dim 65, tên preset hoặc video..." autocomplete="off" spellcheck="false" style="flex:1;background:transparent;border:none!important;outline:none!important;box-shadow:none!important;color:#f8fafc;font-size:13.5px;" />
      <span style="font-size:10px;color:#71717a;font-family:'SF Mono',ui-monospace,monospace;padding:2px 6px;border-radius:5px;border:1px solid rgba(255,255,255,0.10);">ESC</span>
    </div>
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
          if (input && input.value.trim()) render();
        }
      })
      .catch(() => {});
  }

  const input = box.querySelector('#agy-pal-input');
  const listEl = box.querySelector('#agy-pal-list');
  let filtered = [];
  let selIdx = 0;

  const palAc = new AbortController();
  function close() {
    try { palAc.abort(); } catch (e) {}
    if (window.__AGY_PALETTE_CLOSE__ === close) window.__AGY_PALETTE_CLOSE__ = null;
    backdrop.remove();
  }
  window.__AGY_PALETTE_CLOSE__ = close;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || (e.ctrlKey && e.altKey && e.code === 'KeyK')) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }, { capture: true, signal: palAc.signal });

  function render() {
    filtered = buildActions(input.value);
    if (selIdx >= filtered.length) selIdx = Math.max(0, filtered.length - 1);
    if (filtered.length === 0) {
      listEl.innerHTML = '<div style="padding:18px;text-align:center;font-size:12.5px;color:#71717a;">Không tìm thấy lệnh phù hợp</div>';
      return;
    }
    listEl.innerHTML = filtered.map((it, idx) => {
      const active = idx === selIdx;
      return `
        <button type="button" data-idx="${idx}" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 11px;border-radius:8px;border:none;cursor:pointer;text-align:left;background:${active ? 'rgba(255,255,255,0.11)' : 'transparent'};color:${active ? '#ffffff' : '#d4d4d8'};">
          <span style="display:flex;align-items:center;gap:9px;min-width:0;">
            <span style="width:18px;text-align:center;color:${active ? accent : '#94a3b8'};font-size:12.5px;flex-shrink:0;">${it.icon}</span>
            <span style="font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.title)}</span>
          </span>
          <span style="font-size:11px;color:#71717a;flex-shrink:0;font-family:ui-monospace,monospace;">${escapeHtml(it.meta || '')}</span>
        </button>
      `;
    }).join('');
    listEl.querySelectorAll('button[data-idx]').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        selIdx = parseInt(btn.dataset.idx, 10) || 0;
        listEl.querySelectorAll('button[data-idx]').forEach((b, j) => {
          b.style.background = j === selIdx ? 'rgba(255,255,255,0.11)' : 'transparent';
          b.style.color = j === selIdx ? '#ffffff' : '#d4d4d8';
        });
      });
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10) || 0;
        const picked = filtered[idx];
        close();
        if (picked && typeof picked.run === 'function') picked.run();
      });
    });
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
      if (filtered.length > 0) {
        selIdx = (selIdx + 1) % filtered.length;
        render();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        selIdx = (selIdx - 1 + filtered.length) % filtered.length;
        render();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = filtered[selIdx];
      close();
      if (picked && typeof picked.run === 'function') picked.run();
    }
  });

  render();
  input.focus();
};
