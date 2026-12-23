/* Templates list and template editor */
const tUI = () => S.ui.t || (S.ui.t = { q: '', tab: 'All', f: { Scenario: [], Receiver: [] }, sort: { k: 'name', dir: 1 }, sel: [] });
VIEWS.templates = {
  title: () => 'Templates',
  html() {
    const d = D(), u = tUI();
    const head = `<div class="phead"><div><h1 class="hl" tabindex="-1">Templates</h1><div class="sub v">Reusable copy for each channel and scenario</div></div><span class="sp"></span><button class="btn filled icon dsk" data-a="goNewTpl">${I('add', 's20')}New template</button></div>`;
    if (!d.templates.length) return `<main class="view" id="view">${head}${emptyHTML('description', 'No templates yet', 'A template holds the copy for one channel and scenario, like a successful payment email. Write one to start making notifications.', `<button class="btn filled icon" data-a="goNewTpl">${I('add', 's20')}New template</button>${d.vars.length ? '' : '<button class="btn text" data-a="goAddVar">Add variables first</button>'}`)}</main>`;
    const base = d.templates.filter(t => (!u.q || lc(t.name).includes(lc(u.q))) && (!u.f.Scenario.length || u.f.Scenario.includes(t.scenario)) && (!u.f.Receiver.length || u.f.Receiver.includes(t.receiver)));
    const counts = { All: base.length }; CH.forEach(c => counts[c] = base.filter(t => t.channel === c).length);
    const rows = base.filter(t => u.tab === 'All' || t.channel === u.tab).sort((a, b) => (u.sort.k === 'updated' ? a.updated - b.updated : lc(a.name).localeCompare(lc(b.name)) || CH.indexOf(a.channel) - CH.indexOf(b.channel)) * u.sort.dir);
    const ids = rows.map(t => t.id);
    const body = rows.length ? `<div class="tblw hasc"><table class="tbl"><thead><tr><th class="cbc">${headCb('t', ids)}</th>${sortTh('t', 'name', 'Name')}<th>Channel</th><th>Scenario</th><th>Receiver</th><th>Used in</th>${sortTh('t', 'updated', 'Updated')}<th><span class="sr">Actions</span></th></tr></thead><tbody>
${rows.map(t => { const k = usesOf(t.id).length, on = u.sel.includes(t.id); return `<tr class="${on ? 'sel' : ''}" data-open="openTpl" data-id="${t.id}"><td class="cbc">${cbHTML(on, 'Select ' + t.name + ' ' + t.channel, 'selRow', `data-l="t" data-id="${t.id}"`)}</td><td>${tplIcon(t.channel)}<a href="#templates" data-a="openTpl" data-id="${t.id}">${esc(t.name)}</a></td><td>${typeHTML(t.channel)}</td><td>${esc(t.scenario)}</td><td>${esc(t.receiver)}</td><td class="${k ? '' : 'v'}">${k ? plural(k, 'notification') : 'Not used'}</td><td class="v">${when(t.updated)}</td><td class="act"><button class="ib rowmenu" data-a="tplRowMenu" data-id="${t.id}" aria-label="More actions for ${esc(t.name)}" aria-haspopup="menu">${I('more_vert')}</button></td></tr>`; }).join('')}</tbody></table></div>
<div class="cards">${rows.map(t => `<button class="ncard" data-a="openTpl" data-id="${t.id}">${tplIcon(t.channel)}<span style="flex:1;min-width:0"><span class="tm t" style="display:block">${esc(t.name)}</span><span class="bm v">${t.channel}, ${esc(t.scenario)}, ${esc(t.receiver)}</span></span><span class="bs v">${when(t.updated)}</span></button>`).join('')}</div>`
      : emptyHTML('search_off', 'No matches', 'Nothing matches your search and filters.', `<button class="btn outlined" data-a="resetT">Clear search and filters</button>`);
    return `<main class="view" id="view">${head}${u.sel.length ? selbarHTML('t', u.sel.length) : `<div class="toolbar">${searchHTML('t', 'Search templates')}${filterChips('t', ['Scenario', 'Receiver'])}</div>`}${tabsHTML('t', counts)}${body}</main><button class="fab mfab mob" data-a="goNewTpl">${I('add')}New</button>`;
  },
};
A.resetT = () => { delete S.ui.t; render(); };
A.openTpl = el => { closeMenu(); guard(() => go('tpl-detail', { id: el.dataset.id })); };
A.editTpl = el => { closeMenu(); guard(() => { const t = tplById(el.dataset.id); go('tpl-form', { draft: newTplDraft(JSON.parse(JSON.stringify(t))) }); }); };
A.backTplList = () => go('templates');
const assetName = id => ((D().headers.find(x => x.id === id) || D().footers.find(x => x.id === id)) || {}).name;
const updWhen = ts => /^\d/.test(when(ts)) ? 'on ' + when(ts) : lc(when(ts));
VIEWS['tpl-detail'] = {
  back: 'backTplList',
  title: () => (tplById(S.view.id) || {}).name || 'Template',
  html() {
    const t = tplById(S.view.id);
    if (!t) return `<main class="view" id="view">${emptyHTML('search_off', 'This template was deleted', 'It may have been removed by someone else.', '<button class="btn filled" data-a="backTplList">Back to templates</button>')}</main>`;
    const sp = S.view.showPh !== false, uses = usesOf(t.id);
    const dl = [['Channel', t.channel], ['Scenario', esc(t.scenario)], ['Receiver', esc(t.receiver)]];
    if (t.channel === 'Email') dl.push(['Header', t.header && assetName(t.header) ? esc(assetName(t.header)) : '<span class="v">None</span>'], ['Footer', t.footer && assetName(t.footer) ? esc(assetName(t.footer)) : '<span class="v">None</span>']);
    dl.push(['Used in', uses.length ? `<div style="display:flex;flex-direction:column;gap:4px">${uses.map(n => `<a href="#notifications" data-a="openNotif" data-id="${n.id}">${esc(n.name)}</a>`).join('')}</div>` : '<span class="v">Not used yet</span>']);
    const meta = `${t.by ? `Created by ${esc(t.by)}${t.created ? ' on ' + longDate(t.created) : ''}.<br>` : ''}Updated ${t.editedBy ? 'by ' + esc(t.editedBy) + ' ' : ''}${updWhen(t.updated)}.`;
    return `<main class="view" id="view"><div class="row wrap dhead" style="align-items:flex-start"><button class="ib dsk" data-a="backTplList" aria-label="Back to templates">${I('arrow_back')}</button><div style="flex:1 1 300px"><h1 class="hl dsk" tabindex="-1">${tplIcon(t.channel)}${esc(t.name)}</h1><div class="bm v meta">${meta}</div></div>
<div class="row wrap"><button class="btn outlined icon" data-a="editTpl" data-id="${t.id}">${I('edit', 's20')}Edit</button><button class="btn text icon" data-a="dupTpl" data-id="${t.id}">${I('content_copy', 's20')}Duplicate</button><button class="btn errtext icon" data-a="delTpl" data-id="${t.id}">${I('delete', 's20')}Delete</button></div></div>
<div class="row wrap" style="align-items:flex-start;gap:24px"><div class="card" style="flex:1 1 300px;max-width:400px;padding:8px 20px">${dl.map(([k, v]) => `<div class="dl"><div class="k">${k}</div><div style="margin-top:2px">${v}</div></div>`).join('')}</div>
<section class="panel" style="flex:2 1 400px;padding:20px" aria-label="Preview"><div class="row" style="margin-bottom:12px"><label class="swl">Show placeholders<input type="checkbox" ${sp ? 'checked' : ''} data-ch="detailPh"><span class="sw"></span></label><span class="sp"></span><button class="btn text icon" data-a="useTpl" data-id="${t.id}">${I('edit_square', 's20')}Use in a notification</button></div>${message(t, { showPh: sp })}</section></div></main>`;
  },
};
A.tplRowMenu = el => {
  const id = el.dataset.id;
  openMenu(el, `<button class="mi" data-a="openTpl" data-id="${id}">${I('open_in_new', 's20')}Open</button><button class="mi" data-a="editTpl" data-id="${id}">${I('edit', 's20')}Edit</button><button class="mi" data-a="dupTpl" data-id="${id}">${I('content_copy', 's20')}Duplicate</button><button class="mi" data-a="useTpl" data-id="${id}">${I('edit_square', 's20')}Use in a notification</button><div class="mdiv"></div><button class="mi danger" data-a="delTpl" data-id="${id}">${I('delete', 's20')}Delete</button>`, { align: 'end', width: 240 });
};
A.dupTpl = el => { closeMenu(); const t = tplById(el.dataset.id); const c = Object.assign({}, t, { id: uid('t'), name: t.name + ' (copy)', updated: Date.now(), created: Date.now(), by: S.user, editedBy: S.user }); D().templates.push(c); render(); toast(`Duplicated as “${c.name}”`, 'Open', () => A.openTpl({ dataset: { id: c.id } })); };
A.useTpl = el => { closeMenu(); const t = tplById(el.dataset.id); const d = newNotifDraft({ channels: [t.channel], pvCh: t.channel, pvTpl: t.id }); d.tpls[t.channel] = [t.id]; d.dirty = true; guard(() => go('notif-form', { draft: d })); };
function blockedTplDelete(ts) {
  const used = ts.map(t => [t, usesOf(t.id)]).filter(x => x[1].length);
  if (!used.length) return false;
  confirmDlg({ icon: 'block', danger: true, title: used.length === 1 && ts.length === 1 ? `“${ts[0].name}” is in use` : 'Some templates are in use', body: `Notifications need their template. Change or delete these notifications first:${used.map(([t, ns]) => `<div class="ts" style="margin-top:12px">${esc(t.name)} (${t.channel})</div><ul style="margin-top:4px">${ns.map(n => `<li>${esc(n.name)}</li>`).join('')}</ul>`).join('')}`, acts: [{ label: 'Close', cls: 'filled' }] });
  return true;
}
function removeTpls(ids) {
  const d = D(), kept = d.templates.map((t, i) => [t, i]).filter(([t]) => ids.includes(t.id));
  d.templates = d.templates.filter(t => !ids.includes(t.id));
  if (S.ui.t) S.ui.t.sel = [];
  if (S.view.name === 'tpl-form') S.view.draft.dirty = false;
  if (S.view.name === 'tpl-form' || S.view.name === 'tpl-detail') go('templates'); else render();
  toast(ids.length === 1 ? `Deleted “${kept[0][0].name}”` : `Deleted ${ids.length} templates`, 'Undo', () => { kept.forEach(([t, i]) => d.templates.splice(i, 0, t)); render(); });
}
A.delTpl = el => {
  closeMenu();
  const t = tplById(el.dataset.id);
  if (blockedTplDelete([t])) return;
  confirmDlg({ icon: 'delete', danger: true, title: `Delete “${t.name}”?`, body: `This ${t.channel} template isn’t used by any notification. It’ll be removed for everyone in ${esc(co().name)}.`, acts: [{ label: 'Cancel' }, { label: 'Delete', cls: 'danger', fn: () => removeTpls([t.id]) }] });
};
function bulkDeleteTpl() {
  const ts = tUI().sel.map(tplById);
  if (blockedTplDelete(ts)) return;
  confirmDlg({ icon: 'delete', danger: true, title: `Delete ${plural(ts.length, 'template')}?`, body: `<ul>${ts.map(t => `<li>${esc(t.name)} (${t.channel})</li>`).join('')}</ul>`, acts: [{ label: 'Cancel' }, { label: `Delete ${plural(ts.length, 'template')}`, cls: 'danger', fn: () => removeTpls(ts.map(t => t.id)) }] });
}

/* ---------- TEMPLATE EDITOR ---------- */
function newTplDraft(seed) {
  return Object.assign({ id: '', name: '', channel: 'Email', scenario: '', receiver: '', subject: '', body: '', header: D().headers[0]?.id || '', footer: D().footers[0]?.id || '', showPh: true, errors: {}, dirty: false, mt: 'details' }, seed || {}, { errors: {}, dirty: false, mt: 'details', showPh: true });
}
VIEWS['tpl-form'] = {
  back: 'backTpls', noBottom: true,
  title: () => S.view.draft.id ? S.view.draft.name || 'Template' : 'New template',
  html() {
    const d = S.view.draft, e = d.errors, used = d.id ? usesOf(d.id).length : 0;
    const segs = `<div class="seg tall" role="radiogroup" aria-labelledby="tf-chl">${CH.map(c => `<button type="button" role="radio" aria-checked="${d.channel === c}" aria-pressed="${d.channel === c}" data-a="tfCh" data-v="${c}" ${used && d.channel !== c ? 'disabled style="opacity:.45;cursor:not-allowed"' : ''}>${I(CHI[c], 's18')}${c}</button>`).join('')}</div>`;
    const ins = id => `<div class="etb"><button type="button" class="btn outlined icon sm" data-a="insVar" data-ed="${id}" aria-haspopup="menu">${I('data_object', 's18')}Insert variable</button><button type="button" class="btn outlined icon sm" data-a="insFeat" data-ed="${id}">${I('label', 's18')}Insert feature name</button>${id === 'ed-body' && d.channel === 'Email' ? `<span class="vr"></span>${[['bold', 'format_bold', 'Bold'], ['italic', 'format_italic', 'Italic'], ['underline', 'format_underlined', 'Underline']].map(([c, ic, l]) => `<button type="button" class="ib" data-a="fmt" data-c="${c}" aria-label="${l}" title="${l}">${I(ic)}</button>`).join('')}<button type="button" class="ib" data-a="fmtLink" aria-label="Add link" title="Add link">${I('link')}</button>` : ''}</div>`;
    const heads = D().headers, foots = D().footers;
    const sel = (id, label, val, groups) => `<div class="fld" style="flex:1 1 200px"><label class="lab" for="${id}">${label}</label><div class="box"><select id="${id}" data-ch="tfSel" data-k="${id === 'tf-h' ? 'header' : 'footer'}"><option value="">None</option>${groups}</select>${I('arrow_drop_down', '', 'pointer-events:none;margin-right:-6px')}</div></div>`;
    const opt = (x, val) => `<option value="${x.id}" ${x.id === val ? 'selected' : ''}>${esc(x.name)}</option>`;
    const len = d.channel === 'SMS' ? smsLength(d) : 0;
    return `<main class="view split" id="view"><div class="row wrap"><button class="ib dsk" data-a="backTpls" aria-label="Back to templates">${I('arrow_back')}</button><h1 class="hl dsk" tabindex="-1" style="flex:1 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${d.id ? tplIcon(d.channel) + esc(d.name || "Untitled template") : 'New template'}</h1>${d.dirty ? '<span class="bm v dsk" id="tf-dirty">Unsaved changes</span>' : '<span class="bm v dsk" id="tf-dirty"></span>'}<span class="sp mob"></span>${d.id ? `<button class="ib" data-a="tfMore" aria-label="More actions" aria-haspopup="menu">${I('more_vert')}</button>` : ''}<button class="btn text dsk" data-a="backTpls">Cancel</button><button class="btn filled dsk" data-a="saveTpl">Save template</button></div>
<div class="tabs mobtabs" role="tablist"><button class="tab" style="flex:1;justify-content:center" role="tab" aria-selected="${d.mt === 'details'}" data-a="mt" data-v="details">Write</button><button class="tab" style="flex:1;justify-content:center" role="tab" aria-selected="${d.mt === 'preview'}" data-a="mt" data-v="preview">Preview</button></div>
<div class="split2 mt-${d.mt}"><form class="form wide" onsubmit="return false" novalidate>
<div class="panel" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px 20px;padding:18px 20px">
<div class="fld"><label class="lab" for="tf-name">Name</label><div class="box${e.name ? ' err' : ''}"><input id="tf-name" data-in="tfName" value="${esc(d.name)}" placeholder="e.g. Payment received" maxlength="60"></div>${e.name ? `<div class="help err">${I('error', 's18 f')}${esc(e.name)}</div>` : ''}</div>
<div class="fld"><span class="lab" id="tf-chl">Channel</span>${segs}${used ? `<div class="help">Used by ${plural(used, 'notification')}, so the channel stays.</div>` : ''}</div>
<div class="fld"><div class="lab"><label for="tf-sc">Scenario</label>${tipHTML('Like Successful, Unsuccessful or Error.', e.scenario ? 'tf-sc-t' : 'tf-sc-h')}</div>${comboHTML('tf-sc', d.scenario, 'Choose or add a scenario', e.scenario)}${e.scenario ? `<div class="help err" id="tf-sc-h">${I('error', 's18 f')}${esc(e.scenario)}</div>` : ''}</div>
<div class="fld"><div class="lab"><label for="tf-rc">Receiver</label>${tipHTML('Who gets this message.', e.receiver ? 'tf-rc-t' : 'tf-rc-h')}</div>${comboHTML('tf-rc', d.receiver, 'Choose or add a receiver', e.receiver)}${e.receiver ? `<div class="help err" id="tf-rc-h">${I('error', 's18 f')}${esc(e.receiver)}</div>` : ''}</div></div>
${d.channel !== 'SMS' ? `<div class="fld"><span class="lab" id="lb-subj">${d.channel === 'Email' ? 'Subject' : 'Title'}</span>${ins('ed-subj')}<div class="box${e.subject ? ' err' : ''}"><div class="ce" id="ed-subj" contenteditable="true" role="textbox" aria-labelledby="lb-subj" aria-multiline="false" data-ph="${d.channel === 'Email' ? 'What the receiver sees in their inbox' : 'A short title for the notification'}">${d.subject}</div></div>${e.subject ? `<div class="help err">${I('error', 's18 f')}${esc(e.subject)}</div>` : ''}</div>` : ''}
<div class="fld"><span class="lab" id="lb-body">${d.channel === 'SMS' ? 'Message' : 'Body'}</span>${ins('ed-body')}<div class="box${e.body ? ' err' : ''}" style="align-items:flex-start"><div class="ce body" id="ed-body" contenteditable="true" role="textbox" aria-labelledby="lb-body" aria-multiline="true" aria-describedby="tf-bh" data-ph="Start writing. Type {{ to insert a variable.">${d.body}</div></div><div class="help${e.body ? ' err' : ''}" id="tf-bh">${e.body ? I('error', 's18 f') + esc(e.body) : d.channel === 'SMS' ? `<span id="smslen">${smsText(len)}</span>` : 'Type {{ to insert a variable. Variables show their placeholders in the preview.'}</div></div>
${d.channel === 'Email' ? `<div class="row wrap" style="gap:16px;align-items:flex-start">${sel('tf-h', 'Header', d.header, heads.map(x => opt(x, d.header)).join(''))}${sel('tf-f', 'Footer', d.footer, foots.map(x => opt(x, d.footer)).join(''))}</div>${!heads.length && !foots.length ? '<div class="help">Add headers and footers in <a href="#library" data-a="nav" data-to="library">Library</a>.</div>' : ''}` : ''}
<div class="row mob" style="position:sticky;bottom:0;background:var(--surface);padding:12px 0;gap:12px"><button class="btn text" style="flex:1" data-a="backTpls">Cancel</button><button class="btn filled" style="flex:1.4" data-a="saveTpl">Save template</button></div>
</form>
<section class="pv narrow" aria-label="Preview"><div class="row"><h2 class="tm">Preview</h2><span class="sp"></span><label class="swl">Show placeholders<input type="checkbox" ${d.showPh ? 'checked' : ''} data-ch="tfPh"><span class="sw"></span></label></div><div id="tf-pv">${tfPreview()}</div></section></div></main>`;
  },
  mount() {
    const d = S.view.draft;
    mountCombo('tf-sc', () => D().scenarios, v => { d.scenario = v; tfDirty(); }, v => { D().scenarios.push(v); D().scenarios.sort(); });
    mountCombo('tf-rc', () => D().receivers, v => { d.receiver = v; tfDirty(); }, v => { D().receivers.push(v); D().receivers.sort(); });
    ['ed-subj', 'ed-body'].forEach(id => { const el = document.getElementById(id); el && mountEditor(el); });
  },
};
const smsText = n => `${n} of 160 characters with placeholders${n > 160 ? `, sends as ${Math.ceil(n / 153)} messages` : ''}`;
function tfPreview() {
  const d = S.view.draft;
  if (!plain(d.body) && !plain(d.subject)) return emptyHTML('preview', 'Nothing to preview yet', `Your ${CHW[d.channel]} shows here as you write, with placeholders like ${esc(sampleOf('First Name') || 'John')} filled in.`, '');
  return message(d, { showPh: d.showPh });
}
function tfDirty() {
  const d = S.view.draft; d.dirty = true;
  const s = $('#tf-dirty'); if (s) s.textContent = 'Unsaved changes';
  const p = $('#tf-pv'); if (p) p.innerHTML = tfPreview();
  const l = $('#smslen'); if (l) l.textContent = smsText(smsLength(d));
}
A.backTpls = () => { const id = S.view.draft && S.view.draft.id; guard(() => id && tplById(id) ? go('tpl-detail', { id }) : go('templates')); };
A.tfMore = el => openMenu(el, `<button class="mi" data-a="useTpl" data-id="${S.view.draft.id}">${I('edit_square', 's20')}Use in a notification</button><div class="mdiv"></div><button class="mi danger" data-a="delTpl" data-id="${S.view.draft.id}">${I('delete', 's20')}Delete template</button>`, { align: 'end', width: 240 });
A.tfCh = el => { const d = S.view.draft; if (d.channel === el.dataset.v) return; syncEditors(); d.channel = el.dataset.v; if (d.channel === 'SMS') d.body = stripFormat(d.body); d.dirty = true; render(); $(`[data-a="tfCh"][data-v="${d.channel}"]`)?.focus(); };
IN.tfName = el => { S.view.draft.name = el.value; if (S.view.draft.errors.name && el.value.trim()) { delete S.view.draft.errors.name; el.closest('.box').classList.remove('err'); } tfDirty(); };
IN.tfPh = el => { S.view.draft.showPh = el.checked; $('#tf-pv').innerHTML = tfPreview(); };
IN.tfSel = el => { S.view.draft[el.dataset.k] = el.value; tfDirty(); };
function syncEditors() { const d = S.view.draft; const s = $('#ed-subj'), b = $('#ed-body'); if (s) d.subject = clean(s, true); if (b) d.body = clean(b, d.channel === 'SMS'); }
A.saveTpl = () => {
  syncEditors();
  const d = S.view.draft, e = d.errors = {}, tpls = D().templates;
  if (!d.name.trim()) e.name = 'Give the template a name';
  else if (tpls.some(t => t.id !== d.id && lc(t.name) === lc(d.name) && t.channel === d.channel && lc(t.scenario) === lc(d.scenario))) e.name = `There’s already a ${d.channel} “${d.name.trim()}” for ${d.scenario || 'this scenario'}`;
  if (!d.scenario.trim()) e.scenario = 'Choose a scenario';
  else if (!D().scenarios.some(x => lc(x) === lc(d.scenario))) e.scenario = `Pick a scenario from the list, or add “${d.scenario.trim()}”`;
  if (!d.receiver.trim()) e.receiver = 'Choose who gets this message';
  else if (!D().receivers.some(x => lc(x) === lc(d.receiver))) e.receiver = `Pick a receiver from the list, or add “${d.receiver.trim()}”`;
  if (d.channel !== 'SMS' && !plain(d.subject)) e.subject = d.channel === 'Email' ? 'Add a subject' : 'Add a title';
  if (!plain(d.body)) e.body = 'Write the message';
  if (Object.keys(e).length) { if (innerWidth < 600) d.mt = 'details'; render(); const f = $('.box.err input, .box.err .ce'); f && f.focus(); return; }
  const rec = { name: d.name.trim(), channel: d.channel, scenario: D().scenarios.find(x => lc(x) === lc(d.scenario)), receiver: D().receivers.find(x => lc(x) === lc(d.receiver)), subject: d.channel === 'SMS' ? '' : d.subject, body: d.body, header: d.channel === 'Email' ? d.header : '', footer: d.channel === 'Email' ? d.footer : '', updated: Date.now(), editedBy: S.user };
  let id = d.id;
  if (id) Object.assign(tplById(id), rec); else { id = uid('t'); tpls.push(Object.assign({ id, created: Date.now(), by: S.user }, rec)); }
  d.dirty = false;
  if (d.id) { go('tpl-detail', { id }); toast(`Saved “${rec.name}”`); return; }
  go('templates');
  toast(`Saved “${rec.name}”`, d.id ? '' : 'Use in a notification', () => A.useTpl({ dataset: { id } }));
};

/* ---------- rich text editor with variable chips ---------- */
function clean(root, plainOnly) {
  const walk = n => [...n.childNodes].map(c => {
    if (c.nodeType === 3) return esc(c.textContent.replace(/\u200b/g, '').replace(/\u00a0(?=[,.!?;:)’'])/g, '').replace(/\u00a0/g, ' '));
    if (c.nodeType !== 1) return '';
    if (c.classList.contains('var')) return c.dataset.f ? FT() : V(c.dataset.v || c.textContent);
    const tag = c.tagName, inner = walk(c);
    if (tag === 'BR') return plainOnly ? ' ' : '<br>';
    if (plainOnly) return inner + (tag === 'DIV' || tag === 'P' ? ' ' : '');
    if (tag === 'B' || tag === 'STRONG') return `<b>${inner}</b>`;
    if (tag === 'I' || tag === 'EM') return `<i>${inner}</i>`;
    if (tag === 'U') return `<u>${inner}</u>`;
    if (tag === 'A') { const h = c.getAttribute('href') || ''; return /^https?:\/\//i.test(h) ? `<a href="${esc(h)}">${inner}</a>` : inner; }
    if (tag === 'DIV' || tag === 'P') return `<div>${inner || '<br>'}</div>`;
    return inner;
  }).join('');
  const out = walk(root).replace(/\s+$/, plainOnly ? '' : '$&');
  return out === '<br>' || out === '<div><br></div>' ? '' : out;
}
function stripFormat(html) { const t = document.createElement('div'); t.innerHTML = html; return clean(t, true).trim(); }
let edRange = null, edEl = null, pick = null;
function saveRange(el) { const s = getSelection(); if (s.rangeCount && el.contains(s.anchorNode)) { edRange = s.getRangeAt(0).cloneRange(); edEl = el; } }
function insertNode(el, html, replaceLen = 0) {
  el.focus();
  const s = getSelection();
  if (edRange && edEl === el) { s.removeAllRanges(); s.addRange(edRange); }
  if (!s.rangeCount || !el.contains(s.anchorNode)) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); s.removeAllRanges(); s.addRange(r); }
  let r = s.getRangeAt(0);
  if (replaceLen && r.startContainer.nodeType === 3) { r.setStart(r.startContainer, Math.max(0, r.startOffset - replaceLen)); }
  r.deleteContents();
  const t = document.createElement('span'); t.innerHTML = html;
  const node = t.firstChild, sp = document.createTextNode('\u00a0');
  r.insertNode(sp); r.insertNode(node);
  r = document.createRange(); r.setStartAfter(sp); r.collapse(true); s.removeAllRanges(); s.addRange(r);
  saveRange(el); edChanged(el);
}
function edChanged(el) { const d = S.view.draft; if (el.id === 'ed-subj') d.subject = clean(el, true); else d.body = clean(el, d.channel === 'SMS'); if (d.errors[el.id === 'ed-subj' ? 'subject' : 'body']) { delete d.errors[el.id === 'ed-subj' ? 'subject' : 'body']; el.closest('.box').classList.remove('err'); } tfDirty(); }
function varMenuHTML(q, edId, act = 0) {
  const vs = D().vars.filter(v => !q || lc(v.name).includes(lc(q))).sort((a, b) => lc(a.name).localeCompare(lc(b.name)));
  const exact = D().vars.some(v => lc(v.name) === lc(q));
  let h = `<div class="mh">${q ? `Variables matching “${esc(q)}”` : 'Variables'}</div>` + vs.map((v, i) => `<button class="mi${i === act ? ' on' : ''}" data-a="pickVar" data-ed="${edId}" data-v="${esc(v.name)}">${I('data_object', 's20')}${esc(v.name)}<span class="sub">${esc(v.phs[0] ? fmtMoney(v.phs[0]) : 'No placeholder')}</span></button>`).join('');
  if (!vs.length && !q) h += '<div class="bm v" style="padding:4px 16px 8px">No variables yet. Type a name to create one.</div>';
  if (q && !exact) h += `<div class="mdiv"></div><button class="mi${vs.length === act ? ' on' : ''}" style="color:var(--primary);font-weight:600" data-a="createVarIns" data-ed="${edId}" data-v="${esc(q)}">${I('add', 's20')}Create variable “${esc(q)}”</button>`;
  return h;
}
A.insVar = el => {
  const ed = document.getElementById(el.dataset.ed);
  pick = null;
  openMenu(el, `<div style="padding:4px 12px 8px"><div class="search" style="height:40px">${I('search', 's20')}<input id="vm-q" placeholder="Find or create a variable" aria-label="Find or create a variable" data-in="varMenuQ" data-ed="${el.dataset.ed}"></div></div><div id="vm-list">${varMenuHTML('', el.dataset.ed, -1)}</div>`, { width: 340 });
  $('#vm-q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('#vm-list .mi'); b && b.click(); } });
};
IN.varMenuQ = el => { $('#vm-list').innerHTML = varMenuHTML(el.value.trim(), el.dataset.ed, -1); };
A.pickVar = el => { const ed = document.getElementById(el.dataset.ed); const rl = pick ? pick.len : 0; closeMenu(); pick = null; insertNode(ed, V(el.dataset.v), rl); };
A.createVarIns = el => {
  const name = el.dataset.v.trim().replace(/\s+/g, ' ');
  const nm = name.replace(/\b\w/g, c => c.toUpperCase());
  D().vars.push({ id: uid('v'), name: nm, phs: [], desc: '', created: Date.now(), updated: Date.now(), by: S.user, editedBy: S.user });
  const ed = document.getElementById(el.dataset.ed), rl = pick ? pick.len : 0; closeMenu(); pick = null;
  insertNode(ed, V(nm), rl);
  toast(`Created “${nm}”. Add a placeholder for it in Library.`, 'Open Library', () => { libUI().tab = 'variables'; const v = varByName(nm); guard(() => { go('library'); A.editVar({ dataset: { id: v.id } }); }); });
};
A.insFeat = el => insertNode(document.getElementById(el.dataset.ed), FT());
A.fmt = el => { const ed = $('#ed-body'); ed.focus(); if (edRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(edRange); } document.execCommand(el.dataset.c); edChanged(ed); };
A.fmtLink = () => {
  const ed = $('#ed-body'); saveRange(ed);
  dialog(`<h2 class="hs" id="dlg-t" style="margin:0 0 16px">Add link</h2><div class="fld"><label class="lab" for="lk-u">Web address</label><div class="box"><input id="lk-u" type="url" placeholder="https://"></div><div class="help" id="lk-h">Select text first to turn it into a link.</div></div><div class="acts"><button class="btn text" data-a="closeDialog">Cancel</button><button class="btn filled" data-a="doLink">Add link</button></div>`);
};
A.doLink = () => {
  const u = $('#lk-u').value.trim();
  if (!/^https?:\/\/\S+\.\S+/.test(u)) { $('#lk-h').className = 'help err'; $('#lk-h').textContent = 'Enter a full address that starts with https://'; $('#lk-u').closest('.box').classList.add('err'); return; }
  closeDialog(); const ed = $('#ed-body'); ed.focus();
  if (edRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(edRange); }
  if (getSelection().isCollapsed) document.execCommand('insertHTML', false, `<a href="${esc(u)}">${esc(u)}</a>`); else document.execCommand('createLink', false, u);
  edChanged(ed);
};
function mountEditor(el) {
  const single = el.id === 'ed-subj';
  el.addEventListener('keyup', () => saveRange(el));
  el.addEventListener('mouseup', () => saveRange(el));
  el.addEventListener('blur', () => saveRange(el));
  el.addEventListener('paste', e => { e.preventDefault(); const t = (e.clipboardData.getData('text/plain') || '').replace(single ? /\s*\n\s*/g : /\r/g, single ? ' ' : ''); document.execCommand('insertText', false, t); });
  el.addEventListener('keydown', e => {
    if (menuEl && pick && pick.el === el) {
      const items = $$('.mi', menuEl), cur = items.findIndex(x => x.classList.contains('on'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = (cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((x, i) => x.classList.toggle('on', i === n)); items[n]?.scrollIntoView({ block: 'nearest' }); return; }
      if (e.key === 'Enter' || e.key === 'Tab') { if (items[cur]) { e.preventDefault(); items[cur].click(); return; } }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(); pick = null; return; }
    }
    if (single && e.key === 'Enter') e.preventDefault();
  });
  el.addEventListener('input', () => {
    saveRange(el);
    const s = getSelection(), n = s.anchorNode;
    let m = null;
    if (n && n.nodeType === 3) m = /\{\{([^{}\n]{0,30})$/.exec(n.textContent.slice(0, s.anchorOffset));
    if (m) {
      const q = m[1].trim(), r = s.getRangeAt(0).cloneRange();
      if (pick && pick.el === el && menuEl && menuAnchor === pick.anchor) { pick.len = m[0].length; menuEl.innerHTML = varMenuHTML(q, el.id, 0); }
      else {
        const rect = r.getBoundingClientRect();
        const anchor = { getBoundingClientRect: () => (rect.width || rect.height) ? rect : el.getBoundingClientRect(), setAttribute() { } };
        pick = { el, len: m[0].length, anchor };
        openMenu(anchor, varMenuHTML(q, el.id, 0), { width: 320 });
        el.focus(); const s2 = getSelection(); s2.removeAllRanges(); s2.addRange(r);
      }
    } else if (pick && pick.el === el) { closeMenu(); pick = null; }
    edChanged(el);
  });
}
