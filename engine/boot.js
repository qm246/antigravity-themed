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
    setBootBgPaused,
  } = ctx;

  // J10: Curated 6 Vivid Tri-Color Stark Signature Palettes
  const JARVIS_SKINS = {
    malibu: { primary: '#00e5ff', sec: '#ffb800', code: 'MALIBU', title: 'JP-2 · MALIBU ARC PALLADIUM' },
    mark85: { primary: '#3898ff', sec: '#ff9f0a', code: 'MK-85', title: 'JP-3 · MK-85 NANO TITANIUM' },
    friday: { primary: '#2584ff', sec: '#00e8c6', code: 'FRIDAY', title: 'JP-5 · F.R.I.D.A.Y. QUANTUM SAPPHIRE' },
    bifrost: { primary: '#ffba12', sec: '#0ec4ff', code: 'BIFROST', title: 'JP-6 · STARK BIFROST PRISM' },
    kimoyo: { primary: '#18c6ff', sec: '#b06cff', code: 'KIMOYO', title: 'JP-7 · WAKANDA KIMOYO HOLO' },
    tungsten: { primary: '#f5b812', sec: '#38c4ff', code: 'TUNGSTEN', title: 'JP-8 · ORBITAL STEALTH TUNGSTEN' },
  };

  function pickJarvisVoiceSpec() {
    const h = new Date().getHours();
    if (h < 5 || h >= 23) {
      return {
        asset: 'assets/jarvis-voice-night.m4a',
        line: 'Working late again, Sir? All systems calibrated and standing by.',
        sub: 'Late-night protocol active — all Arc cells at 100%.'
      };
    }
    if (h < 12) {
      return {
        asset: 'assets/jarvis-voice-morning.m4a',
        line: 'Good morning, Sir. All systems are online. J.A.R.V.I.S. is at your service.',
        sub: 'Good morning, Sir — tactical HUD & neural core standing by.'
      };
    }
    if (h < 18) {
      return {
        asset: 'assets/jarvis-voice-afternoon.m4a',
        line: 'Good afternoon, Sir. Diagnostics nominal. J.A.R.V.I.S. online and ready.',
        sub: 'All suit diagnostics nominal — ready at your command, Sir.'
      };
    }
    return {
      asset: 'assets/jarvis-voice-evening.m4a',
      line: 'Good evening, Sir. All systems online. Welcome back.',
      sub: 'Evening protocol engaged — Metal WebGL2 & telemetry online.'
    };
  }

  function pickNormalSubline() {
    const h = new Date().getHours();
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

  // Dedicated OffscreenCanvas 2D Worker: renders IN-2 & IJ-2 Pro + live voice waveform halo at locked 120Hz off main thread
  function bootWorkerMain() {
    let canvas = null, ctx2d = null;
    let W = 1280, H = 800, dpr = 1.25;
    let cx = 640, cy = 360;
    let isJarvis = false;
    let p1Rgba = 'rgba(245,158,11,', p2Rgba = 'rgba(56,189,248,';
    let p1Solid = 'rgba(245,158,11,1)', p2Solid = 'rgba(56,189,248,1)';
    let vSec = 2.4;
    let startTs = 0, rafId = 0, running = false;
    let voiceLvl = 0, smoothVoice = 0;
    let arcsEnabled = true;
    const introBolts = [];
    let nextArcAt = 0.52, didS3 = false;

    const N_SEGS_1 = [[0, 1.9, 1], [2.4, 4.4, 0.72], [4.9, 6.0, 0.85]];
    const N_SEGS_2 = [[0.2, 2.3, 0.9], [3.2, 5.4, 0.82]];
    const J_SEGS_1 = [[0, 1.85, 1], [2.35, 4.15, 0.72], [4.65, 5.95, 0.9]];
    const J_SEGS_2 = [[0.15, 2.2, 0.92], [2.8, 4.9, 0.86]];
    const J_SEGS_3 = [[0, 1.4, 0.9], [1.9, 3.2, 0.9], [3.8, 5.4, 0.9]];

    let sprP1 = null, sprP2 = null, sprW = null, haloSpr = null;
    let parts = [];
    let logoX = null, logoY = null, fX = null, fY = null, bX = null, bY = null, nLogo = 0;
    const synX = new Float32Array(28), synY = new Float32Array(28);

    function makeSprite(rgbaPrefix, size) {
      const oc = new OffscreenCanvas(size, size);
      const g = oc.getContext('2d');
      const half = size * 0.5;
      const rg = g.createRadialGradient(half, half, 0, half, half, half);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.28, rgbaPrefix + '0.92)');
      rg.addColorStop(0.62, rgbaPrefix + '0.26)');
      rg.addColorStop(1, rgbaPrefix + '0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, size, size);
      return oc;
    }

    function makeHalo(rgbaPrefix, p2Prefix) {
      const oc = new OffscreenCanvas(288, 288);
      const g = oc.getContext('2d');
      const rg = g.createRadialGradient(144, 144, 34, 144, 144, 144);
      rg.addColorStop(0, rgbaPrefix + '0.16)');
      rg.addColorStop(0.38, p2Prefix + '0.11)');
      rg.addColorStop(0.75, rgbaPrefix + '0.03)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 288, 288);
      return oc;
    }

    function initGeometry() {
      sprP1 = makeSprite(p1Rgba, 32);
      sprP2 = makeSprite(p2Rgba, 32);
      sprW = makeSprite('rgba(248,250,252,', 28);
      haloSpr = makeHalo(p1Rgba, p2Rgba);

      const evalC = (p0, p1, p2, p3, u) => {
        const m = 1 - u, m2 = m * m, u2 = u * u;
        return [
          m2 * m * p0[0] + 3 * m2 * u * p1[0] + 3 * m * u2 * p2[0] + u2 * u * p3[0],
          m2 * m * p0[1] + 3 * m2 * u * p1[1] + 3 * m * u2 * p2[1] + u2 * u * p3[1],
        ];
      };
      const bP0 = [144.248, 149.062], bP1 = [152.685, 140.625], bP2 = [89.8727, 28.125];
      const bP3 = [27.0602, 140.625], bP4 = [35.4977, 149.062], bP5 = [89.8727, 94.6875];
      const bSegs = [
        [bP0, [151.748, 154.688], [162.998, 150.938], bP1, 6],
        [bP1, [121.748, 110.625], [128.31, 28.125], bP2, 14],
        [bP2, [51.4352, 28.125], [57.9977, 110.625], bP3, 14],
        [bP3, [15.8102, 151.875], [27.9977, 154.688], bP4, 6],
        [bP4, [64.5602, 129.375], [62.6852, 94.6875], bP5, 14],
        [bP5, [117.06, 94.6875], [115.185, 129.375], bP0, 14],
      ];
      const lx = [], ly = [];
      for (let s = 0; s < bSegs.length; s++) {
        const sg = bSegs[s];
        for (let k = 0; k < sg[4]; k++) {
          const pt = evalC(sg[0], sg[1], sg[2], sg[3], k / sg[4]);
          lx.push((pt[0] - 89.8727) / 62);
          ly.push((pt[1] - 90) / 62);
        }
      }
      nLogo = lx.length;
      logoX = new Float32Array(lx);
      logoY = new Float32Array(ly);
      fX = new Float32Array(nLogo);
      fY = new Float32Array(nLogo);
      bX = new Float32Array(nLogo);
      bY = new Float32Array(nLogo);

      const pCount = isJarvis ? 144 : 44;
      parts = new Array(pCount);
      for (let i = 0; i < pCount; i++) {
        parts[i] = {
          a: (i / pCount) * Math.PI * 2 * 6,
          r: 0.32 + (i / pCount) * 1.48,
          z: ((i * 37) % 100) / 50 - 1,
          sp: 0.45 + ((i * 19) % 100) / 110,
          sz: 4.5 + ((i * 23) % 100) / 16,
          ph: (i * 0.73) % 6.28,
          spr: isJarvis ? (i % 3 !== 0 ? sprP1 : sprP2) : (i % 3 === 0 ? sprW : sprP1),
        };
      }
    }

    function drawRing(rad, tx, tz, sp, segs, solidCol, lw, alpha, ticks, beads, beadSpr) {
      const cX = Math.cos(tx), sX = Math.sin(tx), cZ = Math.cos(tz), sZ = Math.sin(tz);
      const invR = 1 / Math.max(1, rad);
      ctx2d.lineCap = 'round';
      ctx2d.lineWidth = lw;
      ctx2d.strokeStyle = solidCol;
      for (let si = 0; si < segs.length; si++) {
        const sg = segs[si];
        const a0 = sp + sg[0], a1 = sp + sg[1];
        const stp = Math.max(14, Math.ceil(Math.abs(a1 - a0) * 14));
        ctx2d.beginPath();
        for (let i = 0; i <= stp; i++) {
          const a = a0 + (a1 - a0) * (i / stp);
          const x0 = Math.cos(a) * rad, y0 = Math.sin(a) * rad;
          const y1 = y0 * cX, z1 = y0 * sX;
          const p = 3.5 / (3.5 + z1 * invR * 0.55);
          const px = cx + (x0 * cZ - y1 * sZ) * p, py = cy + (x0 * sZ + y1 * cZ) * p;
          if (i === 0) ctx2d.moveTo(px, py); else ctx2d.lineTo(px, py);
        }
        ctx2d.globalAlpha = Math.max(0, Math.min(1, alpha * (sg[2] || 1)));
        ctx2d.stroke();
      }
      if (ticks > 0) {
        ctx2d.beginPath();
        for (let i = 0; i < ticks; i++) {
          const a = sp + (i / ticks) * Math.PI * 2;
          const rm = (i % 6 === 0) ? 0.94 : 0.975;
          const ca = Math.cos(a), sa = Math.sin(a);
          const x1 = ca * rad * rm, y01 = sa * rad * rm, y11 = y01 * cX, z11 = y01 * sX;
          const p1 = 3.5 / (3.5 + z11 * invR * 0.55);
          const x2 = ca * rad, y02 = sa * rad, y12 = y02 * cX, z12 = y02 * sX;
          const p2 = 3.5 / (3.5 + z12 * invR * 0.55);
          ctx2d.moveTo(cx + (x1 * cZ - y11 * sZ) * p1, cy + (x1 * sZ + y11 * cZ) * p1);
          ctx2d.lineTo(cx + (x2 * cZ - y12 * sZ) * p2, cy + (x2 * sZ + y12 * cZ) * p2);
        }
        ctx2d.globalAlpha = Math.max(0, Math.min(1, alpha * 0.48));
        ctx2d.lineWidth = Math.max(0.75, lw * 0.65);
        ctx2d.stroke();
      }
      ctx2d.globalAlpha = 1;
      if (beads > 0 && beadSpr) {
        for (let b = 0; b < beads; b++) {
          const a = sp * 1.3 + (b / beads) * Math.PI * 2;
          const x0 = Math.cos(a) * rad, y0 = Math.sin(a) * rad;
          const y1 = y0 * cX, z1 = y0 * sX;
          const p = 3.5 / (3.5 + z1 * invR * 0.55);
          ctx2d.drawImage(beadSpr, cx + (x0 * cZ - y1 * sZ) * p - 10, cy + (x0 * sZ + y1 * cZ) * p - 10, 20, 20);
        }
      }
    }

    function smoothChaikinWeighted(pts, w = 0.80) {
      if (pts.length < 3) return pts;
      const iw = 1.0 - w;
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        out.push([a[0] * w + b[0] * iw, a[1] * w + b[1] * iw]);
        out.push([a[0] * iw + b[0] * w, a[1] * iw + b[1] * w]);
      }
      out.push(pts[pts.length - 1]);
      return out;
    }

    function buildKineticBoltPoints(x0, y0, x1, y1, jitter, depth, bendX = 0, bendY = 0) {
      const mx = (x0 + x1) * 0.5 + bendX, my = (y0 + y1) * 0.5 + bendY;
      let pts = [[x0, y0], [mx, my], [x1, y1]];
      let amp = jitter * 0.56;
      for (let d = 0; d < depth; d++) {
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.hypot(dx, dy) || 1;
          const nx = -dy / ln, ny = dx / ln;
          const r = (Math.random() - 0.5) * 2.0;
          const shaped = Math.sign(r) * Math.pow(Math.abs(r), 0.74);
          next.push([(a[0] + b[0]) * 0.5 + nx * shaped * amp, (a[1] + b[1]) * 0.5 + ny * shaped * amp]);
          next.push(b);
        }
        pts = next;
        amp *= 0.48;
      }
      return smoothChaikinWeighted(pts, 0.80);
    }

    function boltEnvelope(age) {
      if (age < 0.12) {
        const p = age / 0.12;
        return { tipU: Math.max(0.08, 1.0 - Math.pow(1.0 - p, 2.2)), alpha: 0.78 + p * 0.35, wBoost: 0.88 + p * 0.20 };
      }
      if (age < 0.24) {
        const p = (age - 0.12) / 0.12;
        return { tipU: 1.0, alpha: 1.42 - p * 0.20, wBoost: 1.22 - p * 0.11 };
      }
      if (age < 0.31) return { tipU: 1.0, alpha: 0.28, wBoost: 0.82 };
      if (age < 0.45) {
        const p = (age - 0.31) / 0.14;
        return { tipU: 1.0, alpha: 1.08 - p * 0.24, wBoost: 1.06 - p * 0.08 };
      }
      const tail = Math.max(0, (age - 0.45) / 0.55);
      return { tipU: 1.0, alpha: Math.max(0, 0.84 * Math.exp(-tail * 3.8)), wBoost: Math.max(0.58, 1.0 - tail * 0.40) };
    }

    function projectGimbalPt(rad, tx, tz, a) {
      const cX = Math.cos(tx), sX = Math.sin(tx), cZ = Math.cos(tz), sZ = Math.sin(tz);
      const invR = 1 / Math.max(1, rad);
      const x0 = Math.cos(a) * rad, y0 = Math.sin(a) * rad;
      const y1 = y0 * cX, z1 = y0 * sX;
      const p = 3.5 / (3.5 + z1 * invR * 0.55);
      return [cx + (x0 * cZ - y1 * sZ) * p, cy + (x0 * sZ + y1 * cZ) * p];
    }

    function spawnIntroBolt(now, x0, y0, x1, y1, durMs, widthPx, jitterPx, forks, bendX, bendY, alphaMul = 0.92, colType = 0) {
      if (introBolts.length >= 10) introBolts.shift();
      const pts = buildKineticBoltPoints(x0, y0, x1, y1, jitterPx, 3, bendX, bendY);
      const branches = [{ pts, w: widthPx, minU: 0, aMul: alphaMul, col: colType }];
      for (let f = 0; f < forks; f++) {
        const idx = Math.min(pts.length - 2, Math.max(2, Math.floor((0.24 + f * 0.28 + Math.random() * 0.14) * pts.length)));
        const a = pts[idx], b = pts[idx + 1];
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (0.42 + Math.random() * 0.34) * (f % 2 ? -1 : 1);
        const fLen = (0.28 + Math.random() * 0.26) * Math.hypot(x1 - x0, y1 - y0);
        const tPts = buildKineticBoltPoints(a[0], a[1], a[0] + Math.cos(ang) * fLen, a[1] + Math.sin(ang) * fLen, jitterPx * 0.38, 2, 0, 0);
        branches.push({ pts: tPts, w: widthPx * 0.54, minU: idx / pts.length, aMul: alphaMul * 0.72, col: 1 - colType });
      }
      introBolts.push({ born: now, dur: durMs, branches });
    }

    function strokeTaperedSubpath(pts, startIdx, endIdx, lw, strokeCol, alpha) {
      if (endIdx <= startIdx || alpha <= 0.01) return;
      ctx2d.beginPath();
      ctx2d.moveTo(pts[startIdx][0], pts[startIdx][1]);
      for (let i = startIdx + 1; i <= endIdx; i++) ctx2d.lineTo(pts[i][0], pts[i][1]);
      ctx2d.strokeStyle = strokeCol;
      ctx2d.lineWidth = lw;
      ctx2d.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx2d.stroke();
    }

    function drawIntroBolts(tSec, now) {
      if (!introBolts.length) return;
      ctx2d.lineCap = 'round';
      ctx2d.lineJoin = 'round';
      for (let p = introBolts.length - 1; p >= 0; p--) {
        const b = introBolts[p];
        const age = (now - b.born) / b.dur;
        if (age >= 1.0) { introBolts.splice(p, 1); continue; }
        const env = boltEnvelope(age);
        const shimmer = 0.88 + 0.12 * Math.sin(tSec * 44.0 + p * 2.1);
        for (let bi = 0; bi < b.branches.length; bi++) {
          const br = b.branches[bi];
          if (env.tipU < br.minU) continue;
          const locP = Math.min(1.0, (env.tipU - br.minU) / Math.max(0.05, 1.0 - br.minU));
          const endIdx = Math.max(1, Math.floor((br.pts.length - 1) * locP));
          const baseA = Math.min(1.0, env.alpha * br.aMul * shimmer);
          const col = br.col === 0 ? p1Solid : p2Solid;
          const w0 = br.w * env.wBoost;
          const s1 = Math.max(1, Math.floor(endIdx * 0.28));
          const s2 = Math.max(s1, Math.floor(endIdx * 0.68));
          // Pass 1: Wide outer mist glow
          const pw1 = w0 * 5.2, a1 = baseA * 0.18;
          strokeTaperedSubpath(br.pts, 0, s1, pw1 * 1.15, col, a1);
          strokeTaperedSubpath(br.pts, s1, s2, pw1 * 0.88, col, a1 * 0.94);
          strokeTaperedSubpath(br.pts, s2, endIdx, Math.max(0.65, pw1 * 0.56), col, a1 * 0.82);
          // Pass 2: Mid vivid plasma sheath
          const pw2 = w0 * 2.3, a2 = baseA * 0.42;
          strokeTaperedSubpath(br.pts, 0, s1, pw2 * 1.15, col, a2);
          strokeTaperedSubpath(br.pts, s1, s2, pw2 * 0.88, col, a2 * 0.94);
          strokeTaperedSubpath(br.pts, s2, endIdx, Math.max(0.65, pw2 * 0.56), col, a2 * 0.82);
          // Pass 3: White-hot filament core
          const pw3 = w0 * 0.88, a3 = baseA * 0.96;
          strokeTaperedSubpath(br.pts, 0, s1, pw3 * 1.15, '#ffffff', a3);
          strokeTaperedSubpath(br.pts, s1, s2, pw3 * 0.88, '#ffffff', a3 * 0.94);
          strokeTaperedSubpath(br.pts, s2, endIdx, Math.max(0.65, pw3 * 0.56), '#ffffff', a3 * 0.82);
        }
      }
      ctx2d.globalAlpha = 1;
    }

    function scheduleRimConduitBolts(t, now, rApp) {
      if (!arcsEnabled) return;
      const tx1 = 0.92 + Math.sin(t * 0.5) * 0.08;
      const tx2 = -0.78 + Math.cos(t * 0.6) * 0.08;
      const e = 1 - Math.pow(1 - rApp, 3);
      if (t >= 0.45 && t < (vSec - 0.15) && t >= nextArcAt) {
        nextArcAt = t + 0.56 + Math.random() * 0.42;
        const topBand = Math.random() < 0.5;
        const edgeAng = topBand
          ? (-Math.PI * 0.72 + Math.random() * Math.PI * 0.44)
          : (Math.PI * 0.28 + Math.random() * Math.PI * 0.44);
        const rimRx = Math.min(W * 0.28, 360), rimRy = Math.min(H * 0.40, 290);
        const x0 = cx + Math.cos(edgeAng) * rimRx, y0 = cy + Math.sin(edgeAng) * rimRy;
        const [tx, ty] = projectGimbalPt(Math.max(90, 166 * e), tx1, 0.28, edgeAng + (Math.random() - 0.5) * 0.5);
        spawnIntroBolt(now, x0, y0, tx, ty, 285, 1.35, 24, 1, -(ty - y0) * 0.12, (tx - x0) * 0.12, 0.84, Math.random() < 0.3 ? 1 : 0);
        const pan = Math.max(-0.62, Math.min(0.62, Math.cos(edgeAng) * 0.52));
        self.postMessage({ type: 'bootArcSfx', kind: 'rim', pan });
      }
      if (t >= vSec && !didS3) {
        didS3 = true;
        const angles = [-Math.PI * 0.56, Math.PI * 0.28, Math.PI * 0.76];
        for (let i = 0; i < angles.length; i++) {
          const a = angles[i];
          const rOut = 290, x0 = cx + Math.cos(a) * rOut, y0 = cy + Math.sin(a) * rOut * 0.86;
          const [tx, ty] = projectGimbalPt(108, tx2, -0.42, a + 0.2);
          spawnIntroBolt(now, x0, y0, tx, ty, 380, 1.65, 26, 1, -(ty - y0) * 0.14, (tx - x0) * 0.14, 0.98, i === 1 ? 1 : 0);
        }
        self.postMessage({ type: 'bootArcSfx', kind: 'converge', pan: 0 });
      }
    }

    function frame(now) {
      if (!running || !ctx2d) return;
      const t = (now - startTs) * 0.001;
      const verT = Math.max(0, t - vSec);
      smoothVoice += (voiceLvl - smoothVoice) * 0.28;
      voiceLvl *= 0.90;

      ctx2d.globalCompositeOperation = 'source-over';
      ctx2d.globalAlpha = 1;
      ctx2d.clearRect(0, 0, W, H);
      ctx2d.globalCompositeOperation = 'lighter';

      if (!isJarvis) {
        const ringApp = Math.min(1, t / 0.72);
        const haloS = 248 + ringApp * 64 + Math.sin(t * 2.2) * 8;
        ctx2d.globalAlpha = 0.72 * ringApp;
        ctx2d.drawImage(haloSpr, cx - haloS * 0.5, cy - haloS * 0.5, haloS, haloS);
        ctx2d.globalAlpha = 1;

        for (let i = 0; i < parts.length; i++) {
          const pt = parts[i];
          const ang = pt.a + t * pt.sp * 0.22;
          const dist = 122 + pt.r * 98 + Math.sin(t * 1.1 + pt.ph) * 8;
          const px = cx + Math.cos(ang) * dist;
          const py = cy + Math.sin(ang) * dist * 0.84;
          const al = (0.28 + 0.42 * (0.5 + 0.5 * Math.sin(t * 2.1 + pt.ph))) * ringApp;
          const ds = pt.sz * 2.3;
          ctx2d.globalAlpha = al;
          ctx2d.drawImage(pt.spr, px - ds * 0.5, py - ds * 0.5, ds, ds);
        }
        ctx2d.globalAlpha = 1;

        drawRing(132 * (0.86 + 0.14 * ringApp), 0.16, 0.06, t * 0.32, N_SEGS_1, p1Solid, 1.4, 0.56 * ringApp, 72, 2, sprP1);
        drawRing(104 * (0.88 + 0.12 * ringApp), -0.34, 0.24, -t * 0.46, N_SEGS_2, p2Solid, 1.2, 0.46 * ringApp, 36, 2, sprP2);

        const r1 = 152 + Math.sin(t * 1.8) * 5;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r1, -Math.PI * 0.5 + t * 0.35, -Math.PI * 0.5 + t * 0.35 + Math.min(1, t / vSec) * Math.PI * 2);
        ctx2d.strokeStyle = p2Solid;
        ctx2d.globalAlpha = Math.max(0, Math.min(1, 0.48 * ringApp));
        ctx2d.lineWidth = 1.6;
        ctx2d.stroke();

        if (verT > 0 && verT < 1.05) {
          const wf = verT / 1.05;
          ctx2d.strokeStyle = p2Solid;
          ctx2d.globalAlpha = Math.max(0, Math.min(1, (1 - wf) * 0.65));
          ctx2d.lineWidth = 2.0 * (1 - wf * 0.6);
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, 86 + wf * 145, 0, Math.PI * 2);
          ctx2d.stroke();
        }
      } else {
        const gather = Math.min(1, Math.max(0, (t - 0.16) / 1.15));
        const gEase = 1 - Math.pow(1 - gather, 3);
        const haloS = 290 + gEase * 96 + smoothVoice * 72;
        ctx2d.globalAlpha = (0.70 + smoothVoice * 0.30) * gEase;
        ctx2d.drawImage(haloSpr, cx - haloS * 0.5, cy - haloS * 0.5, haloS, haloS);
        ctx2d.globalAlpha = 1;

        let synCount = 0;
        const maxSyn = 28;
        for (let i = 0; i < parts.length; i++) {
          const pt = parts[i];
          const swirl = pt.a + t * pt.sp * (0.45 + gEase * 0.72) + (1 - gEase) * 2.1;
          const baseRad = (1 - gEase) * (270 + pt.r * 135) + gEase * (70 + (pt.r % 0.85) * 148 + smoothVoice * 18);
          const x3 = Math.cos(swirl) * baseRad;
          const y3 = Math.sin(swirl) * baseRad * 0.64;
          const z3 = Math.sin(swirl * 1.4 + t * 0.8) * baseRad * 0.44 + pt.z * 32;
          const persp = 460 / (460 + z3);
          const sx = cx + x3 * persp;
          const sy = cy + y3 * persp;
          const al = Math.min(0.92, (0.34 + 0.56 * persp) * Math.min(1, t / 0.28));
          const ds = pt.sz * persp * 2.2;
          ctx2d.globalAlpha = al;
          ctx2d.drawImage(pt.spr, sx - ds * 0.5, sy - ds * 0.5, ds, ds);
          if (i < maxSyn && gEase > 0.25) {
            synX[synCount] = sx;
            synY[synCount] = sy;
            synCount += 1;
          }
        }
        ctx2d.globalAlpha = 1;

        if (synCount > 2) {
          ctx2d.beginPath();
          for (let i = 0; i < synCount; i++) {
            const x1 = synX[i], y1 = synY[i];
            for (let j = i + 1; j < synCount; j++) {
              const dx = x1 - synX[j], dy = y1 - synY[j];
              const d2 = dx * dx + dy * dy;
              if (d2 < 7800) {
                ctx2d.moveTo(x1, y1);
                ctx2d.lineTo(synX[j], synY[j]);
              }
            }
          }
          ctx2d.strokeStyle = p2Solid;
          ctx2d.globalAlpha = Math.max(0, Math.min(1, 0.20 * gEase + smoothVoice * 0.18));
          ctx2d.lineWidth = 0.85;
          ctx2d.stroke();
          ctx2d.globalAlpha = 1;
        }

        const rApp = Math.min(1, Math.max(0, (t - 0.34) / 0.92));
        if (rApp > 0.01) {
          const e = 1 - Math.pow(1 - rApp, 3);
          const vBoost = 1 + smoothVoice * 0.08;
          drawRing(166 * e * vBoost, 0.92 + Math.sin(t * 0.5) * 0.08, 0.28, t * 0.52, J_SEGS_1, p1Solid, 1.7, 0.76 * e, 72, 3, sprP1);
          drawRing(136 * e * vBoost, -0.78 + Math.cos(t * 0.6) * 0.08, -0.42, -t * 0.68, J_SEGS_2, p2Solid, 1.4, 0.72 * e, 48, 2, sprP2);
          drawRing(106 * e, 0.56, 0.66, t * 0.92, J_SEGS_3, p1Solid, 1.25, 0.68 * e, 24, 2, sprP1);

          // Live J.A.R.V.I.S. Voice-Reactive Radial Waveform Ring!
          const vSegs = 64;
          const baseVr = 84 * e;
          ctx2d.beginPath();
          for (let i = 0; i <= vSegs; i++) {
            const a = (i / vSegs) * Math.PI * 2;
            const mod = Math.sin(a * 6 + t * 9.5) * 0.45 + Math.cos(a * 11 - t * 13.0) * 0.35 + Math.sin(a * 17 + t * 6.0) * 0.20;
            const rr = baseVr + (2.5 + smoothVoice * 26.0) * (0.55 + 0.45 * mod);
            const vx = cx + Math.cos(a) * rr;
            const vy = cy + Math.sin(a) * rr;
            if (i === 0) ctx2d.moveTo(vx, vy); else ctx2d.lineTo(vx, vy);
          }
          ctx2d.closePath();
          ctx2d.strokeStyle = p2Solid;
          ctx2d.globalAlpha = Math.max(0, Math.min(1, 0.28 + smoothVoice * 0.66));
          ctx2d.lineWidth = 1.3 + smoothVoice * 1.4;
          ctx2d.stroke();
        }

        const lApp = Math.min(1, Math.max(0, (t - 0.58) / 0.82));
        if (lApp > 0.01) {
          const rotY = (1 - lApp) * 1.55 + t * 0.68;
          const rotX = 0.20 + Math.sin(t * 0.75) * 0.09;
          const sc = (54 + smoothVoice * 5.5) * (0.72 + 0.28 * lApp);
          const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);
          for (let i = 0; i < nLogo; i++) {
            const x = logoX[i], y = logoY[i];
            const rxF = x * cY + 0.14 * sY, rzF = -x * sY + 0.14 * cY;
            const ryF = y * cX - rzF * sX, rz2F = y * sX + rzF * cX;
            const pF = 3.2 / (3.2 + rz2F * 0.55);
            fX[i] = cx + rxF * sc * pF; fY[i] = cy + ryF * sc * pF;

            const rxB = x * cY - 0.14 * sY, rzB = -x * sY - 0.14 * cY;
            const ryB = y * cX - rzB * sX, rz2B = y * sX + rzB * cX;
            const pB = 3.2 / (3.2 + rz2B * 0.55);
            bX[i] = cx + rxB * sc * pB; bY[i] = cy + ryB * sc * pB;
          }

          ctx2d.beginPath();
          for (let i = 0; i < nLogo; i++) {
            if (i === 0) ctx2d.moveTo(bX[i], bY[i]); else ctx2d.lineTo(bX[i], bY[i]);
          }
          ctx2d.closePath();
          for (let i = 0; i < nLogo; i += 6) {
            ctx2d.moveTo(fX[i], fY[i]);
            ctx2d.lineTo(bX[i], bY[i]);
          }
          ctx2d.strokeStyle = p2Solid;
          ctx2d.globalAlpha = Math.max(0, Math.min(1, 0.40 * lApp));
          ctx2d.lineWidth = 1.6;
          ctx2d.stroke();

          ctx2d.beginPath();
          for (let i = 0; i < nLogo; i++) {
            if (i === 0) ctx2d.moveTo(fX[i], fY[i]); else ctx2d.lineTo(fX[i], fY[i]);
          }
          ctx2d.closePath();
          ctx2d.fillStyle = p1Solid;
          ctx2d.globalAlpha = Math.max(0, Math.min(1, (0.16 + smoothVoice * 0.12) * lApp));
          ctx2d.fill();
          ctx2d.strokeStyle = p1Solid;
          ctx2d.lineWidth = 9.5;
          ctx2d.stroke();
          ctx2d.globalAlpha = Math.max(0, Math.min(1, (0.44 + smoothVoice * 0.24) * lApp));
          ctx2d.lineWidth = 4.6;
          ctx2d.stroke();
          ctx2d.strokeStyle = '#ffffff';
          ctx2d.globalAlpha = Math.max(0, Math.min(1, 0.94 * lApp));
          ctx2d.lineWidth = 1.7;
          ctx2d.stroke();
        }

        if (verT > 0 && verT < 1.25) {
          const wf = verT / 1.25;
          ctx2d.strokeStyle = p1Solid;
          ctx2d.globalAlpha = Math.max(0, Math.min(1, (1 - wf) * 0.82));
          ctx2d.lineWidth = 2.4 * (1 - wf * 0.6);
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, 62 + wf * 205, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.fillStyle = '#ffffff';
          ctx2d.globalAlpha = Math.max(0, Math.min(1, (1 - wf) * 0.24));
          ctx2d.fillRect(cx - 240, cy - 1.5, 480, 3);
        }
        scheduleRimConduitBolts(t, now, rApp);
        drawIntroBolts(t, now);
      }

      ctx2d.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    }

    self.onmessage = (ev) => {
      const m = ev.data || {};
      if (m.type === 'init') {
        canvas = m.canvas;
        W = m.w; H = m.h; dpr = m.dpr || 1.25;
        cx = m.cx; cy = m.cy;
        isJarvis = Boolean(m.isJarvis);
        arcsEnabled = m.arcsEnabled !== false;
        introBolts.length = 0;
        nextArcAt = 0.52;
        didS3 = false;
        p1Rgba = m.p1Rgba || p1Rgba;
        p2Rgba = m.p2Rgba || p2Rgba;
        p1Solid = p1Rgba + '1)';
        p2Solid = p2Rgba + '1)';
        vSec = m.vSec || 2.4;
        canvas.width = Math.max(1, Math.floor(W * dpr));
        canvas.height = Math.max(1, Math.floor(H * dpr));
        ctx2d = canvas.getContext('2d', { alpha: true, desynchronized: true });
        if (!ctx2d) return;
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        initGeometry();
        startTs = performance.now();
        running = true;
        rafId = requestAnimationFrame(frame);
      } else if (m.type === 'resize') {
        if (!canvas || !ctx2d) return;
        W = m.w; H = m.h; dpr = m.dpr || 1.25;
        cx = m.cx; cy = m.cy;
        canvas.width = Math.max(1, Math.floor(W * dpr));
        canvas.height = Math.max(1, Math.floor(H * dpr));
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else if (m.type === 'voice') {
        voiceLvl = Math.max(voiceLvl, Number(m.lvl) || 0);
      } else if (m.type === 'stop') {
        running = false;
        introBolts.length = 0;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      }
    };
  }

  function mountBootSequence(isReplay = false, modeArg = '') {
    const st = getState();
    const prefersReducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!isReplay && (!st.bootIntro || prefersReducedMotion)) {
      const pre = document.getElementById('agy-boot-precurtain');
      if (pre) pre.remove();
      return;
    }
    window.__AGY_BOOT_PLAYED__ = true;
    teardownBootOverlay();
    const isJarvisBoot = modeArg === 'jarvis' ? true : (modeArg === 'normal' ? false : Boolean(st.jarvisMode));
    if (isJarvisBoot && st.jarvisIgnition !== 'off' && typeof window.__AGY_JARVIS_ARM_IGNITE__ === 'function') {
      try { window.__AGY_JARVIS_ARM_IGNITE__(st.jarvisIgnition); } catch (e) {}
    }
    if (typeof setBootBgPaused === 'function') setBootBgPaused(true);
    if (document.documentElement) {
      document.documentElement.dataset.agyStageHold = '1';
      document.documentElement.dataset.agyGreetHold = '1';
    }
    const bootShell = typeof ctx.findActiveShell === 'function' ? ctx.findActiveShell() : document.querySelector('.agy-shell');
    if (bootShell) bootShell.dataset.agyStageHold = '1';

    const jSkin = JARVIS_SKINS[st.jarvisStyle] || JARVIS_SKINS.malibu;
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
    const voiceSpec = isJarvisBoot ? pickJarvisVoiceSpec() : null;
    const subline = isJarvisBoot ? voiceSpec.sub : pickNormalSubline();
    const sfxEnabled = st.bootSfx !== false && !st.masterMute;
    const arcSfxEnabled = Boolean(isJarvisBoot && sfxEnabled && st.jarvisArcs !== false && st.jarvisArcSfx !== false);

    const telem = window.__AGY_LAST_TELEM__ || null;
    const hwRamTxt = (telem && telem.memUsedMb && telem.memTotalMb)
      ? `${(telem.memUsedMb / 1024).toFixed(1)}/${Math.round(telem.memTotalMb / 1024)} GB`
      : '32 GB UNIFIED';
    const hwCpuTxt = (telem && typeof telem.cpuPct === 'number') ? `${Math.round(telem.cpuPct)}% LOAD` : 'M1 PRO 10C';
    const hwDmnTxt = (telem && telem.daemonRamKb) ? `${(telem.daemonRamKb / 1024).toFixed(1)} MB` : 'NATIVE RUST';

    // Q6: Extended Stage Timing — J.A.R.V.I.S. (IJ-2 Pro) ~6.4s w/ dissolve, Obsidian (IN-2) ~5.6s
    const stage2Ms = isJarvisBoot ? 1550 : 1250;
    const verifyMs = isJarvisBoot ? 3350 : 2650;
    const totalMs = isJarvisBoot ? 5650 : 4850;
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
        contain: strict;
        user-select: none;
        opacity: 1;
        will-change: opacity, transform;
        transition: opacity 0.76s cubic-bezier(0.16, 1, 0.3, 1), transform 0.76s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #agy-boot-overlay.done {
        opacity: 0;
        transform: scale(1.028);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-j-starfield {
        position: absolute;
        inset: 0;
        z-index: 0;
        background: url("${starfieldUrl}") center center / cover no-repeat;
        opacity: 0;
        will-change: opacity;
        animation: agyJBgIn 0.8s ease forwards;
        pointer-events: none;
      }
      @keyframes agyJBgIn { to { opacity: ${isJarvisBoot ? '0.11' : '0.16'}; } }
      #agy-boot-overlay .agy-j-grid {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background:
          radial-gradient(circle at 50% 45%, rgba(${accRgb}, ${isJarvisBoot ? '0.11' : '0.075'}) 0%, transparent 54%),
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
        will-change: transform, opacity;
        animation: agyJHorizon 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.05s forwards;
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
        background: radial-gradient(circle at 50% 45%, rgba(2, 6, 14, 0.06) 22%, rgba(1, 3, 8, 0.92) 100%);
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
        will-change: transform, opacity;
        animation: agyJVisorIn 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.14s forwards;
      }
      #agy-boot-overlay .agy-j-visor-top { top: 44px; }
      #agy-boot-overlay .agy-j-visor-bot { bottom: 44px; }
      @keyframes agyJVisorIn {
        from { opacity: 0; transform: translateX(-50%) scaleX(0.84); }
        to { opacity: 0.78; transform: translateX(-50%) scaleX(1); }
      }
      #agy-boot-overlay .agy-j-scan {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 48px;
        z-index: 3;
        pointer-events: none;
        opacity: 0;
        will-change: transform, opacity;
        background: linear-gradient(180deg, transparent, rgba(${accRgb}, 0.15) 50%, transparent);
      }
      #agy-boot-overlay .agy-j-scan.sweep {
        animation: agyJScan 1.05s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes agyJScan {
        0% { transform: translate3d(0, 4vh, 0); opacity: 0; }
        22% { opacity: 0.92; }
        100% { transform: translate3d(0, 94vh, 0); opacity: 0; }
      }
      #agy-boot-overlay .agy-j-fx {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 2;
        pointer-events: none;
      }
      #agy-boot-overlay .agy-j-corner {
        position: absolute;
        width: ${isJarvisBoot ? '28px' : '20px'};
        height: ${isJarvisBoot ? '28px' : '20px'};
        z-index: 4;
        border-color: rgba(${accRgb}, 0.72);
        border-style: solid;
        opacity: 0;
        will-change: transform, opacity;
        animation: agyJCornerIn 0.44s cubic-bezier(0.22, 1, 0.36, 1) 0.06s forwards;
        pointer-events: none;
      }
      @keyframes agyJCornerIn {
        from { opacity: 0; transform: scale(1.24); }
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
        will-change: opacity;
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
      #agy-boot-overlay .agy-j-rev .acc { color: ${holoCyan}; }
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
      #agy-boot-overlay .agy-j-kv b { font-weight: 500; color: ${holoPale}; }
      #agy-boot-overlay .agy-j-kv b.ok { color: #34d399; }
      #agy-boot-overlay .agy-j-kv b.amber { color: ${holoAmber}; }
      #agy-boot-overlay .agy-j-chk {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 9px;
        color: rgba(148, 163, 184, 0.56);
        transition: color 0.2s ease;
      }
      #agy-boot-overlay .agy-j-chk.done { color: #e2e8f0; }
      #agy-boot-overlay .agy-j-chk.done b { color: #34d399; }
      #agy-boot-overlay .agy-j-hex {
        font-size: 9px;
        line-height: 1.75;
        color: rgba(${hp.iceRgb}, 0.36);
        letter-spacing: 0.14em;
        white-space: pre-line;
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
        margin-bottom: 20px;
      }
      #agy-boot-overlay .agy-j-aura {
        position: absolute;
        inset: -22px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(${accRgb}, 0.22) 0%, rgba(${accRgb}, 0.07) 44%, transparent 72%);
        will-change: transform, opacity;
        transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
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
        will-change: transform, opacity;
        pointer-events: none;
      }
      #agy-boot-overlay.verified .agy-j-wave {
        animation: agyJWave 0.92s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes agyJWave {
        0% { opacity: 0.9; transform: scale(0.58); }
        100% { opacity: 0; transform: scale(1.92); }
      }
      #agy-boot-overlay .agy-j-brackets {
        position: absolute;
        inset: 48px;
        pointer-events: none;
        transform: scale(1.14);
        opacity: 0.5;
        will-change: transform, opacity;
        transition: transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease;
      }
      #agy-boot-overlay.stage2 .agy-j-brackets { transform: scale(1.04); opacity: 0.85; }
      #agy-boot-overlay.verified .agy-j-brackets { transform: scale(0.98); opacity: 1; }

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
        will-change: opacity;
        transition: opacity 0.42s ease;
      }
      #agy-boot-overlay .agy-j-outline.fade { opacity: 0.24; }
      #agy-boot-overlay .agy-j-path {
        fill: none;
        stroke: url(#agyJarvisGrad);
        stroke-width: 4;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      #agy-boot-overlay .agy-j-path.trace {
        animation: agyJTrace 1.0s cubic-bezier(0.28, 0.08, 0.22, 1) forwards;
      }
      @keyframes agyJTrace { to { stroke-dashoffset: 0; } }
      #agy-boot-overlay .agy-j-fill {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        opacity: 0;
        transform: scale(0.90);
        will-change: opacity, transform;
        transition: opacity 0.68s cubic-bezier(0.22, 1, 0.36, 1), transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay .agy-j-fill.filled {
        opacity: 0.98;
        transform: scale(1);
      }

      #agy-boot-overlay .agy-j-stage-text {
        min-height: 112px;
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
      }
      #agy-boot-overlay.verified .agy-j-verify-wrap { display: none; }
      #agy-boot-overlay .agy-j-vtitle {
        font-family: 'SF Mono', ui-monospace, 'JetBrains Mono', monospace;
        font-size: 13.5px;
        font-weight: 500;
        letter-spacing: 0.28em;
        color: ${holoPale};
        text-shadow: 0 0 12px rgba(${accRgb}, 0.38);
      }
      #agy-boot-overlay .agy-j-vsub {
        font-size: 10px;
        letter-spacing: 0.22em;
        color: ${holoCyan};
        opacity: 0.9;
      }
      #agy-boot-overlay .agy-j-voice-caption {
        margin-top: 6px;
        padding: 4px 14px;
        border-radius: 999px;
        background: rgba(${secHp.rgb}, 0.08);
        border: 1px solid rgba(${secHp.rgb}, 0.26);
        font-family: 'Avenir Next', 'SF Pro Display', -apple-system, sans-serif;
        font-size: 12px;
        font-weight: 400;
        letter-spacing: 0.04em;
        color: rgba(${hp.paleRgb}, 0.92);
        opacity: 0;
        transform: translateY(4px);
        will-change: opacity, transform;
        transition: opacity 0.35s ease, transform 0.35s ease;
      }
      #agy-boot-overlay .agy-j-voice-caption.speaking {
        opacity: 1;
        transform: translateY(0);
      }
      #agy-boot-overlay .agy-j-vbar {
        width: 196px;
        height: 1.5px;
        margin-top: 2px;
        background: rgba(${accRgb}, 0.16);
        overflow: hidden;
        border-radius: 999px;
      }
      #agy-boot-overlay .agy-j-vbar i {
        display: block;
        width: 44%;
        height: 100%;
        background: linear-gradient(90deg, transparent, ${holoCyan}, #ffffff, transparent);
        will-change: transform;
        animation: agyJScanBar 0.9s ease-in-out infinite alternate;
      }
      @keyframes agyJScanBar { from { transform: translate3d(-20%, 0, 0); } to { transform: translate3d(160%, 0, 0); } }

      #agy-boot-overlay .agy-j-welcome-wrap {
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 7px;
      }
      #agy-boot-overlay.verified .agy-j-welcome-wrap {
        display: flex;
        will-change: opacity, transform;
        animation: agyJWelcomeIn 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes agyJWelcomeIn {
        from { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.985); }
        to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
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
      }
      #agy-boot-overlay .agy-j-herosub {
        font-family: 'Avenir Next', 'SF Pro Display', -apple-system, sans-serif;
        font-size: 14px;
        font-weight: 300;
        letter-spacing: 0.05em;
        color: rgba(${hp.paleRgb}, 0.90);
        text-shadow: 0 1px 10px rgba(0, 0, 0, 0.72);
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
      #agy-boot-overlay .agy-j-stamp b { color: #34d399; font-weight: 600; }

      #agy-boot-overlay .agy-j-eq {
        display: inline-flex;
        align-items: flex-end;
        gap: 2.5px;
        height: 11px;
        margin-right: 10px;
      }
      #agy-boot-overlay .agy-j-eq span {
        width: 2px;
        height: 11px;
        border-radius: 999px;
        background: ${holoCyan};
        transform-origin: bottom;
        will-change: transform, opacity;
        animation: agyJEq 0.72s ease-in-out infinite alternate;
      }
      #agy-boot-overlay .agy-j-eq span:nth-child(2) { animation-delay: 0.16s; }
      #agy-boot-overlay .agy-j-eq span:nth-child(3) { animation-delay: 0.32s; }
      #agy-boot-overlay .agy-j-eq span:nth-child(4) { animation-delay: 0.48s; }
      @keyframes agyJEq { from { transform: scaleY(0.28); opacity: 0.42; } to { transform: scaleY(1); opacity: 1; } }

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
        transform-origin: left;
        transform: scaleX(0);
        will-change: transform;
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
      <div class="agy-j-chk" data-chk="1"><span>VOICE COMMS DSP</span><b>WAIT</b></div>
      <div class="agy-j-chk" data-chk="2"><span>METAL WEBGL2 SHADERS</span><b>WAIT</b></div>
      <div class="agy-j-chk" data-chk="3"><span>NEURAL CORE LINK</span><b>WAIT</b></div>
      <div class="agy-j-chk" data-chk="4"><span>OPERATOR ${safeOp}</span><b>SCAN</b></div>
    ` : `
      <div class="agy-j-wing-title">STUDIO ENGINE</div>
      <div class="agy-j-kv"><span>OPERATOR</span><b>${safeOp}</b></div>
      <div class="agy-j-kv"><span>IDENTITY</span><b id="agy-j-id-stat" class="amber">VERIFYING</b></div>
      <div class="agy-j-kv"><span>WORKFLOW</span><b id="agy-j-link-stat">SYNCING</b></div>
      <div class="agy-j-kv"><span>COMPOSITOR</span><b class="ok">120HZ · WORKER</b></div>
    `;

    const centerIconHtml = isJarvisBoot ? '' : `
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
    `;

    const overlay = document.createElement('section');
    overlay.id = 'agy-boot-overlay';
    overlay.dataset.agyBootMode = isJarvisBoot ? 'jarvis' : 'normal';
    overlay.setAttribute('aria-label', isJarvisBoot ? 'J.A.R.V.I.S. Voice Boot Sequence' : 'Obsidian Studio Boot Sequence');
    overlay.innerHTML = `
      <div class="agy-j-starfield"></div>
      <div class="agy-j-grid"></div>
      <div class="agy-j-horizon"></div>
      <div class="agy-j-vignette"></div>
      <canvas class="agy-j-fx" id="agy-boot-fx"></canvas>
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
            <span>${isJarvisBoot ? `${jSkin.title} · VOICE NEURAL GENESIS` : 'ANTIGRAVITY · ASTROLABE ECLIPSE'}</span>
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
          ${centerIconHtml}
        </div>

        <div class="agy-j-stage-text">
          <div class="agy-j-verify-wrap">
            <div class="agy-j-vtitle" id="agy-j-vtitle">${isJarvisBoot ? `J.A.R.V.I.S. VOICE LINK · ${jSkin.code}` : `CALIBRATING STUDIO · ${safeOp}`}</div>
            <div class="agy-j-vsub" id="agy-j-vsub">${isJarvisBoot ? 'SPATIAL GLASS AUDIO &amp; NEURAL GENESIS' : 'OBSIDIAN ENGINE · 120HZ OFFSCREEN COMPOSITOR'}</div>
            <div class="agy-j-vbar"><i></i></div>
            ${isJarvisBoot ? `<div class="agy-j-voice-caption" id="agy-j-voice-cap">◈ "${escapeHtml(voiceSpec.line)}"</div>` : ''}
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
          <span id="agy-j-step">${isJarvisBoot ? '[ 01 / 03 ] ARC REACTOR &amp; VOICE LINK' : '[ 01 / 03 ] STUDIO ENGINE INIT'}</span>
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
    const voiceCapEl = document.getElementById('agy-j-voice-cap');
    const hexEl = document.getElementById('agy-j-hex');
    const clockEl = document.getElementById('agy-j-clock');
    const pctEl = document.getElementById('agy-j-pct');
    const idStatEl = document.getElementById('agy-j-id-stat');
    const linkStatEl = document.getElementById('agy-j-link-stat');

    if (pathEl) {
      // Constant length of static SVG path (avoids synchronous getTotalLength layout flush on Frame 0)
      pathEl.style.strokeDasharray = '673';
      pathEl.style.strokeDashoffset = '673';
      requestAnimationFrame(() => {
        if (pathEl && pathEl.isConnected) pathEl.classList.add('trace');
      });
    }

    // ── P5: Pre-warmed / Deferred Audio v2 (SN-4 Kyoto Koto | SJ-4 Spatial Glass + J.A.R.V.I.S. Voice) ──
    let bootActx = null, ownedActx = false;
    let voiceAnalyser = null, voiceFreq = null;
    let bootDry = null, bootWet = null;
    let voiceActive = false;

    function ensureBootAudio() {
      if (!sfxEnabled) return null;
      if (bootActx && bootActx.state !== 'closed' && bootDry) {
        if (bootActx.state === 'suspended') bootActx.resume().catch(() => {});
        return bootActx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        // P5: Reuse already-built shared SFX bus & ConvolverNode -> 0ms IR build & 0ms CoreAudio init!
        if (window.__AGY_SFX_BUS__ && window.__AGY_SFX_BUS__.ctx && window.__AGY_SFX_BUS__.ctx.state !== 'closed') {
          bootActx = window.__AGY_SFX_BUS__.ctx;
          bootDry = window.__AGY_SFX_BUS__.dry;
          ownedActx = false;
          if (bootActx.state === 'suspended') bootActx.resume().catch(() => {});
          return bootActx;
        }
        bootActx = new AC();
        ownedActx = true;
        bootDry = bootActx.createGain(); bootDry.gain.value = 1.0;
        bootWet = bootActx.createGain(); bootWet.gain.value = 0.28;
        const sr = bootActx.sampleRate || 44100;
        const irLen = Math.floor(sr * 0.65);
        const ir = bootActx.createBuffer(2, irLen, sr);
        const dec = Math.exp(-5.4 / irLen);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          let lp = 0, env = 0.48;
          for (let i = 0; i < irLen; i++) {
            lp = lp * 0.65 + (Math.random() * 2 - 1) * 0.35;
            d[i] = lp * env;
            env *= dec;
          }
        }
        const conv = bootActx.createConvolver(); conv.buffer = ir;
        const lpf = bootActx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 7400;
        const out = bootActx.createGain(); out.gain.value = 0.55;
        bootDry.connect(lpf);
        bootDry.connect(conv);
        conv.connect(bootWet);
        bootWet.connect(lpf);
        lpf.connect(out).connect(bootActx.destination);
        if (bootActx.state === 'suspended') bootActx.resume().catch(() => {});
        return bootActx;
      } catch (e) {
        return null;
      }
    }

    function playKotoPluck(freq, dur = 0.72, vol = 0.16, delay = 0) {
      const ac = ensureBootAudio();
      if (!ac || !bootDry || ac.state !== 'running') return;
      // Fast 16kHz buffer resampled natively by Web Audio -> 3x less CPU (< 0.4ms per pluck!)
      const sr = 16000;
      const len = Math.max(512, Math.floor(sr * Math.min(dur, 0.85)));
      const buf = ac.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);
      const period = Math.max(6, Math.round(sr / freq));
      const ring = new Float32Array(period);
      for (let i = 0; i < period; i++) ring[i] = (Math.random() * 2 - 1) * Math.sin((i / period) * Math.PI);
      let idx = 0;
      for (let i = 0; i < len; i++) {
        const nxt = (idx + 1) % period;
        const s = (ring[idx] + ring[nxt]) * 0.495;
        out[i] = s;
        ring[idx] = s;
        idx = nxt;
      }
      const src = ac.createBufferSource(); src.buffer = buf;
      const g = ac.createGain();
      const t0 = ac.currentTime + delay;
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
      src.connect(g).connect(bootDry);
      src.start(t0); src.stop(t0 + dur + 0.02);
    }

    function playWaterDrop(f0, f1, dur = 0.14, vol = 0.15, delay = 0) {
      const ac = ensureBootAudio();
      if (!ac || !bootDry || ac.state !== 'running') return;
      const t0 = ac.currentTime + delay;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.82);
      g.gain.setValueAtTime(0.0002, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
      o.connect(g).connect(bootDry);
      o.start(t0); o.stop(t0 + dur + 0.02);
    }

    function playSpatialWhoosh(f0, f1, dur = 0.72, vol = 0.16, delay = 0) {
      const ac = ensureBootAudio();
      if (!ac || !bootDry || ac.state !== 'running') return;
      const sr = ac.sampleRate || 44100;
      const len = Math.floor(sr * (dur + 0.1));
      const buf = ac.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.996 * b0 + w * 0.032; b1 = 0.980 * b1 + w * 0.042; b2 = 0.92 * b2 + w * 0.068;
        d[i] = (b0 + b1 + b2 + w * 0.03) * 1.4;
      }
      const src = ac.createBufferSource(); src.buffer = buf;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.2;
      const t0 = ac.currentTime + delay;
      bp.frequency.setValueAtTime(f0, t0);
      bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.85);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0002, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
      src.connect(bp).connect(g).connect(bootDry);
      src.start(t0); src.stop(t0 + dur + 0.04);
    }

    function playGlassTone(freq, dur = 0.65, vol = 0.11, delay = 0) {
      const ac = ensureBootAudio();
      if (!ac || !bootDry || ac.state !== 'running') return;
      const t0 = ac.currentTime + delay;
      [1, 2.756].forEach((ratio, idx) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq * ratio, t0);
        const v = vol * (idx === 0 ? 1 : 0.24);
        g.gain.setValueAtTime(0.0002, t0);
        g.gain.linearRampToValueAtTime(v, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur * (idx === 0 ? 1 : 0.55));
        o.connect(g).connect(bootDry);
        o.start(t0); o.stop(t0 + dur + 0.03);
      });
    }

    // AB-2 Boot Lightning Sub-Bus (parallel to bootDry -> exact 5.2 kHz ceiling + tanh(1.4) + 35% calibration)
    let bootArcBus = null;
    const bootArcSources = [];
    let lastBootArcTs = 0;

    function clampBootArc(v, lo, hi) {
      return v < lo ? lo : (v > hi ? hi : v);
    }

    function ensureBootArcBus() {
      if (!arcSfxEnabled || finished) return null;
      if (bootArcBus && bootArcBus.ctx && bootArcBus.ctx.state !== 'closed') return bootArcBus;
      const ac = ensureBootAudio();
      if (!ac) return null;
      try {
        const sr = ac.sampleRate || 44100;
        const dryBus = ac.createGain();
        dryBus.gain.value = 0.90;

        const wetSend = ac.createGain();
        wetSend.gain.value = 0.18;

        const irLen = Math.max(256, Math.floor(0.22 * sr));
        const ir = ac.createBuffer(2, irLen, sr);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          let lp = 0;
          for (let i = 0; i < irLen; i++) {
            const env = Math.pow(1 - i / irLen, 2.8);
            const w = (Math.random() * 2 - 1) * env;
            lp += (w - lp) * 0.16;
            d[i] = lp * 0.58;
          }
        }
        const convolver = ac.createConvolver();
        convolver.buffer = ir;

        const mixSum = ac.createGain();
        mixSum.gain.value = 1.0;

        const mudCut = ac.createBiquadFilter();
        mudCut.type = 'highpass';
        mudCut.frequency.value = 42;
        mudCut.Q.value = 0.7;

        const warmCeil = ac.createBiquadFilter();
        warmCeil.type = 'lowpass';
        warmCeil.frequency.value = 6400;
        warmCeil.Q.value = 0.65;

        const nCurve = 2048;
        const curve = new Float32Array(nCurve);
        const drive = 1.4;
        const norm = Math.tanh(drive);
        for (let i = 0; i < nCurve; i++) {
          const x = (i * 2) / (nCurve - 1) - 1;
          curve[i] = Math.tanh(x * drive) / norm;
        }
        const limiter = ac.createWaveShaper();
        limiter.curve = curve;
        limiter.oversample = '2x';

        const rawVol = Number(st.jarvisArcSfxVol !== undefined ? st.jarvisArcSfxVol : 35);
        const pct = Number.isFinite(rawVol) ? clampBootArc(rawVol, 5, 100) : 35;
        const masterGain = ac.createGain();
        masterGain.gain.value = (pct / 100) * 1.65;

        dryBus.connect(mixSum);
        wetSend.connect(convolver);
        convolver.connect(mixSum);
        mixSum.connect(mudCut);
        mudCut.connect(warmCeil);
        warmCeil.connect(limiter);
        limiter.connect(masterGain);
        masterGain.connect(ac.destination);

        // 1. silkBuf (2.0s)
        const silkLen = Math.floor(2.0 * sr);
        const silkBuf = ac.createBuffer(2, silkLen, sr);
        for (let ch = 0; ch < 2; ch++) {
          const d = silkBuf.getChannelData(ch);
          let hp = 0, prevX = 0, lp = 0;
          for (let i = 0; i < silkLen; i++) {
            const gauss = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
            const grain = Math.random() < 0.0018 ? gauss * 1.45 : gauss * 0.045;
            hp = 0.92 * (hp + grain - prevX);
            prevX = grain;
            lp += (hp - lp) * 0.34;
            d[i] = clampBootArc(lp * 0.85, -0.95, 0.95);
          }
        }

        // 2. airBuf (2.0s)
        const airLen = Math.floor(2.0 * sr);
        const airBuf = ac.createBuffer(2, airLen, sr);
        for (let ch = 0; ch < 2; ch++) {
          const d = airBuf.getChannelData(ch);
          let b0 = 0, b1 = 0, b2 = 0, brown = 0;
          for (let i = 0; i < airLen; i++) {
            const w = Math.random() * 2 - 1;
            b0 = 0.997 * b0 + w * 0.029;
            b1 = 0.985 * b1 + w * 0.032;
            b2 = 0.950 * b2 + w * 0.048;
            const pink = (b0 + b1 + b2 + w * 0.06) * 0.25;
            brown += (pink - brown) * 0.14;
            d[i] = clampBootArc(brown * 1.35, -0.95, 0.95);
          }
        }

        // 3. thunderBuf (2.5s)
        const thLen = Math.floor(2.5 * sr);
        const thunderBuf = ac.createBuffer(2, thLen, sr);
        for (let ch = 0; ch < 2; ch++) {
          const d = thunderBuf.getChannelData(ch);
          let lp1 = 0, lp2 = 0;
          for (let i = 0; i < thLen; i++) {
            const w = Math.random() * 2 - 1;
            lp1 += (w - lp1) * 0.045;
            lp2 += (lp1 - lp2) * 0.055;
            const swell = 0.82 + 0.18 * Math.sin((i / thLen) * Math.PI * 2);
            d[i] = clampBootArc(lp2 * 4.4 * swell, -0.95, 0.95);
          }
        }

        // 4. denseBuf (1.0s): S1 Velvet Zap dense micro-grain ozone ("fzzt" matching AB-2 silk)
        const denseLen = Math.floor(1.0 * sr);
        const denseBuf = ac.createBuffer(2, denseLen, sr);
        for (let ch = 0; ch < 2; ch++) {
          const d = denseBuf.getChannelData(ch);
          let hp = 0, prevX = 0, lp = 0;
          for (let i = 0; i < denseLen; i++) {
            const g = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
            const gr = Math.random() < 0.02 ? g * 1.1 : g * 0.16;
            hp = 0.9 * (hp + gr - prevX);
            prevX = gr;
            lp += (hp - lp) * 0.42;
            d[i] = clampBootArc(lp * 1.2, -0.95, 0.95);
          }
        }

        bootArcBus = {
          ctx: ac, dryBus, wetSend, convolver, mixSum, mudCut, warmCeil, limiter, masterGain,
          silkBuf, denseBuf, airBuf, thunderBuf
        };
        return bootArcBus;
      } catch (e) {
        return null;
      }
    }

    function playBootArcBuf(bus, buf, opts) {
      const ac = bus.ctx;
      if (!ac || !buf || ac.state !== 'running') return;
      const delay = opts.delay || 0;
      const t = ac.currentTime + delay;
      const dur = opts.dur || 0.25;
      const atk = Math.max(0.002, opts.atk || 0.008);
      const peak = opts.gain || 0.2;

      const src = ac.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = (opts.rate || 1.0) * (1 + (Math.random() * 2 - 1) * (opts.rateJit || 0.05));

      const filt = ac.createBiquadFilter();
      filt.type = opts.filterType || 'lowpass';
      const fStart = (opts.freqStart || 2200) * (1 + (Math.random() * 2 - 1) * 0.07);
      filt.frequency.setValueAtTime(fStart, t);
      if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), t + dur);
      }
      filt.Q.value = opts.q || 0.75;

      const env = ac.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + atk);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      const clampedPan = clampBootArc(opts.pan || 0, -0.65, 0.65);
      const panNode = typeof ac.createStereoPanner === 'function'
        ? ac.createStereoPanner()
        : ac.createGain();
      if (panNode.pan) panNode.pan.value = clampedPan;
      else panNode.gain.value = 1;

      const wetTap = ac.createGain();
      wetTap.gain.value = clampBootArc((opts.wet !== undefined ? opts.wet : 0.65) / 0.65, 0, 1.5);

      src.connect(filt);
      filt.connect(env);
      env.connect(panNode);
      panNode.connect(bus.dryBus);
      panNode.connect(wetTap);
      wetTap.connect(bus.wetSend);

      const item = { src, filt, env, panNode, wetTap };
      bootArcSources.push(item);
      src.onended = () => {
        const idx = bootArcSources.indexOf(item);
        if (idx >= 0) bootArcSources.splice(idx, 1);
        try {
          src.disconnect();
          filt.disconnect();
          env.disconnect();
          panNode.disconnect();
          wetTap.disconnect();
        } catch (e) {}
      };

      const maxOff = Math.max(0, buf.duration - Math.min(dur, buf.duration * 0.7));
      const offset = opts.randomOffset ? Math.random() * maxOff : (opts.offset || 0);
      src.start(t, offset);
      src.stop(t + dur + 0.03);
    }

    function playBootArcSfx(kind, panVal) {
      if (!arcSfxEnabled || finished || !overlay.isConnected) return;
      const nowMs = performance.now();
      if (kind === 'rim' && (nowMs - lastBootArcTs) < 320) return;
      const bus = ensureBootArcBus();
      if (!bus || !bus.ctx || bus.ctx.state !== 'running') return;
      lastBootArcTs = nowMs;

      const pan = clampBootArc(panVal !== undefined ? panVal : 0, -0.65, 0.65);
      const duck = voiceActive ? 0.68 : 1.0;
      const playVelvetZap = (b, p, strength, delay = 0, gainScale = 1.0) => {
        playBootArcBuf(b, b.denseBuf, {
          delay, dur: 0.22 * (strength > 1 ? 1.35 : 1), atk: 0.004, gain: 0.62 * strength * gainScale,
          filterType: 'bandpass', freqStart: 2600, freqEnd: 1100, q: 1.1,
          rate: 1.0, rateJit: 0.08, pan: p, randomOffset: true, wet: 0.6
        });
        playBootArcBuf(b, b.airBuf, {
          delay: delay + 0.01, dur: 0.26 * (strength > 1 ? 1.3 : 1), atk: 0.012, gain: 0.18 * strength * gainScale,
          filterType: 'lowpass', freqStart: 1400, freqEnd: 500, q: 0.7,
          rate: 1.0, rateJit: 0.05, pan: p * 0.6, randomOffset: true, wet: 0.65
        });
      };

      if (kind === 'rim') {
        playVelvetZap(bus, pan, 1.0, 0, duck);
        playBootArcBuf(bus, bus.silkBuf, {
          dur: 0.26, atk: 0.010, gain: 0.55 * duck,
          filterType: 'bandpass', freqStart: 1800, freqEnd: 1050, q: 0.9,
          rate: 0.96, rateJit: 0.05, pan: -pan * 0.35, randomOffset: true, wet: 0.65
        });
        playBootArcBuf(bus, bus.thunderBuf, {
          dur: 0.36, atk: 0.024, gain: voiceActive ? 0.14 : 0.24,
          filterType: 'lowpass', freqStart: 165, freqEnd: 85, q: 0.7,
          rate: 0.94, pan: 0, randomOffset: true, wet: 0.45
        });
      } else if (kind === 'converge') {
        playVelvetZap(bus, -0.42, 1.4, 0, 1.0);
        playVelvetZap(bus, 0.38, 1.2, 0.045, 1.0);
        playBootArcBuf(bus, bus.silkBuf, {
          dur: 0.82, atk: 0.03, gain: 0.65,
          filterType: 'bandpass', freqStart: 1250, freqEnd: 2300, q: 0.95,
          rate: 1.0, pan: 0, randomOffset: true, wet: 0.9
        });
        playBootArcBuf(bus, bus.airBuf, {
          dur: 0.85, atk: 0.035, gain: 0.40,
          filterType: 'lowpass', freqStart: 1150, freqEnd: 420, q: 0.7,
          rate: 0.96, pan: -0.2, randomOffset: true, wet: 0.8
        });
        playBootArcBuf(bus, bus.thunderBuf, {
          delay: 0.04, dur: 1.45, atk: 0.06, gain: 0.78,
          filterType: 'lowpass', freqStart: 210, freqEnd: 82, q: 0.75,
          rate: 0.89, pan: 0, randomOffset: true, wet: 0.88
        });
      }
    }

    function speakJarvisFallback(text) {
      try {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const uk = voices.find((v) => /daniel|arthur|jamie|oliver/i.test(v.name) && /en[-_]GB/i.test(v.lang))
          || voices.find((v) => /en[-_]GB/i.test(v.lang));
        if (uk) u.voice = uk;
        u.lang = 'en-GB';
        u.rate = 0.96;
        u.pitch = 0.94;
        u.volume = 0.85;
        if (voiceCapEl) voiceCapEl.classList.add('speaking');
        voiceActive = true;
        u.onend = () => { voiceActive = false; };
        u.onerror = () => { voiceActive = false; };
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }

    function playJarvisVoiceLine() {
      if (!sfxEnabled || !voiceSpec) return;
      const url = resolveMediaUrl(voiceSpec.asset);
      const ac = ensureBootAudio();
      if (!url || !ac) {
        speakJarvisFallback(voiceSpec.line);
        return;
      }
      const hdrs = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
      fetch(url, { headers: hdrs })
        .then((r) => {
          if (!r.ok) throw new Error('voice-fetch');
          return r.arrayBuffer();
        })
        .then((arr) => ac.decodeAudioData(arr))
        .then((audioBuf) => {
          if (finished || !overlay.isConnected) return;
          const runPlay = () => {
            if (finished || !overlay.isConnected || ac.state !== 'running') return;
            const src = ac.createBufferSource();
            src.buffer = audioBuf;
            // J.A.R.V.I.S. Helmet Comms DSP chain (HPF 175Hz + Presence 2.45kHz + 11ms micro-holo comb + Hall Reverb)
            const hpF = ac.createBiquadFilter(); hpF.type = 'highpass'; hpF.frequency.value = 175;
            const eq = ac.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 2450; eq.Q.value = 1.3; eq.gain.value = 3.2;
            const comb = ac.createDelay(0.05); comb.delayTime.value = 0.011;
            const combG = ac.createGain(); combG.gain.value = 0.075;
            const vGain = ac.createGain(); vGain.gain.value = 1.38;
            voiceAnalyser = ac.createAnalyser();
            voiceAnalyser.fftSize = 128;
            voiceAnalyser.smoothingTimeConstant = 0.72;
            voiceFreq = new Uint8Array(voiceAnalyser.frequencyBinCount);

            src.connect(hpF);
            hpF.connect(eq);
            eq.connect(vGain);
            eq.connect(comb);
            comb.connect(combG);
            combG.connect(vGain);
            vGain.connect(voiceAnalyser);
            voiceAnalyser.connect(bootDry || ac.destination);

            window.__AGY_BOOT_VOICE_SRC__ = src;
            voiceActive = true;
            if (voiceCapEl) voiceCapEl.classList.add('speaking');
            src.onended = () => {
              voiceActive = false;
              if (window.__AGY_BOOT_VOICE_SRC__ === src) window.__AGY_BOOT_VOICE_SRC__ = null;
            };
            src.start();
          };
          if (ac.state === 'running') runPlay();
          else ac.resume().then(runPlay).catch(() => {});
        })
        .catch(() => {
          if (!finished && overlay.isConnected) speakJarvisFallback(voiceSpec.line);
        });
    }

    function closeActx() {
      voiceActive = false;
      while (bootArcSources.length) {
        const item = bootArcSources.pop();
        try { item.src.onended = null; } catch (e) {}
        try { item.src.stop(); } catch (e) {}
        try {
          item.src.disconnect();
          item.filt.disconnect();
          item.env.disconnect();
          item.panNode.disconnect();
          item.wetTap.disconnect();
        } catch (e) {}
      }
      if (bootArcBus) {
        try {
          bootArcBus.dryBus.disconnect();
          bootArcBus.wetSend.disconnect();
          bootArcBus.convolver.disconnect();
          bootArcBus.mixSum.disconnect();
          bootArcBus.mudCut.disconnect();
          bootArcBus.warmCeil.disconnect();
          bootArcBus.limiter.disconnect();
          bootArcBus.masterGain.disconnect();
        } catch (e) {}
        bootArcBus = null;
      }
      if (window.__AGY_BOOT_VOICE_SRC__) {
        try { window.__AGY_BOOT_VOICE_SRC__.stop(); } catch (e) {}
        window.__AGY_BOOT_VOICE_SRC__ = null;
      }
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
      if (bootActx && ownedActx) {
        try { bootActx.close().catch(() => {}); } catch (e) {}
      }
      bootActx = null;
      ownedActx = false;
      voiceAnalyser = null;
      voiceFreq = null;
    }

    function triggerScan() {
      if (!scanEl) return;
      scanEl.classList.remove('sweep');
      requestAnimationFrame(() => {
        if (scanEl && scanEl.isConnected) scanEl.classList.add('sweep');
      });
    }

    function markCheck(idx, label = 'OK ✓') {
      const row = overlay.querySelector(`.agy-j-chk[data-chk="${idx}"]`);
      if (!row) return;
      row.classList.add('done');
      const b = row.querySelector('b');
      if (b) b.textContent = label;
    }

    const updateHexText = () => {
      if (!hexEl) return;
      const v0 = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
      const v1 = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
      const v2 = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
      hexEl.textContent = `0x${v0} · NOMINAL\n0x${v1} · NOMINAL\n0x${v2} · NOMINAL`;
    };
    updateHexText();

    const startMs = performance.now();
    const fxCanvas = document.getElementById('agy-boot-fx');
    const coreNode = overlay.querySelector('.agy-j-core');
    const p1Rgba = `rgba(${hp.rgb},`;
    const p2Rgba = `rgba(${secHp.rgb},`;
    const vSec = verifyMs / 1000;

    let bootWorker = null;
    let bootWorkerUrl = '';
    const getMetrics = () => {
      const w = Math.max(320, window.innerWidth || 1280);
      const h = Math.max(320, window.innerHeight || 720);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      let cx = w * 0.5, cy = h * 0.43;
      if (coreNode) {
        const cr = coreNode.getBoundingClientRect();
        if (cr.width > 0) {
          cx = cr.left + cr.width * 0.5;
          cy = cr.top + cr.height * 0.5;
        }
      }
      return { w, h, dpr, cx, cy };
    };

    const m0 = getMetrics();
    let usedWorker = false;
    if (!prefersReducedMotion && fxCanvas && typeof fxCanvas.transferControlToOffscreen === 'function' && typeof Worker !== 'undefined') {
      try {
        const off = fxCanvas.transferControlToOffscreen();
        const blob = new Blob([`(${bootWorkerMain.toString()})();`], { type: 'application/javascript' });
        bootWorkerUrl = URL.createObjectURL(blob);
        bootWorker = new Worker(bootWorkerUrl);
        bootWorker.onmessage = (ev) => {
          const d = ev && ev.data;
          if (d && d.type === 'bootArcSfx') playBootArcSfx(d.kind, d.pan);
        };
        window.__AGY_BOOT_WORKER__ = bootWorker;
        window.__AGY_BOOT_WORKER_URL__ = bootWorkerUrl;
        bootWorker.postMessage({
          type: 'init',
          canvas: off,
          w: m0.w, h: m0.h, dpr: m0.dpr,
          cx: m0.cx, cy: m0.cy,
          isJarvis: isJarvisBoot,
          arcsEnabled: st.jarvisArcs !== false,
          p1Rgba, p2Rgba, vSec
        }, [off]);
        usedWorker = true;
      } catch (e) {
        usedWorker = false;
      }
    }

    const onResizeFx = () => {
      if (!bootWorker) return;
      const m = getMetrics();
      bootWorker.postMessage({ type: 'resize', w: m.w, h: m.h, dpr: m.dpr, cx: m.cx, cy: m.cy });
    };
    window.addEventListener('resize', onResizeFx, { passive: true });

    // Lightweight main-thread rAF ONLY updates throttled text labels (~110ms) + voice amplitude (~30Hz)
    let lastUiTick = 0, lastHexTick = 0, lastVoiceTick = 0;
    const tickUi = (now) => {
      if (finished || !overlay.isConnected) return;
      if (now - lastUiTick >= 105) {
        lastUiTick = now;
        const ms = Math.max(0, Math.floor(now - startMs));
        if (clockEl) {
          clockEl.textContent = `SYS.INIT ${String(Math.floor(ms / 1000)).padStart(2, '0')}.${String(Math.floor((ms % 1000) / 10)).padStart(2, '0')}s`;
        }
        if (pctEl) pctEl.textContent = `${String(Math.min(100, Math.round((ms / verifyMs) * 100))).padStart(2, '0')}%`;
      }
      if (now - lastHexTick >= 210) {
        lastHexTick = now;
        updateHexText();
      }
      if (isJarvisBoot && bootWorker && (now - lastVoiceTick >= 33)) {
        lastVoiceTick = now;
        let lvl = 0;
        if (voiceAnalyser && voiceFreq && voiceActive) {
          voiceAnalyser.getByteFrequencyData(voiceFreq);
          let sum = 0;
          const n = Math.min(20, voiceFreq.length);
          for (let i = 1; i < n; i++) sum += voiceFreq[i];
          lvl = Math.min(1, (sum / ((n - 1) * 255)) * 2.4);
        } else if (voiceActive) {
          lvl = 0.25 + 0.35 * Math.abs(Math.sin(now * 0.014));
        }
        if (lvl > 0.01) bootWorker.postMessage({ type: 'voice', lvl });
      }
      window.__AGY_BOOT_UI_RAF__ = requestAnimationFrame(tickUi);
    };
    window.__AGY_BOOT_UI_RAF__ = requestAnimationFrame(tickUi);

    let finished = false;
    function finishBoot(instant = false) {
      if (finished) return;
      finished = true;
      window.removeEventListener('resize', onResizeFx);
      if (window.__AGY_BOOT_UI_RAF__) { cancelAnimationFrame(window.__AGY_BOOT_UI_RAF__); window.__AGY_BOOT_UI_RAF__ = 0; }
      if (bootWorker) {
        try { bootWorker.onmessage = null; } catch (e) {}
        try { bootWorker.postMessage({ type: 'stop' }); } catch (e) {}
      }
      window.__AGY_BOOT_FINISHED__ = true;
      if (instant) {
        closeActx();
        teardownBootOverlay();
        scheduleRevealWhenReady(true);
        return;
      }
      overlay.classList.add('done');
      if (typeof setBootBgPaused === 'function') setBootBgPaused(false);
      scheduleRevealWhenReady(false);
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
        closeActx();
        clearBootTimers();
        if (overlay.parentNode) overlay.remove();
        if (bootStyle.parentNode) bootStyle.remove();
        // Reclaim one-shot startup boot closure RAM (reloads from daemon Gzip cache in <2ms on replay)
        if (typeof ctx.releaseOneShotModule === 'function') {
          setTimeout(() => {
            if (!document.getElementById('agy-boot-overlay')) ctx.releaseOneShotModule('boot');
          }, 1200);
        }
      }, 780));
    }

    // ── Stage 1: Deferred Audio Init (+110ms P5) so Frames 0..12 lock cleanly at 120Hz ──
    triggerScan();
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (finished) return;
      if (isJarvisBoot) {
        // SJ-4 Spatial Glass Ignition + AB-2 Lightning Pre-Warm + Real British J.A.R.V.I.S. Spoken Greeting
        playSpatialWhoosh(240, 1850, 0.72, 0.16, 0);
        playGlassTone(587.33, 0.55, 0.09, 0.16);
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => { if (!finished) ensureBootArcBus(); }, 110));
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => playJarvisVoiceLine(), 260));
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => markCheck(0, 'IGNITED'), 320));
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => markCheck(1, 'VOICE OK'), 780));
      } else {
        // SN-4 Kyoto Koto & Rain Opening Arpeggio (staggered < 0.4ms/pluck)
        playKotoPluck(261.63, 0.80, 0.16, 0);
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => { if (!finished) playKotoPluck(392.00, 0.80, 0.14, 0); }, 130));
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => { if (!finished) playKotoPluck(493.88, 0.80, 0.13, 0); }, 260));
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => { if (!finished) playKotoPluck(587.33, 0.85, 0.12, 0); }, 400));
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => { if (!finished) playWaterDrop(1240, 620, 0.15, 0.11, 0); }, 520));
      }
    }, 110));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (fillEl) fillEl.classList.add('filled');
    }, 620));

    // ── Stage 2: Biometric / Workspace Handshake ──
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (finished) return;
      overlay.classList.add('stage2');
      triggerScan();
      if (isJarvisBoot) {
        if (vTitleEl) vTitleEl.textContent = `NEURAL CORE SYNC · ${safeOp}`;
        if (vSubEl) vSubEl.textContent = 'HELMET VISOR LOCK & TELEMETRY CALIBRATION';
        if (stepEl) stepEl.textContent = '[ 02 / 03 ] VISOR & VOICE CALIBRATION';
        markCheck(2, 'METAL OK');
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => markCheck(3, 'SYNCED'), 680));
      } else {
        if (vTitleEl) vTitleEl.textContent = `SYNCING WORKSPACE · ${safeOp}`;
        if (vSubEl) vSubEl.textContent = '4K MEDIA CACHE & OBSIDIAN CRAFT';
        if (stepEl) stepEl.textContent = '[ 02 / 03 ] WORKSPACE & MEDIA SYNC';
        if (linkStatEl) linkStatEl.textContent = '99.9% LOCK';
        playKotoPluck(659.25, 1.0, 0.11, 0);
        playWaterDrop(980, 1420, 0.12, 0.09, 0.09);
      }
    }, stage2Ms));

    // ── Stage 3: Verified & Resolution Chord ──
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (finished) return;
      if (outlineSvg) outlineSvg.classList.add('fade');
      overlay.classList.add('verified');
      if (isJarvisBoot) {
        markCheck(4, 'ALPHA ✓');
        if (stepEl) stepEl.textContent = '[ 03 / 03 ] J.A.R.V.I.S. FULL SUIT ONLINE';
        playGlassTone(587.33, 0.85, 0.09, 0.00);
        playGlassTone(880.00, 0.90, 0.09, 0.08);
        playGlassTone(1174.66, 1.05, 0.08, 0.16);
      } else {
        if (idStatEl) { idStatEl.textContent = 'CONFIRMED ✓'; idStatEl.className = 'ok'; }
        if (linkStatEl) { linkStatEl.textContent = 'ONLINE ✓'; linkStatEl.className = 'ok'; }
        if (stepEl) stepEl.textContent = '[ 03 / 03 ] WORKSPACE READY';
        playKotoPluck(523.25, 1.35, 0.14, 0.00);
        playKotoPluck(659.25, 1.35, 0.13, 0.08);
        playKotoPluck(783.99, 1.45, 0.13, 0.16);
        playKotoPluck(1046.50, 1.55, 0.11, 0.25);
      }
      if (pctEl) pctEl.textContent = '100%';
      triggerScan();
    }, verifyMs));

    // Q6: Pre-warm live backdrop while overlay is still opaque so exit dissolve has 0 stutter
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (!finished && typeof setBootBgPaused === 'function') setBootBgPaused(false);
    }, Math.max(verifyMs + 200, totalMs - 280)));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      finishBoot(false);
    }, totalMs));

    const skipBtn = document.getElementById('agy-boot-skip');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => finishBoot(true));
    }

    window.__AGY_BOOT_KEYDOWN__ = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finishBoot(true);
      }
    };
    window.addEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
    // Avoid unused warning if OffscreenCanvas not present
    void usedWorker;
  }

  mountBootSequence(forceReplay, modeOverride);
};
