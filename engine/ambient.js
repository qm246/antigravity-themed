window.__AGY_LAZY_AMBIENT__ = function(ctx) {
  const { getState, applyTheme, escapeHtml, showQuickToast } = ctx;

  const INSPECTOR_ID = 'agy-sys-inspector';
  const CLOCK_ID = 'agy-ambient-clock';
  const POMO_STORE_KEY = 'agy_pomo_state_v1';
  const POMO_PRESETS = { '25/5': [25, 5], '50/10': [50, 10], '15/3': [15, 3] };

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

  // ==================== POMODORO FOCUS TIMER ====================
  function fmtMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function readPomo() {
    if (window.__AGY_POMO__) return window.__AGY_POMO__;
    try {
      const raw = sessionStorage.getItem(POMO_STORE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          window.__AGY_POMO__ = p;
          return p;
        }
      }
    } catch (e) {}
    const [fm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
    const init = { active: false, paused: false, phase: 'focus', totalSec: fm * 60, remSec: fm * 60, endAt: 0, doneCount: 0 };
    window.__AGY_POMO__ = init;
    return init;
  }

  function savePomo(ps) {
    window.__AGY_POMO__ = ps;
    try { sessionStorage.setItem(POMO_STORE_KEY, JSON.stringify(ps)); } catch (e) {}
  }

  function updateClockPomoSub() {
    const clk = document.getElementById(CLOCK_ID);
    if (!clk) return;
    let sub = clk.querySelector('.agy-clk-pomo');
    const ps = readPomo();
    if (!ps.active) {
      if (sub) sub.remove();
      return;
    }
    if (!sub) {
      sub = document.createElement('div');
      sub.className = 'agy-clk-pomo';
      clk.appendChild(sub);
    }
    const lbl = ps.phase === 'focus' ? 'FOCUS' : 'BREAK';
    sub.textContent = `${lbl} · ${fmtMMSS(ps.remSec)}${ps.paused ? ' (PAUSED)' : ''}`;
  }

  function syncPomoInterval() {
    const ps = readPomo();
    if (ps.active && !ps.paused) {
      if (!window.__AGY_POMO_TIMER__) {
        window.__AGY_POMO_TIMER__ = setInterval(tickPomo, 1000);
      }
    } else if (window.__AGY_POMO_TIMER__) {
      clearInterval(window.__AGY_POMO_TIMER__);
      window.__AGY_POMO_TIMER__ = 0;
    }
  }

  function tickPomo() {
    const ps = readPomo();
    if (!ps.active || ps.paused) { syncPomoInterval(); return; }
    const rem = Math.max(0, Math.round((ps.endAt - Date.now()) / 1000));
    ps.remSec = rem;
    if (rem <= 0) {
      if (typeof window.__AGY_SFX__ === 'function') window.__AGY_SFX__('task_done', { force: true });
      if (typeof window.__AGY_JARVIS_VOICE_CUE__ === 'function') window.__AGY_JARVIS_VOICE_CUE__('pomo');
      const [fm, bm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
      if (ps.phase === 'focus') {
        ps.doneCount = (ps.doneCount || 0) + 1;
        ps.phase = 'break';
        ps.totalSec = bm * 60;
        ps.remSec = bm * 60;
        if (typeof showQuickToast === 'function') showQuickToast(`✓ Xong phiên Focus ${fm}p! Nghỉ ${bm}p ☕ (bấm ⏱ để tiếp tục)`);
      } else {
        ps.phase = 'focus';
        ps.totalSec = fm * 60;
        ps.remSec = fm * 60;
        if (typeof showQuickToast === 'function') showQuickToast(`⚡ Hết giờ nghỉ! Sẵn sàng phiên Focus ${fm}p mới`);
      }
      ps.paused = true;
      ps.endAt = 0;
      savePomo(ps);
      syncPomoInterval();
    } else {
      savePomo(ps);
    }
    if (typeof window.__AGY_UPDATE_MICRO_HUD__ === 'function') window.__AGY_UPDATE_MICRO_HUD__(false);
    updateClockPomoSub();
  }

  function togglePomo() {
    const ps = readPomo();
    const [fm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
    if (!ps.active) {
      ps.active = true;
      ps.paused = false;
      ps.phase = 'focus';
      ps.totalSec = fm * 60;
      ps.remSec = fm * 60;
      ps.endAt = Date.now() + ps.remSec * 1000;
      if (typeof showQuickToast === 'function') showQuickToast(`⏱ Bắt đầu phiên Focus ${fm} phút`);
    } else if (ps.paused) {
      ps.paused = false;
      ps.endAt = Date.now() + Math.max(1, ps.remSec) * 1000;
      if (typeof showQuickToast === 'function') showQuickToast(`▶ Tiếp tục ${ps.phase === 'focus' ? 'Focus' : 'Nghỉ'} (${fmtMMSS(ps.remSec)})`);
    } else {
      ps.remSec = Math.max(1, Math.round((ps.endAt - Date.now()) / 1000));
      ps.paused = true;
      ps.endAt = 0;
      if (typeof showQuickToast === 'function') showQuickToast(`⏸ Tạm dừng Pomodoro (${fmtMMSS(ps.remSec)})`);
    }
    savePomo(ps);
    syncPomoInterval();
    if (typeof window.__AGY_UPDATE_MICRO_HUD__ === 'function') window.__AGY_UPDATE_MICRO_HUD__(true);
    updateClockPomoSub();
    return ps;
  }

  function resetPomo(silent = false) {
    const [fm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
    const ps = { active: false, paused: false, phase: 'focus', totalSec: fm * 60, remSec: fm * 60, endAt: 0, doneCount: readPomo().doneCount || 0 };
    savePomo(ps);
    syncPomoInterval();
    if (typeof window.__AGY_UPDATE_MICRO_HUD__ === 'function') window.__AGY_UPDATE_MICRO_HUD__(true);
    updateClockPomoSub();
    if (!silent && typeof showQuickToast === 'function') showQuickToast(`↺ Đã đặt lại Pomodoro (${fm}p)`);
    return ps;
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
            <button type="button" class="agy-insp-btn" data-insp="trim">🧹 Purge V8 + Daemon</button>
            <button type="button" class="agy-insp-btn" data-insp="syspurge" title="Xả Inactive File Cache toàn máy macOS (hiện hộp thoại Touch ID / mật khẩu macOS)" style="background:rgba(245,158,11,0.14);border-color:rgba(245,158,11,0.42);color:#fde68a;">⚡ System Purge (Mac)</button>
            <button type="button" class="agy-insp-btn" data-insp="refresh" style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.14);">↻</button>
          </div>
        </div>
      `;
    };

    const loadProcs = () => {
      if (!base) {
        renderBody(window.__AGY_LAST_TELEM__ || {}, false);
        return;
      }
      fetch(`${base}/sys_processes`, { headers: authHeaders })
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
        loadProcs();
      } else if (act === 'trim' || act === 'syspurge') {
        const isSys = act === 'syspurge';
        btn.disabled = true;
        btn.textContent = isSys ? 'Chờ Touch ID...' : 'Đang dọn...';
        const runPurge = typeof window.__AGY_PURGE_RAM__ === 'function'
          ? window.__AGY_PURGE_RAM__({ sys: isSys })
          : (base ? fetch(`${base}/trim_ram?deep=1${isSys ? '&sys=1' : ''}`, { method: 'POST', headers: authHeaders }).then((r) => (r.ok ? r.json() : null)) : Promise.resolve(null));
        runPurge
          .then(() => {
            if (!box.isConnected) return;
            loadProcs();
          })
          .catch(() => {
            if (btn.isConnected) {
              btn.disabled = false;
              btn.textContent = isSys ? '⚡ System Purge (Mac)' : '🧹 Purge V8 + Daemon';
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

  function cleanupAll() {
    closeSystemInspector();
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
    readPomo,
    togglePomo,
    resetPomo,
    syncPomoInterval,
    updateClockPomoSub,
    openSystemInspector,
    closeSystemInspector,
    cleanupAll
  };
};
