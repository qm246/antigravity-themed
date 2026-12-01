window.__AGY_LAZY_BOOT__ = function(ctx, forceReplay = false, modeOverride = '') {
  const {
    BOOT_ASSETS,
    THEMES,
    DEFAULT_THEME_KEY,
    resolveUiTheme,
    getState,
    escapeHtml,
    resolveMediaUrl,
    sanitizeCssUrl,
    clearBootTimers,
    teardownBootOverlay,
    scheduleRevealWhenReady,
  } = ctx;

  const JARVIS_SKINS = {
    mark7: { primary: '#f59e0b', sec: '#38bdf8', code: 'MARK VII', title: 'MARK VII · AMBER TACTICAL HUD' },
    malibu: { primary: '#22d3ee', sec: '#ffb300', code: 'MALIBU', title: 'MALIBU LAB · AETHER VISOR' },
    mark85: { primary: '#38bdf8', sec: '#cbd5e1', code: 'MARK LXXXV', title: 'MARK LXXXV · STEALTH CARBON' },
    crimson: { primary: '#f43f5e', sec: '#f59e0b', code: 'BATTLE', title: 'RED TEAM · TACTICAL VISOR' },
  };

  function pickSubline(isJarvis) {
    const h = new Date().getHours();
    if (isJarvis) {
      if (h < 5) return 'Late-night combat protocol active — all Arc cells at 100%.';
      if (h < 12) return 'Good morning, Sir — tactical HUD & neural core standing by.';
      if (h < 18) return 'All suit diagnostics nominal — ready at your command, Sir.';
      return 'Evening protocol engaged — Metal WebGL2 & telemetry online.';
    }
    if (h < 5) return 'Quiet midnight session — Obsidian Studio calibrated for deep focus.';
    if (h < 12) return 'Good morning — workspace synced & running at 120Hz.';
    if (h < 18) return 'Obsidian Studio ready — zero clutter, pure flow.';
    return 'Evening ambiance active — calm contrast & studio engine online.';
  }

  function resolveHoloPalette(hex) {
    let r = 56, g = 189, b = 248;
    const raw = String(hex || '').trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(raw)) {
      r = parseInt(raw[0] + raw[0], 16);
      g = parseInt(raw[1] + raw[1], 16);
      b = parseInt(raw[2] + raw[2], 16);
    } else if (/^[0-9a-f]{6}$/i.test(raw)) {
      r = parseInt(raw.slice(0, 2), 16);
      g = parseInt(raw.slice(2, 4), 16);
      b = parseInt(raw.slice(4, 6), 16);
    }
    const maxCh = Math.max(r, g, b);
    if (maxCh < 138 && maxCh > 0) {
      const k = Math.min(2.1, 162 / maxCh);
      r = Math.min(242, Math.round(r * k));
      g = Math.min(242, Math.round(g * k));
      b = Math.min(248, Math.round(b * k));
    }
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum < 112) {
      const lift = Math.min(0.28, (116 - lum) / 260);
      r = Math.min(255, Math.round(r + (255 - r) * lift));
      g = Math.min(255, Math.round(g + (255 - g) * lift));
      b = Math.min(255, Math.round(b + (255 - b) * lift));
    }
    const mixW = (t) => [
      Math.round(r + (255 - r) * t),
      Math.round(g + (255 - g) * t),
      Math.round(b + (255 - b) * t)
    ];
    const [mr, mg, mb] = mixW(0.34);
    const [ir, ig, ib] = mixW(0.58);
    const [pr, pg, pb] = mixW(0.78);
    return {
      rgb: `${r}, ${g}, ${b}`,
      primary: `rgb(${r}, ${g}, ${b})`,
      mid: `rgb(${mr}, ${mg}, ${mb})`,
      midRgb: `${mr}, ${mg}, ${mb}`,
      ice: `rgb(${ir}, ${ig}, ${ib})`,
      iceRgb: `${ir}, ${ig}, ${ib}`,
      pale: `rgb(${pr}, ${pg}, ${pb})`,
      paleRgb: `${pr}, ${pg}, ${pb}`,
      bgCenter: `rgb(${Math.round(4 + r * 0.08)}, ${Math.round(7 + g * 0.09)}, ${Math.round(13 + b * 0.11)})`,
      bgMid: `rgb(${Math.round(2 + r * 0.025)}, ${Math.round(4 + g * 0.03)}, ${Math.round(10 + b * 0.04)})`
    };
  }

  function buildCompassTicks(holoPrimary, accRgb) {
    let out = '';
    for (let i = 0; i < 72; i++) {
      const deg = i * 5;
      const major = i % 18 === 0;
      const mid = !major && i % 6 === 0;
      const y1 = major ? 6 : (mid ? 9 : 12);
      const y2 = 17;
      const stroke = major ? '#f8fafc' : (mid ? holoPrimary : `rgba(${accRgb},0.34)`);
      const sw = major ? 1.8 : (mid ? 1.2 : 0.8);
      out += `<line x1="126" y1="${y1}" x2="126" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" transform="rotate(${deg} 126 126)"/>`;
    }
    return out;
  }

  function buildArcCoilsSvg(primary, secRgb) {
    let out = '';
    for (let k = 0; k < 10; k++) {
      const deg = k * 36;
      const delay = (0.08 + k * 0.065).toFixed(3);
      out += `<g transform="rotate(${deg} 126 126)" class="agy-j-coil" style="animation-delay:${delay}s;">
        <path d="M119 36 L133 36 L130 58 L122 58 Z" fill="rgba(${secRgb},0.16)" stroke="${primary}" stroke-width="1.35" stroke-linejoin="round"/>
        <line x1="126" y1="39" x2="126" y2="55" stroke="#ffffff" stroke-width="0.9" opacity="0.65"/>
      </g>`;
    }
    return out;
  }

  function mountBootSequence(isReplay = false, modeArg = '') {
    const st = getState();
    if (!isReplay && !st.bootIntro) {
      const pre = document.getElementById('agy-boot-precurtain');
      if (pre) pre.remove();
      return;
    }
    window.__AGY_BOOT_PLAYED__ = true;
    teardownBootOverlay();
    if (document.documentElement) {
      document.documentElement.dataset.agyStageHold = '1';
      document.documentElement.dataset.agyGreetHold = '1';
    }
    const bootShell = typeof ctx.findActiveShell === 'function' ? ctx.findActiveShell() : document.querySelector('.agy-shell');
    if (bootShell) bootShell.dataset.agyStageHold = '1';

    const isJarvisBoot = modeArg === 'jarvis' ? true : (modeArg === 'normal' ? false : Boolean(st.jarvisMode));
    const jSkin = JARVIS_SKINS[st.jarvisStyle] || JARVIS_SKINS.mark7;
    const baseTheme = (THEMES && THEMES[st.themeName]) || (THEMES && THEMES[DEFAULT_THEME_KEY]) || {};
    const uiTheme = typeof resolveUiTheme === 'function' ? resolveUiTheme(baseTheme, st) : baseTheme;
    const themeAcc = isJarvisBoot ? jSkin.primary : ((uiTheme && uiTheme.primary) || '#94a3b8');
    const hp = resolveHoloPalette(themeAcc);
    const secHp = resolveHoloPalette(isJarvisBoot ? jSkin.sec : ((uiTheme && uiTheme.secondary) || '#38bdf8'));
    const holoCyan = hp.primary;
    const holoIce = hp.ice;
    const holoMid = hp.mid;
    const holoPale = hp.pale;
    const accRgb = hp.rgb;
    const holoAmber = isJarvisBoot ? jSkin.sec : '#fbbf24';
    const starfieldUrl = sanitizeCssUrl(resolveMediaUrl(BOOT_ASSETS.starfieldBg || 'assets/starfield-boot-bg.jpg'));
    const iconColorUrl = resolveMediaUrl(BOOT_ASSETS.agyColorIcon || 'assets/agy-icon-color.png');
    const operatorRaw = String(st.bootOperator || 'MINH').trim().slice(0, 20) || 'MINH';
    const operatorUpper = operatorRaw.toUpperCase();
    const operatorTitle = operatorRaw[0].toUpperCase() + operatorRaw.slice(1).toLowerCase();
    const safeOp = typeof escapeHtml === 'function' ? escapeHtml(operatorUpper) : operatorUpper.replace(/[<>&"']/g, '');
    const safeOpTitle = typeof escapeHtml === 'function' ? escapeHtml(operatorTitle) : operatorTitle.replace(/[<>&"']/g, '');
    const subline = pickSubline(isJarvisBoot);
    const sfxEnabled = st.bootSfx !== false;

    const telem = window.__AGY_LAST_TELEM__ || null;
    const hwRamTxt = (telem && telem.memUsedMb && telem.memTotalMb)
      ? `${(telem.memUsedMb / 1024).toFixed(1)}/${Math.round(telem.memTotalMb / 1024)} GB`
      : '32 GB UNIFIED';
    const hwCpuTxt = (telem && typeof telem.cpuPct === 'number') ? `${Math.round(telem.cpuPct)}% LOAD` : 'M1 PRO 10C';
    const hwDmnTxt = (telem && telem.daemonRamKb) ? `${(telem.daemonRamKb / 1024).toFixed(1)} MB` : 'NATIVE RUST';

    // Stage timing: richer cinematic cadence (Normal ~3.85s, J.A.R.V.I.S. ~4.25s)
    const stage2Ms = isJarvisBoot ? 1150 : 950;
    const verifyMs = isJarvisBoot ? 2400 : 2000;
    const totalMs = isJarvisBoot ? 4250 : 3850;
    const barDur = ((totalMs - 340) / 1000).toFixed(2);

    const bootStyle = document.createElement('style');
    bootStyle.id = 'agy-boot-styles';
    bootStyle.textContent = `
      #agy-boot-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        background: radial-gradient(ellipse 68% 58% at 50% 45%, ${hp.bgCenter} 0%, ${hp.bgMid} 56%, #010308 100%);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 24px 32px;
        font-family: 'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, monospace;
        color: #f4f4f5;
        overflow: hidden;
        user-select: none;
        opacity: 1;
        transition: opacity 0.56s cubic-bezier(0.22, 1, 0.36, 1), transform 0.56s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay.done {
        opacity: 0;
        transform: scale(1.032);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-j-starfield {
        position: absolute;
        inset: -8px;
        z-index: 0;
        background: url("${starfieldUrl}") center center / cover no-repeat;
        filter: brightness(0.32) contrast(1.18) saturate(1.12);
        opacity: 0;
        animation: agyJBgIn 0.85s ease forwards;
        pointer-events: none;
      }
      @keyframes agyJBgIn { to { opacity: ${isJarvisBoot ? '0.24' : '0.32'}; } }
      #agy-boot-overlay .agy-j-grid {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background:
          radial-gradient(circle at 50% 45%, rgba(${accRgb}, ${isJarvisBoot ? '0.11' : '0.075'}) 0%, transparent 54%),
          repeating-radial-gradient(circle at 50% 45%, rgba(${accRgb}, ${isJarvisBoot ? '0.055' : '0.036'}) 0 1px, transparent 1px 86px),
          linear-gradient(90deg, transparent calc(50% - 0.5px), rgba(${accRgb}, 0.045) 50%, transparent calc(50% + 0.5px)),
          linear-gradient(0deg, transparent calc(45% - 0.5px), rgba(${accRgb}, 0.045) 45%, transparent calc(45% + 0.5px));
      }
      #agy-boot-overlay .agy-j-horizon {
        position: absolute;
        left: 10%;
        right: 10%;
        top: 45%;
        height: 1px;
        z-index: 2;
        pointer-events: none;
        background: linear-gradient(90deg, transparent 0%, rgba(${accRgb}, 0.45) 30%, rgba(255,255,255,0.72) 50%, rgba(${accRgb}, 0.45) 70%, transparent 100%);
        opacity: 0;
        transform: scaleX(0.1);
        animation: agyJHorizon 1.15s cubic-bezier(0.16, 1, 0.3, 1) 0.05s forwards;
      }
      @keyframes agyJHorizon {
        0% { opacity: 0; transform: scaleX(0.08); }
        45% { opacity: 0.72; }
        100% { opacity: 0.16; transform: scaleX(1); }
      }
      #agy-boot-overlay .agy-j-vignette {
        position: absolute;
        inset: 0;
        z-index: 2;
        background: radial-gradient(circle at 50% 45%, rgba(2, 6, 14, 0.06) 22%, rgba(1, 3, 8, 0.90) 100%);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-j-visor-arc {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        width: min(820px, 86vw);
        height: 54px;
        z-index: 3;
        pointer-events: none;
        opacity: 0;
        animation: agyJVisorIn 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards;
      }
      #agy-boot-overlay .agy-j-visor-top { top: 44px; }
      #agy-boot-overlay .agy-j-visor-bot { bottom: 44px; }
      @keyframes agyJVisorIn {
        from { opacity: 0; transform: translateX(-50%) scaleX(0.84); }
        to { opacity: 0.78; transform: translateX(-50%) scaleX(1); }
      }
      #agy-boot-overlay .agy-j-scan {
        position: absolute;
        left: 0;
        right: 0;
        height: 52px;
        z-index: 3;
        pointer-events: none;
        opacity: 0;
        background: linear-gradient(180deg, transparent, rgba(${accRgb}, 0.16) 50%, transparent);
      }
      #agy-boot-overlay .agy-j-scan.sweep {
        animation: agyJScan 1.05s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes agyJScan {
        0% { top: 4%; opacity: 0; }
        22% { opacity: 0.95; }
        100% { top: 96%; opacity: 0; }
      }
      #agy-boot-overlay .agy-j-corner {
        position: absolute;
        width: ${isJarvisBoot ? '28px' : '20px'};
        height: ${isJarvisBoot ? '28px' : '20px'};
        z-index: 4;
        border-color: rgba(${accRgb}, 0.72);
        border-style: solid;
        opacity: 0;
        animation: agyJCornerIn 0.46s cubic-bezier(0.22, 1, 0.36, 1) 0.06s forwards;
        pointer-events: none;
      }
      @keyframes agyJCornerIn {
        from { opacity: 0; transform: scale(1.28); }
        to { opacity: 0.88; transform: scale(1); }
      }
      #agy-boot-overlay .agy-j-tl { top: 18px; left: 20px; border-width: 1.5px 0 0 1.5px; }
      #agy-boot-overlay .agy-j-tr { top: 18px; right: 20px; border-width: 1.5px 1.5px 0 0; }
      #agy-boot-overlay .agy-j-bl { bottom: 18px; left: 20px; border-width: 0 0 1.5px 1.5px; }
      #agy-boot-overlay .agy-j-br { bottom: 18px; right: 20px; border-width: 0 1.5px 1.5px 0; }

      #agy-boot-overlay .agy-j-header,
      #agy-boot-overlay .agy-j-footer {
        position: relative;
        z-index: 5;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 4px 12px;
        font-size: 10px;
        letter-spacing: 0.18em;
        color: #71717a;
      }
      #agy-boot-overlay .agy-j-brand {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      #agy-boot-overlay .agy-j-brand-row {
        display: flex;
        align-items: center;
        gap: 9px;
      }
      #agy-boot-overlay .agy-j-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: ${holoCyan};
        box-shadow: 0 0 10px ${holoCyan};
        animation: agyJDotPulse 1.3s ease-in-out infinite;
      }
      #agy-boot-overlay.verified .agy-j-dot {
        background: #34d399;
        box-shadow: 0 0 12px #34d399;
      }
      @keyframes agyJDotPulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
      #agy-boot-overlay .agy-j-brand strong {
        font-family: 'SF Pro Display', 'Avenir Next', -apple-system, sans-serif;
        font-size: 14px;
        font-weight: 500;
        letter-spacing: 0.34em;
        color: #f8fafc;
      }
      #agy-boot-overlay .agy-j-rev {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 9.5px;
        color: rgba(148, 163, 184, 0.74);
      }
      #agy-boot-overlay .agy-j-rev .acc {
        color: ${holoCyan};
      }
      #agy-boot-overlay .agy-j-skip {
        cursor: pointer;
        background: rgba(${accRgb}, 0.07);
        border: 1px solid rgba(${accRgb}, 0.30);
        border-radius: 999px;
        color: ${holoIce};
        padding: 5px 12px;
        font-family: inherit;
        font-size: 9.5px;
        letter-spacing: 0.18em;
        transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      }
      #agy-boot-overlay .agy-j-skip:hover {
        color: #ffffff;
        border-color: ${holoCyan};
        background: rgba(${accRgb}, 0.18);
      }

      #agy-boot-overlay .agy-j-wing {
        position: absolute;
        top: 50%;
        transform: translateY(-54%);
        z-index: 4;
        width: 224px;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 9.5px;
        letter-spacing: 0.14em;
        color: rgba(148, 163, 184, 0.76);
      }
      #agy-boot-overlay .agy-j-wing-l {
        left: 34px;
        border-left: 1.5px solid rgba(${accRgb}, 0.34);
        padding-left: 12px;
        text-align: left;
      }
      #agy-boot-overlay .agy-j-wing-r {
        right: 34px;
        border-right: 1.5px solid rgba(${accRgb}, 0.34);
        padding-right: 12px;
        text-align: right;
      }
      #agy-boot-overlay .agy-j-wing-title {
        font-size: 9px;
        letter-spacing: 0.22em;
        color: ${holoCyan};
        opacity: 0.92;
        margin-bottom: 2px;
      }
      #agy-boot-overlay .agy-j-kv {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        line-height: 1.5;
      }
      #agy-boot-overlay .agy-j-kv b {
        font-weight: 500;
        color: ${holoPale};
      }
      #agy-boot-overlay .agy-j-kv b.ok {
        color: #34d399;
      }
      #agy-boot-overlay .agy-j-kv b.amber {
        color: ${holoAmber};
      }
      #agy-boot-overlay .agy-j-chk {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 9px;
        color: rgba(148, 163, 184, 0.56);
        transition: color 0.2s ease;
      }
      #agy-boot-overlay .agy-j-chk.done {
        color: #e2e8f0;
      }
      #agy-boot-overlay .agy-j-chk.done b {
        color: #34d399;
      }
      #agy-boot-overlay .agy-j-hex {
        font-size: 9px;
        line-height: 1.75;
        color: rgba(${hp.iceRgb}, 0.36);
        letter-spacing: 0.14em;
      }
      @media (max-width: 860px) {
        #agy-boot-overlay .agy-j-wing { display: none; }
      }

      #agy-boot-overlay .agy-j-center {
        position: relative;
        z-index: 5;
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
      #agy-boot-overlay .agy-j-core {
        position: relative;
        width: 260px;
        height: 260px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 24px;
      }
      #agy-boot-overlay .agy-j-aura {
        position: absolute;
        inset: -22px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(${accRgb}, 0.24) 0%, rgba(${accRgb}, 0.08) 44%, transparent 72%);
        transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease;
        pointer-events: none;
      }
      #agy-boot-overlay.verified .agy-j-aura {
        transform: scale(1.22);
        opacity: 1;
      }
      #agy-boot-overlay .agy-j-wave {
        position: absolute;
        inset: 14px;
        border-radius: 50%;
        border: 1.5px solid rgba(${hp.midRgb}, 0.88);
        opacity: 0;
        transform: scale(0.55);
        pointer-events: none;
      }
      #agy-boot-overlay.verified .agy-j-wave {
        animation: agyJWave 0.98s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes agyJWave {
        0% { opacity: 0.9; transform: scale(0.58); }
        100% { opacity: 0; transform: scale(1.96); }
      }
      #agy-boot-overlay .agy-j-radar {
        position: absolute;
        inset: 22px;
        border-radius: 50%;
        background: conic-gradient(from 0deg, rgba(${accRgb}, 0.24) 0deg, rgba(${accRgb}, 0.04) 55deg, transparent 85deg, transparent 360deg);
        -webkit-mask-image: radial-gradient(circle, transparent 52%, #000 54%, #000 100%);
        mask-image: radial-gradient(circle, transparent 52%, #000 54%, #000 100%);
        animation: agyJSpinCW 3.1s linear infinite;
        transition: opacity 0.45s ease;
        pointer-events: none;
      }
      #agy-boot-overlay.verified .agy-j-radar {
        opacity: 0.26;
      }
      #agy-boot-overlay .agy-j-ring-1 {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        animation: agyJSpinCW 20s linear infinite;
      }
      #agy-boot-overlay .agy-j-ring-2 {
        position: absolute;
        inset: 18px;
        width: calc(100% - 36px);
        height: calc(100% - 36px);
        animation: agyJSpinCCW 9.5s linear infinite;
      }
      #agy-boot-overlay .agy-j-ring-3 {
        position: absolute;
        inset: 42px;
        width: calc(100% - 84px);
        height: calc(100% - 84px);
        animation: agyJSpinCW 6.6s linear infinite;
      }
      #agy-boot-overlay .agy-j-coil {
        opacity: 0.14;
        animation: agyJCoilIgnite 0.45s ease forwards;
      }
      @keyframes agyJCoilIgnite {
        0% { opacity: 0.14; }
        60% { opacity: 1; }
        100% { opacity: 0.86; }
      }
      #agy-boot-overlay .agy-j-tri {
        position: absolute;
        inset: 52px;
        width: calc(100% - 104px);
        height: calc(100% - 104px);
        opacity: 0.25;
        transform: scale(0.88);
        transition: opacity 0.55s ease, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #agy-boot-overlay.stage2 .agy-j-tri,
      #agy-boot-overlay.verified .agy-j-tri {
        opacity: 0.94;
        transform: scale(1);
      }
      #agy-boot-overlay.verified .agy-j-ring-2 circle.arc {
        stroke: ${holoPale};
        transition: stroke 0.4s ease;
      }
      #agy-boot-overlay .agy-j-brackets {
        position: absolute;
        inset: 48px;
        pointer-events: none;
        transform: scale(1.16);
        opacity: 0.5;
        transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
      }
      #agy-boot-overlay.stage2 .agy-j-brackets {
        transform: scale(1.04);
        opacity: 0.85;
      }
      #agy-boot-overlay.verified .agy-j-brackets {
        transform: scale(0.98);
        opacity: 1;
      }
      @keyframes agyJSpinCW { to { transform: rotate(360deg); } }
      @keyframes agyJSpinCCW { to { transform: rotate(-360deg); } }

      #agy-boot-overlay .agy-j-icon-box {
        position: relative;
        width: 82px;
        height: 82px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      #agy-boot-overlay .agy-j-outline {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        transition: opacity 0.45s ease;
      }
      #agy-boot-overlay .agy-j-outline.fade { opacity: 0.24; }
      #agy-boot-overlay .agy-j-path {
        fill: none;
        stroke: url(#agyJarvisGrad);
        stroke-width: 4;
        stroke-linecap: round;
        stroke-linejoin: round;
        filter: drop-shadow(0 0 10px rgba(${accRgb}, 0.58));
      }
      #agy-boot-overlay .agy-j-path.trace {
        animation: agyJTrace 1.05s cubic-bezier(0.28, 0.08, 0.22, 1) forwards;
      }
      @keyframes agyJTrace { to { stroke-dashoffset: 0; } }
      #agy-boot-overlay .agy-j-fill {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        clip-path: inset(88% 0 0 0);
        opacity: 0;
        filter: drop-shadow(0 0 14px rgba(${accRgb}, 0.44));
        transition: clip-path 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease;
      }
      #agy-boot-overlay .agy-j-fill.filled {
        clip-path: inset(12% 0 0 0);
        opacity: 0.98;
      }

      #agy-boot-overlay .agy-j-stage-text {
        min-height: 98px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
      }
      #agy-boot-overlay .agy-j-verify-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        transition: opacity 0.26s ease, transform 0.26s ease;
      }
      #agy-boot-overlay.verified .agy-j-verify-wrap {
        display: none;
      }
      #agy-boot-overlay .agy-j-vtitle {
        font-family: 'SF Mono', ui-monospace, 'JetBrains Mono', monospace;
        font-size: 13.5px;
        font-weight: 500;
        letter-spacing: 0.28em;
        color: ${holoPale};
        text-shadow: 0 0 14px rgba(${accRgb}, 0.44);
      }
      #agy-boot-overlay .agy-j-vsub {
        font-size: 10px;
        letter-spacing: 0.22em;
        color: ${holoCyan};
        opacity: 0.9;
      }
      #agy-boot-overlay .agy-j-vbar {
        width: 196px;
        height: 1.5px;
        margin-top: 4px;
        background: rgba(${accRgb}, 0.16);
        overflow: hidden;
        border-radius: 999px;
      }
      #agy-boot-overlay .agy-j-vbar i {
        display: block;
        width: 44%;
        height: 100%;
        background: linear-gradient(90deg, transparent, ${holoCyan}, #ffffff, transparent);
        animation: agyJScanBar 0.9s ease-in-out infinite alternate;
      }
      @keyframes agyJScanBar { from { transform: translateX(-20%); } to { transform: translateX(160%); } }

      #agy-boot-overlay .agy-j-welcome-wrap {
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 7px;
      }
      #agy-boot-overlay.verified .agy-j-welcome-wrap {
        display: flex;
        animation: agyJWelcomeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes agyJWelcomeIn {
        from { opacity: 0; transform: translateY(10px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      #agy-boot-overlay .agy-j-hero {
        font-family: 'SF Pro Display', 'Avenir Next', -apple-system, 'Helvetica Neue', sans-serif;
        font-size: clamp(29px, 3.2vw, 42px);
        font-weight: 200;
        letter-spacing: 0.045em;
        line-height: 1.15;
        background: linear-gradient(180deg, #ffffff 0%, ${holoPale} 58%, ${holoMid} 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        color: #f8fafc;
        filter: drop-shadow(0 0 22px rgba(${accRgb}, 0.42));
      }
      #agy-boot-overlay .agy-j-herosub {
        font-family: 'Avenir Next', 'SF Pro Display', -apple-system, sans-serif;
        font-size: 14px;
        font-weight: 300;
        letter-spacing: 0.05em;
        color: rgba(${hp.paleRgb}, 0.90);
        text-shadow: 0 1px 12px rgba(0, 0, 0, 0.74);
      }
      #agy-boot-overlay .agy-j-stamp {
        margin-top: 4px;
        padding: 3px 12px;
        border-radius: 999px;
        background: rgba(${accRgb}, 0.10);
        border: 1px solid rgba(${accRgb}, 0.28);
        font-size: 9.5px;
        letter-spacing: 0.22em;
        color: ${holoIce};
      }
      #agy-boot-overlay .agy-j-stamp b {
        color: #34d399;
        font-weight: 600;
      }

      #agy-boot-overlay .agy-j-eq {
        display: inline-flex;
        align-items: flex-end;
        gap: 2.5px;
        height: 11px;
        margin-right: 10px;
      }
      #agy-boot-overlay .agy-j-eq span {
        width: 2px;
        border-radius: 999px;
        background: ${holoCyan};
        animation: agyJEq 0.72s ease-in-out infinite alternate;
      }
      #agy-boot-overlay .agy-j-eq span:nth-child(2) { animation-delay: 0.16s; }
      #agy-boot-overlay .agy-j-eq span:nth-child(3) { animation-delay: 0.32s; }
      #agy-boot-overlay .agy-j-eq span:nth-child(4) { animation-delay: 0.48s; }
      @keyframes agyJEq { from { height: 3px; opacity: 0.42; } to { height: 11px; opacity: 1; } }

      #agy-boot-overlay .agy-j-track {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        bottom: 6px;
        width: 38vw;
        max-width: 460px;
        height: 2px;
        background: rgba(${accRgb}, 0.14);
        border-radius: 999px;
        overflow: hidden;
      }
      #agy-boot-overlay .agy-j-bar {
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, ${themeAcc}, ${holoCyan} 60%, #ffffff);
        box-shadow: 0 0 10px ${holoCyan};
        transform-origin: left;
        transform: scaleX(0);
        animation: agyJBar ${barDur}s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes agyJBar { to { transform: scaleX(1); } }
    `;
    (document.head || document.documentElement).appendChild(bootStyle);

    const visorArcsHtml = isJarvisBoot ? `
      <svg class="agy-j-visor-arc agy-j-visor-top" viewBox="0 0 800 54" fill="none">
        <path d="M24 46 Q400 -4 776 46" stroke="rgba(${accRgb},0.34)" stroke-width="1.2"/>
        <path d="M130 34 Q400 8 670 34" stroke="rgba(${secHp.rgb},0.28)" stroke-width="1" stroke-dasharray="10 6"/>
      </svg>
      <svg class="agy-j-visor-arc agy-j-visor-bot" viewBox="0 0 800 54" fill="none">
        <path d="M24 8 Q400 58 776 8" stroke="rgba(${accRgb},0.34)" stroke-width="1.2"/>
        <path d="M150 20 Q400 44 650 20" stroke="rgba(${secHp.rgb},0.26)" stroke-width="1" stroke-dasharray="8 8"/>
      </svg>
    ` : '';

    const leftWingHtml = isJarvisBoot ? `
      <div class="agy-j-wing-title">STARK OS // DIAGNOSTICS</div>
      <div class="agy-j-chk" data-chk="0"><span>ARC REACTOR ${jSkin.code}</span><b>WAIT</b></div>
      <div class="agy-j-chk" data-chk="1"><span>METAL WEBGL2 SHADERS</span><b>WAIT</b></div>
      <div class="agy-j-chk" data-chk="2"><span>GZIP RAM CACHE</span><b>WAIT</b></div>
      <div class="agy-j-chk" data-chk="3"><span>NEURAL CORE LINK</span><b>WAIT</b></div>
      <div class="agy-j-chk" data-chk="4"><span>OPERATOR ${safeOp}</span><b>SCAN</b></div>
    ` : `
      <div class="agy-j-wing-title">STUDIO ENGINE</div>
      <div class="agy-j-kv"><span>OPERATOR</span><b>${safeOp}</b></div>
      <div class="agy-j-kv"><span>IDENTITY</span><b id="agy-j-id-stat" class="amber">VERIFYING</b></div>
      <div class="agy-j-kv"><span>WORKFLOW</span><b id="agy-j-link-stat">SYNCING</b></div>
      <div class="agy-j-kv"><span>COMPOSITOR</span><b class="ok">120HZ · 0-BLUR</b></div>
    `;

    const centerExtraSvg = isJarvisBoot ? `
      <svg class="agy-j-ring-1" viewBox="0 0 252 252" style="animation-duration:18s;">
        ${buildArcCoilsSvg(holoCyan, secHp.rgb)}
      </svg>
      <svg class="agy-j-tri" viewBox="0 0 160 160" fill="none">
        <polygon points="80,18 142,126 18,126" stroke="${holoCyan}" stroke-width="1.8" stroke-linejoin="round" opacity="0.88"/>
        <polygon points="80,32 130,118 30,118" stroke="rgba(${secHp.rgb},0.55)" stroke-width="1" stroke-linejoin="round"/>
      </svg>
    ` : '';

    const overlay = document.createElement('section');
    overlay.id = 'agy-boot-overlay';
    overlay.dataset.agyBootMode = isJarvisBoot ? 'jarvis' : 'normal';
    overlay.setAttribute('aria-label', isJarvisBoot ? 'J.A.R.V.I.S. Helmet Boot Sequence' : 'Obsidian Studio Boot Sequence');
    overlay.innerHTML = `
      <div class="agy-j-starfield"></div>
      <div class="agy-j-grid"></div>
      <div class="agy-j-horizon"></div>
      <div class="agy-j-vignette"></div>
      ${visorArcsHtml}
      <div class="agy-j-scan" id="agy-j-scan"></div>
      <div class="agy-j-corner agy-j-tl"></div>
      <div class="agy-j-corner agy-j-tr"></div>
      <div class="agy-j-corner agy-j-bl"></div>
      <div class="agy-j-corner agy-j-br"></div>

      <header class="agy-j-header">
        <div class="agy-j-brand">
          <div class="agy-j-brand-row">
            <span class="agy-j-dot"></span>
            <strong>${isJarvisBoot ? 'J.A.R.V.I.S.' : 'OBSIDIAN STUDIO'}</strong>
          </div>
          <div class="agy-j-rev">
            <span>${isJarvisBoot ? jSkin.title : 'ANTIGRAVITY · DARK STUDIO ENGINE'}</span>
            <span>•</span>
            <span class="acc" id="agy-j-clock">SYS.INIT 00.00s</span>
          </div>
        </div>
        <button class="agy-j-skip" id="agy-boot-skip" type="button">ESC · SKIP ▸</button>
      </header>

      <aside class="agy-j-wing agy-j-wing-l">${leftWingHtml}</aside>

      <aside class="agy-j-wing agy-j-wing-r">
        <div class="agy-j-wing-title">${isJarvisBoot ? 'M1 PRO TELEMETRY' : 'HARDWARE SYNC'}</div>
        <div class="agy-j-kv"><span>SYNC</span><b id="agy-j-pct" class="ok">04%</b></div>
        <div class="agy-j-kv"><span>CPU</span><b>${escapeHtml(hwCpuTxt)}</b></div>
        <div class="agy-j-kv"><span>MEMORY</span><b>${escapeHtml(hwRamTxt)}</b></div>
        <div class="agy-j-kv"><span>DAEMON</span><b>${escapeHtml(hwDmnTxt)}</b></div>
        <div class="agy-j-hex" id="agy-j-hex"></div>
      </aside>

      <div class="agy-j-center">
        <div class="agy-j-core">
          <div class="agy-j-aura"></div>
          <div class="agy-j-wave"></div>
          <div class="agy-j-radar"></div>

          <svg class="agy-j-ring-1" viewBox="0 0 252 252">
            <circle cx="126" cy="126" r="122" fill="none" stroke="rgba(${accRgb},0.20)" stroke-width="1" stroke-dasharray="140 24 88 24" />
            ${buildCompassTicks(holoCyan, accRgb)}
            <circle cx="126" cy="4" r="2.2" fill="${holoAmber}" />
            <circle cx="248" cy="126" r="2" fill="${holoCyan}" />
          </svg>

          ${centerExtraSvg}

          <svg class="agy-j-ring-2" viewBox="0 0 212 212">
            <circle class="arc" cx="106" cy="106" r="98" fill="none" stroke="${holoCyan}" stroke-opacity="0.78" stroke-width="2.4" stroke-dasharray="146 58 92 64 118 136" stroke-linecap="round" />
            <circle cx="106" cy="106" r="88" fill="none" stroke="rgba(${hp.iceRgb},0.24)" stroke-width="1" stroke-dasharray="44 18 12 18" />
            <circle cx="106" cy="8" r="3" fill="#f8fafc" />
            <circle cx="106" cy="204" r="2.2" fill="${holoCyan}" />
          </svg>

          <svg class="agy-j-ring-3" viewBox="0 0 164 164">
            <circle cx="82" cy="82" r="76" fill="none" stroke="rgba(${hp.midRgb},0.42)" stroke-width="1.2" stroke-dasharray="3 7" />
            <circle cx="82" cy="82" r="64" fill="none" stroke="rgba(${accRgb},0.24)" stroke-width="1" stroke-dasharray="28 52" />
          </svg>

          <svg class="agy-j-brackets" viewBox="0 0 152 152">
            <path d="M18 38 V18 H38 M114 18 H134 V38 M134 114 V134 H114 M38 134 H18 V114" fill="none" stroke="${holoIce}" stroke-width="1.5" stroke-linecap="round" opacity="0.86" />
          </svg>

          <div class="agy-j-icon-box">
            <svg class="agy-j-outline" id="agy-j-outline-svg" viewBox="0 0 256 256">
              <defs>
                <linearGradient id="agyJarvisGrad" x1="10%" y1="90%" x2="90%" y2="10%">
                  <stop offset="0%" stop-color="${holoCyan}" />
                  <stop offset="52%" stop-color="#ffffff" />
                  <stop offset="100%" stop-color="${holoIce}" />
                </linearGradient>
              </defs>
              <path id="agy-j-path" class="agy-j-path" d="M 116.50,42.00 Q 111.00,44.00 105.00,49.50 Q 99.00,55.00 94.00,64.00 Q 89.00,73.00 74.50,119.50 Q 60.00,166.00 53.50,178.00 Q 47.00,190.00 40.00,198.00 Q 33.00,206.00 32.50,209.00 Q 32.00,212.00 34.00,213.50 Q 36.00,215.00 39.00,215.00 Q 42.00,215.00 49.00,211.00 Q 56.00,207.00 64.50,198.00 Q 73.00,189.00 82.50,173.00 Q 92.00,157.00 98.00,149.50 Q 104.00,142.00 110.00,138.50 Q 116.00,135.00 125.50,134.50 Q 135.00,134.00 141.50,137.00 Q 148.00,140.00 152.50,144.50 Q 157.00,149.00 169.00,168.50 Q 181.00,188.00 187.50,195.50 Q 194.00,203.00 200.50,208.00 Q 207.00,213.00 210.00,214.00 Q 213.00,215.00 216.50,214.50 Q 220.00,214.00 221.00,213.00 Q 222.00,212.00 221.50,208.50 Q 221.00,205.00 212.00,194.00 Q 203.00,183.00 197.00,170.00 Q 191.00,157.00 182.50,127.00 Q 174.00,97.00 166.50,78.50 Q 159.00,60.00 153.50,53.50 Q 148.00,47.00 144.00,44.50 Q 140.00,42.00 131.00,41.00 Q 122.00,40.00 116.50,42.00 Z" />
            </svg>
            <img id="agy-j-fill" class="agy-j-fill" src="${iconColorUrl}" alt="Antigravity" />
          </div>
        </div>

        <div class="agy-j-stage-text">
          <div class="agy-j-verify-wrap">
            <div class="agy-j-vtitle" id="agy-j-vtitle">${isJarvisBoot ? `IGNITING ARC CORE · ${jSkin.code}` : `CALIBRATING STUDIO · ${safeOp}`}</div>
            <div class="agy-j-vsub" id="agy-j-vsub">${isJarvisBoot ? 'STARK HELMET VISOR &amp; WEBGL2 NEURAL LINK' : 'OBSIDIAN ENGINE · 120HZ COMPOSITOR &amp; 4K MEDIA'}</div>
            <div class="agy-j-vbar"><i></i></div>
          </div>
          <div class="agy-j-welcome-wrap">
            <div class="agy-j-hero">${isJarvisBoot ? 'Welcome back, Sir.' : `Welcome back, ${safeOpTitle}.`}</div>
            <div class="agy-j-herosub">${escapeHtml(subline)}</div>
            <div class="agy-j-stamp"><b>✓</b> ${isJarvisBoot ? `J.A.R.V.I.S. ONLINE · OPERATOR ${safeOp} · ALPHA` : `OBSIDIAN STUDIO ONLINE · ${safeOp}`}</div>
          </div>
        </div>
      </div>

      <footer class="agy-j-footer">
        <div style="display:flex;align-items:center">
          <div class="agy-j-eq"><span></span><span></span><span></span><span></span></div>
          <span id="agy-j-step">${isJarvisBoot ? '[ 01 / 03 ] ARC REACTOR IGNITION' : '[ 01 / 03 ] STUDIO ENGINE INIT'}</span>
        </div>
        <span>OP :: ${safeOp}</span>
        <div class="agy-j-track"><div class="agy-j-bar"></div></div>
      </footer>
    `;
    (document.body || document.documentElement).appendChild(overlay);

    const pre = document.getElementById('agy-boot-precurtain');
    if (pre) pre.remove();

    const scanEl = document.getElementById('agy-j-scan');
    const outlineSvg = document.getElementById('agy-j-outline-svg');
    const pathEl = document.getElementById('agy-j-path');
    const fillEl = document.getElementById('agy-j-fill');
    const stepEl = document.getElementById('agy-j-step');
    const vTitleEl = document.getElementById('agy-j-vtitle');
    const vSubEl = document.getElementById('agy-j-vsub');
    const hexEl = document.getElementById('agy-j-hex');
    const clockEl = document.getElementById('agy-j-clock');
    const pctEl = document.getElementById('agy-j-pct');
    const idStatEl = document.getElementById('agy-j-id-stat');
    const linkStatEl = document.getElementById('agy-j-link-stat');

    const totalLen = Math.ceil((pathEl && typeof pathEl.getTotalLength === 'function' ? pathEl.getTotalLength() : 673) || 673);
    if (pathEl) {
      pathEl.style.strokeDasharray = `${totalLen}`;
      pathEl.style.strokeDashoffset = `${totalLen}`;
      void pathEl.offsetWidth;
      pathEl.classList.add('trace');
    }

    let bootActx = null;
    function playHoloTone(freqStart, freqEnd, durSec = 0.08, vol = 0.014, wave = 'sine', delaySec = 0) {
      if (!sfxEnabled) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!bootActx) bootActx = new AC();
        const runTone = () => {
          if (!bootActx || bootActx.state !== 'running') return;
          const now = bootActx.currentTime + delaySec;
          const osc = bootActx.createOscillator();
          const g = bootActx.createGain();
          osc.type = wave;
          osc.frequency.setValueAtTime(freqStart, now);
          if (freqEnd && freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durSec);
          }
          g.gain.setValueAtTime(0.0003, now);
          g.gain.linearRampToValueAtTime(vol, now + Math.min(0.025, durSec * 0.25));
          g.gain.exponentialRampToValueAtTime(0.0003, now + durSec);
          osc.connect(g);
          g.connect(bootActx.destination);
          osc.start(now);
          osc.stop(now + durSec + 0.02);
        };
        if (bootActx.state === 'running') runTone();
        else bootActx.resume().then(runTone).catch(() => {});
      } catch (e) {}
    }

    function closeActx() {
      if (bootActx) {
        try { bootActx.close().catch(() => {}); } catch (e) {}
        bootActx = null;
      }
    }

    function triggerScan() {
      if (!scanEl) return;
      scanEl.classList.remove('sweep');
      void scanEl.offsetWidth;
      scanEl.classList.add('sweep');
    }

    function markCheck(idx, label = 'OK ✓') {
      const row = overlay.querySelector(`.agy-j-chk[data-chk="${idx}"]`);
      if (!row) return;
      row.classList.add('done');
      const b = row.querySelector('b');
      if (b) b.textContent = label;
    }

    const genHex = () => {
      if (!hexEl) return;
      const lines = [];
      for (let i = 0; i < 3; i++) {
        const v = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
        lines.push(`0x${v} · NOMINAL`);
      }
      hexEl.innerHTML = lines.join('<br>');
    };
    genHex();
    window.__AGY_BOOT_HEX__ = setInterval(genHex, 140);

    const startMs = performance.now();
    window.__AGY_BOOT_CLOCK__ = setInterval(() => {
      const ms = Math.floor(performance.now() - startMs);
      if (clockEl) {
        const sec = String(Math.floor(ms / 1000)).padStart(2, '0');
        const frac = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
        clockEl.textContent = `SYS.INIT ${sec}.${frac}s`;
      }
      if (pctEl) {
        const p = Math.min(100, Math.round((ms / verifyMs) * 100));
        pctEl.textContent = `${String(p).padStart(2, '0')}%`;
      }
    }, 55);

    let finished = false;
    function finishBoot(instant = false) {
      if (finished) return;
      finished = true;
      clearBootTimers();
      window.__AGY_BOOT_FINISHED__ = true;
      if (instant) {
        closeActx();
        teardownBootOverlay();
        scheduleRevealWhenReady(true);
        return;
      }
      overlay.classList.add('done');
      scheduleRevealWhenReady(false);
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
        closeActx();
        overlay.remove();
        bootStyle.remove();
      }, 580));
    }

    // ── Stage 1: Ignition / Studio Init ──
    triggerScan();
    if (isJarvisBoot) {
      // Iconic Arc Reactor Turbine Power-Up + rapid calibration ticks
      playHoloTone(54, 210, 0.78, 0.017, 'sawtooth', 0);
      playHoloTone(108, 420, 0.65, 0.011, 'triangle', 0.06);
      playHoloTone(880, 1240, 0.05, 0.010, 'triangle', 0.28);
      playHoloTone(1040, 1480, 0.05, 0.009, 'triangle', 0.44);
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => markCheck(0, 'IGNITED'), 380));
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => markCheck(1, 'METAL OK'), 760));
    } else {
      // Warm Obsidian Acoustic-Glass Opening Swell
      playHoloTone(130.81, 130.81, 0.72, 0.012, 'sine', 0);
      playHoloTone(261.63, 392.00, 0.36, 0.011, 'sine', 0.04);
      playHoloTone(523.25, 523.25, 0.22, 0.009, 'triangle', 0.24);
    }

    // Emblem color bloom fill
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (fillEl) fillEl.classList.add('filled');
    }, 640));

    // ── Stage 2: Biometric Handshake & Subsystem Sync ──
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      overlay.classList.add('stage2');
      triggerScan();
      if (isJarvisBoot) {
        if (vTitleEl) vTitleEl.textContent = `VERIFYING BIOMETRICS · ${safeOp}`;
        if (vSubEl) vSubEl.textContent = 'HELMET VISOR LOCK & TELEMETRY CALIBRATION';
        if (stepEl) stepEl.textContent = '[ 02 / 03 ] VISOR BIOMETRIC LOCK';
        markCheck(2, 'GZIP OK');
        playHoloTone(660, 1320, 0.09, 0.012, 'triangle', 0);
        playHoloTone(1320, 1560, 0.06, 0.009, 'sine', 0.11);
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
          markCheck(3, 'SYNCED');
          playHoloTone(980, 1480, 0.045, 0.009, 'triangle', 0);
        }, 560));
      } else {
        if (vTitleEl) vTitleEl.textContent = `SYNCING WORKSPACE · ${safeOp}`;
        if (vSubEl) vSubEl.textContent = '4K MEDIA CACHE & OBSIDIAN CRAFT';
        if (stepEl) stepEl.textContent = '[ 02 / 03 ] WORKSPACE & MEDIA SYNC';
        if (linkStatEl) linkStatEl.textContent = '99.9% LOCK';
        playHoloTone(523.25, 523.25, 0.16, 0.011, 'sine', 0);
        playHoloTone(659.25, 659.25, 0.18, 0.010, 'sine', 0.08);
      }
    }, stage2Ms));

    // ── Stage 3: Full Verification & Resolution Chord ──
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (outlineSvg) outlineSvg.classList.add('fade');
      overlay.classList.add('verified');
      if (isJarvisBoot) {
        markCheck(4, 'ALPHA ✓');
        if (stepEl) stepEl.textContent = '[ 03 / 03 ] J.A.R.V.I.S. FULL SUIT ONLINE';
        // Grand Stark Mission-Online Chord (D5 -> A5 -> D6 -> F#6 + warm sub D3)
        playHoloTone(146.83, 146.83, 0.65, 0.013, 'sine', 0);
        playHoloTone(587.33, 587.33, 0.24, 0.013, 'triangle', 0);
        playHoloTone(880.00, 880.00, 0.28, 0.012, 'sine', 0.055);
        playHoloTone(1174.66, 1174.66, 0.36, 0.012, 'sine', 0.11);
        playHoloTone(1479.98, 1479.98, 0.42, 0.009, 'sine', 0.17);
      } else {
        if (idStatEl) { idStatEl.textContent = 'CONFIRMED ✓'; idStatEl.className = 'ok'; }
        if (linkStatEl) { linkStatEl.textContent = 'ONLINE ✓'; linkStatEl.className = 'ok'; }
        if (stepEl) stepEl.textContent = '[ 03 / 03 ] WORKSPACE READY';
        // Warm Glass-Marimba Resolution Arpeggio (C5 -> E5 -> G5 -> B5 -> C6)
        playHoloTone(261.63, 261.63, 0.55, 0.010, 'sine', 0);
        playHoloTone(523.25, 523.25, 0.22, 0.012, 'sine', 0);
        playHoloTone(659.25, 659.25, 0.24, 0.011, 'sine', 0.06);
        playHoloTone(783.99, 783.99, 0.28, 0.011, 'sine', 0.12);
        playHoloTone(987.77, 987.77, 0.32, 0.009, 'sine', 0.18);
        playHoloTone(1046.50, 1046.50, 0.40, 0.010, 'triangle', 0.24);
      }
      if (pctEl) pctEl.textContent = '100%';
      triggerScan();
    }, verifyMs));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      finishBoot(false);
    }, totalMs));

    const skipBtn = document.getElementById('agy-boot-skip');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        playHoloTone(520, 360, 0.045, 0.012, 'triangle', 0);
        finishBoot(true);
      });
    }

    window.__AGY_BOOT_KEYDOWN__ = (e) => {
      if (finished) return;
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        finishBoot(true);
      }
    };
    window.addEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
  }

  return mountBootSequence(forceReplay, modeOverride);
};
