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

/* Lab how-to videos play on top of the deck instead of opening a new window (owner 2026-12-10). Any link to
   suse-ai-factory-videos.5glinux.com/#<id> whose id is in window.LAB_VIDEOS (injected per deck by check_deck.py from
   the video site's catalogue) opens this player; unknown ids keep the normal link. */
(function () {
  const RX = /suse-ai-factory-videos\.5glinux\.com\/#([\w-]+)/;
  let dlg, vid, ttl, ext;
  function build() {
    const st = document.createElement('style');
    st.textContent = `
.lv-dlg{margin:auto;padding:0;border:0;background:#000;width:min(1280px,92vw);max-width:92vw;border-radius:6px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.lv-dlg::backdrop{background:rgba(6,26,22,.82)}
.lv-bar{display:flex;align-items:center;gap:16px;padding:10px 16px;background:#0c322c;color:#fff;font:700 16px "SUSE",Arial,sans-serif}
.lv-bar .lv-t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv-bar a{color:#30ba78;font-weight:600;font-size:14px;text-decoration:none;white-space:nowrap}
.lv-bar a:hover{text-decoration:underline}
.lv-bar button{font:700 14px "SUSE",Arial,sans-serif;color:#0c322c;background:#30ba78;border:0;border-radius:999px;padding:6px 16px;cursor:pointer}
.lv-dlg video{display:block;width:100%;aspect-ratio:16/9;max-height:calc(92vh - 50px);background:#000}`;
    document.head.appendChild(st);
    dlg = document.createElement('dialog'); dlg.className = 'lv-dlg';
    dlg.innerHTML = '<div class="lv-bar"><span class="lv-t"></span><a target="_blank" rel="noopener">Open on the video site ↗</a><button type="button">Close</button></div><video controls playsinline preload="metadata"></video>';
    document.body.appendChild(dlg);
    vid = dlg.querySelector('video'); ttl = dlg.querySelector('.lv-t'); ext = dlg.querySelector('a');
    dlg.querySelector('button').onclick = () => dlg.close();
    ext.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });      // click on the backdrop
    dlg.addEventListener('close', () => { vid.pause(); vid.removeAttribute('src'); vid.load(); });
  }
  window.__dtPlay = (v, href) => open(v, href);
  function open(v, href) {
    if (!dlg) build();
    ttl.textContent = '▶ ' + (v.kind || 'Lab video') + ' · ' + v.title + (v.dur ? ' · ' + v.dur : '');
    ext.hidden = !href; if (href) ext.href = href; vid.poster = v.poster || ''; vid.src = v.video;
    dlg.showModal(); vid.focus();
    const p = vid.play(); if (p && p.catch) p.catch(() => {});
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const m = RX.exec(a.getAttribute('href') || ''); const v = m && (window.LAB_VIDEOS || {})[m[1]];
    if (!v) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { open(v, a.href); } catch (err) { window.open(a.href, '_blank', 'noopener'); }
  }, true);
  // while the player is open, keys drive the video, never the slides behind it
  window.addEventListener('keydown', e => {
    if (!dlg || !dlg.open) return;
    if (e.key === 'Escape' || e.key === 'Tab') return;                                 // native close / focus
    e.stopImmediatePropagation();
    if (e.target === vid && !e.metaKey && !e.ctrlKey) {                                 // let the native controls act
      if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') return;
    }
    if (e.key === ' ') { e.preventDefault(); vid.paused ? vid.play() : vid.pause(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); vid.currentTime += 5; }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); vid.currentTime -= 5; }
    else if (/^(f|F|n|N|o|O|d|D|h|H|PageUp|PageDown|ArrowUp|ArrowDown|Home|End)$/.test(e.key)) e.preventDefault();
  }, true);
})();

/* Last slide: a thumbnail of this deck's recap (or full video) so learners watch it, then click Next (owner
   2026-12-10). window.DECK_VIDEO is injected by check_deck.py from tools/media.json. The card takes the first spot
   (bottom right, bottom centre, bottom left, middle right) that does not overlap anything on the slide. */
(function () {
  const v = window.DECK_VIDEO; if (!v) return;
  if (!v.title) v.title = (window.DECK_META || {}).title || document.title;
  const st = document.createElement('style');
  st.textContent = `
.dv-card{position:absolute;z-index:5;display:flex;gap:22px;align-items:center;width:640px;padding:16px 22px 16px 16px;border-radius:8px;background:#0c322c;color:#fff;border:0;cursor:pointer;text-align:left;font-family:"SUSE",Arial,sans-serif;box-shadow:0 8px 28px rgba(12,50,44,.28)}
.dv-card:hover{box-shadow:0 0 0 4px #30ba78,0 8px 28px rgba(12,50,44,.28)}
.dv-card .dv-th{position:relative;flex:none;width:256px;height:144px;border-radius:4px;background:#000 center/cover no-repeat}
.dv-card .dv-th::after{content:"";position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(48,186,120,.95) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 6l10 6-10 6z' fill='%230c322c'/%3E%3C/svg%3E") 55% 50%/34px no-repeat}
.dv-card .dv-k{font:700 20px "SUSE Mono","JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:#30ba78}
.dv-card .dv-h{font:700 28px/1.2 "SUSE",Arial,sans-serif;margin:6px 0}
.dv-card .dv-p{font-size:20px;line-height:1.35;color:#cfe0da}
body.recording .dv-card{display:none}`;
  document.head.appendChild(st);
  function place() {
    const all = [...document.querySelectorAll('.slide')]; const last = all.filter(s => s.parentElement === all[0].parentElement).pop();
    if (!last || last.querySelector('.dv-card') || !last.classList.contains('active')) return;
    const c = document.createElement('button'); c.type = 'button'; c.className = 'dv-card';
    c.innerHTML = '<span class="dv-th"></span><span><div class="dv-k">' + v.kind + (v.dur ? ' · ' + v.dur : '') + '</div><div class="dv-h">' +
      (v.kind === 'Recap' ? 'Watch the recap' : 'Watch the video') + '</div><div class="dv-p">' +
      (v.kind === 'Recap' ? 'A short review of this deck. Then click Next.' : 'The whole deck, narrated. Then click Next.') + '</div></span>';
    c.querySelector('.dv-th').style.backgroundImage = 'url("' + v.poster + '")';
    c.addEventListener('click', e => { e.stopPropagation(); if (window.__dtPlay) window.__dtPlay(v, ''); });
    last.appendChild(c);
    const sc = last.getBoundingClientRect().width / 1920;
    const others = [...last.querySelectorAll('*')].filter(el => !c.contains(el) && el !== c && el.children.length === 0 || /^(A|BUTTON|IMG|svg)$/i.test(el.tagName))
      .filter(el => !c.contains(el)).map(el => el.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
    const spots = [{ right: 96, bottom: 150 }, { left: 640, bottom: 150 }, { left: 96, bottom: 150 }, { right: 96, top: 470 }, { right: 96, bottom: 40 }];
    const free = () => { const r = c.getBoundingClientRect(), m = 12 * sc; return !others.some(o => !(o.right < r.left - m || o.left > r.right + m || o.bottom < r.top - m || o.top > r.bottom + m)); };
    for (const p of spots) {
      c.style.left = c.style.right = c.style.top = c.style.bottom = '';
      Object.entries(p).forEach(([k, val]) => { c.style[k] = val + 'px'; });
      if (free()) { c.dataset.spot = JSON.stringify(p); return; }
    }
    c.dataset.spot = 'overlap';
  }
  new MutationObserver(place).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('load', place); addEventListener('hashchange', () => setTimeout(place, 50));
})();

/* Listen: narration for self-paced learners (owner 2026-12-10). window.DECK_AUDIO = {base, slides:[{f,sec}|null],
   clicks:[[{click,f,sec}]]} from tools/make_slide_audio.py. A "Listen" pill next to the learning-path link (key L)
   turns it on; the choice is remembered across decks. On: each slide plays its clip on arrival, and clicking an
   interactive element plays that element's clip (the n-th click on a repeated selector plays the n-th line). */
(function () {
  const A = window.DECK_AUDIO, DEMO = !!window.LISTEN_DEMO;   // F0 shows the button in its video (no sound)
  const REC = document.body.classList.contains('recording');
  if ((!A && !DEMO) || (REC && !DEMO)) return;
  const KEY = 'dtListen';
  let on = !REC && localStorage.getItem(KEY) === '1', cur = -1, counts = {};
  const au = new Audio(); au.preload = 'auto';
  const st = document.createElement('style');
  st.textContent = `.dt-listen{position:fixed;top:14px;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;font:700 15px "SUSE",Arial,sans-serif;
color:#0c322c;background:rgba(255,255,255,.92);border:1.5px solid #30ba78;border-radius:999px;padding:6px 14px;cursor:pointer;box-shadow:0 2px 8px rgba(12,50,44,.25)}
.dt-listen.on{background:#30ba78}.dt-listen:hover{background:#fff}
.dt-listen i{display:inline-flex;gap:2px;align-items:flex-end;height:14px}.dt-listen i b{width:3px;height:4px;background:currentColor;border-radius:1px}
.dt-listen.play i b{animation:dtbar .9s ease-in-out infinite}.dt-listen.play i b:nth-child(2){animation-delay:.2s}.dt-listen.play i b:nth-child(3){animation-delay:.4s}
@keyframes dtbar{0%,100%{height:4px}50%{height:14px}}`;
  document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'dt-listen'; btn.title = 'Read the slides with narration (L)';
  document.body.appendChild(btn);
  const place = () => { const h = document.querySelector('.homelink'); const r = h && h.getBoundingClientRect(); btn.style.left = (r && r.width ? r.right + 10 : 16) + 'px'; };
  const label = () => { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on);
    btn.innerHTML = `<i><b></b><b></b><b></b></i><span>${on ? 'Listening' : 'Listen'}</span>`; };
  au.onplay = () => btn.classList.add('play');
  au.onpause = au.onended = () => btn.classList.remove('play');
  const stop = () => { au.pause(); };
  let pending = null;  // autoplay blocked on a fresh page load: start on the first click or key instead
  const play = c => { stop(); pending = null; if (!on || !c || !A || REC) return; au.src = A.base + c.f; const p = au.play();
    if (p && p.catch) p.catch(() => { pending = c; }); };
  const retry = () => { if (pending && on && au.paused) { const c = pending; pending = null; au.src = A.base + c.f; au.play().catch(() => {}); } };
  addEventListener('pointerdown', () => setTimeout(retry, 0), true); addEventListener('keydown', () => setTimeout(retry, 0), true);
  const slides = () => { const all = [...document.querySelectorAll('.slide')]; const p = all[0] && all[0].parentElement; return all.filter(s => s.parentElement === p); };
  const current = () => slides().findIndex(s => s.classList.contains('active') || s.classList.contains('on') || s.classList.contains('current'));
  function arrive(force) {
    const i = current(); if (i < 0 || (i === cur && !force)) return;
    cur = i; counts = {}; play(A && A.slides[i]);
  }
  function toggle() { on = !on; if (!REC) localStorage.setItem(KEY, on ? '1' : '0'); label(); if (on) arrive(true); else stop(); }
  btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });
  document.addEventListener('keydown', e => { if ((e.key === 'l' || e.key === 'L') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); toggle(); } });
  // clicks on interactive elements of the current slide. demo lines rotate (the n-th click plays the n-th line);
  // `once` lines (NOTES[i].listen) play on the first click per slide visit only, so steppers do not repeat.
  // Sliders and inputs speak when the learner lets go (change event).
  function hear(e) {
    if (!on || !(e.target instanceof Element) || e.target.closest('.dt-listen,dialog')) return;
    const list = (A && A.clicks[current()]) || [];
    const hit = list.find(c => { try { return e.target.closest(c.click); } catch (_) { return false; } });
    if (!hit) return;
    // `when` = a selector for the state a line belongs to (e.g. '#vt-mfg.sel'): checked just after the deck's own
    // click handler ran, so the line matches what the slide now shows; lines without `when` are the fallback.
    setTimeout(() => {
      const all = list.filter(c => c.click === hit.click);
      const ok = c => { try { return !!document.querySelector(c.when); } catch (_) { return false; } };
      const cond = all.filter(c => c.when && ok(c));
      const same = cond.length ? cond : all.filter(c => !c.when);
      if (!same.length) return;
      const key = hit.click + '|' + (cond.length ? cond[0].when : ''), n = counts[key] || 0;
      counts[key] = n + 1;
      if (same[0].once && n > 0) return;
      play(same[n % same.length]);
    }, 0);
  }
  document.addEventListener('click', e => { if (!(e.target instanceof Element) || !e.target.closest('input,select')) hear(e); }, true);
  document.addEventListener('change', hear, true);
  // slide changes (keys, buttons, hash, overview): watch the slides' class attribute
  const mo = new MutationObserver(() => setTimeout(() => arrive(false), 30));
  slides().forEach(s => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));
  // a video (recap, lab video) starting takes over the sound
  document.addEventListener('play', e => { if (e.target !== au && e.target.tagName === 'VIDEO') stop(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  label(); place(); addEventListener('resize', place); addEventListener('load', () => { place(); cur = current(); if (on) arrive(true); });
})();

/* Completion (owner 2026-12-10): reaching the last slide marks the deck completed on the hub (same localStorage key as
   tools/build_site.py), unless the learner ticks "Review again later" next to the Next link (left of it: below it collides with the recap card on short decks). Ticking it unmarks the deck
   and flags it on the hub; unticking marks it completed again. Hidden in recordings. */
(function () {
  if (document.body.classList.contains('recording')) return;
  const KEY = 'suse-ai-enablement-done', RK = KEY + '-review';
  const id = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  if (!id) return;
  const get = k => { try { return new Set(JSON.parse(localStorage.getItem(k) || '[]')); } catch (_) { return new Set(); } };
  const put = (k, s) => { try { localStorage.setItem(k, JSON.stringify([...s])); } catch (_) {} };
  const all = [...document.querySelectorAll('.slide')], par = all[0] && all[0].parentElement;
  const slides = all.filter(s => s.parentElement === par), last = slides[slides.length - 1];
  if (!last) return;
  const st = document.createElement('style');
  st.textContent = '.dt-nextwrap{display:inline-flex;align-items:center;gap:28px;margin-left:auto}.dt-review{display:flex;align-items:center;gap:12px;white-space:nowrap;font:500 22px var(--font-body,Arial,sans-serif);color:var(--dim,#5b6b67);cursor:pointer;user-select:none}'
    + '.dt-review input{width:24px;height:24px;accent-color:var(--cat,#30ba78);cursor:pointer}.dt-review.dt-free{position:absolute;right:96px;bottom:84px;z-index:5}';
  document.head.appendChild(st);
  const lab = document.createElement('label');
  lab.className = 'dt-review'; lab.title = 'Tick to keep this deck unfinished on the learning path';
  lab.innerHTML = '<input type="checkbox" id="dt-review"><span>Review again later</span>';  // span: the recap card's free-spot check sees only leaf elements
  const nl = last.querySelector('.nextlink');
  if (nl) { const w = document.createElement('span'); w.className = 'dt-nextwrap'; nl.replaceWith(w); w.append(lab, nl); }
  else { lab.classList.add('dt-free'); if (getComputedStyle(last).position === 'static') last.style.position = 'relative'; last.appendChild(lab); }
  const cb = lab.querySelector('input');
  cb.checked = get(RK).has(id);
  function apply() {
    const d = get(KEY), r = get(RK);
    if (cb.checked) { d.delete(id); r.add(id); } else { d.add(id); r.delete(id); }
    put(KEY, d); put(RK, r);
  }
  cb.addEventListener('change', apply);
  let marked = false;
  const check = () => { if (!marked && (last.classList.contains('active') || last.classList.contains('on') || last.classList.contains('current'))) { marked = true; apply(); } };
  new MutationObserver(check).observe(last, { attributes: true, attributeFilter: ['class'] });
  check();
})();
