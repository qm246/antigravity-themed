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

  const PET_LINES_NORMAL = [
    'Gâu~ Yuki canh khung chat nè! ✦',
    'Vẫy đuôi cổ vũ Minh nè!',
    'Cố lên Minh! Săn flag thôi ★',
    'M1 Pro đang mát rượi ~',
    'Click đúp để Yuki xoay 360°!',
    'Chuột phải để Yuki đi ngủ Zzz',
    'Gâu gâu~ Nghỉ uống nước nha!',
  ];
  const PET_LINES_JARVIS = [
    'SOLARIS NEURAL CORE NOMINAL, SIR.',
    'SYNAPTIC MATRICES AT 100% OUTPUT.',
    'STANDING BY FOR COMMANDS, SIR.',
    'METAL WEBGL2 · JW-4C LOCKED.',
    'AETHER TELEMETRY CALIBRATED.',
    'DBL-CLICK: GYRO OVERDRIVE.',
    'RIGHT-CLICK: LOW-POWER STANDBY.',
  ];

  function removeComposerPet() {
    if (window.__AGY_PET_AC__) {
      try { window.__AGY_PET_AC__.abort(); } catch (e) {}
      window.__AGY_PET_AC__ = null;
    }
    ['__AGY_PET_BUBBLE_T__', '__AGY_PET_ANIM_T__', '__AGY_PET_DONE_T__'].forEach((k) => {
      if (window[k]) { clearTimeout(window[k]); window[k] = 0; }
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

  function notifyPetTaskDone(durMs = 1500) {
    const pet = document.getElementById(PET_ID);
    if (!pet || pet.dataset.agyPetSleep === '1') return;
    const isJ = Boolean(getState().jarvisMode);
    const isLongTask = durMs >= 3500;
    pet.classList.remove('agy-pet-happy', 'agy-pet-done');
    pet.dataset.agyPetMood = isLongTask ? 'celebrate' : 'happy';
    requestAnimationFrame(() => {
      if (pet && pet.isConnected) pet.classList.add('agy-pet-happy', 'agy-pet-done');
    });
    spawnPetSpark(pet, isJ ? (isLongTask ? '◈✦◈' : '◈') : (isLongTask ? '✦ ★ ✦' : '✦'));
    showPetBubble(pet, isJ ? (isLongTask ? 'MISSION COMPLETE · 100% ✓' : 'TASK VERIFIED · ✓') : (isLongTask ? 'Giỏi quá! Xong tác vụ dài rồi! ★' : 'Xong rồi nè! ✓'), 2400);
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
    if (!pet || pet.dataset.agyPetSleep === '1') return;
    if (pet.dataset.agyPetMood === 'celebrate' || pet.dataset.agyPetMood === 'happy') return;
    if (isThinking) {
      if (pet.dataset.agyPetMood !== 'thinking') pet.dataset.agyPetMood = 'thinking';
      return;
    }
    const h = new Date().getHours();
    const isLateNight = (h >= 23 || h < 5);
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
    const comp = shell.querySelector('.surface-composer');
    if (!comp) return;
    if (document.documentElement && document.documentElement.dataset.agyPet !== '1') {
      document.documentElement.dataset.agyPet = '1';
    }
    let pet = document.getElementById(PET_ID);
    if (pet && pet.parentElement === comp) return;
    if (pet) pet.remove();
    if (window.__AGY_PET_AC__) {
      try { window.__AGY_PET_AC__.abort(); } catch (e) {}
      window.__AGY_PET_AC__ = null;
    }

    pet = document.createElement('div');
    pet.id = PET_ID;
    pet.setAttribute('role', 'button');
    pet.setAttribute('tabindex', '0');
    pet.title = 'Click để nựng · Click đúp nhào lộn · Chuột phải ngủ/tỉnh · Kéo ngang đổi vị trí';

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
          <g class="agy-cat-ear-l">
            <path d="M17 19 L14 7.5 L24.5 13.5 Z" fill="#cf7f32" stroke="rgba(255,237,213,0.35)" stroke-width="0.9" stroke-linejoin="round"/>
            <path d="M17.8 17 L16 10.6 L21.8 14 Z" fill="#ffedd5"/>
          </g>
          <path d="M47 19 L50 7.5 L39.5 13.5 Z" fill="#cf7f32" stroke="rgba(255,237,213,0.35)" stroke-width="0.9" stroke-linejoin="round"/>
          <path d="M46.2 17 L48 10.6 L42.2 14 Z" fill="#ffedd5"/>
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
          <ellipse cx="22.5" cy="48.2" rx="4.8" ry="3.2" fill="#fff7eb" stroke="rgba(168,92,29,0.28)" stroke-width="0.9"/>
          <ellipse cx="41.5" cy="48.2" rx="4.8" ry="3.2" fill="#fff7eb" stroke="rgba(168,92,29,0.28)" stroke-width="0.9"/>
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
        <g class="agy-drone-frame">
          <ellipse class="agy-drone-gimbal" cx="32" cy="25" rx="24.5" ry="11.5" transform="rotate(-16 32 25)" stroke="rgba(226,232,240,0.68)" stroke-width="1.35" stroke-dasharray="28 10 18 10"/>
          <ellipse class="agy-drone-ring" cx="32" cy="25" rx="19.5" ry="11.5" transform="rotate(28 32 25)" stroke="var(--agy-j-accent, #00e5ff)" stroke-width="1.3" stroke-dasharray="18 7 8 7" opacity="0.92"/>
          <ellipse class="agy-drone-ring-b" cx="32" cy="25" rx="17.5" ry="9.5" transform="rotate(-48 32 25)" stroke="var(--agy-j-sec, #ffb800)" stroke-width="1.15" stroke-dasharray="15 6" opacity="0.82"/>
          <ellipse class="agy-drone-ring-c" cx="32" cy="25" rx="14.5" ry="14.5" stroke="rgba(254,240,138,0.52)" stroke-width="0.95" stroke-dasharray="6 5"/>
          <circle class="agy-drone-pip" cx="55.5" cy="18.2" r="2.1" fill="#ffffff"/>
          <circle class="agy-drone-pip" cx="9.2" cy="31.5" r="1.8" fill="var(--agy-j-accent, #00e5ff)"/>
          <g class="agy-drone-core">
            <circle class="agy-drone-optic" cx="32" cy="25" r="11.2" fill="url(#agySolarisCore)"/>
            <circle cx="32" cy="25" r="4.2" fill="#ffffff" opacity="0.92"/>
          </g>
          <ellipse class="agy-drone-thrust" cx="32" cy="46.5" rx="12" ry="2.2" fill="var(--agy-j-accent, #00e5ff)" opacity="0.28"/>
        </g>
      </svg>
    `;

    const ac = new AbortController();
    window.__AGY_PET_AC__ = ac;
    let dragActive = false;
    let movedPx = 0;
    let startX = 0;
    let startRight = savedRight;
    let rapidCount = 0;
    let lastTapTs = 0;
    let lineIdx = Math.floor(Math.random() * PET_LINES_NORMAL.length);

    pet.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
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
      const now = Date.now();
      if (now - lastTapTs < 1400) rapidCount += 1;
      else rapidCount = 1;
      lastTapTs = now;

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
      if (rapidCount >= 3) {
        rapidCount = 0;
        spawnPetSpark(pet, isJ ? '◈✦◈' : '♥ ✦ ♥');
        showPetBubble(pet, isJ ? 'OVERCLOCKING AFFECTION, SIR!' : 'Purrrr!! Thích quá đi ✦', 2300);
      } else {
        spawnPetSpark(pet, isJ ? '◈' : '✦');
        const pool = isJ ? PET_LINES_JARVIS : PET_LINES_NORMAL;
        const line = pool[lineIdx % pool.length];
        lineIdx += 1;
        showPetBubble(pet, line, 2100);
      }
    }, { signal: ac.signal });

    pet.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (pet.dataset.agyPetSleep === '1') return;
      const isJ = Boolean(getState().jarvisMode);
      pet.classList.remove('agy-pet-happy', 'agy-pet-spin');
      void pet.offsetWidth;
      pet.classList.add('agy-pet-spin');
      playStageSfx('pet_spin');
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
      const isJ = Boolean(getState().jarvisMode);
      const sleeping = pet.dataset.agyPetSleep === '1';
      if (sleeping) {
        delete pet.dataset.agyPetSleep;
        try { localStorage.removeItem(PET_SLEEP_KEY); } catch (err) {}
        playStageSfx('pet_wake');
        showPetBubble(pet, isJ ? 'SYSTEM RESUMED.' : 'Tỉnh giấc rồi! ✦', 1800);
      } else {
        pet.dataset.agyPetSleep = '1';
        try { localStorage.setItem(PET_SLEEP_KEY, '1'); } catch (err) {}
        playStageSfx('pet_sleep');
        showPetBubble(pet, isJ ? 'STANDBY MODE ENGAGED.' : 'Ngủ xíu nha... Zzz', 1800);
      }
    }, { signal: ac.signal });

    comp.appendChild(pet);
  }

  return { syncComposerPet, removeComposerPet, notifyPetTaskDone, syncPetMood };
};
