window.__AGY_LAZY_BOOT__ = function(ctx, forceReplay = false) {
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

  function pickStarkSubline() {
    const h = new Date().getHours();
    if (h < 5) return 'All systems online — burning the midnight oil again.';
    if (h < 12) return 'Good morning — all systems calibrated & standing by.';
    if (h < 18) return 'All systems online — workspace ready at your command.';
    return 'Evening protocol active — all systems at full power.';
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

  function mountBootSequence(isReplay = false) {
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

    const baseTheme = (THEMES && THEMES[st.themeName]) || (THEMES && THEMES[DEFAULT_THEME_KEY]) || {};
    const uiTheme = typeof resolveUiTheme === 'function' ? resolveUiTheme(baseTheme, st) : baseTheme;
    const themeAcc = (uiTheme && uiTheme.primary) || '#38bdf8';
    const hp = resolveHoloPalette(themeAcc);
    const holoCyan = hp.primary;
    const holoIce = hp.ice;
    const holoMid = hp.mid;
    const holoPale = hp.pale;
    const accRgb = hp.rgb;
    const holoAmber = '#fbbf24';
    const starfieldUrl = sanitizeCssUrl(resolveMediaUrl(BOOT_ASSETS.starfieldBg || 'assets/starfield-boot-bg.jpg'));
    const iconColorUrl = resolveMediaUrl(BOOT_ASSETS.agyColorIcon || 'assets/agy-icon-color.png');
    const operatorName = String(st.bootOperator || 'MINH').trim().toUpperCase().slice(0, 20) || 'MINH';
    const safeOp = typeof escapeHtml === 'function' ? escapeHtml(operatorName) : operatorName.replace(/[<>&"']/g, '');
    const starkSub = pickStarkSubline();
    const sfxEnabled = st.bootSfx !== false;

    const bootStyle = document.createElement('style');
    bootStyle.id = 'agy-boot-styles';
    bootStyle.textContent = `
      #agy-boot-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        background: radial-gradient(ellipse 66% 56% at 50% 45%, ${hp.bgCenter} 0%, ${hp.bgMid} 56%, #010308 100%);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 24px 32px;
        font-family: 'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, monospace;
        color: #f4f4f5;
        overflow: hidden;
        user-select: none;
        opacity: 1;
        transition: opacity 0.52s cubic-bezier(0.22, 1, 0.36, 1), transform 0.52s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay.done {
        opacity: 0;
        transform: scale(1.028);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-j-starfield {
        position: absolute;
        inset: -8px;
        z-index: 0;
        background: url("${starfieldUrl}") center center / cover no-repeat;
        filter: brightness(0.36) contrast(1.18) saturate(1.15);
        opacity: 0;
        animation: agyJBgIn 0.7s ease forwards;
        pointer-events: none;
      }
      @keyframes agyJBgIn { to { opacity: 0.30; } }
      #agy-boot-overlay .agy-j-grid {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background:
          radial-gradient(circle at 50% 45%, rgba(${accRgb}, 0.08) 0%, transparent 52%),
          repeating-radial-gradient(circle at 50% 45%, rgba(${accRgb}, 0.045) 0 1px, transparent 1px 86px),
          linear-gradient(90deg, transparent calc(50% - 0.5px), rgba(${accRgb}, 0.045) 50%, transparent calc(50% + 0.5px)),
          linear-gradient(0deg, transparent calc(45% - 0.5px), rgba(${accRgb}, 0.045) 45%, transparent calc(45% + 0.5px));
      }
      #agy-boot-overlay .agy-j-vignette {
        position: absolute;
        inset: 0;
        z-index: 2;
        background: radial-gradient(circle at 50% 45%, rgba(2, 6, 14, 0.08) 22%, rgba(1, 3, 8, 0.88) 100%);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-j-scan {
        position: absolute;
        left: 0;
        right: 0;
        height: 48px;
        z-index: 3;
        pointer-events: none;
        opacity: 0;
        background: linear-gradient(180deg, transparent, rgba(${accRgb}, 0.14) 50%, transparent);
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
        width: 22px;
        height: 22px;
        z-index: 4;
        border-color: rgba(${accRgb}, 0.65);
        border-style: solid;
        opacity: 0;
        animation: agyJCornerIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards;
        pointer-events: none;
      }
      @keyframes agyJCornerIn {
        from { opacity: 0; transform: scale(1.22); }
        to { opacity: 0.85; transform: scale(1); }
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
        animation: agyJDotPulse 1.4s ease-in-out infinite;
      }
      #agy-boot-overlay.verified .agy-j-dot {
        background: ${holoAmber};
        box-shadow: 0 0 12px ${holoAmber};
      }
      @keyframes agyJDotPulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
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
        color: rgba(148, 163, 184, 0.72);
      }
      #agy-boot-overlay .agy-j-rev .acc {
        color: ${holoCyan};
      }
      #agy-boot-overlay .agy-j-skip {
        cursor: pointer;
        background: rgba(${accRgb}, 0.06);
        border: 1px solid rgba(${accRgb}, 0.28);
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
        background: rgba(${accRgb}, 0.16);
      }

      #agy-boot-overlay .agy-j-wing {
        position: absolute;
        top: 50%;
        transform: translateY(-54%);
        z-index: 4;
        width: 210px;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        gap: 9px;
        font-size: 9.5px;
        letter-spacing: 0.16em;
        color: rgba(148, 163, 184, 0.72);
      }
      #agy-boot-overlay .agy-j-wing-l {
        left: 34px;
        border-left: 1.5px solid rgba(${accRgb}, 0.32);
        padding-left: 12px;
        text-align: left;
      }
      #agy-boot-overlay .agy-j-wing-r {
        right: 34px;
        border-right: 1.5px solid rgba(${accRgb}, 0.32);
        padding-right: 12px;
        text-align: right;
      }
      #agy-boot-overlay .agy-j-wing-title {
        font-size: 9px;
        letter-spacing: 0.22em;
        color: ${holoCyan};
        opacity: 0.88;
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
        color: ${holoMid};
      }
      #agy-boot-overlay .agy-j-kv b.amber {
        color: ${holoAmber};
      }
      #agy-boot-overlay .agy-j-hex {
        font-size: 9px;
        line-height: 1.8;
        color: rgba(${hp.iceRgb}, 0.34);
        letter-spacing: 0.15em;
      }
      @media (max-width: 840px) {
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
        width: 248px;
        height: 248px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 26px;
      }
      #agy-boot-overlay .agy-j-aura {
        position: absolute;
        inset: -18px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(${accRgb}, 0.20) 0%, rgba(${accRgb}, 0.07) 44%, transparent 72%);
        transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease;
        pointer-events: none;
      }
      #agy-boot-overlay.verified .agy-j-aura {
        transform: scale(1.18);
        opacity: 1;
      }
      #agy-boot-overlay .agy-j-wave {
        position: absolute;
        inset: 14px;
        border-radius: 50%;
        border: 1.5px solid rgba(${hp.midRgb}, 0.85);
        opacity: 0;
        transform: scale(0.55);
        pointer-events: none;
      }
      #agy-boot-overlay.verified .agy-j-wave {
        animation: agyJWave 0.92s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes agyJWave {
        0% { opacity: 0.85; transform: scale(0.58); }
        100% { opacity: 0; transform: scale(1.88); }
      }
      #agy-boot-overlay .agy-j-radar {
        position: absolute;
        inset: 22px;
        border-radius: 50%;
        background: conic-gradient(from 0deg, rgba(${accRgb}, 0.22) 0deg, rgba(${accRgb}, 0.04) 55deg, transparent 85deg, transparent 360deg);
        -webkit-mask-image: radial-gradient(circle, transparent 52%, #000 54%, #000 100%);
        mask-image: radial-gradient(circle, transparent 52%, #000 54%, #000 100%);
        animation: agyJSpinCW 3.4s linear infinite;
        transition: opacity 0.45s ease;
        pointer-events: none;
      }
      #agy-boot-overlay.verified .agy-j-radar {
        opacity: 0.28;
      }
      #agy-boot-overlay .agy-j-ring-1 {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        animation: agyJSpinCW 22s linear infinite;
      }
      #agy-boot-overlay .agy-j-ring-2 {
        position: absolute;
        inset: 18px;
        width: calc(100% - 36px);
        height: calc(100% - 36px);
        animation: agyJSpinCCW 10.5s linear infinite;
      }
      #agy-boot-overlay .agy-j-ring-3 {
        position: absolute;
        inset: 42px;
        width: calc(100% - 84px);
        height: calc(100% - 84px);
        animation: agyJSpinCW 7.2s linear infinite;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay.verified .agy-j-ring-2 path,
      #agy-boot-overlay.verified .agy-j-ring-2 circle.arc {
        stroke: ${holoPale};
        transition: stroke 0.4s ease;
      }
      #agy-boot-overlay .agy-j-brackets {
        position: absolute;
        inset: 48px;
        pointer-events: none;
        transform: scale(1.1);
        opacity: 0.55;
        transition: transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
      }
      #agy-boot-overlay.verified .agy-j-brackets {
        transform: scale(1);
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
      #agy-boot-overlay .agy-j-outline.fade { opacity: 0.22; }
      #agy-boot-overlay .agy-j-path {
        fill: none;
        stroke: url(#agyJarvisGrad);
        stroke-width: 4;
        stroke-linecap: round;
        stroke-linejoin: round;
        filter: drop-shadow(0 0 10px rgba(${accRgb}, 0.55));
      }
      #agy-boot-overlay .agy-j-path.trace {
        animation: agyJTrace 0.96s cubic-bezier(0.28, 0.08, 0.22, 1) forwards;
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
        filter: drop-shadow(0 0 14px rgba(${accRgb}, 0.42));
        transition: clip-path 0.78s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.16s ease;
      }
      #agy-boot-overlay .agy-j-fill.filled {
        clip-path: inset(12% 0 0 0);
        opacity: 0.98;
      }

      #agy-boot-overlay .agy-j-stage-text {
        min-height: 92px;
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
        text-shadow: 0 0 14px rgba(${accRgb}, 0.42);
      }
      #agy-boot-overlay .agy-j-vsub {
        font-size: 10px;
        letter-spacing: 0.24em;
        color: ${holoCyan};
        opacity: 0.88;
      }
      #agy-boot-overlay .agy-j-vbar {
        width: 180px;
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
        animation: agyJScanBar 0.95s ease-in-out infinite alternate;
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
        animation: agyJWelcomeIn 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards;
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
        filter: drop-shadow(0 0 22px rgba(${accRgb}, 0.38));
      }
      #agy-boot-overlay .agy-j-herosub {
        font-family: 'Avenir Next', 'SF Pro Display', -apple-system, sans-serif;
        font-size: 14px;
        font-weight: 300;
        letter-spacing: 0.055em;
        color: rgba(${hp.paleRgb}, 0.88);
        text-shadow: 0 1px 12px rgba(0, 0, 0, 0.72);
      }
      #agy-boot-overlay .agy-j-stamp {
        margin-top: 4px;
        padding: 3px 11px;
        border-radius: 999px;
        background: rgba(${accRgb}, 0.09);
        border: 1px solid rgba(${accRgb}, 0.26);
        font-size: 9.5px;
        letter-spacing: 0.22em;
        color: ${holoIce};
      }
      #agy-boot-overlay .agy-j-stamp b {
        color: ${holoAmber};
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
        animation: agyJEq 0.75s ease-in-out infinite alternate;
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
        width: 36vw;
        max-width: 440px;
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
        animation: agyJBar 2.72s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes agyJBar { to { transform: scaleX(1); } }
    `;
    (document.head || document.documentElement).appendChild(bootStyle);

    const overlay = document.createElement('section');
    overlay.id = 'agy-boot-overlay';
    overlay.setAttribute('aria-label', 'J.A.R.V.I.S. Antigravity Boot Sequence');
    overlay.innerHTML = `
      <div class="agy-j-starfield"></div>
      <div class="agy-j-grid"></div>
      <div class="agy-j-vignette"></div>
      <div class="agy-j-scan" id="agy-j-scan"></div>
      <div class="agy-j-corner agy-j-tl"></div>
      <div class="agy-j-corner agy-j-tr"></div>
      <div class="agy-j-corner agy-j-bl"></div>
      <div class="agy-j-corner agy-j-br"></div>

      <header class="agy-j-header">
        <div class="agy-j-brand">
          <div class="agy-j-brand-row">
            <span class="agy-j-dot"></span>
            <strong>J.A.R.V.I.S.</strong>
          </div>
          <div class="agy-j-rev">
            <span>MARK LXXXV · ANTIGRAVITY HUD</span>
            <span>•</span>
            <span class="acc" id="agy-j-clock">SYS.INIT 00.00s</span>
          </div>
        </div>
        <button class="agy-j-skip" id="agy-boot-skip" type="button">ESC · SKIP ▸</button>
      </header>

      <aside class="agy-j-wing agy-j-wing-l">
        <div class="agy-j-wing-title">BIOMETRIC MATRIX</div>
        <div class="agy-j-kv"><span>OPERATOR</span><b>${safeOp}</b></div>
        <div class="agy-j-kv"><span>IDENTITY</span><b id="agy-j-id-stat" class="amber">VERIFYING</b></div>
        <div class="agy-j-kv"><span>NEURAL LINK</span><b id="agy-j-link-stat">SYNCING</b></div>
        <div class="agy-j-kv"><span>COMPOSITOR</span><b class="ok">120HZ · 0-BLUR</b></div>
      </aside>

      <aside class="agy-j-wing agy-j-wing-r">
        <div class="agy-j-wing-title">CORE TELEMETRY</div>
        <div class="agy-j-kv"><span>AUTH SYNC</span><b id="agy-j-pct" class="ok">04%</b></div>
        <div class="agy-j-kv"><span>ARC OUTPUT</span><b>98.6%</b></div>
        <div class="agy-j-hex" id="agy-j-hex"></div>
      </aside>

      <div class="agy-j-center">
        <div class="agy-j-core">
          <div class="agy-j-aura"></div>
          <div class="agy-j-wave"></div>
          <div class="agy-j-radar"></div>

          <svg class="agy-j-ring-1" viewBox="0 0 252 252">
            <circle cx="126" cy="126" r="122" fill="none" stroke="rgba(${accRgb},0.18)" stroke-width="1" stroke-dasharray="140 24 88 24" />
            ${buildCompassTicks(holoCyan, accRgb)}
            <circle cx="126" cy="4" r="2.2" fill="${holoAmber}" />
            <circle cx="248" cy="126" r="2" fill="${holoCyan}" />
          </svg>

          <svg class="agy-j-ring-2" viewBox="0 0 212 212">
            <circle class="arc" cx="106" cy="106" r="98" fill="none" stroke="${holoCyan}" stroke-opacity="0.78" stroke-width="2.4" stroke-dasharray="146 58 92 64 118 136" stroke-linecap="round" />
            <circle cx="106" cy="106" r="88" fill="none" stroke="rgba(${hp.iceRgb},0.22)" stroke-width="1" stroke-dasharray="44 18 12 18" />
            <circle cx="106" cy="8" r="3" fill="#f8fafc" />
            <circle cx="106" cy="204" r="2.2" fill="${holoCyan}" />
          </svg>

          <svg class="agy-j-ring-3" viewBox="0 0 164 164">
            <circle cx="82" cy="82" r="76" fill="none" stroke="rgba(${hp.midRgb},0.40)" stroke-width="1.2" stroke-dasharray="3 7" />
            <circle cx="82" cy="82" r="64" fill="none" stroke="rgba(${accRgb},0.22)" stroke-width="1" stroke-dasharray="28 52" />
          </svg>

          <svg class="agy-j-brackets" viewBox="0 0 152 152">
            <path d="M18 38 V18 H38 M114 18 H134 V38 M134 114 V134 H114 M38 134 H18 V114" fill="none" stroke="${holoIce}" stroke-width="1.5" stroke-linecap="round" opacity="0.82" />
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
            <div class="agy-j-vtitle">VERIFYING IDENTITY · ${safeOp}</div>
            <div class="agy-j-vsub">J.A.R.V.I.S. BIOMETRIC &amp; NEURAL HANDSHAKE</div>
            <div class="agy-j-vbar"><i></i></div>
          </div>
          <div class="agy-j-welcome-wrap">
            <div class="agy-j-hero">Welcome back, Sir.</div>
            <div class="agy-j-herosub">${escapeHtml(starkSub)}</div>
            <div class="agy-j-stamp"><b>✓</b> OPERATOR ${safeOp} VERIFIED · CLEARANCE ALPHA</div>
          </div>
        </div>
      </div>

      <footer class="agy-j-footer">
        <div style="display:flex;align-items:center">
          <div class="agy-j-eq"><span></span><span></span><span></span><span></span></div>
          <span id="agy-j-step">[ 01 / 02 ] BIOMETRIC VERIFICATION</span>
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
        if (bootActx.state === 'suspended') {
          bootActx.resume().catch(() => {});
        }
        const now = bootActx.currentTime + delaySec;
        const osc = bootActx.createOscillator();
        const g = bootActx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd && freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durSec);
        }
        g.gain.setValueAtTime(0.0004, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0004, now + durSec);
        osc.connect(g);
        g.connect(bootActx.destination);
        osc.start(now);
        osc.stop(now + durSec + 0.015);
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

    const genHex = () => {
      if (!hexEl) return;
      const lines = [];
      for (let i = 0; i < 4; i++) {
        const v = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
        lines.push(`0x${v} · NOMINAL`);
      }
      hexEl.innerHTML = lines.join('<br>');
    };
    genHex();
    window.__AGY_BOOT_HEX__ = setInterval(genHex, 130);

    const startMs = performance.now();
    window.__AGY_BOOT_CLOCK__ = setInterval(() => {
      const ms = Math.floor(performance.now() - startMs);
      if (clockEl) {
        const sec = String(Math.floor(ms / 1000)).padStart(2, '0');
        const frac = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
        clockEl.textContent = `SYS.INIT ${sec}.${frac}s`;
      }
      if (pctEl) {
        const p = Math.min(100, Math.round((ms / 1320) * 100));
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
      }, 540));
    }

    triggerScan();
    playHoloTone(420, 660, 0.085, 0.013, 'triangle', 0);

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (fillEl) fillEl.classList.add('filled');
      playHoloTone(620, 780, 0.07, 0.011, 'sine', 0);
    }, 600));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (outlineSvg) outlineSvg.classList.add('fade');
      overlay.classList.add('verified');
      if (idStatEl) {
        idStatEl.textContent = 'CONFIRMED ✓';
        idStatEl.className = 'ok';
      }
      if (linkStatEl) {
        linkStatEl.textContent = '99.94% LOCK';
        linkStatEl.className = 'ok';
      }
      if (pctEl) pctEl.textContent = '100%';
      if (stepEl) stepEl.textContent = '[ 02 / 02 ] ALL SYSTEMS ONLINE';
      triggerScan();
      playHoloTone(523.25, 523.25, 0.14, 0.012, 'sine', 0);
      playHoloTone(783.99, 783.99, 0.16, 0.011, 'sine', 0.035);
      playHoloTone(1046.5, 1046.5, 0.22, 0.010, 'sine', 0.07);
    }, 1320));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      finishBoot(false);
    }, 3020));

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

  return mountBootSequence(forceReplay);
};
