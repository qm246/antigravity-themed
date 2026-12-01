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
  const DECK_ID = 'agy-jarvis-home-deck';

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

  // Self-contained OffscreenCanvas Web Worker source (runs 100% off the React Main Thread!)
  const WORKER_SRC = `
    let canvas = null, c = null;
    let W = 0, H = 0, dpr = 1;
    let rafId = 0, running = false;
    let skin = { bg0: '#070609', bg1: '#120d08', p1: [245,158,11], p2: [56,189,248], p3: [252,211,77] };
    let thinking = false, hasMsgs = false, dimming = 69, audioBass = 0, smoothBass = 0;
    let mx = 0, my = 0, smx = 0, smy = 0;
    let energy = 0, rotY = 0, rotX = 0.24, ringRotA = 0, ringRotB = 0, lastTs = 0, nextPulseAt = 0;

    const NODE_COUNT = 280;
    const nodeX = new Float32Array(NODE_COUNT);
    const nodeY = new Float32Array(NODE_COUNT);
    const nodeZ = new Float32Array(NODE_COUNT);
    const projX = new Float32Array(NODE_COUNT);
    const projY = new Float32Array(NODE_COUNT);
    const projZ = new Float32Array(NODE_COUNT);
    const phi = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < NODE_COUNT; i++) {
      const th = (2 * Math.PI * i) / phi;
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      nodeX[i] = Math.cos(th) * r;
      nodeY[i] = y;
      nodeZ[i] = Math.sin(th) * r;
    }
    const pairs = [];
    for (let i = 0; i < NODE_COUNT; i += 2) {
      let bestJ = -1, bestD = 9;
      for (let j = i + 1; j < NODE_COUNT; j++) {
        const dx = nodeX[i] - nodeX[j], dy = nodeY[i] - nodeY[j], dz = nodeZ[i] - nodeZ[j];
        const d = dx * dx + dy * dy + dz * dz;
        if (d > 0.025 && d < 0.14 && d < bestD) { bestD = d; bestJ = j; }
      }
      if (bestJ >= 0) pairs.push(i, bestJ);
    }
    const LINK_ARR = new Int16Array(pairs);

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

    const pulses = [
      { active: false, r: 0, alpha: 0, emerald: false },
      { active: false, r: 0, alpha: 0, emerald: false },
      { active: false, r: 0, alpha: 0, emerald: false }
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

    function draw3dRing(cx, cy, rad, tiltX, tiltZ, off, rgb, alpha, dashed, ticks) {
      const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
      const cosZ = Math.cos(tiltZ), sinZ = Math.sin(tiltZ);
      c.save();
      c.strokeStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + alpha.toFixed(3) + ')';
      c.lineWidth = dashed ? 1.15 : 1.35;
      if (dashed) c.setLineDash([16, 10, 5, 10]);
      c.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = off + (i / 72) * Math.PI * 2;
        const x0 = Math.cos(a) * rad, y0 = Math.sin(a) * rad;
        const y1 = y0 * cosX, z1 = y0 * sinX;
        const x2 = x0 * cosZ - y1 * sinZ, y2 = x0 * sinZ + y1 * cosZ;
        const p = 680 / (680 + z1);
        if (i === 0) c.moveTo(cx + x2 * p, cy + y2 * p);
        else c.lineTo(cx + x2 * p, cy + y2 * p);
      }
      c.stroke();
      if (ticks) {
        c.setLineDash([]);
        c.lineWidth = 1;
        for (let i = 0; i < 36; i++) {
          const a = off + (i / 36) * Math.PI * 2, maj = (i % 9 === 0);
          const r1 = rad - (maj ? 9 : 4.5), r2 = rad + (maj ? 3 : 0);
          const ca = Math.cos(a), sa = Math.sin(a);
          const p1 = 680 / (680 + sa * r1 * sinX), p2 = 680 / (680 + sa * r2 * sinX);
          c.beginPath();
          c.strokeStyle = maj
            ? 'rgba(255,255,255,' + Math.min(0.65, alpha * 1.45).toFixed(3) + ')'
            : 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (alpha * 0.72).toFixed(3) + ')';
          c.moveTo(cx + (ca * r1 * cosZ - sa * r1 * cosX * sinZ) * p1, cy + (ca * r1 * sinZ + sa * r1 * cosX * cosZ) * p1);
          c.lineTo(cx + (ca * r2 * cosZ - sa * r2 * cosX * sinZ) * p2, cy + (ca * r2 * sinZ + sa * r2 * cosX * cosZ) * p2);
          c.stroke();
        }
      }
      c.restore();
    }

    function renderOne(ts, step) {
      if (!c || W < 120 || H < 120) return;
      const dt = (step && lastTs) ? Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
      if (step) lastTs = ts;
      energy += ((thinking ? 1 : 0) - energy) * Math.min(1, dt * 4.5);
      smoothBass += (audioBass - smoothBass) * Math.min(1, dt * 10);
      smx += (mx - smx) * Math.min(1, dt * 5);
      smy += (my - smy) * Math.min(1, dt * 5);
      if (step && thinking && ts >= nextPulseAt) {
        emitPulse(false);
        nextPulseAt = ts + 1450;
      }

      const p1 = skin.p1, p2 = skin.p2, p3 = skin.p3;
      const dimFactor = Math.max(0.28, Math.min(0.95, 1.12 - (dimming / 100) * 0.72));
      const visMul = (hasMsgs ? 0.62 : 0.96) * dimFactor;

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = W * (hasMsgs ? 0.62 : 0.56) + smx * 16;
      const cy = H * (hasMsgs ? 0.44 : 0.45) + smy * 12;
      const bgGrad = c.createRadialGradient(cx, cy, 18, cx, cy, Math.max(W, H) * 0.78);
      bgGrad.addColorStop(0, skin.bg1);
      bgGrad.addColorStop(1, skin.bg0);
      c.fillStyle = bgGrad;
      c.fillRect(0, 0, W, H);

      const audioBoost = smoothBass * 0.14;
      const coreRad = Math.min(W, H) * (hasMsgs ? 0.22 : 0.26) * (1 + energy * 0.08 + audioBoost * 0.5);
      const glowGrad = c.createRadialGradient(cx, cy, coreRad * 0.08, cx, cy, coreRad * 2.15);
      glowGrad.addColorStop(0, 'rgba(' + p1[0] + ',' + p1[1] + ',' + p1[2] + ',' + ((0.18 + energy * 0.14 + audioBoost) * visMul).toFixed(3) + ')');
      glowGrad.addColorStop(0.45, 'rgba(' + p2[0] + ',' + p2[1] + ',' + p2[2] + ',' + (0.075 * visMul).toFixed(3) + ')');
      glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = glowGrad;
      c.fillRect(0, 0, W, H);

      for (let i = 0; i < DUST_COUNT; i++) {
        if (step) {
          dustY[i] -= dustV[i] * dt * (1 + energy * 1.4 + smoothBass * 1.1);
          if (dustY[i] < 0) dustY[i] += 1;
        }
        const da = (0.14 + 0.24 * (0.5 + 0.5 * Math.sin(ts * 0.0014 + dustPh[i]))) * visMul;
        const col = (i % 3 === 0) ? p1 : ((i % 3 === 1) ? p2 : p3);
        c.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + da.toFixed(3) + ')';
        c.fillRect(dustX[i] * W, dustY[i] * H, 1.6, 1.6);
      }

      if (step) {
        const sp = 1 + energy * 2.4 + smoothBass * 0.9;
        rotY += dt * 0.26 * sp;
        rotX = 0.24 + smy * 0.18 + Math.sin(ts * 0.00045) * 0.08;
        ringRotA += dt * 0.16 * sp;
        ringRotB -= dt * 0.28 * sp;
      }

      draw3dRing(cx, cy, coreRad * (1.46 + audioBoost * 0.8), 1.12 + smy * 0.14, 0.22 + smx * 0.12, ringRotA, p1, (0.28 + energy * 0.18 + audioBoost) * visMul, false, true);
      draw3dRing(cx, cy, coreRad * (1.24 + audioBoost * 1.1), 0.78 - smy * 0.12, -0.46 + smx * 0.1, ringRotB, p2, (0.26 + energy * 0.16 + audioBoost) * visMul, true, false);
      draw3dRing(cx, cy, coreRad * (0.88 + audioBoost * 0.5), 1.28, 0.65, ringRotA * 1.7, p3, (0.18 + energy * 0.16) * visMul, true, false);

      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const rad = coreRad * 0.96 * (1 + Math.sin(ts * 0.0018) * 0.018 + energy * 0.04 + audioBoost * 0.4);
      for (let i = 0; i < NODE_COUNT; i++) {
        const x0 = nodeX[i], y0 = nodeY[i], z0 = nodeZ[i];
        const x1 = x0 * cosY - z0 * sinY, z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX, z2 = y0 * sinX + z1 * cosX;
        const p = 640 / (640 + z2 * rad);
        projX[i] = cx + x1 * rad * p;
        projY[i] = cy + y2 * rad * p;
        projZ[i] = z2;
      }

      c.beginPath();
      c.lineWidth = 0.75;
      c.strokeStyle = 'rgba(' + p1[0] + ',' + p1[1] + ',' + p1[2] + ',' + ((0.15 + energy * 0.14 + audioBoost * 0.6) * visMul).toFixed(3) + ')';
      for (let k = 0; k < LINK_ARR.length; k += 2) {
        const a = LINK_ARR[k], b = LINK_ARR[k + 1];
        if (projZ[a] > -0.15 && projZ[b] > -0.15) { c.moveTo(projX[a], projY[a]); c.lineTo(projX[b], projY[b]); }
      }
      c.stroke();

      for (let i = 0; i < NODE_COUNT; i++) {
        const depth = (projZ[i] + 1) * 0.5;
        const alpha = (0.12 + depth * (0.62 + energy * 0.24)) * visMul;
        const sz = 0.85 + depth * (1.45 + energy * 0.45 + audioBoost * 1.2);
        const col = (i % 7 === 0) ? p3 : ((i % 4 === 0) ? p2 : p1);
        c.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + alpha.toFixed(3) + ')';
        c.beginPath();
        c.arc(projX[i], projY[i], sz, 0, Math.PI * 2);
        c.fill();
      }

      const nucRad = coreRad * (0.15 + energy * 0.04 + audioBoost * 0.3);
      const nuc = c.createRadialGradient(cx, cy, 1, cx, cy, nucRad * 2.1);
      nuc.addColorStop(0, 'rgba(255,255,255,' + ((0.55 + energy * 0.35) * visMul).toFixed(3) + ')');
      nuc.addColorStop(0.38, 'rgba(' + p1[0] + ',' + p1[1] + ',' + p1[2] + ',' + ((0.36 + energy * 0.25) * visMul).toFixed(3) + ')');
      nuc.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = nuc;
      c.beginPath();
      c.arc(cx, cy, nucRad * 2.1, 0, Math.PI * 2);
      c.fill();

      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        if (!p.active) continue;
        if (step) {
          p.r += dt * (p.emerald ? 1.85 : 1.05);
          p.alpha -= dt * (p.emerald ? 0.95 : 0.48);
        }
        if (p.alpha <= 0.01) { p.active = false; continue; }
        const prgb = p.emerald ? [52, 211, 153] : p1;
        c.beginPath();
        c.lineWidth = p.emerald ? 1.8 : 1.2;
        c.strokeStyle = 'rgba(' + prgb[0] + ',' + prgb[1] + ',' + prgb[2] + ',' + (p.alpha * visMul).toFixed(3) + ')';
        c.arc(cx, cy, coreRad * p.r, 0, Math.PI * 2);
        c.stroke();
      }
    }

    function loop(ts) {
      rafId = 0;
      if (!running) return;
      renderOne(ts, true);
      rafId = requestAnimationFrame(loop);
    }

    onmessage = (e) => {
      const m = e.data || {};
      if (m.type === 'init') {
        canvas = m.canvas;
        c = canvas.getContext('2d', { alpha: false });
        W = m.w; H = m.h; dpr = m.dpr;
        canvas.width = Math.floor(W * dpr);
        canvas.height = Math.floor(H * dpr);
        if (m.skin) skin = m.skin;
        thinking = Boolean(m.thinking);
        hasMsgs = Boolean(m.hasMsgs);
        dimming = Number(m.dimming) || 69;
        running = Boolean(m.animate);
        renderOne(performance.now(), false);
        if (running && !rafId) { lastTs = 0; rafId = requestAnimationFrame(loop); }
      } else if (m.type === 'resize') {
        if (!canvas) return;
        W = m.w; H = m.h; dpr = m.dpr;
        const pw = Math.floor(W * dpr), ph = Math.floor(H * dpr);
        if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
        if (!running) renderOne(performance.now(), false);
      } else if (m.type === 'state') {
        if (m.skin) skin = m.skin;
        if (m.thinking !== undefined) thinking = Boolean(m.thinking);
        if (m.hasMsgs !== undefined) hasMsgs = Boolean(m.hasMsgs);
        if (m.dimming !== undefined) dimming = Number(m.dimming) || 69;
        if (m.animate !== undefined) {
          running = Boolean(m.animate);
          if (running) {
            if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(loop); }
          } else {
            if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
            lastTs = 0;
            renderOne(performance.now(), false);
          }
        } else if (!running) {
          renderOne(performance.now(), false);
        }
      } else if (m.type === 'ptr') {
        mx = m.mx; my = m.my;
      } else if (m.type === 'audio') {
        audioBass = m.bass || 0;
      } else if (m.type === 'pulse') {
        emitPulse(Boolean(m.emerald));
      } else if (m.type === 'stop') {
        running = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        if (canvas) { canvas.width = 0; canvas.height = 0; }
      }
    };
  `;

  let ac = new AbortController();
  let worker = null;
  let workerUrl = '';
  let activeCanvas = null;
  let telemTimer = 0;
  let audioTimer = 0;
  let doneFlashTimer = 0;
  let wasThinking = false;
  let lastPtrTs = 0;
  let lastTelemData = null;
  let lastPortsCount = null;
  let bootedSfxPlayed = false;

  // Procedural Mechanical FUI Micro-SFX (0 KB Web Audio synth, respects bootSfx setting)
  function playFuiSfx(kind) {
    if (!getState().bootSfx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctxA = new AC();
      if (ctxA.state === 'suspended') {
        try { ctxA.close(); } catch (e) {}
        return;
      }
      const now = ctxA.currentTime;
      const beep = (f0, f1, delay, dur, vol, type = 'sine') => {
        const osc = ctxA.createOscillator();
        const g = ctxA.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now + delay);
        if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, now + delay + dur);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol, now + delay + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g).connect(ctxA.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.015);
      };
      if (kind === 'skin') {
        beep(980, 1480, 0, 0.032, 0.012, 'triangle');
      } else if (kind === 'done') {
        beep(660, 990, 0, 0.09, 0.010, 'sine');
        beep(990, 1320, 0.06, 0.14, 0.011, 'sine');
      } else {
        beep(440, 880, 0, 0.055, 0.011, 'triangle');
        beep(1174, 1318, 0.045, 0.08, 0.009, 'sine');
      }
      setTimeout(() => { try { ctxA.close(); } catch (e) {} }, 320);
    } catch (e) {}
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

  function destroyWorkerCanvas() {
    if (audioTimer) { clearInterval(audioTimer); audioTimer = 0; }
    if (worker) {
      try { worker.postMessage({ type: 'stop' }); } catch (e) {}
      try { worker.terminate(); } catch (e) {}
      worker = null;
    }
    if (workerUrl) {
      try { URL.revokeObjectURL(workerUrl); } catch (e) {}
      workerUrl = '';
    }
    const old = document.getElementById(CANVAS_ID);
    if (old) old.remove();
    activeCanvas = null;
    window.__AGY_JARVIS_WORKER_ACTIVE__ = false;
  }

  function postWorkerState() {
    if (!worker) return;
    const st = getState();
    const shell = findActiveShell();
    const hasMsgs = Boolean(shell && shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]'));
    worker.postMessage({
      type: 'state',
      skin: getSkin(st),
      thinking: Boolean(shell && shell.dataset.agyThinking === '1'),
      hasMsgs,
      dimming: Number(st.dimming) || 69,
      animate: isCanvasAllowed(st),
    });
  }

  function syncWorkerResize() {
    if (!worker || !activeCanvas || !activeCanvas.parentElement) return;
    const r = activeCanvas.parentElement.getBoundingClientRect();
    if (r.width < 120 || r.height < 120) return;
    worker.postMessage({
      type: 'resize',
      w: Math.floor(r.width),
      h: Math.floor(r.height),
      dpr: Math.min(window.devicePixelRatio || 1, 1.5),
    });
  }

  function syncAudioPump() {
    const st = getState();
    const needAudio = Boolean(worker && st.ambientSound && st.ambientSound !== 'off' && isCanvasAllowed(st));
    if (needAudio && !audioTimer) {
      audioTimer = setInterval(() => {
        if (!worker || document.hidden) return;
        const lvl = (typeof window.__AGY_AUDIO_LEVEL__ === 'function') ? window.__AGY_AUDIO_LEVEL__() : 0;
        worker.postMessage({ type: 'audio', bass: lvl });
      }, 50);
    } else if (!needAudio && audioTimer) {
      clearInterval(audioTimer);
      audioTimer = 0;
      if (worker) worker.postMessage({ type: 'audio', bass: 0 });
    }
  }

  function mountBackdropCanvas(shell, st) {
    if (!st.jarvisBackdrop || !st.wpEnabled || st.focusMode) {
      destroyWorkerCanvas();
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

    if (activeCanvas && activeCanvas.isConnected && activeCanvas.parentElement === layer && worker) {
      activeCanvas.classList.add('agy-j-bg-on');
      postWorkerState();
      syncAudioPump();
      return;
    }

    destroyWorkerCanvas();
    const canvas = document.createElement('canvas');
    canvas.id = CANVAS_ID;
    layer.insertBefore(canvas, layer.firstChild);
    activeCanvas = canvas;
    const rect = layer.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width || window.innerWidth || 1280));
    const h = Math.max(240, Math.floor(rect.height || window.innerHeight || 800));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    if (typeof OffscreenCanvas === 'function' && typeof canvas.transferControlToOffscreen === 'function') {
      try {
        const off = canvas.transferControlToOffscreen();
        const blob = new Blob([WORKER_SRC], { type: 'application/javascript' });
        workerUrl = URL.createObjectURL(blob);
        worker = new Worker(workerUrl);
        const hasMsgs = Boolean(shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]'));
        worker.postMessage({
          type: 'init',
          canvas: off,
          w,
          h,
          dpr,
          skin: getSkin(st),
          thinking: shell.dataset.agyThinking === '1',
          hasMsgs,
          dimming: Number(st.dimming) || 69,
          animate: isCanvasAllowed(st),
        }, [off]);
        canvas.classList.add('agy-j-bg-on');
        window.__AGY_JARVIS_WORKER_ACTIVE__ = true;
        syncAudioPump();
        return;
      } catch (e) {
        destroyWorkerCanvas();
      }
    }
    // Minimal static fallback if Worker transfer ever unavailable
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx2 = canvas.getContext('2d', { alpha: false });
    if (ctx2) {
      const sk = getSkin(st);
      const g = ctx2.createRadialGradient(canvas.width * 0.56, canvas.height * 0.46, 20, canvas.width * 0.56, canvas.height * 0.46, canvas.width * 0.7);
      g.addColorStop(0, sk.bg1);
      g.addColorStop(1, sk.bg0);
      ctx2.fillStyle = g;
      ctx2.fillRect(0, 0, canvas.width, canvas.height);
    }
    canvas.classList.add('agy-j-bg-on');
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
        playFuiSfx('skin');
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
        if (worker) worker.postMessage({ type: 'pulse', emerald: true });
        playFuiSfx('done');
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

  function applyTelemetryDom() {
    const d = lastTelemData;
    const usedGb = d && d.memUsedMb ? (Number(d.memUsedMb) / 1024) : 0;
    const totGb = d && d.memTotalMb ? (Number(d.memTotalMb) / 1024) : 32;
    const cpuTxt = (d && Number.isFinite(Number(d.cpuPct))) ? `${Math.round(d.cpuPct)}%` : '--%';
    const therm = d ? (d.thermalLevel === 0 ? 'NOMINAL' : (d.thermalLevel === 1 ? 'FAIR' : 'WARM')) : 'NOMINAL';
    const pct = Math.max(0.08, Math.min(1, totGb > 0 ? usedGb / totGb : 0.35));

    const sbEl = document.getElementById(TELEM_ID);
    if (sbEl && d) {
      const ramEl = sbEl.querySelector('[data-jt="ram"]');
      const barEl = sbEl.querySelector('.agy-jst-bar > i');
      const modeEl = sbEl.querySelector('[data-jt="mode"]');
      if (ramEl) ramEl.textContent = `${usedGb.toFixed(1)} / ${totGb.toFixed(0)} GB`;
      if (barEl) barEl.style.transform = `scaleX(${pct.toFixed(3)})`;
      if (modeEl) modeEl.textContent = getState().jarvisBackdrop ? '3D WORKER' : '4K VIDEO';
    }
    const deck = document.getElementById(DECK_ID);
    if (deck) {
      const sysVal = deck.querySelector('[data-jhd="sys-v"]');
      const sysSub = deck.querySelector('[data-jhd="sys-sub"]');
      const portVal = deck.querySelector('[data-jhd="port-v"]');
      if (sysVal && d) sysVal.textContent = `CPU ${cpuTxt} · RAM ${usedGb.toFixed(1)}/${totGb.toFixed(0)} GB`;
      if (sysSub && d) sysSub.textContent = `THERMAL ${therm} · DAEMON ${Math.round((d.daemonRamKb || 3000) / 1024 * 10) / 10} MB`;
      if (portVal && lastPortsCount !== null) portVal.textContent = `${lastPortsCount} ACTIVE LISTENER${lastPortsCount === 1 ? '' : 'S'}`;
    }
  }

  function refreshTelemetryAndPorts() {
    if (document.hidden || window.__AGY_WIN_BLURRED__) return;
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base) return;
    const hdrs = {};
    if (window.__AGY_MEDIA_TOKEN__) hdrs['X-Agy-Token'] = String(window.__AGY_MEDIA_TOKEN__);
    fetch(`${base}/sys_telemetry`, { headers: hdrs })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        lastTelemData = d;
        applyTelemetryDom();
      })
      .catch(() => {});
    const deck = document.getElementById(DECK_ID);
    if (deck && !deck.classList.contains('agy-jhd-hidden')) {
      fetch(`${base}/local_ports`, { headers: hdrs })
        .then((r) => (r.ok ? r.json() : null))
        .then((p) => {
          if (p && Array.isArray(p.ports)) {
            lastPortsCount = p.ports.length;
            applyTelemetryDom();
          }
        })
        .catch(() => {});
    }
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
        <div class="agy-jst-row"><span class="agy-jst-accent">J.A.R.V.I.S. CORE</span><span data-jt="mode">${st.jarvisBackdrop ? '3D WORKER' : '4K VIDEO'}</span></div>
        <div class="agy-jst-bar"><i></i></div>
        <div class="agy-jst-row"><span>MEM · M1 PRO</span><span data-jt="ram">-- / 32 GB</span></div>
      `;
      el.addEventListener('click', () => {
        if (typeof openQuickPalette === 'function') openQuickPalette();
      });
      sb.appendChild(el);
      refreshTelemetryAndPorts();
    } else {
      applyTelemetryDom();
    }
  }

  function mountHomeCommandDeck(shell, st) {
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    const hasMsgs = Boolean(shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]'));
    let deck = document.getElementById(DECK_ID);
    if (!deck || deck.parentElement !== mainBody) {
      if (deck) deck.remove();
      deck = document.createElement('div');
      deck.id = DECK_ID;
      deck.innerHTML = `
        <div class="agy-jhd-card" data-jhd-act="palette" style="cursor:pointer;">
          <div class="agy-jhd-k"><span>M1 PRO TELEMETRY</span><span>LIVE</span></div>
          <div class="agy-jhd-v" data-jhd="sys-v">Calibrating sensors...</div>
          <div class="agy-jhd-sub" data-jhd="sys-sub">RUST ZERO-COPY · 120HZ</div>
        </div>
        <div class="agy-jhd-card" data-jhd-act="palette" style="cursor:pointer;">
          <div class="agy-jhd-k"><span>NETWORK // PORTS</span><span>LOCAL</span></div>
          <div class="agy-jhd-v" data-jhd="port-v">Scanning loopback...</div>
          <div class="agy-jhd-sub">CDP LOCKED · AUTH ENFORCED</div>
        </div>
        <div class="agy-jhd-card">
          <div class="agy-jhd-k"><span>QUICK PROTOCOL</span><span data-jhd="skin-code">MK-VII</span></div>
          <div class="agy-jhd-btns">
            <button type="button" class="agy-jhd-btn" data-jhd-btn="skin">◈ Đổi Skin</button>
            <button type="button" class="agy-jhd-btn" data-jhd-btn="bg">${st.jarvisBackdrop ? '3D Core' : '4K Video'}</button>
            <button type="button" class="agy-jhd-btn" data-jhd-btn="cmd">⌃⌥K</button>
          </div>
        </div>
      `;
      deck.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('[data-jhd-btn]') : null;
        if (btn) {
          e.stopPropagation();
          const act = btn.dataset.jhdBtn;
          if (act === 'skin') {
            const order = ['mark7', 'malibu', 'mark85', 'crimson'];
            const cur = getState().jarvisStyle || 'mark7';
            const next = order[(order.indexOf(cur) + 1) % order.length];
            playFuiSfx('skin');
            applyTheme({ jarvisStyle: next });
          } else if (act === 'bg') {
            playFuiSfx('skin');
            applyTheme({ jarvisBackdrop: !getState().jarvisBackdrop });
          } else if (act === 'cmd' && typeof openQuickPalette === 'function') {
            openQuickPalette();
          }
          return;
        }
        const card = e.target && e.target.closest ? e.target.closest('[data-jhd-act="palette"]') : null;
        if (card && typeof openQuickPalette === 'function') openQuickPalette();
      });
      mainBody.appendChild(deck);
      refreshTelemetryAndPorts();
    }
    deck.classList.toggle('agy-jhd-hidden', hasMsgs);
    const codeEl = deck.querySelector('[data-jhd="skin-code"]');
    if (codeEl) codeEl.textContent = getSkin(st).code;
    const bgBtn = deck.querySelector('[data-jhd-btn="bg"]');
    if (bgBtn) bgBtn.textContent = st.jarvisBackdrop ? '3D Core' : '4K Video';
    applyTelemetryDom();
  }

  function syncJarvis() {
    const st = getState();
    if (!st.jarvisMode) {
      cleanup();
      return;
    }
    if (!bootedSfxPlayed) {
      bootedSfxPlayed = true;
      playFuiSfx('toggle');
    }
    ensureJarvisCss();
    const shell = findActiveShell();
    if (!shell) return;
    mountBackdropCanvas(shell, st);
    mountHudFrame(shell, st);
    mountComposerCore(shell, st);
    mountSidebarTelemetry(shell, st);
    mountHomeCommandDeck(shell, st);
    postWorkerState();
    syncAudioPump();
  }

  function cleanup() {
    if (telemTimer) { clearInterval(telemTimer); telemTimer = 0; }
    if (doneFlashTimer) { clearTimeout(doneFlashTimer); doneFlashTimer = 0; }
    try { ac.abort(); } catch (e) {}
    destroyWorkerCanvas();
    [STYLE_ID, FRAME_ID, CORE_ID, TELEM_ID, DECK_ID].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.remove();
    });
    window.__AGY_JARVIS_SYNC__ = null;
    window.__AGY_JARVIS_CLEANUP__ = null;
  }

  window.addEventListener('pointermove', (e) => {
    if (!worker || document.hidden) return;
    const now = performance.now();
    if (now - lastPtrTs < 28) return;
    lastPtrTs = now;
    worker.postMessage({
      type: 'ptr',
      mx: (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2,
      my: (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2,
    });
  }, { passive: true, signal: ac.signal });
  window.addEventListener('resize', syncWorkerResize, { passive: true, signal: ac.signal });
  window.addEventListener('focus', () => { postWorkerState(); syncAudioPump(); }, { signal: ac.signal });
  window.addEventListener('blur', () => { postWorkerState(); syncAudioPump(); }, { signal: ac.signal });
  document.addEventListener('visibilitychange', () => { postWorkerState(); syncAudioPump(); }, { signal: ac.signal });

  telemTimer = setInterval(refreshTelemetryAndPorts, 9000);

  window.__AGY_JARVIS_SYNC__ = syncJarvis;
  window.__AGY_JARVIS_CLEANUP__ = cleanup;
  syncJarvis();
};
