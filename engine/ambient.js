window.__AGY_LAZY_AMBIENT__ = function(ctx) {
  const { getState, applyTheme, escapeHtml, showQuickToast, resolveMediaUrl } = ctx;

  const INSPECTOR_ID = 'agy-sys-inspector';
  const CLOCK_ID = 'agy-ambient-clock';

  // Upgraded Audio v2 Ambient Soundscapes (Minh's pick: AMB-5 Starship Cabin as primary!)
  const AMBIENT_META = {
    off: { label: 'Tắt', icon: '🔇' },
    starship: { label: 'AMB-5 Starship Cabin', icon: '🛸' },
    brown: { label: 'AMB-5 Starship Cabin', icon: '🛸' },
    rain: { label: 'AMB-4 Midnight Rain', icon: '🌧' },
    wind: { label: 'AMB-6 Crystal Wind', icon: '༄' }
  };
  const AMBIENT_ORDER = ['off', 'starship', 'rain', 'wind'];

  function normalizeAmbMode(raw) {
    if (raw === 'brown') return 'starship';
    return AMBIENT_META[raw] ? raw : 'off';
  }

  function buildSeamlessNoiseBuffer(audioCtx, mode) {
    const sr = audioCtx.sampleRate || 44100;
    const len = sr * 6;
    const buf = audioCtx.createBuffer(2, len, sr);
    const fadeN = Math.floor(sr * 0.22);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      if (mode === 'starship') {
        // Warm deep brownian airflow for Starship Cabin hull
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.019 * w) / 1.019;
          data[i] = Math.max(-1, Math.min(1, last * 3.1));
        }
      } else {
        // Rich pink noise for Midnight Rain & Crystal Dawn Wind
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11));
          b6 = w * 0.115926;
        }
      }
      for (let i = 0; i < fadeN; i++) {
        const t = i / fadeN;
        data[len - fadeN + i] = data[len - fadeN + i] * (1 - t) + data[i] * t;
      }
    }
    return buf;
  }

  function createAmbientEngine(rawMode, volPct) {
    const mode = normalizeAmbMode(rawMode);
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || mode === 'off') return null;
    const ac = new AudioCtx();
    const src = ac.createBufferSource();
    src.buffer = buildSeamlessNoiseBuffer(ac, mode);
    src.loop = true;

    const master = ac.createGain();
    master.gain.value = 0.0001;
    const analyser = ac.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.82;
    const freqBins = new Uint8Array(analyser.frequencyBinCount);
    master.connect(analyser);
    analyser.connect(ac.destination);

    const extraOscs = [];
    if (mode === 'starship') {
      // AMB-5 Deep Starship Cabin: sub-harmonic hull drone (58Hz + 87Hz) + warm low-passed cabin airflow + breathing LFO
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      lp.Q.value = 0.75;
      const shelf = ac.createBiquadFilter();
      shelf.type = 'lowshelf';
      shelf.frequency.value = 110;
      shelf.gain.value = 3.5;
      src.connect(lp).connect(shelf).connect(master);

      const sub1 = ac.createOscillator(), sub1G = ac.createGain();
      sub1.type = 'sine'; sub1.frequency.value = 58;
      sub1G.gain.value = 0.13;
      const sub2 = ac.createOscillator(), sub2G = ac.createGain();
      sub2.type = 'triangle'; sub2.frequency.value = 87;
      const sub2Lp = ac.createBiquadFilter(); sub2Lp.type = 'lowpass'; sub2Lp.frequency.value = 160;
      sub2G.gain.value = 0.055;
      const lfo = ac.createOscillator(), lfoG = ac.createGain();
      lfo.frequency.value = 0.085;
      lfoG.gain.value = 38;
      lfo.connect(lfoG).connect(lp.frequency);
      sub1.connect(sub1G).connect(master);
      sub2.connect(sub2Lp).connect(sub2G).connect(master);
      sub1.start(); sub2.start(); lfo.start();
      extraOscs.push(sub1, sub2, lfo);
    } else if (mode === 'rain') {
      // AMB-4 Midnight Rain on Studio Glass
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 210;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      const shelf = ac.createBiquadFilter(); shelf.type = 'lowshelf'; shelf.frequency.value = 190; shelf.gain.value = 2.6;
      const lfo = ac.createOscillator(), lfoG = ac.createGain();
      lfo.frequency.value = 0.10; lfoG.gain.value = 380;
      lfo.connect(lfoG).connect(lp.frequency);
      src.connect(hp).connect(lp).connect(shelf).connect(master);
      lfo.start();
      extraOscs.push(lfo);
    } else {
      // AMB-6 Crystal Dawn Wind
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 390; bp.Q.value = 2.0;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1250;
      const lfo = ac.createOscillator(), lfoG = ac.createGain();
      lfo.frequency.value = 0.07; lfoG.gain.value = 165;
      lfo.connect(lfoG).connect(bp.frequency);
      src.connect(bp).connect(lp).connect(master);
      lfo.start();
      extraOscs.push(lfo);
    }
    src.start();

    let stopTimer = 0;
    const api = {
      mode,
      ac,
      getBassLevel() {
        if (ac.state !== 'running') return 0;
        try {
          analyser.getByteFrequencyData(freqBins);
          let sum = 0;
          const n = Math.min(8, freqBins.length);
          for (let i = 0; i < n; i++) sum += freqBins[i];
          return Math.min(1, (sum / (n * 255)) * 1.65);
        } catch (e) {
          return 0;
        }
      },
      setTargetGain(v) {
        if (stopTimer) { clearTimeout(stopTimer); stopTimer = 0; }
        const target = Math.max(0.0001, Math.min(0.45, v));
        try {
          const now = ac.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
          master.gain.linearRampToValueAtTime(target, now + 0.42);
        } catch (e) {}
      },
      ensureResumed() {
        if (ac.state === 'suspended') ac.resume().catch(() => {});
      },
      fadeOutAndStop() {
        try {
          const now = ac.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
          master.gain.linearRampToValueAtTime(0.0001, now + 0.28);
        } catch (e) {}
        if (stopTimer) clearTimeout(stopTimer);
        stopTimer = setTimeout(() => api.stopNow(), 320);
      },
      stopNow() {
        if (stopTimer) { clearTimeout(stopTimer); stopTimer = 0; }
        try { src.stop(); } catch (e) {}
        extraOscs.forEach((o) => { try { o.stop(); } catch (e) {} });
        try { ac.close(); } catch (e) {}
      }
    };
    const gainScale = mode === 'starship' ? 0.40 : (mode === 'wind' ? 0.36 : 0.30);
    api.setTargetGain((Math.max(5, Math.min(80, Number(volPct) || 28)) / 100) * gainScale);
    api.ensureResumed();
    return api;
  }

  function bindAudioLifecycle() {
    if (window.__AGY_AUDIO_AC__) return;
    const ac = new AbortController();
    window.__AGY_AUDIO_AC__ = ac;
    const resync = () => syncAmbientAudio(getState());
    window.addEventListener('blur', resync, { signal: ac.signal });
    window.addEventListener('focus', resync, { signal: ac.signal });
    document.addEventListener('visibilitychange', resync, { signal: ac.signal });
    const unlock = () => {
      const eng = window.__AGY_AMBIENT_AUDIO__;
      if (eng) eng.ensureResumed();
    };
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true, signal: ac.signal });
    window.addEventListener('keydown', unlock, { capture: true, passive: true, signal: ac.signal });
  }

  function syncAmbientAudio(stOverride) {
    const st = stOverride || getState();
    const mode = normalizeAmbMode(st.ambientSound);
    const cur = window.__AGY_AMBIENT_AUDIO__;
    if (mode === 'off') {
      if (cur) {
        cur.fadeOutAndStop();
        window.__AGY_AMBIENT_AUDIO__ = null;
      }
      if (window.__AGY_AUDIO_AC__) {
        try { window.__AGY_AUDIO_AC__.abort(); } catch (e) {}
        window.__AGY_AUDIO_AC__ = null;
      }
      return;
    }
    bindAudioLifecycle();
    const mutedByBlur = Boolean(st.pauseOnBlur && (document.hidden || !document.hasFocus()));
    const gainScale = mode === 'starship' ? 0.40 : (mode === 'wind' ? 0.36 : 0.30);
    const desiredGain = mutedByBlur ? 0.0001 : ((Math.max(5, Math.min(80, Number(st.ambientVol) || 28)) / 100) * gainScale);
    if (!cur || cur.mode !== mode) {
      if (cur) cur.fadeOutAndStop();
      window.__AGY_AMBIENT_AUDIO__ = createAmbientEngine(mode, mutedByBlur ? 0 : st.ambientVol);
      if (window.__AGY_AMBIENT_AUDIO__ && mutedByBlur) window.__AGY_AMBIENT_AUDIO__.setTargetGain(0.0001);
    } else {
      if (Math.abs((cur.lastGain || -1) - desiredGain) > 0.001) {
        cur.lastGain = desiredGain;
        cur.setTargetGain(desiredGain);
      }
      if (!mutedByBlur) cur.ensureResumed();
    }
  }

  function setAmbientSound(mode, silent = false) {
    const next = normalizeAmbMode(mode);
    if (typeof applyTheme === 'function') applyTheme({ ambientSound: next });
    syncAmbientAudio({ ...getState(), ambientSound: next });
    if (!silent && typeof showQuickToast === 'function') {
      const m = AMBIENT_META[next] || AMBIENT_META.off;
      showQuickToast(next === 'off' ? '🔇 Đã tắt âm thanh nền' : `${m.icon} Âm thanh nền: ${m.label}`);
    }
    if (typeof window.__AGY_UPDATE_MICRO_HUD__ === 'function') window.__AGY_UPDATE_MICRO_HUD__(true);
  }

  function cycleAmbientSound() {
    const cur = normalizeAmbMode(getState().ambientSound || 'off');
    const idx = AMBIENT_ORDER.indexOf(cur);
    const next = AMBIENT_ORDER[(idx + 1) % AMBIENT_ORDER.length];
    setAmbientSound(next, false);
  }

  // ==================== SYSTEM TELEMETRY INSPECTOR MODAL ====================
  function buildCpuSparklineSvg(hist) {
    const pts = (Array.isArray(hist) && hist.length >= 2) ? hist : [0, 0];
    const w = 152, h = 28;
    const step = w / Math.max(1, pts.length - 1);
    const coords = pts.map((v, i) => {
      const clamped = Math.max(0, Math.min(100, Number(v) || 0));
      const x = (i * step).toFixed(1);
      const y = (h - 3 - (clamped / 100) * (h - 6)).toFixed(1);
      return `${x},${y}`;
    });
    const linePts = coords.join(' ');
    const areaPts = `0,${h} ${linePts} ${w},${h}`;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible;">
      <polygon points="${areaPts}" fill="rgba(var(--agy-react-rgb, 148,163,184), 0.16)" />
      <polyline points="${linePts}" fill="none" stroke="rgb(var(--agy-react-rgb, 148,163,184))" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
    </svg>`;
  }

  function closeSystemInspector() {
    if (window.__AGY_INSP_AC__) {
      try { window.__AGY_INSP_AC__.abort(); } catch (e) {}
      window.__AGY_INSP_AC__ = null;
    }
    const el = document.getElementById(INSPECTOR_ID);
    if (el) el.remove();
    const t = document.querySelector(`#${CLOCK_ID} .agy-clk-telem`);
    if (t) delete t.dataset.inspOpen;
  }

  function openSystemInspector(mainBody, telemEl) {
    if (document.getElementById(INSPECTOR_ID)) {
      closeSystemInspector();
      return;
    }
    if (!mainBody || !telemEl) return;
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    const authHeaders = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};

    telemEl.dataset.inspOpen = '1';
    const box = document.createElement('div');
    box.id = INSPECTOR_ID;
    const cr = telemEl.getBoundingClientRect();
    const mr = mainBody.getBoundingClientRect();
    box.style.top = `${Math.max(110, Math.round(cr.bottom - mr.top) + 10)}px`;

    const thermLabels = ['NOMINAL', 'WARM', 'HIGH', 'CRIT'];
    const thermCols = ['rgb(var(--agy-react-rgb, 148,163,184))', '#fbbf24', '#fb923c', '#fb7185'];

    const renderBody = (data, loading) => {
      const t = data || window.__AGY_LAST_TELEM__ || {};
      const cpu = typeof t.cpuPct === 'number' ? t.cpuPct : 0;
      const memUsed = Number(t.memUsedMb || 0);
      const memTotal = Math.max(1, Number(t.memTotalMb || 1));
      const memPct = Math.min(100, Math.round((memUsed / memTotal) * 100));
      const memCachedGb = (Number(t.memCachedMb || 0) / 1024).toFixed(1);
      const memCompGb = (Number(t.memCompressedMb || 0) / 1024).toFixed(1);
      const memFreeGb = (Number(t.memFreeMb || 0) / 1024).toFixed(1);
      const agyMb = Number(t.agyRamMb || 0);
      const agyCnt = Number(t.agyProcCount || 0);
      const dKb = Number(t.daemonRamKb || 0);
      const th = Math.max(0, Math.min(3, Number(t.thermalLevel || 0)));
      const procs = Array.isArray(data && data.processes) ? data.processes.slice(0, 5) : [];
      const spark = buildCpuSparklineSvg(window.__AGY_CPU_HIST__);

      const procRows = loading
        ? '<div style="padding:8px 0;color:#64748b;text-align:center;">Đang đọc libproc...</div>'
        : (procs.length
          ? procs.map((p) => {
              const dot = p.isAntigravity ? 'rgb(var(--agy-react-rgb, 56,189,248))' : 'rgba(148,163,184,0.45)';
              return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3.5px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
                <div style="display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;">
                  <span style="width:5px;height:5px;border-radius:999px;background:${dot};flex-shrink:0;"></span>
                  <span style="color:${p.isAntigravity ? '#f8fafc' : '#cbd5e1'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(p.name)}</span>
                  <span style="color:#64748b;font-size:9.5px;flex-shrink:0;">#${p.pid}</span>
                </div>
                <span style="color:#f1f5f9;font-weight:600;flex-shrink:0;">${p.ramMb} MB</span>
              </div>`;
            }).join('')
          : '<div style="padding:6px 0;color:#64748b;text-align:center;">Không có dữ liệu tiến trình</div>');

      box.innerHTML = `
        <div class="agy-insp-hdr">
          <div style="display:flex;align-items:center;gap:7px;">
            <span style="width:6px;height:6px;border-radius:999px;background:${thermCols[th]};box-shadow:0 0 8px ${thermCols[th]};"></span>
            <span style="font-weight:600;letter-spacing:0.12em;color:#f8fafc;font-size:10px;">STARK SYSTEM INSPECTOR</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:9.5px;color:${thermCols[th]};letter-spacing:0.08em;">${thermLabels[th]}</span>
            <button type="button" data-insp="close" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:12px;padding:0 2px;">✕</button>
          </div>
        </div>
        <div style="padding:10px 12px;display:flex;flex-direction:column;gap:9px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;margin-bottom:3px;"><span style="color:#94a3b8;">CPU LOAD</span><b style="color:#f8fafc;">${cpu}%</b></div>
              <div class="agy-insp-bar-track"><div class="agy-insp-bar-fill" style="width:${Math.max(2, cpu)}%;"></div></div>
              <div style="display:flex;justify-content:space-between;margin:7px 0 3px;"><span style="color:#94a3b8;">MEMORY</span><b style="color:#f8fafc;">${(memUsed / 1024).toFixed(1)}/${Math.round(memTotal / 1024)}G (${memPct}%)</b></div>
              <div class="agy-insp-bar-track"><div class="agy-insp-bar-fill" style="width:${Math.max(2, memPct)}%;"></div></div>
              <div style="font-size:9px;color:#64748b;margin-top:3px;display:flex;justify-content:space-between;"><span>Cache ${memCachedGb}G</span><span>Comp ${memCompGb}G</span><span>Free ${memFreeGb}G</span></div>
            </div>
            <div style="padding:5px 7px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:8.5px;color:#64748b;margin-bottom:2px;letter-spacing:0.08em;">CPU TREND</div>
              ${spark}
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div style="padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:9px;color:#64748b;letter-spacing:0.08em;">ANTIGRAVITY</div>
              <div style="color:#f8fafc;font-weight:600;margin-top:2px;">${agyMb} MB <span style="color:#64748b;font-weight:400;">(${agyCnt}p)</span></div>
            </div>
            <div style="padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:9px;color:#64748b;letter-spacing:0.08em;">RUST DAEMON</div>
              <div style="color:rgb(var(--agy-react-rgb, 56,189,248));font-weight:600;margin-top:2px;" data-insp="daemon-kb">${(dKb / 1024).toFixed(2)} MB <span style="color:#64748b;font-weight:400;">(${dKb}K)</span></div>
            </div>
          </div>
          <div>
            <div style="font-size:9px;color:#64748b;letter-spacing:0.1em;margin-bottom:4px;">TOP PROCESSES (PHYSICAL RAM)</div>
            ${procRows}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding-top:2px;flex-wrap:wrap;">
            <button type="button" class="agy-insp-btn" data-insp="trim">🧹 Purge Antigravity</button>
            <button type="button" class="agy-insp-btn" data-insp="syspurge" title="Gửi tín hiệu Memory Pressure toàn máy + xả Disk Cache macOS (Touch ID)" style="background:rgba(245,158,11,0.14);border-color:rgba(245,158,11,0.42);color:#fde68a;">⚡ System Purge (Mac)</button>
            <button type="button" class="agy-insp-btn" data-insp="refresh" style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.14);">↻</button>
          </div>
        </div>
      `;
    };

    const loadProcs = (fresh = false) => {
      if (!base) {
        renderBody(window.__AGY_LAST_TELEM__ || {}, false);
        return;
      }
      fetch(`${base}/sys_processes${fresh ? '?fresh=1' : ''}`, { headers: authHeaders })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!box.isConnected) return;
          if (data && data.ok) renderBody(data, false);
          else renderBody(window.__AGY_LAST_TELEM__ || {}, false);
        })
        .catch(() => { if (box.isConnected) renderBody(window.__AGY_LAST_TELEM__ || {}, false); });
    };

    box.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target && e.target.closest ? e.target.closest('[data-insp]') : null;
      if (!btn) return;
      const act = btn.dataset.insp;
      if (act === 'close') {
        closeSystemInspector();
      } else if (act === 'refresh') {
        loadProcs(true);
      } else if (act === 'trim' || act === 'syspurge') {
        const isSys = act === 'syspurge';
        btn.disabled = true;
        btn.textContent = isSys ? 'Đang xả RAM toàn máy...' : 'Đang dọn...';
        const runPurge = typeof window.__AGY_PURGE_RAM__ === 'function'
          ? window.__AGY_PURGE_RAM__({ sys: isSys })
          : (base ? fetch(`${base}/trim_ram?deep=1${isSys ? '&sys=1' : ''}`, { method: 'POST', headers: authHeaders }).then((r) => (r.ok ? r.json() : null)) : Promise.resolve(null));
        runPurge
          .then(() => {
            if (!box.isConnected) return;
            loadProcs(true);
          })
          .finally(() => {
            if (btn.isConnected) {
              btn.disabled = false;
              btn.textContent = isSys ? '⚡ System Purge (Mac)' : '🧹 Purge Antigravity';
            }
          });
      }
    });

    renderBody(window.__AGY_LAST_TELEM__ || {}, true);
    mainBody.appendChild(box);
    loadProcs();

    const ac = new AbortController();
    window.__AGY_INSP_AC__ = ac;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeSystemInspector();
      }
    }, { capture: true, signal: ac.signal });
    setTimeout(() => {
      if (!window.__AGY_INSP_AC__) return;
      document.addEventListener('pointerdown', (e) => {
        if (!box.isConnected) return;
        if (box.contains(e.target) || telemEl.contains(e.target)) return;
        closeSystemInspector();
      }, { capture: true, signal: ac.signal });
    }, 0);
  }

  // ==================== P26: AUDIO V2 STAGE SFX ENGINE & J.A.R.V.I.S. VOICE CUES ====================
  function getSharedSfxBus() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!window.__AGY_SFX_CTX__ || window.__AGY_SFX_CTX__.state === 'closed') {
      const ctxA = new AC();
      const dry = ctxA.createGain(); dry.gain.value = 1.0;
      const wet = ctxA.createGain(); wet.gain.value = 0.34;
      const sr = ctxA.sampleRate || 44100;
      const irLen = Math.floor(sr * 0.65);
      const ir = ctxA.createBuffer(2, irLen, sr);
      const dec = Math.exp(-5.4 / irLen);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0, env = 0.50;
        for (let i = 0; i < irLen; i++) {
          lp = lp * 0.65 + (Math.random() * 2 - 1) * 0.35;
          d[i] = lp * env;
          env *= dec;
        }
      }
      const conv = ctxA.createConvolver(); conv.buffer = ir;
      const lpf = ctxA.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 7600;
      const master = ctxA.createGain(); master.gain.value = 0.42;
      dry.connect(lpf);
      dry.connect(conv);
      conv.connect(wet);
      wet.connect(lpf);
      lpf.connect(master).connect(ctxA.destination);

      const pBuf = ctxA.createBuffer(1, 16000, 16000);
      const pd = pBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
      for (let i = 0; i < pd.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048; b3 = 0.850 * b3 + w * 0.075;
        pd[i] = (b0 + b1 + b2 + b3 + w * 0.04) * 1.3;
      }
      window.__AGY_SFX_CTX__ = ctxA;
      window.__AGY_SFX_BUS__ = { ctx: ctxA, dry, pinkBuf: pBuf };
    }
    const bus = window.__AGY_SFX_BUS__;
    if (bus.ctx.state === 'suspended') bus.ctx.resume().catch(() => {});
    extendSfxIdle(4500);
    return bus;
  }

  function extendSfxIdle(ms = 4500) {
    const wantDue = Date.now() + Math.max(4500, Number(ms) || 4500);
    if (window.__AGY_SFX_IDLE_T__ && (window.__AGY_SFX_IDLE_DUE__ || 0) >= wantDue) return;
    if (window.__AGY_SFX_IDLE_T__) clearTimeout(window.__AGY_SFX_IDLE_T__);
    window.__AGY_SFX_IDLE_DUE__ = wantDue;
    window.__AGY_SFX_IDLE_T__ = setTimeout(() => {
      window.__AGY_SFX_IDLE_T__ = 0;
      window.__AGY_SFX_IDLE_DUE__ = 0;
      if (window.__AGY_BOOT_ACTIVE__) return;
      if (window.__AGY_SFX_CTX__) {
        try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
        window.__AGY_SFX_CTX__ = null;
        window.__AGY_SFX_BUS__ = null;
        window.__AGY_VOICE_CUE_CACHE__ = null;
      }
    }, Math.max(250, wantDue - Date.now()));
  }

  const JARVIS_CUE_MAP = {
    online: 'assets/jarvis-cue-online.m4a',
    done: 'assets/jarvis-cue-done.m4a'
  };

  function playViaHtmlAudio(mediaUrl, vol = 0.72, onOk, onErr) {
    try {
      const prev = window.__AGY_VOICE_HTML_AUDIO__;
      if (prev) {
        try { prev.pause(); prev.src = ''; } catch (e) {}
      }
      const a = new Audio(mediaUrl);
      a.volume = Math.max(0, Math.min(1, Number(vol) || 0.72));
      a.preload = 'auto';
      const cleanupEl = () => {
        if (window.__AGY_VOICE_HTML_AUDIO__ === a) window.__AGY_VOICE_HTML_AUDIO__ = null;
        a.onended = null;
        a.onerror = null;
      };
      a.onended = cleanupEl;
      a.onerror = () => {
        cleanupEl();
        if (typeof onErr === 'function') onErr();
      };
      window.__AGY_VOICE_HTML_AUDIO__ = a;
      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => { if (typeof onOk === 'function') onOk(); })
          .catch(() => { cleanupEl(); if (typeof onErr === 'function') onErr(); });
      } else if (typeof onOk === 'function') {
        onOk();
      }
      return true;
    } catch (e) {
      if (typeof onErr === 'function') onErr();
      return false;
    }
  }

  function playJarvisVoiceCue(cueKey) {
    const st = getState();
    if (!st.jarvisMode || st.masterMute || st.bootSfx === false || st.jarvisVoiceCues === false) return false;
    if (window.__AGY_BOOT_ACTIVE__) return false;
    if (cueKey !== 'done' && document.hidden) return false;
    const asset = JARVIS_CUE_MAP[cueKey];
    if (!asset || typeof resolveMediaUrl !== 'function') return false;
    const url = resolveMediaUrl(asset);
    if (!url) return false;

    const cooldownMs = cueKey === 'done' ? 3000 : 6000;
    const lastMap = window.__AGY_LAST_VOICE_CUE_MAP__ || (window.__AGY_LAST_VOICE_CUE_MAP__ = {});
    const inflight = window.__AGY_VOICE_INFLIGHT__ || (window.__AGY_VOICE_INFLIGHT__ = {});
    const now = Date.now();
    if ((now - (lastMap[cueKey] || 0)) < cooldownMs) return false;
    if ((now - (inflight[cueKey] || 0)) < 4000) return false;
    inflight[cueKey] = now;

    const markPlayed = () => {
      inflight[cueKey] = 0;
      lastMap[cueKey] = Date.now();
    };
    const clearInflight = () => {
      inflight[cueKey] = 0;
    };

    const bus = getSharedSfxBus();
    if (!bus) {
      return playViaHtmlAudio(url, 0.72, markPlayed, clearInflight);
    }
    const ac = bus.ctx;
    let settled = false;
    const fallbackHtml = () => {
      if (settled) return;
      settled = true;
      playViaHtmlAudio(url, 0.72, markPlayed, clearInflight);
    };

    const playBuf = (audioBuf) => {
      if (!audioBuf || ac.state === 'closed') {
        fallbackHtml();
        return;
      }
      const startWebAudio = () => {
        if (settled || ac.state !== 'running') return false;
        settled = true;
        extendSfxIdle(Math.ceil((audioBuf.duration || 2) * 1000) + 2200);
        const src = ac.createBufferSource();
        src.buffer = audioBuf;
        const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 175;
        const eq = ac.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 2450; eq.Q.value = 1.3; eq.gain.value = 3.0;
        const vg = ac.createGain(); vg.gain.value = 1.25;
        src.connect(hp).connect(eq).connect(vg).connect(bus.dry);
        src.start();
        markPlayed();
        return true;
      };
      if (ac.state === 'running') {
        startWebAudio();
        return;
      }
      const fbT = setTimeout(fallbackHtml, 350);
      ac.resume()
        .then(() => {
          clearTimeout(fbT);
          if (!startWebAudio()) fallbackHtml();
        })
        .catch(() => {
          clearTimeout(fbT);
          fallbackHtml();
        });
    };

    const cache = window.__AGY_VOICE_CUE_CACHE__ || (window.__AGY_VOICE_CUE_CACHE__ = {});
    if (cache[cueKey]) {
      playBuf(cache[cueKey]);
      return true;
    }

    const rawCache = window.__AGY_VOICE_RAW_CACHE__ || (window.__AGY_VOICE_RAW_CACHE__ = {});
    const decodeAndPlay = (rawArr) => {
      if (!rawArr || !rawArr.byteLength || ac.state === 'closed') {
        fallbackHtml();
        return Promise.resolve();
      }
      return ac.decodeAudioData(rawArr.slice(0))
        .then((decoded) => {
          if (!decoded) {
            fallbackHtml();
            return;
          }
          if (window.__AGY_VOICE_CUE_CACHE__) window.__AGY_VOICE_CUE_CACHE__[cueKey] = decoded;
          playBuf(decoded);
        })
        .catch(() => fallbackHtml());
    };

    if (rawCache[cueKey]) {
      decodeAndPlay(rawCache[cueKey]);
      return true;
    }

    const hdrs = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
    fetch(url, { headers: hdrs })
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((arr) => {
        if (!arr || !arr.byteLength) {
          fallbackHtml();
          return;
        }
        if (window.__AGY_VOICE_RAW_CACHE__) window.__AGY_VOICE_RAW_CACHE__[cueKey] = arr;
        return decodeAndPlay(arr);
      })
      .catch(() => fallbackHtml());
    return true;
  }

  function playStageSfx(kind, opts = {}) {
    const st = getState();
    if (st.masterMute || (!opts.force && st.bootSfx === false)) return false;
    try {
      const bus = getSharedSfxBus();
      if (!bus) return false;
      const ctxA = bus.ctx;
      const isJarvis = opts.jarvis !== undefined ? Boolean(opts.jarvis) : Boolean(st.jarvisMode);
      const fire = () => {
        if (ctxA.state !== 'running') return;
        const tBase = ctxA.currentTime;
        const makePan = (p) => {
          if (typeof ctxA.createStereoPanner === 'function' && p) {
            const sp = ctxA.createStereoPanner();
            sp.pan.value = Math.max(-0.8, Math.min(0.8, p));
            sp.connect(bus.dry);
            return sp;
          }
          return bus.dry;
        };
        const pluck = (freq, dur, vol, delay = 0, pan = 0) => {
          const sr = 16000;
          const len = Math.max(512, Math.floor(sr * Math.min(dur, 0.85)));
          const buf = ctxA.createBuffer(1, len, sr);
          const out = buf.getChannelData(0);
          const per = Math.max(6, Math.round(sr / freq));
          const ring = new Float32Array(per);
          for (let i = 0; i < per; i++) ring[i] = (Math.random() * 2 - 1) * Math.sin((i / per) * Math.PI);
          let idx = 0;
          for (let i = 0; i < len; i++) {
            const nxt = (idx + 1) % per;
            const s = (ring[idx] + ring[nxt]) * 0.495;
            out[i] = s; ring[idx] = s; idx = nxt;
          }
          const src = ctxA.createBufferSource(); src.buffer = buf;
          const g = ctxA.createGain();
          g.gain.setValueAtTime(vol, tBase + delay);
          g.gain.exponentialRampToValueAtTime(0.0004, tBase + delay + dur);
          src.connect(g).connect(makePan(pan));
          src.start(tBase + delay); src.stop(tBase + delay + dur + 0.02);
        };
        const drop = (f0, f1, dur, vol, delay = 0, pan = 0) => {
          const o = ctxA.createOscillator(), g = ctxA.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f0, tBase + delay);
          o.frequency.exponentialRampToValueAtTime(f1, tBase + delay + dur * 0.82);
          g.gain.setValueAtTime(0.0002, tBase + delay);
          g.gain.linearRampToValueAtTime(vol, tBase + delay + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0002, tBase + delay + dur);
          o.connect(g).connect(makePan(pan));
          o.start(tBase + delay); o.stop(tBase + delay + dur + 0.02);
        };
        const whoosh = (f0, f1, dur, vol, delay = 0, q = 3.2) => {
          const src = ctxA.createBufferSource(); src.buffer = bus.pinkBuf;
          const bp = ctxA.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q;
          bp.frequency.setValueAtTime(f0, tBase + delay);
          bp.frequency.exponentialRampToValueAtTime(f1, tBase + delay + dur * 0.85);
          const g = ctxA.createGain();
          g.gain.setValueAtTime(0.0002, tBase + delay);
          g.gain.linearRampToValueAtTime(vol, tBase + delay + dur * 0.34);
          g.gain.exponentialRampToValueAtTime(0.0002, tBase + delay + dur);
          src.connect(bp).connect(g).connect(bus.dry);
          src.start(tBase + delay); src.stop(tBase + delay + dur + 0.04);
        };
        const glass = (freq, dur, vol, delay = 0, pan = 0) => {
          [1, 2.756].forEach((rt, idx) => {
            const o = ctxA.createOscillator(), g = ctxA.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(freq * rt, tBase + delay);
            const v = vol * (idx === 0 ? 1 : 0.22);
            g.gain.setValueAtTime(0.0002, tBase + delay);
            g.gain.linearRampToValueAtTime(v, tBase + delay + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0002, tBase + delay + dur * (idx === 0 ? 1 : 0.52));
            o.connect(g).connect(makePan(pan));
            o.start(tBase + delay); o.stop(tBase + delay + dur + 0.02);
          });
        };
        const click = (freq = 2800, vol = 0.09, delay = 0) => {
          const o = ctxA.createOscillator(), g = ctxA.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(freq, tBase + delay);
          o.frequency.exponentialRampToValueAtTime(freq * 0.35, tBase + delay + 0.022);
          g.gain.setValueAtTime(0.0002, tBase + delay);
          g.gain.linearRampToValueAtTime(vol, tBase + delay + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0002, tBase + delay + 0.028);
          o.connect(g).connect(bus.dry);
          o.start(tBase + delay); o.stop(tBase + delay + 0.035);
        };

        if (kind === 'task_start') {
          if (isJarvis) {
            whoosh(460, 2100, 0.24, 0.14, 0, 3.6);
            glass(880, 0.26, 0.075, 0.04, 0.12);
          } else {
            pluck(392.00, 0.72, 0.16, 0, -0.15);
            drop(920, 1460, 0.11, 0.11, 0.05, 0.18);
          }
        } else if (kind === 'task_done') {
          if (isJarvis) {
            whoosh(340, 1720, 0.34, 0.11, 0, 2.8);
            glass(587.33, 0.56, 0.09, 0.03, -0.2);
            glass(880.00, 0.64, 0.09, 0.11, 0.12);
            glass(1174.66, 0.78, 0.08, 0.20, 0.28);
          } else {
            pluck(523.25, 1.05, 0.15, 0, -0.24);
            pluck(659.25, 1.05, 0.14, 0.08, 0.06);
            pluck(783.99, 1.15, 0.14, 0.16, 0.28);
            drop(1180, 1740, 0.13, 0.11, 0.24, 0);
          }
        } else if (kind === 'mode_on') {
          whoosh(220, 2200, 0.42, 0.17, 0, 3.4);
          click(3100, 0.09, 0.06);
          glass(783.99, 0.55, 0.09, 0.12, -0.15);
          glass(1174.66, 0.65, 0.08, 0.20, 0.20);
        } else if (kind === 'mode_off') {
          whoosh(1600, 320, 0.32, 0.13, 0, 2.6);
          pluck(523.25, 0.85, 0.14, 0.06, -0.15);
          pluck(392.00, 0.95, 0.13, 0.15, 0.15);
        } else if (kind === 'skin') {
          if (isJarvis) {
            click(3400, 0.09, 0);
            glass(1046.5, 0.26, 0.07, 0.02, 0.1);
          } else {
            drop(820, 1340, 0.10, 0.12, 0, 0);
          }
        } else if (kind === 'pet_happy') {
          if (isJarvis) {
            glass(987.77, 0.28, 0.08, 0, -0.14);
            glass(1318.5, 0.36, 0.08, 0.07, 0.16);
          } else {
            drop(660, 1220, 0.11, 0.14, 0, -0.12);
            pluck(587.33, 0.65, 0.14, 0.04, 0.14);
          }
        } else if (kind === 'pet_spin') {
          if (isJarvis) {
            whoosh(520, 2400, 0.28, 0.13, 0, 4.0);
            glass(1174.66, 0.32, 0.08, 0.10, 0);
          } else {
            pluck(587.33, 0.55, 0.12, 0, -0.2);
            pluck(783.99, 0.60, 0.12, 0.06, 0);
            pluck(1046.5, 0.72, 0.12, 0.12, 0.22);
          }
        } else if (kind === 'pet_sleep') {
          if (isJarvis) {
            glass(659.25, 0.45, 0.07, 0, 0);
            whoosh(900, 240, 0.28, 0.09, 0.02, 2.2);
          } else {
            drop(960, 520, 0.16, 0.11, 0, 0);
          }
        } else if (kind === 'pet_wake') {
          if (isJarvis) {
            click(2600, 0.08, 0);
            glass(880.0, 0.35, 0.08, 0.04, 0);
          } else {
            drop(580, 1080, 0.13, 0.12, 0, 0);
          }
        }
      };
      if (ctxA.state === 'running') fire();
      else ctxA.resume().then(fire).catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  }

  function cleanupAll() {
    closeSystemInspector();
    window.__AGY_TOGGLE_POMO__ = null;
    if (window.__AGY_SFX_IDLE_T__) {
      clearTimeout(window.__AGY_SFX_IDLE_T__);
      window.__AGY_SFX_IDLE_T__ = 0;
    }
    window.__AGY_SFX_IDLE_DUE__ = 0;
    window.__AGY_VOICE_INFLIGHT__ = null;
    if (window.__AGY_VOICE_HTML_AUDIO__) {
      try { window.__AGY_VOICE_HTML_AUDIO__.pause(); window.__AGY_VOICE_HTML_AUDIO__.src = ''; } catch (e) {}
      window.__AGY_VOICE_HTML_AUDIO__ = null;
    }
    if (window.__AGY_SFX_CTX__) {
      try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
      window.__AGY_SFX_CTX__ = null;
    }
    window.__AGY_SFX_BUS__ = null;
    window.__AGY_VOICE_CUE_CACHE__ = null;
    if (window.__AGY_AMBIENT_AUDIO__) {
      try { window.__AGY_AMBIENT_AUDIO__.stopNow(); } catch (e) {}
      window.__AGY_AMBIENT_AUDIO__ = null;
    }
    if (window.__AGY_AUDIO_AC__) {
      try { window.__AGY_AUDIO_AC__.abort(); } catch (e) {}
      window.__AGY_AUDIO_AC__ = null;
    }
    if (window.__AGY_POMO_TIMER__) {
      clearInterval(window.__AGY_POMO_TIMER__);
      window.__AGY_POMO_TIMER__ = 0;
    }
  }

  return {
    syncAmbientAudio,
    setAmbientSound,
    cycleAmbientSound,
    openSystemInspector,
    closeSystemInspector,
    playStageSfx,
    playJarvisVoiceCue,
    cleanupAll
  };
};
