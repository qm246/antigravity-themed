window.__AGY_LAZY_READER__ = function(ctx) {
  const {
    THEMES,
    BOOT_ASSETS,
    DEFAULT_THEME_KEY,
    resolveUiTheme,
    getState,
    findActiveShell,
    resolveMediaUrl,
    sanitizeCssUrl,
    escapeHtml,
    showQuickToast,
    applyTheme,
    cycleNextScene,
    openCustomThemeModal,
    getMediaLibrary,
    deriveMediaName,
    isSameMediaUrl,
    canonicalMediaKey,
    extractProfileSnapshot,
  } = ctx;

  const STYLE_ID = 'agy-reader-styles';
  const MAP_ID = 'agy-conv-map';
  const TIP_ID = 'agy-conv-map-tip';
  const PROG_ID = 'agy-read-progress';
  const AURORA_ID = 'agy-aurora-bar';
  const SCROLL_PILL_ID = 'agy-scroll-pill';
  const FILMSTRIP_ID = 'agy-filmstrip-bar';
  const PET_ID = 'agy-composer-pet';
  const SCRATCH_ID = 'agy-scratch-drawer';
  const RADIAL_ID = 'agy-radial-menu';
  const HORIZON_ID = 'agy-horizon-glow';
  const EDGE_TOP_ID = 'agy-edge-top';
  const EDGE_BOT_ID = 'agy-edge-bot';
  const CLOCK_ID = 'agy-ambient-clock';
  const RETICLES_ID = 'agy-home-reticles';
  const INSPECTOR_ID = 'agy-sys-inspector';
  const HUD_ID = 'agy-micro-hud';
  const LB_ID = 'agy-img-lightbox';
  const FINDER_ID = 'agy-chat-finder';
  const WIDE_ID = 'agy-wide-inspector';
  const PIN_STORE_KEY = 'agy_conv_pins_v1';
  const POMO_STORE_KEY = 'agy_pomo_v1';
  const PET_POS_KEY = 'agy_pet_right_v1';
  const PET_SLEEP_KEY = 'agy_pet_sleep_v1';
  const SCRATCH_STORE_KEY = 'agy_scratch_v1';

  ['__AGY_READER_AC__', '__AGY_CRAFT_AC__', '__AGY_V10_AC__', '__AGY_AUDIO_AC__', '__AGY_CLOCK_VIS_AC__', '__AGY_INSP_AC__', '__AGY_PARALLAX_AC__', '__AGY_SPEC_AC__', '__AGY_FILMSTRIP_AC__', '__AGY_PET_AC__', '__AGY_SCRATCH_AC__', '__AGY_RADIAL_AC__'].forEach((k) => {
    if (window[k]) {
      try { window[k].abort(); } catch (e) {}
      window[k] = null;
    }
  });
  ['__AGY_PARALLAX_RAF__', '__AGY_CODE_SLICE_RAF__', '__AGY_SPEC_RAF__'].forEach((k) => {
    if (window[k]) {
      cancelAnimationFrame(window[k]);
      window[k] = 0;
    }
  });
  ['__AGY_CLOCK_TIMER__', '__AGY_TELEM_TIMER__', '__AGY_POMO_TIMER__', '__AGY_AURORA_DONE_T__', '__AGY_SFX_IDLE_T__', '__AGY_PET_BUBBLE_T__', '__AGY_PET_ANIM_T__', '__AGY_PET_DONE_T__'].forEach((k) => {
    if (window[k]) {
      clearTimeout(window[k]);
      clearInterval(window[k]);
      window[k] = 0;
    }
  });
  if (window.__AGY_SFX_CTX__) {
    try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
    window.__AGY_SFX_CTX__ = null;
  }
  if (window.__AGY_TURN_IO__) {
    try { window.__AGY_TURN_IO__.disconnect(); } catch (e) {}
    window.__AGY_TURN_IO__ = null;
  }
  if (window.__AGY_AMBIENT_AUDIO__) {
    try { window.__AGY_AMBIENT_AUDIO__.stopNow(); } catch (e) {}
    window.__AGY_AMBIENT_AUDIO__ = null;
  }
  window.__AGY_READER_CALM_BOUND__ = false;
  window.__AGY_CRAFT_SCROLLER__ = null;
  window.__AGY_SIDEBAR_SCROLLER__ = null;
  window.__AGY_MAIN_BODY__ = null;
  window.__AGY_GREET_EL__ = null;
  window.__AGY_SPEC_EL__ = null;
  window.__AGY_ACTIVE_TURN_IDX__ = -1;
  window.__AGY_ACTIVE_PATH__ = '';
  window.__AGY_ACTIVE_ROW__ = null;
  window.__AGY_MAP_SIG__ = '';
  window.__AGY_MAP_FAST__ = '';
  window.__AGY_HUD_SIG__ = '';
  window.__AGY_CLOCK_SIG__ = '';
  window.__AGY_TELEM_SIG__ = '';
  window.__AGY_LAST_MSG_CNT__ = -1;
  [STYLE_ID, LB_ID, FINDER_ID, WIDE_ID, AURORA_ID, SCROLL_PILL_ID, FILMSTRIP_ID, PET_ID, SCRATCH_ID, RADIAL_ID, HORIZON_ID, EDGE_TOP_ID, EDGE_BOT_ID, CLOCK_ID, RETICLES_ID, INSPECTOR_ID, HUD_ID].forEach((id) => {
    const n = document.getElementById(id);
    if (n) n.remove();
  });

  const LANG_SHORT = {
    python: 'PY', py: 'PY',
    javascript: 'JS', js: 'JS', jsx: 'JSX',
    typescript: 'TS', ts: 'TS', tsx: 'TSX',
    bash: 'SH', sh: 'SH', zsh: 'ZSH', shell: 'SH', console: 'SH',
    rust: 'RS', rs: 'RS',
    cpp: 'C++', 'c++': 'C++', c: 'C',
    sql: 'SQL', json: 'JSON', yaml: 'YAML', yml: 'YAML',
    html: 'HTML', xml: 'XML', css: 'CSS', http: 'HTTP',
    go: 'GO', java: 'JAVA', php: 'PHP', ruby: 'RB', diff: 'DIFF', md: 'MD', markdown: 'MD',
  };

  function getActiveAccent() {
    const st = getState();
    const baseTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const uiTh = resolveUiTheme(baseTh, st);
    return { accent: uiTh.primary || '#94a3b8' };
  }

  function ensureStyles(_accent, craftOn) {
    const root = document.documentElement;
    if (root) {
      if (craftOn) {
        if (root.dataset.agyCraft !== '1') root.dataset.agyCraft = '1';
      } else if (root.dataset.agyCraft) {
        delete root.dataset.agyCraft;
      }
    }
    const baseMedia = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!baseMedia) return;
    const baseLink = document.getElementById('antigravity-custom-theme-base-css');
    const verMatch = baseLink ? String(baseLink.getAttribute('href') || '').match(/[?&]v=([^&]+)/) : null;
    const qs = verMatch ? `?v=${verMatch[1]}` : '';
    const wantHref = `${baseMedia}/engine/reader.css${qs}`;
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
  function updateFadeAttr(el) {
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll < 24) {
      delete el.dataset.agyFade;
      return;
    }
    const topClip = el.scrollTop > 8;
    const botClip = (maxScroll - el.scrollTop) > 10;
    if (topClip && botClip) el.dataset.agyFade = 'both';
    else if (topClip) el.dataset.agyFade = 'top';
    else if (botClip) el.dataset.agyFade = 'bot';
    else delete el.dataset.agyFade;
  }

  function flashElement(target) {
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('agy-jump-flash');
    void target.offsetWidth;
    target.classList.add('agy-jump-flash');
  }

  function syncActiveMapDot(shell) {
    const rail = document.getElementById(MAP_ID);
    if (!rail || !shell) return;
    const msgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    if (!msgs.length) return;
    const anchorY = window.innerHeight * 0.34;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < msgs.length; i++) {
      const r = msgs[i].getBoundingClientRect();
      if (r.height === 0 && r.width === 0) continue;
      const dist = r.top <= anchorY ? (anchorY - r.top) : (r.top - anchorY + 1200);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    if (window.__AGY_ACTIVE_TURN_IDX__ === bestIdx && rail.querySelector('.agy-map-active')) return;
    window.__AGY_ACTIVE_TURN_IDX__ = bestIdx;
    rail.querySelectorAll('.agy-map-dot').forEach((dot) => {
      dot.classList.toggle('agy-map-active', parseInt(dot.dataset.mIdx || '-1', 10) === bestIdx);
    });
  }

  function syncActiveSidebarRow(shell) {
    const curPath = (location.pathname || '').replace(/\/+$/, '');
    if (!curPath || curPath === '/') return;
    if (window.__AGY_ACTIVE_PATH__ === curPath && window.__AGY_ACTIVE_ROW__ && window.__AGY_ACTIVE_ROW__.isConnected) return;
    let found = null;
    shell.querySelectorAll('.bg-sidebar [data-testid="conversation-row-sidebar"]').forEach((row) => {
      const a = row.querySelector('a[href]') || row.closest('a[href]');
      const href = a ? (a.getAttribute('href') || '').split('?')[0].replace(/\/+$/, '') : '';
      const isCur = Boolean(href && href === curPath);
      if (isCur) {
        row.dataset.agyActiveConv = '1';
        found = row;
      } else if (row.dataset.agyActiveConv) {
        delete row.dataset.agyActiveConv;
      }
    });
    window.__AGY_ACTIVE_PATH__ = curPath;
    window.__AGY_ACTIVE_ROW__ = found;
  }

  function syncZoomableImages(shell) {
    const imgs = shell.querySelectorAll('[data-testid="agent-response"] img:not([data-agy-img-chk]), [data-testid="user-message"] img:not([data-agy-img-chk]), [data-side-panel-body="true"] img:not([data-agy-img-chk])');
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      if (!img.complete) continue;
      let big = img.naturalWidth >= 140 && img.naturalHeight >= 90;
      if (!big && img.naturalWidth === 0) {
        const r = img.getBoundingClientRect();
        big = r.width >= 120 && r.height >= 80;
      }
      if (big) img.dataset.agyZoomable = '1';
      else if (img.dataset.agyZoomable) delete img.dataset.agyZoomable;
      img.dataset.agyImgChk = '1';
    }
  }

  function tableToMatrix(tbl) {
    const rows = [];
    tbl.querySelectorAll('tr').forEach((tr) => {
      const cells = Array.from(tr.children)
        .filter((c) => c.tagName === 'TH' || c.tagName === 'TD')
        .map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim());
      if (cells.length) rows.push(cells);
    });
    return rows;
  }

  function tableToMarkdown(tbl) {
    const rows = tableToMatrix(tbl);
    if (!rows.length) return '';
    const cols = Math.max(...rows.map((r) => r.length));
    const pad = (r) => Array.from({ length: cols }, (_, i) => (r[i] || '').replace(/\|/g, '\\|'));
    const header = pad(rows[0]);
    const sep = Array.from({ length: cols }, () => '---');
    const body = rows.slice(1).map(pad);
    return [
      `| ${header.join(' | ')} |`,
      `| ${sep.join(' | ')} |`,
      ...body.map((r) => `| ${r.join(' | ')} |`),
    ].join('\n');
  }

  function tableToCsv(tbl) {
    const rows = tableToMatrix(tbl);
    return rows.map((r) => r.map((cell) => {
      const s = String(cell || '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(',')).join('\n');
  }

  function openWideInspector(kind, sourceEl, metaLabel) {
    const prev = document.getElementById(WIDE_ID);
    if (prev) prev.remove();
    const { accent } = getActiveAccent();

    const wrap = document.createElement('div');
    wrap.id = WIDE_ID;
    const box = document.createElement('div');
    box.className = 'agy-wide-box';

    const hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 16px;border-bottom:1px solid rgba(255,255,255,0.09);background:rgba(12,16,26,0.72);';
    const title = document.createElement('div');
    title.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:#f8fafc;';
    title.innerHTML = `<span style="color:${accent};">⤢</span><span>${escapeHtml(metaLabel || (kind === 'table' ? 'Table Inspector' : 'Code Inspector'))}</span>`;

    const acts = document.createElement('div');
    acts.style.cssText = 'display:flex;align-items:center;gap:6px;';
    const mkBtn = (label, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'agy-code-pill';
      b.textContent = label;
      b.addEventListener('click', (e) => { e.stopPropagation(); onClick(b); });
      return b;
    };

    const body = document.createElement('div');
    body.className = 'agy-wide-body';

    if (kind === 'table') {
      const clone = sourceEl.cloneNode(true);
      clone.querySelectorAll('.agy-tbl-bar').forEach((n) => n.remove());
      body.appendChild(clone);
      acts.appendChild(mkBtn('Copy MD', (b) => {
        copyText(tableToMarkdown(sourceEl)).then(() => {
          b.textContent = 'Copied MD ✓'; b.classList.add('active');
          setTimeout(() => { b.textContent = 'Copy MD'; b.classList.remove('active'); }, 1200);
        });
      }));
      acts.appendChild(mkBtn('CSV', (b) => {
        copyText(tableToCsv(sourceEl)).then(() => {
          b.textContent = 'Copied CSV ✓'; b.classList.add('active');
          setTimeout(() => { b.textContent = 'CSV'; b.classList.remove('active'); }, 1200);
        });
      }));
    } else {
      const codeEl = sourceEl.querySelector('code') || sourceEl;
      const rawText = codeEl.textContent || '';
      const lang = detectCodeLang(sourceEl);
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = rawText;
      pre.appendChild(code);
      body.appendChild(pre);

      acts.appendChild(mkBtn('Wrap', (b) => {
        const on = pre.classList.toggle('agy-wide-wrap');
        b.classList.toggle('active', on);
      }));
      if (isShellBlock(lang, rawText)) {
        acts.appendChild(mkBtn('$ Copy', (b) => {
          copyText(cleanShellText(rawText)).then(() => {
            b.textContent = 'Copied ✓'; b.classList.add('active');
            setTimeout(() => { b.textContent = '$ Copy'; b.classList.remove('active'); }, 1200);
          });
        }));
      }
      acts.appendChild(mkBtn('Copy', (b) => {
        copyText(rawText).then(() => {
          b.textContent = 'Copied ✓'; b.classList.add('active');
          setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('active'); }, 1200);
        });
      }));
    }

    const wideAc = new AbortController();
    const close = () => {
      try { wideAc.abort(); } catch (e) {}
      if (window.__AGY_WIDE_CLOSE__ === close) window.__AGY_WIDE_CLOSE__ = null;
      wrap.remove();
    };
    window.__AGY_WIDE_CLOSE__ = close;
    acts.appendChild(mkBtn('ESC ✕', close));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    }, { capture: true, signal: wideAc.signal });
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });

    hdr.appendChild(title);
    hdr.appendChild(acts);
    box.appendChild(hdr);
    box.appendChild(body);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
  }

  function syncTableTools(shell, enabled) {
    const unwrapTables = shell.querySelectorAll('[data-testid="agent-response"] table:not([data-agy-tbl-wrapped]), [data-side-panel-body="true"] table:not([data-agy-tbl-wrapped])');
    for (let i = 0; i < unwrapTables.length; i++) {
      const tbl = unwrapTables[i];
      tbl.dataset.agyTblWrapped = '1';
      const parent = tbl.parentElement;
      if (parent && !parent.classList.contains('md-table-frame') && !parent.classList.contains('md-table-scroll')) {
        parent.classList.add('agy-table-scroll-wrap');
      }
    }
    if (!enabled) {
      shell.querySelectorAll('.agy-tbl-bar').forEach((b) => b.remove());
      shell.querySelectorAll('[data-agy-tbl-host="1"]').forEach((h) => delete h.dataset.agyTblHost);
      shell.querySelectorAll('[data-agy-tbl-tools]').forEach((t) => delete t.dataset.agyTblTools);
      return;
    }
    const tables = shell.querySelectorAll('[data-testid="agent-response"] table:not([data-agy-tbl-tools]), [data-side-panel-body="true"] table:not([data-agy-tbl-tools])');
    tables.forEach((tbl) => {
      const host = tbl.closest('.md-table-host, .agy-table-scroll-wrap') || tbl.parentElement;
      if (!host) return;
      tbl.dataset.agyTblTools = '1';
      host.dataset.agyTblHost = '1';
      let bar = host.querySelector(':scope > .agy-tbl-bar');
      const rows = tbl.querySelectorAll('tr').length;
      const firstRow = tbl.querySelector('tr');
      const cols = firstRow ? firstRow.children.length : 0;
      if (rows < 2 || cols < 2) return;
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'agy-tbl-bar';

        const meta = document.createElement('span');
        meta.className = 'agy-code-meta';
        bar.appendChild(meta);

        const mdBtn = document.createElement('button');
        mdBtn.type = 'button';
        mdBtn.className = 'agy-code-pill';
        mdBtn.textContent = 'Copy MD';
        mdBtn.title = 'Copy bảng dạng Markdown (dán thẳng vào Notion / GitHub)';
        mdBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          copyText(tableToMarkdown(tbl)).then(() => {
            mdBtn.textContent = 'MD ✓'; mdBtn.classList.add('active');
            setTimeout(() => { mdBtn.textContent = 'Copy MD'; mdBtn.classList.remove('active'); }, 1200);
          });
        });

        const csvBtn = document.createElement('button');
        csvBtn.type = 'button';
        csvBtn.className = 'agy-code-pill';
        csvBtn.textContent = 'CSV';
        csvBtn.title = 'Copy bảng dạng CSV (Excel / pandas)';
        csvBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          copyText(tableToCsv(tbl)).then(() => {
            csvBtn.textContent = 'CSV ✓'; csvBtn.classList.add('active');
            setTimeout(() => { csvBtn.textContent = 'CSV'; csvBtn.classList.remove('active'); }, 1200);
          });
        });

        const wideBtn = document.createElement('button');
        wideBtn.type = 'button';
        wideBtn.className = 'agy-code-pill';
        wideBtn.textContent = 'Rộng';
        wideBtn.title = 'Mở rộng bảng 92% chiều ngang màn hình';
        wideBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openWideInspector('table', tbl, `Bảng số liệu (${cols} cột × ${rows} hàng)`);
        });

        bar.appendChild(mdBtn);
        bar.appendChild(csvBtn);
        bar.appendChild(wideBtn);
        host.appendChild(bar);
      }
      const metaEl = bar.querySelector('.agy-code-meta');
      if (metaEl) metaEl.textContent = `${cols}×${rows}`;
    });
  }

  function collectTurns(shell) {
    const seq = Array.from(shell.querySelectorAll('[data-testid="user-message"], [data-testid="agent-response"]'));
    const turns = [];
    let cur = null;
    for (const el of seq) {
      if (el.getAttribute('data-testid') === 'user-message') {
        cur = { idx: turns.length, userEl: el, agentEls: [] };
        turns.push(cur);
      } else {
        if (!cur) {
          cur = { idx: turns.length, userEl: null, agentEls: [] };
          turns.push(cur);
        }
        cur.agentEls.push(el);
      }
    }
    return turns;
  }

  function cleanNodeText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.agy-code-bar, .agy-tbl-bar, .agy-mini-toc, .sr-only').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function openChatFinder() {
    const prev = document.getElementById(FINDER_ID);
    if (prev) {
      prev.remove();
      return;
    }
    const shell = findActiveShell();
    if (!shell) return;
    const { accent } = getActiveAccent();

    const box = document.createElement('div');
    box.id = FINDER_ID;
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.09);">
        <span style="color:${accent};font-size:13.5px;">⌕</span>
        <input id="agy-finder-in" type="text" placeholder="Tìm trong hội thoại (code, file, payload)..." autocomplete="off" spellcheck="false" style="flex:1;min-width:0;background:transparent;border:none;outline:none;color:#f8fafc;font-size:13px;" />
        <span id="agy-finder-cnt" style="font-family:'SF Mono',ui-monospace,monospace;font-size:11px;color:#71717a;white-space:nowrap;">0</span>
        <button id="agy-finder-prev" type="button" class="agy-code-pill" title="Kết quả trước (Shift+Enter)">↑</button>
        <button id="agy-finder-next" type="button" class="agy-code-pill" title="Kết quả sau (Enter)">↓</button>
        <button id="agy-finder-close" type="button" class="agy-code-pill" title="Đóng (ESC)">✕</button>
      </div>
      <div id="agy-finder-list" style="max-height:276px;overflow-y:auto;padding:6px;"></div>
    `;
    document.body.appendChild(box);

    const input = box.querySelector('#agy-finder-in');
    const cntEl = box.querySelector('#agy-finder-cnt');
    const listEl = box.querySelector('#agy-finder-list');
    let hits = [];
    let sel = 0;
    let hasJumped = false;

    const close = () => box.remove();

    const findBestBlock = (container, qLow) => {
      const blocks = container.querySelectorAll('pre, table, h1, h2, h3, li, p, blockquote');
      for (const b of blocks) {
        if ((b.textContent || '').toLowerCase().includes(qLow)) return b;
      }
      return container;
    };

    const buildSnippet = (text, qLow) => {
      const idx = text.toLowerCase().indexOf(qLow);
      if (idx < 0) return escapeHtml(text.slice(0, 90));
      const start = Math.max(0, idx - 28);
      const end = Math.min(text.length, idx + qLow.length + 54);
      const pre = (start > 0 ? '…' : '') + escapeHtml(text.slice(start, idx));
      const mid = `<mark>${escapeHtml(text.slice(idx, idx + qLow.length))}</mark>`;
      const suf = escapeHtml(text.slice(idx + qLow.length, end)) + (end < text.length ? '…' : '');
      return pre + mid + suf;
    };

    const jumpHit = (index) => {
      if (!hits.length) return;
      hasJumped = true;
      sel = ((index % hits.length) + hits.length) % hits.length;
      const h = hits[sel];
      cntEl.textContent = `${sel + 1}/${hits.length}`;
      listEl.querySelectorAll('button[data-hidx]').forEach((b, j) => {
        b.style.background = j === sel ? 'rgba(255,255,255,0.11)' : 'transparent';
        if (j === sel) b.scrollIntoView({ block: 'nearest' });
      });
      flashElement(h.target);
    };

    const runSearch = () => {
      const rawQ = String(input.value || '').trim();
      const qLow = rawQ.toLowerCase();
      hits = [];
      sel = 0;
      hasJumped = false;
      if (qLow.length < 2) {
        cntEl.textContent = '0';
        listEl.innerHTML = '<div style="padding:12px;text-align:center;font-size:11.5px;color:#71717a;">Gõ ít nhất 2 ký tự để tìm · ⌃⌥F</div>';
        return;
      }
      const turns = collectTurns(shell);
      for (const t of turns) {
        if (t.userEl) {
          const uTxt = extractUserPreview(t.userEl, t.idx + 1);
          const fullU = cleanNodeText(t.userEl).replace(/^\s*You\s+said\s*/i, '');
          if (fullU.toLowerCase().includes(qLow)) {
            hits.push({
              badge: `YOU #${t.idx + 1}`,
              isUser: true,
              snippet: buildSnippet(fullU || uTxt, qLow),
              target: t.userEl,
            });
          }
        }
        for (const ag of t.agentEls) {
          const aTxt = cleanNodeText(ag);
          if (aTxt.toLowerCase().includes(qLow)) {
            hits.push({
              badge: `AI #${t.idx + 1}`,
              isUser: false,
              snippet: buildSnippet(aTxt, qLow),
              target: findBestBlock(ag, qLow),
            });
          }
        }
      }
      cntEl.textContent = hits.length ? `1/${hits.length}` : '0';
      if (!hits.length) {
        listEl.innerHTML = '<div style="padding:14px;text-align:center;font-size:12px;color:#71717a;">Không tìm thấy đoạn nào khớp</div>';
        return;
      }
      listEl.innerHTML = hits.slice(0, 60).map((h, i) => `
        <button type="button" data-hidx="${i}" style="width:100%;display:flex;align-items:flex-start;gap:8px;padding:7px 9px;border-radius:7px;border:none;cursor:pointer;text-align:left;background:${i === 0 ? 'rgba(255,255,255,0.11)' : 'transparent'};color:#e2e8f0;">
          <span style="flex-shrink:0;padding:1px 5px;border-radius:4px;font-family:'SF Mono',ui-monospace,monospace;font-size:10px;background:${h.isUser ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.05)'};color:${h.isUser ? '#ffffff' : accent};border:1px solid rgba(255,255,255,0.10);">${h.badge}</span>
          <span style="font-size:12px;line-height:1.4;color:#cbd5e1;overflow:hidden;word-break:break-word;">${h.snippet}</span>
        </button>
      `).join('');
      listEl.querySelectorAll('button[data-hidx]').forEach((btn) => {
        btn.addEventListener('click', () => jumpHit(parseInt(btn.dataset.hidx, 10) || 0));
      });
    };

    box.querySelector('#agy-finder-prev').addEventListener('click', () => jumpHit(sel - 1));
    box.querySelector('#agy-finder-next').addEventListener('click', () => jumpHit(sel + 1));
    box.querySelector('#agy-finder-close').addEventListener('click', close);
    input.addEventListener('input', runSearch);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || (e.ctrlKey && e.altKey && e.code === 'KeyF')) {
        e.preventDefault();
        e.stopPropagation();
        close();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!hasJumped) jumpHit(sel);
        else jumpHit(e.shiftKey ? sel - 1 : sel + 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        jumpHit(sel + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        jumpHit(sel - 1);
      }
    });
    runSearch();
    input.focus();
  }

  function domToMarkdown(node) {
    if (!node) return '';
    if (node.nodeType === 3) return node.textContent || '';
    if (node.nodeType !== 1) return '';
    if (node.matches('.agy-code-bar, .agy-tbl-bar, .agy-mini-toc, .sr-only, button, svg, style, script')) return '';
    const tag = node.tagName.toLowerCase();
    if (tag === 'pre') {
      const lang = detectCodeLang(node);
      const code = (node.querySelector('code') || node).textContent || '';
      return `\n\`\`\`${lang}\n${code.replace(/\n$/, '')}\n\`\`\`\n\n`;
    }
    if (tag === 'table') {
      return `\n${tableToMarkdown(node)}\n\n`;
    }
    if (tag === 'code') {
      const t = (node.textContent || '').replace(/`/g, '\\`');
      return `\`${t}\``;
    }
    if (tag === 'a') {
      const href = node.getAttribute('href') || '';
      const txt = Array.from(node.childNodes).map(domToMarkdown).join('').trim() || href;
      return href ? `[${txt}](${href})` : txt;
    }
    if (tag === 'strong' || tag === 'b') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `**${inner}**` : '';
    }
    if (tag === 'em' || tag === 'i') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `*${inner}*` : '';
    }
    if (tag === 'br') return '\n';
    if (tag === 'hr') return '\n---\n\n';
    if (/^h[1-6]$/.test(tag)) {
      const lvl = parseInt(tag[1], 10);
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `\n${'#'.repeat(lvl)} ${inner}\n\n` : '';
    }
    if (tag === 'blockquote') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `\n${inner.split('\n').map((l) => `> ${l}`).join('\n')}\n\n` : '';
    }
    if (tag === 'li') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim().replace(/\n+/g, '\n  ');
      return inner ? `- ${inner}\n` : '';
    }
    if (tag === 'ul' || tag === 'ol') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('');
      return `\n${inner}\n`;
    }
    if (tag === 'p') {
      const inner = Array.from(node.childNodes).map(domToMarkdown).join('').trim();
      return inner ? `${inner}\n\n` : '';
    }
    return Array.from(node.childNodes).map(domToMarkdown).join('');
  }

  function exportConversationMarkdown(pinnedOnly = false) {
    const shell = findActiveShell();
    if (!shell) return false;
    const turns = collectTurns(shell);
    const convKey = getConvKey();
    const pinSet = new Set(getConvPins(convKey));
    const selected = pinnedOnly ? turns.filter((t) => pinSet.has(t.idx)) : turns;
    if (!selected.length) {
      if (typeof showQuickToast === 'function') {
        showQuickToast(pinnedOnly ? 'Chưa có lượt nào được ghim ★ để xuất' : 'Không có nội dung để xuất');
      }
      return false;
    }
    const rawTitle = (document.title || 'Antigravity Chat').replace(/\s*-\s*Antigravity\s*$/i, '').trim();
    const dateStr = new Date().toISOString().slice(0, 10);
    const lines = [
      `# ${rawTitle}${pinnedOnly ? ' (Pinned Notes ★)' : ''}`,
      '',
      `> Exported from Antigravity on ${dateStr} · ${selected.length} turn(s)`,
      '',
      '---',
      '',
    ];
    for (const t of selected) {
      const pinMark = pinSet.has(t.idx) ? ' ★' : '';
      lines.push(`## Turn #${t.idx + 1}${pinMark}`, '');
      if (t.userEl) {
        const bubble = t.userEl.querySelector('.agy-user-bubble');
        const uText = (bubble ? bubble.textContent : cleanNodeText(t.userEl))
          .replace(/^\s*You\s+said\s*/i, '')
          .replace(/\s+\d+\s*[smhdw]\s+ago\s*$/i, '')
          .trim();
        if (uText) lines.push(`**User:**`, '', uText, '');
      }
      for (const ag of t.agentEls) {
        const md = domToMarkdown(ag).replace(/\n{3,}/g, '\n\n').trim();
        if (md) lines.push(`**Assistant:**`, '', md, '');
      }
      lines.push('---', '');
    }
    const slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'chat';
    const filename = `antigravity-${slug}${pinnedOnly ? '-pins' : ''}-${dateStr}.md`;
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (typeof showQuickToast === 'function') {
      showQuickToast(`Đã xuất ${selected.length} lượt → ${filename}`);
    }
    return true;
  }

  function openImageLightbox(img) {
    if (!img || !img.src) return;
    const prev = document.getElementById(LB_ID);
    if (prev) prev.remove();
    const { accent } = getActiveAccent();

    let scale = 1;
    let tx = 0;
    let ty = 0;
    let dragging = false;
    let sx = 0;
    let sy = 0;

    const lb = document.createElement('div');
    lb.id = LB_ID;
    lb.style.cssText = 'position:fixed;inset:0;z-index:2147482600;background:rgba(3,5,10,0.88);display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:zoom-out;font-family:system-ui,-apple-system,sans-serif;';

    const frame = document.createElement('div');
    frame.style.cssText = 'position:relative;max-width:92vw;max-height:88vh;display:flex;align-items:center;justify-content:center;';

    const view = document.createElement('img');
    view.src = img.currentSrc || img.src;
    view.alt = img.alt || '';
    view.draggable = false;
    view.style.cssText = 'max-width:90vw;max-height:84vh;object-fit:contain;border-radius:10px;border:1px solid rgba(255,255,255,0.16);box-shadow:inset 0 1px 0 rgba(255,255,255,0.16),0 28px 80px rgba(0,0,0,0.9);transition:transform 0.12s ease-out;cursor:grab;user-select:none;';

    const hud = document.createElement('div');
    hud.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(8,11,18,0.94);border:1px solid rgba(255,255,255,0.14);box-shadow:inset 0 1px 0 rgba(255,255,255,0.12),0 10px 30px rgba(0,0,0,0.75);color:#cbd5e1;font-size:11.5px;font-family:"SF Mono",ui-monospace,monospace;pointer-events:auto;';
    const dimTxt = (img.naturalWidth && img.naturalHeight) ? `${img.naturalWidth}×${img.naturalHeight}` : 'IMAGE';
    hud.innerHTML = `<span>${escapeHtml(dimTxt)}</span><span id="agy-lb-zoom" style="color:${accent};">100%</span><span style="color:#64748b;">Cuộn để Zoom · ESC đóng</span>`;

    frame.appendChild(view);
    lb.appendChild(frame);
    lb.appendChild(hud);
    document.body.appendChild(lb);

    const zoomLbl = hud.querySelector('#agy-lb-zoom');
    const applyTf = () => {
      view.style.transform = `translate(${tx}px, ${ty}px) scale(${scale.toFixed(2)})`;
      view.style.cursor = scale > 1.02 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in';
      if (zoomLbl) zoomLbl.textContent = `${Math.round(scale * 100)}%`;
    };

    const lbAc = new AbortController();
    const close = () => {
      try { lbAc.abort(); } catch (e) {}
      if (window.__AGY_LB_CLOSE__ === close) window.__AGY_LB_CLOSE__ = null;
      lb.remove();
    };
    window.__AGY_LB_CLOSE__ = close;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
      } else if (e.key === '0') {
        scale = 1; tx = 0; ty = 0; applyTf();
      }
    }, { capture: true, signal: lbAc.signal });

    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target === frame) close();
    });
    lb.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      scale = Math.max(0.75, Math.min(4, scale + delta));
      if (scale <= 1.02) { tx = 0; ty = 0; }
      applyTf();
    }, { passive: false });
    view.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (scale > 1.1) { scale = 1; tx = 0; ty = 0; }
      else { scale = 2; }
      applyTf();
    });
    view.addEventListener('mousedown', (e) => {
      if (scale <= 1.02) return;
      e.preventDefault();
      dragging = true;
      sx = e.clientX - tx;
      sy = e.clientY - ty;
      view.style.transition = 'none';
      applyTf();
    });
    lb.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      tx = e.clientX - sx;
      ty = e.clientY - sy;
      applyTf();
    });
    lb.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      view.style.transition = 'transform 0.12s ease-out';
      applyTf();
    });
    applyTf();
  }

  function stepTurn(delta) {
    const shell = findActiveShell();
    if (!shell) return false;
    const msgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    if (!msgs.length) return false;
    syncActiveMapDot(shell);
    const cur = window.__AGY_ACTIVE_TURN_IDX__ >= 0 ? window.__AGY_ACTIVE_TURN_IDX__ : (msgs.length - 1);
    const next = Math.max(0, Math.min(msgs.length - 1, cur + delta));
    jumpToMessage(shell, next);
    window.__AGY_ACTIVE_TURN_IDX__ = next;
    const rail = document.getElementById(MAP_ID);
    if (rail) {
      rail.querySelectorAll('.agy-map-dot').forEach((dot) => {
        dot.classList.toggle('agy-map-active', parseInt(dot.dataset.mIdx || '-1', 10) === next);
      });
    }
    if (typeof showQuickToast === 'function') {
      showQuickToast(`Lượt #${next + 1}/${msgs.length} · ${extractUserPreview(msgs[next], next + 1).slice(0, 36)}`);
    }
    return true;
  }

  function jumpNextPin() {
    const shell = findActiveShell();
    if (!shell) return false;
    const convKey = getConvKey();
    const curPins = getConvPins(convKey);
    if (!curPins.length) {
      if (typeof showQuickToast === 'function') showQuickToast('Chưa có tin nhắn ghim (Chuột phải lên Chat Map để ghim)');
      return false;
    }
    const cursor = ((window.__AGY_PIN_CURSOR__ || 0) % curPins.length);
    const targetIdx = curPins[cursor];
    window.__AGY_PIN_CURSOR__ = (cursor + 1) % curPins.length;
    jumpToMessage(shell, targetIdx);
    if (typeof showQuickToast === 'function') {
      showQuickToast(`★ Nhảy tới ghim #${targetIdx + 1} (${cursor + 1}/${curPins.length})`);
    }
    return true;
  }

  function bindV10Interactions() {
    if (window.__AGY_V10_AC__) return;
    const ac = new AbortController();
    window.__AGY_V10_AC__ = ac;

    document.addEventListener('click', (e) => {
      if (!getState().uiCraft) return;
      const img = e.target && e.target.nodeType === 1 ? e.target.closest('img[data-agy-zoomable="1"]') : null;
      if (!img) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      openImageLightbox(img);
    }, { capture: true, signal: ac.signal });

    document.addEventListener('keydown', (e) => {
      if (!e.ctrlKey || !e.altKey || e.metaKey || e.shiftKey) return;
      const code = String(e.code || '');
      if (code === 'Comma') {
        e.preventDefault();
        stepTurn(-1);
      } else if (code === 'Period') {
        e.preventDefault();
        stepTurn(1);
      } else if (code === 'KeyG') {
        e.preventDefault();
        jumpNextPin();
      } else if (code === 'KeyF') {
        e.preventDefault();
        openChatFinder();
      }
    }, { capture: true, signal: ac.signal });
  }

  const CLOCK_DAYS = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];

  function clearClockTimer() {
    if (window.__AGY_CLOCK_TIMER__) {
      clearTimeout(window.__AGY_CLOCK_TIMER__);
      clearInterval(window.__AGY_CLOCK_TIMER__);
      window.__AGY_CLOCK_TIMER__ = 0;
    }
  }

  function clearTelemetryTimer() {
    if (window.__AGY_TELEM_TIMER__) {
      clearTimeout(window.__AGY_TELEM_TIMER__);
      clearInterval(window.__AGY_TELEM_TIMER__);
      window.__AGY_TELEM_TIMER__ = 0;
    }
  }

  function closeSystemInspector() {
    if (window.__AGY_INSP_AC__) {
      try { window.__AGY_INSP_AC__.abort(); } catch (e) {}
      window.__AGY_INSP_AC__ = null;
    }
    const old = document.getElementById(INSPECTOR_ID);
    if (old) old.remove();
    const pill = document.querySelector(`#${CLOCK_ID} .agy-clk-telem`);
    if (pill) delete pill.dataset.inspOpen;
  }

  function unbindHomeParallax() {
    if (window.__AGY_PARALLAX_AC__) {
      try { window.__AGY_PARALLAX_AC__.abort(); } catch (e) {}
      window.__AGY_PARALLAX_AC__ = null;
    }
    if (window.__AGY_PARALLAX_RAF__) {
      cancelAnimationFrame(window.__AGY_PARALLAX_RAF__);
      window.__AGY_PARALLAX_RAF__ = 0;
    }
    const mw = document.getElementById('agy-live-media-wrap');
    if (mw && mw.style.transform) mw.style.transform = '';
    const rt = document.getElementById(RETICLES_ID);
    if (rt && rt.style.transform) rt.style.transform = '';
  }

  function syncHomeParallax(onHome, st) {
    const active = Boolean(onHome && st && st.homeParallax && st.wpEnabled && !st.focusMode && !document.hidden);
    if (!active) {
      unbindHomeParallax();
      return;
    }
    if (window.__AGY_PARALLAX_AC__) return;
    const ac = new AbortController();
    window.__AGY_PARALLAX_AC__ = ac;
    let tx = 0, ty = 0, cx = 0, cy = 0;

    const tickParallax = () => {
      window.__AGY_PARALLAX_RAF__ = 0;
      if (!window.__AGY_PARALLAX_AC__ || document.hidden) return;
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      const done = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002;
      if (done) { cx = tx; cy = ty; }
      const mw = document.getElementById('agy-live-media-wrap');
      if (mw) {
        if (Math.abs(cx) < 0.001 && Math.abs(cy) < 0.001) {
          mw.style.transform = '';
        } else {
          mw.style.transform = `translate3d(${(-cx * 6).toFixed(2)}px, ${(-cy * 4.5).toFixed(2)}px, 0) scale(1.018)`;
        }
      }
      const rt = document.getElementById(RETICLES_ID);
      if (rt) {
        if (Math.abs(cx) < 0.001 && Math.abs(cy) < 0.001) {
          rt.style.transform = '';
        } else {
          rt.style.transform = `translate3d(${(cx * 3).toFixed(2)}px, ${(cy * 2.5).toFixed(2)}px, 0)`;
        }
      }
      if (!done) {
        window.__AGY_PARALLAX_RAF__ = requestAnimationFrame(tickParallax);
      }
    };

    const scheduleParallax = () => {
      if (!window.__AGY_PARALLAX_RAF__) {
        window.__AGY_PARALLAX_RAF__ = requestAnimationFrame(tickParallax);
      }
    };

    window.addEventListener('pointermove', (e) => {
      if (document.hidden || !document.hasFocus()) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      tx = Math.max(-1, Math.min(1, ((e.clientX / vw) - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY / vh) - 0.5) * 2));
      scheduleParallax();
    }, { passive: true, signal: ac.signal });

    const resetParallax = () => { tx = 0; ty = 0; scheduleParallax(); };
    window.addEventListener('blur', resetParallax, { signal: ac.signal });
    document.addEventListener('mouseleave', resetParallax, { signal: ac.signal });
  }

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
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:2px;">
            <button type="button" class="agy-insp-btn" data-insp="trim">⚡ Trim Daemon RAM</button>
            <button type="button" class="agy-insp-btn" data-insp="refresh" style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.14);">↻ Refresh</button>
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
      } else if (act === 'trim' && base) {
        btn.disabled = true;
        btn.textContent = 'Trimming...';
        fetch(`${base}/trim_ram`, { method: 'POST', headers: authHeaders })
          .then((r) => (r.ok ? r.json() : null))
          .then((res) => {
            if (!box.isConnected) return;
            if (res && res.ok) {
              if (typeof showQuickToast === 'function') {
                showQuickToast(`⚡ Daemon RAM: ${(res.afterKb / 1024).toFixed(2)} MB (giải phóng ${res.freedKb} KB)`);
              }
              loadProcs();
            } else {
              btn.disabled = false;
              btn.textContent = '⚡ Trim Daemon RAM';
            }
          })
          .catch(() => {
            if (btn.isConnected) {
              btn.disabled = false;
              btn.textContent = '⚡ Trim Daemon RAM';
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

  function removeAmbientClock() {
    closeSystemInspector();
    unbindHomeParallax();
    clearClockTimer();
    clearTelemetryTimer();
    if (window.__AGY_CLOCK_VIS_AC__) {
      try { window.__AGY_CLOCK_VIS_AC__.abort(); } catch (e) {}
      window.__AGY_CLOCK_VIS_AC__ = null;
    }
    window.__AGY_CLOCK_SIG__ = '';
    window.__AGY_TELEM_SIG__ = '';
    const c = document.getElementById(CLOCK_ID);
    if (c) c.remove();
    const rt = document.getElementById(RETICLES_ID);
    if (rt) rt.remove();
  }

  function renderTelemetryDom(t) {
    if (t && typeof t.cpuPct === 'number') {
      const hist = Array.isArray(window.__AGY_CPU_HIST__) ? window.__AGY_CPU_HIST__ : (window.__AGY_CPU_HIST__ = []);
      hist.push(t.cpuPct);
      if (hist.length > 16) hist.shift();
    }
    const el = document.querySelector(`#${CLOCK_ID} .agy-clk-telem`);
    if (!el || !t) return;
    const parts = [];
    if (typeof t.cpuPct === 'number') {
      const cls = t.cpuPct >= 80 ? ' class="agy-tl-hot"' : (t.cpuPct >= 60 ? ' class="agy-tl-warn"' : '');
      parts.push(`<span>CPU <b${cls}>${t.cpuPct}%</b></span>`);
    }
    if (t.memTotalMb > 0 && t.memUsedMb > 0) {
      const uGb = (t.memUsedMb / 1024).toFixed(1);
      const tGb = Math.round(t.memTotalMb / 1024);
      const pct = t.memUsedMb / t.memTotalMb;
      const cls = pct >= 0.9 ? ' class="agy-tl-hot"' : (pct >= 0.78 ? ' class="agy-tl-warn"' : '');
      parts.push(`<span>MEM <b${cls}>${uGb}/${tGb}G</b></span>`);
    }
    if (typeof t.batteryPct === 'number') {
      const cls = (!t.charging && t.batteryPct <= 20) ? ' class="agy-tl-warn"' : (t.charging ? ' class="agy-tl-ok"' : '');
      const bolt = t.charging ? ' ⚡' : (t.lowPower ? ' ECO' : '');
      parts.push(`<span>PWR <b${cls}>${t.batteryPct}%${bolt}</b></span>`);
    }
    if (typeof t.thermalLevel === 'number' && t.thermalLevel >= 2) {
      parts.push(`<span class="${t.thermalLevel >= 3 ? 'agy-tl-hot' : 'agy-tl-warn'}">${t.thermalLevel >= 3 ? 'THERM CRIT' : 'THERM HIGH'}</span>`);
    }
    const online = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    const fmtRate = (kb) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)}M` : `${kb}K`);
    if (online && typeof t.netRxKbps === 'number' && typeof t.netTxKbps === 'number' && (t.netRxKbps >= 8 || t.netTxKbps >= 8)) {
      parts.push(`<span>NET <b class="agy-tl-ok">↓${fmtRate(t.netRxKbps)} ↑${fmtRate(t.netTxKbps)}</b></span>`);
    } else {
      parts.push(`<span class="${online ? 'agy-tl-ok' : 'agy-tl-warn'}">${online ? 'ONLINE' : 'OFFLINE'}</span>`);
    }
    const html = parts.join('<span class="agy-tl-sep">·</span>');
    if (window.__AGY_TELEM_SIG__ !== html) {
      window.__AGY_TELEM_SIG__ = html;
      el.innerHTML = html;
    }
  }

  function fetchTelemetryOnce() {
    if (document.hidden || !document.getElementById(CLOCK_ID)) return;
    const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    if (!base) return;
    const headers = window.__AGY_MEDIA_TOKEN__ ? { 'X-Agy-Token': String(window.__AGY_MEDIA_TOKEN__) } : {};
    fetch(`${base}/sys_telemetry`, { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.ok) return;
        window.__AGY_LAST_TELEM__ = data;
        renderTelemetryDom(data);
      })
      .catch(() => {});
  }

  function scheduleTelemetryPoll() {
    clearTelemetryTimer();
    if (document.hidden || !document.getElementById(CLOCK_ID)) return;
    const delay = window.__AGY_SSE_OPEN__ ? 15000 : 6000;
    window.__AGY_TELEM_TIMER__ = setTimeout(() => {
      window.__AGY_TELEM_TIMER__ = 0;
      if (document.hidden || !document.getElementById(CLOCK_ID)) return;
      if (!window.__AGY_SSE_OPEN__) fetchTelemetryOnce();
      scheduleTelemetryPoll();
    }, delay);
  }

  function renderAmbientClockNow() {
    const el = document.getElementById(CLOCK_ID);
    if (!el) {
      clearClockTimer();
      return false;
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const dateTxt = `${CLOCK_DAYS[now.getDay()]} · ${now.getDate()} THG ${now.getMonth() + 1}`;
    const st = getState();
    const op = String(st.bootOperator || 'MINH').trim().toUpperCase();
    const sig = `${hh}:${mm}|${dateTxt}|${op}`;
    if (window.__AGY_CLOCK_SIG__ !== sig) {
      window.__AGY_CLOCK_SIG__ = sig;
      const hEl = el.querySelector('[data-clk="hh"]');
      const mEl = el.querySelector('[data-clk="mm"]');
      const dEl = el.querySelector('[data-clk="date"]');
      const oEl = el.querySelector('[data-clk="op"]');
      if (hEl) hEl.textContent = hh;
      if (mEl) mEl.textContent = mm;
      if (dEl) dEl.textContent = dateTxt;
      if (oEl) oEl.textContent = op;
    }
    return true;
  }

  function scheduleNextClockTick() {
    clearClockTimer();
    if (document.hidden || !document.getElementById(CLOCK_ID)) return;
    const now = new Date();
    const delay = Math.max(500, (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50);
    window.__AGY_CLOCK_TIMER__ = setTimeout(() => {
      window.__AGY_CLOCK_TIMER__ = 0;
      if (renderAmbientClockNow()) scheduleNextClockTick();
    }, delay);
  }

  function syncAmbientClock(shell, enabled, focusMode) {
    if (!enabled || focusMode) {
      removeAmbientClock();
      return;
    }
    const hasTurns = Boolean(shell.querySelector('[data-testid="user-message"], [data-testid="agent-response"]'));
    const onHome = !hasTurns && Boolean(shell.querySelector('[data-testid="home-greeting"], .agy-home'));
    if (!onHome) {
      removeAmbientClock();
      return;
    }
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (!document.getElementById(STYLE_ID)) {
      const { accent } = getActiveAccent();
      ensureStyles(accent, Boolean(getState().uiCraft));
    }
    if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
    let clk = document.getElementById(CLOCK_ID);
    let created = false;
    if (!clk || clk.parentElement !== mainBody || !clk.querySelector('.agy-clk-telem')) {
      if (clk) clk.remove();
      window.__AGY_CLOCK_SIG__ = '';
      window.__AGY_TELEM_SIG__ = '';
      created = true;
      clk = document.createElement('div');
      clk.id = CLOCK_ID;
      clk.style.position = 'absolute';
      clk.innerHTML =
        '<div class="agy-clk-scan"></div>' +
        '<div class="agy-clk-time"><span class="agy-clk-num" data-clk="hh"></span><span class="agy-clk-sep">:</span><span class="agy-clk-num" data-clk="mm"></span></div>' +
        '<div class="agy-clk-meta"><span class="agy-clk-rail"></span><span class="agy-clk-sub"><span class="agy-clk-dot"></span><span data-clk="date"></span><span>·</span><span class="agy-clk-op" data-clk="op"></span></span><span class="agy-clk-rail agy-clk-rail-r"></span></div>' +
        '<div class="agy-clk-telem" role="button" tabindex="0" title="Bấm để mở Stark System Inspector"></div>';
      const telemPill = clk.querySelector('.agy-clk-telem');
      if (telemPill) {
        telemPill.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openSystemInspector(mainBody, telemPill);
        });
      }
      mainBody.appendChild(clk);
    }
    let rt = document.getElementById(RETICLES_ID);
    if (!rt || rt.parentElement !== mainBody) {
      if (rt) rt.remove();
      rt = document.createElement('div');
      rt.id = RETICLES_ID;
      rt.style.position = 'absolute';
      rt.innerHTML = '<i></i><i></i><i></i><i></i>';
      mainBody.appendChild(rt);
    }
    renderAmbientClockNow();
    if (window.__AGY_LAST_TELEM__) renderTelemetryDom(window.__AGY_LAST_TELEM__);
    if (!document.hidden) {
      if (!window.__AGY_CLOCK_TIMER__) scheduleNextClockTick();
      if (created || !window.__AGY_TELEM_TIMER__) {
        fetchTelemetryOnce();
        scheduleTelemetryPoll();
      }
    }
    if (!window.__AGY_CLOCK_VIS_AC__) {
      const ac = new AbortController();
      window.__AGY_CLOCK_VIS_AC__ = ac;
      window.addEventListener('agy:telemetry', (e) => {
        if (!document.hidden && e && e.detail) renderTelemetryDom(e.detail);
      }, { signal: ac.signal });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          clearClockTimer();
          clearTelemetryTimer();
          unbindHomeParallax();
        } else if (renderAmbientClockNow()) {
          scheduleNextClockTick();
          if (!window.__AGY_SSE_OPEN__) fetchTelemetryOnce();
          else if (window.__AGY_LAST_TELEM__) renderTelemetryDom(window.__AGY_LAST_TELEM__);
          scheduleTelemetryPoll();
          syncHomeParallax(true, getState());
        }
      }, { signal: ac.signal });
    }
  }

  function unbindComposerSpecular() {
    if (window.__AGY_SPEC_AC__) {
      try { window.__AGY_SPEC_AC__.abort(); } catch (e) {}
      window.__AGY_SPEC_AC__ = null;
    }
    if (window.__AGY_SPEC_RAF__) {
      cancelAnimationFrame(window.__AGY_SPEC_RAF__);
      window.__AGY_SPEC_RAF__ = 0;
    }
    if (window.__AGY_SPEC_EL__) {
      try {
        delete window.__AGY_SPEC_EL__.dataset.agyCompHover;
        window.__AGY_SPEC_EL__.style.removeProperty('--agy-comp-mx');
      } catch (e) {}
      window.__AGY_SPEC_EL__ = null;
    }
  }

  function bindComposerSpecular(shell) {
    if (!shell) return;
    const comp = shell.querySelector('.surface-composer');
    if (!comp) {
      unbindComposerSpecular();
      return;
    }
    if (window.__AGY_SPEC_EL__ === comp && window.__AGY_SPEC_AC__) return;
    unbindComposerSpecular();
    const ac = new AbortController();
    window.__AGY_SPEC_AC__ = ac;
    window.__AGY_SPEC_EL__ = comp;
    let lastX = 0;
    let lastY = 0;
    comp.addEventListener('pointermove', (e) => {
      if (document.hidden || (document.documentElement && document.documentElement.dataset.agyIdle === '1')) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (window.__AGY_SPEC_RAF__) return;
      window.__AGY_SPEC_RAF__ = requestAnimationFrame(() => {
        window.__AGY_SPEC_RAF__ = 0;
        if (!comp.isConnected) return;
        const r = comp.getBoundingClientRect();
        if (r.width <= 0) return;
        const pct = Math.max(0, Math.min(100, ((lastX - r.left) / r.width) * 100));
        comp.style.setProperty('--agy-comp-mx', `${pct.toFixed(1)}%`);
        if (comp.dataset.agyCompHover !== '1') comp.dataset.agyCompHover = '1';
        const pet = document.getElementById(PET_ID);
        if (pet && pet.dataset.agyPetSleep !== '1') {
          const pr = pet.getBoundingClientRect();
          const dx = Math.max(-1, Math.min(1, (lastX - (pr.left + pr.width * 0.5)) / 180));
          const dy = Math.max(-1, Math.min(1, (lastY - (pr.top + pr.height * 0.5)) / 120));
          pet.style.setProperty('--agy-pet-px', `${(dx * 2.2).toFixed(2)}px`);
          pet.style.setProperty('--agy-pet-py', `${(dy * 1.4).toFixed(2)}px`);
        }
      });
    }, { passive: true, signal: ac.signal });
    comp.addEventListener('pointerleave', () => {
      delete comp.dataset.agyCompHover;
      const pet = document.getElementById(PET_ID);
      if (pet) {
        pet.style.setProperty('--agy-pet-px', '0px');
        pet.style.setProperty('--agy-pet-py', '0px');
      }
    }, { passive: true, signal: ac.signal });
  }

  function syncSemanticCallouts(shell, isRunning) {
    if (!shell) return;
    const allResps = isRunning ? shell.querySelectorAll('[data-testid="agent-response"]') : null;
    const activeResp = (allResps && allResps.length) ? allResps[allResps.length - 1] : null;
    const bqs = shell.querySelectorAll('[data-testid="agent-response"] blockquote:not([data-agy-callout-chk]), [data-side-panel-body="true"] blockquote:not([data-agy-callout-chk])');
    for (let i = 0; i < bqs.length; i++) {
      const bq = bqs[i];
      if (activeResp && activeResp.contains(bq)) continue;
      bq.dataset.agyCalloutChk = '1';
      const head = (bq.textContent || '').replace(/^\s+/, '').slice(0, 42);
      if (!head) continue;
      let kind = '';
      if (/^(?:\[!NOTE\]|Note\s*[:—-]|Lưu ý\s*[:—-]|Ghi chú\s*[:—-])/i.test(head)) kind = 'note';
      else if (/^(?:\[!TIP\]|Tip\s*[:—-]|Mẹo\s*[:—-]|Gợi ý\s*[:—-])/i.test(head)) kind = 'tip';
      else if (/^(?:\[!IMPORTANT\]|Important\s*[:—-]|Quan trọng\s*[:—-])/i.test(head)) kind = 'important';
      else if (/^(?:\[!WARNING\]|Warning\s*[:—-]|Cảnh báo\s*[:—-])/i.test(head)) kind = 'warn';
      else if (/^(?:\[!CAUTION\]|Caution\s*[:—-]|Nguy hiểm\s*[:—-])/i.test(head)) kind = 'caution';
      if (kind) bq.dataset.agyCallout = kind;
    }
  }

  function syncResponseTocs(shell, isRunning) {
    if (!shell) return;
    const allResps = isRunning ? shell.querySelectorAll('[data-testid="agent-response"]') : null;
    const activeResp = (allResps && allResps.length) ? allResps[allResps.length - 1] : null;
    const cards = shell.querySelectorAll('[data-testid="agent-response"]:not([data-agy-toc-chk])');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      if (activeResp && card === activeResp) continue;
      const rawHeads = Array.from(card.querySelectorAll('h2, h3')).filter((h) => {
        if (h.closest('.agy-mini-toc')) return false;
        return Boolean((h.textContent || '').trim());
      });
      card.dataset.agyTocChk = String(rawHeads.length);
      if (rawHeads.length < 3) continue;
      if (card.querySelector(':scope > .agy-mini-toc')) continue;
      card.dataset.agyTocReady = '1';
      const toc = document.createElement('div');
      toc.className = 'agy-mini-toc';
      const tog = document.createElement('button');
      tog.type = 'button';
      tog.className = 'agy-toc-toggle';
      tog.textContent = `≡ Mục lục (${rawHeads.length})`;
      tog.title = 'Nhảy nhanh tới các tiêu đề trong câu trả lời này';
      const menu = document.createElement('div');
      menu.className = 'agy-toc-menu';
      rawHeads.forEach((h) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-toc-item';
        btn.dataset.lvl = h.tagName === 'H3' ? '3' : '2';
        btn.textContent = (h.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 64);
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          toc.classList.remove('agy-toc-open');
          h.scrollIntoView({ behavior: 'smooth', block: 'start' });
          flashElement(h);
        });
        menu.appendChild(btn);
      });
      tog.addEventListener('click', (e) => {
        e.stopPropagation();
        toc.classList.toggle('agy-toc-open');
      });
      toc.appendChild(tog);
      toc.appendChild(menu);
      card.appendChild(toc);
    }
  }

  function getPosterThumbUrl(kind, rawUrl) {
    if (!rawUrl) return '';
    if (kind === 'video') {
      const itemKey = typeof canonicalMediaKey === 'function' ? canonicalMediaKey(rawUrl) : '';
      const mediaFile = itemKey.startsWith('user_media/') ? itemKey.slice('user_media/'.length) : '';
      const stem = mediaFile
        ? mediaFile.replace(/\.[^.\/]+$/, '').replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120)
        : '';
      return stem ? resolveMediaUrl(`user_media/.posters/${encodeURIComponent(stem)}.webp`) : '';
    }
    return resolveMediaUrl(rawUrl);
  }

  function closeFilmstripBar() {
    if (window.__AGY_FILMSTRIP_AC__) {
      try { window.__AGY_FILMSTRIP_AC__.abort(); } catch (e) {}
      window.__AGY_FILMSTRIP_AC__ = null;
    }
    const bar = document.getElementById(FILMSTRIP_ID);
    if (bar) bar.remove();
  }

  function toggleFilmstripBar() {
    if (document.getElementById(FILMSTRIP_ID)) {
      closeFilmstripBar();
      return false;
    }
    if (typeof getMediaLibrary !== 'function') return false;
    const st = getState();
    const videos = getMediaLibrary('video', null, st.customVideo).map((it) => ({ ...it, kind: 'video' }));
    const images = getMediaLibrary('image', null, st.customWp).map((it) => ({ ...it, kind: 'image' }));
    const entries = st.wpMode === 'image' ? [...images, ...videos] : [...videos, ...images];
    if (!entries.length) {
      if (typeof showQuickToast === 'function') showQuickToast('Chưa có ảnh/video nền trong thư viện');
      return false;
    }
    if (!document.getElementById(STYLE_ID)) {
      const { accent } = getActiveAccent();
      ensureStyles(accent, Boolean(st.uiCraft));
    }

    const bar = document.createElement('div');
    bar.id = FILMSTRIP_ID;
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Quick Filmstrip Scene Bar');

    const activeIdxInit = entries.findIndex((it) => (
      it.kind === st.wpMode && isSameMediaUrl(it.url, it.kind === 'video' ? st.customVideo : st.customWp)
    ));
    let curIdx = activeIdxInit >= 0 ? activeIdxInit : 0;

    const getName = (it) => it.name || deriveMediaName(it.url, it.kind === 'video' ? 'Video' : 'Ảnh');
    const hdrHtml = `
      <div class="agy-fs-hdr">
        <span style="display:inline-flex;align-items:center;gap:8px;min-width:0;">
          <span style="color:var(--agy-primary, #94a3b8);font-weight:600;flex-shrink:0;">FILMSTRIP · ${entries.length}</span>
          <span class="agy-fs-title" id="agy-fs-hover-name">${escapeHtml(getName(entries[curIdx]))}</span>
        </span>
        <span style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0;">
          <span style="opacity:0.72;">←/→ ĐỔI · ESC ĐÓNG</span>
          <button type="button" id="agy-fs-close" class="agy-code-pill" style="padding:1px 6px;">✕</button>
        </span>
      </div>
      <div class="agy-fs-track"></div>
    `;
    bar.innerHTML = hdrHtml;
    const hoverLbl = bar.querySelector('#agy-fs-hover-name');
    const track = bar.querySelector('.agy-fs-track');

    const activateEntry = (idx) => {
      const target = entries[idx];
      if (!target || !target.url) return;
      curIdx = idx;
      const cur = getState();
      const prevKey = canonicalMediaKey(cur.wpMode === 'video' ? (cur.customVideo || '') : (cur.customWp || ''));
      const nextKey = canonicalMediaKey(target.url);
      const profiles = { ...(cur.mediaProfiles || {}) };
      if (cur.autoMediaProfile && prevKey && prevKey !== nextKey && typeof extractProfileSnapshot === 'function') {
        profiles[prevKey] = extractProfileSnapshot(cur);
      }
      const restored = (cur.autoMediaProfile && nextKey && profiles[nextKey]) ? profiles[nextKey] : null;
      const patch = target.kind === 'video'
        ? { ...(restored || {}), wpMode: 'video', customVideo: target.url, wpEnabled: true, focusMode: false, mediaProfiles: profiles }
        : { ...(restored || {}), wpMode: 'image', customWp: target.url, wpEnabled: true, focusMode: false, mediaProfiles: profiles };
      applyTheme(patch, { crossfade: target.kind !== 'video' });
      track.querySelectorAll('.agy-fs-item').forEach((el, j) => {
        el.classList.toggle('agy-fs-active', j === idx);
        if (j === idx) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
      if (hoverLbl) hoverLbl.textContent = getName(target);
      if (typeof showQuickToast === 'function') {
        showQuickToast(`${target.kind === 'video' ? '🎬' : '🖼'} ${getName(target)}`);
      }
    };

    entries.forEach((it, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `agy-fs-item${idx === activeIdxInit ? ' agy-fs-active' : ''}`;
      const thumb = getPosterThumbUrl(it.kind, it.url);
      const label = getName(it);
      btn.innerHTML = `
        ${thumb ? `<img src="${escapeHtml(thumb)}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'" />` : ''}
        <span class="agy-fs-scrim"></span>
        <span class="agy-fs-badge">${it.kind === 'video' ? 'VIDEO' : 'IMG'}</span>
        <span class="agy-fs-lbl">${escapeHtml(label)}</span>
      `;
      btn.addEventListener('mouseenter', () => {
        if (hoverLbl) hoverLbl.textContent = `${label} (${it.kind === 'video' ? 'Video' : 'Ảnh'})`;
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activateEntry(idx);
      });
      track.appendChild(btn);
    });

    bar.querySelector('#agy-fs-close').addEventListener('click', (e) => {
      e.stopPropagation();
      closeFilmstripBar();
    });
    document.body.appendChild(bar);
    const activeBtn = track.querySelector('.agy-fs-active');
    if (activeBtn) activeBtn.scrollIntoView({ inline: 'center', block: 'nearest' });

    const ac = new AbortController();
    window.__AGY_FILMSTRIP_AC__ = ac;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeFilmstripBar();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateEntry((curIdx + 1) % entries.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateEntry((curIdx - 1 + entries.length) % entries.length);
      }
    }, { capture: true, signal: ac.signal });
    setTimeout(() => {
      if (!window.__AGY_FILMSTRIP_AC__) return;
      document.addEventListener('pointerdown', (e) => {
        if (!bar.isConnected) return;
        if (bar.contains(e.target)) return;
        closeFilmstripBar();
      }, { capture: true, signal: ac.signal });
    }, 0);
    return true;
  }

  function teardownCraftDom() {
    unbindComposerSpecular();
    closeFilmstripBar();
    if (window.__AGY_CRAFT_AC__) {
      try { window.__AGY_CRAFT_AC__.abort(); } catch (e) {}
      window.__AGY_CRAFT_AC__ = null;
    }
    if (window.__AGY_TURN_IO__) {
      try { window.__AGY_TURN_IO__.disconnect(); } catch (e) {}
      window.__AGY_TURN_IO__ = null;
    }
    if (window.__AGY_AURORA_DONE_T__) {
      clearTimeout(window.__AGY_AURORA_DONE_T__);
      window.__AGY_AURORA_DONE_T__ = 0;
    }
    window.__AGY_CRAFT_SCROLLER__ = null;
    window.__AGY_SIDEBAR_SCROLLER__ = null;
    window.__AGY_ACTIVE_PATH__ = '';
    window.__AGY_ACTIVE_ROW__ = null;
    window.__AGY_LAST_MSG_CNT__ = -1;
    window.__AGY_UNREAD_DONE__ = false;
    if (typeof window.__AGY_WIDE_CLOSE__ === 'function') { try { window.__AGY_WIDE_CLOSE__(); } catch (e) {} }
    if (typeof window.__AGY_LB_CLOSE__ === 'function') { try { window.__AGY_LB_CLOSE__(); } catch (e) {} }
    [PROG_ID, AURORA_ID, SCROLL_PILL_ID, FILMSTRIP_ID, HORIZON_ID, EDGE_TOP_ID, EDGE_BOT_ID, LB_ID, FINDER_ID, WIDE_ID].forEach((id) => {
      const n = document.getElementById(id);
      if (n) n.remove();
    });
    document.querySelectorAll('.agy-mini-toc').forEach((n) => n.remove());
    document.querySelectorAll('[data-agy-chat-scroller],[data-agy-sidebar-scroller],[data-agy-side-scroller],[data-agy-active-conv],[data-agy-zoomable],[data-agy-img-chk],[data-agy-cv],[data-agy-offscreen],[data-agy-io-obs],[data-agy-toc-chk],[data-agy-toc-ready],[data-agy-callout],[data-agy-callout-chk]').forEach((el) => {
      delete el.dataset.agyChatScroller;
      delete el.dataset.agySidebarScroller;
      delete el.dataset.agySideScroller;
      delete el.dataset.agyFade;
      delete el.dataset.agyActiveConv;
      delete el.dataset.agyZoomable;
      delete el.dataset.agyImgChk;
      delete el.dataset.agyCv;
      delete el.dataset.agyOffscreen;
      delete el.dataset.agyIoObs;
      delete el.dataset.agyTocChk;
      delete el.dataset.agyTocReady;
      delete el.dataset.agyCallout;
      delete el.dataset.agyCalloutChk;
    });
  }

  function findPrimaryChatScroller(shell) {
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return null;
    let best = null;
    let bestScore = 0;
    mainBody.querySelectorAll('.overflow-y-auto').forEach((el) => {
      if (el.closest('.surface-composer, pre, table')) return;
      const h = el.clientHeight;
      if (h < 220) return;
      const overflow = Math.max(0, el.scrollHeight - h);
      const score = overflow > 0 ? (overflow + h) : (h * 0.1);
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    });
    return best;
  }

  function findSidebarScroller(shell) {
    let best = null;
    let bestOverflow = 0;
    shell.querySelectorAll('.bg-sidebar .overflow-y-auto').forEach((el) => {
      const ov = el.scrollHeight - el.clientHeight;
      if (ov > bestOverflow && el.clientHeight > 200) {
        bestOverflow = ov;
        best = el;
      }
    });
    return best;
  }

  function getMainBody(shell) {
    const cached = window.__AGY_MAIN_BODY__;
    if (cached && cached.isConnected && shell.contains(cached)) return cached;
    const found = shell.querySelector('[data-main-content-body="true"]');
    window.__AGY_MAIN_BODY__ = found || null;
    return found;
  }

  function syncObsidianCraft(shell, enabled, mainBodyOverride, msgCntOverride) {
    if (!enabled) {
      teardownCraftDom();
      return;
    }
    syncActiveSidebarRow(shell);
    bindComposerSpecular(shell);

    const mainBody = mainBodyOverride || getMainBody(shell);
    if (!mainBody) return;
    if (!mainBody.dataset.agyRelPos) {
      if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
      mainBody.dataset.agyRelPos = '1';
    }
    let bar = document.getElementById(PROG_ID);
    if (!bar || bar.parentElement !== mainBody) {
      if (bar) bar.remove();
      bar = document.createElement('div');
      bar.id = PROG_ID;
      bar.innerHTML = '<i></i>';
      mainBody.insertBefore(bar, mainBody.firstChild);
    }
    let aurora = document.getElementById(AURORA_ID);
    if (!aurora || aurora.parentElement !== mainBody) {
      if (aurora) aurora.remove();
      aurora = document.createElement('div');
      aurora.id = AURORA_ID;
      aurora.innerHTML = '<i></i>';
      mainBody.insertBefore(aurora, bar.nextSibling);
    }
    let hGlow = document.getElementById(HORIZON_ID);
    if (!hGlow || hGlow.parentElement !== mainBody) {
      if (hGlow) hGlow.remove();
      hGlow = document.createElement('div');
      hGlow.id = HORIZON_ID;
      mainBody.insertBefore(hGlow, aurora.nextSibling);
    }
    let edgeTop = document.getElementById(EDGE_TOP_ID);
    if (!edgeTop || edgeTop.parentElement !== mainBody) {
      if (edgeTop) edgeTop.remove();
      edgeTop = document.createElement('div');
      edgeTop.id = EDGE_TOP_ID;
      mainBody.appendChild(edgeTop);
    }
    let edgeBot = document.getElementById(EDGE_BOT_ID);
    if (!edgeBot || edgeBot.parentElement !== mainBody) {
      if (edgeBot) edgeBot.remove();
      edgeBot = document.createElement('div');
      edgeBot.id = EDGE_BOT_ID;
      mainBody.appendChild(edgeBot);
    }
    let scrollPill = document.getElementById(SCROLL_PILL_ID);
    if (!scrollPill || scrollPill.parentElement !== mainBody) {
      if (scrollPill) scrollPill.remove();
      scrollPill = document.createElement('button');
      scrollPill.type = 'button';
      scrollPill.id = SCROLL_PILL_ID;
      scrollPill.setAttribute('aria-label', 'Scroll to latest message');
      scrollPill.innerHTML = '<span class="agy-pill-dot"></span><span class="agy-pill-txt"></span>';
      scrollPill.addEventListener('click', (e) => {
        e.stopPropagation();
        window.__AGY_UNREAD_DONE__ = false;
        const sc = window.__AGY_CRAFT_SCROLLER__ || findPrimaryChatScroller(shell);
        if (sc) sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' });
        scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
      });
      mainBody.appendChild(scrollPill);
    }

    const fill = bar.firstElementChild;
    const cachedChat = window.__AGY_CRAFT_SCROLLER__;
    const chatSc = (cachedChat && cachedChat.isConnected) ? cachedChat : findPrimaryChatScroller(shell);
    const cachedSide = window.__AGY_SIDEBAR_SCROLLER__;
    const sideSc = (cachedSide && cachedSide.isConnected) ? cachedSide : findSidebarScroller(shell);

    const syncScrollPillState = () => {
      if (!scrollPill || !chatSc) {
        if (scrollPill) scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
        return;
      }
      const maxS = chatSc.scrollHeight - chatSc.clientHeight;
      const distBot = maxS - chatSc.scrollTop;
      if (distBot <= 120) {
        window.__AGY_UNREAD_DONE__ = false;
        scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
        return;
      }
      const thinking = shell.dataset.agyThinking === '1';
      const txtEl = scrollPill.querySelector('.agy-pill-txt');
      if (thinking && maxS >= 200 && distBot > 180) {
        if (txtEl) txtEl.textContent = 'AI đang phản hồi · ↓ Xuống cuối';
        scrollPill.classList.add('agy-pill-show', 'agy-pill-live');
        scrollPill.classList.remove('agy-pill-done');
      } else if (window.__AGY_UNREAD_DONE__ && maxS >= 200 && distBot > 180) {
        if (txtEl) txtEl.textContent = '✓ Đã trả lời xong · ↓ Xuống cuối';
        scrollPill.classList.add('agy-pill-show', 'agy-pill-done');
        scrollPill.classList.remove('agy-pill-live');
      } else {
        scrollPill.classList.remove('agy-pill-show', 'agy-pill-live', 'agy-pill-done');
      }
    };
    window.__AGY_SYNC_SCROLL_PILL__ = syncScrollPillState;

    const updateProgress = () => {
      if (!chatSc) {
        bar.classList.remove('agy-prog-on');
        edgeTop.classList.remove('agy-edge-on');
        edgeBot.classList.remove('agy-edge-on');
        syncScrollPillState();
        return;
      }
      const maxS = chatSc.scrollHeight - chatSc.clientHeight;
      edgeTop.classList.toggle('agy-edge-on', maxS >= 24 && chatSc.scrollTop > 8);
      edgeBot.classList.toggle('agy-edge-on', maxS >= 24 && (maxS - chatSc.scrollTop) > 10);
      syncActiveMapDot(shell);
      syncScrollPillState();
      if (maxS < 180) {
        bar.classList.remove('agy-prog-on');
        if (fill) fill.style.transform = 'scaleX(0)';
        return;
      }
      bar.classList.add('agy-prog-on');
      const pct = Math.max(0.02, Math.min(1, chatSc.scrollTop / maxS));
      if (fill) fill.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    let boundNew = false;
    if (chatSc && window.__AGY_CRAFT_SCROLLER__ !== chatSc) {
      boundNew = true;
      if (window.__AGY_CRAFT_AC__) {
        try { window.__AGY_CRAFT_AC__.abort(); } catch (e) {}
      }
      document.querySelectorAll('[data-agy-chat-scroller]').forEach((el) => {
        delete el.dataset.agyChatScroller;
        delete el.dataset.agyFade;
      });
      chatSc.dataset.agyChatScroller = '1';
      window.__AGY_CRAFT_SCROLLER__ = chatSc;
      const ac = new AbortController();
      window.__AGY_CRAFT_AC__ = ac;
      let raf = 0;
      const onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          updateProgress();
        });
      };
      chatSc.addEventListener('scroll', onScroll, { passive: true, signal: ac.signal });
      if (sideSc) {
        window.__AGY_SIDEBAR_SCROLLER__ = sideSc;
        sideSc.dataset.agySidebarScroller = '1';
        let sRaf = 0;
        sideSc.addEventListener('scroll', () => {
          if (sRaf) return;
          sRaf = requestAnimationFrame(() => { sRaf = 0; updateFadeAttr(sideSc); });
        }, { passive: true, signal: ac.signal });
        updateFadeAttr(sideSc);
      }
    }
    if (sideSc && (!sideSc.dataset.agySidebarScroller || window.__AGY_SIDEBAR_SCROLLER__ !== sideSc)) {
      window.__AGY_SIDEBAR_SCROLLER__ = sideSc;
      sideSc.dataset.agySidebarScroller = '1';
      if (window.__AGY_CRAFT_AC__) {
        let sRaf = 0;
        sideSc.addEventListener('scroll', () => {
          if (sRaf) return;
          sRaf = requestAnimationFrame(() => { sRaf = 0; updateFadeAttr(sideSc); });
        }, { passive: true, signal: window.__AGY_CRAFT_AC__.signal });
      }
      updateFadeAttr(sideSc);
    }
    const msgCnt = Number.isFinite(msgCntOverride) ? msgCntOverride : mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]').length;
    if (boundNew && window.__AGY_TURN_IO__) {
      try { window.__AGY_TURN_IO__.disconnect(); } catch (e) {}
      window.__AGY_TURN_IO__ = null;
      mainBody.querySelectorAll('[data-agy-io-obs]').forEach((el) => { delete el.dataset.agyIoObs; });
    }
    if (boundNew || msgCnt !== window.__AGY_LAST_MSG_CNT__) {
      window.__AGY_LAST_MSG_CNT__ = msgCnt;
      updateProgress();
      const turns = mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]');
      const keepLiveTail = 3;
      const enableFreeze = turns.length >= 10 && Boolean(chatSc);
      if (enableFreeze && typeof IntersectionObserver === 'function') {
        if (!window.__AGY_TURN_IO__) {
          window.__AGY_TURN_IO__ = new IntersectionObserver((entries) => {
            for (let i = 0; i < entries.length; i++) {
              const entry = entries[i];
              const target = entry.target;
              if (!target || !target.isConnected) continue;
              if (entry.isIntersecting) {
                if (target.dataset.agyOffscreen) delete target.dataset.agyOffscreen;
              } else {
                if (target.dataset.agyOffscreen !== '1') target.dataset.agyOffscreen = '1';
                if (target.dataset.agyCv !== '1') target.dataset.agyCv = '1';
              }
            }
          }, { root: chatSc, rootMargin: '420px 0px' });
        }
        const io = window.__AGY_TURN_IO__;
        for (let i = 0; i < turns.length; i++) {
          const el = turns[i];
          const isHistorical = i < turns.length - keepLiveTail;
          if (isHistorical) {
            if (el.dataset.agyIoObs !== '1') {
              el.dataset.agyIoObs = '1';
              io.observe(el);
            }
          } else {
            if (el.dataset.agyIoObs === '1') {
              io.unobserve(el);
              delete el.dataset.agyIoObs;
            }
            if (el.dataset.agyOffscreen) delete el.dataset.agyOffscreen;
            if (el.dataset.agyCv) delete el.dataset.agyCv;
          }
        }
      } else {
        for (let i = 0; i < turns.length; i++) {
          const el = turns[i];
          const wantCv = turns.length >= 12 && i < turns.length - 6;
          if (wantCv) {
            if (el.dataset.agyCv !== '1') el.dataset.agyCv = '1';
          } else {
            if (el.dataset.agyCv) delete el.dataset.agyCv;
            if (el.dataset.agyOffscreen) delete el.dataset.agyOffscreen;
          }
        }
      }
    }
    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    if (sideBody && sideBody.children.length > 0) {
      const spSc = sideBody.matches('.overflow-y-auto') ? sideBody : sideBody.querySelector('.overflow-y-auto');
      if (spSc && !spSc.dataset.agySideScroller) {
        spSc.dataset.agySideScroller = '1';
        if (window.__AGY_CRAFT_AC__) {
          let spRaf = 0;
          spSc.addEventListener('scroll', () => {
            if (spRaf) return;
            spRaf = requestAnimationFrame(() => { spRaf = 0; updateFadeAttr(spSc); });
          }, { passive: true, signal: window.__AGY_CRAFT_AC__.signal });
        }
        updateFadeAttr(spSc);
      }
    }
  }

  function applyCalmState(active) {
    const shell = findActiveShell();
    const st = getState();
    const vid = document.getElementById('agy-live-bg-video');
    const desired = Number.isFinite(st.videoSpeed) ? Math.max(0.25, Math.min(1.5, st.videoSpeed)) : 1.0;
    const on = Boolean(active && st.autoCalm && st.wpEnabled && !st.focusMode);
    if (shell) {
      if (on) shell.dataset.agyCalm = '1';
      else delete shell.dataset.agyCalm;
    }
    if (vid && st.wpMode === 'video') {
      const targetRate = on ? Math.max(0.25, Number((desired * 0.45).toFixed(2))) : desired;
      if (Math.abs((vid.playbackRate || 1) - targetRate) > 0.02) {
        try { vid.playbackRate = targetRate; } catch (e) {}
      }
    }
  }

  function isComposerEditable(node) {
    if (!node || node.nodeType !== 1) return false;
    const composer = node.closest('.surface-composer');
    if (!composer) return false;
    return node.matches('textarea, input[type="text"], [contenteditable="true"], [role="textbox"]')
      || Boolean(node.closest('[contenteditable="true"], [role="textbox"]'));
  }

  function bindAutoCalm() {
    if (window.__AGY_READER_CALM_BOUND__) return;
    if (window.__AGY_READER_AC__) {
      try { window.__AGY_READER_AC__.abort(); } catch (e) {}
    }
    const ac = new AbortController();
    window.__AGY_READER_AC__ = ac;
    window.__AGY_READER_CALM_BOUND__ = true;
    let outTimer = 0;

    document.addEventListener('focusin', (e) => {
      if (outTimer) { clearTimeout(outTimer); outTimer = 0; }
      if (!getState().autoCalm) return;
      if (isComposerEditable(e.target)) {
        applyCalmState(true);
      }
    }, { capture: true, signal: ac.signal });

    document.addEventListener('focusout', () => {
      if (outTimer) clearTimeout(outTimer);
      outTimer = setTimeout(() => {
        outTimer = 0;
        if (!isComposerEditable(document.activeElement)) {
          applyCalmState(false);
        }
      }, 180);
    }, { capture: true, signal: ac.signal });
  }

  function unbindAutoCalm() {
    if (window.__AGY_READER_AC__) {
      try { window.__AGY_READER_AC__.abort(); } catch (e) {}
      window.__AGY_READER_AC__ = null;
    }
    window.__AGY_READER_CALM_BOUND__ = false;
    applyCalmState(false);
  }

  function detectCodeLang(pre) {
    const code = pre.querySelector('code');
    const cls = `${pre.className || ''} ${code ? (code.className || '') : ''}`;
    const m = cls.match(/(?:language-|lang-)([a-z0-9+#-]+)/i);
    if (m) return m[1].toLowerCase();
    const ds = pre.getAttribute('data-language') || (code && code.getAttribute('data-language')) || '';
    return ds.toLowerCase();
  }

  function isShellBlock(lang, text) {
    if (['bash', 'sh', 'zsh', 'shell', 'console'].includes(lang)) return true;
    const lines = text.split('\n').slice(0, 12);
    return lines.some((l) => /^\s*\$\s+\S/.test(l));
  }

  function cleanShellText(raw) {
    return raw
      .split('\n')
      .map((line) => line.replace(/^\s*\$\s+/, ''))
      .join('\n')
      .trim();
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => false);
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return Promise.resolve(true);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function enhanceCodeBlock(pre, isRunning) {
    if (!pre || !pre.isConnected) return;
    const codeEl = pre.querySelector('code') || pre;
    const text = (codeEl.textContent || '');
    const sig = `${text.length}:${isRunning ? 1 : 0}`;
    if (pre.dataset.agyCodeReady === '1' && pre.dataset.agyCodeSig === sig) {
      if (!isRunning) pre.dataset.agyCodeDone = '1';
      return;
    }
    pre.dataset.agyCodeSig = sig;
    if (!isRunning) pre.dataset.agyCodeDone = '1';
    else delete pre.dataset.agyCodeDone;
    const lineCount = text ? text.replace(/\n$/, '').split('\n').length : 0;
    const lang = detectCodeLang(pre);
    const shortLang = LANG_SHORT[lang] || (lang ? lang.toUpperCase().slice(0, 6) : '');
    const isLong = !isRunning && (lineCount >= 26 || pre.scrollHeight > 440);
    const isUltraLong = !isRunning && lineCount >= 55;
    const isWideWorthy = lineCount >= 16 || pre.scrollWidth > pre.clientWidth + 24;
    const isSaveWorthy = !isRunning && lineCount >= 6;
    const shellMode = isShellBlock(lang, text);

    let bar = pre.querySelector(':scope > .agy-code-bar');
    if (!bar) {
      pre.dataset.agyCodeReady = '1';
      bar = document.createElement('div');
      bar.className = 'agy-code-bar';

      const meta = document.createElement('span');
      meta.className = 'agy-code-meta';
      bar.appendChild(meta);

      const wrapBtn = document.createElement('button');
      wrapBtn.type = 'button';
      wrapBtn.className = 'agy-code-pill agy-code-wrap-btn';
      wrapBtn.textContent = 'Wrap';
      wrapBtn.title = 'Bật/tắt tự xuống dòng (Word Wrap)';
      wrapBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const on = pre.classList.toggle('agy-code-wrap');
        wrapBtn.classList.toggle('active', on);
      });
      bar.appendChild(wrapBtn);
      pre.appendChild(bar);
    }

    const metaEl = bar.querySelector('.agy-code-meta');
    if (metaEl) {
      metaEl.textContent = shortLang ? `${shortLang} · ${lineCount}L` : `${lineCount}L`;
    }

    if (shellMode && !bar.querySelector('.agy-code-shcopy-btn')) {
      const shBtn = document.createElement('button');
      shBtn.type = 'button';
      shBtn.className = 'agy-code-pill agy-code-shcopy-btn';
      shBtn.textContent = '$ Copy';
      shBtn.title = 'Copy lệnh sạch (tự bỏ tiền tố $ đầu dòng)';
      shBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const curCode = (pre.querySelector('code') || pre).textContent || '';
        copyText(cleanShellText(curCode)).then(() => {
          shBtn.textContent = 'Copied ✓';
          shBtn.classList.add('active');
          setTimeout(() => {
            shBtn.textContent = '$ Copy';
            shBtn.classList.remove('active');
          }, 1200);
        });
      });
      const oldCp = bar.querySelector('.agy-code-copy-btn');
      if (oldCp) oldCp.remove();
      const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
      bar.insertBefore(shBtn, wrapBtn || null);
    } else if (!shellMode && !bar.querySelector('.agy-code-copy-btn') && !bar.querySelector('.agy-code-shcopy-btn')) {
      const cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'agy-code-pill agy-code-copy-btn';
      cpBtn.textContent = 'Copy';
      cpBtn.title = 'Sao chép nhanh toàn bộ khối code';
      cpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const curCode = (pre.querySelector('code') || pre).textContent || '';
        copyText(curCode.replace(/\n$/, '')).then(() => {
          cpBtn.textContent = 'Copied ✓';
          cpBtn.classList.add('active');
          setTimeout(() => {
            cpBtn.textContent = 'Copy';
            cpBtn.classList.remove('active');
          }, 1200);
        });
      });
      const wrapBtn = bar.querySelector('.agy-code-wrap-btn');
      bar.insertBefore(cpBtn, wrapBtn || null);
    }

    if (isSaveWorthy && !bar.querySelector('.agy-code-save-btn')) {
      const EXT_MAP = { python: 'py', py: 'py', javascript: 'js', js: 'js', jsx: 'jsx', typescript: 'ts', ts: 'ts', tsx: 'tsx', bash: 'sh', sh: 'sh', zsh: 'zsh', shell: 'sh', rust: 'rs', rs: 'rs', cpp: 'cpp', 'c++': 'cpp', c: 'c', sql: 'sql', json: 'json', yaml: 'yml', yml: 'yml', html: 'html', xml: 'xml', css: 'css', go: 'go', java: 'java', php: 'php', ruby: 'rb', md: 'md', markdown: 'md' };
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'agy-code-pill agy-code-save-btn';
      sBtn.textContent = '↓';
      sBtn.title = 'Tải nhanh khối code về máy (.py/.sh/.json/...)';
      sBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const curCode = ((pre.querySelector('code') || pre).textContent || '').replace(/\n$/, '');
        const ext = EXT_MAP[detectCodeLang(pre)] || 'txt';
        const fname = `snippet-${Date.now().toString(36).slice(-4)}.${ext}`;
        const blob = new Blob([curCode + '\n'], { type: 'text/plain;charset=utf-8' });
        const u = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = u;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 3000);
        sBtn.textContent = '✓';
        sBtn.classList.add('active');
        setTimeout(() => { sBtn.textContent = '↓'; sBtn.classList.remove('active'); }, 1100);
        if (typeof showQuickToast === 'function') showQuickToast(`↓ Đã tải ${fname}`);
      });
      bar.appendChild(sBtn);
    }

    if (isWideWorthy && !bar.querySelector('.agy-code-wide-btn')) {
      const wBtn = document.createElement('button');
      wBtn.type = 'button';
      wBtn.className = 'agy-code-pill agy-code-wide-btn';
      wBtn.textContent = 'Rộng';
      wBtn.title = 'Mở rộng khối code 92% chiều ngang màn hình';
      wBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const lbl = shortLang ? `Code Inspector · ${shortLang} (${lineCount} dòng)` : `Code Inspector (${lineCount} dòng)`;
        openWideInspector('code', pre, lbl);
      });
      bar.appendChild(wBtn);
    }

    if (isUltraLong && !pre.dataset.agyUserToggled && !pre.dataset.agyAutoFolded) {
      pre.dataset.agyAutoFolded = '1';
      pre.classList.add('agy-code-collapsed');
    }

    let foldBtn = bar.querySelector('.agy-code-fold-btn');
    if (isLong && !foldBtn) {
      foldBtn = document.createElement('button');
      foldBtn.type = 'button';
      foldBtn.className = 'agy-code-pill agy-code-fold-btn';
      const syncLbl = () => {
        const collapsed = pre.classList.contains('agy-code-collapsed');
        const curLines = Math.max(1, ((pre.querySelector('code') || pre).textContent || '').replace(/\n$/, '').split('\n').length);
        foldBtn.textContent = collapsed ? `Mở (${curLines}L)` : `Gọn (${curLines}L)`;
        foldBtn.classList.toggle('active', collapsed);
      };
      foldBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pre.dataset.agyUserToggled = '1';
        pre.classList.toggle('agy-code-collapsed');
        syncLbl();
      });
      syncLbl();
      const afterMeta = metaEl ? metaEl.nextSibling : bar.firstChild;
      bar.insertBefore(foldBtn, afterMeta);
    } else if (foldBtn) {
      const collapsed = pre.classList.contains('agy-code-collapsed');
      foldBtn.textContent = collapsed ? `Mở (${lineCount}L)` : `Gọn (${lineCount}L)`;
      foldBtn.classList.toggle('active', collapsed);
    }

    // Smart Diff & Terminal Log Enhancer (plain finalized blocks <= 400L; byte-identical textContent!)
    if (!isRunning && lineCount > 0 && lineCount <= 400 && !codeEl.dataset.agyRichDone && codeEl.children.length === 0) {
      const isDiff = lang === 'diff' || lang === 'patch' || (/^(?:@@\s-\d|diff --git |\+\+\+ |--- )/m.test(text) && /^[+-][^+-]/m.test(text));
      const isLog = !isDiff && /(?:^|\n)\s*(?:\[(?:OK|WARN|ERR|ERROR|INFO|PASS|FAIL)\]|(?:ERROR|WARN(?:ING)?|FATAL|Traceback|Exception)\b)/m.test(text);
      if (isDiff || isLog) {
        codeEl.dataset.agyRichDone = '1';
        const lines = text.split('\n');
        const frag = document.createDocumentFragment();
        for (let li = 0; li < lines.length; li++) {
          const ln = lines[li];
          let cls = '';
          if (isDiff) {
            if (/^\+(?!\+\+)/.test(ln)) cls = 'agy-ln agy-diff-add';
            else if (/^-(?!--)/.test(ln)) cls = 'agy-ln agy-diff-del';
            else if (/^@@\s/.test(ln)) cls = 'agy-ln agy-diff-hunk';
          } else {
            if (/\b(?:ERROR|FATAL|FAIL|Traceback|Exception)\b|\[(?:ERR|ERROR|FAIL)\]/i.test(ln)) cls = 'agy-ln agy-log-err';
            else if (/\bWARN(?:ING)?\b|\[WARN\]/i.test(ln)) cls = 'agy-ln agy-log-warn';
            else if (/\[OK\]|\bPASS(?:ED)?\b|^\s*✓/.test(ln)) cls = 'agy-ln agy-log-ok';
          }
          if (cls) {
            const sp = document.createElement('span');
            sp.className = cls;
            sp.textContent = ln;
            frag.appendChild(sp);
          } else {
            frag.appendChild(document.createTextNode(ln));
          }
          if (li < lines.length - 1) frag.appendChild(document.createTextNode('\n'));
        }
        codeEl.textContent = '';
        codeEl.appendChild(frag);
      }
    }
  }

  function syncCodeBlocks(shell, enabled) {
    if (window.__AGY_CODE_SLICE_RAF__) {
      cancelAnimationFrame(window.__AGY_CODE_SLICE_RAF__);
      window.__AGY_CODE_SLICE_RAF__ = 0;
    }
    if (!enabled) {
      shell.querySelectorAll('[data-testid="agent-response"] pre, [data-side-panel-body="true"] pre').forEach((pre) => {
        const bar = pre.querySelector(':scope > .agy-code-bar');
        if (bar) bar.remove();
        pre.classList.remove('agy-code-wrap', 'agy-code-collapsed');
        delete pre.dataset.agyCodeReady;
        delete pre.dataset.agyCodeSig;
        delete pre.dataset.agyCodeDone;
        delete pre.dataset.agyAutoFolded;
      });
      return;
    }
    const isRunning = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    const pres = Array.from(shell.querySelectorAll(
      isRunning
        ? '[data-testid="agent-response"] pre, [data-side-panel-body="true"] pre'
        : '[data-testid="agent-response"] pre:not([data-agy-code-done]), [data-side-panel-body="true"] pre:not([data-agy-code-done])'
    ));
    if (!pres.length) return;
    if (pres.length <= 4) {
      for (let i = 0; i < pres.length; i++) enhanceCodeBlock(pres[i], isRunning);
      return;
    }
    // Time-Sliced Frame Scheduler (4ms budget per RAF for ProMotion 120Hz fluidity)
    const vh = window.innerHeight || 900;
    const visible = [];
    const deferred = [];
    for (let i = 0; i < pres.length; i++) {
      const r = pres[i].getBoundingClientRect();
      if (r.bottom >= -180 && r.top <= vh + 180) visible.push(pres[i]);
      else deferred.push(pres[i]);
    }
    const queue = [...visible, ...deferred];
    let idx = 0;
    const runSlice = () => {
      window.__AGY_CODE_SLICE_RAF__ = 0;
      const deadline = performance.now() + 4.0;
      while (idx < queue.length) {
        enhanceCodeBlock(queue[idx++], isRunning);
        if (idx >= visible.length && performance.now() >= deadline) break;
      }
      if (idx < queue.length) {
        window.__AGY_CODE_SLICE_RAF__ = requestAnimationFrame(runSlice);
      }
    };
    runSlice();
  }

  // Clean Shot Pro: Non-destructive Privacy Redaction (JWT, API Keys, Bearer, Private IPv4, /Users/*)
  const REDACT_RE = /(?:eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*|Bearer\s+[A-Za-z0-9._~+/-]{14,}=*|\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{18,}|AKIA[0-9A-Z]{16})\b|\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b|\/Users\/[A-Za-z0-9._-]+)/g;

  function unwrapRedactions() {
    document.querySelectorAll('span.agy-redact-hit').forEach((sp) => {
      const parent = sp.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(sp.textContent || ''), sp);
      parent.normalize();
    });
  }

  function applyRedactions(shell) {
    if (!shell) return 0;
    const roots = shell.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"], [data-side-panel-body="true"]');
    let hits = 0;
    roots.forEach((rootEl) => {
      const tw = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          const p = n.parentElement;
          if (!p || p.classList.contains('agy-redact-hit') || p.closest('.agy-code-bar, .agy-tbl-bar, button, style, script')) {
            return NodeFilter.FILTER_REJECT;
          }
          return n.nodeValue && n.nodeValue.length >= 8 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        }
      });
      const textNodes = [];
      let cur;
      while ((cur = tw.nextNode())) textNodes.push(cur);
      for (let i = 0; i < textNodes.length; i++) {
        const tn = textNodes[i];
        const val = tn.nodeValue || '';
        REDACT_RE.lastIndex = 0;
        if (!REDACT_RE.test(val)) continue;
        REDACT_RE.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let m;
        while ((m = REDACT_RE.exec(val)) !== null) {
          if (m.index > lastIdx) frag.appendChild(document.createTextNode(val.slice(lastIdx, m.index)));
          const sp = document.createElement('span');
          sp.className = 'agy-redact-hit';
          sp.title = 'REDACTED (⌃⌥R để hiện lại)';
          sp.textContent = m[0];
          frag.appendChild(sp);
          lastIdx = m.index + m[0].length;
          hits++;
        }
        if (lastIdx < val.length) frag.appendChild(document.createTextNode(val.slice(lastIdx)));
        if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      }
    });
    return hits;
  }

  function toggleRedactMode(forceState) {
    const root = document.documentElement;
    if (!root) return false;
    const next = forceState !== undefined ? Boolean(forceState) : (root.dataset.agyRedact !== '1');
    if (next) {
      root.dataset.agyRedact = '1';
      const cnt = applyRedactions(findActiveShell());
      if (typeof showQuickToast === 'function') {
        showQuickToast(`🛡 Privacy Redact: BẬT (Đã che ${cnt} chuỗi nhạy cảm · ⌃⌥R để tắt)`);
      }
    } else {
      delete root.dataset.agyRedact;
      unwrapRedactions();
      if (typeof showQuickToast === 'function') showQuickToast('🛡 Privacy Redact: TẮT (Đã khôi phục nguyên bản)');
    }
    return next;
  }

  function extractUserPreview(msgEl, fallbackNum) {
    const bubble = msgEl.querySelector('.agy-user-bubble');
    let raw = bubble ? (bubble.textContent || '') : (msgEl.textContent || '');
    raw = raw
      .replace(/^\s*You\s+said\s*/i, '')
      .replace(/\s+\d+\s*[smhdw]\s+ago\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    return raw.slice(0, 62) || `Câu hỏi #${fallbackNum}`;
  }

  function getConvKey() {
    return (location.pathname || '/').replace(/\/+$/, '') || '/';
  }

  function readAllPins() {
    try {
      const raw = localStorage.getItem(PIN_STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function getConvPins(convKey) {
    const all = readAllPins();
    const arr = all[convKey];
    if (!Array.isArray(arr)) return [];
    return Array.from(new Set(arr.filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
  }

  function toggleConvPin(convKey, idx) {
    const all = readAllPins();
    const cur = getConvPins(convKey);
    const has = cur.includes(idx);
    const next = has ? cur.filter((x) => x !== idx) : [...cur, idx].sort((a, b) => a - b);
    if (next.length === 0) delete all[convKey];
    else all[convKey] = next;
    const keys = Object.keys(all);
    if (keys.length > 40) {
      keys.slice(0, keys.length - 40).forEach((k) => delete all[k]);
    }
    try { localStorage.setItem(PIN_STORE_KEY, JSON.stringify(all)); } catch (e) {}
    window.__AGY_PIN_VER__ = (window.__AGY_PIN_VER__ || 0) + 1;
    window.__AGY_MAP_FAST__ = '';
    return !has;
  }

  function removeConvMap() {
    const m = document.getElementById(MAP_ID);
    if (m) m.remove();
    const t = document.getElementById(TIP_ID);
    if (t) t.remove();
    window.__AGY_MAP_SIG__ = '';
    window.__AGY_MAP_FAST__ = '';
  }

  function jumpToMessage(shell, idx) {
    const curMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
    flashElement(curMsgs[idx]);
  }

  function syncConvMap(shell, enabled, focusMode) {
    if (!enabled || focusMode) {
      removeConvMap();
      return;
    }
    const msgs = shell.querySelectorAll('[data-testid="user-message"]');
    if (msgs.length < 3) {
      removeConvMap();
      return;
    }
    const convKey = getConvKey();
    const fastKey = `${convKey}|${msgs.length}|${window.__AGY_PIN_VER__ || 0}`;
    if (window.__AGY_MAP_FAST__ === fastKey && document.getElementById(MAP_ID)) return;
    window.__AGY_MAP_FAST__ = fastKey;
    const msgArr = Array.from(msgs);
    const pins = getConvPins(convKey).filter((idx) => idx < msgArr.length);
    const pinSet = new Set(pins);
    const maxItems = 24;
    const offset = msgArr.length > maxItems ? msgArr.length - maxItems : 0;
    const slice = msgArr.slice(offset);
    const sig = `${convKey}|${msgArr.length}|${pins.join(',')}|${slice.map((m, i) => extractUserPreview(m, offset + i + 1).slice(0, 18)).join('~')}`;
    if (window.__AGY_MAP_SIG__ === sig && document.getElementById(MAP_ID)) {
      syncActiveMapDot(shell);
      return;
    }
    window.__AGY_MAP_SIG__ = sig;

    let rail = document.getElementById(MAP_ID);
    if (!rail) {
      rail = document.createElement('nav');
      rail.id = MAP_ID;
      rail.setAttribute('aria-label', 'Conversation Map');
      document.body.appendChild(rail);
    }
    rail.classList.toggle('agy-has-pins', pins.length > 0);

    let tip = document.getElementById(TIP_ID);
    if (!tip) {
      tip = document.createElement('div');
      tip.id = TIP_ID;
      document.body.appendChild(tip);
    }

    const pinNavHtml = pins.length > 0
      ? `<button type="button" class="agy-map-nav agy-map-pin-btn" data-nav="pin" title="Nhảy qua tin nhắn đã ghim (${pins.length}) · ⌃⌥G">★</button>`
      : '';

    const html = [
      pinNavHtml,
      '<button type="button" class="agy-map-nav" data-nav="top" title="Lên đầu cuộc trò chuyện">↑</button>',
      ...slice.map((m, idx) => {
        const realIdx = offset + idx;
        const num = realIdx + 1;
        const pinned = pinSet.has(realIdx);
        const preview = extractUserPreview(m, num);
        const label = pinned
          ? `★ #${num} · ${preview} (Chuột phải bỏ ghim)`
          : `#${num} · ${preview} (Chuột phải để ghim)`;
        return `<button type="button" class="agy-map-dot${pinned ? ' agy-map-pinned' : ''}" data-m-idx="${realIdx}" data-tip="${escapeHtml(label)}"></button>`;
      }),
      '<button type="button" class="agy-map-nav" data-nav="bottom" title="Xuống cuối cuộc trò chuyện">↓</button>',
    ].join('');
    rail.innerHTML = html;

    const hideTip = () => { tip.style.display = 'none'; };
    rail.onmouseleave = hideTip;

    rail.querySelectorAll('.agy-map-nav').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nav = btn.dataset.nav;
        if (nav === 'pin') {
          jumpNextPin();
          return;
        }
        const curMsgs = Array.from(shell.querySelectorAll('[data-testid="user-message"]'));
        const target = nav === 'top'
          ? curMsgs[0]
          : (shell.querySelector('[data-testid="agent-response"]:last-of-type') || curMsgs[curMsgs.length - 1]);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: nav === 'top' ? 'start' : 'end' });
      });
    });

    rail.querySelectorAll('.agy-map-dot').forEach((dot) => {
      const idx = parseInt(dot.dataset.mIdx || '0', 10);
      dot.addEventListener('mouseenter', () => {
        const rect = dot.getBoundingClientRect();
        tip.textContent = dot.dataset.tip || '';
        tip.style.display = 'block';
        tip.style.right = `${Math.max(36, window.innerWidth - rect.left + 10)}px`;
        tip.style.top = `${Math.max(12, Math.min(window.innerHeight - 40, rect.top - 10))}px`;
      });
      dot.addEventListener('mouseleave', hideTip);
      const doPin = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pinnedNow = toggleConvPin(convKey, idx);
        window.__AGY_MAP_SIG__ = '';
        hideTip();
        if (typeof showQuickToast === 'function') {
          showQuickToast(pinnedNow ? `★ Đã ghim câu hỏi #${idx + 1} trên Chat Map` : `Đã bỏ ghim câu hỏi #${idx + 1}`);
        }
        syncConvMap(shell, enabled, focusMode);
      };
      dot.addEventListener('contextmenu', doPin);
      dot.addEventListener('click', (e) => {
        if (e.altKey) {
          doPin(e);
          return;
        }
        jumpToMessage(shell, idx);
      });
    });
    syncActiveMapDot(shell);
  }

  function syncHidePromo(shell, enabled) {
    if (!enabled) {
      document.querySelectorAll('[data-agy-promo="1"]').forEach((el) => {
        el.style.removeProperty('display');
        delete el.dataset.agyPromo;
      });
      return;
    }
    if (!document.body) return;
    const poppers = document.querySelectorAll('[data-radix-popper-content-wrapper]');
    if (!poppers.length) return;
    for (let p = 0; p < poppers.length; p++) {
      const nodes = poppers[p].querySelectorAll('[role="menuitem"],button,a,[role="button"]');
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (el.dataset.agyPromo === '1') continue;
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (/Google\s+AI\s+(Pro|Ultra|Free).*Upgrade/i.test(txt) && !/View\s+Usage/i.test(txt) && txt.length < 80) {
          el.dataset.agyPromo = '1';
          el.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }

  // ==================== V16: PROCEDURAL AMBIENT SOUNDSCAPE (0 MB WEB AUDIO) ====================
  const AMBIENT_META = {
    off: { label: 'Tắt', icon: '🔇' },
    rain: { label: 'Pine Rain', icon: '🌧' },
    brown: { label: 'Brown Noise', icon: '〰' },
    wind: { label: 'Night Wind', icon: '༄' }
  };
  const AMBIENT_ORDER = ['off', 'rain', 'brown', 'wind'];
  const POMO_PRESETS = { '25/5': [25, 5], '50/10': [50, 10], '15/3': [15, 3] };

  function buildSeamlessNoiseBuffer(audioCtx, mode) {
    const sr = audioCtx.sampleRate || 44100;
    const len = sr * 6;
    const buf = audioCtx.createBuffer(2, len, sr);
    const fadeN = Math.floor(sr * 0.18);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      if (mode === 'brown') {
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.022 * w) / 1.022;
          data[i] = Math.max(-1, Math.min(1, last * 3.2));
        }
      } else {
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

  function createAmbientEngine(mode, volPct) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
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
    let lfo = null;

    if (mode === 'rain') {
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 230;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2900;
      const shelf = ac.createBiquadFilter();
      shelf.type = 'lowshelf';
      shelf.frequency.value = 180;
      shelf.gain.value = 2.2;
      lfo = ac.createOscillator();
      lfo.frequency.value = 0.11;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 420;
      lfo.connect(lfoGain).connect(lp.frequency);
      src.connect(hp).connect(lp).connect(shelf).connect(master);
      lfo.start();
    } else if (mode === 'brown') {
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 380;
      lp.Q.value = 0.6;
      src.connect(lp).connect(master);
    } else {
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 340;
      bp.Q.value = 2.2;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1050;
      lfo = ac.createOscillator();
      lfo.frequency.value = 0.075;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 145;
      lfo.connect(lfoGain).connect(bp.frequency);
      src.connect(bp).connect(lp).connect(master);
      lfo.start();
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
          master.gain.linearRampToValueAtTime(target, now + 0.4);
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
        try { if (lfo) lfo.stop(); } catch (e) {}
        try { ac.close(); } catch (e) {}
      }
    };
    const gainScale = mode === 'brown' ? 0.42 : (mode === 'wind' ? 0.38 : 0.30);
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
    const mode = AMBIENT_META[st.ambientSound] ? st.ambientSound : 'off';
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
    const gainScale = mode === 'brown' ? 0.42 : (mode === 'wind' ? 0.38 : 0.30);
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
    const next = AMBIENT_META[mode] ? mode : 'off';
    if (typeof applyTheme === 'function') applyTheme({ ambientSound: next });
    syncAmbientAudio({ ...getState(), ambientSound: next });
    if (!silent && typeof showQuickToast === 'function') {
      const m = AMBIENT_META[next];
      showQuickToast(next === 'off' ? '🔇 Đã tắt âm thanh nền' : `${m.icon} Âm thanh nền: ${m.label}`);
    }
    updateMicroHud();
  }

  function cycleAmbientSound() {
    const cur = getState().ambientSound || 'off';
    const next = AMBIENT_ORDER[(AMBIENT_ORDER.indexOf(cur) + 1) % AMBIENT_ORDER.length];
    setAmbientSound(next, false);
  }

  // ==================== V16: MINI FOCUS TIMER (POMODORO) ====================
  function playSoftChime() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ac = new AudioCtx();
      const now = ac.currentTime;
      [[528, 0], [660, 0.16]].forEach(([freq, delay]) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(0.08, now + delay + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.95);
        osc.connect(g).connect(ac.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 1.0);
      });
      setTimeout(() => { try { ac.close(); } catch (e) {} }, 1350);
    } catch (e) {}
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

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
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
      playSoftChime();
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
    updateMicroHud();
    updateClockPomoSub();
  }

  function togglePomo() {
    const ps = readPomo();
    const [fm, bm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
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
    updateMicroHud();
    updateClockPomoSub();
    return ps;
  }

  function resetPomo(silent = false) {
    const [fm] = POMO_PRESETS[getState().pomoPreset] || [25, 5];
    const ps = { active: false, paused: false, phase: 'focus', totalSec: fm * 60, remSec: fm * 60, endAt: 0, doneCount: readPomo().doneCount || 0 };
    savePomo(ps);
    syncPomoInterval();
    updateMicroHud();
    updateClockPomoSub();
    if (!silent && typeof showQuickToast === 'function') showQuickToast(`↺ Đã đặt lại Pomodoro (${fm}p)`);
    return ps;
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

  // ==================== V16: DISCREET EDGE MICRO-HUD ====================
  function removeMicroHud() {
    const el = document.getElementById(HUD_ID);
    if (el) el.remove();
    window.__AGY_HUD_SIG__ = '';
  }

  function updateMicroHud(force = false) {
    const hud = document.getElementById(HUD_ID);
    if (!hud) return;
    const st = getState();
    const ps = readPomo();
    const hudSig = `${st.videoPaused ? 1 : 0}|${st.ambientSound}|${ps.active ? 1 : 0}|${ps.paused ? 1 : 0}|${ps.remSec}|${ps.phase}|${st.zenMode ? 1 : 0}|${st.jarvisMode ? 1 : 0}`;
    if (!force && window.__AGY_HUD_SIG__ === hudSig) return;
    window.__AGY_HUD_SIG__ = hudSig;
    const soundOn = st.ambientSound && st.ambientSound !== 'off';
    hud.classList.toggle('agy-hud-active', Boolean(soundOn || ps.active || st.zenMode || st.jarvisMode));

    const playBtn = hud.querySelector('[data-hud="play"]');
    if (playBtn) {
      playBtn.textContent = st.videoPaused ? '▶' : '⏸';
      playBtn.title = st.videoPaused ? 'Phát tiếp video nền (⌃⌥P)' : 'Tạm dừng video nền (⌃⌥P)';
      playBtn.classList.toggle('agy-hud-on', Boolean(st.videoPaused));
    }
    const sndBtn = hud.querySelector('[data-hud="sound"]');
    if (sndBtn) {
      const m = AMBIENT_META[st.ambientSound] || AMBIENT_META.off;
      sndBtn.textContent = soundOn ? m.icon : '♪';
      sndBtn.title = soundOn ? `Âm thanh: ${m.label} (bấm để đổi / tắt)` : 'Bật âm thanh nền tập trung (Pine Rain / Brown / Wind)';
      sndBtn.classList.toggle('agy-hud-on', Boolean(soundOn));
    }
    const pomoBtn = hud.querySelector('[data-hud="pomo"]');
    if (pomoBtn) {
      const txtEl = pomoBtn.querySelector('.agy-hud-pomo-txt');
      if (txtEl) txtEl.textContent = ps.active ? fmtMMSS(ps.remSec) : '';
      pomoBtn.classList.toggle('agy-hud-on', Boolean(ps.active && !ps.paused));
      pomoBtn.title = ps.active
        ? `Pomodoro (${ps.phase === 'focus' ? 'Focus' : 'Nghỉ'}) · Bấm để ${ps.paused ? 'tiếp tục' : 'tạm dừng'} · Chuột phải đặt lại`
        : `Bắt đầu Pomodoro ${st.pomoPreset || '25/5'} (Chuột phải để đặt lại)`;
    }
    const bar = hud.querySelector('.agy-hud-bar');
    if (bar) {
      if (ps.active && ps.totalSec > 0) {
        const pct = Math.max(0.02, Math.min(1, 1 - (ps.remSec / ps.totalSec)));
        bar.style.opacity = '0.9';
        bar.style.transform = `scaleX(${pct.toFixed(4)})`;
      } else {
        bar.style.opacity = '0';
        bar.style.transform = 'scaleX(0)';
      }
    }
    const zenBtn = hud.querySelector('[data-hud="zen"]');
    if (zenBtn) {
      zenBtn.classList.toggle('agy-hud-on', Boolean(st.zenMode));
      zenBtn.title = st.zenMode ? 'Tắt Zen Reader Mode (⌃⌥Z)' : 'Bật Zen Reader Mode (⌃⌥Z)';
    }
    const jarvisBtn = hud.querySelector('[data-hud="jarvis"]');
    if (jarvisBtn) {
      jarvisBtn.classList.toggle('agy-hud-on', Boolean(st.jarvisMode));
      jarvisBtn.title = st.jarvisMode ? 'Tắt J.A.R.V.I.S. HUD Mode (⌃⌥J)' : 'Bật J.A.R.V.I.S. HUD Mode + Nền 3D Neural Core (⌃⌥J)';
    }
  }

  function syncMicroHud(shell, enabled) {
    if (!enabled) {
      removeMicroHud();
      return;
    }
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    if (!mainBody) return;
    if (!mainBody.dataset.agyRelPos) {
      if (getComputedStyle(mainBody).position === 'static') mainBody.style.position = 'relative';
      mainBody.dataset.agyRelPos = '1';
    }
    let hud = document.getElementById(HUD_ID);
    let created = false;
    if (!hud || hud.parentElement !== mainBody) {
      created = true;
      if (hud) hud.remove();
      hud = document.createElement('div');
      hud.id = HUD_ID;
      hud.innerHTML = `
        <button type="button" data-hud="play" aria-label="Play or pause video">⏸</button>
        <button type="button" data-hud="next-scene" title="Chuyển cảnh nền tiếp theo (⌃⌥N)" aria-label="Next wallpaper scene">⏭</button>
        <span class="agy-hud-sep"></span>
        <button type="button" data-hud="sound" aria-label="Cycle ambient soundscape">♪</button>
        <button type="button" data-hud="pomo" aria-label="Toggle Pomodoro focus timer"><span>⏱</span><span class="agy-hud-pomo-txt"></span></button>
        <span class="agy-hud-sep"></span>
        <button type="button" data-hud="zen" aria-label="Toggle Zen Reader">◎</button>
        <button type="button" data-hud="jarvis" aria-label="Toggle J.A.R.V.I.S. HUD Mode">◈</button>
        <button type="button" data-hud="dock" title="Mở nhanh Custom Theme Studio (Dock phải)" aria-label="Open Docked Studio">◨</button>
        <i class="agy-hud-bar"></i>
      `;
      hud.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button[data-hud]') : null;
        if (!btn) return;
        e.stopPropagation();
        const act = btn.dataset.hud;
        if (act === 'play' && typeof applyTheme === 'function') {
          const next = !getState().videoPaused;
          applyTheme({ videoPaused: next });
          if (typeof showQuickToast === 'function') showQuickToast(next ? '⏸ Đã tạm dừng video nền' : '▶ Tiếp tục phát video nền');
          updateMicroHud();
        } else if (act === 'next-scene' && typeof cycleNextScene === 'function') {
          cycleNextScene(1, true);
        } else if (act === 'sound') {
          cycleAmbientSound();
        } else if (act === 'pomo') {
          togglePomo();
        } else if (act === 'zen' && typeof applyTheme === 'function') {
          const next = !getState().zenMode;
          applyTheme({ zenMode: next });
          if (typeof showQuickToast === 'function') showQuickToast(next ? 'Zen Reader: BẬT (⌃⌥Z)' : 'Zen Reader: TẮT');
          updateMicroHud();
        } else if (act === 'jarvis' && typeof applyTheme === 'function') {
          const next = !getState().jarvisMode;
          applyTheme({ jarvisMode: next }, { crossfade: true });
          if (typeof showQuickToast === 'function') showQuickToast(next ? '◈ J.A.R.V.I.S. HUD Mode: BẬT (⌃⌥J)' : '◈ J.A.R.V.I.S. HUD Mode: TẮT');
          updateMicroHud();
        } else if (act === 'dock' && typeof openCustomThemeModal === 'function') {
          window.__AGY_STUDIO_DOCKED__ = true;
          openCustomThemeModal();
        }
      });
      hud.addEventListener('contextmenu', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button[data-hud="pomo"]') : null;
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        resetPomo(false);
      });
      mainBody.appendChild(hud);
    }
    updateMicroHud(created);
  }

  // ==================== UNIFIED PROCEDURAL STAGE SFX ENGINE (0 MB, AUTO-CLOSING) ====================
  function getSharedSfxCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!window.__AGY_SFX_CTX__ || window.__AGY_SFX_CTX__.state === 'closed') {
      window.__AGY_SFX_CTX__ = new AC();
    }
    const ctxA = window.__AGY_SFX_CTX__;
    if (ctxA.state === 'suspended') {
      ctxA.resume().catch(() => {});
    }
    if (window.__AGY_SFX_IDLE_T__) clearTimeout(window.__AGY_SFX_IDLE_T__);
    window.__AGY_SFX_IDLE_T__ = setTimeout(() => {
      window.__AGY_SFX_IDLE_T__ = 0;
      if (window.__AGY_SFX_CTX__) {
        try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
        window.__AGY_SFX_CTX__ = null;
      }
    }, 6000);
    return ctxA;
  }

  function playStageSfx(kind, opts = {}) {
    const st = getState();
    if (!opts.force && st.bootSfx === false) return false;
    try {
      const ctxA = getSharedSfxCtx();
      if (!ctxA) return false;
      const isJarvis = opts.jarvis !== undefined ? Boolean(opts.jarvis) : Boolean(st.jarvisMode);
      const fire = () => {
        if (ctxA.state !== 'running') return;
        const nowA = ctxA.currentTime;
        const tone = (f0, f1, delay, dur, vol, type = 'sine') => {
          const osc = ctxA.createOscillator();
          const gain = ctxA.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(f0, nowA + delay);
          if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, nowA + delay + dur);
          gain.gain.setValueAtTime(0.0001, nowA + delay);
          gain.gain.linearRampToValueAtTime(vol, nowA + delay + Math.min(0.014, dur * 0.25));
          gain.gain.exponentialRampToValueAtTime(0.0001, nowA + delay + dur);
          osc.connect(gain).connect(ctxA.destination);
          osc.start(nowA + delay);
          osc.stop(nowA + delay + dur + 0.02);
        };

        if (kind === 'task_start') {
          if (isJarvis) {
            tone(880, 1320, 0, 0.055, 0.014, 'triangle');
            tone(1760, 1540, 0.032, 0.04, 0.008, 'sine');
          } else {
            tone(523.25, 523.25, 0, 0.065, 0.013, 'sine');
            tone(659.25, 659.25, 0.042, 0.095, 0.014, 'triangle');
          }
        } else if (kind === 'task_done') {
          if (isJarvis) {
            tone(660, 990, 0, 0.11, 0.014, 'triangle');
            tone(990, 1320, 0.075, 0.19, 0.015, 'sine');
            tone(330, 330, 0.05, 0.28, 0.009, 'sine');
          } else {
            tone(587.33, 587.33, 0, 0.14, 0.013, 'sine');
            tone(739.99, 739.99, 0.065, 0.16, 0.013, 'sine');
            tone(880.0, 880.0, 0.13, 0.24, 0.014, 'sine');
            tone(1174.66, 1174.66, 0.18, 0.30, 0.009, 'triangle');
          }
        } else if (kind === 'mode_on') {
          tone(196, 620, 0, 0.16, 0.016, 'triangle');
          tone(880, 1318.5, 0.09, 0.14, 0.013, 'sine');
          tone(1318.5, 1318.5, 0.17, 0.19, 0.010, 'sine');
        } else if (kind === 'mode_off') {
          tone(740, 310, 0, 0.14, 0.014, 'sine');
          tone(440, 220, 0.05, 0.12, 0.009, 'triangle');
        } else if (kind === 'skin') {
          tone(980, 1480, 0, 0.032, 0.013, 'triangle');
        } else if (kind === 'pet_happy') {
          if (isJarvis) {
            tone(820, 1280, 0, 0.065, 0.014, 'triangle');
            tone(1160, 960, 0.06, 0.08, 0.012, 'sine');
          } else {
            tone(640, 920, 0, 0.085, 0.014, 'sine');
            tone(142, 126, 0.04, 0.14, 0.011, 'triangle');
          }
        } else if (kind === 'pet_spin') {
          if (isJarvis) {
            tone(460, 1520, 0, 0.18, 0.014, 'triangle');
            tone(1320, 1760, 0.16, 0.09, 0.012, 'sine');
          } else {
            tone(783.99, 783.99, 0, 0.07, 0.012, 'sine');
            tone(987.77, 987.77, 0.055, 0.08, 0.012, 'sine');
            tone(1318.5, 1318.5, 0.11, 0.14, 0.013, 'sine');
          }
        } else if (kind === 'pet_sleep') {
          tone(isJarvis ? 660 : 520, isJarvis ? 260 : 330, 0, 0.16, 0.012, 'sine');
        } else if (kind === 'pet_wake') {
          tone(isJarvis ? 440 : 420, isJarvis ? 880 : 690, 0, 0.11, 0.013, 'sine');
        }
      };
      if (ctxA.state === 'running') fire();
      else ctxA.resume().then(fire).catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  }

  // ==================== INTERACTIVE DUAL-MODE COMPOSER PET (P4 YUKI SHIBA <-> J2-B SOLARIS SENTIENT) ====================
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
    if (document.documentElement) delete document.documentElement.dataset.agyPet;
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

  function notifyPetTaskDone() {
    const pet = document.getElementById(PET_ID);
    if (!pet || pet.dataset.agyPetSleep === '1') return;
    const isJ = Boolean(getState().jarvisMode);
    pet.classList.remove('agy-pet-happy', 'agy-pet-done');
    void pet.offsetWidth;
    pet.classList.add('agy-pet-happy', 'agy-pet-done');
    spawnPetSpark(pet, isJ ? '◈' : '✦');
    showPetBubble(pet, isJ ? 'TASK VERIFIED · ✓' : 'Xong rồi nè! ✓', 2300);
    if (window.__AGY_PET_DONE_T__) clearTimeout(window.__AGY_PET_DONE_T__);
    window.__AGY_PET_DONE_T__ = setTimeout(() => {
      window.__AGY_PET_DONE_T__ = 0;
      const el = document.getElementById(PET_ID);
      if (el) el.classList.remove('agy-pet-happy', 'agy-pet-done');
    }, 1800);
  }

  function syncComposerPet(shell, enabled) {
    if (!enabled || !shell) {
      removeComposerPet();
      return;
    }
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
            <stop offset="76%" stop-color="var(--agy-j-accent, #f5b041)"/>
            <stop offset="100%" stop-color="var(--agy-j-accent, #f5b041)" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <g class="agy-drone-frame">
          <ellipse class="agy-drone-gimbal" cx="32" cy="25" rx="24.5" ry="11.5" transform="rotate(-16 32 25)" stroke="rgba(226,232,240,0.68)" stroke-width="1.35" stroke-dasharray="28 10 18 10"/>
          <ellipse class="agy-drone-ring" cx="32" cy="25" rx="19.5" ry="11.5" transform="rotate(28 32 25)" stroke="var(--agy-j-accent, #f5b041)" stroke-width="1.3" stroke-dasharray="18 7 8 7" opacity="0.92"/>
          <ellipse class="agy-drone-ring-b" cx="32" cy="25" rx="17.5" ry="9.5" transform="rotate(-48 32 25)" stroke="var(--agy-j-sec, #5cc8f5)" stroke-width="1.15" stroke-dasharray="15 6" opacity="0.82"/>
          <ellipse class="agy-drone-ring-c" cx="32" cy="25" rx="14.5" ry="14.5" stroke="rgba(254,240,138,0.52)" stroke-width="0.95" stroke-dasharray="6 5"/>
          <circle class="agy-drone-pip" cx="55.5" cy="18.2" r="2.1" fill="#ffffff"/>
          <circle class="agy-drone-pip" cx="9.2" cy="31.5" r="1.8" fill="var(--agy-j-accent, #f5b041)"/>
          <g class="agy-drone-core">
            <circle class="agy-drone-optic" cx="32" cy="25" r="11.2" fill="url(#agySolarisCore)"/>
            <circle cx="32" cy="25" r="4.2" fill="#ffffff" opacity="0.92"/>
          </g>
          <ellipse class="agy-drone-thrust" cx="32" cy="46.5" rx="12" ry="2.2" fill="var(--agy-j-accent, #f5b041)" opacity="0.28"/>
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

  // ==================== N3: QUICK SCRATCH & PAYLOAD DRAWER (⌃⌥D) ====================
  const DEFAULT_SCRATCH = [
    { id: 'sqli', title: 'SQLi Union / Auth Probe', tag: 'CTF', body: "' UNION SELECT NULL,version(),current_database()--" },
    { id: 'curl', title: 'Curl Full Headers + Redirects', tag: 'NET', body: 'curl -sSk -i -L -H "User-Agent: Mozilla/5.0" "$TARGET"' },
    { id: 'nvd', title: 'NVD CVE 2.0 Quick Query', tag: 'NCKH', body: 'https://services.nvd.nist.gov/rest/json/cves/2.0?keywordSearch=' },
    { id: 'walk', title: 'CTF Mode 2 · Guided Walkthrough', tag: 'PROMPT', body: 'Chế độ Mode 2 (Walkthrough): chỉ gợi ý từng bước tư duy, chưa đưa flag/payload ngay.' },
    { id: 'diff', title: 'Review Git Diff (Ngắn gọn)', tag: 'DEV', body: 'Review git diff hiện tại: tìm bug logic, edge-case hiệu năng và kiểm tra invariant bảo mật.' },
  ];

  function loadScratchItems() {
    try {
      const raw = localStorage.getItem(SCRATCH_STORE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr.slice(0, 32);
      }
    } catch (e) {}
    return DEFAULT_SCRATCH.slice();
  }
  function saveScratchItems(list) {
    try { localStorage.setItem(SCRATCH_STORE_KEY, JSON.stringify(list.slice(0, 32))); } catch (e) {}
  }

  function insertIntoComposer(text) {
    const shell = findActiveShell();
    const box = shell && shell.querySelector('.surface-composer [contenteditable="true"], .surface-composer textarea');
    if (box) {
      box.focus();
      if (box.tagName === 'TEXTAREA') {
        const s = box.selectionStart || box.value.length;
        box.value = box.value.slice(0, s) + text + box.value.slice(box.selectionEnd || s);
        box.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        try { document.execCommand('insertText', false, text); } catch (e) { box.textContent += text; }
      }
      if (typeof showQuickToast === 'function') showQuickToast('⌘ Đã chèn vào khung chat ✓');
      return true;
    }
    copyText(text);
    if (typeof showQuickToast === 'function') showQuickToast('⌘ Đã sao chép snippet ✓');
    return false;
  }

  function closeScratchDrawer() {
    if (window.__AGY_SCRATCH_AC__) {
      try { window.__AGY_SCRATCH_AC__.abort(); } catch (e) {}
      window.__AGY_SCRATCH_AC__ = null;
    }
    const el = document.getElementById(SCRATCH_ID);
    if (el) el.remove();
  }

  function toggleScratchDrawer() {
    if (document.getElementById(SCRATCH_ID)) {
      closeScratchDrawer();
      return;
    }
    closeRadialMenu();
    const drawer = document.createElement('aside');
    drawer.id = SCRATCH_ID;
    drawer.innerHTML = `
      <div class="agy-sd-hdr">
        <div><strong>Quick Scratch &amp; Payloads</strong><span>⌃⌥D · 1-click chèn vào khung chat</span></div>
        <button type="button" class="agy-sd-close" title="Đóng (Esc)">✕</button>
      </div>
      <div class="agy-sd-list"></div>
      <form class="agy-sd-add">
        <input class="agy-sd-in-title" type="text" placeholder="Tên snippet mới (vd: XSS Polyglot)" maxlength="44" required />
        <textarea class="agy-sd-in-body" rows="2" placeholder="Nội dung lệnh / payload / prompt..." required></textarea>
        <button type="submit" class="agy-sd-save">+ Lưu snippet</button>
      </form>
    `;
    const listEl = drawer.querySelector('.agy-sd-list');
    const renderList = () => {
      const items = loadScratchItems();
      listEl.innerHTML = items.map((it, idx) => `
        <div class="agy-sd-item" data-idx="${idx}">
          <div class="agy-sd-it-top">
            <span class="agy-sd-it-title">${escapeHtml(it.title)}</span>
            <span class="agy-sd-it-tag">${escapeHtml(it.tag || 'NOTE')}</span>
          </div>
          <pre class="agy-sd-it-code">${escapeHtml(it.body)}</pre>
          <div class="agy-sd-it-act">
            <button type="button" data-act="ins">Chèn vào chat</button>
            <button type="button" data-act="cp">Copy</button>
            <button type="button" data-act="del" title="Xóa">✕</button>
          </div>
        </div>
      `).join('');
    };
    renderList();

    const ac = new AbortController();
    window.__AGY_SCRATCH_AC__ = ac;
    drawer.querySelector('.agy-sd-close').addEventListener('click', closeScratchDrawer, { signal: ac.signal });
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const row = btn.closest('.agy-sd-item');
      const idx = Number(row && row.dataset.idx);
      const items = loadScratchItems();
      const it = items[idx];
      if (!it) return;
      const act = btn.dataset.act;
      if (act === 'ins') {
        insertIntoComposer(it.body);
        closeScratchDrawer();
      } else if (act === 'cp') {
        copyText(it.body);
        btn.textContent = 'Copied ✓';
        setTimeout(() => { btn.textContent = 'Copy'; }, 950);
      } else if (act === 'del') {
        items.splice(idx, 1);
        saveScratchItems(items);
        renderList();
      }
    }, { signal: ac.signal });
    drawer.querySelector('.agy-sd-add').addEventListener('submit', (e) => {
      e.preventDefault();
      const tIn = drawer.querySelector('.agy-sd-in-title');
      const bIn = drawer.querySelector('.agy-sd-in-body');
      const title = (tIn.value || '').trim();
      const body = (bIn.value || '').trim();
      if (!title || !body) return;
      const items = loadScratchItems();
      items.unshift({ id: 'u_' + Date.now().toString(36), title, tag: 'USER', body });
      saveScratchItems(items);
      tIn.value = ''; bIn.value = '';
      renderList();
      if (typeof showQuickToast === 'function') showQuickToast('⌘ Đã lưu snippet mới ✓');
    }, { signal: ac.signal });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeScratchDrawer(); }
    }, { capture: true, signal: ac.signal });

    document.body.appendChild(drawer);
    playStageSfx('skin');
  }

  // ==================== J2: SOFT GLASS RADIAL MENU (⌃⌥Space) ====================
  function closeRadialMenu() {
    if (window.__AGY_RADIAL_AC__) {
      try { window.__AGY_RADIAL_AC__.abort(); } catch (e) {}
      window.__AGY_RADIAL_AC__ = null;
    }
    const el = document.getElementById(RADIAL_ID);
    if (el) el.remove();
  }

  function toggleRadialMenu() {
    if (document.getElementById(RADIAL_ID)) {
      closeRadialMenu();
      return;
    }
    closeScratchDrawer();
    const st = getState();
    const isJ = Boolean(st.jarvisMode);
    const ptr = window.__AGY_LAST_PTR__ || { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const cx = Math.max(150, Math.min(window.innerWidth - 150, ptr.x || window.innerWidth * 0.5));
    const cy = Math.max(150, Math.min(window.innerHeight - 150, ptr.y || window.innerHeight * 0.5));

    const actions = [
      { id: 'jarvis', icon: '◈', lbl: isJ ? 'Tắt J.A.R.V.I.S.' : 'Bật J.A.R.V.I.S.' },
      { id: 'skin', icon: '✦', lbl: isJ ? 'Đổi Skin HUD' : 'Đổi cảnh nền' },
      { id: 'core', icon: '◎', lbl: isJ ? 'Core JW-4C/4A' : (st.videoPaused ? 'Phát video' : 'Tạm dừng nền') },
      { id: 'scratch', icon: '⌘', lbl: 'Scratch ⌃⌥D' },
      { id: 'pomo', icon: '⏱', lbl: 'Pomodoro' },
      { id: 'sfx', icon: '♪', lbl: st.bootSfx !== false ? 'Tắt SFX' : 'Bật SFX' },
    ];

    const root = document.createElement('div');
    root.id = RADIAL_ID;
    root.innerHTML = `<div class="agy-rad-hub" style="left:${Math.round(cx)}px;top:${Math.round(cy)}px;">
      <div class="agy-rad-center"><span>${isJ ? 'J.A.R.V.I.S.' : 'STUDIO'}</span><b>⌃⌥Space</b></div>
      ${actions.map((a, i) => {
        const ang = (-Math.PI / 2) + (i / actions.length) * Math.PI * 2;
        const x = Math.round(Math.cos(ang) * 96);
        const y = Math.round(Math.sin(ang) * 96);
        return `<button type="button" class="agy-rad-item" data-rad="${a.id}" style="--rx:${x}px;--ry:${y}px;"><i>${a.icon}</i><span>${a.lbl}</span></button>`;
      }).join('')}
    </div>`;

    const ac = new AbortController();
    window.__AGY_RADIAL_AC__ = ac;
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-rad]');
      closeRadialMenu();
      if (!btn) return;
      const act = btn.dataset.rad;
      if (act === 'jarvis') {
        const next = !getState().jarvisMode;
        applyTheme({ jarvisMode: next }, { crossfade: true });
        if (typeof showQuickToast === 'function') showQuickToast(next ? '◈ J.A.R.V.I.S. Mode: BẬT' : '◈ J.A.R.V.I.S. Mode: TẮT');
      } else if (act === 'skin') {
        if (getState().jarvisMode && typeof window.__AGY_JARVIS_CYCLE_SKIN__ === 'function') window.__AGY_JARVIS_CYCLE_SKIN__();
        else if (typeof cycleNextScene === 'function') cycleNextScene(1, true);
      } else if (act === 'core') {
        if (getState().jarvisMode && typeof window.__AGY_JARVIS_TOGGLE_CORE__ === 'function') window.__AGY_JARVIS_TOGGLE_CORE__();
        else applyTheme({ videoPaused: !getState().videoPaused });
      } else if (act === 'scratch') {
        toggleScratchDrawer();
      } else if (act === 'pomo') {
        togglePomo();
      } else if (act === 'sfx') {
        const nextSfx = getState().bootSfx === false;
        applyTheme({ bootSfx: nextSfx });
        if (typeof showQuickToast === 'function') showQuickToast(nextSfx ? '♪ Âm thanh tương tác: BẬT' : '♪ Âm thanh tương tác: TẮT');
      }
    }, { signal: ac.signal });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRadialMenu(); }
    }, { capture: true, signal: ac.signal });

    document.body.appendChild(root);
    playStageSfx('skin');
  }

  function syncThinkingFeedback(shell, st) {
    const thinking = shell.dataset.agyThinking === '1';
    const now = Date.now();
    const aurora = document.getElementById(AURORA_ID);
    if (thinking) {
      // J1: Token-Reactive Soft Wave Core pulse for J.A.R.V.I.S. JW-4C silk ribbons
      if (st.jarvisMode && typeof window.__AGY_JARVIS_STREAM_PULSE__ === 'function') {
        const lastPulse = window.__AGY_STREAM_PULSE_TS__ || 0;
        if ((now - lastPulse) >= 85) {
          const cards = shell.querySelectorAll('[data-testid="agent-response"]');
          const lastCard = cards.length ? cards[cards.length - 1] : null;
          const curLen = lastCard ? lastCard.textContent.length : 0;
          const prevLen = window.__AGY_STREAM_PREV_LEN__ || 0;
          if (curLen !== prevLen) {
            window.__AGY_STREAM_PREV_LEN__ = curLen;
            window.__AGY_STREAM_PULSE_TS__ = now;
            const delta = Math.abs(curLen - prevLen);
            const amp = Math.min(1, 0.36 + Math.min(delta, 90) / 140);
            window.__AGY_JARVIS_STREAM_PULSE__(amp);
          }
        }
      }
      if (!window.__AGY_THINK_START__) {
        window.__AGY_THINK_START__ = now;
        const lastStartSfx = window.__AGY_LAST_START_SFX_TS__ || 0;
        if ((now - lastStartSfx) >= 1800 && st.bootSfx) {
          window.__AGY_LAST_START_SFX_TS__ = now;
          playStageSfx('task_start');
        }
      }
      if (aurora && st.thinkingGlow !== false) {
        if (window.__AGY_AURORA_DONE_T__) {
          clearTimeout(window.__AGY_AURORA_DONE_T__);
          window.__AGY_AURORA_DONE_T__ = 0;
        }
        aurora.classList.remove('agy-aurora-done');
        aurora.classList.add('agy-aurora-active');
      }
      if (typeof window.__AGY_SYNC_SCROLL_PILL__ === 'function') window.__AGY_SYNC_SCROLL_PILL__();
    } else if (window.__AGY_THINK_START__) {
      const dur = now - window.__AGY_THINK_START__;
      window.__AGY_THINK_START__ = 0;
      if (aurora) {
        aurora.classList.remove('agy-aurora-active');
        if (dur >= 600 && st.thinkingGlow !== false) {
          aurora.classList.add('agy-aurora-done');
          if (window.__AGY_AURORA_DONE_T__) clearTimeout(window.__AGY_AURORA_DONE_T__);
          window.__AGY_AURORA_DONE_T__ = setTimeout(() => {
            window.__AGY_AURORA_DONE_T__ = 0;
            const el = document.getElementById(AURORA_ID);
            if (el) el.classList.remove('agy-aurora-done');
          }, 680);
        }
      }
      const sc = window.__AGY_CRAFT_SCROLLER__;
      if (sc && (sc.scrollHeight - sc.clientHeight - sc.scrollTop) > 180) {
        window.__AGY_UNREAD_DONE__ = true;
      }
      if (typeof window.__AGY_SYNC_SCROLL_PILL__ === 'function') window.__AGY_SYNC_SCROLL_PILL__();
      const lastChime = window.__AGY_LAST_CHIME_TS__ || 0;
      if (dur >= 1200 && (now - lastChime) >= 2500) {
        window.__AGY_LAST_CHIME_TS__ = now;
        if (st.bootSfx) playStageSfx('task_done');
        notifyPetTaskDone();
      }
    } else if (aurora && aurora.classList.contains('agy-aurora-active')) {
      aurora.classList.remove('agy-aurora-active');
    }
  }

  function syncAll() {
    const shell = findActiveShell();
    const st = getState();
    if (!shell) return;
    syncThinkingFeedback(shell, st);
    syncAmbientAudio(st);
    syncPomoInterval();
    if (document.hidden) return;
    const mainBody = getMainBody(shell);
    const now = Date.now();
    const curPath = location.pathname;
    const pathChanged = Boolean(window.__AGY_DOM_SCAN_PATH__ && window.__AGY_DOM_SCAN_PATH__ !== curPath);
    if (pathChanged) {
      if (window.__AGY_ACTIVE_ROW__ && !window.__AGY_ACTIVE_ROW__.isConnected) window.__AGY_ACTIVE_ROW__ = null;
      if (window.__AGY_CRAFT_SCROLLER__ && !window.__AGY_CRAFT_SCROLLER__.isConnected) window.__AGY_CRAFT_SCROLLER__ = null;
      if (window.__AGY_SIDEBAR_SCROLLER__ && !window.__AGY_SIDEBAR_SCROLLER__.isConnected) window.__AGY_SIDEBAR_SCROLLER__ = null;
      if (window.__AGY_MAIN_BODY__ && !window.__AGY_MAIN_BODY__.isConnected) window.__AGY_MAIN_BODY__ = null;
    }
    const needHeavyScan = !window.__AGY_DOM_SCAN_TS__ || pathChanged || (now - window.__AGY_DOM_SCAN_TS__) > 650;

    let msgCnt = window.__AGY_LAST_MSG_CNT__;
    if (mainBody && (needHeavyScan || msgCnt < 0)) {
      msgCnt = mainBody.querySelectorAll('[data-testid="agent-response"], [data-testid="user-message"]').length;
    }
    const hasChat = msgCnt > 0;
    syncHidePromo(shell, Boolean(st.hidePromo));
    if (st.autoCalm) bindAutoCalm();
    else unbindAutoCalm();
    bindV10Interactions();
    const craftOn = Boolean(st.uiCraft);
    const { accent } = getActiveAccent();
    ensureStyles(accent, craftOn);
    syncMicroHud(shell, Boolean(st.microHud));
    syncComposerPet(shell, st.composerPet !== false);
    if (!st.codeTools && !st.convMap && !st.autoCalm && !craftOn && !st.ambientClock) {
      removeConvMap();
      removeAmbientClock();
      teardownCraftDom();
      syncCodeBlocks(shell, false);
      syncTableTools(shell, false);
      return;
    }
    syncObsidianCraft(shell, craftOn, mainBody, msgCnt);
    if (!hasChat || document.getElementById(CLOCK_ID)) {
      syncAmbientClock(shell, Boolean(st.ambientClock), Boolean(st.focusMode));
      updateClockPomoSub();
    }
    const onHomeNow = !hasChat && Boolean(shell.querySelector('[data-testid="home-greeting"], .agy-home'));
    syncHomeParallax(onHomeNow, st);
    if (document.documentElement && document.documentElement.dataset.agyRedact === '1') {
      applyRedactions(shell);
    }
    const isRunningNow = Boolean(shell.querySelector('[data-testid="input-cancel-button"]'));
    const justFinished = Boolean(window.__AGY_PREV_RUNNING__ && !isRunningNow);
    window.__AGY_PREV_RUNNING__ = isRunningNow;
    const contentChanged = pathChanged || window.__AGY_DOM_SCAN_CNT__ !== msgCnt || justFinished || !window.__AGY_DOM_SCAN_TS__;
    if (contentChanged || (isRunningNow && needHeavyScan)) {
      window.__AGY_DOM_SCAN_TS__ = now;
      window.__AGY_DOM_SCAN_CNT__ = msgCnt;
      window.__AGY_DOM_SCAN_PATH__ = curPath;
      if (craftOn && contentChanged) {
        syncZoomableImages(shell);
        syncResponseTocs(shell, isRunningNow);
        syncSemanticCallouts(shell, isRunningNow);
        // N1: Mark latest response for Reading Spotlight (zero :has() needed)
        const resCards = shell.querySelectorAll('[data-testid="agent-response"]');
        for (let ri = 0; ri < resCards.length; ri++) {
          const isLast = ri === resCards.length - 1;
          if (isLast) {
            if (resCards[ri].dataset.agyLatest !== '1') resCards[ri].dataset.agyLatest = '1';
          } else if (resCards[ri].dataset.agyLatest) {
            delete resCards[ri].dataset.agyLatest;
          }
        }
      }
      syncCodeBlocks(shell, Boolean(st.codeTools));
      if (contentChanged) syncTableTools(shell, Boolean(st.codeTools));
    }
    syncConvMap(shell, Boolean(st.convMap), Boolean(st.focusMode));
  }

  function cleanup() {
    if (window.__AGY_CODE_SLICE_RAF__) {
      cancelAnimationFrame(window.__AGY_CODE_SLICE_RAF__);
      window.__AGY_CODE_SLICE_RAF__ = 0;
    }
    unwrapRedactions();
    if (document.documentElement) delete document.documentElement.dataset.agyRedact;
    unbindAutoCalm();
    unbindHomeParallax();
    closeSystemInspector();
    removeAmbientClock();
    removeMicroHud();
    removeComposerPet();
    closeScratchDrawer();
    closeRadialMenu();
    teardownCraftDom();
    if (window.__AGY_SFX_IDLE_T__) {
      clearTimeout(window.__AGY_SFX_IDLE_T__);
      window.__AGY_SFX_IDLE_T__ = 0;
    }
    if (window.__AGY_SFX_CTX__) {
      try { window.__AGY_SFX_CTX__.close().catch(() => {}); } catch (e) {}
      window.__AGY_SFX_CTX__ = null;
    }
    if (window.__AGY_AMBIENT_AUDIO__) {
      try { window.__AGY_AMBIENT_AUDIO__.stopNow(); } catch (e) {}
      window.__AGY_AMBIENT_AUDIO__ = null;
    }
    ['__AGY_V10_AC__', '__AGY_AUDIO_AC__'].forEach((k) => {
      if (window[k]) {
        try { window[k].abort(); } catch (e) {}
        window[k] = null;
      }
    });
    if (window.__AGY_POMO_TIMER__) {
      clearInterval(window.__AGY_POMO_TIMER__);
      window.__AGY_POMO_TIMER__ = 0;
    }
    removeConvMap();
    const stEl = document.getElementById(STYLE_ID);
    if (stEl) stEl.remove();
    if (document.documentElement) delete document.documentElement.dataset.agyCraft;
    window.__AGY_SYNC_CLOCK_NOW__ = null;
    window.__AGY_REPLAY_CLOCK__ = null;
    const shell = findActiveShell();
    if (shell) {
      syncCodeBlocks(shell, false);
      syncTableTools(shell, false);
      syncHidePromo(shell, false);
    }
  }

  window.__AGY_SYNC_CLOCK_NOW__ = () => {
    const st = getState();
    const sh = findActiveShell();
    if (sh && st.ambientClock && !st.focusMode && !document.getElementById(CLOCK_ID)) {
      syncAmbientClock(sh, true, false);
      updateClockPomoSub();
    }
  };
  window.__AGY_REPLAY_CLOCK__ = (animate = true) => {
    const st = getState();
    const sh = findActiveShell();
    if (!sh || !st.ambientClock || st.focusMode) return;
    if (window.__AGY_CLK_CIPHER_RAF__) {
      cancelAnimationFrame(window.__AGY_CLK_CIPHER_RAF__);
      window.__AGY_CLK_CIPHER_RAF__ = 0;
    }
    syncAmbientClock(sh, true, false);
    updateClockPomoSub();
    const clk = document.getElementById(CLOCK_ID);
    const rt = document.getElementById(RETICLES_ID);
    const animNodes = [];
    if (clk) animNodes.push(...clk.querySelectorAll('.agy-clk-scan,.agy-clk-time,.agy-clk-meta,.agy-clk-telem'));
    if (rt) animNodes.push(...rt.querySelectorAll('i'));
    animNodes.forEach((n) => { n.style.animation = 'none'; });
    if (clk) void clk.offsetWidth;
    animNodes.forEach((n) => { n.style.animation = ''; });
    if (animate && clk) {
      const hEl = clk.querySelector('[data-clk="hh"]');
      const mEl = clk.querySelector('[data-clk="mm"]');
      if (hEl && mEl) {
        const now = new Date();
        const th = String(now.getHours()).padStart(2, '0');
        const tm = String(now.getMinutes()).padStart(2, '0');
        const t0 = performance.now();
        const dur = 320;
        const step = (ts) => {
          const p = Math.min(1, (ts - t0) / dur);
          if (p < 1 && hEl.isConnected && mEl.isConnected) {
            hEl.textContent = p > 0.65 ? th : String(Math.floor(Math.random() * 24)).padStart(2, '0');
            mEl.textContent = String(Math.floor(Math.random() * 60)).padStart(2, '0');
            window.__AGY_CLK_CIPHER_RAF__ = requestAnimationFrame(step);
          } else {
            window.__AGY_CLK_CIPHER_RAF__ = 0;
            if (hEl.isConnected) hEl.textContent = th;
            if (mEl.isConnected) mEl.textContent = tm;
          }
        };
        window.__AGY_CLK_CIPHER_RAF__ = requestAnimationFrame(step);
      }
    }
  };
  window.__AGY_AUDIO_LEVEL__ = () => {
    const eng = window.__AGY_AMBIENT_AUDIO__;
    return (eng && typeof eng.getBassLevel === 'function') ? eng.getBassLevel() : 0;
  };
  window.__AGY_SET_AMBIENT_SOUND__ = setAmbientSound;
  window.__AGY_CYCLE_AMBIENT__ = cycleAmbientSound;
  window.__AGY_POMO_TOGGLE__ = togglePomo;
  window.__AGY_POMO_RESET__ = resetPomo;
  window.__AGY_POMO_STATUS__ = readPomo;
  window.__AGY_READER_SYNC__ = syncAll;
  window.__AGY_READER_CLEANUP__ = cleanup;
  window.__AGY_STEP_TURN__ = stepTurn;
  window.__AGY_JUMP_PIN__ = jumpNextPin;
  window.__AGY_OPEN_FINDER__ = openChatFinder;
  window.__AGY_EXPORT_MD__ = exportConversationMarkdown;
  window.__AGY_TOGGLE_REDACT__ = toggleRedactMode;
  window.__AGY_TOGGLE_FILMSTRIP__ = toggleFilmstripBar;
  window.__AGY_TOGGLE_SCRATCH__ = toggleScratchDrawer;
  window.__AGY_TOGGLE_RADIAL__ = toggleRadialMenu;
  window.__AGY_SFX__ = playStageSfx;
  syncAll();
  if (window.__AGY_V10_AC__) {
    window.addEventListener('pointermove', (e) => {
      window.__AGY_LAST_PTR__ = { x: e.clientX, y: e.clientY };
    }, { passive: true, signal: window.__AGY_V10_AC__.signal });
  }
};
