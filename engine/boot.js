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

  function mountBootSequence(isReplay = false) {
    const st = getState();
    if (!isReplay && !st.bootIntro) {
      const pre = document.getElementById('agy-boot-precurtain');
      if (pre) pre.remove();
      return;
    }
    window.__AGY_BOOT_PLAYED__ = true;
    teardownBootOverlay();

    const baseTheme = (THEMES && THEMES[st.themeName]) || (THEMES && THEMES[DEFAULT_THEME_KEY]) || {};
    const uiTheme = typeof resolveUiTheme === 'function' ? resolveUiTheme(baseTheme, st) : baseTheme;
    const accent = (uiTheme && uiTheme.primary) || '#60a5fa';
    const starfieldUrl = sanitizeCssUrl(resolveMediaUrl(BOOT_ASSETS.starfieldBg || 'assets/starfield-boot-bg.jpg'));
    const iconColorUrl = resolveMediaUrl(BOOT_ASSETS.agyColorIcon || 'assets/agy-icon-color.png');
    const operatorName = String(st.bootOperator || 'MINH').trim().toUpperCase().slice(0, 20) || 'MINH';
    const safeOp = typeof escapeHtml === 'function' ? escapeHtml(operatorName) : operatorName.replace(/[<>&"']/g, '');
    const sfxEnabled = st.bootSfx !== false;

    const bootStyle = document.createElement('style');
    bootStyle.id = 'agy-boot-styles';
    bootStyle.textContent = `
      #agy-boot-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        background: radial-gradient(circle at 50% 44%, #0b101b 0%, #04060b 58%, #020306 100%);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 24px 32px;
        font-family: 'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, monospace;
        color: #f4f4f5;
        overflow: hidden;
        user-select: none;
        opacity: 1;
        transition: opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1), transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay.done {
        opacity: 0;
        transform: scale(1.018);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-ef-starfield {
        position: absolute;
        inset: -8px;
        z-index: 0;
        background: url("${starfieldUrl}") center center / cover no-repeat;
        filter: brightness(0.45) contrast(1.12);
        opacity: 0;
        animation: agyEfBgIn 0.7s ease forwards;
        pointer-events: none;
      }
      @keyframes agyEfBgIn { to { opacity: 0.36; } }
      #agy-boot-overlay .agy-ef-vignette {
        position: absolute;
        inset: 0;
        z-index: 1;
        background: radial-gradient(circle at 50% 46%, rgba(4, 6, 11, 0.22) 18%, rgba(2, 3, 6, 0.86) 100%);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-ef-scanline {
        position: absolute;
        left: 0;
        right: 0;
        height: 44px;
        z-index: 3;
        pointer-events: none;
        opacity: 0;
        background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.09), transparent);
      }
      #agy-boot-overlay .agy-ef-scanline.sweep {
        animation: agyEfScan 1.05s ease-out forwards;
      }
      @keyframes agyEfScan {
        0% { top: 4%; opacity: 0; }
        24% { opacity: 0.9; }
        100% { top: 96%; opacity: 0; }
      }
      #agy-boot-overlay .agy-ef-corner {
        position: absolute;
        width: 18px;
        height: 18px;
        z-index: 4;
        border-color: ${accent};
        border-style: solid;
        opacity: 0;
        animation: agyEfCornerIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.06s forwards;
        pointer-events: none;
      }
      @keyframes agyEfCornerIn {
        from { opacity: 0; transform: scale(1.25); }
        to { opacity: 0.72; transform: scale(1); }
      }
      #agy-boot-overlay .agy-ef-tl { top: 18px; left: 20px; border-width: 1.5px 0 0 1.5px; }
      #agy-boot-overlay .agy-ef-tr { top: 18px; right: 20px; border-width: 1.5px 1.5px 0 0; }
      #agy-boot-overlay .agy-ef-bl { bottom: 18px; left: 20px; border-width: 0 0 1.5px 1.5px; }
      #agy-boot-overlay .agy-ef-br { bottom: 18px; right: 20px; border-width: 0 1.5px 1.5px 0; }

      #agy-boot-overlay .agy-ef-header,
      #agy-boot-overlay .agy-ef-footer {
        position: relative;
        z-index: 5;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 4px 12px;
        font-size: 10.5px;
        letter-spacing: 0.16em;
        color: #71717a;
      }
      #agy-boot-overlay .agy-ef-brand {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      #agy-boot-overlay .agy-ef-brand strong {
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 13.5px;
        font-weight: 700;
        letter-spacing: 0.2em;
        color: #f8fafc;
      }
      #agy-boot-overlay .agy-ef-rev {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 9.5px;
        color: #52525b;
      }
      #agy-boot-overlay .agy-ef-rev .acc {
        color: ${accent};
      }
      #agy-boot-overlay .agy-ef-skip {
        cursor: pointer;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 6px;
        color: #a1a1aa;
        padding: 4px 10px;
        font-family: inherit;
        font-size: 10px;
        letter-spacing: 0.16em;
        transition: color 0.15s ease, border-color 0.15s ease;
      }
      #agy-boot-overlay .agy-ef-skip:hover {
        color: #ffffff;
        border-color: ${accent};
      }

      #agy-boot-overlay .agy-ef-center {
        position: relative;
        z-index: 5;
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
      #agy-boot-overlay .agy-ef-rings {
        position: relative;
        width: 196px;
        height: 196px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 22px;
      }
      #agy-boot-overlay .agy-ef-ring-cw {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        animation: agyEfSpinCW 5.2s linear infinite;
      }
      #agy-boot-overlay .agy-ef-ring-ccw {
        position: absolute;
        inset: 16px;
        width: calc(100% - 32px);
        height: calc(100% - 32px);
        animation: agyEfSpinCCW 6.4s linear infinite;
      }
      #agy-boot-overlay .agy-ef-rings.locked .agy-ef-ring-cw circle {
        stroke: #f8fafc;
        transition: stroke 0.35s ease;
      }
      @keyframes agyEfSpinCW { to { transform: rotate(360deg); } }
      @keyframes agyEfSpinCCW { to { transform: rotate(-360deg); } }

      #agy-boot-overlay .agy-ef-icon-box {
        position: relative;
        width: 82px;
        height: 82px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      #agy-boot-overlay .agy-ef-outline {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        transition: opacity 0.42s ease;
      }
      #agy-boot-overlay .agy-ef-outline.fade { opacity: 0.16; }
      #agy-boot-overlay .agy-ef-path {
        fill: none;
        stroke: url(#agyEfGrad);
        stroke-width: 4;
        stroke-linecap: round;
        stroke-linejoin: round;
        filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.25));
      }
      #agy-boot-overlay .agy-ef-path.trace {
        animation: agyEfTrace 1.02s cubic-bezier(0.28, 0.08, 0.22, 1) forwards;
      }
      @keyframes agyEfTrace { to { stroke-dashoffset: 0; } }
      #agy-boot-overlay .agy-ef-fill {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        clip-path: inset(88% 0 0 0);
        opacity: 0;
        transition: clip-path 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease;
      }
      #agy-boot-overlay .agy-ef-fill.filled {
        clip-path: inset(12% 0 0 0);
        opacity: 0.96;
      }

      #agy-boot-overlay .agy-ef-status {
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 16px;
        font-weight: 500;
        letter-spacing: 0.24em;
        color: #f1f5f9;
        margin-bottom: 8px;
        transition: opacity 0.22s ease;
      }
      #agy-boot-overlay .agy-ef-sub {
        font-size: 10.5px;
        letter-spacing: 0.22em;
        color: ${accent};
        opacity: 0.92;
      }
      #agy-boot-overlay .agy-ef-hex {
        position: absolute;
        right: 34px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 4;
        font-size: 9.5px;
        line-height: 1.85;
        color: rgba(255, 255, 255, 0.22);
        letter-spacing: 0.16em;
        text-align: right;
        pointer-events: none;
      }
      #agy-boot-overlay .agy-ef-eq {
        display: inline-flex;
        align-items: flex-end;
        gap: 2px;
        height: 10px;
        margin-right: 9px;
      }
      #agy-boot-overlay .agy-ef-eq span {
        width: 2px;
        background: ${accent};
        animation: agyEfEq 0.85s ease-in-out infinite alternate;
      }
      #agy-boot-overlay .agy-ef-eq span:nth-child(2) { animation-delay: 0.2s; }
      #agy-boot-overlay .agy-ef-eq span:nth-child(3) { animation-delay: 0.4s; }
      @keyframes agyEfEq { from { height: 3px; opacity: 0.45; } to { height: 10px; opacity: 1; } }

      #agy-boot-overlay .agy-ef-track {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        bottom: 6px;
        width: 34vw;
        max-width: 420px;
        height: 2px;
        background: rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }
      #agy-boot-overlay .agy-ef-bar {
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, ${accent}, #f8fafc);
        transform-origin: left;
        transform: scaleX(0);
        animation: agyEfBar 2.25s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes agyEfBar { to { transform: scaleX(1); } }
    `;
    (document.head || document.documentElement).appendChild(bootStyle);

    const overlay = document.createElement('section');
    overlay.id = 'agy-boot-overlay';
    overlay.setAttribute('aria-label', 'Antigravity Boot Sequence');
    overlay.innerHTML = `
      <div class="agy-ef-starfield"></div>
      <div class="agy-ef-vignette"></div>
      <div class="agy-ef-scanline" id="agy-ef-scan"></div>
      <div class="agy-ef-corner agy-ef-tl"></div>
      <div class="agy-ef-corner agy-ef-tr"></div>
      <div class="agy-ef-corner agy-ef-bl"></div>
      <div class="agy-ef-corner agy-ef-br"></div>

      <header class="agy-ef-header">
        <div class="agy-ef-brand">
          <strong>ANTIGRAVITY</strong>
          <div class="agy-ef-rev">
            <span>DARK STUDIO</span>
            <span>•</span>
            <span class="acc" id="agy-ef-clock">AUTO-AUTH 00:00</span>
          </div>
        </div>
        <button class="agy-ef-skip" id="agy-boot-skip" type="button">ESC · SKIP ▸</button>
      </header>

      <div class="agy-ef-center">
        <div class="agy-ef-rings" id="agy-ef-rings">
          <svg class="agy-ef-ring-cw" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="92" fill="none" stroke="${accent}" stroke-opacity="0.62" stroke-width="2" stroke-dasharray="190 65 95 75" stroke-linecap="round" />
            <circle cx="100" cy="8" r="3" fill="#f8fafc" />
          </svg>
          <svg class="agy-ef-ring-ccw" viewBox="0 0 168 168">
            <circle cx="84" cy="84" r="78" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-dasharray="5 9" />
          </svg>
          <div class="agy-ef-icon-box">
            <svg class="agy-ef-outline" id="agy-ef-outline-svg" viewBox="0 0 256 256">
              <defs>
                <linearGradient id="agyEfGrad" x1="10%" y1="90%" x2="90%" y2="10%">
                  <stop offset="0%" stop-color="${accent}" />
                  <stop offset="55%" stop-color="#f8fafc" />
                  <stop offset="100%" stop-color="${accent}" />
                </linearGradient>
              </defs>
              <path id="agy-ef-path" class="agy-ef-path" d="M 116.50,42.00 Q 111.00,44.00 105.00,49.50 Q 99.00,55.00 94.00,64.00 Q 89.00,73.00 74.50,119.50 Q 60.00,166.00 53.50,178.00 Q 47.00,190.00 40.00,198.00 Q 33.00,206.00 32.50,209.00 Q 32.00,212.00 34.00,213.50 Q 36.00,215.00 39.00,215.00 Q 42.00,215.00 49.00,211.00 Q 56.00,207.00 64.50,198.00 Q 73.00,189.00 82.50,173.00 Q 92.00,157.00 98.00,149.50 Q 104.00,142.00 110.00,138.50 Q 116.00,135.00 125.50,134.50 Q 135.00,134.00 141.50,137.00 Q 148.00,140.00 152.50,144.50 Q 157.00,149.00 169.00,168.50 Q 181.00,188.00 187.50,195.50 Q 194.00,203.00 200.50,208.00 Q 207.00,213.00 210.00,214.00 Q 213.00,215.00 216.50,214.50 Q 220.00,214.00 221.00,213.00 Q 222.00,212.00 221.50,208.50 Q 221.00,205.00 212.00,194.00 Q 203.00,183.00 197.00,170.00 Q 191.00,157.00 182.50,127.00 Q 174.00,97.00 166.50,78.50 Q 159.00,60.00 153.50,53.50 Q 148.00,47.00 144.00,44.50 Q 140.00,42.00 131.00,41.00 Q 122.00,40.00 116.50,42.00 Z" />
            </svg>
            <img id="agy-ef-fill" class="agy-ef-fill" src="${iconColorUrl}" alt="Antigravity" />
          </div>
        </div>
        <div class="agy-ef-status" id="agy-ef-status">VERIFYING OPERATOR · ${safeOp}</div>
        <div class="agy-ef-sub" id="agy-ef-sub">CDP LOOPBACK · ZERO-BLUR COMPOSITOR</div>
      </div>

      <div class="agy-ef-hex" id="agy-ef-hex"></div>

      <footer class="agy-ef-footer">
        <div style="display:flex;align-items:center">
          <div class="agy-ef-eq"><span></span><span></span><span></span></div>
          <span id="agy-ef-step">[ 01 / 02 ] SYNCING WORKSPACE</span>
        </div>
        <span id="agy-ef-foot-right">OP :: ${safeOp}</span>
        <div class="agy-ef-track"><div class="agy-ef-bar"></div></div>
      </footer>
    `;
    (document.body || document.documentElement).appendChild(overlay);

    const pre = document.getElementById('agy-boot-precurtain');
    if (pre) pre.remove();

    const scanEl = document.getElementById('agy-ef-scan');
    const ringsEl = document.getElementById('agy-ef-rings');
    const outlineSvg = document.getElementById('agy-ef-outline-svg');
    const pathEl = document.getElementById('agy-ef-path');
    const fillEl = document.getElementById('agy-ef-fill');
    const statusEl = document.getElementById('agy-ef-status');
    const subEl = document.getElementById('agy-ef-sub');
    const stepEl = document.getElementById('agy-ef-step');
    const hexEl = document.getElementById('agy-ef-hex');
    const clockEl = document.getElementById('agy-ef-clock');

    const totalLen = Math.ceil((pathEl && typeof pathEl.getTotalLength === 'function' ? pathEl.getTotalLength() : 673) || 673);
    if (pathEl) {
      pathEl.style.strokeDasharray = `${totalLen}`;
      pathEl.style.strokeDashoffset = `${totalLen}`;
      void pathEl.offsetWidth;
      pathEl.classList.add('trace');
    }

    let bootActx = null;
    function playWhisperTone(freqStart, freqEnd, durSec = 0.065, vol = 0.015, wave = 'sine') {
      if (!sfxEnabled) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!bootActx) bootActx = new AC();
        if (bootActx.state === 'suspended') {
          bootActx.resume().catch(() => {});
        }
        const now = bootActx.currentTime;
        const osc = bootActx.createOscillator();
        const g = bootActx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd && freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durSec);
        }
        g.gain.setValueAtTime(0.0005, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0005, now + durSec);
        osc.connect(g);
        g.connect(bootActx.destination);
        osc.start(now);
        osc.stop(now + durSec + 0.01);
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
      for (let i = 0; i < 6; i++) {
        const v = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
        lines.push(`0x${v} :: OK`);
      }
      hexEl.innerHTML = lines.join('<br>');
    };
    genHex();
    window.__AGY_BOOT_HEX__ = setInterval(genHex, 125);

    const startMs = performance.now();
    window.__AGY_BOOT_CLOCK__ = setInterval(() => {
      if (!clockEl) return;
      const ms = Math.floor(performance.now() - startMs);
      const sec = String(Math.floor(ms / 1000)).padStart(2, '0');
      const frac = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
      clockEl.textContent = `AUTO-AUTH ${sec}.${frac}s`;
    }, 60);

    let finished = false;
    function finishBoot(instant = false) {
      if (finished) return;
      finished = true;
      clearBootTimers();
      window.__AGY_BOOT_FINISHED__ = true;
      if (instant) {
        closeActx();
        teardownBootOverlay();
        scheduleRevealWhenReady(false);
        return;
      }
      overlay.classList.add('done');
      scheduleRevealWhenReady(false);
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
        closeActx();
        overlay.remove();
        bootStyle.remove();
      }, 520));
    }

    triggerScan();
    playWhisperTone(520, 640, 0.055, 0.014, 'triangle');

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (fillEl) fillEl.classList.add('filled');
      playWhisperTone(660, 740, 0.055, 0.013, 'sine');
    }, 620));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (outlineSvg) outlineSvg.classList.add('fade');
      if (ringsEl) ringsEl.classList.add('locked');
      if (statusEl) statusEl.textContent = `WELCOME BACK · ${operatorName}`;
      if (subEl) subEl.textContent = 'CLEARANCE GRANTED · SESSION LIVE';
      if (stepEl) stepEl.textContent = '[ 02 / 02 ] READY';
      triggerScan();
      playWhisperTone(740, 960, 0.09, 0.016, 'sine');
    }, 1350));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      finishBoot(false);
    }, 2480));

    const skipBtn = document.getElementById('agy-boot-skip');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        playWhisperTone(480, 360, 0.04, 0.014, 'triangle');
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
