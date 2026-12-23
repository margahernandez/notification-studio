/* State, shell, navigation, menus, dialogs, toasts, message rendering */
let S;
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const co = () => S.companies.find(c => c.id === S.cid);
const D = () => co().d;
const initials = n => (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const logoHTML = (c, sm) => `<span class="logo${sm ? ' sm' : ''}" style="${c.tone || ''}">${c.logo ? `<img src="${esc(c.logo)}" alt="">` : esc(initials(c.name))}</span>`;
const SECTIONS = [['home', 'Home', 'home'], ['notifications', 'Notifications', 'notifications'], ['templates', 'Templates', 'description'], ['library', 'Library', 'folder_open']];
const SECTION_OF = { home: 'home', notifs: 'notifications', 'notif-form': 'notifications', 'notif-detail': 'notifications', templates: 'templates', 'tpl-form': 'templates', 'tpl-detail': 'templates', library: 'library', settings: 'settings' };
const HASH_VIEW = { home: 'home', notifications: 'notifs', templates: 'templates', library: 'library', settings: 'settings' };
const A = {}; // click actions
const IN = {}; // input handlers
const VIEWS = {}; // view renderers {html, mount, title}

/* ---------- variables & preview ---------- */
const varByName = n => D().vars.find(v => lc(v.name) === lc(n));
function fmtMoney(s) {
  const dm = /^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/.exec(s);
  if (dm) return fmtDate(+dm[1], MON.indexOf(dm[2]), +dm[3], D().df || 'dmy');
  const m = /^PHP\s?([\d,]+(?:\.\d+)?)$/.exec(s);
  if (!m) return s;
  return D().cur === 'symbol' ? '₱' + m[1] : D().cur === 'after' ? m[1] + ' PHP' : 'PHP ' + m[1];
}
const sampleOf = n => { const v = varByName(n); return v && v.phs.length ? fmtMoney(v.phs[0]) : null; };
/* Turn stored template HTML into preview HTML */
function fill(html, { showPh = true, feature = '' } = {}) {
  const t = document.createElement('div');
  t.innerHTML = html || '';
  $$('.var', t).forEach(s => {
    const isF = s.dataset.f;
    const name = isF ? 'Feature name' : s.dataset.v;
    let out;
    if (showPh) {
      const val = isF ? (feature || 'Payments') : sampleOf(name);
      out = val != null ? `<b>${esc(val)}</b>` : `<span class="var" title="No placeholder yet">${esc(name)}</span>`;
    } else out = isF ? FT().replace(' contenteditable="false"', '') : `<span class="var">${esc(name)}</span>`;
    s.outerHTML = out;
  });
  return t.innerHTML;
}
const plain = html => { const t = document.createElement('div'); t.innerHTML = html.replace(/<\/div>/g, '</div>\n').replace(/<br>/g, '\n'); return t.textContent.trim(); };
const blockBg = b => b.src ? `background:url('${esc(b.src)}') center/cover` : b.bg ? `background:${b.bg}` : '';
function blockHTML(kind, b) {
  if (!b) return '';
  const img = b.src || b.bg;
  const pic = b.src ? `<img src="${esc(b.src)}" alt="" style="display:block;width:100%;height:auto">` : '';
  if (kind === 'header') return `${img ? `<div class="himg">${pic || `<div class="hdr" style="${blockBg(b)}">${b.label ? esc(co().name) : ''}</div>`}</div>` : ''}${b.text ? `<div class="htx">${esc(b.text)}</div>` : ''}`;
  return `${img ? `<div class="fimg">${pic || `<div style="height:56px;${blockBg(b)}"></div>`}</div>` : ''}${b.text ? `<div class="ftr">${esc(b.text)}</div>` : ''}`;
}
const headerHTML = id => blockHTML('header', D().headers.find(x => x.id === id));
const footerHTML = id => blockHTML('footer', D().footers.find(x => x.id === id));
function message(t, opt = {}) {
  if (!t) return '';
  const o = { showPh: opt.showPh !== false, feature: opt.feature || '' };
  if (t.channel === 'SMS') {
    const body = fill(t.body, o) || '<span class="v">Your message shows here as you write.</span>';
    return phoneHTML(`<div class="sms"><div class="from">${esc(co().name)}</div><div class="when"><b>Text Message</b><br>Today 9:41 AM</div><div class="bub">${body}</div></div>`, 'SMS');
  }
  if (t.channel === 'In-app') {
    return phoneHTML(`<div class="inapp"><div class="row" style="gap:8px">${logoHTML(co(), true)}<span class="bs" style="font-weight:700;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(co().name)}</span><span class="bs v">now</span></div><div><div class="ts">${fill(t.subject, o) || '<span class="v">Title</span>'}</div><div class="bm" style="margin-top:2px">${fill(t.body, o) || '<span class="v">Message</span>'}</div></div></div>`, 'In-app');
  }
  return `<div class="prev"><div class="subj"><span class="sr">Subject: </span>${fill(t.subject, o) || '<span class="v">No subject yet</span>'}</div>${headerHTML(t.header)}<div class="bd">${fill(t.body, o) || '<span class="v">Start writing to see the email.</span>'}</div>${footerHTML(t.footer)}</div>`;
}
/* phone mock-up around SMS and in-app previews */
function phoneHTML(inner, ch) {
  return `<div class="phone" role="img" aria-label="${ch} message on a phone"><div class="pscr${ch === 'In-app' ? ' inscr' : ''}"><div class="pbar" aria-hidden="true"><span>9:41</span><span class="row" style="gap:3px">${I('signal_cellular_alt')}${I('wifi')}${I('battery_full')}</span></div>${ch === 'In-app' ? `<div class="pclock" aria-hidden="true"><div class="pd">${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][today.getDay()]}, ${today.getDate()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][today.getMonth()]}</div><div class="pt">9:41</div></div>` : ''}${inner}<div class="phome"></div></div></div>`;
}
function smsLength(t) { const s = plain(fill(t.body, { showPh: true })); return s.length; }

/* ---------- toasts ---------- */
function toast(msg, action, fn, ms = 5000) {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'snack'; el.setAttribute('role', 'status');
  el.innerHTML = `<span style="flex:1">${esc(msg)}</span>${action ? `<button>${esc(action)}</button>` : ''}`;
  if (action) el.querySelector('button').onclick = () => { el.remove(); fn(); };
  box.innerHTML = ''; box.append(el);
  setTimeout(() => el.remove(), ms);
}

/* ---------- menus ---------- */
let menuEl = null, menuAnchor = null;
function openMenu(anchor, html, { align = 'start', width, onClose } = {}) {
  closeMenu();
  const m = document.createElement('div');
  m.className = 'menu'; m.setAttribute('role', 'menu'); m.innerHTML = html;
  document.body.append(m);
  const r = anchor.getBoundingClientRect();
  if (width) m.style.width = (width === 'anchor' ? r.width : width) + 'px';
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let x = align === 'end' ? r.right - mw : r.left;
  x = Math.max(8, Math.min(x, innerWidth - mw - 8));
  let y = r.bottom + 4;
  if (y + mh > innerHeight - 8) y = Math.max(8, r.top - mh - 4);
  m.style.left = x + 'px'; m.style.top = y + 'px';
  menuEl = m; menuAnchor = anchor; menuEl._onClose = onClose;
  anchor.setAttribute('aria-expanded', 'true');
  const first = m.querySelector('input,.mi:not([disabled])');
  if (first) first.focus();
  return m;
}
function closeMenu(refocus) {
  if (!menuEl) return;
  menuEl.remove();
  if (menuAnchor) { menuAnchor.setAttribute('aria-expanded', 'false'); if (refocus && menuAnchor instanceof Node && document.contains(menuAnchor)) menuAnchor.focus(); }
  menuEl._onClose && menuEl._onClose();
  menuEl = null; menuAnchor = null;
}
document.addEventListener('keydown', e => {
  if (!menuEl || !menuEl.contains(document.activeElement)) return;
  const items = $$('.mi:not([disabled])', menuEl);
  const i = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0])?.focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1])?.focus(); }
  if (e.key === 'Tab') closeMenu();
});

/* ---------- dialogs ---------- */
let dlgReturn = null;
function dialog(html, { wide } = {}) {
  closeMenu();
  dlgReturn = document.activeElement;
  const s = document.createElement('div');
  s.className = 'scrim'; s.id = 'scrim';
  s.innerHTML = `<div class="dialog${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="dlg-t">${html}</div>`;
  s.addEventListener('mousedown', e => { if (e.target === s) closeDialog(); });
  document.body.append(s);
  const f = s.querySelector('input,textarea') || s.querySelector('.acts .btn:last-child');
  f && f.focus();
}
function closeDialog() {
  const s = $('#scrim'); if (!s) return;
  s.remove();
  if (dlgReturn && document.contains(dlgReturn)) dlgReturn.focus();
}
document.addEventListener('keydown', e => {
  const s = $('#scrim');
  if (s && e.key === 'Tab') {
    const f = $$('button,input,textarea,select,a[href],[tabindex]:not([tabindex="-1"])', s).filter(x => !x.disabled);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
let dlgActs = {};
function confirmDlg({ icon = 'help', danger, title, body, acts }) {
  dlgActs = {};
  const btns = acts.map((a, k) => { dlgActs[k] = a.fn; return `<button class="btn ${a.cls || 'text'}" data-a="dlgAct" data-k="${k}">${esc(a.label)}</button>`; }).join('');
  dialog(`<div class="di${danger ? ' err' : ''}">${I(icon)}</div><h2 class="hs" id="dlg-t">${esc(title)}</h2><div class="bm v">${body}</div><div class="acts">${btns}</div>`, { wide: acts.length > 2 });
  if (danger) $('#scrim .acts .btn')?.focus();
}
A.dlgAct = el => { const fn = dlgActs[el.dataset.k]; closeDialog(); fn && fn(); };
A.closeDialog = () => closeDialog();

/* ---------- navigation & dirty guard ---------- */
const isDirty = () => !!(S.view.draft && S.view.draft.dirty) || !!(S.ui.lib && S.ui.lib.sheet && S.ui.lib.sheet.dirty) || (S.view.name === 'settings' && settingsChanges() > 0);
function guard(next, { switchTo } = {}) {
  if (!isDirty()) return next();
  const v = S.view;
  const canDraft = v.name === 'notif-form' && !v.draft.id;
  const n = canDraft ? countSel(v.draft) : 0;
  const acts = [{ label: 'Keep editing', fn: () => { } }, { label: switchTo ? 'Discard and switch' : 'Discard', cls: 'text', fn: () => { clearDirty(); next(); } }];
  if (canDraft && n) acts.push({ label: switchTo ? 'Save drafts and switch' : 'Save drafts', cls: 'filled', fn: () => { if (saveNotifs(true)) { next(); } } });
  confirmDlg({
    icon: switchTo ? 'swap_horiz' : 'edit_note',
    title: switchTo ? `Switch to ${switchTo}?` : 'Leave without saving?',
    body: canDraft && n ? `Your ${plural(n, 'notification')} in ${esc(co().name)} ${n === 1 ? 'isn’t' : 'aren’t'} saved yet. Save ${n === 1 ? 'it as a draft' : 'them as drafts'} to finish later, or discard ${n === 1 ? 'it' : 'them'}.` : 'Your changes on this screen aren’t saved yet. If you leave now, they’ll be lost.',
    acts,
  });
}
function clearDirty() { if (S.view.draft) S.view.draft.dirty = false; if (S.ui.lib) S.ui.lib.sheet = null; S.ui.set = null; }
function go(name, extra = {}, push = true) {
  S.view = Object.assign({ name }, extra);
  const sec = SECTION_OF[name];
  if (push && location.hash.slice(1) !== sec) { skipHash = true; location.hash = sec; }
  render();
  $('#view') && ($('#view').scrollTop = 0);
  const h = $('#view h1'); h && h.focus({ preventScroll: true });
}
let skipHash = false;
addEventListener('hashchange', () => {
  if (skipHash) { skipHash = false; return; }
  const h = location.hash.slice(1), v = HASH_VIEW[h] || 'home';
  if (SECTION_OF[S.view.name] === h && !S.view.draft) return;
  const prev = SECTION_OF[S.view.name];
  if (isDirty()) { skipHash = true; location.hash = prev; guard(() => go(v)); return; }
  go(v, {}, false);
});
A.nav = el => { closeMenu(); guard(() => go(HASH_VIEW[el.dataset.to] || el.dataset.to)); };
A.newNotif = () => guard(() => go('notif-form', { draft: newNotifDraft() }));

/* ---------- shell ---------- */
function navHTML() {
  const sec = SECTION_OF[S.view.name], c = co();
  const items = SECTIONS.map(([k, l, ic]) => `<button class="ni" data-a="nav" data-to="${k}"${sec === k ? ' aria-current="page"' : ''}>${I(ic)}<span class="lbl">${l}</span></button>`).join('');
  return `<nav class="nav" aria-label="Main">
<button class="brand" data-a="companyMenu" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(c.name)}, switch company">${logoHTML(c)}<span class="bt" style="flex:1;min-width:0"><span class="tm" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}</span><span class="bs v" style="display:block">${esc(S.user)}</span></span>${S.companies.length > 1 ? I('unfold_more', 's20 chev', 'color:var(--on-surface-variant)') : ''}</button>
<button class="fab" data-a="newNotif" title="Create new notification (N)">${I('edit_square')}<span class="lbl">Create new notification</span></button>
${items}<div class="sp"></div>
<button class="ni" data-a="nav" data-to="settings"${sec === 'settings' ? ' aria-current="page"' : ''}>${I('settings')}<span class="lbl">Settings</span></button></nav>`;
}
function bottomHTML() {
  const sec = SECTION_OF[S.view.name];
  return `<nav class="bottombar" aria-label="Main">${SECTIONS.map(([k, l, ic]) => `<button class="ni" data-a="nav" data-to="${k}"${sec === k ? ' aria-current="page"' : ''}>${I(ic)}<span class="lbl">${l}</span></button>`).join('')}</nav>`;
}
function render() {
  closeMenu();
  const ae = document.activeElement, fid = ae && ae.id, ss = ae && ae.selectionStart, se = ae && ae.selectionEnd;
  const v = VIEWS[S.view.name] || VIEWS.home;
  const body = v.html();
  const c = co();
  $('#app').innerHTML = `${navHTML()}<div class="main">
<header class="topbar">${v.back ? `<button class="ib" data-a="${v.back}" aria-label="Back">${I('arrow_back')}</button>` : ''}<h2 class="tl">${esc(v.title ? v.title() : '')}</h2><button class="brand" data-a="companyMenu" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(c.name)}, switch company or open settings">${logoHTML(c, true)}</button></header>
${body}
${v.noBottom ? '' : bottomHTML()}</div>`;
  document.title = (v.title ? v.title() + ' – ' : '') + 'Notification Studio';
  v.mount && v.mount();
  if (fid) { const n = document.getElementById(fid); if (n && n !== document.activeElement) { n.focus({ preventScroll: true }); try { if (ss != null) n.setSelectionRange(ss, se); } catch (e) { } } }
}

/* company switcher */
A.companyMenu = el => {
  const c = co(), mob = innerWidth < 600;
  const many = S.companies.length >= 6;
  const rows = S.companies.map(x => `<button class="mi${x.id === c.id ? ' on' : ''}" role="menuitemradio" aria-checked="${x.id === c.id}" data-a="switchCo" data-id="${x.id}" style="min-height:56px">${logoHTML(x, true)}<span style="flex:1"><span class="ts" style="display:block">${esc(x.name)}</span></span>${x.id === c.id ? I('check', 's20', 'color:var(--primary)') : ''}</button>`).join('');
  openMenu(el, `<div class="mh">Switch company</div>${many ? '<div style="padding:0 12px 8px"><div class="search"><input placeholder="Find a company" aria-label="Find a company"></div></div>' : ''}${rows}<div class="mdiv"></div><button class="mi" data-a="addCoDlg">${I('add_business', 's20')}Add company</button>${mob ? `<div class="mdiv"></div><button class="mi" data-a="nav" data-to="settings">${I('settings', 's20')}Settings</button>` : ''}`, { width: 340, align: mob ? 'end' : 'start' });
};
A.addCoDlg = () => {
  closeMenu();
  dialog(`<div class="di">${I('add_business')}</div><h2 class="hs" id="dlg-t">Add company</h2><div class="bm v">It starts empty. You can switch between companies any time from the company menu.</div><div class="fld" style="margin-top:16px"><label class="lab" for="nc-n">Company name</label><div class="box"><input id="nc-n" maxlength="60" placeholder="e.g. Globex Finance" autocomplete="organization"></div><div class="help" id="nc-h"></div></div><div class="acts"><button class="btn text" data-a="closeDialog">Cancel</button><button class="btn filled" data-a="addCo">Add company</button></div>`);
  $('#nc-n').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); A.addCo(); } });
};
A.addCo = () => {
  const inp = $('#nc-n'), h = $('#nc-h'), v = inp.value.trim().replace(/\s+/g, ' ');
  const err = !v ? 'Enter the company name' : S.companies.some(x => lc(x.name) === lc(v)) ? 'You already belong to a company with this name' : '';
  if (err) { h.className = 'help err'; h.innerHTML = I('error', 's18 f') + esc(err); inp.closest('.box').classList.add('err'); inp.focus(); return; }
  closeDialog();
  const tones = ['', 'background:#C6E7FF;color:#001E2F', 'background:#E7E0F8;color:#1E1635'];
  const c = { id: uid('c'), name: v, logo: '', tone: tones[S.companies.length % tones.length], d: blankCompany() };
  S.companies.push(c);
  guard(() => { clearDirty(); S.cid = c.id; S.ui = {}; go('home'); toast(`Added ${v}`); }, { switchTo: v });
};
A.switchCo = el => {
  const id = el.dataset.id; closeMenu();
  if (id === S.cid) return;
  const name = S.companies.find(x => x.id === id).name;
  guard(() => { clearDirty(); S.cid = id; S.ui = {}; go('home'); toast(`Now in ${name}`); }, { switchTo: name });
};

/* ---------- global events ---------- */
document.addEventListener('click', e => {
  if (menuEl && !menuEl.contains(e.target) && !(menuAnchor instanceof Node && menuAnchor.contains(e.target))) closeMenu();
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const fn = A[el.dataset.a];
  if (fn) { if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault(); fn(el, e); }
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && IN[el.dataset.in]) IN[el.dataset.in](el, e); });
document.addEventListener('change', e => { const el = e.target.closest('[data-ch]'); if (el && IN[el.dataset.ch]) IN[el.dataset.ch](el, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (menuEl) { closeMenu(true); return; }
    if ($('#scrim')) { closeDialog(); return; }
    if (S.ui.lib && S.ui.lib.sheet) { A.closeSheet(); return; }
    if (S.ui.n && S.ui.n.sel.length && S.view.name === 'notifs') { S.ui.n.sel = []; render(); return; }
    if (S.ui.lib && S.ui.lib.sel.length && S.view.name === 'library') { S.ui.lib.sel = []; render(); return; }
    if (S.ui.t && S.ui.t.sel.length && S.view.name === 'templates') { S.ui.t.sel = []; render(); return; }
  }
  const t = e.target;
  const typing = t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName);
  if (!typing && !$('#scrim') && !menuEl && (e.key === 'n' || e.key === 'N') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); A.newNotif(); }
});
/* row clicks: whole row opens, except controls */
document.addEventListener('click', e => {
  const tr = e.target.closest('[data-open]');
  if (!tr || e.target.closest('button,input,a,.cbh')) return;
  A[tr.dataset.open] && A[tr.dataset.open](tr, e);
});
