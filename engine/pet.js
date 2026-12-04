window.__AGY_LAZY_PET__ = function(helpers) {
  const {
    PET_ID,
    PET_STYLE_ID,
    PET_POS_KEY,
    PET_SLEEP_KEY,
    getState,
    playStageSfx,
    releaseOneShotModule,
  } = helpers;
  const petStyleId = PET_STYLE_ID || 'agy-pet-styles';

  function ensurePetStyles() {
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!baseMedia) return;
    const baseLink = document.getElementById('antigravity-custom-theme-base-css');
    const verMatch = baseLink ? String(baseLink.getAttribute('href') || '').match(/[?&]v=([^&]+)/) : null;
    const qs = verMatch ? `?v=${verMatch[1]}` : '';
    const wantHref = `${baseMedia}/engine/pet.css${qs}`;
    let el = document.getElementById(petStyleId);
    if (el && el.tagName !== 'LINK') {
      el.remove();
      el = null;
    }
    if (!el) {
      el = document.createElement('link');
      el.id = petStyleId;
      el.rel = 'stylesheet';
      el.href = wantHref;
      (document.head || document.documentElement).appendChild(el);
    } else if (el.getAttribute('href') !== wantHref) {
      el.href = wantHref;
    }
  }

  const PET_XP_KEY = 'agy_pet_xp_v1';
  const PET_LV_STEPS = [0, 6, 16, 30, 50, 75, 110, 155, 210, 280];

  const PET_LINES_NORMAL = [
    'Gâu~ Yuki canh khung chat nè! ✦',
    'Vẫy đuôi cổ vũ Minh nè!',
    'Cố lên Minh! Săn flag thôi ★',
    'M1 Pro đang mát rượi ~',
    'Shift+Click để ném bóng cho Yuki!',
    'Click đúp để Yuki xoay 360°!',
    'Chuột phải để Yuki đi ngủ Zzz',
  ];
  const PET_LINES_NORMAL_L2 = [
    'Burp Suite sẵn sàng chưa? Quét SQLi thôi! ✦',
    'OWASP Top 10 hôm nay cày tới mục nào rồi?',
  ];
  const PET_LINES_NORMAL_L4 = [
    'Pipeline TF-IDF + Logistic Regression mượt quá! ★',
    'NCKH CVE Scanner: giữ recall thật cao nha Minh!',
  ];
  const PET_LINES_NORMAL_L6 = [
    'Chế độ OSCP Try Harder — check từng payload kỹ! 🔥',
    'Yuki Lv.Max Guard! Cậu chủ + Yuki bất bại ★',
  ];

  const PET_LINES_JARVIS = [
    'SOLARIS NEURAL CORE NOMINAL, SIR.',
    'SYNAPTIC MATRICES AT 100% OUTPUT.',
    'STANDING BY FOR COMMANDS, SIR.',
    'METAL WEBGL2 · JW-4C LOCKED.',
    'SHIFT+CLICK: ARC CRYSTAL CAPTURE.',
    'DBL-CLICK: GYRO OVERDRIVE.',
    'RIGHT-CLICK: LOW-POWER STANDBY.',
  ];
  const PET_LINES_JARVIS_L2 = [
    'BURP PROXY STANDBY · WEB RECON READY.',
    'OWASP TOP 10 HEURISTICS ENGAGED, SIR.',
  ];
  const PET_LINES_JARVIS_L4 = [
    'NVD / CVE TF-IDF VECTORIZER CALIBRATED.',
    'NCKH ML PIPELINE: CLASSIFIER OPTIMAL.',
  ];
  const PET_LINES_JARVIS_L6 = [
    'OSCP LAB TELEMETRY · ZERO FALSE POSITIVES.',
    'SYMBIOTE BOND MAXIMIZED · GUARDIAN ONLINE.',
  ];

  function loadPetXp() {
    try {
      const n = parseInt(localStorage.getItem(PET_XP_KEY) || '0', 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) {
      return 0;
    }
  }

  function savePetXp(xp) {
    try { localStorage.setItem(PET_XP_KEY, String(Math.max(0, Math.floor(xp)))); } catch (e) {}
  }

  function calcPetLv(xp) {
    for (let i = PET_LV_STEPS.length - 1; i >= 0; i--) {
      if (xp >= PET_LV_STEPS[i]) return i + 1;
    }
    return 1;
  }

  function syncPetLvBadge(pet, lv, pop = false) {
    if (!pet) return;
    pet.dataset.agyPetLv = String(lv);
    const badge = pet.querySelector('.agy-pet-lv');
    if (!badge) return;
    badge.textContent = `Lv.${lv}`;
    if (pop) {
      badge.classList.remove('agy-pet-lv-up');
      void badge.offsetWidth;
      badge.classList.add('agy-pet-lv-up');
      if (window.__AGY_PET_LV_T__) clearTimeout(window.__AGY_PET_LV_T__);
      window.__AGY_PET_LV_T__ = setTimeout(() => {
        window.__AGY_PET_LV_T__ = 0;
        const b = document.querySelector(`#${PET_ID} .agy-pet-lv`);
        if (b) b.classList.remove('agy-pet-lv-up');
      }, 1500);
    }
  }

  function getPetLinePool(isJ, lv) {
    const base = isJ ? PET_LINES_JARVIS : PET_LINES_NORMAL;
    const pool = base.slice();
    if (lv >= 2) pool.push(...(isJ ? PET_LINES_JARVIS_L2 : PET_LINES_NORMAL_L2));
    if (lv >= 4) pool.push(...(isJ ? PET_LINES_JARVIS_L4 : PET_LINES_NORMAL_L4));
    if (lv >= 6) pool.push(...(isJ ? PET_LINES_JARVIS_L6 : PET_LINES_NORMAL_L6));
    return pool;
  }

  function addPetXp(pet, delta = 1, silent = false) {
    const curXp = loadPetXp();
    const oldLv = calcPetLv(curXp);
    const nextXp = Math.max(0, curXp + delta);
    savePetXp(nextXp);
    const newLv = calcPetLv(nextXp);
    const leveledUp = newLv > oldLv;
    syncPetLvBadge(pet, newLv, leveledUp);
    if (leveledUp && pet && pet.isConnected && pet.dataset.agyPetSleep !== '1') {
      const isJ = Boolean(getState().jarvisMode);
      spawnPetSpark(pet, isJ ? '◈★◈' : '★✦★');
      if (!silent) {
        showPetBubble(pet, isJ ? `NEURAL CORE UPGRADED · Lv.${newLv} ◈` : `Lên cấp Lv.${newLv}! Mở khóa thoại mới ★`, 2600);
      }
    }
    return { xp: nextXp, lv: newLv, leveledUp };
  }

  function syncPetTimeAccessory(pet) {
    if (!pet) return false;
    const h = new Date().getHours();
    const isNight = (h >= 23 || h < 5);
    if (isNight) {
      if (pet.dataset.agyPetNight !== '1') pet.dataset.agyPetNight = '1';
    } else if (pet.dataset.agyPetNight) {
      delete pet.dataset.agyPetNight;
    }
    return isNight;
  }

  let lastHotToastTs = 0;
  function syncPetThermal(pet, telem) {
    if (!pet || !telem) return;
    const cpu = Number(telem.cpuPct);
    if (!Number.isFinite(cpu)) return;
    if (cpu >= 75) {
      if (pet.dataset.agyPetHot !== '1') {
        pet.dataset.agyPetHot = '1';
        const now = Date.now();
        if (pet.dataset.agyPetSleep !== '1' && !document.hidden && now - lastHotToastTs > 120000) {
          lastHotToastTs = now;
          const isJ = Boolean(getState().jarvisMode);
          showPetBubble(
            pet,
            isJ ? `THERMAL LOAD ${Math.round(cpu)}% · COOLING ON` : `CPU ${Math.round(cpu)}% rồi! Bật quạt mát nè 💨`,
            2400
          );
        }
      }
    } else if (cpu <= 65 && pet.dataset.agyPetHot) {
      delete pet.dataset.agyPetHot;
    }
  }

  function removeComposerPet() {
    if (window.__AGY_PET_AC__) {
      try { window.__AGY_PET_AC__.abort(); } catch (e) {}
      window.__AGY_PET_AC__ = null;
    }
    [
      '__AGY_PET_BUBBLE_T__',
      '__AGY_PET_ANIM_T__',
      '__AGY_PET_DONE_T__',
      '__AGY_PET_BONGO_T__',
      '__AGY_PET_PLAY_T__',
      '__AGY_PET_TOY_T__',
      '__AGY_PET_LV_T__',
      '__AGY_PET_FETCH_T1__',
      '__AGY_PET_FETCH_T2__',
      '__AGY_PET_FETCH_T3__',
    ].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
    });
    clearPetArcTimers();
    ['__AGY_PET_PLAY_INT__', '__AGY_PET_NIGHT_INT__'].forEach((k) => {
      if (window[k]) { clearInterval(window[k]); window[k] = 0; }
    });
    window.__AGY_PET_BONGO__ = null;
    window.__AGY_PET_PLAY_NOW__ = null;
    window.__AGY_PET_LONG_ARC__ = null;
    ['agy-pet-fetch-toy', 'agy-pet-solar-beam', 'agy-pet-arc-stage'].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.remove();
    });
    const old = document.getElementById(PET_ID);
    if (old) old.remove();
    const stEl = document.getElementById(petStyleId);
    if (stEl) stEl.remove();
    if (document.documentElement) delete document.documentElement.dataset.agyPet;
    window.__AGY_PET_INST__ = null;
    if (typeof releaseOneShotModule === 'function') releaseOneShotModule('pet');
  }

  function showPetBubble(pet, msg, ms = 2200) {
    if (!pet) return;
    const bub = pet.querySelector('.agy-pet-bubble');
    if (!bub) return;
    bub.textContent = msg;
    bub.classList.add('show');
    if (window.__AGY_PET_BUBBLE_T__) clearTimeout(window.__AGY_PET_BUBBLE_T__);
    window.__AGY_PET_BUBBLE_T__ = setTimeout(() => {
      window.__AGY_PET_BUBBLE_T__ = 0;
      const b = document.querySelector(`#${PET_ID} .agy-pet-bubble`);
      if (b) b.classList.remove('show');
    }, ms);
  }

  function spawnPetSpark(pet, sym) {
    if (!pet) return;
    const sp = document.createElement('span');
    sp.className = 'agy-pet-spark';
    sp.textContent = sym;
    pet.appendChild(sp);
    setTimeout(() => sp.remove(), 780);
  }

  function clearPetArcTimers() {
    if (window.__AGY_PET_ARC_RAF__) {
      cancelAnimationFrame(window.__AGY_PET_ARC_RAF__);
      window.__AGY_PET_ARC_RAF__ = 0;
    }
    [
      '__AGY_PET_ARC_T__',
      '__AGY_PET_ARC_STEP_T__',
      '__AGY_PET_ARC_OFF_T__',
      '__AGY_PET_LONG_ARC_HIT_T__',
      '__AGY_PET_LONG_ARC_T1__',
      '__AGY_PET_LONG_ARC_T2__',
      '__AGY_PET_LONG_ARC_T3__',
      '__AGY_PET_LONG_ARC_OFF_T__',
    ].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
    });
  }

  function clearPetArcVisual(pet) {
    if (!pet) return;
    pet.classList.remove('agy-pet-arcing');
  }

  const PET_ARC_STAGE_ID = 'agy-pet-arc-stage';
  const PET_ARC_THICK = 1.25;
  const PET_ARC_SPEED = 0.65;
  let activeArcItems = [];

  function parseCssRgbTriplet(raw, fallback) {
    const parts = String(raw || '').split(',').map((s) => parseFloat(s.trim())).filter((n) => Number.isFinite(n));
    if (parts.length >= 3) {
      return [
        Math.max(0, Math.min(255, Math.round(parts[0]))),
        Math.max(0, Math.min(255, Math.round(parts[1]))),
        Math.max(0, Math.min(255, Math.round(parts[2]))),
      ];
    }
    return fallback;
  }

  function mixRgb(a, b, t) {
    const k = Math.max(0, Math.min(1, t));
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
    ];
  }

  function readCoreLightningPalette() {
    const root = document.documentElement;
    const cs = root && typeof window.getComputedStyle === 'function' ? window.getComputedStyle(root) : null;
    if (!cs) {
      return { p1: [56, 210, 232], p2: [229, 185, 92], p3: [157, 231, 244] };
    }
    return {
      p1: parseCssRgbTriplet(cs.getPropertyValue('--agy-j-rgb'), [56, 210, 232]),
      p2: parseCssRgbTriplet(cs.getPropertyValue('--agy-j-sec-rgb'), [229, 185, 92]),
      p3: parseCssRgbTriplet(cs.getPropertyValue('--agy-j-hi-rgb'), [157, 231, 244]),
    };
  }

  function resolveBoltColors(pal, colMix) {
    const vMain = mixRgb(pal.p1, pal.p2, Math.max(0, Math.min(1, colMix * 0.48)));
    return {
      coronaRgb: mixRgb(vMain, pal.p3, 0.35),
      haloRgb: vMain,
      sheathRgb: mixRgb(pal.p3, [255, 255, 255], 0.52),
    };
  }

  function ensurePetArcCanvas() {
    let stage = document.getElementById(PET_ARC_STAGE_ID);
    if (stage && stage.tagName !== 'CANVAS') {
      stage.remove();
      stage = null;
    }
    if (!stage && document.body) {
      stage = document.createElement('canvas');
      stage.id = PET_ARC_STAGE_ID;
      stage.setAttribute('aria-hidden', 'true');
      document.body.appendChild(stage);
    }
    if (!stage) return null;
    const vw = Math.max(1, window.innerWidth || 1280);
    const vh = Math.max(1, window.innerHeight || 720);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const pw = Math.round(vw * dpr);
    const ph = Math.round(vh * dpr);
    if (stage.width !== pw || stage.height !== ph) {
      stage.width = pw;
      stage.height = ph;
    }
    const ctx = stage.getContext('2d');
    if (!ctx) return null;
    return { canvas: stage, ctx, vw, vh, dpr };
  }

  function signedSpike() {
    return ((Math.random() - 0.5) + (Math.random() - 0.5)) * 1.15;
  }

  function subdivideFractal(p0, p1, displace, depth) {
    let pts = [{ x: p0.x, y: p0.y }, { x: p1.x, y: p1.y }];
    let disp = displace;
    for (let d = 0; d < depth; d++) {
      const next = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const skew = 0.36 + Math.random() * 0.28;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const off = signedSpike() * disp;
        next.push({ x: a.x + dx * skew + nx * off, y: a.y + dy * skew + ny * off });
        next.push(b);
      }
      pts = next;
      disp *= 0.50;
    }
    return pts;
  }

  function getRoundedRectMetrics(rect, radius = 18) {
    const width = Math.max(4, (rect.right - rect.left) || rect.width || 4);
    const height = Math.max(4, (rect.bottom - rect.top) || rect.height || 4);
    const left = rect.left;
    const top = rect.top;
    const right = left + width;
    const bottom = top + height;
    const r = Math.max(2, Math.min(radius || 18, width * 0.45, height * 0.45));
    const lTop = Math.max(0, width - 2 * r);
    const lSide = Math.max(0, height - 2 * r);
    const lArc = (Math.PI * 0.5) * r;
    const P = Math.max(1, 2 * lTop + 2 * lSide + 4 * lArc);
    return { left, top, right, bottom, r, lTop, lSide, lArc, P };
  }

  function sampleRectPerimeter(m, s) {
    let d = ((s % m.P) + m.P) % m.P;
    const { left, top, right, bottom, r, lTop, lSide, lArc } = m;
    if (d < lTop) return { x: left + r + d, y: top, nx: 0, ny: -1 };
    d -= lTop;
    if (d < lArc) {
      const th = -Math.PI * 0.5 + (lArc > 0 ? d / r : 0);
      const nx = Math.cos(th);
      const ny = Math.sin(th);
      return { x: right - r + r * nx, y: top + r + r * ny, nx, ny };
    }
    d -= lArc;
    if (d < lSide) return { x: right, y: top + r + d, nx: 1, ny: 0 };
    d -= lSide;
    if (d < lArc) {
      const th = lArc > 0 ? d / r : 0;
      const nx = Math.cos(th);
      const ny = Math.sin(th);
      return { x: right - r + r * nx, y: bottom - r + r * ny, nx, ny };
    }
    d -= lArc;
    if (d < lTop) return { x: right - r - d, y: bottom, nx: 0, ny: 1 };
    d -= lTop;
    if (d < lArc) {
      const th = Math.PI * 0.5 + (lArc > 0 ? d / r : 0);
      const nx = Math.cos(th);
      const ny = Math.sin(th);
      return { x: left + r + r * nx, y: bottom - r + r * ny, nx, ny };
    }
    d -= lArc;
    if (d < lSide) return { x: left, y: bottom - r - d, nx: -1, ny: 0 };
    d -= lSide;
    const th = Math.PI + (lArc > 0 ? d / r : 0);
    const nx = Math.cos(th);
    const ny = Math.sin(th);
    return { x: left + r + r * nx, y: top + r + r * ny, nx, ny };
  }

  function projectPointToPerimeterS(m, x, y) {
    const { left, top, right, bottom, r, lTop, lSide, lArc, P } = m;
    const cxL = left + r;
    const cxR = right - r;
    const cyT = top + r;
    const cyB = bottom - r;
    let s = 0;
    if (x <= cxL && y <= cyT && !(x === cxL && y === cyT)) {
      let ang = Math.atan2(y - cyT, x - cxL);
      if (ang < 0) ang += Math.PI * 2;
      const th = Math.max(Math.PI, Math.min(Math.PI * 1.5, ang));
      s = 2 * lTop + 3 * lArc + 2 * lSide + (th - Math.PI) * r;
    } else if (x >= cxR && y <= cyT && !(x === cxR && y === cyT)) {
      const th = Math.max(-Math.PI * 0.5, Math.min(0, Math.atan2(y - cyT, x - cxR)));
      s = lTop + (th + Math.PI * 0.5) * r;
    } else if (x >= cxR && y >= cyB && !(x === cxR && y === cyB)) {
      const th = Math.max(0, Math.min(Math.PI * 0.5, Math.atan2(y - cyB, x - cxR)));
      s = lTop + lArc + lSide + th * r;
    } else if (x <= cxL && y >= cyB && !(x === cxL && y === cyB)) {
      const th = Math.max(Math.PI * 0.5, Math.min(Math.PI, Math.atan2(y - cyB, x - cxL)));
      s = 2 * lTop + 2 * lArc + lSide + (th - Math.PI * 0.5) * r;
    } else if (y < cyT) {
      s = Math.max(0, Math.min(lTop, x - cxL));
    } else if (y > cyB) {
      s = lTop + 2 * lArc + lSide + Math.max(0, Math.min(lTop, cxR - x));
    } else if (x > cxR) {
      s = lTop + lArc + Math.max(0, Math.min(lSide, y - cyT));
    } else if (x < cxL) {
      s = 2 * lTop + 3 * lArc + lSide + Math.max(0, Math.min(lSide, cyB - y));
    } else {
      const dTop = Math.abs(y - top);
      const dBot = Math.abs(bottom - y);
      const dLeft = Math.abs(x - left);
      const dRight = Math.abs(right - x);
      const minD = Math.min(dTop, dBot, dLeft, dRight);
      if (minD === dTop) s = Math.max(0, Math.min(lTop, x - cxL));
      else if (minD === dBot) s = lTop + 2 * lArc + lSide + Math.max(0, Math.min(lTop, cxR - x));
      else if (minD === dRight) s = lTop + lArc + Math.max(0, Math.min(lSide, y - cyT));
      else s = 2 * lTop + 3 * lArc + lSide + Math.max(0, Math.min(lSide, cyB - y));
    }
    return ((s % P) + P) % P;
  }

  function createWeavingBoltSpec(m, sStart, sDelta, opts = {}) {
    const outMin = opts.outMin !== undefined ? opts.outMin : 16;
    const outMax = opts.outMax !== undefined ? opts.outMax : 42;
    const pStart = sampleRectPerimeter(m, sStart);
    const pEnd = sampleRectPerimeter(m, sStart + sDelta);
    const inOff0 = -7 + Math.random() * 11;
    const inOff1 = -9 + Math.random() * 13;
    const startPt = { x: pStart.x + pStart.nx * inOff0, y: pStart.y + pStart.ny * inOff0 };
    const endPt = { x: pEnd.x + pEnd.nx * inOff1, y: pEnd.y + pEnd.ny * inOff1 };
    const elbows = [startPt];
    const spanPx = Math.abs(sDelta);
    const numElbows = (spanPx > 125 && Math.random() < 0.72) ? 2 : 1;
    if (numElbows === 1) {
      const f1 = 0.35 + Math.random() * 0.32;
      const pm = sampleRectPerimeter(m, sStart + sDelta * f1);
      const lift = outMin + Math.random() * (outMax - outMin);
      elbows.push({ x: pm.x + pm.nx * lift, y: pm.y + pm.ny * lift });
    } else {
      const f1 = 0.28 + Math.random() * 0.16;
      const f2 = 0.64 + Math.random() * 0.16;
      const p1 = sampleRectPerimeter(m, sStart + sDelta * f1);
      const p2 = sampleRectPerimeter(m, sStart + sDelta * f2);
      const arch1 = outMin + Math.random() * (outMax - outMin);
      const dip = Math.random() < 0.65 ? (-10 + Math.random() * 12) : (outMin * 0.55 + Math.random() * 10);
      elbows.push({ x: p1.x + p1.nx * arch1, y: p1.y + p1.ny * arch1 });
      elbows.push({ x: p2.x + p2.nx * dip, y: p2.y + p2.ny * dip });
      if (dip < 4 && Math.random() < 0.70) {
        const p3 = sampleRectPerimeter(m, sStart + sDelta * 0.86);
        elbows.push({ x: p3.x + p3.nx * (outMin * 0.65), y: p3.y + p3.ny * (outMin * 0.65) });
      }
    }
    elbows.push(endPt);
    return {
      waypoints: elbows,
      displace: opts.displace !== undefined ? opts.displace : Math.min(18, Math.max(8, spanPx * 0.085)),
      startPt,
      endPt,
    };
  }

  function generateRealisticBolt(waypoints, opts = {}) {
    const trunkW = opts.trunkW !== undefined ? opts.trunkW : 1.45;
    const displaceBase = opts.displace !== undefined ? opts.displace : 11;
    const forkDensity = opts.forkDensity !== undefined ? opts.forkDensity : 1.0;
    const depth = opts.depth !== undefined ? opts.depth : 4;
    let mainPts = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const legLen = Math.hypot(waypoints[i + 1].x - waypoints[i].x, waypoints[i + 1].y - waypoints[i].y);
      const disp = Math.min(displaceBase, Math.max(5.0, legLen * 0.14));
      const sub = subdivideFractal(waypoints[i], waypoints[i + 1], disp, depth);
      if (i > 0) sub.shift();
      mainPts = mainPts.concat(sub);
    }
    const segments = [];
    const nSeg = Math.max(1, mainPts.length - 1);
    for (let i = 0; i < nSeg; i++) {
      const f0 = i / nSeg;
      const f1 = (i + 1) / nSeg;
      const taper = opts.isMainStrike ? (1 - 0.16 * f0) : (0.92 - 0.18 * f0);
      segments.push({
        x0: mainPts[i].x,
        y0: mainPts[i].y,
        x1: mainPts[i + 1].x,
        y1: mainPts[i + 1].y,
        w: trunkW * taper,
        t0: f0,
        t1: f1,
        isBranch: false,
      });
    }
    const maxForks = Math.round((opts.isMainStrike ? 4 : 3) * forkDensity);
    let spawnedForks = 0;
    const stride = Math.max(3, Math.floor(mainPts.length / (maxForks + 2)));
    for (let i = 3; i < mainPts.length - 3 && spawnedForks < maxForks; i += stride) {
      if (Math.random() > 0.74 * Math.min(1.2, forkDensity)) continue;
      spawnedForks += 1;
      const root = mainPts[i];
      const prev = mainPts[Math.max(0, i - 2)];
      const next = mainPts[Math.min(mainPts.length - 1, i + 2)];
      const fwdAng = Math.atan2(next.y - prev.y, next.x - prev.x);
      const side = Math.random() < 0.5 ? 1 : -1;
      const forkAng = fwdAng + side * (0.38 + Math.random() * 0.56);
      const forkLen = (opts.isMainStrike ? 22 : 14) + Math.random() * (opts.isMainStrike ? 32 : 24) * forkDensity;
      const fEnd = { x: root.x + Math.cos(forkAng) * forkLen, y: root.y + Math.sin(forkAng) * forkLen };
      const fPts = subdivideFractal(root, fEnd, forkLen * 0.24, 3);
      const parentT = i / nSeg;
      const bSpan = (1 - parentT) * 0.72 + 0.12;
      const bn = Math.max(1, fPts.length - 1);
      for (let b = 0; b < bn; b++) {
        const bf = b / bn;
        segments.push({
          x0: fPts[b].x,
          y0: fPts[b].y,
          x1: fPts[b + 1].x,
          y1: fPts[b + 1].y,
          w: Math.max(0.24, trunkW * (0.52 * (1 - bf * 0.78))),
          t0: Math.min(0.99, parentT + bf * bSpan),
          t1: Math.min(1.0, parentT + ((b + 1) / bn) * bSpan),
          isBranch: true,
        });
      }
      if (forkDensity >= 0.9 && fPts.length >= 4 && Math.random() < 0.48 * forkDensity) {
        const twIdx = Math.floor(fPts.length * 0.42);
        const twRoot = fPts[twIdx];
        const twAng = forkAng + (Math.random() < 0.5 ? 1 : -1) * (0.42 + Math.random() * 0.45);
        const twLen = forkLen * (0.36 + Math.random() * 0.24);
        const twPts = subdivideFractal(twRoot, { x: twRoot.x + Math.cos(twAng) * twLen, y: twRoot.y + Math.sin(twAng) * twLen }, twLen * 0.22, 2);
        const tn = Math.max(1, twPts.length - 1);
        const twT0 = Math.min(0.98, parentT + 0.24 * bSpan);
        for (let k = 0; k < tn; k++) {
          segments.push({
            x0: twPts[k].x,
            y0: twPts[k].y,
            x1: twPts[k + 1].x,
            y1: twPts[k + 1].y,
            w: Math.max(0.18, trunkW * 0.26 * (1 - (k / tn) * 0.75)),
            t0: twT0 + (k / tn) * 0.25,
            t1: Math.min(1.0, twT0 + ((k + 1) / tn) * 0.25),
            isBranch: true,
          });
        }
      }
    }
    return {
      segments,
      startPt: opts.startPt || waypoints[0],
      endPt: opts.endPt || waypoints[waypoints.length - 1],
      isMainStrike: Boolean(opts.isMainStrike),
      growMs: opts.growMs !== undefined ? opts.growMs : 28,
      lifeMs: opts.lifeMs !== undefined ? opts.lifeMs : 175,
      bounceStart: opts.bounceStart !== undefined ? opts.bounceStart : !opts.isMainStrike,
      bounceEnd: opts.bounceEnd !== undefined ? opts.bounceEnd : true,
    };
  }

  function computeBoltEnvelope(age, growMs, lifeMs) {
    if (age < 0 || age > lifeMs) return { visible: false, prog: 0, bri: 0, whiteMult: 0 };
    if (age <= growMs) {
      const pf = age / Math.max(1, growMs);
      return { visible: true, prog: Math.min(1, pf), bri: 0.72 + 0.28 * pf, whiteMult: 0.92 };
    }
    const post = (age - growMs) / Math.max(1, lifeMs - growMs);
    let bri = 1.0;
    if (post < 0.14) bri = 1.18 - post * 1.2;
    else if (post < 0.27) bri = 0.32 + ((post - 0.14) / 0.13) * 0.22;
    else if (post < 0.42) bri = 0.54 + Math.sin(((post - 0.27) / 0.15) * Math.PI) * 0.42;
    else bri = Math.pow(Math.max(0, 1 - (post - 0.42) / 0.58), 1.65) * 0.84;
    const whiteMult = post < 0.62 ? 1.0 : Math.max(0, 1 - (post - 0.62) / 0.30);
    return { visible: bri > 0.015, prog: 1, bri, whiteMult };
  }

  function drawBounceLight(ctx, x, y, radius, rgb, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(255,255,255,${(alpha * 0.45).toFixed(3)})`);
    g.addColorStop(0.24, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.35).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRealisticBolt(ctx, bolt, age, colors, thickScale, shimmerPhase) {
    const env = computeBoltEnvelope(age, bolt.growMs, bolt.lifeMs);
    if (!env.visible) return;
    if (bolt.bounceStart && bolt.startPt) {
      drawBounceLight(ctx, bolt.startPt.x, bolt.startPt.y, 26, colors.haloRgb, env.bri * 0.28);
    }
    if (bolt.bounceEnd && bolt.endPt) {
      drawBounceLight(ctx, bolt.endPt.x, bolt.endPt.y, bolt.isMainStrike ? 46 : 24, colors.haloRgb, env.bri * (bolt.isMainStrike ? 0.52 : 0.26));
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const segs = bolt.segments;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.t0 > env.prog) continue;
      let x1 = s.x1;
      let y1 = s.y1;
      if (s.t1 > env.prog) {
        const subF = Math.max(0, Math.min(1, (env.prog - s.t0) / Math.max(0.001, s.t1 - s.t0)));
        x1 = s.x0 + (s.x1 - s.x0) * subF;
        y1 = s.y0 + (s.y1 - s.y0) * subF;
      }
      const jx = Math.sin(shimmerPhase * 1.7 + i * 2.3) * 0.55;
      const jy = Math.cos(shimmerPhase * 1.9 + i * 1.9) * 0.55;
      const ax = s.x0 + jx * (i === 0 ? 0 : 0.7);
      const ay = s.y0 + jy * (i === 0 ? 0 : 0.7);
      const bx = x1 + jx;
      const by = y1 + jy;
      const w = s.w * thickScale;
      const bri = env.bri * (s.isBranch ? 0.78 : 1.0);

      ctx.strokeStyle = `rgba(${colors.coronaRgb[0]},${colors.coronaRgb[1]},${colors.coronaRgb[2]},${Math.min(0.24, 0.08 * bri).toFixed(3)})`;
      ctx.lineWidth = w * 6.8;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

      ctx.strokeStyle = `rgba(${colors.haloRgb[0]},${colors.haloRgb[1]},${colors.haloRgb[2]},${Math.min(0.56, 0.34 * bri).toFixed(3)})`;
      ctx.lineWidth = w * 2.7;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

      ctx.strokeStyle = `rgba(${colors.sheathRgb[0]},${colors.sheathRgb[1]},${colors.sheathRgb[2]},${Math.min(0.92, 0.78 * bri).toFixed(3)})`;
      ctx.lineWidth = w * 1.25;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

      const wAlpha = Math.min(1, 1.05 * bri * env.whiteMult);
      if (wAlpha > 0.03) {
        ctx.strokeStyle = `rgba(255,255,255,${wAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.38, w * 0.56);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function clearLongArcStage() {
    activeArcItems = [];
    if (window.__AGY_PET_LONG_ARC_HIT_T__) {
      clearTimeout(window.__AGY_PET_LONG_ARC_HIT_T__);
      window.__AGY_PET_LONG_ARC_HIT_T__ = 0;
    }
    if (window.__AGY_PET_ARC_RAF__) {
      cancelAnimationFrame(window.__AGY_PET_ARC_RAF__);
      window.__AGY_PET_ARC_RAF__ = 0;
    }
    document.querySelectorAll('.surface-composer.agy-comp-zapped').forEach((n) => n.classList.remove('agy-comp-zapped'));
    const miniCore = document.getElementById('agy-jarvis-composer-core');
    if (miniCore) miniCore.classList.remove('agy-core-zapped');
    const stage = document.getElementById(PET_ARC_STAGE_ID);
    if (!stage) return;
    stage.classList.remove('is-firing');
    if (stage.tagName === 'CANVAS') {
      const ctx = stage.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, stage.width || 1, stage.height || 1);
      }
      if (stage.width !== 0 || stage.height !== 0) {
        stage.width = 0;
        stage.height = 0;
      }
    }
  }
  window.__AGY_PET_STOP_ARCS__ = clearLongArcStage;

  function stepPetArcLoop(now) {
    if (document.hidden) {
      clearLongArcStage();
      return;
    }
    const info = ensurePetArcCanvas();
    if (!info || activeArcItems.length === 0) {
      clearLongArcStage();
      return;
    }
    const { canvas, ctx, vw, vh, dpr } = info;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    const shimmer = now * 0.045;
    const alive = [];
    for (let i = 0; i < activeArcItems.length; i++) {
      const it = activeArcItems[i];
      if (now < it.spawnAt) {
        alive.push(it);
        continue;
      }
      if (!it.spawned) {
        it.spawned = true;
        if (!it.bolt && typeof it.buildLate === 'function') it.bolt = it.buildLate();
        if (typeof it.onSpawn === 'function') it.onSpawn(it);
      }
      const age = now - it.spawnAt;
      if (it.bolt && age <= it.bolt.lifeMs) {
        drawRealisticBolt(ctx, it.bolt, age, it.colors, it.thick || PET_ARC_THICK, shimmer + i * 3.1);
        alive.push(it);
      }
    }
    activeArcItems = alive;
    if (activeArcItems.length === 0) {
      clearLongArcStage();
      return;
    }
    canvas.classList.add('is-firing');
    window.__AGY_PET_ARC_RAF__ = requestAnimationFrame(stepPetArcLoop);
  }

  function ensurePetArcLoopRunning() {
    if (window.__AGY_PET_ARC_RAF__) return;
    const info = ensurePetArcCanvas();
    if (!info) return;
    info.canvas.classList.add('is-firing');
    window.__AGY_PET_ARC_RAF__ = requestAnimationFrame(stepPetArcLoop);
  }

  function emitPetArcSfx(kind, px, vw, source) {
    if (typeof window.__AGY_JARVIS_ARC_SFX__ !== 'function') return;
    const pan = Math.max(-0.65, Math.min(0.65, ((px / Math.max(1, vw)) * 2 - 1) * 0.65));
    const sfxSrc = source === 'manual' ? 'pet_manual' : 'pet_ambient';
    window.__AGY_JARVIS_ARC_SFX__(kind, pan, sfxSrc);
  }

  function triggerPetLongStrike(targetMode = 'auto', source = 'ambient') {
    const pet = document.getElementById(PET_ID);
    if (!pet || !pet.isConnected || pet.dataset.agyPetSleep === '1' || document.hidden) return false;
    const st = getState();
    if (!st.jarvisMode || st.jarvisArcs === false) return false;
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

    const pr = pet.getBoundingClientRect();
    if (!pr || pr.width <= 0) return false;
    const x0 = pr.left + pr.width * 0.5;
    const y0 = pr.top + pr.height * 0.48;

    const comp = pet.closest('.surface-composer');
    const compCard = comp && comp.isConnected ? comp.querySelector('.surface-composer-card') : null;
    const perimEl = (compCard && compCard.isConnected && compCard.getClientRects().length > 0) ? compCard : comp;
    const cr = perimEl && perimEl.isConnected ? perimEl.getBoundingClientRect() : null;
    let perimRad = 18;
    if (perimEl && typeof window.getComputedStyle === 'function') {
      const parsed = parseFloat(window.getComputedStyle(perimEl).borderTopLeftRadius);
      if (Number.isFinite(parsed) && parsed > 0) perimRad = parsed;
    }
    const getLivePerimRect = () => {
      if (perimEl && perimEl.isConnected) {
        const live = perimEl.getBoundingClientRect();
        if (live && live.width >= 140 && live.height >= 40) return live;
      }
      return cr;
    };
    const miniCoreEl = document.getElementById('agy-jarvis-composer-core');
    const mcRect = miniCoreEl && miniCoreEl.isConnected ? miniCoreEl.getBoundingClientRect() : null;
    const miniCoreAvail = Boolean(
      mcRect
      && mcRect.width > 20
      && Math.hypot(mcRect.left + 12 - x0, mcRect.top + mcRect.height * 0.5 - y0) >= 75
    );

    const jc = window.__AGY_JARVIS_CENTER__;
    const core3dAvail = Boolean(
      st.jarvisBackdrop !== false
      && window.__AGY_JARVIS_WORKER_ACTIVE__
      && jc
      && Number.isFinite(jc.px)
      && Number.isFinite(jc.py)
      && Math.hypot(jc.px - x0, jc.py - y0) >= 85
    );

    const onHome = !document.querySelector('[data-testid="agent-response"], [data-testid="user-message"]');
    let resolvedMode = 'rim';
    if (targetMode === 'rim' || targetMode === 'chat') {
      resolvedMode = 'rim';
    } else if (targetMode === 'minicore') {
      resolvedMode = miniCoreAvail ? 'minicore' : 'rim';
    } else if (targetMode === 'core' || targetMode === 'core3d') {
      resolvedMode = core3dAvail ? 'core3d' : (miniCoreAvail ? 'minicore' : 'rim');
    } else {
      const pool = [{ mode: 'rim', w: 48 }];
      if (miniCoreAvail) pool.push({ mode: 'minicore', w: 32 });
      if (core3dAvail) pool.push({ mode: 'core3d', w: onHome ? 30 : 20 });
      const totalW = pool.reduce((s, it) => s + it.w, 0);
      let roll = Math.random() * totalW;
      for (let i = 0; i < pool.length; i++) {
        roll -= pool[i].w;
        if (roll <= 0) { resolvedMode = pool[i].mode; break; }
      }
    }

    let x1;
    let y1;
    if (resolvedMode === 'minicore' && mcRect) {
      x1 = mcRect.left + 12;
      y1 = mcRect.top + mcRect.height * 0.5;
    } else if (resolvedMode === 'core3d' && core3dAvail) {
      x1 = jc.px + (Math.random() - 0.5) * 18;
      y1 = jc.py + (Math.random() - 0.5) * 18;
    } else {
      const vw = Math.max(320, window.innerWidth || 1280);
      const vh = Math.max(240, window.innerHeight || 720);
      const rect = (cr && cr.width >= 140 && cr.height >= 40)
        ? cr
        : { left: vw * 0.15, top: vh * 0.78, right: vw * 0.85, bottom: vh * 0.92, width: vw * 0.70, height: vh * 0.14 };
      const petOnRight = x0 >= rect.left + rect.width * 0.5;
      const farX = petOnRight ? rect.left + 18 : rect.right - 18;
      const spot = Math.floor(Math.random() * 4);
      if (spot === 0) {
        x1 = petOnRight
          ? rect.left + rect.width * (0.64 + Math.random() * 0.24)
          : rect.left + rect.width * (0.14 + Math.random() * 0.26);
        y1 = rect.top + 1;
      } else if (spot === 1) {
        const promptEl = document.getElementById('agy-prompt-pill');
        const prP = promptEl && promptEl.isConnected ? promptEl.getBoundingClientRect() : null;
        if (prP && prP.width > 16 && Math.hypot(prP.left + prP.width * 0.5 - x0, prP.top + 4 - y0) >= 70) {
          x1 = prP.left + prP.width * 0.5;
          y1 = prP.top + 4;
        } else {
          x1 = farX;
          y1 = rect.top + 2;
        }
      } else if (spot === 2) {
        const leftDist = Math.abs(x0 - rect.left);
        const rightDist = Math.abs(rect.right - x0);
        x1 = leftDist >= rightDist ? rect.left + 1 : rect.right - 1;
        y1 = rect.top + rect.height * (0.35 + Math.random() * 0.58);
      } else {
        x1 = rect.left + rect.width * (0.20 + Math.random() * 0.65);
        y1 = rect.bottom - 1;
      }
      if (Math.hypot(x1 - x0, y1 - y0) < 70) {
        x1 = farX;
        y1 = rect.top + 2;
      }
    }

    const info = ensurePetArcCanvas();
    if (!info) return false;

    [
      '__AGY_PET_LONG_ARC_HIT_T__',
      '__AGY_PET_LONG_ARC_T1__',
      '__AGY_PET_LONG_ARC_T2__',
      '__AGY_PET_LONG_ARC_T3__',
      '__AGY_PET_LONG_ARC_OFF_T__',
    ].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
    });
    activeArcItems = [];
    document.querySelectorAll('.surface-composer.agy-comp-zapped').forEach((n) => n.classList.remove('agy-comp-zapped'));
    if (miniCoreEl) miniCoreEl.classList.remove('agy-core-zapped');

    triggerPetArcBurst(pet, 2, source, true);

    const pal = readCoreLightningPalette();
    const now = performance.now();

    if (resolvedMode === 'core3d') {
      const midX = (x0 + x1) * 0.5 + (Math.random() - 0.5) * 28;
      const midY = (y0 + y1) * 0.5 + (Math.random() - 0.5) * 22;
      activeArcItems.push({
        spawnAt: now,
        spawned: false,
        colors: resolveBoltColors(pal, Math.random()),
        thick: PET_ARC_THICK * 1.08,
        bolt: generateRealisticBolt(
          [{ x: x0, y: y0 }, { x: midX, y: midY }, { x: x1, y: y1 }],
          { trunkW: 1.90, displace: 22, depth: 4, forkDensity: 1.25, isMainStrike: true, growMs: 36, lifeMs: 340, startPt: { x: x0, y: y0 }, endPt: { x: x1, y: y1 }, bounceStart: false }
        ),
        onSpawn: () => {
          emitPetArcSfx('pet_strike', (x0 + x1) * 0.5, info.vw, source);
          window.__AGY_PET_LONG_ARC_HIT_T__ = setTimeout(() => {
            window.__AGY_PET_LONG_ARC_HIT_T__ = 0;
            if (!document.hidden && typeof window.__AGY_JARVIS_PET_ZAP__ === 'function') {
              window.__AGY_JARVIS_PET_ZAP__(source);
            }
          }, 42);
        },
      });
    } else {
      const midX = x0 - (12 + Math.random() * 14);
      const midY = (y0 + y1) * 0.5 + (Math.random() - 0.5) * 8;
      activeArcItems.push({
        spawnAt: now,
        spawned: false,
        colors: resolveBoltColors(pal, Math.random()),
        thick: PET_ARC_THICK,
        bolt: generateRealisticBolt(
          [{ x: x0, y: y0 }, { x: midX, y: midY }, { x: x1, y: y1 }],
          { trunkW: 1.85, displace: 14, depth: 4, forkDensity: 1.05, isMainStrike: true, growMs: 26, lifeMs: 235, startPt: { x: x0, y: y0 }, endPt: { x: x1, y: y1 }, bounceStart: false }
        ),
        onSpawn: () => {
          emitPetArcSfx('pet_strike', x1, info.vw, source);
          window.__AGY_PET_LONG_ARC_HIT_T__ = setTimeout(() => {
            window.__AGY_PET_LONG_ARC_HIT_T__ = 0;
            if (document.hidden) return;
            if (comp && comp.isConnected) comp.classList.add('agy-comp-zapped');
            if (resolvedMode === 'minicore' || Math.random() < 0.35) {
              const mc = document.getElementById('agy-jarvis-composer-core');
              if (mc) mc.classList.add('agy-core-zapped');
            }
          }, 28);
        },
      });

      if (cr && cr.width >= 140 && cr.height >= 40) {
        const initM = getRoundedRectMetrics(cr, perimRad);
        const sHit = projectPointToPerimeterS(initM, x1, y1);
        const zoneSpecs = [
          (m) => [m.lTop * 0.92, -(m.lTop * 0.22)],
          (m) => [m.lTop * 0.72, -(m.lTop * 0.24)],
          (m) => [m.lTop * 0.48, -(m.lTop * 0.25)],
          (m) => [m.lTop * 0.22, -(m.lTop * 0.24)],
          (m) => [0, -(m.lArc * 1.9 + m.lSide * 0.9)],
          (m) => [m.lTop, m.lArc * 1.9 + m.lSide * 0.9],
          (m) => [m.lTop + 2 * m.lArc + m.lSide, m.lTop * 0.24],
          (m) => [m.lTop + 2 * m.lArc + m.lSide + m.lTop * 0.22, m.lTop * 0.25],
          (m) => [m.lTop + 2 * m.lArc + m.lSide + m.lTop * 0.48, m.lTop * 0.25],
          (m) => [m.lTop + 2 * m.lArc + m.lSide + m.lTop * 0.74, m.lTop * 0.24],
        ];
        const indexed = zoneSpecs.map((fn, idx) => {
          const [sA, sD] = fn(initM);
          const midS = (((sA + sD * 0.5) % initM.P) + initM.P) % initM.P;
          const dist = Math.min(Math.abs(midS - sHit), initM.P - Math.abs(midS - sHit));
          return { idx, fn, dist };
        });
        indexed.sort((a, b) => a.dist - b.dist);
        const leadTwo = indexed.slice(0, 2);
        const rest = indexed.slice(2);
        for (let i = rest.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = rest[i];
          rest[i] = rest[j];
          rest[j] = tmp;
        }
        const ordered = leadTwo.concat(rest);
        const scaleHop = 1 / PET_ARC_SPEED;
        let curT = 52;
        ordered.forEach((zone, stepIdx) => {
          if (stepIdx > 0) curT += (stepIdx % 3 === 0) ? (28 + Math.random() * 25) : (62 + Math.random() * 46);
          const spawnDelay = curT * scaleHop;
          const lifeMs = 145 + Math.random() * 65;
          const trunkW = 1.15 + Math.random() * 0.40;
          const growMs = 24 + Math.random() * 14;
          activeArcItems.push({
            spawnAt: now + spawnDelay,
            spawned: false,
            colors: resolveBoltColors(pal, Math.random()),
            thick: PET_ARC_THICK,
            bolt: null,
            buildLate: () => {
              const liveRect = getLivePerimRect();
              if (!liveRect) return null;
              const liveM = getRoundedRectMetrics(liveRect, perimRad);
              const [sA, sD] = zone.fn(liveM);
              const spec = createWeavingBoltSpec(liveM, sA, sD, { outMin: 16, outMax: 42 });
              return generateRealisticBolt(spec.waypoints, {
                trunkW,
                displace: spec.displace,
                depth: 4,
                forkDensity: 1.05,
                growMs,
                lifeMs,
                startPt: spec.startPt,
                endPt: spec.endPt,
              });
            },
            onSpawn: (it) => {
              const b = it && it.bolt;
              const mx = b && b.startPt && b.endPt ? (b.startPt.x + b.endPt.x) * 0.5 : x1;
              emitPetArcSfx('pet_crawl', mx, info.vw, source);
            },
          });
        });
        /* Crisp lone R3 aftershock over top rim / BIFROST */
        const afterT = (curT + 115) * scaleHop;
        const afterFrac = 0.28 + Math.random() * 0.36;
        activeArcItems.push({
          spawnAt: now + afterT,
          spawned: false,
          colors: resolveBoltColors(pal, Math.random()),
          thick: PET_ARC_THICK,
          bolt: null,
          buildLate: () => {
            const liveRect = getLivePerimRect();
            if (!liveRect) return null;
            const liveM = getRoundedRectMetrics(liveRect, perimRad);
            const spec = createWeavingBoltSpec(liveM, liveM.lTop * afterFrac, -(liveM.lTop * 0.20), { outMin: 20, outMax: 36 });
            return generateRealisticBolt(spec.waypoints, {
              trunkW: 1.25,
              displace: spec.displace,
              depth: 4,
              forkDensity: 0.90,
              growMs: 26,
              lifeMs: 160,
              startPt: spec.startPt,
              endPt: spec.endPt,
            });
          },
          onSpawn: (it) => {
            const b = it && it.bolt;
            const mx = b && b.startPt && b.endPt ? (b.startPt.x + b.endPt.x) * 0.5 : x1;
            emitPetArcSfx('pet_crawl', mx, info.vw, source);
          },
        });
      }
    }

    ensurePetArcLoopRunning();
    return true;
  }

  function triggerPetArcBurst(pet, boltCount = 0, source = 'ambient', silent = false) {
    if (!pet || !pet.isConnected || pet.dataset.agyPetSleep === '1' || document.hidden) return false;
    const st = getState();
    if (!st.jarvisMode || st.jarvisArcs === false) return false;
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const info = ensurePetArcCanvas();
    const pr = pet.getBoundingClientRect();
    if (!info || !pr || pr.width <= 0) return false;

    const x0 = pr.left + pr.width * 0.5;
    const y0 = pr.top + pr.height * 0.48;
    const count = boltCount > 0 ? Math.min(3, boltCount) : (Math.random() < 0.35 ? 2 : 1);
    const minGap = 1.35;
    const maxShift = Math.max(0, 3.60 - (count - 1) * minGap);
    const baseAng = -3.50 + Math.random() * maxShift;
    const pal = readCoreLightningPalette();
    const now = performance.now();

    for (let k = 0; k < count; k++) {
      if (activeArcItems.length >= 32) activeArcItems.shift();
      const jit = count > 1 ? (Math.random() - 0.5) * 0.16 : 0;
      const ang = baseAng + k * minGap + jit;
      const r0 = 9.5 + Math.random() * 3.5;
      const len = 22 + Math.random() * 22;
      const sx = x0 + Math.cos(ang) * r0;
      const sy = y0 + Math.sin(ang) * r0;
      const ex = x0 + Math.cos(ang) * (r0 + len);
      const ey = y0 + Math.sin(ang) * (r0 + len);
      activeArcItems.push({
        spawnAt: now + k * 28,
        spawned: false,
        colors: resolveBoltColors(pal, Math.random()),
        thick: PET_ARC_THICK * 0.88,
        bolt: generateRealisticBolt(
          [{ x: sx, y: sy }, { x: ex, y: ey }],
          { trunkW: 1.12, displace: 8.5, depth: 3, forkDensity: 0.85, growMs: 18, lifeMs: 175 + Math.random() * 65, bounceStart: false, bounceEnd: false }
        ),
      });
    }

    ['__AGY_PET_ARC_STEP_T__', '__AGY_PET_ARC_OFF_T__'].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
    });
    pet.classList.remove('agy-pet-arcing');
    void pet.offsetWidth;
    pet.classList.add('agy-pet-arcing');

    window.__AGY_PET_ARC_OFF_T__ = setTimeout(() => {
      window.__AGY_PET_ARC_OFF_T__ = 0;
      const cur = document.getElementById(PET_ID);
      if (cur) clearPetArcVisual(cur);
    }, 300);

    if (!silent) emitPetArcSfx('pet_spark', x0, info.vw, source);
    ensurePetArcLoopRunning();
    return true;
  }

  function notifyPetTaskDone(durMs = 1500) {
    const pet = document.getElementById(PET_ID);
    if (!pet || pet.dataset.agyPetSleep === '1') return;
    const isJ = Boolean(getState().jarvisMode);
    const isLongTask = durMs >= 3500;
    const xpRes = addPetXp(pet, isLongTask ? 2 : 1, true);
    pet.classList.remove('agy-pet-happy', 'agy-pet-done');
    pet.dataset.agyPetMood = isLongTask ? 'celebrate' : 'happy';
    requestAnimationFrame(() => {
      if (pet && pet.isConnected) pet.classList.add('agy-pet-happy', 'agy-pet-done');
    });
    if (isJ) {
      if (isLongTask) triggerPetLongStrike('auto', 'manual');
      else triggerPetArcBurst(pet, 2, 'manual');
    }
    spawnPetSpark(pet, isJ ? (isLongTask ? '◈✦◈' : '◈') : (isLongTask ? '✦ ★ ✦' : '✦'));
    const doneMsg = xpRes.leveledUp
      ? (isJ ? `MISSION COMPLETE · UPGRADED Lv.${xpRes.lv} ◈` : `Lên Lv.${xpRes.lv}! Xong tác vụ rồi! ★`)
      : (isJ ? (isLongTask ? 'MISSION COMPLETE · 100% ✓' : 'TASK VERIFIED · ✓') : (isLongTask ? 'Giỏi quá! Xong tác vụ dài rồi! ★' : 'Xong rồi nè! ✓'));
    showPetBubble(pet, doneMsg, 2400);
    if (window.__AGY_PET_DONE_T__) clearTimeout(window.__AGY_PET_DONE_T__);
    window.__AGY_PET_DONE_T__ = setTimeout(() => {
      window.__AGY_PET_DONE_T__ = 0;
      const el = document.getElementById(PET_ID);
      if (el) {
        el.classList.remove('agy-pet-happy', 'agy-pet-done');
        if (el.dataset.agyPetMood === 'celebrate' || el.dataset.agyPetMood === 'happy') delete el.dataset.agyPetMood;
      }
    }, isLongTask ? 2400 : 1800);
  }

  function syncPetMood(isThinking) {
    const pet = document.getElementById(PET_ID);
    if (!pet) return;
    const isLateNight = syncPetTimeAccessory(pet);
    if (pet.dataset.agyPetSleep === '1') return;
    if (pet.dataset.agyPetMood === 'celebrate' || pet.dataset.agyPetMood === 'happy') return;
    if (isThinking) {
      if (pet.dataset.agyPetMood !== 'thinking') pet.dataset.agyPetMood = 'thinking';
      return;
    }
    if (isLateNight) {
      if (pet.dataset.agyPetMood !== 'night') pet.dataset.agyPetMood = 'night';
    } else if (pet.dataset.agyPetMood) {
      delete pet.dataset.agyPetMood;
    }
  }

  function syncComposerPet(shell, enabled) {
    if (!enabled || !shell) {
      removeComposerPet();
      return;
    }
    ensurePetStyles();
    const allComps = shell.querySelectorAll('.surface-composer');
    let comp = null;
    for (let i = allComps.length - 1; i >= 0; i--) {
      if (allComps[i].isConnected && allComps[i].getClientRects().length > 0) { comp = allComps[i]; break; }
    }
    if (!comp) comp = allComps[0] || null;
    if (!comp) return;
    if (document.documentElement && document.documentElement.dataset.agyPet !== '1') {
      document.documentElement.dataset.agyPet = '1';
    }
    let pet = document.getElementById(PET_ID);
    if (pet && pet.isConnected && pet.parentElement === comp) {
      syncPetTimeAccessory(pet);
      if (window.__AGY_LAST_TELEM__) syncPetThermal(pet, window.__AGY_LAST_TELEM__);
      if (typeof window.__AGY_PET_SYNC_ARCS__ === 'function') window.__AGY_PET_SYNC_ARCS__();
      return;
    }
    if (pet) pet.remove();
    ['agy-pet-fetch-toy', 'agy-pet-solar-beam'].forEach((id) => {
      const oldFx = document.getElementById(id);
      if (oldFx) oldFx.remove();
    });
    if (window.__AGY_PET_AC__) {
      try { window.__AGY_PET_AC__.abort(); } catch (e) {}
      window.__AGY_PET_AC__ = null;
    }

    pet = document.createElement('div');
    pet.id = PET_ID;
    pet.setAttribute('role', 'button');
    pet.setAttribute('tabindex', '0');
    pet.title = 'Click để nựng · Shift+Click ném bóng/Arc · Click đúp nhào lộn · Chuột phải ngủ/tỉnh · Kéo ngang đổi vị trí';

    let savedRight = 24;
    try {
      const r = parseFloat(localStorage.getItem(PET_POS_KEY) || '24');
      if (Number.isFinite(r) && r >= 8 && r <= 720) savedRight = r;
    } catch (e) {}
    pet.style.setProperty('--agy-pet-right', `${savedRight}px`);
    try {
      if (localStorage.getItem(PET_SLEEP_KEY) === '1') pet.dataset.agyPetSleep = '1';
    } catch (e) {}

    pet.innerHTML = `
      <span class="agy-pet-bubble"></span>
      <span class="agy-pet-zzz">zZ</span>
      <span class="agy-pet-lv">Lv.1</span>
      <svg class="agy-pet-svg agy-pet-cat" viewBox="0 0 64 52" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="agyShibaHead" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stop-color="#f5b469"/>
            <stop offset="68%" stop-color="#d9873a"/>
            <stop offset="100%" stop-color="#a85c1d"/>
          </radialGradient>
        </defs>
        <g class="agy-cat-tail">
          <path d="M46 37 C55 37 58 27 51 22 C47 19.5 44.5 23 47 26" stroke="#df9447" stroke-width="5.2" stroke-linecap="round"/>
          <path d="M48 35 C54 34 55.5 27.5 51 23.5" stroke="#fff5e6" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
        </g>
        <g class="agy-cat-body">
          <path d="M10 27 A22 22 0 0 1 54 27" stroke="rgba(125,211,252,0.52)" stroke-width="1.35" stroke-linecap="round"/>
          <ellipse cx="32" cy="40" rx="16" ry="10.5" fill="#d9873a"/>
          <ellipse cx="32" cy="41.5" rx="9.5" ry="7.5" fill="#fff5e6"/>
          <g class="agy-cat-ears">
            <g class="agy-cat-ear-l">
              <path d="M17 19 L14 7.5 L24.5 13.5 Z" fill="#cf7f32" stroke="rgba(255,237,213,0.35)" stroke-width="0.9" stroke-linejoin="round"/>
              <path d="M17.8 17 L16 10.6 L21.8 14 Z" fill="#ffedd5"/>
            </g>
            <g class="agy-cat-ear-r">
              <path d="M47 19 L50 7.5 L39.5 13.5 Z" fill="#cf7f32" stroke="rgba(255,237,213,0.35)" stroke-width="0.9" stroke-linejoin="round"/>
              <path d="M46.2 17 L48 10.6 L42.2 14 Z" fill="#ffedd5"/>
            </g>
          </g>
          <ellipse cx="32" cy="24.5" rx="17.5" ry="14.8" fill="url(#agyShibaHead)"/>
          <ellipse cx="25" cy="30.2" rx="8.8" ry="7.2" fill="#fff7eb"/>
          <ellipse cx="39" cy="30.2" rx="8.8" ry="7.2" fill="#fff7eb"/>
          <ellipse cx="32" cy="32.5" rx="8.6" ry="5.6" fill="#fff7eb"/>
          <ellipse cx="26.2" cy="18.2" rx="2.3" ry="1.3" transform="rotate(-10 26.2 18.2)" fill="#fff7eb"/>
          <ellipse cx="37.8" cy="18.2" rx="2.3" ry="1.3" transform="rotate(10 37.8 18.2)" fill="#fff7eb"/>
          <g class="agy-cat-eyes">
            <ellipse cx="25.2" cy="24" rx="2.9" ry="3.2" fill="#2d190b"/>
            <ellipse cx="38.8" cy="24" rx="2.9" ry="3.2" fill="#2d190b"/>
            <g class="agy-cat-pupils">
              <circle cx="24.4" cy="22.8" r="1.15" fill="#ffffff"/>
              <circle cx="38.0" cy="22.8" r="1.15" fill="#ffffff"/>
              <circle cx="26.2" cy="25.2" r="0.55" fill="#fde68a"/>
              <circle cx="39.8" cy="25.2" r="0.55" fill="#fde68a"/>
            </g>
          </g>
          <g class="agy-cat-eyes-happy" stroke="#3f2410" stroke-width="1.8" stroke-linecap="round">
            <path d="M22.2 24.8 Q25.2 21.2 28.2 24.8"/>
            <path d="M35.8 24.8 Q38.8 21.2 41.8 24.8"/>
            <ellipse cx="32" cy="33.8" rx="2.5" ry="2.9" fill="#fb7185" stroke="none"/>
          </g>
          <g class="agy-cat-eyes-sleep" stroke="#5c3a1e" stroke-width="1.5" stroke-linecap="round">
            <path d="M22.4 24.5 Q25.2 26.5 28 24.5"/>
            <path d="M36 24.5 Q38.8 26.5 41.6 24.5"/>
          </g>
          <ellipse cx="32" cy="29.4" rx="2.4" ry="1.7" fill="#1e1b18"/>
          <path d="M29.4 31.6 Q30.7 33.4 32 31.8 Q33.3 33.4 34.6 31.6" stroke="#442b16" stroke-width="1.25" stroke-linecap="round"/>
          <circle class="agy-cat-gem" cx="32" cy="39.5" r="2.2" fill="var(--agy-primary, #38bdf8)"/>
          <g class="agy-pet-acc-night">
            <path d="M19.5 14 Q32 2 43.5 13 L49.5 7.5 L45 15.5 Z" fill="#38bdf8" stroke="#bae6fd" stroke-width="0.9"/>
            <circle cx="50" cy="7.5" r="2.2" fill="#ffffff"/>
          </g>
          <g class="agy-pet-acc-hot agy-pet-hot-spin">
            <circle cx="10" cy="36" r="5.2" fill="#fb7185" opacity="0.24"/>
            <circle cx="10" cy="36" r="4.8" stroke="#fda4af" stroke-width="0.8" opacity="0.72"/>
            <path d="M7 36 H13 M10 33 V39" stroke="#fda4af" stroke-width="1.4" stroke-linecap="round"/>
          </g>
          <ellipse class="agy-cat-paw agy-cat-paw-l" cx="22.5" cy="48.2" rx="4.8" ry="3.2" fill="#fff7eb" stroke="rgba(168,92,29,0.28)" stroke-width="0.9"/>
          <ellipse class="agy-cat-paw agy-cat-paw-r" cx="41.5" cy="48.2" rx="4.8" ry="3.2" fill="#fff7eb" stroke="rgba(168,92,29,0.28)" stroke-width="0.9"/>
        </g>
      </svg>
      <svg class="agy-pet-svg agy-pet-drone" viewBox="0 0 64 52" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="agySolarisCore" cx="44%" cy="42%" r="58%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="38%" stop-color="#fde68a"/>
            <stop offset="76%" stop-color="var(--agy-j-accent, #00e5ff)"/>
            <stop offset="100%" stop-color="var(--agy-j-accent, #00e5ff)" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <g class="agy-drone-tilt">
          <g class="agy-drone-frame">
            <ellipse class="agy-drone-gimbal" cx="32" cy="25" rx="24.5" ry="11.5" transform="rotate(-16 32 25)" stroke="rgba(226,232,240,0.68)" stroke-width="1.35" stroke-dasharray="28 10 18 10"/>
            <ellipse class="agy-drone-ring" cx="32" cy="25" rx="19.5" ry="11.5" transform="rotate(28 32 25)" stroke="var(--agy-j-accent, #00e5ff)" stroke-width="1.3" stroke-dasharray="18 7 8 7" opacity="0.92"/>
            <ellipse class="agy-drone-ring-b" cx="32" cy="25" rx="17.5" ry="9.5" transform="rotate(-48 32 25)" stroke="var(--agy-j-sec, #ffb800)" stroke-width="1.15" stroke-dasharray="15 6" opacity="0.82"/>
            <ellipse class="agy-drone-ring-c" cx="32" cy="25" rx="14.5" ry="14.5" stroke="rgba(254,240,138,0.52)" stroke-width="0.95" stroke-dasharray="6 5"/>
            <circle class="agy-drone-pip" cx="55.5" cy="18.2" r="2.1" fill="#ffffff"/>
            <circle class="agy-drone-pip" cx="9.2" cy="31.5" r="1.8" fill="var(--agy-j-accent, #00e5ff)"/>
            <g class="agy-pet-acc-night">
              <path d="M18 16 A17 17 0 0 1 46 16" stroke="#c084fc" stroke-width="1.8" stroke-linecap="round"/>
              <circle cx="47.5" cy="14" r="2" fill="#e9d5ff"/>
            </g>
            <g class="agy-pet-acc-hot agy-pet-hot-ring">
              <circle cx="32" cy="25" r="14.2" stroke="#fb923c" stroke-width="1.7" stroke-dasharray="4 4"/>
            </g>
            <g class="agy-drone-arcs" aria-hidden="true">
              <path class="agy-drone-arc-glow" data-arc-g="0" d=""/>
              <path class="agy-drone-arc-core" data-arc-c="0" d=""/>
              <path class="agy-drone-arc-sub" data-arc-s="0" d=""/>
              <circle class="agy-drone-arc-tip" data-arc-t="0" cx="32" cy="25" r="0"/>
              <path class="agy-drone-arc-glow" data-arc-g="1" d=""/>
              <path class="agy-drone-arc-core" data-arc-c="1" d=""/>
              <path class="agy-drone-arc-sub" data-arc-s="1" d=""/>
              <circle class="agy-drone-arc-tip" data-arc-t="1" cx="32" cy="25" r="0"/>
              <path class="agy-drone-arc-glow" data-arc-g="2" d=""/>
              <path class="agy-drone-arc-core" data-arc-c="2" d=""/>
              <path class="agy-drone-arc-sub" data-arc-s="2" d=""/>
              <circle class="agy-drone-arc-tip" data-arc-t="2" cx="32" cy="25" r="0"/>
            </g>
            <g class="agy-drone-core">
              <circle class="agy-drone-optic" cx="32" cy="25" r="11.2" fill="url(#agySolarisCore)"/>
              <circle cx="32" cy="25" r="4.2" fill="#ffffff" opacity="0.92"/>
            </g>
            <ellipse class="agy-drone-thrust" cx="32" cy="46.5" rx="12" ry="2.2" fill="var(--agy-j-accent, #00e5ff)" opacity="0.28"/>
          </g>
        </g>
      </svg>
    `;

    syncPetLvBadge(pet, calcPetLv(loadPetXp()), false);
    syncPetTimeAccessory(pet);
    if (window.__AGY_LAST_TELEM__) syncPetThermal(pet, window.__AGY_LAST_TELEM__);

    const ac = new AbortController();
    window.__AGY_PET_AC__ = ac;

    let cachedPetRect = null;
    let lastRectTs = 0;
    let dragActive = false;
    let fetchBusy = false;

    const resetPtrTrack = () => {
      cachedPetRect = null;
      lastRectTs = 0;
      const pEl = document.getElementById(PET_ID);
      if (pEl) {
        pEl.style.setProperty('--agy-pet-px', '0px');
        pEl.style.setProperty('--agy-pet-py', '0px');
        pEl.style.setProperty('--agy-pet-tilt', '0deg');
      }
    };

    const ptrBus = window.__AGY_PTR_BUS__;
    const prefersReduced = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (ptrBus && typeof ptrBus.subscribe === 'function' && !prefersReduced) {
      ptrBus.subscribe((pt) => {
        const pEl = document.getElementById(PET_ID);
        if (!pEl || !pEl.isConnected || pEl.dataset.agyPetSleep === '1' || dragActive || fetchBusy) return;
        if (document.documentElement && document.documentElement.dataset.agyIdle === '1') return;
        const ts = pt.ts || performance.now();
        if (!cachedPetRect || ts - lastRectTs > 800) {
          cachedPetRect = pEl.getBoundingClientRect();
          lastRectTs = ts;
        }
        if (!cachedPetRect || cachedPetRect.width <= 0) return;
        const cx = cachedPetRect.left + cachedPetRect.width * 0.5;
        const cy = cachedPetRect.top + cachedPetRect.height * 0.5;
        const dx = Math.max(-1, Math.min(1, (pt.x - cx) / 260));
        const dy = Math.max(-1, Math.min(1, (pt.y - cy) / 200));
        pEl.style.setProperty('--agy-pet-px', `${(dx * 2.5).toFixed(2)}px`);
        pEl.style.setProperty('--agy-pet-py', `${(dy * 1.5).toFixed(2)}px`);
        pEl.style.setProperty('--agy-pet-tilt', `${(dx * 4.5).toFixed(2)}deg`);
      }, { signal: ac.signal, onLeave: resetPtrTrack });
    }

    window.addEventListener('agy:telemetry', (e) => {
      const pEl = document.getElementById(PET_ID);
      if (pEl && pEl.isConnected && e && e.detail) syncPetThermal(pEl, e.detail);
    }, { signal: ac.signal });

    let bongoPhase = 'r';
    let keyXpCount = 0;
    window.__AGY_PET_BONGO__ = () => {
      const pEl = document.getElementById(PET_ID);
      if (!pEl || !pEl.isConnected || pEl.dataset.agyPetSleep === '1') return;
      if (document.documentElement && document.documentElement.dataset.agyIdle === '1') return;
      bongoPhase = bongoPhase === 'l' ? 'r' : 'l';
      pEl.dataset.agyBongo = bongoPhase;
      keyXpCount += 1;
      if (keyXpCount >= 30) {
        keyXpCount = 0;
        addPetXp(pEl, 1, false);
      }
      if (window.__AGY_PET_BONGO_T__) clearTimeout(window.__AGY_PET_BONGO_T__);
      window.__AGY_PET_BONGO_T__ = setTimeout(() => {
        window.__AGY_PET_BONGO_T__ = 0;
        const cur = document.getElementById(PET_ID);
        if (cur) delete cur.dataset.agyBongo;
      }, 210);
    };

    const ensureFetchNodes = (hostComp) => {
      let toy = document.getElementById('agy-pet-fetch-toy');
      if (!toy) {
        toy = document.createElement('div');
        toy.id = 'agy-pet-fetch-toy';
      }
      if (toy.parentElement !== hostComp) hostComp.appendChild(toy);

      let beam = document.getElementById('agy-pet-solar-beam');
      if (!beam) {
        beam = document.createElement('div');
        beam.id = 'agy-pet-solar-beam';
      }
      if (beam.parentElement !== hostComp) hostComp.appendChild(beam);
      return { toy, beam };
    };

    const triggerFetchGame = (isAuto = false) => {
      if (fetchBusy || dragActive || document.hidden) return false;
      if (isAuto && window.__AGY_WIN_BLURRED__) return false;
      if (isAuto && prefersReduced) return false;
      const pEl = document.getElementById(PET_ID);
      if (!pEl || !pEl.isConnected || !comp.isConnected) return false;
      if (pEl.dataset.agyPetSleep === '1') return false;
      if (isAuto && (pEl.dataset.agyBongo || pEl.classList.contains('agy-pet-happy') || pEl.classList.contains('agy-pet-spin'))) return false;
      if (isAuto && document.documentElement && document.documentElement.dataset.agyIdle === '1') return false;

      const compW = comp.clientWidth || 0;
      if (compW < 140) return false;

      const baseRightRaw = parseFloat(pEl.style.getPropertyValue('--agy-pet-right'));
      const baseRight = Number.isFinite(baseRightRaw) ? baseRightRaw : 24;
      const maxR = Math.max(84, compW - 76);
      const roomLeft = maxR - baseRight;
      const roomRight = baseRight - 14;
      const throwDir = roomLeft >= 100 || roomLeft >= roomRight ? 1 : -1;
      const maxAvail = throwDir > 0 ? roomLeft - 12 : roomRight - 12;
      if (maxAvail < 56) return false;

      const dist = Math.min(210, Math.max(64, Math.round(maxAvail * 0.78)));
      const toyStartRight = Math.round(baseRight + 24);
      const toyTargetRight = Math.max(12, Math.min(maxR + 18, Math.round(baseRight + throwDir * dist)));
      const catchPetRight = Math.max(10, Math.min(maxR, Math.round(baseRight + throwDir * Math.max(16, dist - 28))));

      const isJ = Boolean(getState().jarvisMode);
      const { toy, beam } = ensureFetchNodes(comp);

      ['__AGY_PET_FETCH_T1__', '__AGY_PET_FETCH_T2__', '__AGY_PET_FETCH_T3__'].forEach((k) => {
        if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
      });

      fetchBusy = true;
      pEl.dataset.agyPetBaseRight = String(baseRight);
      pEl.classList.add('agy-pet-fetching');
      pEl.dataset.agyPlay = '1';

      toy.style.transition = 'none';
      toy.style.opacity = '1';
      toy.style.right = `${toyStartRight}px`;
      toy.style.top = '-28px';
      void toy.offsetWidth;
      toy.style.transition = '';
      toy.style.right = `${toyTargetRight}px`;
      toy.style.top = '-15px';

      beam.style.transition = 'none';
      beam.style.opacity = '0';
      beam.style.width = '0px';
      void beam.offsetWidth;
      beam.style.transition = '';

      if (!isAuto) playStageSfx('pet_happy');

      window.__AGY_PET_FETCH_T1__ = setTimeout(() => {
        window.__AGY_PET_FETCH_T1__ = 0;
        const cur = document.getElementById(PET_ID);
        if (!cur || !cur.isConnected) return;
        if (Boolean(getState().jarvisMode)) {
          const petCenterR = baseRight + 32;
          const toyCenterR = toyTargetRight + 7;
          const bRight = Math.min(petCenterR, toyCenterR);
          const bWidth = Math.max(24, Math.abs(toyCenterR - petCenterR));
          beam.style.right = `${Math.round(bRight)}px`;
          beam.style.width = `${Math.round(bWidth)}px`;
          beam.style.opacity = '1';
          toy.style.right = `${toyStartRight}px`;
          toy.style.top = '-20px';
        } else {
          cur.style.setProperty('--agy-pet-right', `${catchPetRight}px`);
        }
      }, 170);

      window.__AGY_PET_FETCH_T2__ = setTimeout(() => {
        window.__AGY_PET_FETCH_T2__ = 0;
        beam.style.width = '0px';
        beam.style.opacity = '0';
        toy.style.right = `${toyStartRight}px`;
        toy.style.opacity = '0';

        const cur = document.getElementById(PET_ID);
        if (!cur || !cur.isConnected) return;
        cur.style.setProperty('--agy-pet-right', `${baseRight}px`);
        cur.classList.remove('agy-pet-happy');
        void cur.offsetWidth;
        cur.classList.add('agy-pet-happy');

        const curJ = Boolean(getState().jarvisMode);
        if (!isAuto) {
          const xpRes = addPetXp(cur, 1, true);
          playStageSfx('pet_spin');
          if (curJ) triggerPetArcBurst(cur, 2, 'manual');
          spawnPetSpark(cur, curJ ? '◈✦◈' : '★ ✦ ★');
          const msg = xpRes.leveledUp
            ? (curJ ? `ARC CRYSTAL CAPTURED · UPGRADED Lv.${xpRes.lv} ◈` : `Chụp chuẩn! Lên Lv.${xpRes.lv}! ★`)
            : (curJ ? `ARC CRYSTAL CAPTURED · Lv.${xpRes.lv} ◈` : `Chụp được bóng! +1 XP (Lv.${xpRes.lv}) ★`);
          showPetBubble(cur, msg, 2300);
        } else {
          spawnPetSpark(cur, curJ ? '◈' : '✦');
        }
      }, 640);

      window.__AGY_PET_FETCH_T3__ = setTimeout(() => {
        window.__AGY_PET_FETCH_T3__ = 0;
        fetchBusy = false;
        cachedPetRect = null;
        const cur = document.getElementById(PET_ID);
        if (cur) {
          cur.classList.remove('agy-pet-fetching', 'agy-pet-happy');
          delete cur.dataset.agyPlay;
          delete cur.dataset.agyPetBaseRight;
          cur.style.setProperty('--agy-pet-right', `${baseRight}px`);
        }
      }, 1120);
      return true;
    };

    window.__AGY_PET_PLAY_NOW__ = () => triggerFetchGame(false);
    window.__AGY_PET_LONG_ARC__ = (mode = 'auto') => triggerPetLongStrike(mode, 'manual');

    const startPetBgTimers = () => {
      if (ac.signal.aborted || document.hidden) return;
      if (!window.__AGY_PET_NIGHT_INT__) {
        window.__AGY_PET_NIGHT_INT__ = setInterval(() => {
          if (document.hidden) return;
          const pEl = document.getElementById(PET_ID);
          if (pEl && pEl.isConnected) syncPetTimeAccessory(pEl);
        }, 60000);
      }
      if (!window.__AGY_PET_PLAY_INT__) {
        window.__AGY_PET_PLAY_INT__ = setInterval(() => {
          if (!document.hidden) triggerFetchGame(true);
        }, 16000);
      }
    };
    const stopPetBgTimers = () => {
      ['__AGY_PET_PLAY_INT__', '__AGY_PET_NIGHT_INT__'].forEach((k) => {
        if (window[k]) { clearInterval(window[k]); window[k] = 0; }
      });
    };
    stopPetBgTimers();
    startPetBgTimers();

    let arcTickCount = 0;
    let nextLongTick = 3 + Math.floor(Math.random() * 3);
    const scheduleNextPetArc = (initial = false) => {
      if (window.__AGY_PET_ARC_T__) {
        clearTimeout(window.__AGY_PET_ARC_T__);
        window.__AGY_PET_ARC_T__ = 0;
      }
      if (prefersReduced || ac.signal.aborted || document.hidden || !getState().jarvisMode) return;
      const curEl = document.getElementById(PET_ID);
      const energized = Boolean(curEl && (curEl.dataset.agyPetMood === 'thinking' || curEl.dataset.agyPetHot === '1'));
      const delay = initial
        ? (3200 + Math.random() * 2800)
        : (energized ? (2600 + Math.random() * 2600) : (5500 + Math.random() * 6000));
      window.__AGY_PET_ARC_T__ = setTimeout(() => {
        window.__AGY_PET_ARC_T__ = 0;
        if (ac.signal.aborted || document.hidden || !getState().jarvisMode) return;
        const pEl = document.getElementById(PET_ID);
        const isIdle = Boolean(document.documentElement && document.documentElement.dataset.agyIdle === '1');
        if (pEl && pEl.isConnected && !document.hidden && !window.__AGY_WIN_BLURRED__ && !isIdle && !dragActive && !fetchBusy) {
          arcTickCount += 1;
          if (arcTickCount >= nextLongTick) {
            arcTickCount = 0;
            nextLongTick = 3 + Math.floor(Math.random() * 3);
            triggerPetLongStrike('auto', 'ambient');
          } else {
            triggerPetArcBurst(pEl, 0, 'ambient');
          }
        }
        if (!ac.signal.aborted && !document.hidden && getState().jarvisMode) scheduleNextPetArc(false);
      }, delay);
    };
    window.__AGY_PET_SYNC_ARCS__ = () => {
      if (ac.signal.aborted) return;
      if (getState().jarvisMode && !document.hidden && !prefersReduced) {
        if (!window.__AGY_PET_ARC_T__) scheduleNextPetArc(true);
      } else {
        if (window.__AGY_PET_ARC_T__) {
          clearTimeout(window.__AGY_PET_ARC_T__);
          window.__AGY_PET_ARC_T__ = 0;
        }
        clearLongArcStage();
      }
    };
    window.__AGY_PET_SYNC_ARCS__();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopPetBgTimers();
        if (window.__AGY_PET_ARC_T__) {
          clearTimeout(window.__AGY_PET_ARC_T__);
          window.__AGY_PET_ARC_T__ = 0;
        }
        clearLongArcStage();
      } else {
        startPetBgTimers();
        if (typeof window.__AGY_PET_SYNC_ARCS__ === 'function') window.__AGY_PET_SYNC_ARCS__();
      }
    }, { signal: ac.signal });

    ac.signal.addEventListener('abort', () => {
      stopPetBgTimers();
      [
        '__AGY_PET_PLAY_T__',
        '__AGY_PET_BONGO_T__',
        '__AGY_PET_TOY_T__',
        '__AGY_PET_LV_T__',
        '__AGY_PET_FETCH_T1__',
        '__AGY_PET_FETCH_T2__',
        '__AGY_PET_FETCH_T3__',
      ].forEach((k) => {
        if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
      });
      clearPetArcTimers();
      clearLongArcStage();
      ['agy-pet-fetch-toy', 'agy-pet-solar-beam', 'agy-pet-arc-stage'].forEach((id) => {
        const n = document.getElementById(id);
        if (n) n.remove();
      });
      window.__AGY_PET_BONGO__ = null;
      window.__AGY_PET_PLAY_NOW__ = null;
      window.__AGY_PET_LONG_ARC__ = null;
      window.__AGY_PET_STOP_ARCS__ = null;
      window.__AGY_PET_SYNC_ARCS__ = null;
    }, { once: true });

    let movedPx = 0;
    let startX = 0;
    let startRight = savedRight;
    let rapidCount = 0;
    let lastTapTs = 0;
    let lastTapXpTs = 0;
    let lineIdx = Math.floor(Math.random() * PET_LINES_NORMAL.length);

    pet.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || fetchBusy) return;
      e.stopPropagation();
      dragActive = true;
      movedPx = 0;
      startX = e.clientX;
      startRight = parseFloat(pet.style.getPropertyValue('--agy-pet-right')) || 24;
      try { pet.setPointerCapture(e.pointerId); } catch (err) {}
    }, { signal: ac.signal });

    pet.addEventListener('pointermove', (e) => {
      if (!dragActive) return;
      const dx = e.clientX - startX;
      movedPx = Math.max(movedPx, Math.abs(dx));
      if (movedPx < 6) return;
      pet.classList.add('agy-pet-dragging');
      const maxR = Math.max(48, comp.clientWidth - 76);
      const nextR = Math.max(10, Math.min(maxR, Math.round(startRight - dx)));
      pet.style.setProperty('--agy-pet-right', `${nextR}px`);
    }, { signal: ac.signal });

    const endDrag = (e) => {
      if (!dragActive) return;
      dragActive = false;
      pet.classList.remove('agy-pet-dragging');
      cachedPetRect = null;
      try { pet.releasePointerCapture(e.pointerId); } catch (err) {}
      if (movedPx >= 6) {
        const finalR = parseFloat(pet.style.getPropertyValue('--agy-pet-right')) || 24;
        try { localStorage.setItem(PET_POS_KEY, String(Math.round(finalR))); } catch (err) {}
      }
    };
    pet.addEventListener('pointerup', endDrag, { signal: ac.signal });
    pet.addEventListener('pointercancel', endDrag, { signal: ac.signal });

    pet.addEventListener('click', (e) => {
      e.stopPropagation();
      if (movedPx >= 6) { movedPx = 0; return; }
      const isJ = Boolean(getState().jarvisMode);
      if (pet.dataset.agyPetSleep === '1') {
        delete pet.dataset.agyPetSleep;
        try { localStorage.removeItem(PET_SLEEP_KEY); } catch (err) {}
        playStageSfx('pet_wake');
        showPetBubble(pet, isJ ? 'DRONE ONLINE · READY.' : 'Oáp~ Dậy rồi nè! ✦', 1900);
        return;
      }
      if (e.shiftKey) {
        triggerFetchGame(false);
        return;
      }
      const now = Date.now();
      if (now - lastTapTs < 1400) rapidCount += 1;
      else rapidCount = 1;
      lastTapTs = now;

      let tapXp = { lv: calcPetLv(loadPetXp()), leveledUp: false };
      if (now - lastTapXpTs > 2500) {
        lastTapXpTs = now;
        tapXp = addPetXp(pet, 1, true);
      }

      pet.classList.remove('agy-pet-happy', 'agy-pet-spin');
      void pet.offsetWidth;
      pet.classList.add('agy-pet-happy');
      if (window.__AGY_PET_ANIM_T__) clearTimeout(window.__AGY_PET_ANIM_T__);
      window.__AGY_PET_ANIM_T__ = setTimeout(() => {
        window.__AGY_PET_ANIM_T__ = 0;
        const el = document.getElementById(PET_ID);
        if (el) el.classList.remove('agy-pet-happy');
      }, 900);

      playStageSfx('pet_happy');
      if (isJ) {
        if (rapidCount >= 3) triggerPetLongStrike('auto', 'manual');
        else triggerPetArcBurst(pet, 2, 'manual');
      }
      if (tapXp.leveledUp) {
        spawnPetSpark(pet, isJ ? '◈★◈' : '★✦★');
        showPetBubble(pet, isJ ? `NEURAL CORE UPGRADED · Lv.${tapXp.lv} ◈` : `Lên cấp Lv.${tapXp.lv}! Mở khóa thoại mới ★`, 2500);
      } else if (rapidCount >= 3) {
        rapidCount = 0;
        spawnPetSpark(pet, isJ ? '◈✦◈' : '♥ ✦ ♥');
        showPetBubble(pet, isJ ? 'OVERCLOCKING AFFECTION, SIR!' : 'Purrrr!! Thích quá đi ✦', 2300);
      } else {
        spawnPetSpark(pet, isJ ? '◈' : '✦');
        const pool = getPetLinePool(isJ, tapXp.lv);
        const line = pool[lineIdx % pool.length];
        lineIdx += 1;
        showPetBubble(pet, line, 2100);
      }
    }, { signal: ac.signal });

    pet.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (e.shiftKey || fetchBusy || pet.dataset.agyPetSleep === '1') return;
      const isJ = Boolean(getState().jarvisMode);
      pet.classList.remove('agy-pet-happy', 'agy-pet-spin');
      void pet.offsetWidth;
      pet.classList.add('agy-pet-spin');
      playStageSfx('pet_spin');
      if (isJ) triggerPetLongStrike('auto', 'manual');
      spawnPetSpark(pet, isJ ? '⚡' : '★');
      showPetBubble(pet, isJ ? '360° GYRO CALIBRATED.' : 'Nhào lộn 360°! ★', 1900);
      if (window.__AGY_PET_ANIM_T__) clearTimeout(window.__AGY_PET_ANIM_T__);
      window.__AGY_PET_ANIM_T__ = setTimeout(() => {
        window.__AGY_PET_ANIM_T__ = 0;
        const el = document.getElementById(PET_ID);
        if (el) el.classList.remove('agy-pet-spin');
      }, 720);
    }, { signal: ac.signal });

    pet.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (fetchBusy) return;
      const isJ = Boolean(getState().jarvisMode);
      const sleeping = pet.dataset.agyPetSleep === '1';
      if (sleeping) {
        delete pet.dataset.agyPetSleep;
        try { localStorage.removeItem(PET_SLEEP_KEY); } catch (err) {}
        cachedPetRect = null;
        playStageSfx('pet_wake');
        showPetBubble(pet, isJ ? 'SYSTEM RESUMED.' : 'Tỉnh giấc rồi! ✦', 1800);
      } else {
        pet.dataset.agyPetSleep = '1';
        try { localStorage.setItem(PET_SLEEP_KEY, '1'); } catch (err) {}
        clearPetArcVisual(pet);
        clearLongArcStage();
        resetPtrTrack();
        playStageSfx('pet_sleep');
        showPetBubble(pet, isJ ? 'STANDBY MODE ENGAGED.' : 'Ngủ xíu nha... Zzz', 1800);
      }
    }, { signal: ac.signal });

    comp.appendChild(pet);
    ensureFetchNodes(comp);
  }

  return { syncComposerPet, removeComposerPet, notifyPetTaskDone, syncPetMood };
};
