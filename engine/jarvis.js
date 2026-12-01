window.__AGY_LAZY_JARVIS__ = function(ctx) {
  const {
    getState,
    findActiveShell,
    isVideoBatteryBlocked,
    applyTheme,
    showQuickToast,
    openQuickPalette,
  } = ctx;

  const STYLE_ID = 'agy-jarvis-styles';
  const CANVAS_ID = 'agy-jarvis-backdrop-canvas';
  const FRAME_ID = 'agy-jarvis-frame';
  const CORE_ID = 'agy-jarvis-composer-core';
  const TELEM_ID = 'agy-jarvis-sb-telem';

  const SKIN_META = {
    mark7: {
      code: 'MK-VII',
      tag: 'J.A.R.V.I.S. // MK-VII STARK HUD',
      bg0: '#070609',
      bg1: '#120d08',
      p1: [245, 158, 11],
      p2: [56, 189, 248],
      p3: [252, 211, 77],
    },
    malibu: {
      code: 'MALIBU',
      tag: 'MALIBU LAB // AETHER HOLOGRAM',
      bg0: '#030811',
      bg1: '#061527',
      p1: [34, 211, 238],
      p2: [255, 179, 0],
      p3: [125, 211, 252],
    },
    mark85: {
      code: 'MK-85',
      tag: 'STARK OS // MK-85 STEALTH CARBON',
      bg0: '#06080d',
      bg1: '#0d121d',
      p1: [56, 189, 248],
      p2: [203, 213, 225],
      p3: [241, 245, 249],
    },
    crimson: {
      code: 'BATTLE',
      tag: 'BATTLE MODE // RED TEAM TACTICAL',
      bg0: '#080407',
      bg1: '#17080e',
      p1: [244, 63, 94],
      p2: [245, 158, 11],
      p3: [253, 164, 175],
    },
  };

  if (typeof window.__AGY_JARVIS_CLEANUP__ === 'function') {
    try { window.__AGY_JARVIS_CLEANUP__(); } catch (e) {}
  }

  let ac = new AbortController();
  let rafId = 0;
  let telemTimer = 0;
  let doneFlashTimer = 0;
  let wasThinking = false;
  let activeCanvas = null;
  let activeCtx = null;
  let canvasW = 0;
  let canvasH = 0;
  let dpr = 1;
  let mx = 0;
  let my = 0;
  let smx = 0;
  let smy = 0;
  let energy = 0;
  let rotY = 0;
  let rotX = 0.24;
  let ringRotA = 0;
  let ringRotB = 0;
  let lastTs = 0;
  let nextPulseAt = 0;

  // Pre-allocated Fibonacci Sphere Lattice (0 per-frame GC allocations)
  const NODE_COUNT = 280;
  const nodeX = new Float32Array(NODE_COUNT);
  const nodeY = new Float32Array(NODE_COUNT);
  const nodeZ = new Float32Array(NODE_COUNT);
  const projX = new Float32Array(NODE_COUNT);
  const projY = new Float32Array(NODE_COUNT);
  const projZ = new Float32Array(NODE_COUNT);
  const phi = (1 + Math.sqrt(5)) / 2;
  for (let i = 0; i < NODE_COUNT; i++) {
    const theta = (2 * Math.PI * i) / phi;
    const y = 1 - (i / (NODE_COUNT - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    nodeX[i] = Math.cos(theta) * r;
    nodeY[i] = y;
    nodeZ[i] = Math.sin(theta) * r;
  }

  // Pre-computed nearest synaptic chord pairs on the lattice
  const linkPairs = [];
  for (let i = 0; i < NODE_COUNT; i += 2) {
    let bestJ = -1;
    let bestD = 9;
    for (let j = i + 1; j < NODE_COUNT; j++) {
      const dx = nodeX[i] - nodeX[j];
      const dy = nodeY[i] - nodeY[j];
      const dz = nodeZ[i] - nodeZ[j];
      const d = dx * dx + dy * dy + dz * dz;
      if (d > 0.025 && d < 0.14 && d < bestD) {
        bestD = d;
        bestJ = j;
      }
    }
    if (bestJ >= 0) linkPairs.push(i, bestJ);
  }
  const LINK_ARR = new Int16Array(linkPairs);

  // Subtle ambient star/telemetry dust particles
  const DUST_COUNT = 38;
  const dustX = new Float32Array(DUST_COUNT);
  const dustY = new Float32Array(DUST_COUNT);
  const dustV = new Float32Array(DUST_COUNT);
  const dustPh = new Float32Array(DUST_COUNT);
  for (let i = 0; i < DUST_COUNT; i++) {
    dustX[i] = ((i * 197 + 41) % 1000) / 1000;
    dustY[i] = ((i * 353 + 83) % 1000) / 1000;
    dustV[i] = 0.004 + (i % 5) * 0.0018;
    dustPh[i] = i * 0.77;
  }

  // Fixed ring pool for AI-thinking & completion shockwaves
  const pulses = [
    { active: false, r: 0, alpha: 0, emerald: false },
    { active: false, r: 0, alpha: 0, emerald: false },
    { active: false, r: 0, alpha: 0, emerald: false },
  ];
  function emitPulse(emerald) {
    for (let i = 0; i < pulses.length; i++) {
      if (!pulses[i].active) {
        pulses[i].active = true;
        pulses[i].r = 0.25;
        pulses[i].alpha = emerald ? 0.85 : 0.56;
        pulses[i].emerald = Boolean(emerald);
        return;
      }
    }
  }

  function ensureJarvisCss() {
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!baseMedia) return;
    const baseLink = document.getElementById('antigravity-custom-theme-base-css');
    const verMatch = baseLink ? String(baseLink.getAttribute('href') || '').match(/[?&]v=([^&]+)/) : null;
    const qs = verMatch ? `?v=${verMatch[1]}` : '';
    const wantHref = `${baseMedia}/engine/jarvis.css${qs}`;
    let el = document.getElementById(STYLE_ID);
    if (el && el.tagName !== 'LINK') {
      el.remove();
      el = null;
    }
    if (!el) {
      el = document.createElement('link');
      el.id = STYLE_ID;
      el.rel = 'stylesheet';
      el.href = wantHref;
      (document.head || document.documentElement).appendChild(el);
    } else if (el.getAttribute('href') !== wantHref) {
      el.href = wantHref;
    }
  }

  function getSkin(st) {
    const k = st && SKIN_META[st.jarvisStyle] ? st.jarvisStyle : 'mark7';
    return SKIN_META[k];
  }

  function isCanvasAllowed(st) {
    if (!st || !st.jarvisMode || !st.jarvisBackdrop || !st.wpEnabled || st.focusMode) return false;
    if (document.hidden || window.__AGY_WIN_BLURRED__ || st.videoPaused || isVideoBatteryBlocked(st)) return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  }

  function resizeCanvas() {
    if (!activeCanvas || !activeCanvas.parentElement) return;
    const rect = activeCanvas.parentElement.getBoundingClientRect();
    if (rect.width < 120 || rect.height < 120) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasW = Math.floor(rect.width);
    canvasH = Math.floor(rect.height);
    const pw = Math.floor(canvasW * dpr);
    const ph = Math.floor(canvasH * dpr);
    if (activeCanvas.width !== pw || activeCanvas.height !== ph) {
      activeCanvas.width = pw;
      activeCanvas.height = ph;
    }
  }

  function draw3dRing(c, cx, cy, rad, tiltX, tiltZ, angleOffset, rgb, alpha, dashed, ticks) {
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);
    const cosZ = Math.cos(tiltZ);
    const sinZ = Math.sin(tiltZ);
    c.save();
    c.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
    c.lineWidth = dashed ? 1.15 : 1.35;
    if (dashed) c.setLineDash([16, 10, 5, 10]);
    c.beginPath();
    const segs = 72;
    for (let i = 0; i <= segs; i++) {
      const a = angleOffset + (i / segs) * Math.PI * 2;
      const x0 = Math.cos(a) * rad;
      const y0 = Math.sin(a) * rad;
      // Rotate around X then Z
      const y1 = y0 * cosX;
      const z1 = y0 * sinX;
      const x2 = x0 * cosZ - y1 * sinZ;
      const y2 = x0 * sinZ + y1 * cosZ;
      const persp = 680 / (680 + z1);
      const sx = cx + x2 * persp;
      const sy = cy + y2 * persp;
      if (i === 0) c.moveTo(sx, sy);
      else c.lineTo(sx, sy);
    }
    c.stroke();
    if (ticks) {
      c.setLineDash([]);
      c.lineWidth = 1;
      for (let i = 0; i < 36; i++) {
        const a = angleOffset + (i / 36) * Math.PI * 2;
        const major = (i % 9 === 0);
        const rIn = rad - (major ? 9 : 4.5);
        const rOut = rad + (major ? 3 : 0);
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const yIn1 = sa * rIn * cosX;
        const zIn1 = sa * rIn * sinX;
        const pIn = 680 / (680 + zIn1);
        const sx1 = cx + (ca * rIn * cosZ - yIn1 * sinZ) * pIn;
        const sy1 = cy + (ca * rIn * sinZ + yIn1 * cosZ) * pIn;

        const yOut1 = sa * rOut * cosX;
        const zOut1 = sa * rOut * sinX;
        const pOut = 680 / (680 + zOut1);
        const sx2 = cx + (ca * rOut * cosZ - yOut1 * sinZ) * pOut;
        const sy2 = cy + (ca * rOut * sinZ + yOut1 * cosZ) * pOut;

        c.beginPath();
        c.strokeStyle = major
          ? `rgba(255,255,255,${Math.min(0.65, alpha * 1.45).toFixed(3)})`
          : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.72).toFixed(3)})`;
        c.moveTo(sx1, sy1);
        c.lineTo(sx2, sy2);
        c.stroke();
      }
    }
    c.restore();
  }

  function renderOneFrame(ts, allowStep = true) {
    if (!activeCanvas || !activeCtx || !activeCanvas.isConnected) return;
    if (canvasW < 120 || canvasH < 120) resizeCanvas();
    if (canvasW < 120 || canvasH < 120) return;
    const st = getState();
    const dt = (allowStep && lastTs) ? Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
    if (allowStep) lastTs = ts;

    const shell = findActiveShell();
    const thinking = Boolean(shell && shell.dataset.agyThinking === '1');
    const targetE = thinking ? 1 : 0;
    energy += (targetE - energy) * Math.min(1, dt * 4.5);
    smx += (mx - smx) * Math.min(1, dt * 5.0);
    smy += (my - smy) * Math.min(1, dt * 5.0);

    if (thinking && ts >= nextPulseAt) {
      emitPulse(false);
      nextPulseAt = ts + 1450;
    }

    const skin = getSkin(st);
    const p1 = skin.p1;
    const p2 = skin.p2;
    const p3 = skin.p3;

    const hasMsgs = Boolean(shell && shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]'));
    const dimFactor = Math.max(0.28, Math.min(0.95, 1.12 - ((Number(st.dimming) || 69) / 100) * 0.72));
    const visMul = (hasMsgs ? 0.62 : 0.96) * dimFactor;

    const c = activeCtx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deep obsidian radial base
    const cx = canvasW * (hasMsgs ? 0.62 : 0.56) + smx * 16;
    const cy = canvasH * (hasMsgs ? 0.44 : 0.47) + smy * 12;
    const bgGrad = c.createRadialGradient(cx, cy, 18, cx, cy, Math.max(canvasW, canvasH) * 0.78);
    bgGrad.addColorStop(0, skin.bg1);
    bgGrad.addColorStop(1, skin.bg0);
    c.fillStyle = bgGrad;
    c.fillRect(0, 0, canvasW, canvasH);

    // Soft atmospheric nebula bloom
    const coreRad = Math.min(canvasW, canvasH) * (hasMsgs ? 0.22 : 0.27) * (1 + energy * 0.08);
    const glowGrad = c.createRadialGradient(cx, cy, coreRad * 0.08, cx, cy, coreRad * 2.15);
    glowGrad.addColorStop(0, `rgba(${p1[0]},${p1[1]},${p1[2]},${((0.18 + energy * 0.14) * visMul).toFixed(3)})`);
    glowGrad.addColorStop(0.45, `rgba(${p2[0]},${p2[1]},${p2[2]},${(0.075 * visMul).toFixed(3)})`);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = glowGrad;
    c.fillRect(0, 0, canvasW, canvasH);

    // Ambient floating dust particles
    for (let i = 0; i < DUST_COUNT; i++) {
      dustY[i] -= dustV[i] * dt * (1 + energy * 1.4);
      if (dustY[i] < 0) dustY[i] += 1;
      const da = (0.14 + 0.24 * (0.5 + 0.5 * Math.sin(ts * 0.0014 + dustPh[i]))) * visMul;
      const col = (i % 3 === 0) ? p1 : ((i % 3 === 1) ? p2 : p3);
      c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${da.toFixed(3)})`;
      c.fillRect(dustX[i] * canvasW, dustY[i] * canvasH, 1.6, 1.6);
    }

    // Advance rotations
    const speedMul = 1 + energy * 2.4;
    rotY += dt * 0.26 * speedMul;
    rotX = 0.24 + smy * 0.18 + Math.sin(ts * 0.00045) * 0.08;
    ringRotA += dt * 0.16 * speedMul;
    ringRotB -= dt * 0.28 * speedMul;

    // 3 Concentric 3D Gyroscopic Rings
    draw3dRing(c, cx, cy, coreRad * 1.46, 1.12 + smy * 0.14, 0.22 + smx * 0.12, ringRotA, p1, (0.28 + energy * 0.18) * visMul, false, true);
    draw3dRing(c, cx, cy, coreRad * 1.24, 0.78 - smy * 0.12, -0.46 + smx * 0.1, ringRotB, p2, (0.26 + energy * 0.16) * visMul, true, false);
    draw3dRing(c, cx, cy, coreRad * 0.88, 1.28, 0.65, ringRotA * 1.7, p3, (0.18 + energy * 0.16) * visMul, true, false);

    // Project 3D Fibonacci Lattice
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const breathe = 1 + Math.sin(ts * 0.0018) * 0.018 + energy * 0.04;
    const rad = coreRad * 0.96 * breathe;

    for (let i = 0; i < NODE_COUNT; i++) {
      const x0 = nodeX[i];
      const y0 = nodeY[i];
      const z0 = nodeZ[i];
      const x1 = x0 * cosY - z0 * sinY;
      const z1 = x0 * sinY + z0 * cosY;
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = y0 * sinX + z1 * cosX;
      const persp = 640 / (640 + z2 * rad);
      projX[i] = cx + x1 * rad * persp;
      projY[i] = cy + y2 * rad * persp;
      projZ[i] = z2;
    }

    // Draw Synaptic Neural Chords (front hemisphere)
    c.beginPath();
    c.lineWidth = 0.75;
    c.strokeStyle = `rgba(${p1[0]},${p1[1]},${p1[2]},${((0.15 + energy * 0.14) * visMul).toFixed(3)})`;
    for (let k = 0; k < LINK_ARR.length; k += 2) {
      const a = LINK_ARR[k];
      const b = LINK_ARR[k + 1];
      if (projZ[a] > -0.15 && projZ[b] > -0.15) {
        c.moveTo(projX[a], projY[a]);
        c.lineTo(projX[b], projY[b]);
      }
    }
    c.stroke();

    // Draw Fibonacci Neural Nodes
    for (let i = 0; i < NODE_COUNT; i++) {
      const z = projZ[i];
      const depth = (z + 1) * 0.5;
      const alpha = (0.12 + depth * (0.62 + energy * 0.24)) * visMul;
      const size = 0.85 + depth * (1.45 + energy * 0.45);
      const col = (i % 7 === 0) ? p3 : ((i % 4 === 0) ? p2 : p1);
      c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha.toFixed(3)})`;
      c.beginPath();
      c.arc(projX[i], projY[i], size, 0, Math.PI * 2);
      c.fill();
    }

    // Central Arc Nucleus
    const nucRad = coreRad * (0.15 + energy * 0.04);
    const nuc = c.createRadialGradient(cx, cy, 1, cx, cy, nucRad * 2.1);
    nuc.addColorStop(0, `rgba(255,255,255,${((0.55 + energy * 0.35) * visMul).toFixed(3)})`);
    nuc.addColorStop(0.38, `rgba(${p1[0]},${p1[1]},${p1[2]},${((0.36 + energy * 0.25) * visMul).toFixed(3)})`);
    nuc.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = nuc;
    c.beginPath();
    c.arc(cx, cy, nucRad * 2.1, 0, Math.PI * 2);
    c.fill();

    // Expanding Holographic Pulses (Thinking / Done Confirmation)
    for (let i = 0; i < pulses.length; i++) {
      const p = pulses[i];
      if (!p.active) continue;
      p.r += dt * (p.emerald ? 1.85 : 1.05);
      p.alpha -= dt * (p.emerald ? 0.95 : 0.48);
      if (p.alpha <= 0.01) {
        p.active = false;
        continue;
      }
      const prgb = p.emerald ? [52, 211, 153] : p1;
      c.beginPath();
      c.lineWidth = p.emerald ? 1.8 : 1.2;
      c.strokeStyle = `rgba(${prgb[0]},${prgb[1]},${prgb[2]},${(p.alpha * visMul).toFixed(3)})`;
      c.arc(cx, cy, coreRad * p.r, 0, Math.PI * 2);
      c.stroke();
    }
  }

  function renderFrame(ts) {
    rafId = 0;
    const st = getState();
    if (!isCanvasAllowed(st) || !activeCanvas || !activeCtx || !activeCanvas.isConnected) {
      return;
    }
    renderOneFrame(ts, true);
    rafId = requestAnimationFrame(renderFrame);
  }

  function syncCanvasLoop() {
    const st = getState();
    const wantCanvas = Boolean(st && st.jarvisMode && st.jarvisBackdrop && st.wpEnabled && !st.focusMode);
    if (!wantCanvas) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
      if (activeCanvas) {
        activeCanvas.classList.remove('agy-j-bg-on');
        activeCanvas.width = 0;
        activeCanvas.height = 0;
      }
      return;
    }
    if (activeCanvas) {
      resizeCanvas();
      activeCanvas.classList.add('agy-j-bg-on');
      const animate = isCanvasAllowed(st);
      if (!animate) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastTs = 0;
        renderOneFrame(performance.now(), false);
        return;
      }
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(renderFrame);
      }
    }
  }

  function mountBackdropCanvas(shell, st) {
    if (!st.jarvisBackdrop || !st.wpEnabled || st.focusMode) {
      const old = document.getElementById(CANVAS_ID);
      if (old) {
        old.width = 0;
        old.height = 0;
        old.remove();
      }
      activeCanvas = null;
      activeCtx = null;
      return;
    }
    let layer = document.getElementById('agy-live-bg-layer');
    if (!layer || layer.parentElement !== shell) {
      layer = document.createElement('agy-live-bg');
      layer.id = 'agy-live-bg-layer';
      layer.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;overflow:hidden;background:transparent;';
      shell.insertBefore(layer, shell.firstChild);
    }
    layer.classList.remove('agy-bg-hidden');
    let canvas = document.getElementById(CANVAS_ID);
    if (!canvas || canvas.parentElement !== layer) {
      if (canvas) canvas.remove();
      canvas = document.createElement('canvas');
      canvas.id = CANVAS_ID;
      layer.insertBefore(canvas, layer.firstChild);
    }
    activeCanvas = canvas;
    activeCtx = canvas.getContext('2d', { alpha: false });
    syncCanvasLoop();
  }

  function mountHudFrame(shell, st) {
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
    let frame = document.getElementById(FRAME_ID);
    if (!frame || frame.parentElement !== mainBody) {
      if (frame) frame.remove();
      frame = document.createElement('div');
      frame.id = FRAME_ID;
      frame.innerHTML = `
        <div class="agy-jf-grid"></div>
        <i class="agy-jf-c agy-jf-tl"></i>
        <i class="agy-jf-c agy-jf-tr"></i>
        <i class="agy-jf-c agy-jf-bl"></i>
        <i class="agy-jf-c agy-jf-br"></i>
        <span class="agy-jf-tag"></span>
      `;
      mainBody.insertBefore(frame, mainBody.firstChild);
    }
    const skin = getSkin(st);
    const tagEl = frame.querySelector('.agy-jf-tag');
    if (tagEl && tagEl.textContent !== skin.tag) tagEl.textContent = skin.tag;
  }

  function mountComposerCore(shell, st) {
    const comp = shell.querySelector('.surface-composer');
    if (!comp) return;
    let core = document.getElementById(CORE_ID);
    if (!core || core.parentElement !== comp) {
      if (core) core.remove();
      core = document.createElement('button');
      core.type = 'button';
      core.id = CORE_ID;
      core.title = 'J.A.R.V.I.S. HUD Mode · Bấm để đổi Skin · Chuột phải mở ⌃⌥K';
      core.innerHTML = `
        <svg viewBox="0 0 36 36" fill="none">
          <circle class="agy-arc-outer" cx="18" cy="18" r="15" stroke="currentColor" stroke-width="1.6" stroke-dasharray="15 6 5 6" opacity="0.92"/>
          <circle class="agy-arc-inner" cx="18" cy="18" r="10" stroke="var(--agy-j-sec)" stroke-width="1.3" stroke-dasharray="8 5" opacity="0.8"/>
          <circle cx="18" cy="18" r="3.4" fill="currentColor"/>
        </svg>
        <span class="agy-j-core-lbl"></span>
      `;
      core.addEventListener('click', (e) => {
        e.stopPropagation();
        const order = ['mark7', 'malibu', 'mark85', 'crimson'];
        const cur = getState().jarvisStyle || 'mark7';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        applyTheme({ jarvisStyle: next });
        if (typeof showQuickToast === 'function') {
          showQuickToast(`◈ J.A.R.V.I.S. Skin: ${SKIN_META[next].tag}`);
        }
      });
      core.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof openQuickPalette === 'function') openQuickPalette();
      });
      comp.appendChild(core);
    }
    const thinking = shell.dataset.agyThinking === '1';
    const skin = getSkin(st);
    const lbl = core.querySelector('.agy-j-core-lbl');
    if (thinking) {
      if (lbl) lbl.textContent = `${skin.code} · PROCESSING`;
      core.classList.remove('agy-j-core-done');
    } else {
      if (wasThinking) {
        emitPulse(true);
        core.classList.add('agy-j-core-done');
        if (lbl) lbl.textContent = `${skin.code} · VERIFIED`;
        if (doneFlashTimer) clearTimeout(doneFlashTimer);
        doneFlashTimer = setTimeout(() => {
          doneFlashTimer = 0;
          const el = document.getElementById(CORE_ID);
          if (el) {
            el.classList.remove('agy-j-core-done');
            const l = el.querySelector('.agy-j-core-lbl');
            if (l) l.textContent = `${getSkin(getState()).code} · ONLINE`;
          }
        }, 1200);
      } else if (!doneFlashTimer && lbl) {
        lbl.textContent = `${skin.code} · ONLINE`;
      }
    }
    wasThinking = thinking;
  }

  function refreshSidebarTelemetry() {
    const el = document.getElementById(TELEM_ID);
    if (!el || document.hidden || window.__AGY_WIN_BLURRED__) return;
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base) return;
    const hdrs = {};
    if (window.__AGY_MEDIA_TOKEN__) hdrs['X-Agy-Token'] = String(window.__AGY_MEDIA_TOKEN__);
    fetch(`${base}/sys_telemetry`, { headers: hdrs })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !el.isConnected) return;
        const ramUsed = Number(d.memUsedGb || 0);
        const ramTot = Number(d.memTotalGb || 32);
        const pct = Math.max(0.08, Math.min(1, ramTot > 0 ? ramUsed / ramTot : 0.35));
        const ramEl = el.querySelector('[data-jt="ram"]');
        const barEl = el.querySelector('.agy-jst-bar > i');
        const modeEl = el.querySelector('[data-jt="mode"]');
        if (ramEl) ramEl.textContent = `${ramUsed.toFixed(1)} / ${ramTot.toFixed(0)} GB`;
        if (barEl) barEl.style.transform = `scaleX(${pct.toFixed(3)})`;
        if (modeEl) modeEl.textContent = getState().jarvisBackdrop ? '3D CORE' : '4K VIDEO';
      })
      .catch(() => {});
  }

  function mountSidebarTelemetry(shell, st) {
    const sb = shell.querySelector('.bg-sidebar');
    if (!sb) return;
    let el = document.getElementById(TELEM_ID);
    if (!el || el.parentElement !== sb) {
      if (el) el.remove();
      el = document.createElement('div');
      el.id = TELEM_ID;
      el.title = 'Bấm để mở Quick Palette ⌃⌥K';
      el.innerHTML = `
        <div class="agy-jst-row"><span class="agy-jst-accent">J.A.R.V.I.S. CORE</span><span data-jt="mode">${st.jarvisBackdrop ? '3D CORE' : '4K VIDEO'}</span></div>
        <div class="agy-jst-bar"><i></i></div>
        <div class="agy-jst-row"><span>MEM · M1 PRO</span><span data-jt="ram">-- / 32 GB</span></div>
      `;
      el.addEventListener('click', () => {
        if (typeof openQuickPalette === 'function') openQuickPalette();
      });
      sb.appendChild(el);
      refreshSidebarTelemetry();
    } else {
      const modeEl = el.querySelector('[data-jt="mode"]');
      if (modeEl) modeEl.textContent = st.jarvisBackdrop ? '3D CORE' : '4K VIDEO';
    }
  }

  function syncJarvis() {
    const st = getState();
    if (!st.jarvisMode) {
      cleanup();
      return;
    }
    ensureJarvisCss();
    const shell = findActiveShell();
    if (!shell) return;
    mountBackdropCanvas(shell, st);
    mountHudFrame(shell, st);
    mountComposerCore(shell, st);
    mountSidebarTelemetry(shell, st);
    syncCanvasLoop();
  }

  function cleanup() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (telemTimer) {
      clearInterval(telemTimer);
      telemTimer = 0;
    }
    if (doneFlashTimer) {
      clearTimeout(doneFlashTimer);
      doneFlashTimer = 0;
    }
    try { ac.abort(); } catch (e) {}
    if (activeCanvas) {
      activeCanvas.width = 0;
      activeCanvas.height = 0;
    }
    activeCanvas = null;
    activeCtx = null;
    [STYLE_ID, CANVAS_ID, FRAME_ID, CORE_ID, TELEM_ID].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.remove();
    });
    window.__AGY_JARVIS_SYNC__ = null;
    window.__AGY_JARVIS_CLEANUP__ = null;
  }

  window.addEventListener('pointermove', (e) => {
    if (!activeCanvas || document.hidden) return;
    mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true, signal: ac.signal });
  window.addEventListener('resize', () => resizeCanvas(), { passive: true, signal: ac.signal });
  window.addEventListener('focus', syncCanvasLoop, { signal: ac.signal });
  window.addEventListener('blur', syncCanvasLoop, { signal: ac.signal });
  document.addEventListener('visibilitychange', syncCanvasLoop, { signal: ac.signal });

  telemTimer = setInterval(refreshSidebarTelemetry, 9000);

  window.__AGY_JARVIS_SYNC__ = syncJarvis;
  window.__AGY_JARVIS_CLEANUP__ = cleanup;
  syncJarvis();
};
