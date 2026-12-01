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
    let ramPct = 0.45, cpuPct = 0.18, pomoPct = 0;
    let mx = 0, my = 0, smx = 0, smy = 0;
    let ptrU = 0.5, ptrV = 0.5, ptrAct = 0, sPtrU = 0.5, sPtrV = 0.5, sPtrAct = 0, lastPtrActTs = 0;
    let prevPtrU = 0.5, prevPtrV = 0.5, smoothVel = 0;
    let energy = 0, rotY = 0, rotX = 0.24, ringA = 0, ringB = 0;
    let lastTs = 0, lastDrawTs = 0, lastActiveTs = 0, nextPulseAt = 0;
    let pulseR = 0, pulseAlpha = 0, pulseEmerald = 0;
    let lastSkinSig = '', lastResSig = '';

    let progBg = null, progPts = null, progLine = null, progLogo = null;
    let quadVbo = null, spherePtVbo = null, sphereLineVbo = null, reactorPtVbo = null, reactorLineVbo = null, dynRingVbo = null;
    let logoFillVbo = null, logoEdgeVbo = null;
    let vaoQuad = null, vaoSphereLine = null, vaoReactorLine = null, vaoDynRing = null;
    let vaoLogoFill = null, vaoLogoEdge = null, vaoSpherePt = null, vaoReactorPt = null;
    let spherePtCount = 0, sphereLineVerts = 0, reactorPtCount = 0, reactorLineVerts = 0;
    let logoFillVerts = 0, logoEdgeVerts = 0;
    let uBg = {}, uPts = {}, uLine = {}, uLogo = {};
    const RING_MAX_VERTS = 3200;
    const ringBuf = new Float32Array(RING_MAX_VERTS * 4);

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
        'uniform float uTime,uRad,uEnergy,uBass,uVis,uPulseR,uPulseA,uPulseEm;' +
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
          'float nuc=exp(-dist*dist*13.0)*(0.54+uEnergy*0.36+uBass*0.20)*uVis;' +
          'col+=uP1*halo+uP2*secHalo+uP3*triHalo+mix(uP1,uP3,0.58)*nuc;' +
          'float ripple=sin(dist*11.0-uTime*(1.4+uEnergy*2.5))*0.5+0.5;' +
          'float rippleMask=exp(-dist*0.95)*smoothstep(0.14,0.62,dist);' +
          'col+=mix(uP1,uP2,clamp(dist*0.65,0.0,1.0))*(ripple*rippleMask*(0.052+uEnergy*0.042)*uVis);' +
          'if(uPulseA>0.01){float ringDist=abs(dist-uPulseR);float wave=exp(-ringDist*ringDist*115.0)*uPulseA*uVis;vec3 wCol=mix(mix(uP1,uP2,sweep),vec3(0.204,0.827,0.600),uPulseEm);col+=wCol*wave*1.35;}' +
          'if(uMouse.z>0.01){vec2 md=(px-uMouse.xy)/max(1.0,uRad*0.85);float mD2=dot(md,md);float mGlow=exp(-mD2*1.65)*0.14*uMouse.z*uVis;float mCore=exp(-mD2*9.5)*0.08*uMouse.z*uVis;col+=mix(uP1,uP2,0.45)*mGlow+mix(uP3,vec3(1.0),0.35)*mCore;}' +
          'outColor=vec4(col,1.0);' +
        '}'
      );

      progPts = link(
        V300 +
        'in vec3 aPos;in float aCol,aSeed;' +
        'uniform vec2 uRes,uCenter;uniform vec3 uMouse;uniform float uRad,uRotY,uRotX,uTime,uEnergy,uBass,uDpr,uVis;' +
        'uniform vec3 uP1,uP2,uP3;' +
        'out vec3 vColor;out float vAlpha;' +
        'void main(){' +
          'float cy=cos(uRotY),sy=sin(uRotY),cx=cos(uRotX),sx=sin(uRotX);' +
          'vec3 p=aPos*(1.0+sin(uTime*1.8+aSeed*6.28)*(0.016+uBass*0.04));' +
          'vec3 r1=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy);' +
          'vec3 r2=vec3(r1.x,r1.y*cx-r1.z*sx,r1.y*sx+r1.z*cx);' +
          'float persp=3.2/(3.2+r2.z);' +
          'vec2 screen=uCenter+r2.xy*uRad*persp;' +
          'float mInf=0.0;' +
          'if(uMouse.z>0.01){vec2 pm=screen-uMouse.xy;float pm2=dot(pm,pm);mInf=exp(-pm2/max(1.0,uRad*uRad*0.36))*uMouse.z;screen+=normalize(pm+vec2(0.001,0.001))*(mInf*18.0*uDpr);}' +
          'vec2 ndc=(screen/uRes)*2.0-1.0;' +
          'gl_Position=vec4(ndc.x,-ndc.y,0.0,1.0);' +
          'float depth=clamp((r2.z+1.0)*0.5,0.0,1.0);' +
          'gl_PointSize=(2.8+depth*(5.2+uEnergy*2.0+uBass*2.8)+mInf*2.4)*uDpr;' +
          'vColor=(aCol>1.5)?uP3:((aCol>0.5)?uP2:uP1);' +
          'vAlpha=(0.14+depth*(0.74+uEnergy*0.22)+mInf*0.28)*uVis;' +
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

      if (!progBg || !progPts || !progLine || !progLogo) return false;
      ['uRes','uCenter','uBg0','uBg1','uP1','uP2','uP3','uMouse','uTime','uRad','uEnergy','uBass','uVis','uPulseR','uPulseA','uPulseEm'].forEach((k) => { uBg[k] = gl.getUniformLocation(progBg, k); });
      ['uRes','uCenter','uMouse','uRad','uRotY','uRotX','uTime','uEnergy','uBass','uDpr','uP1','uP2','uP3','uVis'].forEach((k) => { uPts[k] = gl.getUniformLocation(progPts, k); });
      ['uRes','uCenter','uRad','uRotY','uRotX','uUseModelRot','uP1','uP2','uP3','uBaseAlpha'].forEach((k) => { uLine[k] = gl.getUniformLocation(progLine, k); });
      ['uRes','uCenter','uRad','uRotY','uRotX','uTime','uEnergy','uBass','uVis','uP1','uP2','uP3'].forEach((k) => { uLogo[k] = gl.getUniformLocation(progLogo, k); });
      buildGeometry();
      const aBgPos = gl.getAttribLocation(progBg, 'aPos');
      const aPtsPos = gl.getAttribLocation(progPts, 'aPos');
      const aPtsCol = gl.getAttribLocation(progPts, 'aCol');
      const aPtsSeed = gl.getAttribLocation(progPts, 'aSeed');
      const aLinePos = gl.getAttribLocation(progLine, 'aPos');
      const aLineCol = gl.getAttribLocation(progLine, 'aCol');
      const aLogoPos = gl.getAttribLocation(progLogo, 'aPos');
      const aLogoKind = gl.getAttribLocation(progLogo, 'aKind');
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
      return true;
    }

    function pushRingSegments(offset, radScale, tiltX, tiltZ, startAng, frac, colIdx, segCount, withTicks) {
      const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
      const cosZ = Math.cos(tiltZ), sinZ = Math.sin(tiltZ);
      let idx = offset;
      const pushPt = (x0, y0, cIdx) => {
        const y1 = y0 * cosX, z1 = y0 * sinX;
        const x2 = x0 * cosZ - y1 * sinZ, y2 = x0 * sinZ + y1 * cosZ;
        ringBuf[idx++] = x2; ringBuf[idx++] = y2; ringBuf[idx++] = z1; ringBuf[idx++] = cIdx;
      };
      const activeSegs = Math.max(2, Math.floor(segCount * Math.max(0.05, Math.min(1, frac))));
      for (let i = 0; i < segCount; i++) {
        if (idx + 8 > RING_MAX_VERTS * 4) break;
        const isActive = i < activeSegs;
        if (!isActive && (i % 2 === 1)) continue;
        const a0 = startAng + (i / segCount) * Math.PI * 2;
        const a1 = startAng + ((i + 0.85) / segCount) * Math.PI * 2;
        const cId = isActive ? colIdx : 1.0;
        pushPt(Math.cos(a0) * radScale, Math.sin(a0) * radScale, cId);
        pushPt(Math.cos(a1) * radScale, Math.sin(a1) * radScale, cId);
      }
      if (withTicks) {
        for (let i = 0; i < 36; i++) {
          if (idx + 8 > RING_MAX_VERTS * 4) break;
          const a = startAng + (i / 36) * Math.PI * 2;
          const maj = (i % 9 === 0);
          const r1 = radScale - (maj ? 0.08 : 0.04);
          const r2 = radScale + (maj ? 0.03 : 0.0);
          const ca = Math.cos(a), sa = Math.sin(a);
          pushPt(ca * r1, sa * r1, maj ? 2.0 : colIdx);
          pushPt(ca * r2, sa * r2, maj ? 2.0 : colIdx);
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
      const dt = (step && lastTs) ? Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
      if (step) lastTs = ts;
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

      if (step && thinking && ts >= nextPulseAt) {
        pulseR = 0.25; pulseAlpha = 0.65; pulseEmerald = 0;
        nextPulseAt = ts + 1450;
      }
      if (step && pulseAlpha > 0.01) {
        pulseR += dt * (pulseEmerald > 0.5 ? 1.85 : 1.05);
        pulseAlpha = Math.max(0, pulseAlpha - dt * (pulseEmerald > 0.5 ? 0.92 : 0.46));
      }
      if (step) {
        const eSpMul = energyMode === 'calm' ? 0.44 : (energyMode === 'overdrive' ? 1.82 : 1.0);
        const sp = (1 + energy * 2.1 + smoothBass * 0.8 + smoothStream * 1.1 + smoothVel * 0.65) * eSpMul;
        rotY += dt * 0.28 * sp;
        rotX = 0.22 + smy * 0.16 + Math.sin(ts * 0.00042) * 0.06;
        ringA += dt * 0.16 * sp;
        ringB -= dt * 0.24 * sp;
      }

      const pw = Math.floor(W * dpr), ph = Math.floor(H * dpr);
      gl.viewport(0, 0, pw, ph);
      const skinSig = skin.p1[0].toFixed(3) + ',' + skin.p2[0].toFixed(3) + ',' + skin.p3[0].toFixed(3) + ',' + skin.bg1[0].toFixed(3);
      const resSig = pw + 'x' + ph;
      const skinDirty = skinSig !== lastSkinSig;
      const resDirty = resSig !== lastResSig;
      lastSkinSig = skinSig;
      lastResSig = resSig;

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
      const rad = lockedRad * (1 + energy * 0.07 + liveAmp * 0.06);

      gl.disable(gl.BLEND);
      gl.useProgram(progBg);
      gl.bindVertexArray(vaoQuad);
      if (resDirty) gl.uniform2f(uBg.uRes, pw, ph);
      gl.uniform2f(uBg.uCenter, cx, ph - cy);
      if (skinDirty) {
        gl.uniform3fv(uBg.uBg0, skin.bg0);
        gl.uniform3fv(uBg.uBg1, skin.bg1);
        gl.uniform3fv(uBg.uP1, skin.p1);
        gl.uniform3fv(uBg.uP2, skin.p2);
        gl.uniform3fv(uBg.uP3, skin.p3);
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
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      gl.useProgram(progLine);
      const isMalibuSilk = coreMode === 'reactor';
      gl.bindVertexArray(isMalibuSilk ? vaoReactorLine : vaoSphereLine);
      if (resDirty) gl.uniform2f(uLine.uRes, pw, ph);
      gl.uniform2f(uLine.uCenter, cx, cy);
      gl.uniform1f(uLine.uRad, rad * 0.96);
      gl.uniform1f(uLine.uRotY, rotY);
      gl.uniform1f(uLine.uRotX, rotX);
      gl.uniform1f(uLine.uUseModelRot, 1.0);
      if (skinDirty) {
        gl.uniform3fv(uLine.uP1, skin.p1);
        gl.uniform3fv(uLine.uP2, skin.p2);
        gl.uniform3fv(uLine.uP3, skin.p3);
      }
      gl.uniform1f(uLine.uBaseAlpha, (0.34 + energy * 0.16 + smoothStream * 0.16) * visMul);
      gl.drawArrays(gl.LINES, 0, isMalibuSilk ? reactorLineVerts : sphereLineVerts);

      // JW-4C (Aether Gyroscope + Organic Silk Neural Waves) or JW-4A (Pure Malibu Silk Gyroscope)
      let rFloats = 0;
      rFloats = pushRingSegments(rFloats, 1.38 + liveAmp * 0.06, 1.15 + smy * 0.14, 0.22 + smx * 0.12, ringA, ramPct, 0.0, 64, true);
      rFloats = pushRingSegments(rFloats, 1.12 + liveAmp * 0.08, -0.92 - smy * 0.12, -0.44 + smx * 0.11, ringB, Math.max(0.24, cpuPct), 1.0, 52, false);
      rFloats = pushRingSegments(rFloats, 0.88 + liveAmp * 0.05, 0.74 - smy * 0.08, 0.64 + smx * 0.08, ringA * 1.45, pomoPct > 0.01 ? pomoPct : 0.62, 2.0, 44, false);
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
      gl.uniform1f(uLine.uBaseAlpha, (0.48 + energy * 0.24 + liveAmp * 0.24) * visMul);
      gl.drawArrays(gl.LINES, 0, rFloats / 4);

      gl.useProgram(progLogo);
      if (resDirty) gl.uniform2f(uLogo.uRes, pw, ph);
      gl.uniform2f(uLogo.uCenter, cx, cy);
      gl.uniform1f(uLogo.uRad, rad * 0.96);
      gl.uniform1f(uLogo.uRotY, rotY);
      gl.uniform1f(uLogo.uRotX, rotX);
      gl.uniform1f(uLogo.uTime, ts * 0.001);
      gl.uniform1f(uLogo.uEnergy, energy);
      gl.uniform1f(uLogo.uBass, liveAmp);
      gl.uniform1f(uLogo.uVis, visMul);
      if (skinDirty) {
        gl.uniform3fv(uLogo.uP1, skin.p1);
        gl.uniform3fv(uLogo.uP2, skin.p2);
        gl.uniform3fv(uLogo.uP3, skin.p3);
      }
      gl.bindVertexArray(vaoLogoFill);
      gl.drawArrays(gl.TRIANGLES, 0, logoFillVerts);
      gl.bindVertexArray(vaoLogoEdge);
      gl.drawArrays(gl.TRIANGLES, 0, logoEdgeVerts);

      gl.useProgram(progPts);
      gl.bindVertexArray(isMalibuSilk ? vaoReactorPt : vaoSpherePt);
      if (resDirty) gl.uniform2f(uPts.uRes, pw, ph);
      gl.uniform2f(uPts.uCenter, cx, cy);
      gl.uniform3f(uPts.uMouse, sPtrU * pw, sPtrV * ph, sPtrAct);
      gl.uniform1f(uPts.uRad, rad * 0.96);
      gl.uniform1f(uPts.uRotY, rotY * 0.55);
      gl.uniform1f(uPts.uRotX, rotX);
      gl.uniform1f(uPts.uTime, ts * 0.001);
      gl.uniform1f(uPts.uEnergy, energy);
      gl.uniform1f(uPts.uBass, liveAmp);
      gl.uniform1f(uPts.uDpr, dpr);
      if (skinDirty) {
        gl.uniform3fv(uPts.uP1, skin.p1);
        gl.uniform3fv(uPts.uP2, skin.p2);
        gl.uniform3fv(uPts.uP3, skin.p3);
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
            lastResSig = '';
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
      const hasLiveSignal = thinking || smoothStream > 0.03 || audioBass > 0.02 || pulseAlpha > 0.01;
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
        if (Number.isFinite(m.cxFrac)) { cxFrac = m.cxFrac; scxFrac = m.cxFrac; }
        if (Number.isFinite(m.cyFrac)) { cyFrac = m.cyFrac; scyFrac = m.cyFrac; }
        if (Number.isFinite(m.clockRad)) { clockRad = m.clockRad; sClockRad = m.clockRad; }
        thinking = Boolean(m.thinking);
        if (typeof m.blurred === 'boolean') blurred = m.blurred;
        hasMsgs = Boolean(m.hasMsgs);
        dimming = Number.isFinite(Number(m.dimming)) ? Number(m.dimming) : 28;
        running = Boolean(m.animate);
        lastActiveTs = performance.now();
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
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          lastTs = 0;
          if (canvas && (canvas.width > 1 || canvas.height > 1)) {
            canvas.width = 1;
            canvas.height = 1;
            lastResSig = '';
          }
        } else {
          if (canvas && W > 0 && H > 0) {
            const pw = Math.floor(W * dpr), ph = Math.floor(H * dpr);
            if (canvas.width !== pw || canvas.height !== ph) {
              canvas.width = pw;
              canvas.height = ph;
              lastResSig = '';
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
        if (typeof m.blurred === 'boolean') blurred = m.blurred;
        if (m.energyMode) energyMode = m.energyMode;
        if (canvas && !hibernated && prevEnergy !== energyMode && W > 0 && H > 0) {
          const targetDpr = energyMode === 'calm' ? 1.0 : baseDpr;
          if (Math.abs(targetDpr - curDpr) > 0.05) {
            curDpr = targetDpr;
            dpr = curDpr;
            canvas.width = Math.floor(W * dpr);
            canvas.height = Math.floor(H * dpr);
            lastResSig = '';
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
      } else if (m.type === 'telem') {
        if (Number.isFinite(m.ramPct)) ramPct = m.ramPct;
        if (Number.isFinite(m.cpuPct)) cpuPct = m.cpuPct;
        if (Number.isFinite(m.pomoPct)) pomoPct = m.pomoPct;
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
      } else if (m.type === 'stop') {
        running = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        if (gl) {
          try {
            [quadVbo, spherePtVbo, sphereLineVbo, reactorPtVbo, reactorLineVbo, dynRingVbo, logoFillVbo, logoEdgeVbo].forEach((b) => { if (b) gl.deleteBuffer(b); });
            [progBg, progPts, progLine, progLogo].forEach((p) => { if (p) gl.deleteProgram(p); });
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
    if (layoutRo) { try { layoutRo.disconnect(); } catch (e) {} layoutRo = null; }
    if (audioTimer) { clearInterval(audioTimer); audioTimer = 0; }
    if (!worker || !activeCanvas) {
      destroyWorkerCanvas();
      return;
    }
    reapParkedWorker();
    const parkedWorker = worker;
    const parkedCanvas = activeCanvas;
    parkedCanvas.classList.remove('agy-j-bg-on');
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
    window.__AGY_JARVIS_PARK_HIDE_T__ = setTimeout(() => {
      window.__AGY_JARVIS_PARK_HIDE_T__ = 0;
      const pk = window.__AGY_JARVIS_PARKED__;
      if (!pk || pk.canvas !== parkedCanvas) return;
      try { parkedWorker.postMessage({ type: 'hibernate', on: true }); } catch (e) {}
      parkedCanvas.style.display = 'none';
    }, 170);
    window.__AGY_JARVIS_REAP_T__ = setTimeout(() => reapParkedWorker(), 45000);
  }

  function destroyWorkerCanvas() {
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
        layoutRo = new ResizeObserver(() => syncWorkerResize());
        layoutRo.observe(mainBody);
      }
      worker.postMessage({ type: 'hibernate', on: false, animate: isCanvasAllowed(st) });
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
        worker.onmessage = (ev) => {
          if (ev.data && ev.data.type === 'ready') {
            window.__AGY_JARVIS_WEBGL2__ = Boolean(ev.data.webgl2);
            window.__AGY_JARVIS_VAO__ = Boolean(ev.data.vao);
            window.__AGY_JARVIS_RENDERER__ = ev.data.renderer || '';
            window.__AGY_JARVIS_GL_ERR__ = ev.data.err || '';
          }
        };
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
          thinking: shell.dataset.agyThinking === '1',
          hasMsgs,
          dimming: Number.isFinite(Number(st.dimming)) ? Number(st.dimming) : 28,
          animate: isCanvasAllowed(st),
          blurred: Boolean(window.__AGY_WIN_BLURRED__ || (typeof document.hasFocus === 'function' && !document.hasFocus())),
        }, [off]);
        const mainBody = shell.querySelector('[data-main-content-body="true"]');
        if (mainBody && typeof ResizeObserver === 'function') {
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
    if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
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
    const comp = shell.querySelector('.surface-composer');
    if (!comp) return;
    let core = document.getElementById(CORE_ID);
    if (!core || core.parentElement !== comp) {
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
    let pomoPct = 0;
    if (typeof window.__AGY_POMO_STATUS__ === 'function') {
      try {
        const ps = window.__AGY_POMO_STATUS__();
        if (ps && ps.active && ps.totalSec > 0) {
          pomoPct = Math.max(0.04, Math.min(1, 1 - (ps.remSec / ps.totalSec)));
        }
      } catch (e) {}
    }
    if (worker && d) {
      worker.postMessage({ type: 'telem', ramPct, cpuPct: cpuNum / 100, pomoPct });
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

    // V20: Header Telemetry Micro-Ticker (zero-overlap spacing via jarvis.css)
    const htEl = document.getElementById(HDR_TICKER_ID);
    if (htEl) {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const clkEl = htEl.querySelector('[data-jht="clk"]');
      const cpuEl = htEl.querySelector('[data-jht="cpu"]');
      const ramEl = htEl.querySelector('[data-jht="ram"]');
      if (clkEl && clkEl.textContent !== hhmm) clkEl.textContent = hhmm;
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
          ${mkGauge('mem', 'agy-jst-g-p1', 'MEM · 🧹', '--%', 'Bấm trái: Giải phóng V8 + Daemon RAM ngay · Chuột phải: macOS System Purge (Touch ID)')}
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
      el.title = 'J.A.R.V.I.S. Telemetry · Click: Quick Palette (⌃⌥K) · Chuột phải: Đổi màu';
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
      destroyWorkerCanvas();
      const cssEl = document.getElementById(STYLE_ID);
      if (cssEl) cssEl.remove();
    } else {
      parkWorkerCanvas();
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
  }

  const jPtrBus = ctx.ptrBus || window.__AGY_PTR_BUS__;
  if (jPtrBus && typeof jPtrBus.subscribe === 'function') {
    jPtrBus.subscribe((pt) => {
      if (!worker || document.hidden) return;
      const now = pt.ts || performance.now();
      if (now - lastPtrTs < 24) return;
      lastPtrTs = now;
      worker.postMessage({ type: 'ptr', mx: pt.nx, my: pt.ny, u: pt.u, v: pt.v, active: true });
    }, {
      signal: ac.signal,
      onLeave: () => {
        if (worker) worker.postMessage({ type: 'ptr', mx: 0, my: 0, u: 0.5, v: 0.5, active: false });
      }
    });
  } else {
    window.addEventListener('pointermove', (e) => {
      if (!worker || document.hidden) return;
      const now = performance.now();
      if (now - lastPtrTs < 24) return;
      lastPtrTs = now;
      const u = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
      const v = Math.max(0, Math.min(1, e.clientY / Math.max(1, window.innerHeight)));
      worker.postMessage({ type: 'ptr', mx: (u - 0.5) * 2, my: (v - 0.5) * 2, u, v, active: true });
    }, { passive: true, signal: ac.signal });
  }
  // J14 + Q3: Interactive 3D Core & Backdrop Margin Tap Ripple (0 DOM, 0 extra RAM)
  window.addEventListener('pointerdown', (e) => {
    if (!worker || document.hidden || e.button !== 0) return;
    const st = getState();
    if (!st.jarvisMode || !st.jarvisBackdrop) return;
    const tgt = e.target;
    if (!tgt || !tgt.closest) return;
    if (tgt.closest('button, a, input, textarea, select, [contenteditable], .surface-composer, .bg-sidebar, [data-testid="agent-response"], [data-testid="user-message"], [data-side-panel-body="true"], #agy-j-hud-frame, #agy-micro-hud, #agy-j-arc-ring, #agy-prompt-menu, #agy-custom-theme-modal-backdrop, #agy-quick-palette-backdrop')) return;
    const shell = findActiveShell();
    if (!shell || !tgt.closest('[data-main-content-body="true"]')) return;
    const onHome = !shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]');
    worker.postMessage({ type: 'pulse', emerald: false });
    if (onHome) playFuiSfx('skin');
  }, { passive: true, signal: ac.signal });
  window.addEventListener('agy:telemetry', (e) => {
    if (document.hidden || !e || !e.detail) return;
    lastTelemData = e.detail;
    applyTelemetryDom();
  }, { signal: ac.signal });
  window.addEventListener('resize', syncWorkerResize, { passive: true, signal: ac.signal });
  window.addEventListener('focus', () => { postWorkerState(); syncAudioPump(); }, { signal: ac.signal });
  window.addEventListener('blur', () => { postWorkerState(); syncAudioPump(); }, { signal: ac.signal });
  document.addEventListener('visibilitychange', () => { postWorkerState(); syncAudioPump(); }, { signal: ac.signal });

  telemTimer = setInterval(refreshTelemetryOnce, 15000);

  window.__AGY_JARVIS_SYNC__ = syncJarvis;
  window.__AGY_JARVIS_CLEANUP__ = cleanup;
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
    const skin = getSkin(st);
    const coreMode = st.jarvisCore === 'reactor' ? 'reactor' : 'sphere';
    const energyMode = (st.jarvisEnergy === 'calm' || st.jarvisEnergy === 'overdrive') ? st.jarvisEnergy : 'normal';
    const chroma = Math.max(0.7, Math.min(1.4, (Number(st.jarvisChroma) || 94) / 100));
    if (worker) {
      worker.postMessage({ type: 'state', skin, coreMode, energyMode, chroma });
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
  window.__AGY_JARVIS_SET_PAUSED__ = (paused) => {
    if (!worker) return;
    if (paused) worker.postMessage({ type: 'hibernate', on: true });
    else worker.postMessage({ type: 'hibernate', on: false, animate: isCanvasAllowed(getState()) });
  };
  window.__AGY_JARVIS_CYCLE_SKIN__ = cycleJarvisSkin;
  window.__AGY_JARVIS_TOGGLE_CORE__ = toggleJarvisCore;
  window.__AGY_JARVIS_PULSE_EMERALD__ = () => {
    if (worker && !document.hidden) worker.postMessage({ type: 'pulse', emerald: true });
  };
  window.__AGY_JARVIS_ARC_RING__ = () => toggleCornerArcRing(document.querySelector(`#${FRAME_ID} .agy-jf-tag`));
  syncJarvis();
};
