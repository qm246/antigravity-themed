window.__AGY_LAZY_INSPECT__ = function(helpers) {
  const {
    findActiveShell,
    getActiveAccent,
    escapeHtml,
    copyText,
    tableToMarkdown,
    tableToCsv,
    detectCodeLang,
    isShellBlock,
    cleanShellText,
    isDiffBlock,
    cleanDiffText,
    recordCopyRing,
    collectTurns,
    cleanNodeText,
    extractUserPreview,
    getConvKey,
    getConvPins,
    flashElement,
    showQuickToast,
  } = helpers;

  const WIDE_ID = 'agy-wide-inspector';
  const FINDER_ID = 'agy-chat-finder';
  const LB_ID = 'agy-img-lightbox';

  // P16: Auto-release lazy inspect factory 8s after all overlays close so V8 GC reclaims RAM
  function scheduleInspectGc() {
    if (window.__AGY_INSPECT_GC_T__) clearTimeout(window.__AGY_INSPECT_GC_T__);
    window.__AGY_INSPECT_GC_T__ = setTimeout(() => {
      window.__AGY_INSPECT_GC_T__ = 0;
      if (document.getElementById(WIDE_ID) || document.getElementById(FINDER_ID) || document.getElementById(LB_ID)) return;
      window.__AGY_INSPECT_INST__ = null;
      if (window.__AGY_INTERNAL__ && typeof window.__AGY_INTERNAL__.releaseOneShotModule === 'function') {
        window.__AGY_INTERNAL__.releaseOneShotModule('inspect');
      }
    }, 8000);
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
        const md = tableToMarkdown(sourceEl);
        if (typeof recordCopyRing === 'function') recordCopyRing(md, 'MD');
        copyText(md).then(() => {
          b.textContent = 'Copied MD ✓'; b.classList.add('active');
          setTimeout(() => { b.textContent = 'Copy MD'; b.classList.remove('active'); }, 1200);
        });
      }));
      acts.appendChild(mkBtn('CSV', (b) => {
        const csv = tableToCsv(sourceEl);
        if (typeof recordCopyRing === 'function') recordCopyRing(csv, 'CSV');
        copyText(csv).then(() => {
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
      const lines = rawText.replace(/\n$/, '').split('\n');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < lines.length; i++) {
        const sp = document.createElement('span');
        sp.className = 'agy-wl';
        sp.textContent = lines[i];
        frag.appendChild(sp);
        if (i < lines.length - 1) frag.appendChild(document.createTextNode('\n'));
      }
      code.appendChild(frag);
      pre.appendChild(code);
      if (lines.length >= 4) pre.classList.add('agy-wide-lines');
      body.appendChild(pre);

      const lineBtn = mkBtn('# Dòng', (b) => {
        const on = pre.classList.toggle('agy-wide-lines');
        b.classList.toggle('active', on);
      });
      if (lines.length >= 4) lineBtn.classList.add('active');
      acts.appendChild(lineBtn);

      acts.appendChild(mkBtn('Wrap', (b) => {
        const on = pre.classList.toggle('agy-wide-wrap');
        b.classList.toggle('active', on);
      }));
      if (isShellBlock(lang, rawText)) {
        acts.appendChild(mkBtn('$ Copy', (b) => {
          const cleaned = cleanShellText(rawText);
          if (typeof recordCopyRing === 'function') recordCopyRing(cleaned, 'SH');
          copyText(cleaned).then(() => {
            b.textContent = 'Copied ✓'; b.classList.add('active');
            setTimeout(() => { b.textContent = '$ Copy'; b.classList.remove('active'); }, 1200);
          });
        }));
      }
      if (typeof isDiffBlock === 'function' && isDiffBlock(lang, rawText)) {
        acts.appendChild(mkBtn('+ Clean', (b) => {
          const cleaned = typeof cleanDiffText === 'function' ? cleanDiffText(rawText) : rawText;
          if (typeof recordCopyRing === 'function') recordCopyRing(cleaned, 'PATCH');
          copyText(cleaned).then(() => {
            b.textContent = 'Patched ✓'; b.classList.add('active');
            setTimeout(() => { b.textContent = '+ Clean'; b.classList.remove('active'); }, 1200);
          });
        }));
      }
      acts.appendChild(mkBtn('⇄ So sánh', () => openDiffComparator(sourceEl)));
      acts.appendChild(mkBtn('Copy', (b) => {
        if (typeof recordCopyRing === 'function') recordCopyRing(rawText, lang ? lang.toUpperCase().slice(0, 6) : 'CODE');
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
      if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
      scheduleInspectGc();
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

    const close = () => {
      box.remove();
      if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
      scheduleInspectGc();
    };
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
            hits.push({ badge: `YOU #${t.idx + 1}`, isUser: true, snippet: buildSnippet(fullU || uTxt, qLow), target: t.userEl });
          }
        }
        for (const ag of t.agentEls) {
          const aTxt = cleanNodeText(ag);
          if (aTxt.toLowerCase().includes(qLow)) {
            hits.push({ badge: `AI #${t.idx + 1}`, isUser: false, snippet: buildSnippet(aTxt, qLow), target: findBestBlock(ag, qLow) });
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
        e.preventDefault(); e.stopPropagation(); close();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!hasJumped) jumpHit(sel);
        else jumpHit(e.shiftKey ? sel - 1 : sel + 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault(); jumpHit(sel + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault(); jumpHit(sel - 1);
      }
    });
    runSearch();
    input.focus();
  }

  function domToMarkdown(node) {
    if (!node) return '';
    if (node.nodeType === 3) return node.textContent || '';
    if (node.nodeType !== 1) return '';
    if (node.matches('.agy-code-bar, .agy-tbl-bar, .agy-mini-toc, .agy-focus-rail, .agy-j-resp-telem, .agy-j-resp-hdr, .agy-turn-star, .agy-code-expand-pill, .sr-only, button, svg, style, script')) return '';
    const tag = node.tagName.toLowerCase();
    if (tag === 'pre') {
      const lang = detectCodeLang(node);
      const code = (node.querySelector('code') || node).textContent || '';
      return `\n\`\`\`${lang}\n${code.replace(/\n$/, '')}\n\`\`\`\n\n`;
    }
    if (tag === 'table') return `\n${tableToMarkdown(node)}\n\n`;
    if (tag === 'code') return `\`${(node.textContent || '').replace(/`/g, '\\`')}\``;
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
    if (tag === 'ul' || tag === 'ol') return `\n${Array.from(node.childNodes).map(domToMarkdown).join('')}\n`;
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
        if (uText) lines.push('**User:**', '', uText, '');
      }
      for (const ag of t.agentEls) {
        const md = domToMarkdown(ag).replace(/\n{3,}/g, '\n\n').trim();
        if (md) lines.push('**Assistant:**', '', md, '');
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

  function exportCodeBundle(langFilter = '') {
    const shell = findActiveShell();
    if (!shell) return false;
    const flt = String(langFilter || '').trim().toLowerCase();
    const matchLang = (lang, raw) => {
      if (!flt) return true;
      if (flt === 'sh') return ['bash', 'sh', 'zsh', 'shell', 'console'].includes(lang) || isShellBlock(lang, raw);
      if (flt === 'py') return lang === 'py' || lang === 'python';
      if (flt === 'js') return ['javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx'].includes(lang);
      if (flt === 'rs') return lang === 'rs' || lang === 'rust';
      return lang === flt;
    };
    const pres = shell.querySelectorAll('[data-testid="agent-response"] pre');
    const items = [];
    for (let i = 0; i < pres.length; i++) {
      const pre = pres[i];
      if (pre.closest('.agy-mini-toc')) continue;
      const codeEl = pre.querySelector('code') || pre;
      const raw = (codeEl.textContent || '').replace(/\n$/, '');
      if (!raw.trim()) continue;
      const lang = detectCodeLang(pre);
      if (matchLang(lang, raw)) items.push({ lang, raw });
    }
    if (!items.length) {
      if (typeof showQuickToast === 'function') {
        showQuickToast(flt ? `Không có khối code ${flt.toUpperCase()} để xuất` : 'Không có khối code nào để xuất');
      }
      return false;
    }
    const rawTitle = (document.title || 'Antigravity Chat').replace(/\s*-\s*Antigravity\s*$/i, '').trim();
    const dateStr = new Date().toISOString().slice(0, 10);
    const slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'chat';
    let ext = 'md';
    let mime = 'text/markdown;charset=utf-8';
    let content = '';
    if (flt === 'sh') {
      ext = 'sh';
      mime = 'text/x-shellscript;charset=utf-8';
      content = [
        '#!/usr/bin/env bash',
        `# Exported from Antigravity (${rawTitle}) on ${dateStr} · ${items.length} block(s)`,
        '',
        ...items.map((it, idx) => `# --- Block #${idx + 1} ---\n${cleanShellText(it.raw)}\n`),
      ].join('\n');
    } else if (flt === 'py') {
      ext = 'py';
      mime = 'text/x-python;charset=utf-8';
      content = [
        `# Exported from Antigravity (${rawTitle}) on ${dateStr} · ${items.length} block(s)`,
        '',
        ...items.map((it, idx) => `# --- Block #${idx + 1} ---\n${it.raw}\n`),
      ].join('\n');
    } else {
      const blocks = items.map((it, idx) => `### Block #${idx + 1}${it.lang ? ` · \`${it.lang}\`` : ''}\n\n\`\`\`${it.lang || ''}\n${it.raw}\n\`\`\`\n`);
      content = [
        `# ${rawTitle} — Code Bundle${flt ? ` (${flt.toUpperCase()})` : ''}`,
        '',
        `> Exported on ${dateStr} · ${items.length} code block(s)`,
        '',
        ...blocks,
      ].join('\n');
    }
    const filename = `antigravity-${slug}-code${flt && ext === 'md' ? `-${flt}` : ''}-${dateStr}.${ext}`;
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (typeof showQuickToast === 'function') showQuickToast(`⤓ Đã xuất ${items.length} khối code → ${filename}`);
    scheduleInspectGc();
    return true;
  }

  function openImageLightbox(img) {
    if (!img || !img.src) return;
    const prev = document.getElementById(LB_ID);
    if (prev) prev.remove();
    const { accent } = getActiveAccent();

    let scale = 1, tx = 0, ty = 0, dragging = false, sx = 0, sy = 0;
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
      scheduleInspectGc();
    };
    window.__AGY_LB_CLOSE__ = close;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === '0') { scale = 1; tx = 0; ty = 0; applyTf(); }
    }, { capture: true, signal: lbAc.signal });

    lb.addEventListener('click', (e) => { if (e.target === lb || e.target === frame) close(); });
    lb.addEventListener('wheel', (e) => {
      e.preventDefault();
      scale = Math.max(0.75, Math.min(4, scale + (e.deltaY < 0 ? 0.22 : -0.22)));
      if (scale <= 1.02) { tx = 0; ty = 0; }
      applyTf();
    }, { passive: false });
    view.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (scale > 1.1) { scale = 1; tx = 0; ty = 0; } else scale = 2;
      applyTf();
    });
    view.addEventListener('mousedown', (e) => {
      if (scale <= 1.02) return;
      e.preventDefault(); dragging = true; sx = e.clientX - tx; sy = e.clientY - ty;
      view.style.transition = 'none'; applyTf();
    });
    lb.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      tx = e.clientX - sx; ty = e.clientY - sy; applyTf();
    });
    lb.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false; view.style.transition = 'transform 0.12s ease-out'; applyTf();
    });
    applyTf();
  }

  // N25: Pure-JS LCS Code Diff Comparator inside Wide Inspector (0 deps, 0 KB until opened)
  function computeLineDiff(textA, textB) {
    const splitLines = (s) => {
      const norm = String(s || '').replace(/\r\n/g, '\n').replace(/\n$/, '');
      return norm ? norm.split('\n') : [];
    };
    const a = splitLines(textA);
    const b = splitLines(textB);
    let pre = 0;
    while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
    let suf = 0;
    while (suf < (a.length - pre) && suf < (b.length - pre) && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;

    const rows = [];
    let added = 0;
    let removed = 0;
    let unchanged = pre + suf;

    for (let k = 0; k < pre; k++) {
      rows.push({ type: 'same', aNo: k + 1, bNo: k + 1, text: a[k] });
    }

    const ma = a.slice(pre, a.length - suf);
    const mb = b.slice(pre, b.length - suf);
    const m = ma.length;
    const n = mb.length;

    if (m === 0 || n === 0) {
      for (let i = 0; i < m; i++) {
        rows.push({ type: 'del', aNo: pre + i + 1, bNo: '', text: ma[i] });
        removed++;
      }
      for (let j = 0; j < n; j++) {
        rows.push({ type: 'add', aNo: '', bNo: pre + j + 1, text: mb[j] });
        added++;
      }
    } else if (m <= 650 && n <= 650 && m * n <= 200000) {
      const w = n + 1;
      const dp = new Uint16Array((m + 1) * w);
      for (let i = m - 1; i >= 0; i--) {
        const rowOff = i * w;
        const nextOff = (i + 1) * w;
        for (let j = n - 1; j >= 0; j--) {
          dp[rowOff + j] = ma[i] === mb[j]
            ? (dp[nextOff + j + 1] + 1)
            : Math.max(dp[nextOff + j], dp[rowOff + j + 1]);
        }
      }
      let i = 0;
      let j = 0;
      while (i < m && j < n) {
        if (ma[i] === mb[j]) {
          rows.push({ type: 'same', aNo: pre + i + 1, bNo: pre + j + 1, text: ma[i] });
          unchanged++;
          i++;
          j++;
        } else if (dp[(i + 1) * w + j] >= dp[i * w + (j + 1)]) {
          rows.push({ type: 'del', aNo: pre + i + 1, bNo: '', text: ma[i] });
          removed++;
          i++;
        } else {
          rows.push({ type: 'add', aNo: '', bNo: pre + j + 1, text: mb[j] });
          added++;
          j++;
        }
      }
      while (i < m) {
        rows.push({ type: 'del', aNo: pre + i + 1, bNo: '', text: ma[i] });
        removed++;
        i++;
      }
      while (j < n) {
        rows.push({ type: 'add', aNo: '', bNo: pre + j + 1, text: mb[j] });
        added++;
        j++;
      }
    } else {
      for (let i = 0; i < m; i++) {
        rows.push({ type: 'del', aNo: pre + i + 1, bNo: '', text: ma[i] });
        removed++;
      }
      for (let j = 0; j < n; j++) {
        rows.push({ type: 'add', aNo: '', bNo: pre + j + 1, text: mb[j] });
        added++;
      }
    }

    const sufStartA = a.length - suf;
    const sufStartB = b.length - suf;
    for (let k = 0; k < suf; k++) {
      rows.push({ type: 'same', aNo: sufStartA + k + 1, bNo: sufStartB + k + 1, text: a[sufStartA + k] });
    }
    return { rows, added, removed, unchanged };
  }

  function buildUnifiedDiff(rows, labelA, labelB) {
    const out = [`--- ${labelA || 'Block A'}`, `+++ ${labelB || 'Block B'}`];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const prefix = r.type === 'add' ? '+' : (r.type === 'del' ? '-' : ' ');
      out.push(`${prefix}${r.text}`);
    }
    return out.join('\n');
  }

  function openDiffComparator(preA) {
    const prev = document.getElementById(WIDE_ID);
    if (prev) prev.remove();
    const { accent } = getActiveAccent();
    const shell = findActiveShell();
    const blocks = [];
    if (shell) {
      const pres = shell.querySelectorAll('[data-testid="agent-response"] pre, [data-side-panel-body="true"] pre');
      for (let i = 0; i < pres.length; i++) {
        const pre = pres[i];
        if (pre.closest('.agy-mini-toc')) continue;
        const raw = ((pre.querySelector('code') || pre).textContent || '').replace(/\n$/, '');
        if (!raw.trim()) continue;
        const lang = detectCodeLang(pre) || 'text';
        const firstLine = (raw.split('\n').find((l) => l.trim()) || '').trim().slice(0, 38);
        const lineCount = raw.split('\n').length;
        blocks.push({
          el: pre,
          lang,
          text: raw,
          label: `#${blocks.length + 1} · ${lang.toUpperCase()} (${lineCount}L) — ${firstLine || 'block'}`
        });
      }
    }

    let selA = 'custom';
    let selB = 'custom';
    const matchIdx = preA ? blocks.findIndex((b) => b.el === preA) : -1;
    if (matchIdx >= 0) {
      selA = String(matchIdx);
      if (blocks.length >= 2) selB = String(matchIdx === blocks.length - 1 ? matchIdx - 1 : matchIdx + 1);
    } else if (blocks.length >= 2) {
      selA = String(blocks.length - 2);
      selB = String(blocks.length - 1);
    } else if (blocks.length === 1) {
      selA = '0';
    }

    let customA = '';
    let customB = '';
    let diffOnly = false;
    let lastRows = [];
    let debounceT = 0;

    const wrap = document.createElement('div');
    wrap.id = WIDE_ID;
    const box = document.createElement('div');
    box.className = 'agy-wide-box';

    const hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 16px;border-bottom:1px solid rgba(255,255,255,0.09);background:rgba(12,16,26,0.72);flex-wrap:wrap;';
    const title = document.createElement('div');
    title.style.cssText = 'display:flex;align-items:center;gap:9px;font-size:12.5px;font-weight:600;color:#f8fafc;';
    title.innerHTML = `<span style="color:${accent};">⇄</span><span>Code Diff Comparator</span><span class="agy-diff-stats"><b class="agy-diff-stat-add" data-diff-add>+0</b><b class="agy-diff-stat-del" data-diff-del>-0</b></span>`;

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

    const optHtml = () => blocks.map((b, i) => `<option value="${i}">${escapeHtml(b.label)}</option>`).join('')
      + '<option value="custom">✎ Dán code tùy chỉnh...</option>';

    const bar = document.createElement('div');
    bar.className = 'agy-diff-bar';
    bar.innerHTML = `
      <label class="agy-diff-pick"><span class="agy-diff-tag is-a">A</span><select class="agy-diff-select" data-diff-sel="a">${optHtml()}</select></label>
      <label class="agy-diff-pick"><span class="agy-diff-tag is-b">B</span><select class="agy-diff-select" data-diff-sel="b">${optHtml()}</select></label>
    `;
    const selElA = bar.querySelector('[data-diff-sel="a"]');
    const selElB = bar.querySelector('[data-diff-sel="b"]');
    selElA.value = selA;
    selElB.value = selB;

    const pasteWrap = document.createElement('div');
    pasteWrap.className = 'agy-diff-paste-wrap';
    pasteWrap.innerHTML = `
      <textarea class="agy-diff-paste" data-diff-ta="a" rows="4" placeholder="Dán code nguồn A vào đây..." spellcheck="false"></textarea>
      <textarea class="agy-diff-paste" data-diff-ta="b" rows="4" placeholder="Dán code đích B vào đây..." spellcheck="false"></textarea>
    `;
    const taA = pasteWrap.querySelector('[data-diff-ta="a"]');
    const taB = pasteWrap.querySelector('[data-diff-ta="b"]');

    const body = document.createElement('div');
    body.className = 'agy-wide-body';
    const diffView = document.createElement('div');
    diffView.className = 'agy-diff-view';
    body.appendChild(diffView);

    const addBadge = title.querySelector('[data-diff-add]');
    const delBadge = title.querySelector('[data-diff-del]');

    const getSideText = (side) => {
      const k = side === 'a' ? selA : selB;
      if (k === 'custom') return side === 'a' ? customA : customB;
      const idx = parseInt(k, 10);
      return blocks[idx] ? blocks[idx].text : '';
    };
    const getSideLabel = (side) => {
      const k = side === 'a' ? selA : selB;
      if (k === 'custom') return side === 'a' ? 'Custom A' : 'Custom B';
      const idx = parseInt(k, 10);
      return blocks[idx] ? blocks[idx].label : (side === 'a' ? 'Block A' : 'Block B');
    };

    const renderDiff = () => {
      const showPaste = selA === 'custom' || selB === 'custom';
      pasteWrap.style.display = showPaste ? 'grid' : 'none';
      taA.style.display = selA === 'custom' ? 'block' : 'none';
      taB.style.display = selB === 'custom' ? 'block' : 'none';

      const txtA = getSideText('a');
      const txtB = getSideText('b');
      const res = computeLineDiff(txtA, txtB);
      lastRows = res.rows;
      if (addBadge) addBadge.textContent = `+${res.added}`;
      if (delBadge) delBadge.textContent = `-${res.removed}`;

      if (!txtA && !txtB) {
        diffView.innerHTML = '<div class="agy-diff-same-banner">Chọn 2 khối code ở trên hoặc dán code để bắt đầu so sánh</div>';
        return;
      }
      if (res.added === 0 && res.removed === 0) {
        diffView.innerHTML = `<div class="agy-diff-same-banner">✓ Hai khối code giống nhau hoàn toàn (${res.unchanged} dòng)</div>`;
        return;
      }

      let outHtml = '';
      if (!diffOnly) {
        for (let i = 0; i < res.rows.length; i++) {
          const r = res.rows[i];
          const cls = r.type === 'add' ? 'is-add' : (r.type === 'del' ? 'is-del' : 'is-same');
          const sig = r.type === 'add' ? '+' : (r.type === 'del' ? '-' : ' ');
          outHtml += `<div class="agy-diff-row ${cls}"><span class="agy-diff-no">${r.aNo}</span><span class="agy-diff-no">${r.bNo}</span><span class="agy-diff-sign">${sig}</span><span class="agy-diff-txt">${escapeHtml(r.text)}</span></div>`;
        }
      } else {
        let skipped = 0;
        for (let i = 0; i < res.rows.length; i++) {
          const r = res.rows[i];
          if (r.type === 'same') {
            skipped++;
            continue;
          }
          if (skipped > 0) {
            outHtml += `<div class="agy-diff-row is-sep"><span class="agy-diff-no">···</span><span class="agy-diff-no">···</span><span class="agy-diff-sign"></span><span class="agy-diff-txt">${skipped} dòng giống nhau đã thu gọn</span></div>`;
            skipped = 0;
          }
          const cls = r.type === 'add' ? 'is-add' : 'is-del';
          const sig = r.type === 'add' ? '+' : '-';
          outHtml += `<div class="agy-diff-row ${cls}"><span class="agy-diff-no">${r.aNo}</span><span class="agy-diff-no">${r.bNo}</span><span class="agy-diff-sign">${sig}</span><span class="agy-diff-txt">${escapeHtml(r.text)}</span></div>`;
        }
        if (skipped > 0) {
          outHtml += `<div class="agy-diff-row is-sep"><span class="agy-diff-no">···</span><span class="agy-diff-no">···</span><span class="agy-diff-sign"></span><span class="agy-diff-txt">${skipped} dòng giống nhau đã thu gọn</span></div>`;
        }
      }
      diffView.innerHTML = outHtml;
    };

    acts.appendChild(mkBtn('Chỉ dòng đổi', (b) => {
      diffOnly = !diffOnly;
      b.classList.toggle('active', diffOnly);
      renderDiff();
    }));
    acts.appendChild(mkBtn('⇄ Đảo A/B', () => {
      const tmpS = selA; selA = selB; selB = tmpS;
      const tmpC = customA; customA = customB; customB = tmpC;
      selElA.value = selA;
      selElB.value = selB;
      taA.value = customA;
      taB.value = customB;
      renderDiff();
    }));
    acts.appendChild(mkBtn('Copy Diff', (b) => {
      const patch = buildUnifiedDiff(lastRows, getSideLabel('a'), getSideLabel('b'));
      if (typeof recordCopyRing === 'function') recordCopyRing(patch, 'DIFF');
      copyText(patch).then(() => {
        b.textContent = 'Copied Diff ✓'; b.classList.add('active');
        setTimeout(() => { b.textContent = 'Copy Diff'; b.classList.remove('active'); }, 1200);
      });
    }));

    selElA.addEventListener('change', () => { selA = selElA.value; renderDiff(); });
    selElB.addEventListener('change', () => { selB = selElB.value; renderDiff(); });
    const schedInput = () => {
      if (debounceT) clearTimeout(debounceT);
      debounceT = setTimeout(() => { debounceT = 0; renderDiff(); }, 120);
    };
    taA.addEventListener('input', () => { customA = taA.value; schedInput(); });
    taB.addEventListener('input', () => { customB = taB.value; schedInput(); });

    const wideAc = new AbortController();
    const close = () => {
      if (debounceT) { clearTimeout(debounceT); debounceT = 0; }
      try { wideAc.abort(); } catch (e) {}
      if (window.__AGY_WIDE_CLOSE__ === close) window.__AGY_WIDE_CLOSE__ = null;
      wrap.remove();
      if (typeof window.__AGY_MAYBE_DROP_OVERLAYS_CSS__ === 'function') window.__AGY_MAYBE_DROP_OVERLAYS_CSS__();
      scheduleInspectGc();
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
    box.appendChild(bar);
    box.appendChild(pasteWrap);
    box.appendChild(body);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    renderDiff();
  }

  return { openWideInspector, openChatFinder, exportConversationMarkdown, exportCodeBundle, openDiffComparator, openImageLightbox };
};
