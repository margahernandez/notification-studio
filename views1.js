/* Home, notifications list, detail, and new/edit notification */
const tplById = id => D().templates.find(t => t.id === id);
const usesOf = tid => D().notifs.filter(n => n.templateId === tid);
const tplIcon = ch => `<span class="tico">${I(CHI[ch], 's20')}</span>`;
const typeHTML = ch => `<span class="type">${esc(ch)}</span>`;
function emptyHTML(icon, title, body, acts) {
  return `<div class="empty"><div>${I(icon)}<h2 class="hs">${esc(title)}</h2><div class="v">${body}</div><div class="acts">${acts}</div></div></div>`;
}
const cbHTML = (on, label, act, attrs = '', mixed) => `<label class="cbh"><input type="checkbox" ${on ? 'checked' : ''} aria-label="${esc(label)}" data-ch="${act}" ${attrs}><span class="cb${mixed ? ' mixed' : ''}">${on ? I('check') : mixed ? I('remove') : ''}</span></label>`;

/* helper icon beside a label: hover, focus or tap shows the description */
const tipHTML = (txt, id) => `<button type="button" class="tip" data-a="tip" aria-label="More info" aria-expanded="false" aria-describedby="${id}">${I('info', 's18')}</button><span class="tipb" role="tooltip" id="${id}">${txt}</span>`;
A.tip = el => { const on = el.getAttribute('aria-expanded') !== 'true'; $$('.tip[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false')); el.setAttribute('aria-expanded', String(on)); };
document.addEventListener('click', e => { if (!e.target.closest('.tip')) $$('.tip[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false')); });

/* ---------- HOME ---------- */
VIEWS.home = {
  title: () => 'Home',
  html() {
    const d = D(), first = S.user.split(' ')[0];
    const nv = d.vars.length, na = d.headers.length + d.footers.length, nt = d.templates.length;
    const done = [nv > 0, na > 0, nt > 0], nd = done.filter(Boolean).length;
    const hr = new Date().getHours();
    const greet = d.notifs.length ? (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + ', ' + first : 'Welcome, ' + first;
    const step = (k, title, sub, act, lbl) => `<div class="step${done[k] ? ' done' : ''}"><div class="row" style="gap:10px">${done[k] ? I('check_circle', 'f', 'color:var(--primary)') : I('radio_button_unchecked', '', 'color:var(--on-surface-variant)')}<div class="tm">${k + 1}. ${title}</div></div><div class="sb bm v">${done[k] ? sub : ''}</div>${!done[k] && (k === nd || !done.slice(0, k).includes(false)) ? `<div class="sb" style="margin-top:10px"><button class="btn filled" data-a="${act}">${lbl}</button></div>` : !done[k] ? `<div class="sb"><button class="btn text" style="margin-left:-12px" data-a="${act}">${lbl}</button></div>` : ''}</div>`;
    const setup = d.hideSetup || nd === 3 ? '' : `<section class="panel" aria-labelledby="su-t"><div class="row wrap"><h2 class="tl" id="su-t">Set up your studio</h2><span class="bm v">${nd} of 3 done</span><span class="sp"></span><button class="btn text" data-a="hideSetup">Hide setup</button></div>
<div class="steps">${step(0, 'Add variables', plural(nv, 'variable') + ' ready', 'goAddVar', 'Add variables')}${step(1, 'Add a header and footer', plural(d.headers.length, 'header') + ', ' + plural(d.footers.length, 'footer'), 'goImages', 'Add header')}${step(2, 'Write your first template', plural(nt, 'template'), 'goNewTpl', 'Write template')}</div></section>`;
    const recent = [...d.notifs].sort((a, b) => b.updated - a.updated).slice(0, 5);
    const used = d.templates.map(t => [t, usesOf(t.id).length]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const recentHTML = recent.length ? `<div class="tblw hasc"><table class="tbl"><thead><tr><th>Name</th><th>Channel</th><th>Feature</th><th>Updated</th></tr></thead><tbody>${recent.map(n => { const t = tplById(n.templateId); return `<tr data-open="openNotif" data-id="${n.id}"><td>${t ? I(CHI[t.channel], 's20', 'color:var(--on-surface-variant);margin-right:10px') : ''}<a data-a="openNotif" data-id="${n.id}" href="#notifications">${esc(n.name)}</a></td><td>${t ? typeHTML(t.channel) : ''}</td><td>${esc(n.feature || '—')}</td><td class="v">${when(n.updated)}</td></tr>`; }).join('')}</tbody></table></div><div class="cards">${recent.map(cardHTML).join('')}</div>`
      : emptyHTML('notifications', 'No notifications yet', nt ? 'Pick a template and a feature to make your first notification.' : 'Notifications are made from templates. Write a template first, then pick it here.', nt ? `<button class="btn filled icon" data-a="newNotif">${I('add', 's20')}New notification</button>` : `<button class="btn filled" data-a="goNewTpl">Write template</button>`);
    return `<main class="view" id="view"><div class="row"><h1 class="hl" tabindex="-1">${esc(greet)}</h1></div>${setup}
<div class="row wrap" style="align-items:flex-start;gap:24px">
<section style="flex:1 1 520px" aria-labelledby="rn-t"><div class="row" style="padding-bottom:4px"><h2 class="tl" id="rn-t">Recent notifications</h2><span class="sp"></span>${recent.length ? '<button class="btn text" data-a="nav" data-to="notifications">View all</button>' : ''}</div>${recentHTML}</section>
${used.length ? `<section class="panel" style="flex:0 1 340px;padding:20px" aria-labelledby="mu-t"><h2 class="tl" id="mu-t">Most used templates</h2>${used.map(([t, k]) => `<button class="row" data-a="openTpl" data-id="${t.id}" style="width:100%;padding:14px 0;border:none;border-bottom:1px solid var(--outline-variant);background:none;text-align:left">${tplIcon(t.channel)}<span style="flex:1"><span class="ts" style="display:block">${esc(t.name)}</span><span class="bs v">${t.channel}, ${esc(t.scenario)}, ${plural(k, 'notification')}</span></span></button>`).join('')}<button class="btn text" style="margin:8px 0 0 -12px" data-a="nav" data-to="templates">All templates</button></section>` : ''}
</div></main>${recent.length ? `<button class="fab mfab mob" data-a="newNotif">${I('edit_square')}New</button>` : ''}`;
  },
};
A.hideSetup = () => { D().hideSetup = true; render(); toast('Setup hidden. Your progress is kept.'); };
A.goAddVar = () => { libUI().tab = 'variables'; libUI().sheet = { mode: 'add', name: '', phs: [], desc: '' }; go('library'); };
A.goImages = () => { libUI().tab = 'headers'; go('library'); };
A.goNewTpl = () => guard(() => go('tpl-form', { draft: newTplDraft() }));

/* ---------- NOTIFICATIONS LIST ---------- */
const nUI = () => S.ui.n || (S.ui.n = { q: '', tab: 'All', f: { Feature: [], Scenario: [], Receiver: [] }, sort: { k: 'name', dir: 1 }, sel: [] });
function nRows() {
  const u = nUI(), d = D();
  let rows = d.notifs.map(n => ({ n, t: tplById(n.templateId) }));
  const base = rows.filter(({ n, t }) => (!u.q || lc(n.name).includes(lc(u.q))) && (!u.f.Feature.length || u.f.Feature.includes(n.feature)) && (!u.f.Scenario.length || (t && u.f.Scenario.includes(t.scenario))) && (!u.f.Receiver.length || (t && u.f.Receiver.includes(t.receiver))));
  const counts = { All: base.length }; CH.forEach(c => counts[c] = base.filter(r => r.t && r.t.channel === c).length);
  rows = base.filter(r => u.tab === 'All' || (r.t && r.t.channel === u.tab));
  const k = u.sort.k, dir = u.sort.dir;
  rows.sort((a, b) => (k === 'updated' ? a.n.updated - b.n.updated : k === 'feature' ? lc(a.n.feature).localeCompare(lc(b.n.feature)) : lc(a.n.name).localeCompare(lc(b.n.name))) * dir);
  return { rows, counts };
}
function cardHTML(n) {
  const t = tplById(n.templateId);
  return `<button class="ncard" data-a="openNotif" data-id="${n.id}"><span class="ico">${I(t ? CHI[t.channel] : 'help', 's20')}</span><span style="flex:1;min-width:0"><span class="tm t" style="display:block">${esc(n.name)}</span><span class="bm v">${t ? t.channel : 'No template'}, ${esc(n.feature || 'No feature')}${n.status === 'Draft' ? ', draft' : ''}</span></span><span class="bs v">${when(n.updated)}</span></button>`;
}
function filterChips(l, keys, opts) {
  const u = S.ui[l];
  return keys.map(k => { const on = u.f[k].length; return `<button class="chip${on ? ' sel' : ''}" id="fc-${l}-${k}" data-a="filterMenu" data-l="${l}" data-k="${k}" aria-haspopup="menu" aria-expanded="false">${on ? I('check', 's18') : ''}${on ? esc(k + ': ' + u.f[k].join(', ')) : k}${I('arrow_drop_down', 's20')}</button>`; }).join('') + (keys.some(k => u.f[k].length) ? `<button class="btn text" data-a="clearFilters" data-l="${l}">Clear filters</button>` : '');
}
const FILTER_OPTS = { Feature: () => D().features, Scenario: () => D().scenarios, Receiver: () => D().receivers };
A.filterMenu = (el, e, focusIdx) => {
  const l = el.dataset.l, k = el.dataset.k, u = S.ui[l], opts = FILTER_OPTS[k]();
  const m = openMenu(el, `<div class="mh">${k}</div>` + (opts.length ? opts.map((o, i) => `<button class="mi" role="menuitemcheckbox" aria-checked="${u.f[k].includes(o)}" data-a="filterToggle" data-l="${l}" data-k="${k}" data-v="${esc(o)}" data-i="${i}"><span class="cb" style="${u.f[k].includes(o) ? 'background:var(--primary);border-color:var(--primary)' : ''}">${u.f[k].includes(o) ? I('check') : ''}</span>${esc(o)}</button>`).join('') : '<div class="bm v" style="padding:8px 16px">Nothing to filter yet</div>'), { width: 260 });
  if (focusIdx != null) { const it = m.querySelector(`[data-i="${focusIdx}"]`); it && it.focus(); }
};
A.filterToggle = el => {
  const { l, k, v, i } = el.dataset, f = S.ui[l].f[k];
  f.includes(v) ? f.splice(f.indexOf(v), 1) : f.push(v);
  S.ui[l].sel = [];
  render();
  A.filterMenu($(`#fc-${l}-${k}`), null, i);
};
A.clearFilters = el => { const u = S.ui[el.dataset.l]; Object.keys(u.f).forEach(k => u.f[k] = []); render(); };
IN.search = el => { const u = S.ui[el.dataset.l]; u.q = el.value; u.sel = []; render(); };
A.clearSearch = el => { S.ui[el.dataset.l].q = ''; render(); $('#q-' + el.dataset.l)?.focus(); };
A.setTab = el => { const u = S.ui[el.dataset.l]; u.tab = el.dataset.v; u.sel = []; render(); };
A.sort = el => { const u = S.ui[el.dataset.l], k = el.dataset.k; u.sort = { k, dir: u.sort.k === k ? -u.sort.dir : (k === 'updated' ? -1 : 1) }; render(); };
IN.selRow = el => { const u = S.ui[el.dataset.l], id = el.dataset.id; el.checked ? u.sel.push(id) : u.sel.splice(u.sel.indexOf(id), 1); render(); };
IN.selAll = el => { const u = S.ui[el.dataset.l]; u.sel = el.checked ? JSON.parse(el.dataset.ids) : []; render(); };
A.clearSel = el => { S.ui[el.dataset.l].sel = []; render(); };
function searchHTML(l, ph) {
  const u = S.ui[l];
  return `<div class="search" role="search">${I('search')}<input id="q-${l}" type="search" placeholder="${ph}" aria-label="${ph}" value="${esc(u.q)}" data-in="search" data-l="${l}">${u.q ? `<button class="ib" data-a="clearSearch" data-l="${l}" aria-label="Clear search">${I('close', 's20')}</button>` : ''}</div>`;
}
function tabsHTML(l, counts) {
  const u = S.ui[l];
  return `<div class="tabs" role="tablist">${['All', ...CH].map(c => `<button class="tab" role="tab" aria-selected="${u.tab === c}" data-a="setTab" data-l="${l}" data-v="${c}">${c}<span class="cnt">${counts[c]}</span></button>`).join('')}</div>`;
}
const sortTh = (l, k, label) => { const u = S.ui[l], on = u.sort.k === k; return `<th${on ? ` aria-sort="${u.sort.dir > 0 ? 'ascending' : 'descending'}"` : ''}><button data-a="sort" data-l="${l}" data-k="${k}">${label}${on ? I(u.sort.dir > 0 ? 'arrow_upward' : 'arrow_downward', 's18') : ''}</button></th>`; };
function selbarHTML(l, n, extra = '') {
  return `<div class="selbar" role="region" aria-label="Selection"><button class="ib" data-a="clearSel" data-l="${l}" aria-label="Clear selection">${I('close')}</button><span aria-live="polite">${n} selected</span><span class="sp"></span>${extra}<button class="btn errtext icon" data-a="bulkDelete" data-l="${l}">${I('delete', 's20')}Delete</button></div>`;
}
function headCb(l, ids) {
  const u = S.ui[l], n = u.sel.filter(x => ids.includes(x)).length;
  return cbHTML(n > 0 && n === ids.length, 'Select all on this page', 'selAll', `data-l="${l}" data-ids='${esc(JSON.stringify(ids))}'`, n > 0 && n < ids.length);
}
VIEWS.notifs = {
  title: () => 'Notifications',
  html() {
    const d = D(), u = nUI();
    if (!d.notifs.length) return `<main class="view" id="view"><div class="phead"><div><h1 class="hl" tabindex="-1">Notifications</h1><div class="sub v">Every message your company sends, by feature</div></div></div>${emptyHTML('notifications', 'No notifications yet', d.templates.length ? 'A notification pairs a template with a feature, like a successful payment email for Payments.' : 'Notifications are made from templates. Write a template first, then come back here.', d.templates.length ? `<button class="btn filled icon" data-a="newNotif">${I('add', 's20')}New notification</button>` : `<button class="btn filled" data-a="goNewTpl">Write template</button><button class="btn text" data-a="goAddVar">Add variables first</button>`)}</main>`;
    const { rows, counts } = nRows();
    const ids = rows.map(r => r.n.id);
    const sel = u.sel.length;
    const body = rows.length ? `<div class="tblw hasc"><table class="tbl"><thead><tr><th class="cbc">${headCb('n', ids)}</th>${sortTh('n', 'name', 'Name')}<th>Channel</th>${sortTh('n', 'feature', 'Feature')}<th>Receiver</th>${sortTh('n', 'updated', 'Updated')}<th><span class="sr">Actions</span></th></tr></thead><tbody>
${rows.map(({ n, t }) => { const on = u.sel.includes(n.id); return `<tr class="${on ? 'sel' : ''}" data-open="openNotif" data-id="${n.id}"><td class="cbc">${cbHTML(on, 'Select ' + n.name, 'selRow', `data-l="n" data-id="${n.id}"`)}</td><td>${t ? I(CHI[t.channel], 's20', 'color:var(--on-surface-variant);margin-right:10px') : ''}<a href="#notifications" data-a="openNotif" data-id="${n.id}">${esc(n.name)}</a>${n.status === 'Draft' ? ' <span class="smp" style="height:22px;font-size:12px;margin-left:6px">Draft</span>' : ''}</td><td>${t ? typeHTML(t.channel) : '<span class="v">No template</span>'}</td><td>${esc(n.feature || '—')}</td><td>${t ? esc(t.receiver) : '—'}</td><td class="v">${when(n.updated)}</td><td class="act"><button class="ib rowmenu" data-a="notifMenu" data-id="${n.id}" aria-label="More actions for ${esc(n.name)}" aria-haspopup="menu">${I('more_vert')}</button></td></tr>`; }).join('')}</tbody></table></div><div class="cards">${rows.map(r => cardHTML(r.n)).join('')}</div>`
      : emptyHTML('search_off', 'No matches', 'Nothing matches your search and filters. Try fewer words or clear the filters.', `<button class="btn outlined" data-a="resetN">Clear search and filters</button>`);
    return `<main class="view" id="view"><div class="phead"><div><h1 class="hl" tabindex="-1">Notifications</h1><div class="sub v">Every message your company sends, by feature</div></div><span class="sp"></span><button class="btn filled icon dsk" data-a="newNotif">${I('add', 's20')}New notification</button></div>
${sel ? selbarHTML('n', sel, `<button class="btn text icon dsk" data-a="dupSel">${I('content_copy', 's20')}Duplicate</button>`) : `<div class="toolbar">${searchHTML('n', 'Search notifications')}${filterChips('n', ['Feature', 'Scenario', 'Receiver'])}</div>`}
${tabsHTML('n', counts)}<div class="sr" aria-live="polite">${plural(rows.length, 'notification')}</div>${body}</main><button class="fab mfab mob" data-a="newNotif">${I('edit_square')}New</button>`;
  },
};
A.resetN = () => { delete S.ui.n; render(); };
A.notifMenu = el => {
  const id = el.dataset.id;
  openMenu(el, `<button class="mi" data-a="openNotif" data-id="${id}">${I('open_in_new', 's20')}Open</button><button class="mi" data-a="editNotif" data-id="${id}">${I('edit', 's20')}Edit</button><button class="mi" data-a="dupNotif" data-id="${id}">${I('content_copy', 's20')}Duplicate</button><div class="mdiv"></div><button class="mi danger" data-a="delNotif" data-id="${id}">${I('delete', 's20')}Delete</button>`, { align: 'end', width: 200 });
};
A.openNotif = el => go('notif-detail', { id: el.dataset.id });
function dupOne(n) { const c = Object.assign({}, n, { id: uid('n'), name: n.name + ' (copy)', created: Date.now(), updated: Date.now(), by: S.user, editedBy: S.user }); D().notifs.push(c); return c; }
A.dupNotif = el => { closeMenu(); const n = D().notifs.find(x => x.id === el.dataset.id); const c = dupOne(n); render(); toast(`Duplicated as “${c.name}”`, 'Open', () => go('notif-detail', { id: c.id })); };
A.dupSel = () => { const u = nUI(); u.sel.forEach(id => dupOne(D().notifs.find(x => x.id === id))); const k = u.sel.length; u.sel = []; render(); toast(`Duplicated ${plural(k, 'notification')}`); };
A.delNotif = el => {
  closeMenu();
  const n = D().notifs.find(x => x.id === el.dataset.id);
  confirmDlg({ icon: 'delete', danger: true, title: `Delete “${n.name}”?`, body: `It’ll be removed for everyone in ${esc(co().name)}. Its template isn’t affected.`, acts: [{ label: 'Cancel' }, { label: 'Delete', cls: 'danger', fn: () => removeNotifs([n.id]) }] });
};
function removeNotifs(ids) {
  const d = D(), kept = d.notifs.map((n, i) => [n, i]).filter(([n]) => ids.includes(n.id));
  d.notifs = d.notifs.filter(n => !ids.includes(n.id));
  if (S.ui.n) S.ui.n.sel = [];
  if (S.view.name === 'notif-detail') go('notifs'); else render();
  toast(ids.length === 1 ? `Deleted “${kept[0][0].name}”` : `Deleted ${ids.length} notifications`, 'Undo', () => { kept.forEach(([n, i]) => d.notifs.splice(i, 0, n)); render(); });
}
A.bulkDelete = el => {
  const l = el.dataset.l;
  if (l === 'n') {
    const ns = nUI().sel.map(id => D().notifs.find(x => x.id === id));
    confirmDlg({ icon: 'delete', danger: true, title: `Delete ${plural(ns.length, 'notification')}?`, body: `<ul>${ns.map(n => `<li>${esc(n.name)}</li>`).join('')}</ul><p style="margin:12px 0 0">They’ll be removed for everyone in ${esc(co().name)}. Templates aren’t affected.</p>`, acts: [{ label: 'Cancel' }, { label: `Delete ${plural(ns.length, 'notification')}`, cls: 'danger', fn: () => removeNotifs(ns.map(n => n.id)) }] });
  } else if (l === 't') bulkDeleteTpl(); else bulkDeleteVars();
};

/* ---------- NOTIFICATION DETAIL ---------- */
VIEWS['notif-detail'] = {
  back: 'backNotifs',
  title: () => (D().notifs.find(x => x.id === S.view.id) || {}).name || 'Notification',
  html() {
    const n = D().notifs.find(x => x.id === S.view.id);
    if (!n) return `<main class="view" id="view">${emptyHTML('search_off', 'This notification was deleted', 'It may have been removed by someone else.', '<button class="btn filled" data-a="backNotifs">Back to notifications</button>')}</main>`;
    const t = tplById(n.templateId), sp = S.view.showPh !== false;
    const dl = [['Feature', n.feature ? `<span class="feat-badge">${esc(n.feature)}</span>` : '<span class="v">Not set</span>'], ['Status', n.status === 'Draft' ? 'Draft' : 'Ready'], ['Channel', t ? t.channel : '—'], ['Scenario', t ? esc(t.scenario) : '—'], ['Receiver', t ? esc(t.receiver) : '—'], ['Template', t ? `<a href="#templates" data-a="openTpl" data-id="${t.id}">${esc(t.name)}</a>` : '<span class="v">Deleted</span>'], ['Description', n.desc ? esc(n.desc) : '<span class="v">None</span>']];
    return `<main class="view" id="view"><div class="row wrap dhead" style="align-items:flex-start"><button class="ib dsk" data-a="backNotifs" aria-label="Back to notifications">${I('arrow_back')}</button><div style="flex:1 1 300px"><h1 class="hl dsk" tabindex="-1">${t ? I(CHI[t.channel], '', 'font-size:32px;color:var(--on-surface-variant);margin:-4px 12px 0 0') : ''}${esc(n.name)}</h1><div class="bm v meta">Created by ${esc(n.by)} on ${longDate(n.created)}.<br>Updated by ${esc(n.editedBy)} ${lc(when(n.updated)).match(/^\d/) ? 'on ' + when(n.updated) : lc(when(n.updated))}.</div></div>
<div class="row"><button class="btn outlined icon" data-a="editNotif" data-id="${n.id}">${I('edit', 's20')}Edit</button><button class="btn text icon" data-a="dupNotif" data-id="${n.id}">${I('content_copy', 's20')}Duplicate</button><button class="ib" data-a="notifMenu2" data-id="${n.id}" aria-label="More actions" aria-haspopup="menu">${I('more_vert')}</button></div></div>
<div class="row wrap" style="align-items:flex-start;gap:24px"><div class="card" style="flex:1 1 300px;max-width:400px;padding:8px 20px">${dl.map(([k, v]) => `<div class="dl"><div class="k">${k}</div><div style="margin-top:2px">${v}</div></div>`).join('')}</div>
<section class="panel" style="flex:2 1 400px;padding:20px" aria-label="Preview"><div class="row" style="margin-bottom:12px"><label class="swl">Show placeholders<input type="checkbox" ${sp ? 'checked' : ''} data-ch="detailPh"><span class="sw"></span></label><span class="sp"></span><button class="btn text icon" data-a="copyText" data-id="${n.id}">${I('content_copy', 's20')}Copy text</button></div>${t ? message(t, { showPh: sp, feature: n.feature }) : emptyHTML('link_off', 'Template deleted', 'Pick another template to preview this notification.', '')}</section></div></main>`;
  },
};
A.backNotifs = () => guard(() => go('notifs'));
A.notifMenu2 = el => openMenu(el, `<button class="mi danger" data-a="delNotif" data-id="${el.dataset.id}">${I('delete', 's20')}Delete</button>`, { align: 'end', width: 180 });
IN.detailPh = el => { S.view.showPh = el.checked; render(); };
A.copyText = async el => {
  const n = D().notifs.find(x => x.id === el.dataset.id), t = tplById(n.templateId);
  if (!t) return;
  const txt = (t.subject ? plain(fill(t.subject, { feature: n.feature })) + '\n\n' : '') + plain(fill(t.body, { feature: n.feature }));
  try { await navigator.clipboard.writeText(txt); toast('Copied to clipboard'); } catch (e) { toast('Your browser blocked copying. Select the text in the preview instead.'); }
};

/* ---------- NEW / EDIT NOTIFICATION ---------- */
const countSel = d => d.channels.reduce((s, c) => s + d.tpls[c].length, 0);
function newNotifDraft(seed) {
  return Object.assign({ channels: [], tpls: { Email: [], SMS: [], 'In-app': [] }, feature: '', names: {}, desc: '', pvCh: '', pvTpl: '', showPh: true, errors: {}, dirty: false, mt: 'details' }, seed || {});
}
A.editNotif = el => {
  closeMenu();
  const n = D().notifs.find(x => x.id === el.dataset.id), t = tplById(n.templateId);
  const d = newNotifDraft({ id: n.id, feature: n.feature, desc: n.desc });
  if (t) { d.channels = [t.channel]; d.tpls[t.channel] = [t.id]; d.names[t.id] = n.name; d.pvCh = t.channel; d.pvTpl = t.id; }
  guard(() => go('notif-form', { draft: d }));
};
const autoName = (t, f) => `${t.name} – ${t.receiver} ${CHW[t.channel]}`;
const nameOf = (d, tid) => d.names[tid] != null ? d.names[tid] : autoName(tplById(tid), d.feature);
function fixPreview(d) {
  if (!d.channels.includes(d.pvCh) || !d.tpls[d.pvCh].length) d.pvCh = d.channels.find(c => d.tpls[c].length) || d.channels[0] || '';
  if (!d.pvCh || !d.tpls[d.pvCh].includes(d.pvTpl)) d.pvTpl = d.pvCh ? (d.tpls[d.pvCh][0] || '') : '';
}
VIEWS['notif-form'] = {
  back: 'backNotifs', noBottom: true,
  title: () => S.view.draft.id ? 'Edit notification' : 'New notification',
  html() {
    const d = S.view.draft, D_ = D(); fixPreview(d);
    const n = countSel(d), edit = !!d.id, e = d.errors;
    const saveLbl = edit ? 'Save notification' : n > 1 ? `Save ${n} notifications` : 'Save notification';
    const chTags = d.channels.map(c => `<span class="tag">${I(CHI[c], 's18')}${c}<button data-a="rmChannel" data-v="${c}" aria-label="Remove ${c}">${I('close', 's18')}</button></span>`).join('');
    const groups = d.channels.map(c => {
      const has = D_.templates.some(t => t.channel === c);
      const tags = d.tpls[c].map(id => { const t = tplById(id); return `<span class="tag">${esc(t.name)} <span style="font-weight:400;opacity:.8">· ${esc(t.scenario)}</span><button data-a="rmTpl" data-c="${c}" data-id="${id}" aria-label="Remove ${esc(t.name)}">${I('close', 's18')}</button></span>`; }).join('');
      return `<div class="fld"><span class="lab" id="tl-${c}">${I(CHI[c], 's20')} ${c} templates</span><div class="box chips${e.tpl && !countSel(d) ? ' err' : ''}">${tags}${has ? `<button class="btn text sm" style="padding:0 8px" id="addtpl-${c}" data-a="tplMenu" data-c="${c}" aria-haspopup="menu" aria-describedby="tl-${c}">${I('add', 's18')}${edit && n ? 'Change template' : 'Add template'}</button>` : `<span class="bm v" style="padding:4px 6px">No ${c} templates yet. <a href="#templates" data-a="goNewTplCh" data-c="${c}">Write one</a></span>`}</div></div>`;
    }).join('');
    const nameFld = d.pvTpl ? `<div class="fld"><label class="lab" for="nf-name">Name</label><div class="box${e.name ? ' err' : ''}"><input id="nf-name" data-in="nfName" value="${esc(nameOf(d, d.pvTpl))}" maxlength="80"></div><div class="help${e.name ? ' err' : ''}">${e.name ? I('error', 's18 f') + esc(e.name) : n > 1 ? `For the open preview tab: ${esc(tplById(d.pvTpl).name)} (${d.pvCh}). Each notification has its own name.` : 'Suggested from the template. Change it if you like.'}</div></div>` : '';
    const segs = d.channels.length > 1 ? `<div class="seg" role="tablist" aria-label="Channel">${d.channels.map(c => `<button role="tab" aria-selected="${d.pvCh === c}" data-a="pvCh" data-v="${c}">${I(CHI[c], 's18')}${c}<span class="cnt">${d.tpls[c].length}</span></button>`).join('')}</div>` : '';
    const ttabs = d.pvCh && d.tpls[d.pvCh].length > 1 ? `<div class="tabs" role="tablist" aria-label="Templates">${d.tpls[d.pvCh].map(id => `<button class="tab" role="tab" aria-selected="${d.pvTpl === id}" data-a="pvTpl" data-id="${id}">${esc(tplById(id).name)}</button>`).join('')}</div>` : '';
    const pv = d.pvTpl ? message(tplById(d.pvTpl), { showPh: d.showPh, feature: d.feature }) : emptyHTML('preview', 'Nothing to preview yet', d.channels.length ? 'Add a template to see how the message looks to the receiver.' : 'Pick a channel and a template to see how the message looks to the receiver.', '');
    return `<main class="view split" id="view"><div class="row wrap"><button class="ib dsk" data-a="backNotifs" aria-label="Back">${I('arrow_back')}</button><h1 class="hl dsk" tabindex="-1" style="flex:1">${edit ? 'Edit notification' : 'New notification'}</h1><span class="sp mob"></span>
${edit ? '<button class="btn text dsk" data-a="backNotifs">Cancel</button>' : `<button class="btn outlined dsk" data-a="saveDraft">Save draft</button>`}<button class="btn filled dsk" data-a="saveNotif">${saveLbl}</button></div>
<div class="tabs mobtabs" role="tablist"><button class="tab" style="flex:1;justify-content:center" role="tab" aria-selected="${d.mt === 'details'}" data-a="mt" data-v="details">Details</button><button class="tab" style="flex:1;justify-content:center" role="tab" aria-selected="${d.mt === 'preview'}" data-a="mt" data-v="preview">Preview</button></div>
<div class="split2 mt-${d.mt}"><form class="form" onsubmit="return false" novalidate>
<div class="fld"><div class="lab"><span id="chl">Channels</span>${tipHTML('A template field appears for each channel you pick.', 'chl-t')}</div><div class="box chips${e.tpl && !d.channels.length ? ' err' : ''}">${chTags}${d.channels.length < 3 ? `<button class="btn text sm" style="padding:0 8px" id="addch" data-a="chMenu" aria-haspopup="menu" aria-describedby="chl">${I('add', 's18')}Add channel</button>` : ''}</div>${e.tpl && !countSel(d) ? `<div class="help err">${I('error', 's18 f')}${esc(e.tpl)}</div>` : ''}</div>
${groups ? `<div class="grp">${groups}</div>` : ''}
<div class="fld"><div class="lab"><label for="nf-feature">Feature</label>${tipHTML('Groups notifications, like Payments or Loans.', e.feature ? 'nf-feature-t' : 'nf-feature-h')}</div>${comboHTML('nf-feature', d.feature, 'Choose or add a feature', e.feature)}${e.feature ? `<div class="help err" id="nf-feature-h">${I('error', 's18 f')}${esc(e.feature)}</div>` : ''}</div>
${nameFld}
<div class="fld"><label class="lab" for="nf-desc">Description <span class="opt">(optional)</span></label><div class="box"><textarea id="nf-desc" data-in="nfDesc" placeholder="What is this notification for?" rows="2">${esc(d.desc)}</textarea></div></div>
<div class="row mob" style="position:sticky;bottom:0;background:var(--surface);padding:12px 0;gap:12px">${edit ? '' : '<button class="btn outlined" style="flex:1" data-a="saveDraft">Save draft</button>'}<button class="btn filled" style="flex:1.4" data-a="saveNotif">${saveLbl}</button></div>
</form>
<section class="pv" aria-label="Preview"><div class="row wrap">${segs}<span class="sp"></span><label class="swl">Show placeholders<input type="checkbox" ${d.showPh ? 'checked' : ''} data-ch="nfPh"><span class="sw"></span></label></div>${ttabs}<div id="nf-pv">${pv}</div></section></div></main>`;
  },
  mount() { mountCombo('nf-feature', () => D().features, v => { const d = S.view.draft; d.feature = v; d.dirty = true; if (d.errors.feature && v) { delete d.errors.feature; render(); } }, v => { D().features.push(v); D().features.sort(); }); },
};
A.mt = el => { S.view.draft.mt = el.dataset.v; render(); };
A.goNewTplCh = el => { const c = el.dataset.c; guard(() => go('tpl-form', { draft: newTplDraft({ channel: c }) })); };
A.chMenu = el => {
  const d = S.view.draft, left = CH.filter(c => !d.channels.includes(c));
  openMenu(el, left.map(c => `<button class="mi" data-a="addChannel" data-v="${c}">${I(CHI[c], 's20')}${c}<span class="sub">${plural(D().templates.filter(t => t.channel === c).length, 'template')}</span></button>`).join(''), { width: 260 });
};
A.addChannel = el => {
  const d = S.view.draft, c = el.dataset.v;
  if (d.id) { d.channels = [c]; CH.forEach(x => d.tpls[x] = []); } else d.channels.push(c);
  d.channels.sort((a, b) => CH.indexOf(a) - CH.indexOf(b)); d.dirty = true; render();
  const b = $('#addtpl-' + c); b ? b.focus() : $('#addch')?.focus();
};
A.rmChannel = el => { const d = S.view.draft, c = el.dataset.v; d.channels = d.channels.filter(x => x !== c); d.tpls[c] = []; d.dirty = true; render(); $('#addch')?.focus(); };
A.tplMenu = el => {
  const d = S.view.draft, c = el.dataset.c;
  const ts = D().templates.filter(t => t.channel === c && !d.tpls[c].includes(t.id)).sort((a, b) => lc(a.name).localeCompare(lc(b.name)));
  openMenu(el, `<div style="padding:4px 12px 8px"><div class="search" style="height:40px">${I('search', 's20')}<input id="tm-q" placeholder="Find a template" aria-label="Find a template" data-in="tplMenuQ" data-c="${c}"></div></div><div id="tm-list">${tplMenuItems(ts, c)}</div>`, { width: 340 });
};
const tplMenuItems = (ts, c) => ts.length ? ts.map(t => `<button class="mi" data-a="addTpl" data-c="${c}" data-id="${t.id}">${I(CHI[c], 's20')}<span style="flex:1"><span style="display:block">${esc(t.name)}</span><span class="bs v">${esc(t.scenario)}, ${esc(t.receiver)}</span></span></button>`).join('') : `<div class="bm v" style="padding:8px 16px">No more ${c} templates. <a href="#templates" data-a="goNewTplCh" data-c="${c}">Write one</a></div>`;
IN.tplMenuQ = el => { const d = S.view.draft, c = el.dataset.c; $('#tm-list').innerHTML = tplMenuItems(D().templates.filter(t => t.channel === c && !d.tpls[c].includes(t.id) && lc(t.name + ' ' + t.scenario).includes(lc(el.value))), c); };
A.addTpl = el => {
  const d = S.view.draft, c = el.dataset.c, id = el.dataset.id;
  if (d.id) { CH.forEach(x => d.tpls[x] = []); d.tpls[c] = [id]; const old = Object.values(d.names)[0]; d.names = {}; if (old) d.names[id] = old; } else d.tpls[c].push(id);
  d.pvCh = c; d.pvTpl = id; d.dirty = true; delete d.errors.tpl; render(); $('#addtpl-' + c)?.focus();
};
A.rmTpl = el => { const d = S.view.draft, c = el.dataset.c; d.tpls[c] = d.tpls[c].filter(x => x !== el.dataset.id); d.dirty = true; render(); $('#addtpl-' + c)?.focus(); };
A.pvCh = el => { const d = S.view.draft; d.pvCh = el.dataset.v; d.pvTpl = d.tpls[d.pvCh][0] || ''; render(); };
A.pvTpl = el => { S.view.draft.pvTpl = el.dataset.id; render(); };
IN.nfPh = el => { S.view.draft.showPh = el.checked; render(); };
IN.nfName = el => { const d = S.view.draft; d.names[d.pvTpl] = el.value; d.dirty = true; if (d.errors.name && el.value.trim()) { delete d.errors.name; el.closest('.box').classList.remove('err'); } };
IN.nfDesc = el => { S.view.draft.desc = el.value; S.view.draft.dirty = true; };
function validateNotif(draft) {
  const d = S.view.draft, e = d.errors = {}, n = countSel(d);
  if (!n) e.tpl = d.channels.length ? 'Add at least one template' : 'Pick a channel and a template';
  if (!draft && !d.feature.trim()) e.feature = n > 1 ? 'Choose a feature to save these notifications' : 'Choose a feature to save this notification';
  else if (d.feature.trim() && !D().features.some(f => lc(f) === lc(d.feature))) e.feature = `Pick a feature from the list, or add “${d.feature.trim()}”`;
  else if (d.feature.trim()) d.feature = D().features.find(f => lc(f) === lc(d.feature));
  const all = d.channels.flatMap(c => d.tpls[c]);
  const bad = all.find(id => !nameOf(d, id).trim());
  if (bad) { e.name = 'Give this notification a name'; d.pvTpl = bad; d.pvCh = tplById(bad).channel; }
  return !Object.keys(e).length;
}
function saveNotifs(draft) {
  const d = S.view.draft;
  if (!validateNotif(draft)) { render(); const f = $('.box.err input, .box.err button, .box.err'); f && f.focus && f.focus(); if (innerWidth < 600 && d.mt !== 'details') { d.mt = 'details'; render(); } return false; }
  const all = d.channels.flatMap(c => d.tpls[c]), now = Date.now();
  if (d.id) {
    const n = D().notifs.find(x => x.id === d.id);
    Object.assign(n, { templateId: all[0], name: nameOf(d, all[0]).trim(), feature: d.feature.trim(), desc: d.desc.trim(), updated: now, editedBy: S.user, status: draft ? n.status : 'Saved' });
  } else all.forEach(id => D().notifs.push({ id: uid('n'), templateId: id, name: nameOf(d, id).trim(), feature: d.feature.trim(), desc: d.desc.trim(), status: draft ? 'Draft' : 'Saved', created: now, updated: now, by: S.user, editedBy: S.user }));
  d.dirty = false;
  return all.length;
}
A.saveDraft = () => { const k = saveNotifs(true); if (k) { go('notifs'); toast(`Saved ${plural(k, 'draft')}`); } };
A.saveNotif = () => {
  const d = S.view.draft;
  if (!validateNotif(false)) { saveNotifs(false); return; }
  if (d.id) { saveNotifs(false); const id = d.id; go('notif-detail', { id }); toast('Saved notification'); return; }
  const n = countSel(d);
  const li = id => { const t = tplById(id); return `<li style="padding:3px 0"><div class="bm"><b>${esc(t.name)}</b> <span class="v">(${esc(t.scenario)})</span></div><div class="bs v">${esc(nameOf(d, id))}</div></li>`; };
  const sum = d.channels.filter(c => d.tpls[c].length).map(c => `<div class="ts" style="margin-top:10px">${I(CHI[c], 's18')} ${c} (${d.tpls[c].length})</div><ul style="margin:4px 0 0">${d.tpls[c].map(li).join('')}</ul>`).join('');
  confirmDlg({ icon: 'fact_check', title: `Save ${plural(n, 'notification')}?`, body: `Check that the feature, names and channels are right. You can still edit each one later from Notifications.<div class="sum"><div class="bm" style="padding-bottom:8px;border-bottom:1px solid var(--outline-variant)"><span class="v">Feature</span>&nbsp; <b>${esc(d.feature)}</b></div>${sum}</div>`, acts: [{ label: 'Keep editing' }, { label: `Save ${plural(n, 'notification')}`, cls: 'filled', fn: () => { saveNotifs(false); go('notifs'); toast(`Saved ${plural(n, 'notification')}`); } }] });
};

/* ---------- combobox (choose or add, no duplicates) ---------- */
function comboHTML(id, val, ph, err) {
  return `<div class="box${err ? ' err' : ''}" style="position:relative"><input id="${id}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}-lb" autocomplete="off" value="${esc(val)}" placeholder="${esc(ph)}" aria-describedby="${id}-h">${err ? I('error', 'f', 'color:var(--error)') : ''}<button type="button" class="ib" tabindex="-1" data-combo-toggle="${id}" aria-label="Show options" style="margin-right:-8px">${I('arrow_drop_down')}</button><div id="${id}-lb" class="menu inline" role="listbox" hidden></div></div>`;
}
function mountCombo(id, getOpts, onSet, onAdd) {
  const inp = document.getElementById(id); if (!inp) return;
  const lb = document.getElementById(id + '-lb');
  let act = -1;
  const draw = () => {
    const q = inp.value.trim(), opts = getOpts();
    const list = opts.filter(o => !q || lc(o).includes(lc(q)) || opts.every(x => lc(x) !== lc(q)) && false);
    const shown = q && opts.some(o => lc(o) === lc(q)) ? opts : list;
    const exact = opts.find(o => lc(o) === lc(q));
    let h = shown.map((o, i) => `<div class="mi${lc(o) === lc(q) ? ' on' : ''}${i === act ? ' act' : ''}" role="option" id="${id}-o${i}" aria-selected="${lc(o) === lc(q)}" data-v="${esc(o)}">${esc(o)}${lc(o) === lc(q) ? I('check', 's20', 'margin-left:auto;color:var(--primary)') : ''}</div>`).join('');
    if (q && !exact) h += `<div class="bm v" style="padding:8px 16px">No match for “${esc(q)}” yet</div><div style="padding:4px 12px"><button type="button" class="btn tonal icon${act === shown.length ? ' focus' : ''}" style="width:100%;justify-content:flex-start;${act === shown.length ? 'outline:3px solid var(--primary);outline-offset:1px' : ''}" data-add="1">${I('add', 's20')}Add “${esc(q)}”</button></div>`;
    if (!h) h = '<div class="bm v" style="padding:8px 16px">Type to add the first one</div>';
    lb.innerHTML = h;
    lb.hidden = false; inp.setAttribute('aria-expanded', 'true');
    inp.setAttribute('aria-activedescendant', act >= 0 && act < shown.length ? `${id}-o${act}` : '');
    return { shown, exact, q };
  };
  const close = () => { lb.hidden = true; inp.setAttribute('aria-expanded', 'false'); act = -1; };
  const pick = v => { inp.value = v; onSet(v); close(); };
  const add = q0 => { const q = q0.charAt(0).toUpperCase() + q0.slice(1), opts = getOpts(), ex = opts.find(o => lc(o) === lc(q)); if (ex) { pick(ex); return; } onAdd(q); pick(q); toast(`Added “${q}”`); };
  inp.addEventListener('focus', () => draw());
  inp.addEventListener('input', () => { act = inp.value.trim() ? 0 : -1; onSet(inp.value); draw(); });
  inp.addEventListener('keydown', e => {
    const st = draw(), max = st.shown.length + (st.q && !st.exact ? 1 : 0);
    if (e.key === 'ArrowDown') { e.preventDefault(); act = Math.min(act + 1, max - 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); act = Math.max(act - 1, 0); draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (st.exact && act <= 0) pick(st.exact); else if (act >= 0 && act < st.shown.length) pick(st.shown[act]); else if (st.q) add(st.q); }
    else if (e.key === 'Escape') { if (!lb.hidden) { e.stopPropagation(); close(); } }
  });
  inp.addEventListener('blur', () => setTimeout(() => { if (!lb.contains(document.activeElement)) { const ex = getOpts().find(o => lc(o) === lc(inp.value.trim())); if (ex && ex !== inp.value) pick(ex); close(); } }, 150));
  lb.addEventListener('mousedown', e => {
    e.preventDefault();
    const o = e.target.closest('[data-v]'); if (o) return pick(o.dataset.v);
    if (e.target.closest('[data-add]')) add(inp.value.trim());
  });
  const tg = document.querySelector(`[data-combo-toggle="${id}"]`);
  tg && tg.addEventListener('mousedown', e => { e.preventDefault(); if (lb.hidden) { inp.focus(); draw(); } else close(); });
}
