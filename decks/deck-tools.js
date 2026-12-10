/* Shared deck tools: a full-screen button and an "all slides" overview.
   Each deck sets window.__deckGo(i) (0-based) next to its own navigation function. */
(function () {
  const slides = () => {
    const all = [...document.querySelectorAll('.slide')];
    const p = all[0] && all[0].parentElement;
    return all.filter(s => s.parentElement === p);
  };
  const clean = t => (t || '').replace(/\s+/g, ' ').trim();
  const isDark = () => {
    const h = document.documentElement, b = document.body;
    return h.classList.contains('dark') || h.dataset.theme === 'dark' || b.classList.contains('dark') || b.dataset.theme === 'dark';
  };
  const visible = s => { const c = getComputedStyle(s); return c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.5; };
  const current = () => { const a = slides(); const i = a.findIndex(s => s.classList.contains('active') || s.classList.contains('on') || s.classList.contains('current')); return i >= 0 ? i : a.findIndex(visible); };
  function go(i) {
    if (typeof window.__deckGo === 'function') window.__deckGo(i);
    else { location.hash = '#' + (i + 1); location.reload(); }
  }

  const css = `
.dt-root,.dt-root *{box-sizing:border-box;letter-spacing:normal;text-transform:none;line-height:normal;margin:0}
.dt-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;min-width:30px;padding:0 8px;border-radius:8px;border:1px solid rgba(16,24,28,.18);background:rgba(255,255,255,.82);color:#12191c;font:600 13px/1 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 1px 2px rgba(16,24,28,.08)}
.dt-btn:hover{background:#fff;border-color:rgba(16,24,28,.35)}
.dt-in{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;white-space:nowrap}.dt-in svg{width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dt-in.dt-icon span{display:none}.dt-in.dt-icon{gap:0}
.dt-float{position:fixed;right:16px;bottom:16px;align-items:center;z-index:2147483000;display:flex;gap:6px}
.dt-btn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dt-dark .dt-btn{background:rgba(17,23,26,.82);color:#e8eef0;border-color:rgba(255,255,255,.18)}
.dt-dark .dt-btn:hover{background:#172025;border-color:rgba(255,255,255,.35)}
.dt-ov{position:fixed;inset:0;z-index:2147483001;display:none;flex-direction:column;background:rgba(238,242,241,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#12191c}
.dt-ov.open{display:flex}
.dt-dark .dt-ov{background:rgba(7,9,10,.94);color:#e8eef0}
.dt-oh{display:flex;align-items:center;gap:14px;padding:18px 28px 10px}
.dt-oh b{font-size:20px}.dt-oh span{font:13px "JetBrains Mono",ui-monospace,Menlo,monospace;opacity:.6}.dt-oh .dt-btn{margin-left:auto}
.dt-grid{flex:1;overflow-y:auto;padding:8px 28px 28px;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;align-content:start}
.dt-t{position:relative;text-align:left;height:auto;max-height:none;border:1px solid rgba(16,24,28,.14);border-radius:12px;background:#fff;color:inherit;padding:12px 14px 16px;min-height:120px;cursor:pointer;display:flex;flex-direction:column;gap:6px;font:inherit;transition:transform .12s,box-shadow .12s,border-color .12s}
.dt-dark .dt-t{background:#11171a;border-color:rgba(255,255,255,.12)}
.dt-t:hover,.dt-t.sel{transform:translateY(-2px);box-shadow:0 8px 22px rgba(16,24,28,.14);border-color:#76b900}
.dt-t>*{flex-shrink:0}
.dt-t.cur{box-shadow:inset 0 0 0 2px #76b900}
.dt-n{display:block;line-height:1.1;font:700 22px "JetBrains Mono",ui-monospace,Menlo,monospace;color:#4a7a00}.dt-dark .dt-n{color:#9fd44a}
.dt-e{display:block;line-height:1.3!important;letter-spacing:.08em!important;text-transform:uppercase!important;font:600 11px "JetBrains Mono",ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt-h{font-size:15px;font-weight:600;line-height:1.35!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const ICON_FS = '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const ICON_EXIT = '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  const ICON_GRID = '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>';

  const root = document.createElement('div'); root.className = 'dt-root';
  root.innerHTML = `<div class="dt-ov" role="dialog" aria-label="All slides"><div class="dt-oh"><b>All slides</b><span>click a slide · arrows + Enter · Esc to close</span><button class="dt-btn" id="dtClose">Close</button></div><div class="dt-grid" id="dtGrid"></div></div>`;
  document.body.appendChild(root);
  const $ = id => root.querySelector('#' + id), ov = root.querySelector('.dt-ov'), grid = $('dtGrid');
  const theme = () => root.classList.toggle('dt-dark', isDark());

  /* full screen */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function toggleFs() {
    const d = document.documentElement;
    if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const r = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (r && r.catch) r.catch(() => {}); }
  }

  /* add the buttons to the deck's own bottom-right control bar */
  const btnAll = document.createElement('button'), btnFs = document.createElement('button');
  btnAll.id = 'dtAll'; btnAll.type = 'button'; btnAll.title = 'All slides (O)'; btnAll.setAttribute('aria-label', 'All slides');
  btnFs.id = 'dtFs'; btnFs.type = 'button'; btnFs.title = 'Full screen'; btnFs.setAttribute('aria-label', 'Full screen');
  btnAll.innerHTML = ICON_GRID + '<span>All slides</span>'; btnFs.innerHTML = ICON_FS + '<span>Full screen</span>';
  btnAll.classList.add('dt-in'); btnFs.classList.add('dt-in');
  function placeButtons() {
    const W = innerWidth, H = innerHeight;
    const cand = [...document.querySelectorAll('button')].filter(b => !b.closest('.dt-root') && !b.closest('.slide') && !b.classList.contains('dt-in')).map(b => [b, b.getBoundingClientRect()]).filter(([b, r]) => r.width && r.right > W * 0.55 && r.bottom > H * 0.75);
    if (!cand.length) { // no control bar: float bottom-right
      const box = document.createElement('div'); box.className = 'dt-float'; document.body.appendChild(box); box.append(btnAll, btnFs);
      btnAll.className = btnFs.className = 'dt-in dt-btn'; return;
    }
    cand.sort((x, y) => (y[1].right + y[1].bottom) - (x[1].right + x[1].bottom));
    const ref = cand[0][0], bar = ref.parentElement;
    const sib = [...bar.querySelectorAll(':scope > button')].find(b => /notes|dark|theme/i.test(b.textContent)) || ref;
    btnAll.className = btnFs.className = sib.className.replace(/\b(on|active|pri|primary|go)\b/g, '') + ' dt-in';
    const hasFs = cand.some(([b]) => /full ?screen|⛶|\bfs\b/i.test(b.textContent + ' ' + b.id + ' ' + b.title));
    // hide a deck's older overview button so there is only one
    cand.forEach(([b]) => { if (/^▦$/.test(b.textContent.trim()) || /overview/i.test(b.title)) b.style.display = 'none'; });
    bar.insertBefore(btnAll, bar.firstElementChild);
    if (!hasFs) bar.insertBefore(btnFs, btnAll.nextSibling);
    // other fixed chrome near the bar (page counters, separate buttons, legends)
    const mine = [btnAll, btnFs].filter(b => b.isConnected);
    const others = () => [...document.body.querySelectorAll('*')].filter(e => {
      if (e.closest('.dt-root') || bar.contains(e) || e.contains(bar) || e.closest('.slide')) return false;
      const c = getComputedStyle(e); if (c.position !== 'fixed' && c.position !== 'absolute') return false;
      const r = e.getBoundingClientRect(); return r.width && r.height && r.height < H * 0.3 && r.bottom > H * 0.7 && r.right > W * 0.5 && c.visibility !== 'hidden' && (e.textContent.trim() || e.tagName === 'BUTTON');
    }).map(e => e.getBoundingClientRect());
    const hit = () => { const os = others(); return mine.some(b => { const r = b.getBoundingClientRect(); return os.some(o => o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top); }); };
    if (hit()) mine.forEach(b => b.classList.add('dt-icon'));
    if (hit()) {
      const os = others().concat(cand.map(c => c[1])), L = Math.min(...os.map(o => o.left)), rr = ref.getBoundingClientRect();
      const box = document.createElement('div'); box.className = 'dt-float'; box.style.right = (W - L + 8) + 'px'; box.style.bottom = (H - rr.bottom) + 'px';
      document.body.appendChild(box); mine.forEach(b => { b.className = 'dt-in dt-btn'; b.style.height = Math.round(rr.height) + 'px'; b.style.padding = '0 14px'; b.style.fontSize = '15px'; box.appendChild(b); });
    }
  }
  btnFs.onclick = toggleFs;
  btnAll.addEventListener('click', e => { e.stopPropagation(); open(); });
  const fsLabel = () => { btnFs.innerHTML = (fsEl() ? ICON_EXIT + '<span>Exit full screen</span>' : ICON_FS + '<span>Full screen</span>'); };
  document.addEventListener('fullscreenchange', fsLabel); document.addEventListener('webkitfullscreenchange', fsLabel);
  // H = back to the learning path (the .homelink pill; owner 2026-12-10)
  document.addEventListener('keydown', e => { if ((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName)) { const a = document.querySelector('.homelink'); if (a) { e.preventDefault(); location.href = a.href; } } });
  document.addEventListener('keydown', e => { if ((e.key === 'o' || e.key === 'O') && !e.metaKey && !e.ctrlKey && !/input|textarea|select/i.test(e.target.tagName) && !ov.classList.contains('open')) { e.preventDefault(); open(); } });

  /* overview */
  let sel = 0;
  function build() {
    const a = slides(), c = current();
    grid.innerHTML = a.map((s, i) => {
      const h = s.querySelector('h1,h2'), e = s.querySelector('.eyebrow,.kicker,.kick,.eb');
      const title = clean(h ? h.textContent : s.dataset.title) || 'Slide ' + (i + 1);
      return `<div class="dt-t${i === c ? ' cur' : ''}" role="button" tabindex="0" data-i="${i}"><span class="dt-n">${i + 1}</span>${e ? `<span class="dt-e">${clean(e.textContent)}</span>` : ''}<span class="dt-h">${title.replace(/</g, '&lt;')}</span></div>`;
    }).join('');
    sel = Math.max(0, c);
  }
  function mark() { grid.querySelectorAll('.dt-t').forEach((b, i) => b.classList.toggle('sel', i === sel)); const b = grid.children[sel]; if (b) b.scrollIntoView({ block: 'nearest' }); }
  function open() { theme(); build(); ov.classList.add('open'); mark(); }
  function close() { ov.classList.remove('open'); }
  $('dtClose').onclick = close;
  grid.addEventListener('click', e => { const b = e.target.closest('.dt-t'); if (!b) return; close(); go(+b.dataset.i); });
  document.addEventListener('keydown', e => {
    if (!ov.classList.contains('open')) return;
    const cols = Math.max(1, Math.round(grid.clientWidth / (grid.children[0] ? grid.children[0].offsetWidth + 12 : 240))), n = grid.children.length;
    const k = e.key;
    if (k === 'Escape') close();
    else if (k === 'Enter') { close(); go(sel); }
    else if (k === 'ArrowRight') sel = Math.min(n - 1, sel + 1);
    else if (k === 'ArrowLeft') sel = Math.max(0, sel - 1);
    else if (k === 'ArrowDown') sel = Math.min(n - 1, sel + cols);
    else if (k === 'ArrowUp') sel = Math.max(0, sel - cols);
    else return;
    e.preventDefault(); e.stopImmediatePropagation(); mark();
  }, true);
  ['click', 'wheel', 'touchstart', 'touchend'].forEach(ev => ov.addEventListener(ev, e => e.stopPropagation()));

  if (document.readyState === 'complete') placeButtons(); else addEventListener('load', placeButtons);
  theme(); new MutationObserver(theme).observe(document.documentElement, { attributes: true }); new MutationObserver(theme).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
})();
