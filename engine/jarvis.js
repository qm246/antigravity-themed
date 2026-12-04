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
  const HDR_TICKER_ID = 'agy-jarvis-hdr-ticker';

  // J10: Curated 6 Vivid Tri-Color Stark Signature Palettes (zero legacy single-color skins)
  const SKIN_ORDER = ['malibu', 'mark85', 'friday', 'bifrost', 'kimoyo', 'tungsten'];
  const SKIN_META = {
    malibu: {
      code: 'MALIBU',
      tag: 'JP-2 // MALIBU ARC',
      bg0: [4 / 255, 10 / 255, 20 / 255],
      bg1: [10 / 255, 38 / 255, 68 / 255],
      p1: [56 / 255, 210 / 255, 232 / 255],
      p2: [229 / 255, 185 / 255, 92 / 255],
      p3: [157 / 255, 231 / 255, 244 / 255],
    },
    mark85: {
      code: 'MK-85',
      tag: 'JP-3 // MK-85 NANO',
      bg0: [6 / 255, 10 / 255, 20 / 255],
      bg1: [16 / 255, 34 / 255, 64 / 255],
      p1: [92 / 255, 160 / 255, 235 / 255],
      p2: [227 / 255, 163 / 255, 82 / 255],
      p3: [184 / 255, 216 / 255, 248 / 255],
    },
    friday: {
      code: 'FRIDAY',
      tag: 'JP-5 // F.R.I.D.A.Y.',
      bg0: [4 / 255, 9 / 255, 22 / 255],
      bg1: [12 / 255, 38 / 255, 74 / 255],
      p1: [84 / 255, 150 / 255, 232 / 255],
      p2: [56 / 255, 203 / 255, 184 / 255],
      p3: [165 / 255, 228 / 255, 245 / 255],
    },
    bifrost: {
      code: 'BIFROST',
      tag: 'JP-6 // BIFROST PRISM',
      bg0: [8 / 255, 8 / 255, 20 / 255],
      bg1: [24 / 255, 20 / 255, 62 / 255],
      p1: [229 / 255, 184 / 255, 85 / 255],
      p2: [75 / 255, 184 / 255, 229 / 255],
      p3: [162 / 255, 148 / 255, 237 / 255],
    },
    kimoyo: {
      code: 'KIMOYO',
      tag: 'JP-7 // KIMOYO HOLO',
      bg0: [9 / 255, 7 / 255, 22 / 255],
      bg1: [32 / 255, 18 / 255, 72 / 255],
      p1: [78 / 255, 189 / 255, 232 / 255],
      p2: [168 / 255, 132 / 255, 232 / 255],
      p3: [216 / 255, 194 / 255, 248 / 255],
    },
    tungsten: {
      code: 'TUNGSTEN',
      tag: 'JP-8 // STEALTH OPS',
      bg0: [8 / 255, 10 / 255, 15 / 255],
      bg1: [24 / 255, 28 / 255, 42 / 255],
      p1: [223 / 255, 181 / 255, 88 / 255],
      p2: [96 / 255, 180 / 255, 221 / 255],
      p3: [241 / 255, 220 / 255, 155 / 255],
    },
  };

  if (typeof window.__AGY_JARVIS_CLEANUP__ === 'function') {
    try { window.__AGY_JARVIS_CLEANUP__(false); } catch (e) {}
  }

  // Metal-backed WebGL2 GLSL Volumetric Neural Core & Arc Reactor Mark 85 Worker
  // Real JS function serialized via Function.toString() -> Blob URL (100% minifier-safe, zero escaping)
  function jarvisWorkerMain() {
    let canvas = null, gl = null;
    let W = 0, H = 0, baseDpr = 1, curDpr = 1, dpr = 1;
    let rafId = 0, running = false, blurred = false;
    let lastGlErr = '';
    let avgDrawMs = 2.0, lastDprAdjTs = 0;
    let skin = { bg0: [0.027,0.023,0.035], bg1: [0.078,0.055,0.035], p1: [0.96,0.62,0.04], p2: [0.22,0.74,0.97], p3: [0.99,0.83,0.30] };
    let coreMode = 'sphere', energyMode = 'normal', chroma = 0.94;
    let thinking = false, hasMsgs = false, dimming = 28, audioBass = 0, smoothBass = 0;
    let streamAmp = 0, smoothStream = 0, calm = false, smoothCalm = 0;
    let cxFrac = 0.56, cyFrac = 0.50, scxFrac = 0.56, scyFrac = 0.50;
    let clockRad = 0, sClockRad = 0, hibernated = false;
    let ramPct = 0.45, cpuPct = 0.18;
    let mx = 0, my = 0, smx = 0, smy = 0;
    let ptrU = 0.5, ptrV = 0.5, ptrAct = 0, sPtrU = 0.5, sPtrV = 0.5, sPtrAct = 0, lastPtrActTs = 0;
    let prevPtrU = 0.5, prevPtrV = 0.5, smoothVel = 0;
    let energy = 0, rotY = 0, rotX = 0.24, ringA = 0, ringB = 0;
    let lastTs = 0, lastDrawTs = 0, lastActiveTs = 0, nextPulseAt = 0;
    let pulseR = 0, pulseAlpha = 0, pulseEmerald = 0;
    let igArmed = false;
    let lastPw = 0, lastPh = 0;
    let lastSkP10 = -1, lastSkP11 = -1, lastSkP20 = -1, lastSkP30 = -1, lastSkBg10 = -1, lastEcBlend = -1;
    let bgResDirty = true, bgSkinDirty = true, lineResDirty = true, lineSkinDirty = true;
    let logoResDirty = true, logoSkinDirty = true, ptsResDirty = true, ptsSkinDirty = true;
    const SKIN_KEYS = ['bg0', 'bg1', 'p1', 'p2', 'p3'];
    function markResDirty() {
      lastPw = 0;
      lastPh = 0;
      bgResDirty = lineResDirty = logoResDirty = ptsResDirty = true;
    }
    function smStep(e0, e1, x) {
      const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return u * u * (3 - 2 * u);
    }
    let arcsEnabled = true, eyeCareAmber = false, eyeCareBlend = 0;
    let plasmaHold = false, holdStartTs = 0, chargeLvl = 0;
    let igType = 0, igStart = 0, igDur = 4400, nextIgBoltAt = 0, v4BloomFired = false, v4LeadStep = 0;
    let nextAmbientArcAt = 0, flashLvl = 0, flareBoost = 0;
    let lastCx = 0, lastCy = 0, lastRad = 200;
    const PAL_AMBER = {
      bg0: [0.018, 0.010, 0.008],
      bg1: [0.165, 0.075, 0.025],
      p1: [0.961, 0.651, 0.137],
      p2: [1.0, 0.478, 0.271],
      p3: [1.0, 0.902, 0.702],
    };
    const curSkin = {
      bg0: [skin.bg0[0], skin.bg0[1], skin.bg0[2]],
      bg1: [skin.bg1[0], skin.bg1[1], skin.bg1[2]],
      p1: [skin.p1[0], skin.p1[1], skin.p1[2]],
      p2: [skin.p2[0], skin.p2[1], skin.p2[2]],
      p3: [skin.p3[0], skin.p3[1], skin.p3[2]],
    };

    let progBg = null, progPts = null, progLine = null, progLogo = null, progBolt = null;
    let quadVbo = null, spherePtVbo = null, sphereLineVbo = null, reactorPtVbo = null, reactorLineVbo = null, dynRingVbo = null, boltVbo = null;
    let logoFillVbo = null, logoEdgeVbo = null;
    let vaoQuad = null, vaoSphereLine = null, vaoReactorLine = null, vaoDynRing = null, vaoBolt = null;
    let vaoLogoFill = null, vaoLogoEdge = null, vaoSpherePt = null, vaoReactorPt = null;
    let spherePtCount = 0, sphereLineVerts = 0, reactorPtCount = 0, reactorLineVerts = 0;
    let logoFillVerts = 0, logoEdgeVerts = 0;
    let uBg = {}, uPts = {}, uLine = {}, uLogo = {}, uBolt = {};
    const RING_MAX_VERTS = 3200;
    const ringBuf = new Float32Array(RING_MAX_VERTS * 4);
    const BOLT_MAX_VERTS = 42000;
    const boltBuf = new Float32Array(BOLT_MAX_VERTS * 7);

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        lastGlErr = String(gl.getShaderInfoLog(s) || 'compile failed');
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    function link(vsSrc, fsSrc) {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        lastGlErr = String(gl.getProgramInfoLog(p) || 'link failed');
        gl.deleteProgram(p);
        return null;
      }
      return p;
    }

    function buildGeometry() {
      quadVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

      const N = 136;
      const phi = (1 + Math.sqrt(5)) / 2;
      const pts = new Float32Array(N * 5);
      for (let i = 0; i < N; i++) {
        const th = (2 * Math.PI * i) / phi;
        const band = 0.62 + ((i * 29) % 100) / 100 * 1.15;
        const y = ((((i * 47) % 100) / 100) - 0.5) * 1.15;
        const x = Math.cos(th) * band;
        const z = Math.sin(th) * band;
        pts[i * 5] = x; pts[i * 5 + 1] = y; pts[i * 5 + 2] = z;
        pts[i * 5 + 3] = (i % 5 === 0) ? 2.0 : ((i % 3 === 0) ? 1.0 : 0.0);
        pts[i * 5 + 4] = (i * 0.6180339) % 1;
      }
      spherePtCount = N;
      spherePtVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, spherePtVbo);
      gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);

      const segs = [];
      for (let i = 0; i < 64; i++) {
        const a0 = (i / 64) * Math.PI * 2;
        const a1 = ((i + 0.72) / 64) * Math.PI * 2;
        const r0 = 0.68;
        segs.push(Math.cos(a0) * r0, Math.sin(a0) * r0, 0, 2, Math.cos(a1) * r0, Math.sin(a1) * r0, 0, 2);
      }
      sphereLineVerts = segs.length / 4;
      sphereLineVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, sphereLineVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(segs), gl.STATIC_DRAW);

      const rPts = [];
      const rLines = [];
      for (let i = 0; i < 88; i++) {
        const a = (i / 88) * Math.PI * 2;
        const rr = 0.68 + ((i * 37) % 100) / 100 * 0.96;
        const zz = (((i * 53) % 100) / 100 - 0.5) * 0.65;
        rPts.push(Math.cos(a) * rr, Math.sin(a) * rr * 0.78, zz, i % 4 === 0 ? 2 : (i % 2 === 0 ? 1 : 0), (i * 0.17) % 1);
      }
      for (let i = 0; i < 48; i++) {
        const a0 = (i / 48) * Math.PI * 2;
        const a1 = ((i + 0.78) / 48) * Math.PI * 2;
        rLines.push(Math.cos(a0) * 0.68, Math.sin(a0) * 0.68, 0.0, 2, Math.cos(a1) * 0.68, Math.sin(a1) * 0.68, 0.0, 2);
      }
      reactorPtCount = rPts.length / 5;
      reactorPtVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, reactorPtVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rPts), gl.STATIC_DRAW);

      reactorLineVerts = rLines.length / 4;
      reactorLineVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, reactorLineVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rLines), gl.STATIC_DRAW);

      dynRingVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, dynRingVbo);
      gl.bufferData(gl.ARRAY_BUFFER, ringBuf.byteLength, gl.DYNAMIC_DRAW);

      function cBez(p0, p1, p2, p3, t) {
        const m = 1 - t;
        const m2 = m * m, t2 = t * t;
        return [
          m2 * m * p0[0] + 3 * m2 * t * p1[0] + 3 * m * t2 * p2[0] + t2 * t * p3[0],
          m2 * m * p0[1] + 3 * m2 * t * p1[1] + 3 * m * t2 * p2[1] + t2 * t * p3[1],
        ];
      }
      const normPt = (pt) => [(pt[0] - 89.8727) * 0.0072, (pt[1] - 90.0) * 0.0072];
      const P0 = [144.248, 149.062], P1 = [152.685, 140.625], P2 = [89.8727, 28.125];
      const P3 = [27.0602, 140.625], P4 = [35.4977, 149.062], P5 = [89.8727, 94.6875];
      const cSegs = [
        [P0, [151.748, 154.688], [162.998, 150.938], P1, 8],
        [P1, [121.748, 110.625], [128.31, 28.125], P2, 24],
        [P2, [51.4352, 28.125], [57.9977, 110.625], P3, 24],
        [P3, [15.8102, 151.875], [27.9977, 154.688], P4, 8],
        [P4, [64.5602, 129.375], [62.6852, 94.6875], P5, 24],
        [P5, [117.06, 94.6875], [115.185, 129.375], P0, 24],
      ];
      const outline = [];
      for (let s = 0; s < cSegs.length; s++) {
        const sg = cSegs[s];
        for (let k = 0; k < sg[4]; k++) {
          outline.push(normPt(cBez(sg[0], sg[1], sg[2], sg[3], k / sg[4])));
        }
      }
      const zD = 0.044;
      const fillTris = [];
      const pushFillV = (x, y, z, kind) => { fillTris.push(x, y, z, kind); };
      const pushWing = (outSeg, outRev, inSeg, inRev) => {
        const steps = 28;
        const oPts = [], iPts = [];
        for (let k = 0; k <= steps; k++) {
          const tO = outRev ? (1 - k / steps) : (k / steps);
          const tI = inRev ? (1 - k / steps) : (k / steps);
          oPts.push(normPt(cBez(outSeg[0], outSeg[1], outSeg[2], outSeg[3], tO)));
          iPts.push(normPt(cBez(inSeg[0], inSeg[1], inSeg[2], inSeg[3], tI)));
        }
        for (const zSign of [1, -1]) {
          const z = zSign * zD;
          for (let k = 0; k < steps; k++) {
            const a = oPts[k], b = oPts[k + 1], c = iPts[k], d = iPts[k + 1];
            pushFillV(a[0], a[1], z, 0.0); pushFillV(b[0], b[1], z, 0.0); pushFillV(c[0], c[1], z, 0.15);
            pushFillV(b[0], b[1], z, 0.0); pushFillV(d[0], d[1], z, 0.15); pushFillV(c[0], c[1], z, 0.15);
          }
        }
      };
      pushWing(cSegs[2], false, cSegs[4], true);
      pushWing(cSegs[1], true, cSegs[5], false);
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i], b = outline[(i + 1) % outline.length];
        pushFillV(a[0], a[1], zD, 0.55); pushFillV(b[0], b[1], zD, 0.55); pushFillV(a[0], a[1], -zD, 0.55);
        pushFillV(b[0], b[1], zD, 0.55); pushFillV(b[0], b[1], -zD, 0.55); pushFillV(a[0], a[1], -zD, 0.55);
      }
      logoFillVerts = fillTris.length / 4;
      logoFillVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, logoFillVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(fillTris), gl.STATIC_DRAW);

      const edgeTris = [];
      const halfW = 0.017;
      const nOut = outline.length;
      const norms = [];
      for (let i = 0; i < nOut; i++) {
        const prev = outline[(i - 1 + nOut) % nOut];
        const next = outline[(i + 1) % nOut];
        const dx = next[0] - prev[0], dy = next[1] - prev[1];
        const ln = Math.hypot(dx, dy) || 1;
        norms.push([-dy / ln, dx / ln]);
      }
      for (const zSign of [1, -1]) {
        const z = zSign * (zD + 0.004);
        for (let i = 0; i < nOut; i++) {
          const j = (i + 1) % nOut;
          const a = outline[i], b = outline[j];
          const na = norms[i], nb = norms[j];
          const a0x = a[0] - na[0] * halfW, a0y = a[1] - na[1] * halfW;
          const a1x = a[0] + na[0] * halfW, a1y = a[1] + na[1] * halfW;
          const b0x = b[0] - nb[0] * halfW, b0y = b[1] - nb[1] * halfW;
          const b1x = b[0] + nb[0] * halfW, b1y = b[1] + nb[1] * halfW;
          edgeTris.push(a0x, a0y, z, 1.0, b0x, b0y, z, 1.0, a1x, a1y, z, 2.0);
          edgeTris.push(b0x, b0y, z, 1.0, b1x, b1y, z, 2.0, a1x, a1y, z, 2.0);
        }
      }
      logoEdgeVerts = edgeTris.length / 4;
      logoEdgeVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, logoEdgeVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(edgeTris), gl.STATIC_DRAW);

      boltVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, boltVbo);
      gl.bufferData(gl.ARRAY_BUFFER, boltBuf.byteLength, gl.DYNAMIC_DRAW);
    }

    function initGL() {
      gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power', desynchronized: true });
      if (!gl) { lastGlErr = 'no webgl2 context'; return false; }

      const V300 = '#version 300 es\n';
      progBg = link(
        V300 +
        'in vec2 aPos;' +
        'out vec2 vUv;' +
        'void main(){vUv=aPos*0.5+0.5;gl_Position=vec4(aPos,0.0,1.0);}',
        V300 +
        'precision highp float;' +
        'in vec2 vUv;out vec4 outColor;' +
        'uniform vec2 uRes,uCenter;uniform vec3 uBg0,uBg1,uP1,uP2,uP3,uMouse;' +
        'uniform float uTime,uRad,uEnergy,uBass,uVis,uPulseR,uPulseA,uPulseEm,uIgType,uIgP,uFlash,uFlare;' +
        'void main(){' +
          'vec2 px=vUv*uRes;' +
          'vec2 d=(px-uCenter)/max(1.0,uRad);' +
          'float dist=length(d);' +
          'float ang=atan(d.y,d.x);' +
          'float sweep=0.5+0.5*sin(ang*2.0-uTime*0.35);' +
          'float bgT=clamp(1.0-dist*0.29,0.0,1.0);' +
          'vec3 col=mix(uBg0,uBg1,bgT*bgT);' +
          'float halo=exp(-dist*dist*0.44)*(0.31+uEnergy*0.18+uBass*0.16)*uVis;' +
          'float secHalo=exp(-pow(max(0.0,dist-0.82),2.0)*1.15)*(0.22+uBass*0.12)*(0.72+sweep*0.45)*uVis;' +
          'float triHalo=exp(-pow(max(0.0,dist-1.32),2.0)*1.45)*(0.145+uEnergy*0.05)*(1.12-sweep*0.42)*uVis;' +
          'float nuc=exp(-dist*dist*13.0)*(0.54+uEnergy*0.36+uBass*0.20+uFlare*0.45)*uVis;' +
          'float igBgVis=(uIgType>3.5)?smoothstep(0.36,0.86,uIgP):((uIgType>0.5)?smoothstep(0.18,0.78,uIgP):1.0);' +
          'col+=(uP1*halo+uP2*secHalo+uP3*triHalo+mix(uP1,uP3,0.58)*nuc)*igBgVis;' +
          'float yStreak=exp(-abs(d.y)*(15.0-uFlare*7.5));' +
          'float xDecay=1.0/(1.0+d.x*d.x*(0.24-uFlare*0.14));' +
          'col+=mix(uP1,uP3,0.55)*(yStreak*xDecay*(uFlare*0.45))*uVis;' +
          'if(uFlash>0.01){' +
            'col+=mix(uP1,uP3,0.45)*exp(-dist*dist*2.2)*uFlash*0.36*uVis;' +
          '}' +
          'if(uIgType>3.5 && uIgType<4.5 && uIgP<0.82){' +
            'float zRad=mix(1.22,0.52,smoothstep(0.05,0.60,uIgP));' +
            'float zEnv=smoothstep(0.02,0.16,uIgP)*(1.0-smoothstep(0.54,0.80,uIgP));' +
            'float zRing=exp(-pow((dist-zRad)*3.6,2.0));' +
            'float zPocket=exp(-pow(dist/max(0.35,zRad*1.15),2.0))*(0.5+0.5*sin(ang*3.0-uTime*1.8));' +
            'col+=(mix(uP1,uP2,0.45)*zPocket*0.22+mix(uP1,uP3,0.58)*zRing*0.36)*zEnv*uVis;' +
          '}' +
          'float ripple=sin(dist*11.0-uTime*(1.4+uEnergy*2.5))*0.5+0.5;' +
          'float rippleMask=exp(-dist*0.95)*smoothstep(0.14,0.62,dist);' +
          'col+=mix(uP1,uP2,clamp(dist*0.65,0.0,1.0))*(ripple*rippleMask*(0.052+uEnergy*0.042)*uVis)*igBgVis;' +
          'if(uPulseA>0.01){float ringDist=abs(dist-uPulseR);float wave=exp(-ringDist*ringDist*115.0)*uPulseA*uVis;vec3 wCol=mix(mix(uP1,uP2,sweep),vec3(0.204,0.827,0.600),uPulseEm);col+=wCol*wave*1.35;}' +
          'if(uMouse.z>0.01){vec2 md=(px-uMouse.xy)/max(1.0,uRad*0.85);float mD2=dot(md,md);float mGlow=exp(-mD2*1.65)*0.14*uMouse.z*uVis;float mCore=exp(-mD2*9.5)*0.08*uMouse.z*uVis;col+=mix(uP1,uP2,0.45)*mGlow+mix(uP3,vec3(1.0),0.35)*mCore;}' +
          'outColor=vec4(col,1.0);' +
        '}'
      );

      progPts = link(
        V300 +
        'in vec3 aPos;in float aCol,aSeed;' +
        'uniform vec2 uRes,uCenter;uniform vec3 uMouse;uniform float uRad,uRotY,uRotX,uTime,uEnergy,uBass,uDpr,uVis,uIgType,uIgP;' +
        'uniform vec3 uP1,uP2,uP3;' +
        'out vec3 vColor;out float vAlpha;' +
        'float easeOutCub(float t){float f=1.0-clamp(t,0.0,1.0);return 1.0-f*f*f;}' +
        'void main(){' +
          'float cy=cos(uRotY),sy=sin(uRotY),cx=cos(uRotX),sx=sin(uRotX);' +
          'vec3 p=aPos*(1.0+sin(uTime*1.8+aSeed*6.28)*(0.016+uBass*0.04));' +
          'vec3 r1=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy);' +
          'vec3 r2=vec3(r1.x,r1.y*cx-r1.z*sx,r1.y*sx+r1.z*cx);' +
          'float igBoost=0.0;' +
          'if(uIgType>0.5 && uIgP<1.0){' +
            'float ang=aSeed*6.28318+aPos.x*2.1;' +
            'float distR=1.45+fract(aSeed*7.3+abs(aPos.y))*2.15;' +
            'vec3 edgeP=vec3(cos(ang)*distR*(uRes.x/max(1.0,uRes.y))*0.88,sin(ang)*distR*0.66,(aSeed-0.5)*1.8);' +
            'if(uIgType<1.5){' +
              'float tLoc=easeOutCub(clamp((uIgP-aSeed*0.24)/0.72,0.0,1.0));' +
              'float curl=(1.0-tLoc)*0.65;' +
              'vec3 swP=vec3(edgeP.x*cos(curl)-edgeP.y*sin(curl),edgeP.x*sin(curl)+edgeP.y*cos(curl),edgeP.z);' +
              'r2=mix(swP,r2,tLoc);igBoost=(1.0-tLoc)*0.42;' +
            '}else if(uIgType>3.5 && uIgType<4.5){' +
              'float tLoc=smoothstep(0.32,0.92,uIgP);' +
              'r2=mix(edgeP*0.92,r2,tLoc);igBoost=sin(clamp(uIgP,0.0,1.0)*3.14159)*0.30;' +
            '}' +
          '}' +
          'float persp=3.2/(3.2+r2.z);' +
          'vec2 screen=uCenter+r2.xy*uRad*persp;' +
          'float mInf=0.0;' +
          'if(uMouse.z>0.01){vec2 pm=screen-uMouse.xy;float pm2=dot(pm,pm);mInf=exp(-pm2/max(1.0,uRad*uRad*0.36))*uMouse.z;screen+=normalize(pm+vec2(0.001,0.001))*(mInf*18.0*uDpr);}' +
          'vec2 ndc=(screen/uRes)*2.0-1.0;' +
          'gl_Position=vec4(ndc.x,-ndc.y,0.0,1.0);' +
          'float depth=clamp((r2.z+1.0)*0.5,0.0,1.0);' +
          'gl_PointSize=(2.8+depth*(5.2+uEnergy*2.0+uBass*2.8)+mInf*2.4+igBoost*2.6)*uDpr;' +
          'vColor=(aCol>1.5)?uP3:((aCol>0.5)?uP2:uP1);' +
          'float igPtsVis=(uIgType>0.5 && uIgP<=0.002)?0.0:((uIgType>3.5 && uIgP<1.0)?smoothstep(0.28,0.84,uIgP):1.0);' +
          'vAlpha=(0.14+depth*(0.74+uEnergy*0.22)+mInf*0.28+igBoost*0.24)*uVis*igPtsVis;' +
        '}',
        V300 +
        'precision mediump float;' +
        'in vec3 vColor;in float vAlpha;out vec4 outColor;' +
        'void main(){' +
          'vec2 uv=gl_PointCoord-0.5;' +
          'float d2=dot(uv,uv);' +
          'if(d2>0.25) discard;' +
          'float halo=exp(-d2*14.0);' +
          'float core=exp(-d2*48.0);' +
          'vec3 col=mix(vColor,vec3(1.0),core*0.65);' +
          'outColor=vec4(col*(halo*vAlpha),halo*vAlpha);' +
        '}'
      );

      progLine = link(
        V300 +
        'in vec3 aPos;in float aCol;' +
        'uniform vec2 uRes,uCenter;uniform float uRad,uRotY,uRotX,uUseModelRot,uBaseAlpha;' +
        'uniform vec3 uP1,uP2,uP3;' +
        'out vec3 vColor;out float vAlpha;' +
        'void main(){' +
          'vec3 r2=aPos;' +
          'if(uUseModelRot>0.5){float cy=cos(uRotY),sy=sin(uRotY),cx=cos(uRotX),sx=sin(uRotX);vec3 r1=vec3(aPos.x*cy-aPos.z*sy,aPos.y,aPos.x*sy+aPos.z*cy);r2=vec3(r1.x,r1.y*cx-r1.z*sx,r1.y*sx+r1.z*cx);}' +
          'float persp=3.2/(3.2+r2.z);' +
          'vec2 screen=uCenter+r2.xy*uRad*persp;' +
          'vec2 ndc=(screen/uRes)*2.0-1.0;' +
          'gl_Position=vec4(ndc.x,-ndc.y,0.0,1.0);' +
          'float depth=clamp((r2.z+1.0)*0.5,0.0,1.0);' +
          'vColor=(aCol>1.5)?uP3:((aCol>0.5)?uP2:uP1);' +
          'vAlpha=uBaseAlpha*(0.28+depth*0.85);' +
        '}',
        V300 +
        'precision mediump float;' +
        'in vec3 vColor;in float vAlpha;out vec4 outColor;' +
        'void main(){outColor=vec4(vColor*vAlpha,vAlpha);}'
      );

      progLogo = link(
        V300 +
        'in vec3 aPos;in float aKind;' +
        'uniform vec2 uRes,uCenter;uniform float uRad,uRotY,uRotX,uTime,uEnergy,uBass,uVis;' +
        'out vec3 vLocal;out float vKind;out float vDepth;' +
        'void main(){' +
          'float cy=cos(uRotY),sy=sin(uRotY),cx=cos(uRotX),sx=sin(uRotX);' +
          'float sc=1.0+sin(uTime*1.8)*0.022+uEnergy*0.06+uBass*0.05;' +
          'vec3 p=aPos*sc;' +
          'vec3 r1=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy);' +
          'vec3 r2=vec3(r1.x,r1.y*cx-r1.z*sx,r1.y*sx+r1.z*cx);' +
          'float persp=3.2/(3.2+r2.z);' +
          'vec2 screen=uCenter+r2.xy*uRad*persp;' +
          'vec2 ndc=(screen/uRes)*2.0-1.0;' +
          'gl_Position=vec4(ndc.x,-ndc.y,0.0,1.0);' +
          'vLocal=aPos;vKind=aKind;vDepth=clamp((r2.z+0.8)*0.625,0.22,1.0);' +
        '}',
        V300 +
        'precision highp float;' +
        'in vec3 vLocal;in float vKind;in float vDepth;out vec4 outColor;' +
        'uniform float uRotY,uTime,uEnergy,uVis;' +
        'uniform vec3 uP1,uP2,uP3;' +
        'void main(){' +
          'float grad=clamp((vLocal.x-vLocal.y)*1.1+0.5,0.0,1.0);' +
          'vec3 baseCol=mix(uP2,uP1,grad);' +
          'float sheen=pow(0.5+0.5*sin(vLocal.x*5.2-vLocal.y*3.4+uRotY*2.0+uTime*0.8),3.0);' +
          'vec3 col=mix(baseCol,uP3,0.28+sheen*0.54);' +
          'float alpha=0.0;' +
          'if(vKind>=0.95){' +
            'float across=abs(vKind-1.5)*2.0;' +
            'float tube=exp(-across*across*3.0);' +
            'col=mix(baseCol,uP3,0.42+tube*0.42);' +
            'alpha=tube*(0.68+uEnergy*0.30)*vDepth*uVis;' +
          '}else if(vKind>0.4){' +
            'col=mix(uP1,uP3,0.45+sheen*0.36);' +
            'alpha=(0.19+sheen*0.16+uEnergy*0.10)*vDepth*uVis;' +
          '}else{' +
            'alpha=(0.085+sheen*0.11+uEnergy*0.065)*vDepth*uVis;' +
          '}' +
          'outColor=vec4(col*alpha,alpha);' +
        '}'
      );

      progBolt = link(
        V300 +
        'in vec3 aPos;in float aSide,aAlpha,aAlong,aCol;' +
        'uniform vec2 uRes,uCenter;uniform float uRad,uAlpha,uTime;uniform vec3 uP1,uP2,uP3;' +
        'out float vSide,vAlpha,vAlong;out vec3 vMain,vHot;' +
        'void main(){' +
          'float persp=3.2/(3.2+aPos.z);' +
          'vec2 screen=uCenter+aPos.xy*uRad*persp;' +
          'vec2 ndc=(screen/uRes)*2.0-1.0;' +
          'gl_Position=vec4(ndc.x,-ndc.y,0.0,1.0);' +
          'vSide=aSide;vAlpha=aAlpha*uAlpha;vAlong=aAlong;' +
          'vMain=mix(uP1,uP2,clamp(aCol*0.48,0.0,1.0));' +
          'vHot=uP3;' +
        '}',
        V300 +
        'precision mediump float;' +
        'uniform float uTime;' +
        'in float vSide,vAlpha,vAlong;in vec3 vMain,vHot;out vec4 outColor;' +
        'void main(){' +
          'float d=abs(vSide);' +
          'float core=exp(-d*17.5)*2.15;' +
          'float mid=exp(-d*4.4)*0.78;' +
          'float mist=exp(-d*1.45)*0.26;' +
          'float edge=smoothstep(1.0,0.16,d);' +
          'float shimmer=0.86+0.14*sin(uTime*46.0+vAlong*24.0);' +
          'vec3 hotSpine=mix(vHot,vec3(1.0,0.99,0.98),clamp((vAlpha-0.5)*0.52,0.0,0.52));' +
          'vec3 col=(hotSpine*core+vMain*(mid+mist))*edge*vAlpha*shimmer;' +
          'outColor=vec4(col,col.r*0.3+col.g*0.4+col.b*0.3);' +
        '}'
      );

      if (!progBg || !progPts || !progLine || !progLogo || !progBolt) return false;
      ['uRes','uCenter','uBg0','uBg1','uP1','uP2','uP3','uMouse','uTime','uRad','uEnergy','uBass','uVis','uPulseR','uPulseA','uPulseEm','uIgType','uIgP','uFlash','uFlare'].forEach((k) => { uBg[k] = gl.getUniformLocation(progBg, k); });
      ['uRes','uCenter','uMouse','uRad','uRotY','uRotX','uTime','uEnergy','uBass','uDpr','uP1','uP2','uP3','uVis','uIgType','uIgP'].forEach((k) => { uPts[k] = gl.getUniformLocation(progPts, k); });
      ['uRes','uCenter','uRad','uRotY','uRotX','uUseModelRot','uP1','uP2','uP3','uBaseAlpha'].forEach((k) => { uLine[k] = gl.getUniformLocation(progLine, k); });
      ['uRes','uCenter','uRad','uRotY','uRotX','uTime','uEnergy','uBass','uVis','uP1','uP2','uP3'].forEach((k) => { uLogo[k] = gl.getUniformLocation(progLogo, k); });
      ['uRes','uCenter','uRad','uAlpha','uTime','uP1','uP2','uP3'].forEach((k) => { uBolt[k] = gl.getUniformLocation(progBolt, k); });
      buildGeometry();
      const aBgPos = gl.getAttribLocation(progBg, 'aPos');
      const aPtsPos = gl.getAttribLocation(progPts, 'aPos');
      const aPtsCol = gl.getAttribLocation(progPts, 'aCol');
      const aPtsSeed = gl.getAttribLocation(progPts, 'aSeed');
      const aLinePos = gl.getAttribLocation(progLine, 'aPos');
      const aLineCol = gl.getAttribLocation(progLine, 'aCol');
      const aLogoPos = gl.getAttribLocation(progLogo, 'aPos');
      const aLogoKind = gl.getAttribLocation(progLogo, 'aKind');
      const aBoltPos = gl.getAttribLocation(progBolt, 'aPos');
      const aBoltSide = gl.getAttribLocation(progBolt, 'aSide');
      const aBoltAlpha = gl.getAttribLocation(progBolt, 'aAlpha');
      const aBoltAlong = gl.getAttribLocation(progBolt, 'aAlong');
      const aBoltCol = gl.getAttribLocation(progBolt, 'aCol');
      const makeVao = (setup) => {
        const v = gl.createVertexArray();
        if (!v) return null;
        gl.bindVertexArray(v);
        setup();
        gl.bindVertexArray(null);
        return v;
      };
      vaoQuad = makeVao(() => {
        gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
        if (aBgPos >= 0) { gl.enableVertexAttribArray(aBgPos); gl.vertexAttribPointer(aBgPos, 2, gl.FLOAT, false, 0, 0); }
      });
      const setupLineVao = (vbo) => makeVao(() => {
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        if (aLinePos >= 0) { gl.enableVertexAttribArray(aLinePos); gl.vertexAttribPointer(aLinePos, 3, gl.FLOAT, false, 16, 0); }
        if (aLineCol >= 0) { gl.enableVertexAttribArray(aLineCol); gl.vertexAttribPointer(aLineCol, 1, gl.FLOAT, false, 16, 12); }
      });
      vaoSphereLine = setupLineVao(sphereLineVbo);
      vaoReactorLine = setupLineVao(reactorLineVbo);
      vaoDynRing = setupLineVao(dynRingVbo);
      const setupLogoVao = (vbo) => makeVao(() => {
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        if (aLogoPos >= 0) { gl.enableVertexAttribArray(aLogoPos); gl.vertexAttribPointer(aLogoPos, 3, gl.FLOAT, false, 16, 0); }
        if (aLogoKind >= 0) { gl.enableVertexAttribArray(aLogoKind); gl.vertexAttribPointer(aLogoKind, 1, gl.FLOAT, false, 16, 12); }
      });
      vaoLogoFill = setupLogoVao(logoFillVbo);
      vaoLogoEdge = setupLogoVao(logoEdgeVbo);
      const setupPtVao = (vbo) => makeVao(() => {
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        if (aPtsPos >= 0) { gl.enableVertexAttribArray(aPtsPos); gl.vertexAttribPointer(aPtsPos, 3, gl.FLOAT, false, 20, 0); }
        if (aPtsCol >= 0) { gl.enableVertexAttribArray(aPtsCol); gl.vertexAttribPointer(aPtsCol, 1, gl.FLOAT, false, 20, 12); }
        if (aPtsSeed >= 0) { gl.enableVertexAttribArray(aPtsSeed); gl.vertexAttribPointer(aPtsSeed, 1, gl.FLOAT, false, 20, 16); }
      });
      vaoSpherePt = setupPtVao(spherePtVbo);
      vaoReactorPt = setupPtVao(reactorPtVbo);
      vaoBolt = makeVao(() => {
        gl.bindBuffer(gl.ARRAY_BUFFER, boltVbo);
        if (aBoltPos >= 0) { gl.enableVertexAttribArray(aBoltPos); gl.vertexAttribPointer(aBoltPos, 3, gl.FLOAT, false, 28, 0); }
        if (aBoltSide >= 0) { gl.enableVertexAttribArray(aBoltSide); gl.vertexAttribPointer(aBoltSide, 1, gl.FLOAT, false, 28, 12); }
        if (aBoltAlpha >= 0) { gl.enableVertexAttribArray(aBoltAlpha); gl.vertexAttribPointer(aBoltAlpha, 1, gl.FLOAT, false, 28, 16); }
        if (aBoltAlong >= 0) { gl.enableVertexAttribArray(aBoltAlong); gl.vertexAttribPointer(aBoltAlong, 1, gl.FLOAT, false, 28, 20); }
        if (aBoltCol >= 0) { gl.enableVertexAttribArray(aBoltCol); gl.vertexAttribPointer(aBoltCol, 1, gl.FLOAT, false, 28, 24); }
      });
      markResDirty();
      lastSkP10 = -1;
      return true;
    }

    const activeBolts = [];
    const ambientArcs = [];
    let tmpCap = 256;
    let tmpPx = new Float32Array(tmpCap), tmpPy = new Float32Array(tmpCap), tmpPz = new Float32Array(tmpCap);
    let tmpLx = new Float32Array(tmpCap), tmpLy = new Float32Array(tmpCap), tmpLz = new Float32Array(tmpCap);
    let tmpRx = new Float32Array(tmpCap), tmpRy = new Float32Array(tmpCap);
    let tmpAl = new Float32Array(tmpCap), tmpU = new Float32Array(tmpCap);
    function ensureTmpCap(n) {
      if (n <= tmpCap) return;
      while (tmpCap < n) tmpCap *= 2;
      tmpPx = new Float32Array(tmpCap); tmpPy = new Float32Array(tmpCap); tmpPz = new Float32Array(tmpCap);
      tmpLx = new Float32Array(tmpCap); tmpLy = new Float32Array(tmpCap); tmpLz = new Float32Array(tmpCap);
      tmpRx = new Float32Array(tmpCap); tmpRy = new Float32Array(tmpCap);
      tmpAl = new Float32Array(tmpCap); tmpU = new Float32Array(tmpCap);
    }

    function smoothChaikinWeighted(pts, w = 0.80) {
      if (pts.length < 3) return pts;
      const iw = 1.0 - w;
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        out.push([a[0] * w + b[0] * iw, a[1] * w + b[1] * iw, a[2] * w + b[2] * iw]);
        out.push([a[0] * iw + b[0] * w, a[1] * iw + b[1] * w, a[2] * iw + b[2] * w]);
      }
      out.push(pts[pts.length - 1]);
      return out;
    }

    function buildKineticBoltPoints(x0, y0, z0, x1, y1, z1, jitter, depth, bendX = 0, bendY = 0) {
      const mx = (x0 + x1) * 0.5 + bendX, my = (y0 + y1) * 0.5 + bendY, mz = (z0 + z1) * 0.5;
      let pts = [[x0, y0, z0], [mx, my, mz], [x1, y1, z1]];
      let amp = jitter * 0.56;
      for (let d = 0; d < depth; d++) {
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.hypot(dx, dy) || 1;
          const nx = -dy / ln, ny = dx / ln;
          const r = (Math.random() - 0.5) * 2.0;
          const shaped = Math.sign(r) * Math.pow(Math.abs(r), 0.74);
          const rz = (Math.random() - 0.5) * 0.45;
          next.push([(a[0] + b[0]) * 0.5 + nx * shaped * amp, (a[1] + b[1]) * 0.5 + ny * shaped * amp, (a[2] + b[2]) * 0.5 + rz * amp]);
          next.push(b);
        }
        pts = next;
        amp *= 0.48;
      }
      return smoothChaikinWeighted(pts, 0.80);
    }

    function spawnDendriticBolt(pool, x0, y0, z0, x1, y1, z1, durMs, halfW, depth, jitter, forksCount, colMix, bendX = 0, bendY = 0, alphaMul = 1.0, capillariesCount = 1) {
      const seed = Math.random() * 100;
      const mainPts = buildKineticBoltPoints(x0, y0, z0, x1, y1, z1, jitter, depth, bendX, bendY);
      const mkDrift = (n) => Array.from({ length: n }, (_, i) => [Math.sin(seed + i * 0.25) * 0.14, Math.cos(seed + i * 0.31) * 0.14]);
      const branches = [{ pts: mainPts, drift: mkDrift(mainPts.length), halfW, alphaScale: alphaMul, minU: 0.0, col: colMix }];
      const forkObjs = [];
      for (let f = 0; f < forksCount; f++) {
        const idx = Math.min(mainPts.length - 2, Math.max(2, Math.floor((0.18 + f * 0.23 + Math.random() * 0.12) * mainPts.length)));
        const a = mainPts[idx], b = mainPts[idx + 1];
        const deltaA = (0.42 + Math.random() * 0.36) * (f % 2 === 0 ? 1 : -1);
        const baseAng = Math.atan2(b[1] - a[1], b[0] - a[0]) + deltaA;
        const fLen = (0.34 + Math.random() * 0.34) * Math.hypot(x1 - x0, y1 - y0);
        const twigPts = buildKineticBoltPoints(a[0], a[1], a[2], a[0] + Math.cos(baseAng) * fLen, a[1] + Math.sin(baseAng) * fLen * 0.88, a[2] * 0.72, jitter * 0.38, Math.max(3, depth - 1), Math.cos(baseAng + 0.45) * fLen * 0.08, Math.sin(baseAng + 0.45) * fLen * 0.08);
        const minU = idx / mainPts.length;
        branches.push({ pts: twigPts, drift: mkDrift(twigPts.length), halfW: halfW * 0.55, alphaScale: alphaMul * 0.78, minU, col: colMix + 0.38 });
        forkObjs.push({ pts: twigPts, minU, len: fLen });
      }
      for (let c = 0; c < capillariesCount && forkObjs.length > 0; c++) {
        const parent = forkObjs[c % forkObjs.length];
        const fPts = parent.pts;
        if (fPts.length < 4) continue;
        const ci = Math.min(fPts.length - 2, Math.max(1, Math.floor((0.28 + Math.random() * 0.42) * fPts.length)));
        const ca = fPts[ci], cb = fPts[ci + 1];
        const cAng = Math.atan2(cb[1] - ca[1], cb[0] - ca[0]) + (Math.random() > 0.5 ? 1 : -1) * (0.46 + Math.random() * 0.36);
        const cLen = Math.max(0.16, parent.len * (0.34 + Math.random() * 0.28));
        const capPts = buildKineticBoltPoints(ca[0], ca[1], ca[2], ca[0] + Math.cos(cAng) * cLen, ca[1] + Math.sin(cAng) * cLen * 0.9, ca[2] * 0.8, jitter * 0.22, 2, 0, 0);
        branches.push({ pts: capPts, drift: mkDrift(capPts.length), halfW: halfW * 0.30, alphaScale: alphaMul * 0.54, minU: Math.min(0.92, parent.minU + 0.12), col: colMix + 0.55 });
      }
      pool.push({ bornMs: performance.now(), durMs, branches });
    }

    function pointerToCoreWorld(u, v) {
      const radSafe = Math.max(1, lastRad);
      return [((u * W * dpr) - lastCx) / radSafe, ((v * H * dpr) - lastCy) / radSafe];
    }

    function spawnAmbientMicroArc(tierOverride = 0, attractMouse = true, allowSympathy = true, sfxSource = 'ambient') {
      if (ambientArcs.length >= 6) ambientArcs.shift();
      const roll = Math.random();
      const tier = tierOverride || (roll < 0.46 ? 1 : (roll < 0.80 ? 2 : 3));
      const specs = {
        1: { len: 0.46 + Math.random() * 0.36, halfW: 0.040, forks: 1, caps: 1, dur: 270 + Math.random() * 90, alpha: 1.05, jitter: 0.20 },
        2: { len: 1.15 + Math.random() * 0.80, halfW: 0.056, forks: 2, caps: 2, dur: 330 + Math.random() * 100, alpha: 1.14, jitter: 0.34 },
        3: { len: 3.35 + Math.random() * 1.60, halfW: 0.076, forks: 3, caps: 3, dur: 390 + Math.random() * 110, alpha: 1.24, jitter: 0.52 },
      }[tier];

      // DOM Y-down: upper & wing sky is [-0.94pi .. -0.06pi]
      let th = Math.random() < 0.84
        ? (-0.94 * Math.PI + Math.random() * 0.88 * Math.PI)
        : (Math.random() < 0.5 ? (-1.08 * Math.PI + Math.random() * 0.14 * Math.PI) : (-0.06 * Math.PI + Math.random() * 0.14 * Math.PI));
      if (tier === 3 && Math.random() < 0.30) th = Math.random() * Math.PI * 2;
      let bendX = 0, bendY = 0;
      const useMouse = attractMouse && (sPtrAct > 0.35 || plasmaHold);
      const [mWx, mWy] = pointerToCoreWorld(sPtrU, sPtrV);
      const mDist = Math.hypot(mWx, mWy);

      if (useMouse && mDist > 0.45 && (tier >= 2 || Math.random() < 0.65)) {
        const mAng = Math.atan2(mWy, mWx);
        th = mAng + (Math.random() - 0.5) * (tier === 3 ? 0.26 : 0.42);
        bendX = -Math.sin(th) * specs.len * 0.15;
        bendY = Math.cos(th) * specs.len * 0.15;
      } else {
        const curveSign = Math.random() > 0.5 ? 1 : -1;
        bendX = -Math.sin(th) * specs.len * 0.16 * curveSign;
        bendY = Math.cos(th) * specs.len * 0.16 * curveSign;
      }

      const r0 = 0.64 + Math.random() * 0.24;
      const x0 = Math.cos(th) * r0, y0 = Math.sin(th) * r0 * 0.88, z0 = (Math.random() - 0.5) * 0.3;
      const targetLen = (useMouse && tier === 2 && mDist > 0.8 && mDist < 2.8) ? Math.max(0.55, mDist - r0) : specs.len;
      const x1 = x0 + Math.cos(th) * targetLen * (tier === 3 ? 1.44 : 1.15);
      const y1 = y0 + Math.sin(th) * targetLen * (tier === 3 ? 0.86 : 0.88);
      const z1 = (Math.random() - 0.5) * 0.5;

      spawnDendriticBolt(ambientArcs, x0, y0, z0, x1, y1, z1, specs.dur, specs.halfW, tier === 1 ? 3 : 4, specs.jitter, specs.forks, Math.random(), bendX, bendY, specs.alpha, specs.caps);
      if (tier === 2) {
        flareBoost = Math.min(0.55, flareBoost + 0.12);
        flashLvl = Math.min(0.24, flashLvl + 0.08);
      } else if (tier === 3) {
        flareBoost = Math.min(0.68, flareBoost + 0.24);
        flashLvl = Math.min(0.28, flashLvl + 0.16);
        if (pulseAlpha < 0.15) { pulseR = 0.52; pulseAlpha = 0.36; pulseEmerald = 0; }
        if (allowSympathy) {
          const oppTh = th + Math.PI + (Math.random() - 0.5) * 0.45;
          const ox0 = Math.cos(oppTh) * 0.68, oy0 = Math.sin(oppTh) * 0.68 * 0.88;
          const oLen = 0.48 + Math.random() * 0.30;
          spawnDendriticBolt(ambientArcs, ox0, oy0, 0, ox0 + Math.cos(oppTh) * oLen, oy0 + Math.sin(oppTh) * oLen * 0.88, 0, 290, 0.038, 3, 0.18, 1, Math.random(), 0, 0, 0.96, 1);
        }
      }
      if (sfxSource && sfxSource !== 'silent') {
        const pan = Math.max(-0.62, Math.min(0.62, Math.cos(th) * 0.52));
        const kind = tier === 1 ? 'short' : (tier === 2 ? 'med' : 'surge');
        self.postMessage({ type: 'arcSfx', kind, pan, source: sfxSource });
      }
      return tier;
    }

    function boltEnvelope(age) {
      if (age < 0.12) {
        const p = age / 0.12;
        return { tipU: Math.max(0.08, 1.0 - Math.pow(1.0 - p, 2.2)), alpha: 0.78 + p * 0.35, wBoost: 0.88 + p * 0.20 };
      }
      if (age < 0.24) {
        const p = (age - 0.12) / 0.12;
        return { tipU: 1.0, alpha: 1.48 - p * 0.20, wBoost: 1.25 - p * 0.11 };
      }
      if (age < 0.31) return { tipU: 1.0, alpha: 0.28, wBoost: 0.82 };
      if (age < 0.45) {
        const p = (age - 0.31) / 0.14;
        return { tipU: 1.0, alpha: 1.12 - p * 0.24, wBoost: 1.08 - p * 0.08 };
      }
      const tail = Math.max(0, (age - 0.45) / 0.55);
      return { tipU: 1.0, alpha: Math.max(0, 0.88 * Math.exp(-tail * 3.8)), wBoost: Math.max(0.58, 1.0 - tail * 0.40) };
    }

    function emitMiteredRibbon(pts, drift, age, tipU, minU, halfW, alphaScale, colMix, off, wBoost = 1.0) {
      if (tipU < minU) return off;
      const localP = Math.min(1.0, (tipU - minU) / Math.max(0.05, 1.0 - minU));
      const count = Math.max(2, Math.floor((pts.length - 1) * localP));
      const nNodes = count + 1;
      ensureTmpCap(nNodes);
      const invLen = 1 / Math.max(1, pts.length - 1);
      for (let i = 0; i < nNodes; i++) {
        const u = i * invLen;
        const belly = Math.sin(u * Math.PI);
        const dx = drift ? drift[i][0] * age * belly : 0;
        const dy = drift ? drift[i][1] * age * belly : 0;
        const pt = pts[i];
        tmpPx[i] = pt[0] + dx;
        tmpPy[i] = pt[1] + dy;
        tmpPz[i] = pt[2];
        tmpU[i] = u;
      }
      for (let i = 0; i < nNodes; i++) {
        const iPrev = i > 0 ? i - 1 : 0;
        const iNext = i < count ? i + 1 : count;
        const tx = tmpPx[iNext] - tmpPx[iPrev], ty = tmpPy[iNext] - tmpPy[iPrev], ln = Math.hypot(tx, ty) || 1;
        const nx = -ty / ln, ny = tx / ln;
        const u = tmpU[i];
        const rootFlare = u < 0.10 ? 1.0 + (0.10 - u) * 2.2 : 1.0;
        const tap = Math.max(0.14, Math.pow(1.0 - u * 0.78, 0.88)) * rootFlare;
        const w = halfW * wBoost * tap;
        const px = tmpPx[i], py = tmpPy[i];
        tmpLx[i] = px - nx * w; tmpLy[i] = py - ny * w; tmpLz[i] = tmpPz[i];
        tmpRx[i] = px + nx * w; tmpRy[i] = py + ny * w;
        tmpAl[i] = alphaScale * (1.0 - u * 0.38);
      }
      for (let i = 0; i < count; i++) {
        if (off + 42 > boltBuf.length) break;
        const al0 = tmpAl[i], al1 = tmpAl[i + 1], u0 = tmpU[i], u1 = tmpU[i + 1];
        boltBuf[off++]=tmpLx[i];   boltBuf[off++]=tmpLy[i];   boltBuf[off++]=tmpLz[i];   boltBuf[off++]=-1; boltBuf[off++]=al0; boltBuf[off++]=u0; boltBuf[off++]=colMix;
        boltBuf[off++]=tmpLx[i+1]; boltBuf[off++]=tmpLy[i+1]; boltBuf[off++]=tmpLz[i+1]; boltBuf[off++]=-1; boltBuf[off++]=al1; boltBuf[off++]=u1; boltBuf[off++]=colMix;
        boltBuf[off++]=tmpRx[i];   boltBuf[off++]=tmpRy[i];   boltBuf[off++]=tmpLz[i];   boltBuf[off++]= 1; boltBuf[off++]=al0; boltBuf[off++]=u0; boltBuf[off++]=colMix;

        boltBuf[off++]=tmpLx[i+1]; boltBuf[off++]=tmpLy[i+1]; boltBuf[off++]=tmpLz[i+1]; boltBuf[off++]=-1; boltBuf[off++]=al1; boltBuf[off++]=u1; boltBuf[off++]=colMix;
        boltBuf[off++]=tmpRx[i+1]; boltBuf[off++]=tmpRy[i+1]; boltBuf[off++]=tmpLz[i+1]; boltBuf[off++]= 1; boltBuf[off++]=al1; boltBuf[off++]=u1; boltBuf[off++]=colMix;
        boltBuf[off++]=tmpRx[i];   boltBuf[off++]=tmpRy[i];   boltBuf[off++]=tmpLz[i];   boltBuf[off++]= 1; boltBuf[off++]=al0; boltBuf[off++]=u0; boltBuf[off++]=colMix;
      }
      return off;
    }

    function emitPoolBolts(pool, off, now) {
      for (let p = pool.length - 1; p >= 0; p--) {
        const b = pool[p];
        const age = (now - b.bornMs) / b.durMs;
        if (age >= 1.0) { pool.splice(p, 1); continue; }
        const env = boltEnvelope(age);
        for (const br of b.branches) {
          off = emitMiteredRibbon(br.pts, br.drift, age, env.tipU, br.minU, br.halfW, env.alpha * br.alphaScale, br.col, off, env.wBoost);
        }
      }
      return off;
    }

    function emitLivePlasmaTether(off, tSec) {
      if (!plasmaHold) return off;
      const [mx, my] = pointerToCoreWorld(sPtrU, sPtrV);
      const dist = Math.hypot(mx, my);
      if (dist < 0.25) return off;
      const ang = Math.atan2(my, mx);
      const x0 = Math.cos(ang) * 0.62, y0 = Math.sin(ang) * 0.62 * 0.90;
      const nx = -Math.sin(ang), ny = Math.cos(ang);

      const buildStrandPts = (phaseOff, ampScale) => {
        const segs = 28, pts = [];
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const env = Math.sin(u * Math.PI);
          const bow = Math.sin(u * Math.PI) * 0.085 * dist * (phaseOff >= 0 ? 1 : -0.72);
          const w1 = Math.sin(u * 8.2 - tSec * 14.0 + phaseOff) * 0.11 * dist;
          const w2 = Math.cos(u * 16.0 + tSec * 20.0 - phaseOff) * 0.052 * dist;
          const w3 = Math.sin(u * 29.0 - tSec * 31.0 + phaseOff * 1.9) * 0.025 * dist;
          const offset = bow + (w1 + w2 + w3) * env * ampScale;
          pts.push([x0 + (mx - x0) * u + nx * offset, y0 + (my - y0) * u + ny * offset, env * 0.25 * Math.sin(u * 6.0 + tSec * 7.0)]);
        }
        return smoothChaikinWeighted(pts, 0.80);
      };

      const mainPts = buildStrandPts(0.0, 1.0);
      off = emitMiteredRibbon(mainPts, null, 0, 1.0, 0.0, 0.056, 1.24, 0.35, off, 1.10);
      off = emitMiteredRibbon(buildStrandPts(2.1, 1.22), null, 0, 1.0, 0.0, 0.028, 0.68, 0.85, off, 1.02);
      off = emitMiteredRibbon(buildStrandPts(-1.8, 0.92), null, 0, 1.0, 0.0, 0.022, 0.56, 0.15, off, 1.0);

      const bIdx = Math.floor(mainPts.length * 0.48);
      if (bIdx > 2 && bIdx < mainPts.length - 2) {
        const rootP = mainPts[bIdx];
        const wAng = ang + (Math.sin(tSec * 5.2) >= 0 ? 0.56 : -0.56);
        const wLen = Math.min(0.95, dist * 0.38);
        const whipPts = [];
        for (let i = 0; i <= 10; i++) {
          const u = i / 10;
          const cur = Math.sin(u * 8.0 - tSec * 24.0) * 0.08 * wLen * (1 - u);
          whipPts.push([
            rootP[0] + Math.cos(wAng) * wLen * u - Math.sin(wAng) * cur,
            rootP[1] + Math.sin(wAng) * wLen * u + Math.cos(wAng) * cur,
            rootP[2] * (1 - u * 0.5),
          ]);
        }
        off = emitMiteredRibbon(smoothChaikinWeighted(whipPts, 0.80), null, 0, 1.0, 0.0, 0.026, 0.78, 0.62, off, 0.96);
      }
      return off;
    }

    function pushRingSegments(offset, radScale, tiltX, tiltZ, startAng, frac, colIdx, segCount, withTicks) {
      const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
      const cosZ = Math.cos(tiltZ), sinZ = Math.sin(tiltZ);
      let idx = offset;
      const activeSegs = Math.max(2, Math.floor(segCount * Math.max(0.05, Math.min(1, frac))));
      for (let i = 0; i < segCount; i++) {
        if (idx + 8 > RING_MAX_VERTS * 4) break;
        const isActive = i < activeSegs;
        if (!isActive && (i % 2 === 1)) continue;
        const a0 = startAng + (i / segCount) * Math.PI * 2;
        const a1 = startAng + ((i + 0.85) / segCount) * Math.PI * 2;
        const cId = isActive ? colIdx : 1.0;
        const x0a = Math.cos(a0) * radScale, y0a = Math.sin(a0) * radScale;
        const y1a = y0a * cosX;
        ringBuf[idx++] = x0a * cosZ - y1a * sinZ; ringBuf[idx++] = x0a * sinZ + y1a * cosZ; ringBuf[idx++] = y0a * sinX; ringBuf[idx++] = cId;
        const x0b = Math.cos(a1) * radScale, y0b = Math.sin(a1) * radScale;
        const y1b = y0b * cosX;
        ringBuf[idx++] = x0b * cosZ - y1b * sinZ; ringBuf[idx++] = x0b * sinZ + y1b * cosZ; ringBuf[idx++] = y0b * sinX; ringBuf[idx++] = cId;
      }
      if (withTicks) {
        for (let i = 0; i < 36; i++) {
          if (idx + 8 > RING_MAX_VERTS * 4) break;
          const a = startAng + (i / 36) * Math.PI * 2;
          const maj = (i % 9 === 0);
          const r1 = radScale - (maj ? 0.08 : 0.04);
          const r2 = radScale + (maj ? 0.03 : 0.0);
          const ca = Math.cos(a), sa = Math.sin(a);
          const cTk = maj ? 2.0 : colIdx;
          const x01 = ca * r1, y01 = sa * r1, y11 = y01 * cosX;
          ringBuf[idx++] = x01 * cosZ - y11 * sinZ; ringBuf[idx++] = x01 * sinZ + y11 * cosZ; ringBuf[idx++] = y01 * sinX; ringBuf[idx++] = cTk;
          const x02 = ca * r2, y02 = sa * r2, y12 = y02 * cosX;
          ringBuf[idx++] = x02 * cosZ - y12 * sinZ; ringBuf[idx++] = x02 * sinZ + y12 * cosZ; ringBuf[idx++] = y02 * sinX; ringBuf[idx++] = cTk;
        }
      }
      return idx;
    }

    function pushSilkWave(offset, radBase, tiltX, tiltZ, spin, harm, waveAmp, colIdx, segs) {
      const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
      const cosZ = Math.cos(tiltZ), sinZ = Math.sin(tiltZ);
      let idx = offset;
      const stepA = (Math.PI * 2) / segs;
      const w0 = Math.sin(spin) * waveAmp;
      const r0 = radBase + w0;
      const z00 = Math.cos(-spin * 0.7) * waveAmp * 0.9;
      const y10 = -z00 * sinX, z10 = z00 * cosX;
      let px = r0 * cosZ - y10 * sinZ;
      let py = r0 * sinZ + y10 * cosZ;
      let pz = z10;
      for (let i = 1; i <= segs; i++) {
        if (idx + 8 > RING_MAX_VERTS * 4) break;
        const a = i * stepA;
        const w = Math.sin(a * harm + spin) * waveAmp;
        const r = radBase + w;
        const x0 = Math.cos(a) * r;
        const y0 = Math.sin(a) * r * 0.72;
        const z0 = Math.cos(a * (harm - 1) - spin * 0.7) * waveAmp * 0.9;
        const y1 = y0 * cosX - z0 * sinX;
        const z1 = y0 * sinX + z0 * cosX;
        const cx2 = x0 * cosZ - y1 * sinZ;
        const cy2 = x0 * sinZ + y1 * cosZ;
        ringBuf[idx++] = px; ringBuf[idx++] = py; ringBuf[idx++] = pz; ringBuf[idx++] = colIdx;
        ringBuf[idx++] = cx2; ringBuf[idx++] = cy2; ringBuf[idx++] = z1; ringBuf[idx++] = colIdx;
        px = cx2; py = cy2; pz = z1;
      }
      return idx;
    }

    function renderOne(ts, step) {
      if (!gl || W < 120 || H < 120) return;
      const nowPerf = performance.now();
      const dt = (step && lastTs) ? Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
      if (step) lastTs = ts;
      const dstAmber = eyeCareAmber ? 1.0 : 0.0;
      eyeCareBlend += (dstAmber - eyeCareBlend) * (step ? Math.min(1, dt * 6.5) : 1.0);
      if (Math.abs(dstAmber - eyeCareBlend) < 0.0005) eyeCareBlend = dstAmber;
      const skinChanged = (
        skin.p1[0] !== lastSkP10 || skin.p1[1] !== lastSkP11 ||
        skin.p2[0] !== lastSkP20 || skin.p3[0] !== lastSkP30 ||
        skin.bg1[0] !== lastSkBg10 || eyeCareBlend !== lastEcBlend
      );
      if (skinChanged) {
        lastSkP10 = skin.p1[0]; lastSkP11 = skin.p1[1];
        lastSkP20 = skin.p2[0]; lastSkP30 = skin.p3[0];
        lastSkBg10 = skin.bg1[0]; lastEcBlend = eyeCareBlend;
        for (let si = 0; si < 5; si++) {
          const k = SKIN_KEYS[si], ds = curSkin[k], sr = skin[k], am = PAL_AMBER[k];
          ds[0] = sr[0] + (am[0] - sr[0]) * eyeCareBlend;
          ds[1] = sr[1] + (am[1] - sr[1]) * eyeCareBlend;
          ds[2] = sr[2] + (am[2] - sr[2]) * eyeCareBlend;
        }
        bgSkinDirty = lineSkinDirty = logoSkinDirty = ptsSkinDirty = true;
      }
      energy += ((thinking ? 1 : 0) - energy) * Math.min(1, dt * 4.5);
      smoothCalm += ((calm ? 1 : 0) - smoothCalm) * Math.min(1, dt * 4.2);
      smoothBass += (audioBass - smoothBass) * Math.min(1, dt * 10);
      smoothStream += (streamAmp - smoothStream) * Math.min(1, dt * 9);
      streamAmp = Math.max(0, streamAmp - dt * 2.4);
      smx += (mx - smx) * Math.min(1, dt * 5);
      smy += (my - smy) * Math.min(1, dt * 5);
      const targetAct = (ptrAct > 0.5 && (ts - lastPtrActTs) < 2200) ? 1.0 : 0.0;
      const pLerp = Math.min(1, dt * 7.5);
      sPtrU += (ptrU - sPtrU) * pLerp;
      sPtrV += (ptrV - sPtrV) * pLerp;
      sPtrAct += (targetAct - sPtrAct) * Math.min(1, dt * 5.0);
      const du = sPtrU - prevPtrU, dv = sPtrV - prevPtrV;
      prevPtrU = sPtrU;
      prevPtrV = sPtrV;
      const rawVel = step && dt > 0.001
        ? Math.min(1.4, Math.hypot(du, dv) / Math.max(0.008, dt) * 0.45) * sPtrAct
        : 0;
      smoothVel += (rawVel - smoothVel) * Math.min(1, dt * 8.0);
      scxFrac += (cxFrac - scxFrac) * Math.min(1, dt * 8);
      scyFrac += (cyFrac - scyFrac) * Math.min(1, dt * 8);
      sClockRad += (clockRad - sClockRad) * Math.min(1, dt * 6);

      if (step) {
        if (plasmaHold) chargeLvl = Math.min(1, (nowPerf - holdStartTs) / 680);
        else chargeLvl = Math.max(0, chargeLvl - dt * 2.4);
        flashLvl = Math.max(0, flashLvl - dt * 2.2);
        flareBoost = Math.max(0, flareBoost - dt * 0.85);
      }

      if (step && thinking && ts >= nextPulseAt) {
        pulseR = 0.25; pulseAlpha = 0.65; pulseEmerald = 0;
        nextPulseAt = ts + 1450;
      }
      if (step && pulseAlpha > 0.01) {
        pulseR += dt * (pulseEmerald > 0.5 ? 1.85 : 1.05);
        pulseAlpha = Math.max(0, pulseAlpha - dt * (pulseEmerald > 0.5 ? 0.92 : 0.46));
      }

      let igP = igArmed ? 0.0 : 1.0;
      const effIgType = igArmed ? (igType || 4) : igType;
      if (!igArmed && igType > 0) {
        igP = Math.min(1.0, (nowPerf - igStart) / igDur);
        if (igType === 4 && step) {
          if (v4LeadStep === 0 && igP >= 0.04) {
            v4LeadStep = 1;
            self.postMessage({ type: 'arcSfx', kind: 'ig_snap', pan: -0.45, source: 'ignite' });
          } else if (v4LeadStep === 1 && igP >= 0.16) {
            v4LeadStep = 2;
            self.postMessage({ type: 'arcSfx', kind: 'ig_snap', pan: 0.42, source: 'ignite' });
          } else if (v4LeadStep === 2 && igP >= 0.28) {
            v4LeadStep = 3;
            self.postMessage({ type: 'arcSfx', kind: 'ig_snap', pan: -0.28, source: 'ignite' });
          } else if (v4LeadStep === 3 && igP >= 0.41) {
            v4LeadStep = 4;
            self.postMessage({ type: 'arcSfx', kind: 'ig_snap', pan: 0.32, source: 'ignite' });
          }
          if (igP >= 0.01 && igP < 0.62 && nowPerf >= nextIgBoltAt && activeBolts.length < 7) {
            const zoneR = 1.25 - 0.73 * Math.min(1, igP / 0.58);
            const burst = igP > 0.20 && Math.random() < 0.70 ? 2 : 1;
            for (let k = 0; k < burst; k++) {
              const ang = Math.random() * Math.PI * 2, R = 3.20 + Math.random() * 1.00;
              const x0 = Math.cos(ang) * R * 1.44, y0 = Math.sin(ang) * R * 0.84;
              const z0 = (Math.random() - 0.5) * 1.1;
              const tR = zoneR * (0.35 + Math.random() * 0.72);
              const tAng = ang + (Math.random() - 0.5) * 0.95;
              const tx = Math.cos(tAng) * tR, ty = Math.sin(tAng) * tR * 0.86, tz = (Math.random() - 0.5) * 0.55;
              const dx = tx - x0, dy = ty - y0;
              const curveS = Math.random() > 0.5 ? 1 : -1;
              spawnDendriticBolt(activeBolts, x0, y0, z0, tx, ty, tz, 290 + Math.random() * 120, 0.056, 4, 0.44, 1 + (Math.random() < 0.45 ? 1 : 0), Math.random(), -dy * 0.11 * curveS, dx * 0.11 * curveS, 1.08, (Math.random() < 0.55 ? 1 : 0));
            }
            if (igP >= 0.12 && Math.random() < 0.45) {
              const a1 = Math.random() * Math.PI * 2;
              const a2 = a1 + (Math.random() > 0.5 ? 1 : -1) * (1.4 + Math.random() * 1.4);
              const cr1 = zoneR * (0.85 + Math.random() * 0.33), cr2 = zoneR * (0.85 + Math.random() * 0.33);
              const cx1 = Math.cos(a1) * cr1, cy1 = Math.sin(a1) * cr1 * 0.86;
              const cx2 = Math.cos(a2) * cr2, cy2 = Math.sin(a2) * cr2 * 0.86;
              const cdx = cx2 - cx1, cdy = cy2 - cy1, archS = Math.random() > 0.5 ? 1 : -1;
              spawnDendriticBolt(activeBolts, cx1, cy1, (Math.random() - 0.5) * 0.4, cx2, cy2, (Math.random() - 0.5) * 0.4, 250 + Math.random() * 100, 0.044, 3, 0.28, (Math.random() < 0.50 ? 1 : 0), Math.random(), -cdy * 0.16 * archS, cdx * 0.16 * archS, 1.02, 0);
            }
            nextIgBoltAt = nowPerf + 85 + Math.random() * 60;
            flashLvl = Math.min(0.28, flashLvl + 0.14);
          }
          if (igP >= 0.56 && !v4BloomFired) {
            v4BloomFired = true; pulseR = 0.08; pulseAlpha = 0.85; pulseEmerald = 0; flareBoost = 0.88; flashLvl = 0.28;
            self.postMessage({ type: 'arcSfx', kind: 'v4', pan: 0, source: 'ignite' });
            if (arcsEnabled) {
              spawnAmbientMicroArc(2, false, false, 'silent');
              spawnAmbientMicroArc(1, false, false, 'silent');
            }
          }
        } else if (igType === 1 && step && igP >= 0.52 && !v4BloomFired) {
          v4BloomFired = true; pulseR = 0.08; pulseAlpha = 0.72; pulseEmerald = 0; flareBoost = 0.75;
        }
        if (igP >= 1.0) { igType = 0; nextAmbientArcAt = nowPerf + 1800; }
      } else if (!igArmed && step && arcsEnabled && !hibernated && running && nowPerf >= nextAmbientArcAt) {
        spawnAmbientMicroArc(0, true, true, 'ambient');
        const calmMul = energyMode === 'calm' ? 1.28 : (energyMode === 'overdrive' ? 0.72 : 1.0);
        nextAmbientArcAt = nowPerf + (1900 + Math.random() * 2300) * calmMul;
      }

      if (step) {
        const eSpMul = energyMode === 'calm' ? 0.44 : (energyMode === 'overdrive' ? 1.82 : 1.0);
        const sp = (1 + energy * 2.1 + smoothBass * 0.8 + smoothStream * 1.1 + smoothVel * 0.65 + chargeLvl * 2.1 + (igType > 0 ? (1 - igP) * 0.9 : 0)) * eSpMul;
        rotY += dt * 0.28 * sp;
        rotX = 0.22 + smy * 0.16 + Math.sin(ts * 0.00042) * 0.06;
        ringA += dt * 0.16 * sp;
        ringB -= dt * 0.24 * sp;
      }

      const pw = Math.floor(W * dpr), ph = Math.floor(H * dpr);
      gl.viewport(0, 0, pw, ph);
      if (pw !== lastPw || ph !== lastPh) {
        lastPw = pw;
        lastPh = ph;
        bgResDirty = lineResDirty = logoResDirty = ptsResDirty = true;
      }

      const dimFactor = Math.max(0.68, Math.min(1.12, 1.24 - (dimming / 100) * 0.42));
      const clockFrameBoost = sClockRad > 24 ? 0.96 : 1.0;
      const eVisMul = energyMode === 'calm' ? 0.94 : (energyMode === 'overdrive' ? 1.26 : 1.08);
      const chromaMul = Math.max(0.68, Math.min(1.42, chroma || 0.96));
      const visMul = (hasMsgs ? 0.95 : 1.08) * dimFactor * (1 - smoothCalm * 0.10) * clockFrameBoost * eVisMul * chromaMul;
      const cx = (W * scxFrac + smx * 14) * dpr;
      const cy = (H * scyFrac + smy * 10) * dpr;
      const liveAmp = smoothBass + smoothStream * 0.85;
      const baseRad = Math.min(W, H) * (hasMsgs ? 0.22 : 0.26) * dpr;
      const lockedRad = sClockRad > 24 ? Math.max(baseRad, Math.min(Math.min(W, H) * 0.36 * dpr, sClockRad * 1.16 * dpr)) : baseRad;
      const rad = lockedRad * (1 + energy * 0.07 + liveAmp * 0.06 - chargeLvl * 0.06);
      lastCx = cx; lastCy = cy; lastRad = rad;
      const effFlare = Math.max(flareBoost, igType > 0 ? Math.sin(Math.min(1, igP) * Math.PI) * 0.65 : 0.0);

      gl.disable(gl.BLEND);
      gl.useProgram(progBg);
      gl.bindVertexArray(vaoQuad);
      if (bgResDirty) { gl.uniform2f(uBg.uRes, pw, ph); bgResDirty = false; }
      gl.uniform2f(uBg.uCenter, cx, ph - cy);
      if (bgSkinDirty) {
        gl.uniform3fv(uBg.uBg0, curSkin.bg0);
        gl.uniform3fv(uBg.uBg1, curSkin.bg1);
        gl.uniform3fv(uBg.uP1, curSkin.p1);
        gl.uniform3fv(uBg.uP2, curSkin.p2);
        gl.uniform3fv(uBg.uP3, curSkin.p3);
        bgSkinDirty = false;
      }
      gl.uniform3f(uBg.uMouse, sPtrU * pw, (1.0 - sPtrV) * ph, sPtrAct);
      gl.uniform1f(uBg.uTime, ts * 0.001);
      gl.uniform1f(uBg.uRad, rad);
      gl.uniform1f(uBg.uEnergy, energy);
      gl.uniform1f(uBg.uBass, liveAmp);
      gl.uniform1f(uBg.uVis, visMul);
      gl.uniform1f(uBg.uPulseR, pulseR);
      gl.uniform1f(uBg.uPulseA, pulseAlpha);
      gl.uniform1f(uBg.uPulseEm, pulseEmerald);
      gl.uniform1f(uBg.uIgType, effIgType);
      gl.uniform1f(uBg.uIgP, igP);
      gl.uniform1f(uBg.uFlash, flashLvl);
      gl.uniform1f(uBg.uFlare, effFlare);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      const igRingFade = igArmed ? 0.0 : (effIgType > 3.5 ? smStep(0.42, 0.84, igP) : (effIgType > 0.5 ? smStep(0.18, 0.76, igP) : 1.0));
      const igRingScale = (effIgType > 0.5 && !igArmed) ? (0.55 + 0.45 * igRingFade) : 1.0;
      const igLogoFade = igArmed ? 0.0 : (effIgType > 3.5 ? smStep(0.54, 0.88, igP) : (effIgType > 0.5 ? smStep(0.28, 0.82, igP) : 1.0));
      const isMalibuSilk = coreMode === 'reactor';

      if (igRingFade > 0.005) {
        gl.useProgram(progLine);
        gl.bindVertexArray(isMalibuSilk ? vaoReactorLine : vaoSphereLine);
        if (lineResDirty) { gl.uniform2f(uLine.uRes, pw, ph); lineResDirty = false; }
        gl.uniform2f(uLine.uCenter, cx, cy);
        gl.uniform1f(uLine.uRad, rad * 0.96 * igRingScale);
        gl.uniform1f(uLine.uRotY, rotY);
        gl.uniform1f(uLine.uRotX, rotX);
        gl.uniform1f(uLine.uUseModelRot, 1.0);
        if (lineSkinDirty) {
          gl.uniform3fv(uLine.uP1, curSkin.p1);
          gl.uniform3fv(uLine.uP2, curSkin.p2);
          gl.uniform3fv(uLine.uP3, curSkin.p3);
          lineSkinDirty = false;
        }
        gl.uniform1f(uLine.uBaseAlpha, (0.34 + energy * 0.16 + smoothStream * 0.16) * visMul * igRingFade);
        gl.drawArrays(gl.LINES, 0, isMalibuSilk ? reactorLineVerts : sphereLineVerts);

        let rFloats = 0;
        rFloats = pushRingSegments(rFloats, 1.38 + liveAmp * 0.06, 1.15 + smy * 0.14, 0.22 + smx * 0.12, ringA, ramPct, 0.0, 64, true);
        rFloats = pushRingSegments(rFloats, 1.12 + liveAmp * 0.08, -0.92 - smy * 0.12, -0.44 + smx * 0.11, ringB, Math.max(0.24, cpuPct), 1.0, 52, false);
        rFloats = pushRingSegments(rFloats, 0.88 + liveAmp * 0.05, 0.74 - smy * 0.08, 0.64 + smx * 0.08, ringA * 1.45, 0.62, 2.0, 44, false);
        if (isMalibuSilk) {
          rFloats = pushRingSegments(rFloats, 1.52, 0.42 + smy * 0.08, -0.24, ringA * 0.55, 0.48, 1.0, 40, false);
          rFloats = pushRingSegments(rFloats, 0.70, -1.22, 0.14, ringB * 1.35, 0.78, 2.0, 36, false);
        } else {
          const tSec = ts * 0.001;
          const eWaveMul = energyMode === 'calm' ? 0.52 : (energyMode === 'overdrive' ? 1.50 : 1.0);
          const wAmp = (0.045 + energy * 0.055 + smoothStream * 0.11 + smoothBass * 0.06 + smoothVel * 0.045) * eWaveMul;
          rFloats = pushSilkWave(rFloats, 0.82, 0.58 + smy * 0.12, 0.28 + smx * 0.1, tSec * 1.15, 3, wAmp, 0.0, 72);
          rFloats = pushSilkWave(rFloats, 1.00, -0.72 - smy * 0.1, -0.42 + smx * 0.1, -tSec * 1.35, 4, wAmp * 1.1, 1.0, 72);
          rFloats = pushSilkWave(rFloats, 1.18, 0.96 + smy * 0.08, 0.54, tSec * 0.92, 5, wAmp * 0.9, 0.0, 72);
          rFloats = pushSilkWave(rFloats, 1.32, -0.46, 0.78, -tSec * 0.78, 3, wAmp * 0.85, 2.0, 64);
        }
        gl.bindVertexArray(vaoDynRing);
        gl.bindBuffer(gl.ARRAY_BUFFER, dynRingVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, ringBuf.subarray(0, rFloats));
        gl.uniform1f(uLine.uUseModelRot, 0.0);
        gl.uniform1f(uLine.uBaseAlpha, (0.48 + energy * 0.24 + liveAmp * 0.24) * visMul * igRingFade);
        gl.drawArrays(gl.LINES, 0, rFloats / 4);
      }

      if (igLogoFade > 0.005) {
        gl.useProgram(progLogo);
        if (logoResDirty) { gl.uniform2f(uLogo.uRes, pw, ph); logoResDirty = false; }
        gl.uniform2f(uLogo.uCenter, cx, cy);
        gl.uniform1f(uLogo.uRad, rad * 0.96 * (0.72 + 0.28 * igLogoFade));
        gl.uniform1f(uLogo.uRotY, rotY);
        gl.uniform1f(uLogo.uRotX, rotX);
        gl.uniform1f(uLogo.uTime, ts * 0.001);
        gl.uniform1f(uLogo.uEnergy, energy);
        gl.uniform1f(uLogo.uBass, liveAmp);
        gl.uniform1f(uLogo.uVis, visMul * igLogoFade);
        if (logoSkinDirty) {
          gl.uniform3fv(uLogo.uP1, curSkin.p1);
          gl.uniform3fv(uLogo.uP2, curSkin.p2);
          gl.uniform3fv(uLogo.uP3, curSkin.p3);
          logoSkinDirty = false;
        }
        gl.bindVertexArray(vaoLogoFill);
        gl.drawArrays(gl.TRIANGLES, 0, logoFillVerts);
        gl.bindVertexArray(vaoLogoEdge);
        gl.drawArrays(gl.TRIANGLES, 0, logoEdgeVerts);
      }

      // Silky Chaikin-weighted kinetic lightning bolts + Interactive Mouse Plasma Tether
      let bOff = emitPoolBolts(activeBolts, 0, nowPerf);
      bOff = emitPoolBolts(ambientArcs, bOff, nowPerf);
      bOff = emitLivePlasmaTether(bOff, ts * 0.001);
      if (bOff > 0 && progBolt && vaoBolt) {
        gl.useProgram(progBolt);
        gl.bindVertexArray(vaoBolt);
        gl.bindBuffer(gl.ARRAY_BUFFER, boltVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, boltBuf.subarray(0, bOff));
        gl.uniform2f(uBolt.uRes, pw, ph);
        gl.uniform2f(uBolt.uCenter, cx, cy);
        gl.uniform1f(uBolt.uRad, rad);
        gl.uniform1f(uBolt.uAlpha, Math.min(1.22, 1.02 * Math.max(0.82, visMul * 0.92)));
        gl.uniform1f(uBolt.uTime, ts * 0.001);
        gl.uniform3fv(uBolt.uP1, curSkin.p1);
        gl.uniform3fv(uBolt.uP2, curSkin.p2);
        gl.uniform3fv(uBolt.uP3, curSkin.p3);
        gl.drawArrays(gl.TRIANGLES, 0, bOff / 7);
      }

      gl.useProgram(progPts);
      gl.bindVertexArray(isMalibuSilk ? vaoReactorPt : vaoSpherePt);
      if (ptsResDirty) { gl.uniform2f(uPts.uRes, pw, ph); ptsResDirty = false; }
      gl.uniform2f(uPts.uCenter, cx, cy);
      gl.uniform3f(uPts.uMouse, sPtrU * pw, sPtrV * ph, sPtrAct);
      gl.uniform1f(uPts.uRad, rad * 0.96);
      gl.uniform1f(uPts.uRotY, rotY * 0.55);
      gl.uniform1f(uPts.uRotX, rotX);
      gl.uniform1f(uPts.uTime, ts * 0.001);
      gl.uniform1f(uPts.uEnergy, energy);
      gl.uniform1f(uPts.uBass, liveAmp);
      gl.uniform1f(uPts.uDpr, dpr);
      gl.uniform1f(uPts.uIgType, effIgType);
      gl.uniform1f(uPts.uIgP, igP);
      if (ptsSkinDirty) {
        gl.uniform3fv(uPts.uP1, curSkin.p1);
        gl.uniform3fv(uPts.uP2, curSkin.p2);
        gl.uniform3fv(uPts.uP3, curSkin.p3);
        ptsSkinDirty = false;
      }
      gl.uniform1f(uPts.uVis, visMul * 0.85);
      const tDraw0 = performance.now();
      gl.drawArrays(gl.POINTS, 0, isMalibuSilk ? reactorPtCount : spherePtCount);
      gl.bindVertexArray(null);
      const drawMs = performance.now() - tDraw0;
      avgDrawMs = avgDrawMs * 0.88 + drawMs * 0.12;
      if (step && (ts - lastDprAdjTs) > 2500) {
        const modeCap = energyMode === 'calm' ? 1.0 : baseDpr;
        const wantDpr = (avgDrawMs > 6.5) ? 1.0 : modeCap;
        if (Math.abs(wantDpr - curDpr) > 0.05) {
          curDpr = wantDpr;
          dpr = curDpr;
          const nw = Math.floor(W * dpr), nh = Math.floor(H * dpr);
          if (canvas && (canvas.width !== nw || canvas.height !== nh)) {
            canvas.width = nw;
            canvas.height = nh;
            markResDirty();
          }
          lastDprAdjTs = ts;
        }
      }
    }

    // P14: Adaptive FPS Throttling (60-120Hz active -> 30Hz Calm/idle -> 20Hz deep static reading)
    function loop(ts) {
      rafId = 0;
      if (!running) return;
      const idleMs = ts - lastActiveTs;
      const hasLiveSignal = thinking || smoothStream > 0.03 || audioBass > 0.02 || pulseAlpha > 0.01 || igType > 0 || activeBolts.length > 0 || ambientArcs.length > 0 || plasmaHold || Math.abs((eyeCareAmber ? 1 : 0) - eyeCareBlend) > 0.01;
      let minInterval = 0;
      if (energyMode === 'calm') {
        minInterval = hasLiveSignal ? 16 : (idleMs > 10000 ? 50 : 33);
      } else if (!hasLiveSignal) {
        if (idleMs > 12000) minInterval = 50;
        else if (idleMs > 3500) minInterval = 33;
      }
      if (blurred && !hasLiveSignal) minInterval = Math.max(minInterval, 80);
      if (minInterval > 0 && (ts - lastDrawTs) < minInterval) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      lastDrawTs = ts;
      renderOne(ts, true);
      rafId = requestAnimationFrame(loop);
    }

    self.onmessage = (e) => {
      const m = e.data || {};
      if (m.type === 'init') {
        canvas = m.canvas;
        W = m.w; H = m.h;
        if (m.energyMode) energyMode = m.energyMode;
        baseDpr = Math.min(Number(m.dpr) || 1, 1.25);
        curDpr = energyMode === 'calm' ? 1.0 : baseDpr;
        dpr = curDpr;
        canvas.width = Math.floor(W * dpr);
        canvas.height = Math.floor(H * dpr);
        if (m.skin) skin = m.skin;
        if (m.coreMode) coreMode = m.coreMode;
        if (Number.isFinite(m.chroma)) chroma = m.chroma;
        if (typeof m.arcsEnabled === 'boolean') arcsEnabled = m.arcsEnabled;
        if (typeof m.eyeCareAmber === 'boolean') {
          eyeCareAmber = m.eyeCareAmber;
          eyeCareBlend = eyeCareAmber ? 1.0 : 0.0;
        }
        if (m.armed) {
          igArmed = true;
          igType = m.igMode === 'v1' ? 1 : 4;
          igStart = performance.now();
        }
        if (Number.isFinite(m.cxFrac)) { cxFrac = m.cxFrac; scxFrac = m.cxFrac; }
        if (Number.isFinite(m.cyFrac)) { cyFrac = m.cyFrac; scyFrac = m.cyFrac; }
        if (Number.isFinite(m.clockRad)) { clockRad = m.clockRad; sClockRad = m.clockRad; }
        thinking = Boolean(m.thinking);
        if (typeof m.blurred === 'boolean') blurred = m.blurred;
        hasMsgs = Boolean(m.hasMsgs);
        dimming = Number.isFinite(Number(m.dimming)) ? Number(m.dimming) : 28;
        running = Boolean(m.animate);
        lastActiveTs = performance.now();
        nextAmbientArcAt = lastActiveTs + 950;
        const ok = initGL();
        const dbg = ok ? gl.getExtension('WEBGL_debug_renderer_info') : null;
        const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : (ok ? String(gl.getParameter(gl.RENDERER) || '') : '');
        self.postMessage({ type: 'ready', webgl2: ok, vao: Boolean(vaoQuad), renderer, err: lastGlErr, dpr });
        if (ok) {
          renderOne(performance.now(), false);
          if (running && !rafId) { lastTs = 0; rafId = requestAnimationFrame(loop); }
        }
      } else if (m.type === 'resize') {
        if (!canvas) return;
        W = m.w; H = m.h;
        if (Number.isFinite(m.cxFrac)) cxFrac = m.cxFrac;
        if (Number.isFinite(m.cyFrac)) cyFrac = m.cyFrac;
        if (Number.isFinite(m.clockRad)) clockRad = m.clockRad;
        baseDpr = Math.min(Number(m.dpr) || 1, 1.25);
        curDpr = energyMode === 'calm' ? 1.0 : Math.min(curDpr, baseDpr);
        dpr = curDpr;
        const pw = Math.floor(W * dpr), ph = Math.floor(H * dpr);
        if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
        lastActiveTs = performance.now();
        if (!running && !hibernated) renderOne(performance.now(), false);
      } else if (m.type === 'hibernate') {
        hibernated = Boolean(m.on);
        if (hibernated) {
          running = false;
          activeBolts.length = 0;
          ambientArcs.length = 0;
          plasmaHold = false;
          pulseAlpha = 0;
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          lastTs = 0;
          if (canvas && (canvas.width > 1 || canvas.height > 1)) {
            canvas.width = 1;
            canvas.height = 1;
            markResDirty();
          }
        } else {
          if (canvas && W > 0 && H > 0) {
            const pw = Math.floor(W * dpr), ph = Math.floor(H * dpr);
            if (canvas.width !== pw || canvas.height !== ph) {
              canvas.width = pw;
              canvas.height = ph;
              markResDirty();
            }
          }
          lastActiveTs = performance.now();
          if (m.animate) {
            running = true;
            if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(loop); }
          } else {
            renderOne(performance.now(), false);
          }
        }
      } else if (m.type === 'state') {
        const prevEnergy = energyMode;
        if (m.skin) skin = m.skin;
        if (m.coreMode) coreMode = m.coreMode;
        if (Number.isFinite(m.chroma)) chroma = m.chroma;
        if (typeof m.arcsEnabled === 'boolean') arcsEnabled = m.arcsEnabled;
        if (typeof m.eyeCareAmber === 'boolean') eyeCareAmber = m.eyeCareAmber;
        if (typeof m.blurred === 'boolean') blurred = m.blurred;
        if (m.energyMode) energyMode = m.energyMode;
        if (canvas && !hibernated && prevEnergy !== energyMode && W > 0 && H > 0) {
          const targetDpr = energyMode === 'calm' ? 1.0 : baseDpr;
          if (Math.abs(targetDpr - curDpr) > 0.05) {
            curDpr = targetDpr;
            dpr = curDpr;
            canvas.width = Math.floor(W * dpr);
            canvas.height = Math.floor(H * dpr);
            markResDirty();
          }
        }
        if (Number.isFinite(m.cxFrac)) cxFrac = m.cxFrac;
        if (Number.isFinite(m.cyFrac)) cyFrac = m.cyFrac;
        if (Number.isFinite(m.clockRad)) clockRad = m.clockRad;
        if (m.thinking !== undefined) thinking = Boolean(m.thinking);
        if (m.hasMsgs !== undefined) hasMsgs = Boolean(m.hasMsgs);
        if (m.dimming !== undefined) dimming = Number.isFinite(Number(m.dimming)) ? Number(m.dimming) : 28;
        lastActiveTs = performance.now();
        if (hibernated) return;
        if (m.animate !== undefined) {
          const keepIgniting = Boolean(igType > 0 && !igArmed && !hibernated && !blurred);
          running = Boolean(m.animate) || keepIgniting;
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
      } else if (m.type === 'telem') {
        if (Number.isFinite(m.ramPct)) ramPct = m.ramPct;
        if (Number.isFinite(m.cpuPct)) cpuPct = m.cpuPct;
      } else if (m.type === 'ptr') {
        mx = Number.isFinite(m.mx) ? m.mx : 0;
        my = Number.isFinite(m.my) ? m.my : 0;
        ptrU = Number.isFinite(m.u) ? Math.max(0, Math.min(1, m.u)) : 0.5;
        ptrV = Number.isFinite(m.v) ? Math.max(0, Math.min(1, m.v)) : 0.5;
        ptrAct = m.active === false ? 0 : 1;
        if (m.active !== false) {
          lastActiveTs = performance.now();
          lastPtrActTs = lastActiveTs;
        }
      } else if (m.type === 'calm') {
        calm = Boolean(m.calm);
        lastActiveTs = performance.now();
      } else if (m.type === 'audio') {
        audioBass = m.bass || 0;
      } else if (m.type === 'stream') {
        streamAmp = Math.max(streamAmp, Math.min(1, Number(m.amp) || 0.7));
        lastActiveTs = performance.now();
      } else if (m.type === 'pulse') {
        pulseR = 0.25;
        pulseAlpha = m.emerald ? 0.88 : 0.62;
        pulseEmerald = m.emerald ? 1.0 : 0.0;
        lastActiveTs = performance.now();
      } else if (m.type === 'armIgnite') {
        activeBolts.length = 0;
        igArmed = true;
        igType = m.mode === 'v1' ? 1 : 4;
        igStart = performance.now();
        if (!hibernated) renderOne(performance.now(), false);
      } else if (m.type === 'disarmIgnite') {
        igArmed = false;
        igType = 0;
        if (!running && !hibernated) renderOne(performance.now(), false);
      } else if (m.type === 'ignite') {
        activeBolts.length = 0;
        igArmed = false;
        hibernated = false;
        if (canvas && W > 0 && H > 0) {
          const pw = Math.floor(W * dpr), ph = Math.floor(H * dpr);
          if (canvas.width !== pw || canvas.height !== ph) {
            canvas.width = pw;
            canvas.height = ph;
            markResDirty();
          }
        }
        igType = m.mode === 'v1' ? 1 : 4;
        igStart = performance.now();
        igDur = igType === 1 ? 4200 : 4400;
        v4BloomFired = false;
        v4LeadStep = 0;
        nextIgBoltAt = igStart + 25;
        flareBoost = igType === 4 ? 0.35 : 0.78;
        lastActiveTs = igStart;
        running = true;
        if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(loop); }
      } else if (m.type === 'keySpark') {
        if (arcsEnabled && igType === 0 && !hibernated) {
          spawnAmbientMicroArc(1, false, false, 'key');
          lastActiveTs = performance.now();
        }
      } else if (m.type === 'triggerArc') {
        if (!hibernated) {
          spawnAmbientMicroArc(Number(m.tier) || 2, false, false, 'manual');
          lastActiveTs = performance.now();
        }
      } else if (m.type === 'petZap') {
        if (arcsEnabled && igType === 0 && !hibernated) {
          pulseR = 0.16;
          pulseAlpha = m.source === 'manual' ? 0.72 : 0.56;
          pulseEmerald = 0.0;
          flareBoost = Math.max(flareBoost, m.source === 'manual' ? 0.42 : 0.28);
          spawnAmbientMicroArc(m.source === 'manual' ? 2 : 1, false, false, m.source === 'manual' ? 'manual' : 'ambient');
          lastActiveTs = performance.now();
        }
      } else if (m.type === 'plasmaHold') {
        const wasHold = plasmaHold;
        plasmaHold = Boolean(m.active);
        if (plasmaHold) {
          holdStartTs = performance.now();
          if (Number.isFinite(m.u)) { ptrU = m.u; sPtrU = m.u; }
          if (Number.isFinite(m.v)) { ptrV = m.v; sPtrV = m.v; }
          ptrAct = 1; sPtrAct = 1;
          if (!wasHold && arcsEnabled && igType === 0 && !hibernated) {
            spawnAmbientMicroArc(2, true, false, 'silent');
          }
        } else if (wasHold && chargeLvl >= 0.32 && arcsEnabled && !hibernated) {
          pulseR = 0.08;
          pulseAlpha = 0.78;
          pulseEmerald = 0;
          flareBoost = 0.78;
          flashLvl = Math.min(0.30, flashLvl + 0.18);
          spawnAmbientMicroArc(3, true, true, 'hold_release');
        }
        lastActiveTs = performance.now();
      } else if (m.type === 'stop') {
        running = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        if (gl) {
          try {
            [quadVbo, spherePtVbo, sphereLineVbo, reactorPtVbo, reactorLineVbo, dynRingVbo, logoFillVbo, logoEdgeVbo, boltVbo].forEach((b) => { if (b) gl.deleteBuffer(b); });
            [progBg, progPts, progLine, progLogo, progBolt].forEach((p) => { if (p) gl.deleteProgram(p); });
            const lc = gl.getExtension('WEBGL_lose_context');
            if (lc) lc.loseContext();
          } catch (err) {}
          gl = null;
        }
        if (canvas) { canvas.width = 0; canvas.height = 0; }
      }
    };
  }

  let ac = new AbortController();
  let worker = null;
  let workerUrl = '';
  let activeCanvas = null;
  let telemTimer = 0;
  let audioTimer = 0;
  let doneFlashTimer = 0;
  let engageTimer = 0;
  let wasThinking = false;
  let lastPtrTs = 0;
  let lastTelemData = window.__AGY_LAST_TELEM__ || null;
  let bootedSfxPlayed = false;

  function playFuiSfx(kind) {
    if (typeof window.__AGY_SFX__ === 'function') {
      const map = { toggle: 'mode_on', skin: 'skin', done: 'task_done' };
      window.__AGY_SFX__(map[kind] || kind, { jarvis: true });
      return;
    }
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
      const osc = ctxA.createOscillator();
      const g = ctxA.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(kind === 'skin' ? 980 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'skin' ? 1480 : 880, now + 0.05);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.011, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(g).connect(ctxA.destination);
      osc.start(now);
      osc.stop(now + 0.07);
      setTimeout(() => { try { ctxA.close(); } catch (e) {} }, 220);
    } catch (e) {}
  }

  // AB-2: Silk Whisper + Distant Thunder V-ARC Lightning Audio Engine (35% default, 5.2kHz ambient / 6.4kHz ignite)
  const ARC_COOLDOWNS = { short: 260, med: 420, surge: 750, v4: 1200, ig_snap: 220, pet_strike: 260, pet_crawl: 105, pet_spark: 240 };
  const arcLastPlayTs = { short: 0, med: 0, surge: 0, v4: 0, ig_snap: 0, pet_strike: 0, pet_crawl: 0, pet_spark: 0 };
  let arcCtx = null;
  let arcDryBus = null;
  let arcWetSend = null;
  let arcMixSum = null;
  let arcConvolver = null;
  let arcMudCut = null;
  let arcWarmCeil = null;
  let arcLimiter = null;
  let arcMasterGain = null;
  let arcIgDry = null;
  let arcIgWet = null;
  let arcIgMix = null;
  let arcIgMud = null;
  let arcIgCeil = null;
  let arcIgLim = null;
  let arcIgGain = null;
  let arcSilkBuf = null;
  let arcAirBuf = null;
  let arcThunderBuf = null;
  let arcNWaveBuf = null;
  let arcDenseBuf = null;
  let arcIdleTimer = 0;
  let arcHoldSession = null;
  let arcHoldTimer = 0;

  function clampArc(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function jitterArc(base, ratio) {
    return base * (1 + (Math.random() * 2 - 1) * ratio);
  }

  function calcArcMasterGain(st) {
    const raw = Number(st && st.jarvisArcSfxVol !== undefined ? st.jarvisArcSfxVol : 35);
    const pct = Number.isFinite(raw) ? clampArc(raw, 5, 100) : 35;
    return (pct / 100) * 0.48;
  }

  function calcArcIgniteGain(st) {
    const raw = Number(st && st.jarvisArcSfxVol !== undefined ? st.jarvisArcSfxVol : 35);
    const pct = Number.isFinite(raw) ? clampArc(raw, 5, 100) : 35;
    return (pct / 100) * 1.65;
  }

  function canPlayArcSfx(st, source, kind) {
    const isPetSource = source === 'pet_ambient' || source === 'pet_manual';
    if (!st || !st.jarvisMode || st.focusMode) return false;
    if (!isPetSource && (!st.jarvisBackdrop || !st.wpEnabled)) return false;
    if (st.jarvisArcs === false || st.jarvisArcSfx === false || st.masterMute || st.bootSfx === false) return false;
    if (document.hidden || window.__AGY_WIN_BLURRED__ || window.__AGY_BOOT_ACTIVE__) return false;
    if (typeof isVideoBatteryBlocked === 'function' && isVideoBatteryBlocked(st)) return false;
    const scope = st.jarvisArcSfxScope === 'active' ? 'active' : 'all';
    if (scope === 'active') {
      if (source === 'key') return false;
      if (source === 'ambient' && (kind === 'short' || kind === 'med')) return false;
      if (source === 'pet_ambient' && kind === 'pet_spark') return false;
    }
    return true;
  }

  function buildArcLimiterCurve(drive) {
    const n = 2048;
    const curve = new Float32Array(n);
    const norm = Math.tanh(drive);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(x * drive) / norm;
    }
    return curve;
  }

  let arcRngState = 0x9e3779b9;
  function fastRand() {
    let x = arcRngState;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    arcRngState = x;
    return ((x >>> 0) * 2.3283064365386963e-10);
  }

  function buildArcStudioIR(ac) {
    const sr = ac.sampleRate || 44100;
    const len = Math.max(256, Math.floor(0.22 * sr));
    const ir = ac.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.8);
        const w = (fastRand() * 2 - 1) * env;
        lp += (w - lp) * 0.16;
        d[i] = lp * 0.58;
      }
    }
    return ir;
  }

  function buildArcBuffers(ac) {
    const sr = ac.sampleRate || 44100;

    // 1. silkOzoneBuf (1.15s): sparse Gaussian micro-grain + velvet HP/LP smoothing
    const silkLen = Math.floor(1.15 * sr);
    arcSilkBuf = ac.createBuffer(2, silkLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = arcSilkBuf.getChannelData(ch);
      let hp = 0, prevX = 0, lp = 0;
      for (let i = 0; i < silkLen; i++) {
        const gauss = (fastRand() + fastRand() + fastRand() - 1.5) / 1.5;
        const grain = fastRand() < 0.0018 ? gauss * 1.45 : gauss * 0.045;
        hp = 0.92 * (hp + grain - prevX);
        prevX = grain;
        lp += (hp - lp) * 0.34;
        d[i] = clampArc(lp * 0.85, -0.95, 0.95);
      }
    }

    // 2. darkAirBuf (1.15s): silky pink-brown air bed
    const airLen = Math.floor(1.15 * sr);
    arcAirBuf = ac.createBuffer(2, airLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = arcAirBuf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, brown = 0;
      for (let i = 0; i < airLen; i++) {
        const w = fastRand() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        const pink = (b0 + b1 + b2 + w * 0.06) * 0.25;
        brown += (pink - brown) * 0.14;
        d[i] = clampArc(brown * 1.35, -0.95, 0.95);
      }
    }

    // 3. thunderBuf (1.65s): brown noise double-LP (0.045 / 0.055)
    const thLen = Math.floor(1.65 * sr);
    arcThunderBuf = ac.createBuffer(2, thLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = arcThunderBuf.getChannelData(ch);
      let lp1 = 0, lp2 = 0;
      for (let i = 0; i < thLen; i++) {
        const w = fastRand() * 2 - 1;
        lp1 += (w - lp1) * 0.045;
        lp2 += (lp1 - lp2) * 0.055;
        const swell = 0.82 + 0.18 * Math.sin((i / thLen) * Math.PI * 2);
        d[i] = clampArc(lp2 * 4.4 * swell, -0.95, 0.95);
      }
    }

    // 4. nWaveSparkBuf (0.32s): multi-restrike physical N-waves + damped grit tail
    const spLen = Math.floor(0.32 * sr);
    arcNWaveBuf = ac.createBuffer(2, spLen, sr);
    const strikes = [0, 0.011, 0.026, 0.048, 0.078];
    const amps = [1.0, 0.72, 0.54, 0.36, 0.22];
    for (let ch = 0; ch < 2; ch++) {
      const d = arcNWaveBuf.getChannelData(ch);
      const shift = ch === 0 ? 0 : 0.00045;
      let gritLp = 0;
      for (let s = 0; s < strikes.length; s++) {
        const t0 = strikes[s] + shift;
        const dur = 0.0014 + s * 0.0002;
        const amp = amps[s];
        const startIdx = Math.floor(t0 * sr);
        const nLen = Math.floor(dur * sr);
        for (let k = 0; k < nLen && startIdx + k < spLen; k++) {
          const u = k / nLen;
          const nShape = u < 0.15
            ? (u / 0.15)
            : (u < 0.85 ? (1 - 2 * ((u - 0.15) / 0.7)) : (-1 + (u - 0.85) / 0.15));
          d[startIdx + k] += nShape * 0.58 * amp;
        }
      }
      for (let i = 0; i < spLen; i++) {
        const t = i / sr;
        const grit = (fastRand() * 2 - 1) * Math.exp(-t / 0.048) * 0.42;
        gritLp += (grit - gritLp) * 0.38;
        d[i] = clampArc((d[i] + gritLp) * Math.min(1, t / 0.00025), -0.95, 0.95);
      }
    }

    // 5. denseBuf (0.65s): S1 Velvet Zap dense micro-grain ozone ("fzzt" matching AB-2 silk)
    const denseLen = Math.floor(0.65 * sr);
    arcDenseBuf = ac.createBuffer(2, denseLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = arcDenseBuf.getChannelData(ch);
      let hp = 0, prevX = 0, lp = 0;
      for (let i = 0; i < denseLen; i++) {
        const g = (fastRand() + fastRand() + fastRand() - 1.5) / 1.5;
        const gr = fastRand() < 0.02 ? g * 1.1 : g * 0.16;
        hp = 0.9 * (hp + gr - prevX);
        prevX = gr;
        lp += (hp - lp) * 0.42;
        d[i] = clampArc(lp * 1.2, -0.95, 0.95);
      }
    }
  }

  function scheduleArcIdleClose() {
    if (arcIdleTimer) clearTimeout(arcIdleTimer);
    arcIdleTimer = setTimeout(() => {
      arcIdleTimer = 0;
      if (!arcHoldSession && arcCtx) destroyArcAudio();
    }, 30000);
  }

  function ensureArcAudio(st) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!arcCtx || arcCtx.state === 'closed') {
      arcCtx = new AC();
      const ir = buildArcStudioIR(arcCtx);
      const limCurve = buildArcLimiterCurve(1.4);

      arcDryBus = arcCtx.createGain();
      arcDryBus.gain.value = 0.90;

      arcWetSend = arcCtx.createGain();
      arcWetSend.gain.value = 0.18;

      arcConvolver = arcCtx.createConvolver();
      arcConvolver.buffer = ir;

      arcMixSum = arcCtx.createGain();
      arcMixSum.gain.value = 1.0;

      arcMudCut = arcCtx.createBiquadFilter();
      arcMudCut.type = 'highpass';
      arcMudCut.frequency.value = 42;
      arcMudCut.Q.value = 0.7;

      arcWarmCeil = arcCtx.createBiquadFilter();
      arcWarmCeil.type = 'lowpass';
      arcWarmCeil.frequency.value = 5200;
      arcWarmCeil.Q.value = 0.65;

      arcLimiter = arcCtx.createWaveShaper();
      arcLimiter.curve = limCurve;
      arcLimiter.oversample = '2x';

      arcMasterGain = arcCtx.createGain();
      arcMasterGain.gain.value = calcArcMasterGain(st);

      arcDryBus.connect(arcMixSum);
      arcWetSend.connect(arcConvolver);
      arcConvolver.connect(arcMixSum);
      arcMixSum.connect(arcMudCut);
      arcMudCut.connect(arcWarmCeil);
      arcWarmCeil.connect(arcLimiter);
      arcLimiter.connect(arcMasterGain);
      arcMasterGain.connect(arcCtx.destination);

      // Dedicated presence bus for Core Ignition V4 snaps & bloom (6.4 kHz ceiling, 1.65x presence)
      arcIgDry = arcCtx.createGain();
      arcIgDry.gain.value = 0.92;

      arcIgWet = arcCtx.createGain();
      arcIgWet.gain.value = 0.20;

      arcIgMix = arcCtx.createGain();
      arcIgMix.gain.value = 1.0;

      arcIgMud = arcCtx.createBiquadFilter();
      arcIgMud.type = 'highpass';
      arcIgMud.frequency.value = 42;
      arcIgMud.Q.value = 0.7;

      arcIgCeil = arcCtx.createBiquadFilter();
      arcIgCeil.type = 'lowpass';
      arcIgCeil.frequency.value = 6400;
      arcIgCeil.Q.value = 0.65;

      arcIgLim = arcCtx.createWaveShaper();
      arcIgLim.curve = limCurve;
      arcIgLim.oversample = '2x';

      arcIgGain = arcCtx.createGain();
      arcIgGain.gain.value = calcArcIgniteGain(st);

      arcIgDry.connect(arcIgMix);
      arcIgWet.connect(arcConvolver);
      arcIgMix.connect(arcIgMud);
      arcIgMud.connect(arcIgCeil);
      arcIgCeil.connect(arcIgLim);
      arcIgLim.connect(arcIgGain);
      arcIgGain.connect(arcCtx.destination);

      buildArcBuffers(arcCtx);
    } else {
      if (arcMasterGain) arcMasterGain.gain.setTargetAtTime(calcArcMasterGain(st), arcCtx.currentTime, 0.02);
      if (arcIgGain) arcIgGain.gain.setTargetAtTime(calcArcIgniteGain(st), arcCtx.currentTime, 0.02);
    }
    scheduleArcIdleClose();
    return arcCtx;
  }

  function makeArcPanDest(pan, wetAmt, igniteBus) {
    const clampedPan = clampArc(pan || 0, -0.65, 0.65);
    const wetRatio = clampArc((wetAmt === undefined ? 0.65 : wetAmt) / 0.65, 0, 1.5);
    const panNode = typeof arcCtx.createStereoPanner === 'function'
      ? arcCtx.createStereoPanner()
      : arcCtx.createGain();
    if (panNode.pan) panNode.pan.value = clampedPan;
    else panNode.gain.value = 1;
    const wetTap = arcCtx.createGain();
    wetTap.gain.value = wetRatio;
    const dryDest = igniteBus && arcIgDry ? arcIgDry : arcDryBus;
    const wetDest = igniteBus && arcIgWet ? arcIgWet : arcWetSend;
    panNode.connect(dryDest);
    panNode.connect(wetTap);
    wetTap.connect(wetDest);
    return { inNode: panNode, wetTap };
  }

  function playArcBuf(buf, opts) {
    if (!arcCtx || !buf || arcCtx.state !== 'running') return;
    const delay = opts.delay || 0;
    const t = arcCtx.currentTime + delay;
    const dur = opts.dur || 0.25;
    const atk = Math.max(0.002, opts.atk || 0.008);
    const peak = opts.gain || 0.2;

    const src = arcCtx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = jitterArc(opts.rate || 1.0, opts.rateJit || 0.05);

    const filt = arcCtx.createBiquadFilter();
    filt.type = opts.filterType || 'lowpass';
    filt.frequency.setValueAtTime(jitterArc(opts.freqStart || 2200, 0.07), t);
    if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
      filt.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), t + dur);
    }
    filt.Q.value = opts.q || 0.75;

    const env = arcCtx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const dest = makeArcPanDest(opts.pan || 0, opts.wet !== undefined ? opts.wet : 0.65, Boolean(opts.igniteBus));
    src.connect(filt);
    filt.connect(env);
    env.connect(dest.inNode);
    src.onended = () => {
      try {
        src.disconnect();
        filt.disconnect();
        env.disconnect();
        dest.inNode.disconnect();
        dest.wetTap.disconnect();
      } catch (e) {}
    };

    const maxOff = Math.max(0, buf.duration - Math.min(dur, buf.duration * 0.7));
    const offset = opts.randomOffset ? Math.random() * maxOff : (opts.offset || 0);
    src.start(t, offset);
    src.stop(t + dur + 0.03);
  }

  function fireAb2Kind(kind, panVal) {
    if (!arcCtx || arcCtx.state !== 'running') return;
    const pan = clampArc(panVal !== undefined ? panVal : (Math.random() * 0.7 - 0.35), -0.65, 0.65);
    if (kind === 'short') {
      playArcBuf(arcSilkBuf, {
        dur: 0.13, atk: 0.008, gain: 0.20,
        filterType: 'bandpass', freqStart: 1450, freqEnd: 980, q: 1.05,
        rate: 0.96, rateJit: 0.07, pan, randomOffset: true, wet: 0.4
      });
      playArcBuf(arcAirBuf, {
        dur: 0.15, atk: 0.01, gain: 0.13,
        filterType: 'lowpass', freqStart: 780, freqEnd: 460, q: 0.7,
        rate: 1.0, rateJit: 0.05, pan: pan * 0.6, randomOffset: true, wet: 0.45
      });
    } else if (kind === 'med') {
      playArcBuf(arcSilkBuf, {
        dur: 0.26, atk: 0.014, gain: 0.23,
        filterType: 'bandpass', freqStart: 1620, freqEnd: 940, q: 0.95,
        rate: 0.95, rateJit: 0.05, pan, randomOffset: true, wet: 0.6
      });
      playArcBuf(arcAirBuf, {
        dur: 0.30, atk: 0.018, gain: 0.18,
        filterType: 'lowpass', freqStart: 860, freqEnd: 340, q: 0.75,
        rate: 0.95, rateJit: 0.04, pan: -pan * 0.4, randomOffset: true, wet: 0.65
      });
      playArcBuf(arcThunderBuf, {
        dur: 0.36, atk: 0.03, gain: 0.06,
        filterType: 'lowpass', freqStart: 130, freqEnd: 80, q: 0.7,
        rate: 0.95, pan: 0, randomOffset: true, wet: 0.45
      });
    } else if (kind === 'surge') {
      playArcBuf(arcSilkBuf, {
        dur: 0.56, atk: 0.018, gain: 0.30,
        filterType: 'bandpass', freqStart: 1850, freqEnd: 880, q: 0.9,
        rate: 0.94, rateJit: 0.04, pan: pan * 0.5, randomOffset: true, wet: 0.85
      });
      playArcBuf(arcNWaveBuf, {
        dur: 0.22, atk: 0.004, gain: 0.22,
        filterType: 'lowpass', freqStart: 2400, freqEnd: 1050, q: 0.7,
        rate: 0.96, rateJit: 0.05, pan: pan * 0.6, wet: 0.7
      });
      playArcBuf(arcThunderBuf, {
        delay: 0.035, dur: 1.08, atk: 0.065, gain: 0.28,
        filterType: 'lowpass', freqStart: 185, freqEnd: 85, q: 0.7,
        rate: 0.90, rateJit: 0.03, pan: 0, randomOffset: true, wet: 0.8
      });
    } else if (kind === 'pet_strike') {
      playArcBuf(arcNWaveBuf, {
        dur: 0.19, atk: 0.002, gain: 0.68,
        filterType: 'lowpass', freqStart: 4200, freqEnd: 1300, q: 0.72,
        rate: 1.04, rateJit: 0.07, pan, wet: 0.55
      });
      playArcBuf(arcDenseBuf, {
        delay: 0.008, dur: 0.24, atk: 0.005, gain: 0.54,
        filterType: 'bandpass', freqStart: 2800, freqEnd: 1150, q: 1.05,
        rate: 1.02, rateJit: 0.08, pan, randomOffset: true, wet: 0.65
      });
      playArcBuf(arcThunderBuf, {
        delay: 0.018, dur: 0.46, atk: 0.020, gain: 0.34,
        filterType: 'lowpass', freqStart: 175, freqEnd: 75, q: 0.72,
        rate: 0.96, rateJit: 0.04, pan: pan * 0.4, randomOffset: true, wet: 0.55
      });
    } else if (kind === 'pet_crawl') {
      playArcBuf(arcDenseBuf, {
        dur: 0.095, atk: 0.003, gain: 0.38,
        filterType: 'bandpass', freqStart: 3100, freqEnd: 1450, q: 1.25,
        rate: 1.12, rateJit: 0.14, pan, randomOffset: true, wet: 0.45
      });
      playArcBuf(arcNWaveBuf, {
        dur: 0.075, atk: 0.002, gain: 0.30,
        filterType: 'bandpass', freqStart: 2600, freqEnd: 1200, q: 0.9,
        rate: 1.18, rateJit: 0.12, pan, wet: 0.35
      });
    } else if (kind === 'pet_spark') {
      playArcBuf(arcDenseBuf, {
        dur: 0.12, atk: 0.003, gain: 0.36,
        filterType: 'bandpass', freqStart: 2900, freqEnd: 1300, q: 1.15,
        rate: 1.08, rateJit: 0.12, pan, randomOffset: true, wet: 0.45
      });
      playArcBuf(arcSilkBuf, {
        dur: 0.15, atk: 0.006, gain: 0.28,
        filterType: 'bandpass', freqStart: 1950, freqEnd: 1050, q: 1.0,
        rate: 1.04, rateJit: 0.08, pan, randomOffset: true, wet: 0.5
      });
    } else {
      const playIgniteVelvetZap = (p, strength, delay = 0) => {
        playArcBuf(arcDenseBuf, {
          delay, dur: 0.22 * (strength > 1 ? 1.35 : 1), atk: 0.004, gain: 0.62 * strength,
          filterType: 'bandpass', freqStart: 2600, freqEnd: 1100, q: 1.1,
          rate: 1.0, rateJit: 0.08, pan: p, randomOffset: true, wet: 0.6, igniteBus: true
        });
        playArcBuf(arcAirBuf, {
          delay: delay + 0.01, dur: 0.26 * (strength > 1 ? 1.3 : 1), atk: 0.012, gain: 0.18 * strength,
          filterType: 'lowpass', freqStart: 1400, freqEnd: 500, q: 0.7,
          rate: 1.0, rateJit: 0.05, pan: p * 0.6, randomOffset: true, wet: 0.65, igniteBus: true
        });
      };
      if (kind === 'ig_snap') {
        playIgniteVelvetZap(pan, 1.1, 0);
        playArcBuf(arcSilkBuf, {
          dur: 0.28, atk: 0.010, gain: 0.52,
          filterType: 'bandpass', freqStart: 1850, freqEnd: 1050, q: 0.9,
          rate: 0.96, rateJit: 0.05, pan: -pan * 0.35, randomOffset: true, wet: 0.65, igniteBus: true
        });
        playArcBuf(arcThunderBuf, {
          dur: 0.42, atk: 0.022, gain: 0.24,
          filterType: 'lowpass', freqStart: 175, freqEnd: 85, q: 0.7,
          rate: 0.94, pan: 0, randomOffset: true, wet: 0.5, igniteBus: true
        });
      } else if (kind === 'v4') {
        playIgniteVelvetZap(-0.42, 1.4, 0);
        playIgniteVelvetZap(0.38, 1.2, 0.045);
        playArcBuf(arcSilkBuf, {
          dur: 0.82, atk: 0.03, gain: 0.68,
          filterType: 'bandpass', freqStart: 1250, freqEnd: 2300, q: 0.95,
          rate: 1.0, pan: 0, randomOffset: true, wet: 0.9, igniteBus: true
        });
        playArcBuf(arcAirBuf, {
          dur: 0.85, atk: 0.035, gain: 0.42,
          filterType: 'lowpass', freqStart: 1150, freqEnd: 420, q: 0.7,
          rate: 0.96, pan: -0.2, randomOffset: true, wet: 0.8, igniteBus: true
        });
        playArcBuf(arcThunderBuf, {
          delay: 0.04, dur: 1.48, atk: 0.06, gain: 0.82,
          filterType: 'lowpass', freqStart: 210, freqEnd: 80, q: 0.75,
          rate: 0.89, pan: 0, randomOffset: true, wet: 0.88, igniteBus: true
        });
      }
    }
    scheduleArcIdleClose();
  }

  function triggerArcSfx(kind, pan, source) {
    const valid = ['short', 'med', 'surge', 'v4', 'ig_snap', 'pet_strike', 'pet_crawl', 'pet_spark'];
    const k = valid.includes(kind) ? kind : 'med';
    const srcName = source || 'ambient';
    const st = getState();
    if (!canPlayArcSfx(st, srcName, k)) return false;

    const nowMs = performance.now();
    const cooldown = ARC_COOLDOWNS[k] || 300;
    const isManual = srcName === 'manual' || srcName === 'pet_manual';
    const bypassCd = isManual && k !== 'pet_crawl';
    if (!bypassCd && (nowMs - (arcLastPlayTs[k] || 0)) < cooldown) return false;

    const ac = ensureArcAudio(st);
    if (!ac) return false;

    const isPassive = srcName === 'ambient' || srcName === 'key' || srcName === 'pet_ambient';
    const isPetSource = srcName === 'pet_ambient' || srcName === 'pet_manual';
    const reqTs = nowMs;
    if (ac.state !== 'running') {
      ac.resume().then(() => {
        if ((!isPassive || (isPetSource && (performance.now() - reqTs) < 220)) && arcCtx === ac && ac.state === 'running' && canPlayArcSfx(getState(), srcName, k)) {
          arcLastPlayTs[k] = performance.now();
          fireAb2Kind(k, pan);
        }
      }).catch(() => {});
      return false;
    }

    arcLastPlayTs[k] = nowMs;
    fireAb2Kind(k, pan);
    return true;
  }

  function startArcHold(initU, getPtrU) {
    stopArcHold();
    const st = getState();
    if (!canPlayArcSfx(st, 'hold', 'hold')) return false;
    const ac = ensureArcAudio(st);
    if (!ac) return false;

    const token = {
      cancelled: false,
      startMs: performance.now(),
      silkSrc: null,
      subSrc: null,
      silkGain: null,
      subGain: null,
      silkFilt: null,
      subFilt: null,
      dest: null
    };
    arcHoldSession = token;

    const startNodes = () => {
      if (token.cancelled || arcHoldSession !== token || !arcCtx || arcCtx.state !== 'running') return;
      const t = arcCtx.currentTime;
      const pan0 = clampArc(((typeof getPtrU === 'function' ? getPtrU() : initU) - 0.5) * 1.1, -0.65, 0.65);

      const silkSrc = arcCtx.createBufferSource();
      silkSrc.buffer = arcSilkBuf;
      silkSrc.loop = true;
      const silkFilt = arcCtx.createBiquadFilter();
      silkFilt.type = 'bandpass';
      silkFilt.frequency.setValueAtTime(1400, t);
      silkFilt.Q.value = 1.1;
      const silkGain = arcCtx.createGain();
      silkGain.gain.setValueAtTime(0.0001, t);
      silkGain.gain.linearRampToValueAtTime(0.18, t + 0.08);

      const subSrc = arcCtx.createBufferSource();
      subSrc.buffer = arcThunderBuf;
      subSrc.loop = true;
      const subFilt = arcCtx.createBiquadFilter();
      subFilt.type = 'lowpass';
      subFilt.frequency.setValueAtTime(135, t);
      subFilt.Q.value = 0.8;
      const subGain = arcCtx.createGain();
      subGain.gain.setValueAtTime(0.0001, t);
      subGain.gain.linearRampToValueAtTime(0.015, t + 0.12);

      const dest = makeArcPanDest(pan0, 0.72);
      silkSrc.connect(silkFilt);
      silkFilt.connect(silkGain);
      silkGain.connect(dest.inNode);
      subSrc.connect(subFilt);
      subFilt.connect(subGain);
      subGain.connect(dest.inNode);

      silkSrc.start(t, Math.random() * 0.8);
      subSrc.start(t, Math.random() * 0.8);

      token.silkSrc = silkSrc;
      token.subSrc = subSrc;
      token.silkGain = silkGain;
      token.subGain = subGain;
      token.silkFilt = silkFilt;
      token.subFilt = subFilt;
      token.dest = dest;

      arcHoldTimer = setInterval(() => {
        if (token.cancelled || arcHoldSession !== token || !arcCtx || arcCtx.state !== 'running') return;
        const c = clampArc((performance.now() - token.startMs) / 680, 0, 1);
        const nt = arcCtx.currentTime;
        silkFilt.frequency.setTargetAtTime(1400 + c * 1000, nt, 0.05);
        silkGain.gain.setTargetAtTime(0.18 + c * 0.15, nt, 0.05);
        const deepSub = c > 0.45 ? ((c - 0.45) / 0.55) * 0.14 : 0.01;
        subGain.gain.setTargetAtTime(deepSub, nt, 0.08);
        subFilt.frequency.setTargetAtTime(125 + c * 45, nt, 0.08);
        if (dest.inNode.pan && typeof getPtrU === 'function') {
          dest.inNode.pan.setTargetAtTime(clampArc((getPtrU() - 0.5) * 1.1, -0.65, 0.65), nt, 0.06);
        }
        scheduleArcIdleClose();
      }, 50);
    };

    if (ac.state === 'running') {
      startNodes();
    } else {
      ac.resume().then(startNodes).catch(() => {});
    }
    return true;
  }

  function stopArcHold() {
    if (arcHoldTimer) {
      clearInterval(arcHoldTimer);
      arcHoldTimer = 0;
    }
    const h = arcHoldSession;
    arcHoldSession = null;
    if (!h) return;
    h.cancelled = true;
    if (arcCtx && h.silkSrc) {
      const t = arcCtx.currentTime;
      try {
        h.silkGain.gain.setTargetAtTime(0.0001, t, 0.04);
        h.subGain.gain.setTargetAtTime(0.0001, t, 0.05);
        h.silkSrc.stop(t + 0.18);
        h.subSrc.stop(t + 0.22);
      } catch (e) {}
    }
    scheduleArcIdleClose();
  }

  function suspendArcAudio() {
    stopArcHold();
    if (arcCtx && arcCtx.state === 'running') {
      try { arcCtx.suspend().catch(() => {}); } catch (e) {}
    }
  }

  function syncArcAudioState(stOverride) {
    const st = stOverride || getState();
    const playable = canPlayArcSfx(st, 'hold', 'surge');
    if (!playable) {
      stopArcHold();
      if (arcCtx) {
        if (arcMasterGain) {
          try { arcMasterGain.gain.setTargetAtTime(0.0001, arcCtx.currentTime, 0.015); } catch (e) {}
        }
        if (arcIgGain) {
          try { arcIgGain.gain.setTargetAtTime(0.0001, arcCtx.currentTime, 0.015); } catch (e) {}
        }
        setTimeout(() => {
          if (arcCtx && arcCtx.state === 'running' && !canPlayArcSfx(getState(), 'hold', 'surge')) {
            try { arcCtx.suspend().catch(() => {}); } catch (e) {}
          }
        }, 65);
      }
      return;
    }
    if (arcCtx) {
      try {
        if (arcMasterGain) arcMasterGain.gain.setTargetAtTime(calcArcMasterGain(st), arcCtx.currentTime, 0.02);
        if (arcIgGain) arcIgGain.gain.setTargetAtTime(calcArcIgniteGain(st), arcCtx.currentTime, 0.02);
      } catch (e) {}
    }
  }

  function destroyArcAudio() {
    stopArcHold();
    if (arcIdleTimer) {
      clearTimeout(arcIdleTimer);
      arcIdleTimer = 0;
    }
    if (arcCtx) {
      try { arcCtx.close().catch(() => {}); } catch (e) {}
      arcCtx = null;
    }
    arcDryBus = arcWetSend = arcMixSum = arcConvolver = arcMudCut = arcWarmCeil = arcLimiter = arcMasterGain = null;
    arcIgDry = arcIgWet = arcIgMix = arcIgMud = arcIgCeil = arcIgLim = arcIgGain = null;
    arcSilkBuf = arcAirBuf = arcThunderBuf = arcNWaveBuf = arcDenseBuf = null;
  }

  function handleWorkerMessage(ev) {
    const d = ev && ev.data;
    if (!d) return;
    if (d.type === 'ready') {
      window.__AGY_JARVIS_WEBGL2__ = Boolean(d.webgl2);
      window.__AGY_JARVIS_VAO__ = Boolean(d.vao);
      window.__AGY_JARVIS_RENDERER__ = d.renderer || '';
      window.__AGY_JARVIS_GL_ERR__ = d.err || '';
    } else if (d.type === 'arcSfx') {
      triggerArcSfx(d.kind, d.pan, d.source);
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
    const k = st && SKIN_META[st.jarvisStyle] ? st.jarvisStyle : 'malibu';
    return SKIN_META[k];
  }

  function isCanvasAllowed(st) {
    if (!st || !st.jarvisMode || !st.jarvisBackdrop || !st.wpEnabled || st.focusMode) return false;
    if (document.hidden || window.__AGY_WIN_BLURRED__ || window.__AGY_BOOT_ACTIVE__ || st.videoPaused || isVideoBatteryBlocked(st)) return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  }

  let layoutRo = null;
  function computeCenterFrac(shell, layer) {
    if (!layer) return [0.5, 0.5, 0];
    const lr = layer.getBoundingClientRect();
    if (lr.width < 120 || lr.height < 120) return [0.5, 0.5, 0];
    const mainBody = shell && shell.querySelector('[data-main-content-body="true"]');
    const mr = mainBody ? mainBody.getBoundingClientRect() : lr;
    const fx = Math.max(0.25, Math.min(0.85, (mr.left - lr.left + mr.width * 0.5) / lr.width));
    let fy = Math.max(0.32, Math.min(0.66, (mr.top - lr.top + mr.height * 0.50) / lr.height));
    // J4: Clock <-> Gyroscope Orbital Lock when Home ambient clock is visible
    let clockRad = 0;
    const clk = document.getElementById('agy-ambient-clock');
    if (clk && clk.offsetWidth > 40 && clk.offsetHeight > 20) {
      const cr = clk.getBoundingClientRect();
      clockRad = Math.round(Math.max(cr.width * 0.50, cr.height * 0.72));
      const clkCy = cr.top - lr.top + cr.height * 0.50;
      const bodyCy = mr.top - lr.top + mr.height * 0.50;
      // Blend softly toward clock orbital axis when clock sits near center/upper stage
      const targetY = (clkCy < bodyCy) ? (bodyCy * 0.78 + clkCy * 0.22) : bodyCy;
      fy = Math.max(0.30, Math.min(0.66, targetY / lr.height));
    }
    window.__AGY_JARVIS_CENTER__ = {
      fx: Number(fx.toFixed(4)),
      fy: Number(fy.toFixed(4)),
      px: Math.round(lr.left + lr.width * fx),
      py: Math.round(lr.top + lr.height * fy),
      clockRad
    };
    return [fx, fy, clockRad];
  }

  function reapParkedWorker() {
    if (window.__AGY_JARVIS_PARK_HIDE_T__) {
      clearTimeout(window.__AGY_JARVIS_PARK_HIDE_T__);
      window.__AGY_JARVIS_PARK_HIDE_T__ = 0;
    }
    if (window.__AGY_JARVIS_REAP_T__) {
      clearTimeout(window.__AGY_JARVIS_REAP_T__);
      window.__AGY_JARVIS_REAP_T__ = 0;
    }
    const pk = window.__AGY_JARVIS_PARKED__;
    if (!pk) return;
    window.__AGY_JARVIS_PARKED__ = null;
    try { pk.worker.postMessage({ type: 'stop' }); } catch (e) {}
    try { pk.worker.terminate(); } catch (e) {}
    try { if (pk.workerUrl) URL.revokeObjectURL(pk.workerUrl); } catch (e) {}
    try { if (pk.canvas && pk.canvas.parentNode) pk.canvas.remove(); } catch (e) {}
    // P16: Full zero-residue release when J.A.R.V.I.S. remains OFF past idle grace period
    if (!getState().jarvisMode) {
      const cssEl = document.getElementById(STYLE_ID);
      if (cssEl) cssEl.remove();
      if (typeof ctx.releaseOneShotModule === 'function') ctx.releaseOneShotModule('jarvis');
    }
  }

  function parkWorkerCanvas() {
    stopArcHold();
    suspendArcAudio();
    if (layoutRo) { try { layoutRo.disconnect(); } catch (e) {} layoutRo = null; }
    if (audioTimer) { clearInterval(audioTimer); audioTimer = 0; }
    if (!worker || !activeCanvas) {
      destroyWorkerCanvas();
      return;
    }
    reapParkedWorker();
    const parkedWorker = worker;
    const parkedCanvas = activeCanvas;
    try { parkedWorker.onmessage = null; } catch (e) {}
    parkedCanvas.classList.remove('agy-j-bg-on');
    try { parkedWorker.postMessage({ type: 'hibernate', on: true }); } catch (e) {}
    parkedCanvas.style.display = 'none';
    if (document.documentElement) delete document.documentElement.dataset.agyJarvisBg;
    window.__AGY_JARVIS_PARKED__ = {
      worker: parkedWorker,
      workerUrl,
      canvas: parkedCanvas,
      webgl2: Boolean(window.__AGY_JARVIS_WEBGL2__),
      vao: Boolean(window.__AGY_JARVIS_VAO__),
      renderer: window.__AGY_JARVIS_RENDERER__ || '',
      glErr: window.__AGY_JARVIS_GL_ERR__ || ''
    };
    worker = null;
    workerUrl = '';
    activeCanvas = null;
    window.__AGY_JARVIS_WORKER_ACTIVE__ = false;
    window.__AGY_JARVIS_HIBERNATED__ = true;
    window.__AGY_JARVIS_REAP_T__ = setTimeout(() => reapParkedWorker(), 20000);
  }

  function destroyWorkerCanvas() {
    destroyArcAudio();
    reapParkedWorker();
    if (layoutRo) { try { layoutRo.disconnect(); } catch (e) {} layoutRo = null; }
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
    const oldLogo = document.getElementById('agy-jarvis-center-logo');
    if (oldLogo) oldLogo.remove();
    if (document.documentElement) delete document.documentElement.dataset.agyJarvisBg;
    activeCanvas = null;
    window.__AGY_JARVIS_WORKER_ACTIVE__ = false;
    window.__AGY_JARVIS_HIBERNATED__ = false;
    window.__AGY_JARVIS_WEBGL2__ = false;
    window.__AGY_JARVIS_VAO__ = false;
    window.__AGY_JARVIS_RENDERER__ = '';
    window.__AGY_JARVIS_GL_ERR__ = '';
  }

  function postWorkerState() {
    if (!worker) return;
    const st = getState();
    const shell = findActiveShell();
    const layer = document.getElementById('agy-live-bg-layer');
    const [cxFrac, cyFrac, clockRad] = computeCenterFrac(shell, layer);
    const hasMsgs = Boolean(shell && shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]'));
    worker.postMessage({
      type: 'state',
      skin: getSkin(st),
      coreMode: st.jarvisCore === 'reactor' ? 'reactor' : 'sphere',
      energyMode: (st.jarvisEnergy === 'calm' || st.jarvisEnergy === 'overdrive') ? st.jarvisEnergy : 'normal',
      chroma: Math.max(0.7, Math.min(1.4, (Number(st.jarvisChroma) || 94) / 100)),
      arcsEnabled: st.jarvisArcs !== false,
      eyeCareAmber: Boolean(st.eyeCareAmber),
      thinking: Boolean(shell && shell.dataset.agyThinking === '1'),
      hasMsgs,
      cxFrac,
      cyFrac,
      clockRad,
      dimming: Number.isFinite(Number(st.dimming)) ? Number(st.dimming) : 28,
      animate: isCanvasAllowed(st),
      blurred: Boolean(window.__AGY_WIN_BLURRED__ || (typeof document.hasFocus === 'function' && !document.hasFocus())),
    });
  }

  function syncWorkerResize() {
    if (!worker || !activeCanvas || !activeCanvas.parentElement) return;
    const layer = activeCanvas.parentElement;
    const r = layer.getBoundingClientRect();
    if (r.width < 120 || r.height < 120) return;
    const [cxFrac, cyFrac, clockRad] = computeCenterFrac(findActiveShell(), layer);
    worker.postMessage({
      type: 'resize',
      w: Math.floor(r.width),
      h: Math.floor(r.height),
      cxFrac,
      cyFrac,
      clockRad,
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
        // J8: Drive composer mini Arc spectrum bars smoothly from AMB-5 audio bass!
        const coreEl = document.getElementById(CORE_ID);
        if (coreEl) coreEl.style.setProperty('--agy-j-eq-lvl', Math.min(1, lvl * 1.45).toFixed(2));
      }, 50);
    } else if (!needAudio && audioTimer) {
      clearInterval(audioTimer);
      audioTimer = 0;
      if (worker) worker.postMessage({ type: 'audio', bass: 0 });
      const coreEl = document.getElementById(CORE_ID);
      if (coreEl) coreEl.style.setProperty('--agy-j-eq-lvl', '0');
    }
  }

  function mountBackdropCanvas(shell, st) {
    if (!st.jarvisBackdrop || !st.wpEnabled || st.focusMode) {
      destroyWorkerCanvas();
      return;
    }
    if (document.documentElement) document.documentElement.dataset.agyJarvisBg = '1';
    const staleLogo = document.getElementById('agy-jarvis-center-logo');
    if (staleLogo) staleLogo.remove();
    let layer = document.getElementById('agy-live-bg-layer');
    if (!layer || layer.parentElement !== shell) {
      layer = document.createElement('agy-live-bg');
      layer.id = 'agy-live-bg-layer';
      layer.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;overflow:hidden;background:transparent;';
      shell.insertBefore(layer, shell.firstChild);
    }
    layer.classList.remove('agy-bg-hidden');

    if (activeCanvas && activeCanvas.isConnected && activeCanvas.parentElement === layer && worker) {
      activeCanvas.style.display = '';
      activeCanvas.classList.add('agy-j-bg-on');
      postWorkerState();
      syncAudioPump();
      return;
    }

    // P4: Instant zero-compile wake from 45s hibernated WebGL2 Worker!
    if (window.__AGY_JARVIS_PARKED__) {
      if (window.__AGY_JARVIS_PARK_HIDE_T__) {
        clearTimeout(window.__AGY_JARVIS_PARK_HIDE_T__);
        window.__AGY_JARVIS_PARK_HIDE_T__ = 0;
      }
      if (window.__AGY_JARVIS_REAP_T__) {
        clearTimeout(window.__AGY_JARVIS_REAP_T__);
        window.__AGY_JARVIS_REAP_T__ = 0;
      }
      const pk = window.__AGY_JARVIS_PARKED__;
      window.__AGY_JARVIS_PARKED__ = null;
      worker = pk.worker;
      workerUrl = pk.workerUrl;
      worker.onmessage = handleWorkerMessage;
      activeCanvas = pk.canvas;
      if (activeCanvas.parentElement !== layer) layer.insertBefore(activeCanvas, layer.firstChild);
      activeCanvas.style.display = '';
      window.__AGY_JARVIS_WEBGL2__ = pk.webgl2;
      window.__AGY_JARVIS_VAO__ = Boolean(pk.vao);
      window.__AGY_JARVIS_RENDERER__ = pk.renderer;
      window.__AGY_JARVIS_GL_ERR__ = pk.glErr;
      window.__AGY_JARVIS_WORKER_ACTIVE__ = true;
      window.__AGY_JARVIS_HIBERNATED__ = false;
      window.__AGY_JARVIS_WARM_WAKE_CNT__ = (window.__AGY_JARVIS_WARM_WAKE_CNT__ || 0) + 1;
      const mainBody = shell.querySelector('[data-main-content-body="true"]');
      if (mainBody && typeof ResizeObserver === 'function') {
        if (layoutRo) { try { layoutRo.disconnect(); } catch (e) {} layoutRo = null; }
        layoutRo = new ResizeObserver(() => syncWorkerResize());
        layoutRo.observe(mainBody);
      }
      worker.postMessage({ type: 'hibernate', on: false, animate: isCanvasAllowed(st) });
      if (window.__AGY_BOOT_ACTIVE__ && st.jarvisIgnition !== 'off') {
        worker.postMessage({ type: 'armIgnite', mode: st.jarvisIgnition === 'v1' ? 'v1' : 'v4' });
      }
      syncWorkerResize();
      postWorkerState();
      requestAnimationFrame(() => { if (activeCanvas && activeCanvas.isConnected) activeCanvas.classList.add('agy-j-bg-on'); });
      syncAudioPump();
      return;
    }

    destroyWorkerCanvas();
    if (document.documentElement) document.documentElement.dataset.agyJarvisBg = '1';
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
        const blob = new Blob([`(${jarvisWorkerMain.toString()})()`], { type: 'application/javascript' });
        workerUrl = URL.createObjectURL(blob);
        worker = new Worker(workerUrl);
        worker.onmessage = handleWorkerMessage;
        const hasMsgs = Boolean(shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]'));
        const [cxFrac, cyFrac, clockRad] = computeCenterFrac(shell, layer);
        worker.postMessage({
          type: 'init',
          canvas: off,
          w,
          h,
          dpr,
          cxFrac,
          cyFrac,
          clockRad,
          skin: getSkin(st),
          coreMode: st.jarvisCore === 'reactor' ? 'reactor' : 'sphere',
          energyMode: (st.jarvisEnergy === 'calm' || st.jarvisEnergy === 'overdrive') ? st.jarvisEnergy : 'normal',
          chroma: Math.max(0.7, Math.min(1.4, (Number(st.jarvisChroma) || 94) / 100)),
          arcsEnabled: st.jarvisArcs !== false,
          eyeCareAmber: Boolean(st.eyeCareAmber),
          thinking: shell.dataset.agyThinking === '1',
          hasMsgs,
          dimming: Number.isFinite(Number(st.dimming)) ? Number(st.dimming) : 28,
          animate: isCanvasAllowed(st),
          armed: Boolean(window.__AGY_BOOT_ACTIVE__ && st.jarvisIgnition !== 'off'),
          igMode: st.jarvisIgnition === 'v1' ? 'v1' : 'v4',
          blurred: Boolean(window.__AGY_WIN_BLURRED__ || (typeof document.hasFocus === 'function' && !document.hasFocus())),
        }, [off]);
        const mainBody = shell.querySelector('[data-main-content-body="true"]');
        if (mainBody && typeof ResizeObserver === 'function') {
          if (layoutRo) { try { layoutRo.disconnect(); } catch (e) {} layoutRo = null; }
          layoutRo = new ResizeObserver(() => syncWorkerResize());
          layoutRo.observe(mainBody);
        }
        requestAnimationFrame(() => { if (canvas.isConnected) canvas.classList.add('agy-j-bg-on'); });
        window.__AGY_JARVIS_WORKER_ACTIVE__ = true;
        syncAudioPump();
        return;
      } catch (e) {
        destroyWorkerCanvas();
      }
    }
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.classList.add('agy-j-bg-on');
  }

  function mountHudFrame(shell, st) {
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (mainBody.dataset.agyRelPos !== '1') {
      if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
      mainBody.dataset.agyRelPos = '1';
    }
    let frame = document.getElementById(FRAME_ID);
    let newlyMounted = false;
    if (!frame || frame.parentElement !== mainBody) {
      newlyMounted = true;
      if (frame) frame.remove();
      frame = document.createElement('div');
      frame.id = FRAME_ID;
      frame.className = 'agy-j-engaging';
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
    if (newlyMounted) {
      if (engageTimer) clearTimeout(engageTimer);
      engageTimer = setTimeout(() => {
        engageTimer = 0;
        const f = document.getElementById(FRAME_ID);
        if (f) f.classList.remove('agy-j-engaging');
      }, 280);
    }
    const skin = getSkin(st);
    const tagEl = frame.querySelector('.agy-jf-tag');
    const fullTag = `${skin.code} · ${st.jarvisCore === 'reactor' ? 'ARC' : 'NEURAL'} ▾`;
    if (tagEl && tagEl.textContent !== fullTag) tagEl.textContent = fullTag;
    if (tagEl && !tagEl.dataset.agyRingBound) {
      tagEl.dataset.agyRingBound = '1';
      tagEl.title = 'Bấm mở J.A.R.V.I.S. Corner Arc Command Ring';
      tagEl.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCornerArcRing(tagEl);
      });
    }
  }

  // J7: Interactive Corner Arc Command Ring (4 Stark tactical actions in 1 click)
  const ARC_RING_ID = 'agy-j-arc-ring';
  function closeCornerArcRing() {
    if (window.__AGY_ARC_RING_AC__) {
      try { window.__AGY_ARC_RING_AC__.abort(); } catch (e) {}
      window.__AGY_ARC_RING_AC__ = null;
    }
    const el = document.getElementById(ARC_RING_ID);
    if (el) el.remove();
  }

  function toggleCornerArcRing(anchorEl) {
    if (document.getElementById(ARC_RING_ID)) {
      closeCornerArcRing();
      return;
    }
    const st = getState();
    const ring = document.createElement('div');
    ring.id = ARC_RING_ID;
    const vcOn = st.jarvisVoiceCues !== false;
    const eMode = (st.jarvisEnergy === 'calm' || st.jarvisEnergy === 'overdrive') ? st.jarvisEnergy : 'normal';
    const eLabel = eMode === 'calm' ? 'CALM' : (eMode === 'overdrive' ? 'OVERDRIVE' : 'NORMAL');
    ring.innerHTML = `
      <div class="agy-jar-hdr"><span>◈ STARK COMMAND RING</span><button type="button" data-jar="close">✕</button></div>
      <div class="agy-jar-grid">
        <button type="button" class="agy-jar-btn" data-jar="skin"><b>◆ Đổi màu nền (6)</b><span>${SKIN_META[st.jarvisStyle] ? SKIN_META[st.jarvisStyle].code : 'MALIBU'}</span></button>
        <button type="button" class="agy-jar-btn" data-jar="core"><b>◎ Lõi WebGL2</b><span>${st.jarvisCore === 'reactor' ? 'JW-4A Silk' : 'JW-4C Neural'}</span></button>
        <button type="button" class="agy-jar-btn" data-jar="energy"><b>⚡ Năng lượng lõi</b><span>${eLabel}</span></button>
        <button type="button" class="agy-jar-btn" data-jar="voice"><b>🎙 Voice Cues</b><span>${vcOn ? 'BẬT' : 'TẮT'}</span></button>
        <button type="button" class="agy-jar-btn agy-jar-wide" data-jar="intro"><b>▶ Chạy lại J.A.R.V.I.S. Voice Intro</b><span>IJ-2 Pro · 120Hz</span></button>
      </div>
    `;
    ring.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target && e.target.closest ? e.target.closest('[data-jar]') : null;
      if (!btn) return;
      const act = btn.dataset.jar;
      closeCornerArcRing();
      if (act === 'skin') {
        cycleJarvisSkin();
      } else if (act === 'core') {
        toggleJarvisCore();
      } else if (act === 'energy') {
        const orderE = ['calm', 'normal', 'overdrive'];
        const curE = getState().jarvisEnergy || 'normal';
        const nextE = orderE[(orderE.indexOf(curE) + 1) % orderE.length];
        playFuiSfx('skin');
        applyTheme({ jarvisEnergy: nextE });
        if (typeof showQuickToast === 'function') {
          const names = { calm: '🌙 JW-4C Energy: CALM (Dịu nhẹ đọc code)', normal: '◈ JW-4C Energy: NORMAL (Cân bằng)', overdrive: '⚡ JW-4C Energy: OVERDRIVE (Rực rỡ demo)' };
          showQuickToast(names[nextE]);
        }
      } else if (act === 'voice') {
        const nextV = getState().jarvisVoiceCues === false;
        applyTheme({ jarvisVoiceCues: nextV });
        if (typeof showQuickToast === 'function') showQuickToast(nextV ? '🎙 J.A.R.V.I.S. Voice Cues: BẬT' : '🔇 J.A.R.V.I.S. Voice Cues: TẮT');
      } else if (act === 'intro' && window.__AGY_INTERNAL__ && typeof window.__AGY_INTERNAL__.mountBootSequence === 'function') {
        window.__AGY_INTERNAL__.mountBootSequence(true, 'jarvis');
      }
    });
    if (anchorEl && anchorEl.getBoundingClientRect) {
      const r = anchorEl.getBoundingClientRect();
      ring.style.top = `${Math.min(window.innerHeight - 210, Math.max(46, Math.round(r.bottom + 8)))}px`;
      if (r.left < window.innerWidth * 0.55) {
        ring.style.left = `${Math.max(16, Math.min(window.innerWidth - 284, Math.round(r.left)))}px`;
      } else {
        ring.style.right = `${Math.max(16, Math.round(window.innerWidth - r.right))}px`;
      }
    } else {
      ring.style.top = '54px';
      ring.style.left = '38px';
    }
    document.body.appendChild(ring);
    const rac = new AbortController();
    window.__AGY_ARC_RING_AC__ = rac;
    setTimeout(() => {
      if (!window.__AGY_ARC_RING_AC__) return;
      document.addEventListener('pointerdown', (ev) => {
        if (!ring.contains(ev.target) && (!anchorEl || !anchorEl.contains(ev.target))) closeCornerArcRing();
      }, { capture: true, signal: rac.signal });
      window.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') { ev.preventDefault(); closeCornerArcRing(); }
      }, { capture: true, signal: rac.signal });
    }, 0);
  }

  function cycleJarvisSkin() {
    const cur = SKIN_META[getState().jarvisStyle] ? getState().jarvisStyle : 'malibu';
    const next = SKIN_ORDER[(SKIN_ORDER.indexOf(cur) + 1) % SKIN_ORDER.length];
    playFuiSfx('skin');
    applyTheme({ jarvisStyle: next });
    if (typeof showQuickToast === 'function') {
      showQuickToast(`◈ J.A.R.V.I.S. Skin: ${SKIN_META[next].tag}`);
    }
  }

  function toggleJarvisCore() {
    const nextCore = getState().jarvisCore === 'reactor' ? 'sphere' : 'reactor';
    playFuiSfx('skin');
    applyTheme({ jarvisCore: nextCore });
    if (typeof showQuickToast === 'function') {
      showQuickToast(nextCore === 'reactor' ? '◈ J.A.R.V.I.S. Core: JW-4A Malibu Silk Gyro' : '◈ J.A.R.V.I.S. Core: JW-4C Silk Neural Aura');
    }
  }

  function mountComposerCore(shell, st) {
    const allComps = shell ? shell.querySelectorAll('.surface-composer') : [];
    let comp = null;
    for (let i = allComps.length - 1; i >= 0; i--) {
      if (allComps[i].isConnected && allComps[i].getClientRects().length > 0) { comp = allComps[i]; break; }
    }
    if (!comp) comp = allComps[0] || null;
    if (!comp) return;
    let core = document.getElementById(CORE_ID);
    if (!core || !core.isConnected || core.parentElement !== comp) {
      if (core) core.remove();
      core = document.createElement('button');
      core.type = 'button';
      core.id = CORE_ID;
      core.title = 'J.A.R.V.I.S. HUD · Bấm đổi màu (6 màu Tri-Color) · Chuột phải mở Stark Command Ring';
      core.innerHTML = `
        <svg viewBox="0 0 36 36" fill="none">
          <circle class="agy-arc-outer" cx="18" cy="18" r="15" stroke="currentColor" stroke-width="1.6" stroke-dasharray="15 6 5 6" opacity="0.92"/>
          <circle class="agy-arc-inner" cx="18" cy="18" r="10" stroke="var(--agy-j-sec)" stroke-width="1.3" stroke-dasharray="8 5" opacity="0.8"/>
          <g class="agy-j-eq-ring" stroke="var(--agy-j-sec)" stroke-width="1.5" stroke-linecap="round">
            <line x1="18" y1="1.2" x2="18" y2="4.2"/>
            <line x1="32.5" y1="9.6" x2="29.9" y2="11.1"/>
            <line x1="32.5" y1="26.4" x2="29.9" y2="24.9"/>
            <line x1="18" y1="34.8" x2="18" y2="31.8"/>
            <line x1="3.5" y1="26.4" x2="6.1" y2="24.9"/>
            <line x1="3.5" y1="9.6" x2="6.1" y2="11.1"/>
          </g>
          <circle cx="18" cy="18" r="3.4" fill="currentColor"/>
        </svg>
        <span class="agy-j-core-lbl"></span>
        <span class="agy-j-mute" role="button" tabindex="0" title="Tắt/bật nhanh toàn bộ âm thanh (Master Mute)">🔊</span>
      `;
      core.addEventListener('click', (e) => {
        e.stopPropagation();
        if (e.target && e.target.closest && e.target.closest('.agy-j-mute')) {
          if (typeof window.__AGY_TOGGLE_MUTE__ === 'function') window.__AGY_TOGGLE_MUTE__();
          return;
        }
        cycleJarvisSkin();
      });
      core.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); toggleCornerArcRing(core); });
      comp.appendChild(core);
    }
    const muteEl = core.querySelector('.agy-j-mute');
    if (muteEl) {
      const muted = Boolean(st.masterMute);
      muteEl.textContent = muted ? '🔇' : '🔊';
      muteEl.classList.toggle('is-muted', muted);
    }
    const thinking = shell.dataset.agyThinking === '1';
    const skin = getSkin(st);
    const lbl = core.querySelector('.agy-j-core-lbl');
    if (thinking) {
      if (lbl) lbl.textContent = `${skin.code} · RUN`;
      core.classList.remove('agy-j-core-done');
    } else {
      if (wasThinking) {
        if (worker) worker.postMessage({ type: 'pulse', emerald: true });
        core.classList.add('agy-j-core-done');
        if (lbl) lbl.textContent = `${skin.code} · OK`;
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
    const cpuNum = (d && Number.isFinite(Number(d.cpuPct))) ? Math.max(0, Math.min(100, Number(d.cpuPct))) : 0;
    const ramPct = Math.max(0.08, Math.min(1, totGb > 0 ? usedGb / totGb : 0.35));

    // Push real Diegetic Telemetry to WebGL2 orbital rings!
    if (worker && d) {
      worker.postMessage({ type: 'telem', ramPct, cpuPct: cpuNum / 100 });
    }

    const sbEl = document.getElementById(TELEM_ID);
    if (sbEl) {
      const CIRC = 81.68;
      const setArc = (key, pct, txt) => {
        const arc = sbEl.querySelector(`[data-jg-arc="${key}"]`);
        const val = sbEl.querySelector(`[data-jg-val="${key}"]`);
        const p = Math.max(0.05, Math.min(1, Number(pct) || 0.05));
        if (arc) arc.style.strokeDashoffset = (CIRC * (1 - p)).toFixed(2);
        if (val && txt != null) val.textContent = txt;
      };
      if (d) {
        setArc('mem', ramPct, `${Math.round(ramPct * 100)}%`);
        const ramSub = sbEl.querySelector('[data-jt="ram"]');
        if (ramSub) ramSub.textContent = `${usedGb.toFixed(1)}/${totGb.toFixed(0)}G`;
      }
      const bi = window.__AGY_BATTERY_INFO__;
      const pwrPct = (bi && bi.supported && Number.isFinite(bi.level)) ? Math.max(0.05, Math.min(1, bi.level / 100)) : 1.0;
      const pwrTxt = (bi && bi.supported && Number.isFinite(bi.level)) ? `${bi.charging ? '⚡' : ''}${bi.level}%` : 'AC';
      setArc('pwr', pwrPct, pwrTxt);
      const stNow = getState();
      const em = (stNow.jarvisEnergy === 'calm' || stNow.jarvisEnergy === 'overdrive') ? stNow.jarvisEnergy : 'normal';
      const emPct = em === 'calm' ? 0.36 : (em === 'overdrive' ? 1.0 : 0.68);
      const emTxt = em === 'calm' ? 'CALM' : (em === 'overdrive' ? 'OVDR' : 'NORM');
      setArc('core', emPct, emTxt);
      const modeEl = sbEl.querySelector('[data-jt="mode"]');
      if (modeEl) modeEl.textContent = stNow.jarvisBackdrop ? 'WEBGL2' : '4K VID';
    }

    // V20 + U9 + G5: Header Telemetry Micro-Ticker
    const htEl = document.getElementById(HDR_TICKER_ID);
    if (htEl) {
      const sh = findActiveShell();
      const isThinking = Boolean(sh && sh.dataset.agyThinking === '1');
      if (isThinking) htEl.dataset.jhtLive = '1';
      else delete htEl.dataset.jhtLive;
      if (htEl.dataset.jhtPomo) delete htEl.dataset.jhtPomo;
      const now = new Date();
      const clkStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const clkEl = htEl.querySelector('[data-jht="clk"]');
      const cpuEl = htEl.querySelector('[data-jht="cpu"]');
      const ramEl = htEl.querySelector('[data-jht="ram"]');
      if (clkEl && clkEl.textContent !== clkStr) clkEl.textContent = clkStr;
      if (d) {
        const cpuStr = `CPU ${Math.round(cpuNum)}%`;
        const ramStr = `RAM ${Math.round(ramPct * 100)}%`;
        if (cpuEl && cpuEl.textContent !== cpuStr) cpuEl.textContent = cpuStr;
        if (ramEl && ramEl.textContent !== ramStr) ramEl.textContent = ramStr;
      }
    }
  }

  function refreshTelemetryOnce() {
    if (document.hidden || window.__AGY_WIN_BLURRED__) return;
    if (window.__AGY_SSE_OPEN__ && window.__AGY_LAST_TELEM__) {
      if (lastTelemData === window.__AGY_LAST_TELEM__) {
        const htClk = document.querySelector(`#${HDR_TICKER_ID} [data-jht="clk"]`);
        if (htClk) {
          const now = new Date();
          const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          if (htClk.textContent !== hhmm) htClk.textContent = hhmm;
        }
        return;
      }
      lastTelemData = window.__AGY_LAST_TELEM__;
      applyTelemetryDom();
      return;
    }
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
  }

  // J11: Micro Arc Telemetry Gauges (3 lightweight SVG arcs: MEM / PWR / CORE · <1KB · 0 extra timers)
  function mountSidebarTelemetry(shell, st) {
    if (st && st.focusMode) {
      const old = document.getElementById(TELEM_ID);
      if (old) old.remove();
      if (typeof window.__AGY_SYNC_DOCKED_SETTINGS__ === 'function') window.__AGY_SYNC_DOCKED_SETTINGS__(null);
      return;
    }
    const sb = shell.querySelector('.bg-sidebar');
    if (!sb) return;
    let el = document.getElementById(TELEM_ID);
    if (!el || el.parentElement !== sb) {
      if (el) el.remove();
      el = document.createElement('div');
      el.id = TELEM_ID;
      el.title = 'Bấm MEM để giải phóng RAM ngay · Bấm PWR mở Quick Palette · Bấm CORE đổi Energy Mode';
      const mkGauge = (key, cls, lbl, initVal, tip) => `
        <div class="agy-jst-g ${cls}" data-jg="${key}" title="${tip}">
          <svg class="agy-jst-svg" viewBox="0 0 34 34" aria-hidden="true">
            <circle class="agy-jst-trk" cx="17" cy="17" r="13"></circle>
            <circle class="agy-jst-arc" data-jg-arc="${key}" cx="17" cy="17" r="13" stroke-dasharray="81.68" stroke-dashoffset="42"></circle>
          </svg>
          <span class="agy-jst-val" data-jg-val="${key}">${initVal}</span>
          <span class="agy-jst-lbl">${lbl}</span>
        </div>`;
      el.innerHTML = `
        <div class="agy-jst-row" title="Click đúp để thu gọn / mở rộng thẻ Telemetry">
          <span class="agy-jst-accent">J.A.R.V.I.S.</span>
          <span data-jt="ram">--/32G</span>
          <span class="agy-jst-right">
            <span data-jt="mode">${st.jarvisBackdrop ? 'WEBGL2' : '4K VID'}</span>
            <button type="button" class="agy-jst-gear" data-jstudio="1" title="Custom Theme Studio (✦)" aria-label="Custom Theme Studio">✦</button>
            <button type="button" class="agy-jst-gear" data-jset="1" title="Antigravity Settings (⚙)" aria-label="Antigravity Settings">⚙</button>
          </span>
        </div>
        <div class="agy-jst-gauges">
          ${mkGauge('mem', 'agy-jst-g-p1', 'MEM · 🧹', '--%', 'Bấm trái: Dọn RAM Antigravity (CDP Moderate + V8) · Chuột phải: System RAM Purge toàn máy macOS (Touch ID)')}
          ${mkGauge('pwr', 'agy-jst-g-p2', 'PWR', 'AC', 'Bấm để mở Quick Palette (⌃⌥K)')}
          ${mkGauge('core', 'agy-jst-g-p3', 'CORE', 'NORM', 'Bấm để đổi Energy Mode (Calm / Normal / Overdrive)')}
        </div>
      `;
      try {
        if (localStorage.getItem('agy_telem_compact_v1') === '1') el.dataset.compact = '1';
      } catch (e) {}
      el.addEventListener('dblclick', (e) => {
        if (!e.target || !e.target.closest || !e.target.closest('.agy-jst-row')) return;
        if (e.target.closest('button')) return;
        e.stopPropagation();
        const nextC = el.dataset.compact === '1' ? '0' : '1';
        if (nextC === '1') el.dataset.compact = '1';
        else delete el.dataset.compact;
        try { localStorage.setItem('agy_telem_compact_v1', nextC); } catch (err) {}
        playFuiSfx('skin');
        if (typeof showQuickToast === 'function') {
          showQuickToast(nextC === '1' ? '⊟ J.A.R.V.I.S. Dock: Chế độ Thu gọn' : '⊞ J.A.R.V.I.S. Dock: Đầy đủ 3 đồng hồ');
        }
      });
      el.addEventListener('contextmenu', (e) => {
        const gear = e.target && e.target.closest ? e.target.closest('[data-jset]') : null;
        if (gear) {
          e.preventDefault();
          e.stopPropagation();
          if (typeof ctx.openCustomThemeModal === 'function') ctx.openCustomThemeModal();
          return;
        }
        const g = e.target && e.target.closest ? e.target.closest('[data-jg="mem"]') : null;
        if (!g || typeof window.__AGY_PURGE_RAM__ !== 'function') return;
        e.preventDefault();
        e.stopPropagation();
        g.classList.add('agy-jst-purging');
        const vEl = g.querySelector('[data-jg-val="mem"]');
        if (vEl) vEl.textContent = 'SYS..';
        playFuiSfx('skin');
        window.__AGY_PURGE_RAM__({ sys: true }).finally(() => {
          setTimeout(() => {
            if (g.isConnected) g.classList.remove('agy-jst-purging');
            applyTelemetryDom();
          }, 520);
        });
      });
      el.addEventListener('click', (e) => {
        const stu = e.target && e.target.closest ? e.target.closest('[data-jstudio]') : null;
        if (stu) {
          e.stopPropagation();
          playFuiSfx('skin');
          if (typeof ctx.openCustomThemeModal === 'function') ctx.openCustomThemeModal();
          return;
        }
        const gear = e.target && e.target.closest ? e.target.closest('[data-jset]') : null;
        if (gear) {
          e.stopPropagation();
          playFuiSfx('skin');
          if (typeof window.__AGY_OPEN_NATIVE_SETTINGS__ === 'function') window.__AGY_OPEN_NATIVE_SETTINGS__();
          return;
        }
        const g = e.target && e.target.closest ? e.target.closest('[data-jg]') : null;
        if (g && g.dataset.jg === 'mem') {
          e.stopPropagation();
          if (typeof window.__AGY_PURGE_RAM__ === 'function') {
            g.classList.add('agy-jst-purging');
            const vEl = g.querySelector('[data-jg-val="mem"]');
            if (vEl) vEl.textContent = 'GC..';
            playFuiSfx('skin');
            window.__AGY_PURGE_RAM__().finally(() => {
              setTimeout(() => {
                if (g.isConnected) g.classList.remove('agy-jst-purging');
                applyTelemetryDom();
              }, 520);
            });
          }
          return;
        }
        if (g && g.dataset.jg === 'core') {
          e.stopPropagation();
          const orderE = ['calm', 'normal', 'overdrive'];
          const curE = getState().jarvisEnergy || 'normal';
          const nextE = orderE[(orderE.indexOf(curE) + 1) % orderE.length];
          playFuiSfx('skin');
          applyTheme({ jarvisEnergy: nextE });
          if (typeof showQuickToast === 'function') {
            const names = { calm: '🌙 JW-4C Energy: CALM (30Hz · 1.0x DPR)', normal: '◈ JW-4C Energy: NORMAL', overdrive: '⚡ JW-4C Energy: OVERDRIVE' };
            showQuickToast(names[nextE]);
          }
          return;
        }
        if (typeof openQuickPalette === 'function') openQuickPalette();
      });
      sb.appendChild(el);
      if (typeof window.__AGY_SYNC_DOCKED_SETTINGS__ === 'function') window.__AGY_SYNC_DOCKED_SETTINGS__(sb);
      refreshTelemetryOnce();
      applyTelemetryDom();
    } else {
      if (typeof window.__AGY_SYNC_DOCKED_SETTINGS__ === 'function') window.__AGY_SYNC_DOCKED_SETTINGS__(sb);
      applyTelemetryDom();
    }
  }

  function mountHeaderTicker(shell, st) {
    if (st && st.focusMode) {
      const old = document.getElementById(HDR_TICKER_ID);
      if (old) old.remove();
      return;
    }
    const hdrHost = shell.querySelector('[data-main-content-header="true"]');
    if (!hdrHost) return;
    let el = document.getElementById(HDR_TICKER_ID);
    if (!el || el.parentElement !== hdrHost) {
      if (el) el.remove();
      el = document.createElement('button');
      el.id = HDR_TICKER_ID;
      el.type = 'button';
      el.title = 'J.A.R.V.I.S. Telemetry · Bấm: Quick Palette (⌃⌥K) · Chuột phải: Đổi màu HUD';
      el.innerHTML = '<i class="agy-jht-dot" aria-hidden="true"></i><span data-jht="clk">--:--</span><span class="agy-jht-sep">·</span><span data-jht="cpu">CPU --%</span><span class="agy-jht-sep">·</span><span data-jht="ram">RAM --%</span>';
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        playFuiSfx('skin');
        if (typeof openQuickPalette === 'function') openQuickPalette();
      });
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        cycleJarvisSkin();
      });
      hdrHost.appendChild(el);
    }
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
    ['agy-jarvis-home-deck', 'agy-jarvis-home-strip'].forEach((id) => {
      const stale = document.getElementById(id);
      if (stale) stale.remove();
    });
    // P7: Mount GPU backdrop immediately; stagger HUD DOM chrome to next frame for silky 120fps switch!
    mountBackdropCanvas(shell, st);
    if (window.__AGY_JARVIS_HUD_RAF__) cancelAnimationFrame(window.__AGY_JARVIS_HUD_RAF__);
    window.__AGY_JARVIS_HUD_RAF__ = requestAnimationFrame(() => {
      window.__AGY_JARVIS_HUD_RAF__ = 0;
      const curSt = getState();
      const curShell = findActiveShell();
      if (!curSt.jarvisMode || !curShell) return;
      mountHudFrame(curShell, curSt);
      mountComposerCore(curShell, curSt);
      mountSidebarTelemetry(curShell, curSt);
      mountHeaderTicker(curShell, curSt);
      postWorkerState();
      syncAudioPump();
    });
  }

  function cleanup(hard = false) {
    if (window.__AGY_JARVIS_HUD_RAF__) { cancelAnimationFrame(window.__AGY_JARVIS_HUD_RAF__); window.__AGY_JARVIS_HUD_RAF__ = 0; }
    closeCornerArcRing();
    if (telemTimer) { clearInterval(telemTimer); telemTimer = 0; }
    if (doneFlashTimer) { clearTimeout(doneFlashTimer); doneFlashTimer = 0; }
    if (engageTimer) { clearTimeout(engageTimer); engageTimer = 0; }
    try { ac.abort(); } catch (e) {}
    if (hard) {
      window.__AGY_JARVIS_REAP_PARKED__ = null;
      destroyWorkerCanvas();
      const cssEl = document.getElementById(STYLE_ID);
      if (cssEl) cssEl.remove();
    } else {
      parkWorkerCanvas();
      destroyArcAudio();
    }
    [FRAME_ID, CORE_ID, TELEM_ID, HDR_TICKER_ID, 'agy-jarvis-home-strip', 'agy-jarvis-center-logo', 'agy-jarvis-home-deck'].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.remove();
    });
    if (typeof window.__AGY_SYNC_DOCKED_SETTINGS__ === 'function') window.__AGY_SYNC_DOCKED_SETTINGS__(null);
    if (document.documentElement) delete document.documentElement.dataset.agyJarvisBg;
    window.__AGY_JARVIS_SYNC__ = null;
    window.__AGY_JARVIS_CLEANUP__ = null;
    window.__AGY_JARVIS_STREAM_PULSE__ = null;
    window.__AGY_JARVIS_SET_CALM__ = null;
    window.__AGY_JARVIS_SET_PAUSED__ = null;
    window.__AGY_JARVIS_FAST_UPDATE__ = null;
    window.__AGY_JARVIS_CYCLE_SKIN__ = null;
    window.__AGY_JARVIS_TOGGLE_CORE__ = null;
    window.__AGY_JARVIS_ARM_IGNITE__ = null;
    window.__AGY_JARVIS_DISARM__ = null;
    window.__AGY_JARVIS_IGNITE__ = null;
    window.__AGY_JARVIS_KEY_SPARK__ = null;
    window.__AGY_JARVIS_TRIGGER_ARC__ = null;
    window.__AGY_JARVIS_PET_ZAP__ = null;
    window.__AGY_JARVIS_ARC_SFX__ = null;
    window.__AGY_JARVIS_SYNC_ARC_AUDIO__ = null;
    window.__AGY_JARVIS_ARC_AUDIO_STOP__ = null;
  }

  let holdDown = false;
  let holdOnHome = false;
  let plasmaHoldActive = false;
  let plasmaHoldTimer = 0;
  let holdDownX = 0;
  let holdDownY = 0;
  let lastPtrU = 0.5;
  let lastPtrV = 0.5;
  const stopPlasmaHold = (emitTap) => {
    stopArcHold();
    if (!holdDown && !plasmaHoldActive && !plasmaHoldTimer) return;
    if (plasmaHoldTimer) {
      clearTimeout(plasmaHoldTimer);
      plasmaHoldTimer = 0;
    }
    const wasActive = plasmaHoldActive;
    const wasDown = holdDown;
    const wasHome = holdOnHome;
    holdDown = false;
    plasmaHoldActive = false;
    if (wasActive) {
      if (worker) worker.postMessage({ type: 'plasmaHold', active: false });
    } else if (emitTap && wasDown && worker && !document.hidden) {
      worker.postMessage({ type: 'pulse', emerald: false });
      if (wasHome) playFuiSfx('skin');
    }
  };
  ac.signal.addEventListener('abort', () => stopPlasmaHold(false), { once: true });

  const jPtrBus = ctx.ptrBus || window.__AGY_PTR_BUS__;
  if (jPtrBus && typeof jPtrBus.subscribe === 'function') {
    jPtrBus.subscribe((pt) => {
      lastPtrU = pt.u;
      lastPtrV = pt.v;
      if (!worker || document.hidden) return;
      const now = pt.ts || performance.now();
      if (now - lastPtrTs < (plasmaHoldActive ? 12 : 24)) return;
      lastPtrTs = now;
      worker.postMessage({ type: 'ptr', mx: pt.nx, my: pt.ny, u: pt.u, v: pt.v, active: true });
    }, {
      signal: ac.signal,
      onLeave: () => {
        stopPlasmaHold(false);
        if (worker) worker.postMessage({ type: 'ptr', mx: 0, my: 0, u: 0.5, v: 0.5, active: false });
      }
    });
  } else {
    window.addEventListener('pointermove', (e) => {
      const u = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
      const v = Math.max(0, Math.min(1, e.clientY / Math.max(1, window.innerHeight)));
      lastPtrU = u;
      lastPtrV = v;
      if (!worker || document.hidden) return;
      const now = performance.now();
      if (now - lastPtrTs < (plasmaHoldActive ? 12 : 24)) return;
      lastPtrTs = now;
      worker.postMessage({ type: 'ptr', mx: (u - 0.5) * 2, my: (v - 0.5) * 2, u, v, active: true });
    }, { passive: true, signal: ac.signal });
  }
  // J14 + Q3 + V-ARC Hold: Interactive 3D Core Tap Ripple & 160ms Empty-Backdrop Live Plasma Tether
  window.addEventListener('pointerdown', (e) => {
    if (!worker || document.hidden || e.button !== 0) return;
    const st = getState();
    if (!st.jarvisMode || !st.jarvisBackdrop) return;
    const tgt = e.target;
    if (!tgt || !tgt.closest) return;
    if (tgt.closest('button, a, input, textarea, select, [contenteditable], .surface-composer, .bg-sidebar, [data-testid="agent-response"], [data-testid="user-message"], [data-side-panel-body="true"], #agy-j-hud-frame, #agy-micro-hud, #agy-j-arc-ring, #agy-prompt-menu, #agy-custom-theme-modal-backdrop, #agy-quick-palette-backdrop, #agy-cyber-peek-pop')) return;
    const shell = findActiveShell();
    if (!shell || !tgt.closest('[data-main-content-body="true"]')) return;
    lastPtrU = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
    lastPtrV = Math.max(0, Math.min(1, e.clientY / Math.max(1, window.innerHeight)));
    holdDown = true;
    holdDownX = e.clientX;
    holdDownY = e.clientY;
    plasmaHoldActive = false;
    holdOnHome = !shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]');
    if (plasmaHoldTimer) clearTimeout(plasmaHoldTimer);
    plasmaHoldTimer = setTimeout(() => {
      plasmaHoldTimer = 0;
      if (!holdDown || !worker || document.hidden) return;
      plasmaHoldActive = true;
      worker.postMessage({ type: 'ptr', mx: (lastPtrU - 0.5) * 2, my: (lastPtrV - 0.5) * 2, u: lastPtrU, v: lastPtrV, active: true });
      worker.postMessage({ type: 'plasmaHold', active: true, u: lastPtrU, v: lastPtrV });
      const arcHoldStarted = startArcHold(lastPtrU, () => lastPtrU);
      if (holdOnHome && !arcHoldStarted) playFuiSfx('skin');
    }, 160);
  }, { passive: true, signal: ac.signal });
  window.addEventListener('pointerup', (e) => {
    const dist = Math.hypot((e.clientX || holdDownX) - holdDownX, (e.clientY || holdDownY) - holdDownY);
    stopPlasmaHold(dist < 18);
  }, { passive: true, signal: ac.signal });
  window.addEventListener('pointercancel', () => stopPlasmaHold(false), { passive: true, signal: ac.signal });
  window.addEventListener('agy:telemetry', (e) => {
    if (document.hidden || !e || !e.detail) return;
    lastTelemData = e.detail;
    applyTelemetryDom();
  }, { signal: ac.signal });
  window.addEventListener('resize', syncWorkerResize, { passive: true, signal: ac.signal });
  const startTelemTimer = () => {
    if (!telemTimer && !ac.signal.aborted && !document.hidden) {
      telemTimer = setInterval(refreshTelemetryOnce, 15000);
    }
  };
  const stopTelemTimer = () => {
    if (telemTimer) {
      clearInterval(telemTimer);
      telemTimer = 0;
    }
  };
  window.addEventListener('focus', () => { postWorkerState(); syncAudioPump(); syncArcAudioState(); }, { signal: ac.signal });
  window.addEventListener('blur', () => { stopPlasmaHold(false); stopArcHold(); suspendArcAudio(); syncAudioPump(); }, { passive: true, signal: ac.signal });
  document.addEventListener('visibilitychange', () => {
    postWorkerState();
    syncAudioPump();
    if (document.hidden) {
      stopTelemTimer();
      stopPlasmaHold(false);
      stopArcHold();
      suspendArcAudio();
    } else {
      startTelemTimer();
      syncArcAudioState();
    }
  }, { signal: ac.signal });

  startTelemTimer();

  window.__AGY_JARVIS_SYNC__ = syncJarvis;
  window.__AGY_JARVIS_CLEANUP__ = cleanup;
  window.__AGY_JARVIS_REAP_PARKED__ = reapParkedWorker;
  window.__AGY_JARVIS_STREAM_PULSE__ = (amp) => {
    const v = Number(amp) || 0.72;
    if (worker && !document.hidden) worker.postMessage({ type: 'stream', amp: v });
    // J8: Also pulse composer Arc spectrum ring softly during token streaming!
    const coreEl = document.getElementById(CORE_ID);
    if (coreEl) {
      coreEl.style.setProperty('--agy-j-eq-lvl', Math.min(1, v).toFixed(2));
      if (window.__AGY_J_EQ_DECAY_T__) clearTimeout(window.__AGY_J_EQ_DECAY_T__);
      window.__AGY_J_EQ_DECAY_T__ = setTimeout(() => {
        window.__AGY_J_EQ_DECAY_T__ = 0;
        const c = document.getElementById(CORE_ID);
        if (c && !audioTimer) c.style.setProperty('--agy-j-eq-lvl', '0');
      }, 260);
    }
  };
  // P10: Ultra-fast (<0.5ms) worker-first skin / core / energy update without full CSS rebuild
  window.__AGY_JARVIS_FAST_UPDATE__ = (stOverride) => {
    const st = stOverride || getState();
    syncArcAudioState(st);
    const skin = getSkin(st);
    const coreMode = st.jarvisCore === 'reactor' ? 'reactor' : 'sphere';
    const energyMode = (st.jarvisEnergy === 'calm' || st.jarvisEnergy === 'overdrive') ? st.jarvisEnergy : 'normal';
    const chroma = Math.max(0.7, Math.min(1.4, (Number(st.jarvisChroma) || 94) / 100));
    if (worker) {
      worker.postMessage({
        type: 'state',
        skin,
        coreMode,
        energyMode,
        chroma,
        arcsEnabled: st.jarvisArcs !== false,
        eyeCareAmber: Boolean(st.eyeCareAmber)
      });
    }
    const tagEl = document.querySelector(`#${FRAME_ID} .agy-jf-tag`);
    if (tagEl) {
      tagEl.textContent = `${skin.code} · ${coreMode === 'reactor' ? 'ARC' : 'NEURAL'} ▾`;
    }
    const lbl = document.querySelector(`#${CORE_ID} .agy-j-core-lbl`);
    if (lbl && !doneFlashTimer) {
      lbl.textContent = `${skin.code} · ONLINE`;
    }
    const sbEl = document.getElementById(TELEM_ID);
    if (sbEl) {
      const arc = sbEl.querySelector('[data-jg-arc="core"]');
      const val = sbEl.querySelector('[data-jg-val="core"]');
      const emPct = energyMode === 'calm' ? 0.36 : (energyMode === 'overdrive' ? 1.0 : 0.68);
      if (arc) arc.style.strokeDashoffset = (81.68 * (1 - emPct)).toFixed(2);
      if (val) val.textContent = energyMode === 'calm' ? 'CALM' : (energyMode === 'overdrive' ? 'OVDR' : 'NORM');
    }
  };
  window.__AGY_JARVIS_SET_CALM__ = (on) => {
    if (worker && !document.hidden) worker.postMessage({ type: 'calm', calm: Boolean(on) });
  };
  window.__AGY_JARVIS_SET_PAUSED__ = (paused, deepHibernate = false) => {
    if (!worker) return;
    if (paused) {
      if (deepHibernate) {
        worker.postMessage({ type: 'hibernate', on: true });
      } else {
        worker.postMessage({ type: 'state', animate: false, blurred: true });
      }
      syncAudioPump();
    } else {
      const st = getState();
      worker.postMessage({ type: 'hibernate', on: false, animate: isCanvasAllowed(st) });
      postWorkerState();
      syncAudioPump();
    }
  };
  window.__AGY_JARVIS_CYCLE_SKIN__ = cycleJarvisSkin;
  window.__AGY_JARVIS_TOGGLE_CORE__ = toggleJarvisCore;
  window.__AGY_JARVIS_PULSE_EMERALD__ = () => {
    if (worker && !document.hidden) worker.postMessage({ type: 'pulse', emerald: true });
  };
  window.__AGY_JARVIS_ARC_RING__ = () => toggleCornerArcRing(document.querySelector(`#${FRAME_ID} .agy-jf-tag`));
  window.__AGY_JARVIS_ARM_IGNITE__ = (mode = 'v4') => {
    if (worker) worker.postMessage({ type: 'armIgnite', mode });
  };
  window.__AGY_JARVIS_DISARM__ = () => {
    if (worker) worker.postMessage({ type: 'disarmIgnite' });
  };
  window.__AGY_JARVIS_IGNITE__ = (mode = 'v4') => {
    if (!worker) return;
    if (document.hidden) {
      worker.postMessage({ type: 'disarmIgnite' });
      return;
    }
    postWorkerState();
    worker.postMessage({ type: 'ignite', mode });
  };
  window.__AGY_JARVIS_KEY_SPARK__ = () => {
    if (worker && !document.hidden) worker.postMessage({ type: 'keySpark' });
  };
  window.__AGY_JARVIS_TRIGGER_ARC__ = (tier = 2) => {
    if (worker && !document.hidden) worker.postMessage({ type: 'triggerArc', tier });
  };
  window.__AGY_JARVIS_PET_ZAP__ = (source = 'ambient') => {
    if (worker && !document.hidden) worker.postMessage({ type: 'petZap', source });
  };
  window.__AGY_JARVIS_ARC_SFX__ = (kind = 'short', pan = 0, source = 'ambient') => triggerArcSfx(kind, pan, source);
  window.__AGY_JARVIS_SYNC_ARC_AUDIO__ = syncArcAudioState;
  window.__AGY_JARVIS_ARC_AUDIO_STOP__ = (closeCtx) => (closeCtx ? destroyArcAudio() : stopArcHold());
  syncJarvis();
};
