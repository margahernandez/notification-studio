/* Library (variables, images, text), settings, boot */
const libUI = () => S.ui.lib || (S.ui.lib = { tab: 'variables', q: '', sel: [], sheet: null, kind: '', f: {} });
const tplUsesVar = name => D().templates.filter(t => (t.subject + t.body).includes(`data-v="${esc(name)}"`));
const tplUsesAsset = id => D().templates.filter(t => t.header === id || t.footer === id);
const tplLinks = ts => ts.length ? `<div style="display:flex;flex-direction:column;gap:4px">${ts.map((t, i) => `<a href="#templates" data-a="openTpl" data-id="${t.id}"${i >= 3 ? ' hidden' : ''}>${esc(t.name)} <span class="v" style="font-weight:400">(${t.channel})</span></a>`).join('')}${ts.length > 3 ? `<button type="button" class="btn text sm" style="align-self:flex-start;margin:4px 0 0 -14px" data-a="moreLinks" data-n="${ts.length - 3}" aria-expanded="false">View ${ts.length - 3} more</button>` : ''}</div>` : '<div class="bm v">Not used in any template yet.</div>';

A.moreLinks = el => { const open = el.getAttribute('aria-expanded') !== 'true'; $$('a', el.parentElement).forEach((a, i) => { if (i >= 3) a.hidden = !open; }); el.setAttribute('aria-expanded', String(open)); el.textContent = open ? 'View less' : `View ${el.dataset.n} more`; };
VIEWS.library = {
  title: () => 'Library',
  html() {
    const d = D(), u = libUI();
    if (!['variables', 'headers', 'footers'].includes(u.tab)) u.tab = 'variables';
    const head = `<div class="phead"><div><h1 class="hl" tabindex="-1">Library</h1><div class="sub v">Reusable pieces for your templates</div></div><span class="sp"></span>${u.tab === 'variables' ? `<button class="btn outlined icon dsk" data-a="importXls">${I('upload', 's20')}Import from Excel</button>` : ''}</div>`;
    const tabs = `<div class="tabs" role="tablist">${[['variables', 'Variables', d.vars.length], ['headers', 'Email headers', d.headers.length], ['footers', 'Email footers', d.footers.length]].map(([k, l, n]) => `<button class="tab" role="tab" aria-selected="${u.tab === k}" data-a="libTab" data-v="${k}">${l}<span class="cnt">${n}</span></button>`).join('')}</div>`;
    const body = u.tab === 'headers' ? blocksHTML('header') : u.tab === 'footers' ? blocksHTML('footer') : varsHTML();
    return `<main class="view" id="view">${head}${tabs}${body}</main>${sheetHTML()}`;
  },

};
VIEWS.library.mount = function () { const dz = $('#drop'); if (dz) { ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); })); ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, () => dz.classList.remove('over'))); dz.addEventListener('drop', e => { e.preventDefault(); sheetImg(e.dataTransfer.files[0]); }); } const s = libUI().sheet; if (s && s.focused) { const sh = $('.sheet'); if (sh) sh.style.animation = 'none'; } if (s && !s.focused) { const f = $('#sh-name'); f && f.focus(); s.focused = true; } };
A.libTab = el => { const u = libUI(); if (u.sheet && u.sheet.dirty) return guard(() => { u.sheet = null; u.tab = el.dataset.v; u.sel = []; u.q = ''; render(); }); u.tab = el.dataset.v; u.sel = []; u.q = ''; u.sheet = null; u.kind = ''; render(); };
const IMP_SAMPLE = [['Name', 'Placeholder', 'Description'], ['First Name', 'John', 'Receiver’s first name'], ['Due Date', '5 Jan 2027', 'When the next payment is due'], ['Reference No', 'REF-88213', 'Transaction reference']];
/* Sample .csv: the BOM makes Excel read accents and curly quotes correctly */
const sampleCsv = () => '\ufeff' + IMP_SAMPLE.map(r => r.map(c => /[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c).join(',')).join('\r\n') + '\r\n';
let dlApi = null;
/* outside claude.ai, save the file with a normal browser download */
const browserSave = { save: async ({ filename, data }) => { const u = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' })), l = document.createElement('a'); l.href = u; l.download = filename; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); } };
Promise.resolve(window.claude?.use ? window.claude.use('downloads') : browserSave).then(d => { dlApi = d || null; const b = $('#dl-sample'); if (b && dlApi) b.hidden = false; }).catch(() => { });
A.dlSample = async () => {
  if (!dlApi) return;
  try { await dlApi.save({ filename: 'variables-sample.csv', data: sampleCsv() }); toast('Sample file saved. Replace the rows with your own, then upload it here.'); }
  catch (e) {
    if (e && e.code === 'declined') return;
    toast(e && e.code === 'rate_limited' ? 'A download is already open. Finish it, then try again.' : 'The file can’t be saved here. Use Copy instead.');
  }
};
A.copySample = async () => { try { await navigator.clipboard.writeText(IMP_SAMPLE.map(r => r.join('\t')).join('\n')); toast('Sample copied. Paste it into Excel, then save as .csv.'); } catch (e) { toast('Your browser blocked copying. Type the sample rows into Excel instead.'); } };
A.importXls = () => dialog(`<div class="di">${I('upload_file')}</div><h2 class="hs" id="dlg-t">Import variables</h2><div class="bm v">Upload a .csv saved from Excel with columns Name, Placeholder and Description. Give each variable one placeholder, like <b>John</b>.</div><div class="sum" style="overflow-x:auto"><div class="row wrap" style="margin-bottom:6px;gap:4px"><span class="ts">Sample file</span><span class="sp"></span><button type="button" class="btn text icon sm" style="padding:0 8px" id="dl-sample" data-a="dlSample" aria-label="Download sample file"${dlApi ? '' : ' hidden'}>${I('download', 's18')}Download</button><button type="button" class="btn text icon sm" style="padding:0 8px" data-a="copySample" aria-label="Copy sample rows">${I('content_copy', 's18')}Copy</button></div><table class="bs" style="border-collapse:collapse;width:100%">${IMP_SAMPLE.map((r, i) => `<tr>${r.map(c => `<${i ? 'td' : 'th'} style="text-align:left;padding:6px 8px 6px 0;border-bottom:1px solid var(--outline-variant);${i ? '' : 'font-weight:700'}">${esc(c)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table></div><div class="drop" style="min-height:120px;margin-top:16px">${I('upload_file')}<div class="bm">Choose a .csv file</div><input type="file" accept=".csv,text/csv" aria-label="Choose a CSV file" data-ch="importCsv"></div><div class="help" id="imp-h" style="margin-top:8px"></div><div class="acts"><button class="btn text" data-a="closeDialog">Cancel</button></div>`, { wide: true });
IN.importCsv = el => {
  const f = el.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const lines = String(r.result).split(/\r?\n/).filter(x => x.trim());
    const rows = lines.map(l => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(x => x.trim()); });
    if (rows.length && lc(rows[0][0]) === 'name') rows.shift();
    let add = 0, skip = 0;
    rows.forEach(([n, p = '', ds = '']) => { if (!n) return; if (varByName(n)) { skip++; return; } D().vars.push({ id: uid('v'), name: n.slice(0, 40), phs: p.split(';').map(x => x.trim()).filter(Boolean).slice(0, 1), desc: ds.slice(0, 200), created: Date.now(), updated: Date.now(), by: S.user, editedBy: S.user }); add++; });
    if (!add && !skip) { const h = $('#imp-h'); h.className = 'help err'; h.textContent = 'No rows found. Check that the first column has variable names.'; return; }
    closeDialog(); render(); toast(`Imported ${plural(add, 'variable')}${skip ? `. Skipped ${skip} that already exist` : ''}`);
  };
  r.readAsText(f);
};

/* variables */
function varsHTML() {
  const d = D(), u = libUI();
  if (!d.vars.length) return emptyHTML('data_object', 'No variables yet', 'Variables are the parts that change for each receiver, like {First Name}. Add one, then insert it in your templates.', `<button class="btn filled icon" data-a="addVar">${I('add', 's20')}Add variable</button><button class="btn text" data-a="importXls">Import from Excel</button>`);
  const rows = d.vars.filter(v => !u.q || lc(v.name + ' ' + v.desc + ' ' + v.phs.join(' ')).includes(lc(u.q))).sort((a, b) => lc(a.name).localeCompare(lc(b.name)));
  const ids = rows.map(v => v.id), open = u.sheet && u.sheet.id;
  const S_ = S.ui; S_.lib = u;
  const tb = u.sel.length ? selbarHTML('lib', u.sel.length) : `<div class="toolbar">${searchHTML('lib', 'Search variables')}<span class="sp"></span><button class="btn filled icon" data-a="addVar">${I('add', 's20')}Add variable</button></div>`;
  return tb + (rows.length ? `<div class="tblw"><table class="tbl"><thead><tr><th class="cbc">${headCb('lib', ids)}</th><th aria-sort="ascending">Name</th><th>Placeholder</th>${u.sheet ? '' : '<th class="dsk">Description</th>'}<th>Used in</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
${rows.map(v => { const k = tplUsesVar(v.name).length, on = u.sel.includes(v.id); return `<tr class="${open === v.id ? 'cur' : on ? 'sel' : ''}" data-open="viewVar" data-id="${v.id}"><td class="cbc">${cbHTML(on, 'Select ' + v.name, 'selRow', `data-l="lib" data-id="${v.id}"`)}</td><td><a href="#library" data-a="viewVar" data-id="${v.id}">${esc(v.name)}</a></td><td>${v.phs.length ? `<span class="smp">${esc(fmtMoney(v.phs[0]))}</span>` : '<span class="v">None yet</span>'}</td>${u.sheet ? '' : `<td class="w v dsk">${esc(v.desc)}</td>`}<td class="${k ? '' : 'v'}">${k ? plural(k, 'template') : 'Not used'}</td><td class="act"><button class="ib rowmenu" data-a="varMenu" data-id="${v.id}" aria-label="More actions for ${esc(v.name)}" aria-haspopup="menu">${I('more_vert')}</button></td></tr>`; }).join('')}</tbody></table></div>` : emptyHTML('search_off', 'No matches', 'No variable matches your search.', `<button class="btn outlined" data-a="clearSearch" data-l="lib">Clear search</button>`));
}
A.addVar = () => { const u = libUI(); u.tab = 'variables'; u.sheet = { mode: 'add', name: '', phs: [], desc: '', errors: {} }; render(); };
A.editVar = el => { const v = D().vars.find(x => x.id === el.dataset.id); const u = libUI(); const open = () => { closeMenu(); u.sheet = { mode: 'edit', id: v.id, name: v.name, phs: [...v.phs], desc: v.desc, errors: {} }; render(); }; if (u.sheet && u.sheet.dirty) guard(open); else open(); };
A.viewVar = el => { const u = libUI(), id = el.dataset.id; const open = () => { closeMenu(); u.sheet = { mode: 'view', id, errors: {} }; render(); }; if (u.sheet && u.sheet.dirty) guard(open); else open(); };
const varMeta = v => v.updated ? `${v.by ? `Created by ${esc(v.by)}${v.created ? ' on ' + longDate(v.created) : ''}. ` : ''}Updated by ${esc(v.editedBy || v.by || S.user)} ${updWhen(v.updated)}.` : '';
A.varMenu = el => openMenu(el, `<button class="mi" data-a="editVar" data-id="${el.dataset.id}">${I('edit', 's20')}Edit</button><div class="mdiv"></div><button class="mi danger" data-a="delVar" data-id="${el.dataset.id}">${I('delete', 's20')}Delete</button>`, { align: 'end', width: 180 });
function sheetHTML() {
  const s = libUI().sheet; if (!s) return '';
  const e = s.errors || {};
  if (s.kind === 'header' || s.kind === 'footer') return blockSheetHTML(s, e);
  if (s.kind === 'text') return `<div class="sheetw"><aside class="sheet" role="dialog" aria-labelledby="sh-t"><div class="sh"><h2 class="tl" id="sh-t" style="flex:1">${s.mode === 'add' ? 'Add text' : 'Edit text'}</h2><button class="ib" data-a="closeSheet" aria-label="Close">${I('close')}</button></div><div class="sbd">
<div class="fld"><label class="lab" for="sh-name">Name</label><div class="box${e.name ? ' err' : ''}"><input id="sh-name" data-in="shName" value="${esc(s.name)}" placeholder="e.g. Support footer" maxlength="40"></div>${e.name ? `<div class="help err">${I('error', 's18 f')}${esc(e.name)}</div>` : ''}</div>
<div class="fld"><label class="lab" for="sh-body">Text</label><div class="box${e.body ? ' err' : ''}"><textarea id="sh-body" data-in="shBody" rows="4" maxlength="300" placeholder="Shown at the bottom of emails">${esc(s.body)}</textarea></div><div class="help${e.body ? ' err' : ''}">${e.body ? I('error', 's18 f') + esc(e.body) : 'Pick it as a footer in an email template.'}</div></div>
${s.mode === 'edit' ? `<div><div class="tm" style="margin-bottom:6px">Used in ${plural(tplUsesAsset(s.id).length, 'template')}</div>${tplLinks(tplUsesAsset(s.id))}</div>` : ''}</div>
<div class="sft">${s.mode === 'edit' ? `<button class="btn errtext icon" data-a="delText" data-id="${s.id}">${I('delete', 's20')}Delete</button>` : ''}<span class="sp"></span><button class="btn text" data-a="closeSheet">Cancel</button><button class="btn filled" data-a="saveText">Save</button></div></aside></div>`;
  if (s.mode === 'view') {
    const v = D().vars.find(x => x.id === s.id); if (!v) return '';
    const used = tplUsesVar(v.name), meta = varMeta(v);
    const row = (k, val) => `<div class="dl"><div class="k">${k}</div><div style="margin-top:4px">${val}</div></div>`;
    return `<div class="sheetw"><aside class="sheet" role="dialog" aria-labelledby="sh-t"><div class="sh"><h2 class="tl" id="sh-t" style="flex:1">${esc(v.name)}</h2><button class="ib" data-a="closeSheet" aria-label="Close">${I('close')}</button></div><div class="sbd">${meta ? `<div class="bm v" style="margin-top:-12px">${meta}</div>` : ''}<div>
${row('Writers insert it as', `<span class="var">${esc(v.name)}</span>`)}
${row('Placeholder (sample value)', v.phs.length ? `<span class="smp">${esc(fmtMoney(v.phs[0]))}</span>` : '<span class="v">None yet</span>')}
${row('Description', v.desc ? esc(v.desc) : '<span class="v">None</span>')}
${row(`Used in ${plural(used.length, 'template')}`, tplLinks(used))}</div></div>
<div class="sft"><button class="btn errtext icon" data-a="delVar" data-id="${v.id}">${I('delete', 's20')}Delete</button><span class="sp"></span><button class="btn text" data-a="closeSheet">Close</button><button class="btn filled icon" data-a="editVar" data-id="${v.id}">${I('edit', 's20')}Edit</button></div></aside></div>`;
  }
  const used = s.mode === 'edit' ? tplUsesVar(D().vars.find(v => v.id === s.id).name) : [];
  return `<div class="sheetw"><aside class="sheet" role="dialog" aria-labelledby="sh-t"><div class="sh"><h2 class="tl" id="sh-t" style="flex:1">${s.mode === 'add' ? 'Add variable' : 'Edit variable'}</h2><button class="ib" data-a="closeSheet" aria-label="Close">${I('close')}</button></div><div class="sbd">
<div class="fld"><div class="lab"><label for="sh-name">Name</label>${tipHTML(`Writers insert it as {${esc(s.name || 'First Name')}}.${used.length ? ' Renaming updates every template that uses it.' : ''}`, 'sh-nh')}</div><div class="box${e.name ? ' err' : ''}"><input id="sh-name" data-in="shName" value="${esc(s.name)}" placeholder="e.g. First Name" maxlength="40" aria-describedby="sh-nh"></div>${e.name ? `<div class="help err">${I('error', 's18 f')}${esc(e.name)}</div>` : ''}</div>
<div class="fld"><div class="lab"><label for="sh-ph">Placeholder (sample value)</label>${tipHTML('Shown in previews, so writers see what the receiver sees.', 'sh-phh')}</div><div class="box"><input id="sh-ph" data-in="shPh" value="${esc(s.phs[0] || '')}" placeholder="e.g. John" maxlength="60" aria-describedby="sh-phh"></div></div>
<div class="fld"><label class="lab" for="sh-desc">Description <span class="opt">(optional)</span></label><div class="box"><textarea id="sh-desc" data-in="shDesc" rows="2" maxlength="200" placeholder="What this variable holds">${esc(s.desc)}</textarea></div></div>
${s.mode === 'edit' ? `<div><div class="tm" style="margin-bottom:6px">Used in ${plural(used.length, 'template')}</div>${tplLinks(used)}</div>` : ''}</div>
<div class="sft">${s.mode === 'edit' ? `<button class="btn errtext icon" data-a="delVar" data-id="${s.id}">${I('delete', 's20')}Delete</button>` : ''}<span class="sp"></span><button class="btn text" data-a="${s.mode === 'edit' ? 'viewVar' : 'closeSheet'}" data-id="${s.id || ''}">Cancel</button><button class="btn filled" data-a="saveVar">Save</button></div></aside></div>`;
}
function sheetExit(then) {
  const sh = $('.sheet');
  if (!sh || matchMedia('(prefers-reduced-motion: reduce)').matches) return then();
  if (sh.classList.contains('out')) return;
  sh.classList.add('out');
  let fired = false; const fin = () => { if (fired) return; fired = true; then(); };
  sh.addEventListener('animationend', fin, { once: true }); setTimeout(fin, 260);
}
A.closeSheet = () => { const s = libUI().sheet; const close = () => sheetExit(() => { libUI().sheet = null; render(); }); if (s && s.dirty) guard(close); else close(); };
IN.shName = el => { const s = libUI().sheet; s.name = el.value; s.dirty = true; if (s.errors.name) { delete s.errors.name; el.closest('.box').classList.remove('err'); } };
IN.shPh = el => { const s = libUI().sheet, v = el.value.trim(); s.phs = v ? [v] : []; s.dirty = true; };
IN.shDesc = el => { const s = libUI().sheet; s.desc = el.value; s.dirty = true; };
IN.shBody = el => {
  const s = libUI().sheet;
  if (s.kind === 'header' || s.kind === 'footer') { s.text = el.value; s.dirty = true; const p = $('#sh-pv'); if (p) p.innerHTML = blockPv(s); if (s.errors.body) { delete s.errors.body; el.closest('.box').classList.remove('err'); $('#sh-bh')?.remove(); } return; }
  s.body = el.value; s.dirty = true;
};
A.focusPh = (el, e) => { if (e.target === el) $('#sh-ph').focus(); };
A.rmPh = el => { const s = libUI().sheet; s.phs.splice(+el.dataset.i, 1); s.dirty = true; render(); $('#sh-ph').focus(); };
document.addEventListener('keydown', e => {
  if (e.target.id !== 'sh-ph') return;
  const s = libUI().sheet, v = e.target.value.trim();
  if (e.key === 'Enter') e.preventDefault();
});
function renameVar(oldN, newN) {
  D().templates.forEach(t => ['subject', 'body'].forEach(k => {
    if (!t[k].includes(`data-v="${esc(oldN)}"`)) return;
    const x = document.createElement('div'); x.innerHTML = t[k];
    $$('.var[data-v]', x).forEach(s => { if (s.dataset.v === oldN) { s.dataset.v = newN; s.textContent = newN; } });
    t[k] = x.innerHTML;
  }));
}
A.saveVar = () => {
  const s = libUI().sheet, ph = $('#sh-ph');
  if (ph) s.phs = ph.value.trim() ? [ph.value.trim()] : [];
  const name = s.name.trim().replace(/\s+/g, ' ');
  s.errors = {};
  if (!name) s.errors.name = 'Give the variable a name';
  else if (/[{}<>]/.test(name)) s.errors.name = 'Use letters, numbers and spaces only';
  else if (D().vars.some(v => v.id !== s.id && lc(v.name) === lc(name))) s.errors.name = `“${name}” already exists. Pick another name or edit the existing one.`;
  if (s.errors.name) { render(); $('#sh-name').focus(); return; }
  const now = Date.now();
  if (s.mode === 'add') D().vars.push({ id: uid('v'), name, phs: s.phs, desc: s.desc.trim(), created: now, updated: now, by: S.user, editedBy: S.user });
  else { const v = D().vars.find(x => x.id === s.id); if (v.name !== name) renameVar(v.name, name); Object.assign(v, { name, phs: s.phs, desc: s.desc.trim(), updated: now, editedBy: S.user }); }
  const fin = () => { libUI().sheet = s.mode === 'edit' ? { mode: 'view', id: s.id, errors: {} } : null; render(); toast(s.mode === 'add' ? `Added “${name}”` : `Saved “${name}”`); };
  s.mode === 'edit' ? fin() : sheetExit(fin);
};
function delVarsDlg(vs) {
  const used = vs.map(v => [v, tplUsesVar(v.name)]).filter(x => x[1].length);
  const one = vs.length === 1;
  const body = used.length ? `${one ? 'It’s' : 'Some are'} used in templates. Previews there will show the variable name, like {${esc(used[0][0].name)}}, until you replace it.${used.map(([v, ts]) => `<div class="ts" style="margin-top:12px">${esc(v.name)}</div><ul style="margin-top:4px">${ts.map(t => `<li>${esc(t.name)} (${t.channel})</li>`).join('')}</ul>`).join('')}` : one ? 'It isn’t used in any template.' : `<ul>${vs.map(v => `<li>${esc(v.name)}</li>`).join('')}</ul>`;
  confirmDlg({ icon: 'delete', danger: true, title: one ? `Delete “${vs[0].name}”?` : `Delete ${vs.length} variables?`, body, acts: [{ label: 'Cancel' }, { label: one ? 'Delete' : `Delete ${vs.length} variables`, cls: 'danger', fn: () => removeVars(vs.map(v => v.id)) }] });
}
function removeVars(ids) {
  const d = D(), kept = d.vars.map((v, i) => [v, i]).filter(([v]) => ids.includes(v.id));
  d.vars = d.vars.filter(v => !ids.includes(v.id));
  const u = libUI(); u.sel = []; if (u.sheet && ids.includes(u.sheet.id)) u.sheet = null;
  render();
  toast(ids.length === 1 ? `Deleted “${kept[0][0].name}”` : `Deleted ${ids.length} variables`, 'Undo', () => { kept.forEach(([v, i]) => d.vars.splice(i, 0, v)); render(); });
}
A.delVar = el => { closeMenu(); delVarsDlg([D().vars.find(v => v.id === el.dataset.id)]); };
function bulkDeleteVars() { delVarsDlg(libUI().sel.map(id => D().vars.find(v => v.id === id))); }

/* headers & footers: one item can hold an image, text or both */
const blockArr = k => k === 'header' ? D().headers : D().footers;
const blockHelp = k => k === 'header' ? 'Shown under the image, above the message.' : 'Shown under the image, at the bottom of the email.';
const blockPv = s => blockHTML(s.kind, s) || `<div class="bm v" style="padding:16px 20px">Add an image, text or both to see the ${s.kind}.</div>`;
const blockParts = x => (x.src || x.bg) && x.text ? 'Image and text' : x.text ? 'Text' : 'Image';
function blocksHTML(kind) {
  const u = libUI(), arr = blockArr(kind);
  const add = `<button class="btn filled icon" data-a="addBlock" data-k="${kind}">${I('add', 's20')}Add email ${kind}</button>`;
  if (!arr.length) return emptyHTML(kind === 'header' ? 'web_asset' : 'call_to_action', `No ${kind}s yet`, kind === 'header' ? 'A header sits at the top of emails. Give it an image, text or both, like your brand banner.' : 'A footer sits at the bottom of emails. Give it an image, text or both, like a support or legal note.', add);
  const list = arr.filter(x => !u.q || lc(x.name + ' ' + x.text).includes(lc(u.q)));
  const card = x => { const k = tplUsesAsset(x.id).length; return `<div class="card icard"><button class="bprev" tabindex="-1" data-a="editBlock" data-k="${kind}" data-id="${x.id}" aria-label="Edit ${esc(x.name)}">${x.src || x.bg ? `<div class="th" style="${x.src ? `background:url('${esc(x.src)}') center/contain no-repeat` : blockBg(x)}">${x.label ? esc(co().name) : ''}</div>` : ''}${x.text ? `<div class="btx">${esc(x.text)}</div>` : ''}</button><div style="padding:10px 8px 12px 16px"><div class="row" style="gap:4px"><a href="#library" class="tm" style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--on-surface)" data-a="editBlock" data-k="${kind}" data-id="${x.id}">${esc(x.name)}</a><button class="ib" data-a="blockMenu" data-k="${kind}" data-id="${x.id}" aria-label="More actions for ${esc(x.name)}" aria-haspopup="menu">${I('more_vert')}</button></div><div class="bm v">${blockParts(x)}, ${k ? 'used in ' + plural(k, 'template') : 'not used'}</div></div></div>`; };
  return `<div class="toolbar">${searchHTML('lib', `Search ${kind}s`)}<span class="sp"></span>${add}</div>${list.length ? `<div class="igrid">${list.map(card).join('')}</div>` : emptyHTML('search_off', 'No matches', `No ${kind} matches your search.`, `<button class="btn outlined" data-a="clearSearch" data-l="lib">Clear search</button>`)}`;
}
function blockSheetHTML(s, e) {
  const k = s.kind, img = s.src || s.bg, used = s.mode === 'edit' ? tplUsesAsset(s.id) : [];
  const acc = 'image/png,image/jpeg,image/webp';
  return `<div class="sheetw"><aside class="sheet wide" role="dialog" aria-labelledby="sh-t"><div class="sh"><h2 class="tl" id="sh-t" style="flex:1">${s.mode === 'add' ? 'Add' : 'Edit'} ${k}</h2><button class="ib" data-a="closeSheet" aria-label="Close">${I('close')}</button></div><div class="sbd cols"><div class="sfm">
<div class="fld"><label class="lab" for="sh-name">Name</label><div class="box${e.name ? ' err' : ''}"><input id="sh-name" data-in="shName" value="${esc(s.name)}" placeholder="${k === 'header' ? 'e.g. Brand banner' : 'e.g. Support footer'}" maxlength="40"></div>${e.name ? `<div class="help err">${I('error', 's18 f')}${esc(e.name)}</div>` : ''}</div>
<div class="fld"><span class="lab">Image <span class="opt">(optional)</span></span>${img ? `<div class="card" style="overflow:hidden">${s.src ? `<img src="${esc(s.src)}" alt="${k} image" style="display:block;width:100%;height:auto;max-height:240px;object-fit:contain;background:var(--sc-low)">` : `<div style="height:${k === 'header' ? 88 : 56}px;${blockBg(s)}" role="img" aria-label="${k} image"></div>`}${s.src && s.file ? `<div class="row bm" style="padding:10px 12px 0;gap:8px">${I('image', 's20', 'color:var(--on-surface-variant)')}<span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(s.file)}">${esc(s.file)}</span></div>` : ''}<div class="row" style="padding:6px 8px;gap:4px"><label class="btn text icon sm" style="cursor:pointer">${I('upload', 's18')}Replace<input type="file" accept="${acc}" class="sr" data-ch="shImg"></label><button type="button" class="btn errtext sm" data-a="shRmImg">Remove</button></div></div>` : `<div class="drop" id="drop" style="min-height:120px">${I('add_photo_alternate')}<div class="bm">Drop an image here, or <b style="color:var(--primary)">browse</b></div><div class="bs">Any size works. Recommended: ${k === 'header' ? '600 × 200' : '600 × 100'} px. PNG, JPG or WebP, up to 2 MB.</div><input type="file" accept="${acc}" aria-label="Choose an image" data-ch="shImg"></div>`}</div>
<div class="fld"><div class="lab"><label for="sh-body">Text <span class="opt">(optional)</span></label>${tipHTML(blockHelp(k), 'sh-bt')}</div><div class="box${e.body ? ' err' : ''}"><textarea id="sh-body" data-in="shBody" rows="3" maxlength="300" placeholder="${k === 'header' ? 'e.g. Your monthly statement' : 'e.g. Questions? Reply to this email.'}">${esc(s.text)}</textarea></div>${e.body ? `<div class="help err" id="sh-bh">${I('error', 's18 f')}${esc(e.body)}</div>` : ''}</div>
${s.mode === 'edit' ? `<div><div class="tm" style="margin-bottom:6px">Used in ${plural(used.length, 'template')}</div>${tplLinks(used)}</div>` : ''}</div>
<section class="spv" aria-label="Preview"><div class="tm" style="margin-bottom:12px">Preview</div><div class="prev" id="sh-pv">${blockPv(s)}</div></section></div>
<div class="sft">${s.mode === 'edit' ? `<button class="btn errtext icon" data-a="delBlock" data-id="${s.id}">${I('delete', 's20')}Delete</button>` : ''}<span class="sp"></span><button class="btn text" data-a="closeSheet">Cancel</button><button class="btn filled" data-a="saveBlock">Save</button></div></aside></div>`;
}
A.addBlock = el => { const u = libUI(), k = el.dataset.k; const open = () => { u.tab = k + 's'; u.sheet = { kind: k, mode: 'add', name: '', src: '', bg: '', label: false, text: '', errors: {} }; render(); }; if (u.sheet && u.sheet.dirty) guard(open); else open(); };
A.editBlock = el => { closeMenu(); const k = el.dataset.k, x = blockArr(k).find(b => b.id === el.dataset.id), u = libUI(); if (!x) return; const open = () => { u.sheet = { kind: k, mode: 'edit', id: x.id, name: x.name, src: x.src || '', bg: x.bg || '', label: !!x.label, text: x.text || '', file: x.file || '', errors: {} }; render(); }; if (u.sheet && u.sheet.dirty) guard(open); else open(); };
A.blockMenu = el => openMenu(el, `<button class="mi" data-a="editBlock" data-k="${el.dataset.k}" data-id="${el.dataset.id}">${I('edit', 's20')}Edit</button><div class="mdiv"></div><button class="mi danger" data-a="delBlock" data-id="${el.dataset.id}">${I('delete', 's20')}Delete</button>`, { align: 'end', width: 180 });
IN.shImg = el => { sheetImg(el.files[0]); el.value = ''; };
function sheetImg(f) {
  if (!f) return;
  if (!/image\/(png|jpe?g|webp)/.test(f.type)) { toast('Only PNG, JPG and WebP images can be uploaded'); return; }
  if (f.size > 2 * 1024 * 1024) { toast(`${f.name} is over 2 MB. Make it smaller and try again.`); return; }
  const r = new FileReader();
  r.onload = () => { const s = libUI().sheet; if (!s) return; s.src = r.result; s.bg = ''; s.label = false; s.dirty = true; s.file = f.name; if (s.errors) delete s.errors.body; render(); };
  r.readAsDataURL(f);
}
A.shRmImg = () => { const s = libUI().sheet; s.src = ''; s.file = ''; s.bg = ''; s.label = false; s.dirty = true; render(); };
A.saveBlock = () => {
  const s = libUI().sheet, arr = blockArr(s.kind), name = s.name.trim(); s.errors = {};
  if (!name) s.errors.name = `Give the ${s.kind} a name`;
  else if (arr.some(x => x.id !== s.id && lc(x.name) === lc(name))) s.errors.name = `“${name}” already exists`;
  if (!s.src && !s.bg && !s.text.trim()) s.errors.body = 'Add an image, text or both';
  if (Object.keys(s.errors).length) { render(); $('.sheet .box.err input, .sheet .box.err textarea')?.focus(); return; }
  const rec = { name, src: s.src || '', bg: s.bg || '', label: !!s.label, text: s.text.trim(), file: s.src ? (s.file || '') : '' };
  if (s.mode === 'add') arr.push(Object.assign({ id: uid(s.kind === 'header' ? 'hd' : 'ft') }, rec)); else Object.assign(arr.find(x => x.id === s.id), rec);
  sheetExit(() => { libUI().sheet = null; render(); toast(s.mode === 'add' ? `Added “${name}”` : `Saved “${name}”`); });
};
A.delBlock = el => {
  closeMenu();
  const d = D(), id = el.dataset.id, isH = d.headers.some(x => x.id === id), arr = isH ? d.headers : d.footers, x = arr.find(i => i.id === id), W = isH ? 'header' : 'footer';
  if (!x) return;
  const ts = tplUsesAsset(id);
  confirmDlg({ icon: 'delete', danger: true, title: `Delete “${x.name}”?`, body: ts.length ? `It’s used in these templates. They’ll show no ${W} until you pick another:<ul>${ts.map(t => `<li>${esc(t.name)} (${t.channel})</li>`).join('')}</ul>` : 'It isn’t used in any template.', acts: [{ label: 'Cancel' }, { label: 'Delete', cls: 'danger', fn: () => {
    const i = arr.indexOf(x), refs = ts.map(t => [t, t.header === id ? 'header' : 'footer']);
    arr.splice(i, 1); refs.forEach(([t, k]) => t[k] = '');
    const u = libUI(); if (u.sheet && u.sheet.id === id) { u.sheet = null; }
    render(); toast(`Deleted “${x.name}”`, 'Undo', () => { arr.splice(i, 0, x); refs.forEach(([t, k]) => t[k] = id); render(); });
  } }] });
};

/* images (old) */
function imagesHTML() {
  const d = D(), u = libUI();
  const list = d.images.filter(x => (!u.kind || x.kind === u.kind) && (!u.q || lc(x.name).includes(lc(u.q))));
  const card = x => { const k = tplUsesAsset(x.id).length; return `<div class="card icard"><div class="th" style="${x.src ? `background-image:url('${esc(x.src)}')` : `background:${x.bg}`}" role="img" aria-label="${esc(x.name)}">${x.label ? esc(co().name) : ''}</div><div style="padding:10px 8px 12px 16px"><div class="row" style="gap:4px"><div class="tm" style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.name)}</div><button class="ib" data-a="imgMenu" data-id="${x.id}" aria-label="More actions for ${esc(x.name)}" aria-haspopup="menu">${I('more_vert')}</button></div><div class="bm v">${x.kind}, ${k ? 'used in ' + plural(k, 'template') : 'not used'}</div></div></div>`; };
  return `<div class="toolbar">${searchHTML('lib', 'Search images')}${['Header', 'Footer'].map(k => `<button class="chip${u.kind === k ? ' sel' : ''}" aria-pressed="${u.kind === k}" data-a="imgKind" data-v="${k}">${u.kind === k ? I('check', 's18') : ''}${k}s</button>`).join('')}<span class="sp"></span><label class="btn filled icon" style="cursor:pointer">${I('upload', 's20')}Upload image<input type="file" accept="image/png,image/jpeg,image/webp" multiple class="sr" data-ch="upImg"></label></div>
<div class="igrid">${list.map(card).join('')}<div class="drop" id="drop">${I('add_photo_alternate')}<div class="bm">Drop images here, or <b style="color:var(--primary)">browse</b></div><div class="bs">PNG or JPG, up to 2 MB, 600px wide works best</div><input type="file" accept="image/png,image/jpeg,image/webp" multiple aria-label="Choose images to upload" data-ch="upImg"></div></div>
${!list.length && d.images.length ? '<div class="bm v">No images match. Try another search or filter.</div>' : ''}`;
}
A.imgKind = el => { const u = libUI(); u.kind = u.kind === el.dataset.v ? '' : el.dataset.v; render(); };
IN.upImg = el => { addFiles(el.files); el.value = ''; };
function addFiles(files) {
  const ok = [...files].filter(f => /image\/(png|jpe?g|webp)/.test(f.type));
  const big = ok.filter(f => f.size > 2 * 1024 * 1024);
  if ([...files].length > ok.length) toast('Only PNG, JPG and WebP images can be uploaded');
  if (big.length) toast(`${big[0].name} is over 2 MB. Make it smaller and try again.`);
  const kind = libUI().kind || 'Header';
  let left = ok.filter(f => f.size <= 2 * 1024 * 1024);
  if (!left.length) return;
  let n = left.length;
  left.forEach(f => { const r = new FileReader(); r.onload = () => { D().images.push({ id: uid('im'), name: f.name.replace(/\.[^.]+$/, '').slice(0, 40), kind, src: r.result }); if (--n === 0) { render(); toast(`Uploaded ${plural(left.length, 'image')} as ${kind.toLowerCase()}${left.length > 1 ? 's' : ''}`); } }; r.readAsDataURL(f); });
}
A.imgMenu = el => { const x = D().images.find(i => i.id === el.dataset.id); openMenu(el, `<button class="mi" data-a="renameAsset" data-id="${x.id}">${I('edit', 's20')}Rename</button><button class="mi" data-a="imgKindSwap" data-id="${x.id}">${I('swap_vert', 's20')}Use as ${x.kind === 'Header' ? 'footer' : 'header'}</button><div class="mdiv"></div><button class="mi danger" data-a="delAsset" data-id="${x.id}">${I('delete', 's20')}Delete</button>`, { align: 'end', width: 220 }); };
A.imgKindSwap = el => { closeMenu(); const x = D().images.find(i => i.id === el.dataset.id); const ts = tplUsesAsset(x.id); x.kind = x.kind === 'Header' ? 'Footer' : 'Header'; ts.forEach(t => { if (t.header === x.id) t.header = ''; if (t.footer === x.id) t.footer = ''; }); render(); toast(`“${x.name}” is now a ${x.kind.toLowerCase()}${ts.length ? `. Removed it from ${plural(ts.length, 'template')}` : ''}`); };
A.renameAsset = el => {
  closeMenu();
  const x = D().images.find(i => i.id === el.dataset.id);
  dialog(`<h2 class="hs" id="dlg-t" style="margin:0 0 16px">Rename image</h2><div class="fld"><label class="lab" for="rn-n">Name</label><div class="box"><input id="rn-n" value="${esc(x.name)}" maxlength="40"></div><div class="help" id="rn-h"></div></div><div class="acts"><button class="btn text" data-a="closeDialog">Cancel</button><button class="btn filled" data-a="doRename" data-id="${x.id}">Save</button></div>`);
  $('#rn-n').select();
  $('#rn-n').addEventListener('keydown', e => { if (e.key === 'Enter') A.doRename({ dataset: { id: x.id } }); });
};
A.doRename = el => { const v = $('#rn-n').value.trim(); if (!v) { $('#rn-h').className = 'help err'; $('#rn-h').textContent = 'Give the image a name'; return; } D().images.find(i => i.id === el.dataset.id).name = v; closeDialog(); render(); toast('Renamed'); };
A.delAsset = el => {
  closeMenu();
  const d = D(), id = el.dataset.id, x = d.images.find(i => i.id === id) || d.texts.find(i => i.id === id), isImg = d.images.includes(x);
  const ts = tplUsesAsset(id);
  confirmDlg({ icon: 'delete', danger: true, title: `Delete “${x.name}”?`, body: ts.length ? `It’s used in these templates. They’ll show no ${isImg ? x.kind.toLowerCase() : 'footer'} until you pick another:<ul>${ts.map(t => `<li>${esc(t.name)} (${t.channel})</li>`).join('')}</ul>` : 'It isn’t used in any template.', acts: [{ label: 'Cancel' }, { label: 'Delete', cls: 'danger', fn: () => {
    const arr = isImg ? d.images : d.texts, i = arr.indexOf(x), refs = ts.map(t => [t, t.header === id ? 'header' : 'footer']);
    arr.splice(i, 1); refs.forEach(([t, k]) => t[k] = '');
    if (libUI().sheet && libUI().sheet.id === id) libUI().sheet = null;
    render(); toast(`Deleted “${x.name}”`, 'Undo', () => { arr.splice(i, 0, x); refs.forEach(([t, k]) => t[k] = id); render(); });
  } }] });
};

/* text */
function textsHTML() {
  const d = D(), u = libUI();
  if (!d.texts.length) return emptyHTML('notes', 'No text yet', 'Save lines you reuse at the bottom of emails, like a support or legal note.', `<button class="btn filled icon" data-a="addText">${I('add', 's20')}Add text</button>`);
  const list = d.texts.filter(x => !u.q || lc(x.name + ' ' + x.body).includes(lc(u.q)));
  return `<div class="toolbar">${searchHTML('lib', 'Search text')}<span class="sp"></span><button class="btn filled icon" data-a="addText">${I('add', 's20')}Add text</button></div>
<div class="tblw"><table class="tbl"><thead><tr><th>Name</th><th>Text</th><th>Used in</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${list.map(x => { const k = tplUsesAsset(x.id).length; return `<tr class="${u.sheet && u.sheet.id === x.id ? 'cur' : ''}" data-open="editText" data-id="${x.id}"><td><a href="#library" data-a="editText" data-id="${x.id}">${esc(x.name)}</a></td><td class="w v">${esc(x.body)}</td><td class="${k ? '' : 'v'}">${k ? plural(k, 'template') : 'Not used'}</td><td class="act"><button class="ib rowmenu" data-a="txtMenu" data-id="${x.id}" aria-label="More actions for ${esc(x.name)}" aria-haspopup="menu">${I('more_vert')}</button></td></tr>`; }).join('')}</tbody></table></div>`;
}
A.addText = () => { libUI().sheet = { kind: 'text', mode: 'add', name: '', body: '', errors: {} }; render(); };
A.editText = el => { closeMenu(); const x = D().texts.find(t => t.id === el.dataset.id); const u = libUI(); const open = () => { u.sheet = { kind: 'text', mode: 'edit', id: x.id, name: x.name, body: x.body, errors: {} }; render(); }; if (u.sheet && u.sheet.dirty) guard(open); else open(); };
A.txtMenu = el => openMenu(el, `<button class="mi" data-a="editText" data-id="${el.dataset.id}">${I('edit', 's20')}Edit</button><div class="mdiv"></div><button class="mi danger" data-a="delAsset" data-id="${el.dataset.id}">${I('delete', 's20')}Delete</button>`, { align: 'end', width: 180 });
A.delText = el => A.delAsset(el);
A.saveText = () => {
  const s = libUI().sheet, name = s.name.trim(); s.errors = {};
  if (!name) s.errors.name = 'Give the text a name';
  else if (D().texts.some(t => t.id !== s.id && lc(t.name) === lc(name))) s.errors.name = `“${name}” already exists`;
  if (!s.body.trim()) s.errors.body = 'Write the text';
  if (Object.keys(s.errors).length) { render(); $('.sheet .box.err input, .sheet .box.err textarea')?.focus(); return; }
  if (s.mode === 'add') D().texts.push({ id: uid('tx'), name, body: s.body.trim() }); else Object.assign(D().texts.find(t => t.id === s.id), { name, body: s.body.trim() });
  sheetExit(() => { libUI().sheet = null; render(); toast(s.mode === 'add' ? `Added “${name}”` : `Saved “${name}”`); });
};

/* ---------- SETTINGS ---------- */
const setUI = () => S.ui.set || (S.ui.set = { user: S.user, cname: co().name, logo: co().logo, tz: D().tz, cur: D().cur, df: D().df || 'dmy' });
function settingsChanges() {
  if (!S.ui.set) return 0;
  const s = S.ui.set, c = co();
  return [s.user.trim() !== S.user, s.cname.trim() !== c.name, s.logo !== c.logo, s.tz !== D().tz, s.cur !== D().cur, s.df !== (D().df || 'dmy')].filter(Boolean).length;
}
VIEWS.settings = {
  title: () => 'Settings',
  html() {
    const s = setUI(), c = co(), n = settingsChanges(), e = s.errors || {};
    const sec = (t, d, body) => `<section class="sec"><div class="st"><h2 class="tm">${t}</h2><div class="bs v" style="margin-top:4px">${d}</div></div><div class="sf">${body}</div></section>`;
    const fake = Object.assign({}, c, { name: s.cname || c.name, logo: s.logo });
    return `<main class="view" id="view" style="padding-bottom:${n ? 24 : 40}px"><div class="phead"><div><h1 class="hl" tabindex="-1">Settings</h1><div class="sub bm v">Your profile and ${esc(c.name)}’s preferences</div></div></div><div>
${sec('Your profile', 'Only for you, in every company you belong to.', `<div class="fld"><label class="lab" for="st-user">Your name</label><div class="box${e.user ? ' err' : ''}"><input id="st-user" data-in="stF" data-k="user" value="${esc(s.user)}" maxlength="60" autocomplete="name"></div><div class="help${e.user ? ' err' : ''}">${e.user ? I('error', 's18 f') + esc(e.user) : 'Shown under the company name and on changes you make.'}</div></div>`)}
${sec('Company profile', 'Shown in the company switcher and in email headers.', `<div class="row wrap" style="gap:16px"><span style="transform:scale(1.6);transform-origin:left center;margin-right:24px">${logoHTML(fake)}</span><label class="btn outlined icon" style="cursor:pointer">${I('upload', 's20')}Change logo<input type="file" accept="image/png,image/svg+xml,image/jpeg" class="sr" data-ch="stLogo"></label>${s.logo ? `<button class="btn text" data-a="stRmLogo">Remove</button>` : ''}</div><div class="help" id="st-lh">PNG or SVG, square, up to 1 MB. Without a logo, initials are shown.</div>
<div class="fld"><label class="lab" for="st-cname">Company name</label><div class="box${e.cname ? ' err' : ''}"><input id="st-cname" data-in="stF" data-k="cname" value="${esc(s.cname)}" maxlength="60"></div>${e.cname ? `<div class="help err">${I('error', 's18 f')}${esc(e.cname)}</div>` : ''}</div>`)}
${sec('Dates and currency', 'How the Date and Amount variables are written in messages and previews.', `<div class="fld"><label class="lab" for="st-df">Date format</label><div class="box"><select id="st-df" data-ch="stF" data-k="df">${DATEF.map(([k, l]) => `<option value="${k}" ${k === s.df ? 'selected' : ''}>${l}</option>`).join('')}</select>${I('arrow_drop_down', '', 'pointer-events:none;margin-right:-6px')}</div><div class="help">The Date variable shows as ${esc(DATEF.find(x => x[0] === s.df)[1])}.</div></div>
<div class="fld"><label class="lab" for="st-tz">Time zone</label><div class="box"><select id="st-tz" data-ch="stF" data-k="tz">${TZS.map(z => `<option ${z === s.tz ? 'selected' : ''}>${z}</option>`).join('')}</select>${I('arrow_drop_down', '', 'pointer-events:none;margin-right:-6px')}</div></div>
<div class="fld"><label class="lab" for="st-cur">Currency format</label><div class="box"><select id="st-cur" data-ch="stF" data-k="cur">${CURS.map(([k, l]) => `<option value="${k}" ${k === s.cur ? 'selected' : ''}>${l}</option>`).join('')}</select>${I('arrow_drop_down', '', 'pointer-events:none;margin-right:-6px')}</div><div class="help">The Amount variable shows as ${esc(CURS.find(x => x[0] === s.cur)[1])}.</div></div>`)}
</div></main>${n ? `<div class="savebar" role="region" aria-label="Unsaved changes"><span class="bm v">${I('edit', 's18')} ${plural(n, 'unsaved change')}</span><span class="sp"></span><button class="btn text" data-a="stDiscard">Discard</button><button class="btn filled" data-a="stSave">Save changes</button></div>` : ''}`;
  },
};
IN.stF = el => { const s = setUI(), had = settingsChanges(); s[el.dataset.k] = el.value; if (s.errors) delete s.errors[el.dataset.k]; if (!!had !== !!settingsChanges() || el.tagName === 'SELECT' || had !== settingsChanges()) render(); };
IN.stLogo = el => {
  const f = el.files[0]; if (!f) return;
  if (f.size > 1024 * 1024) { toast('That logo is over 1 MB. Make it smaller and try again.'); return; }
  const r = new FileReader(); r.onload = () => { setUI().logo = r.result; render(); }; r.readAsDataURL(f);
};
A.stRmLogo = () => { setUI().logo = ''; render(); };
A.stDiscard = () => { S.ui.set = null; render(); toast('Changes discarded'); };
A.stSave = () => {
  const s = setUI(), c = co(); s.errors = {};
  if (!s.user.trim()) s.errors.user = 'Enter your name';
  if (!s.cname.trim()) s.errors.cname = 'Enter the company name';
  else if (S.companies.some(x => x.id !== c.id && lc(x.name) === lc(s.cname))) s.errors.cname = 'You already belong to a company with this name';
  if (Object.keys(s.errors).length) { render(); $('.box.err input')?.focus(); return; }
  S.user = s.user.trim(); c.name = s.cname.trim(); c.logo = s.logo; D().tz = s.tz; D().cur = s.cur; D().df = s.df;
  S.ui.set = null; render(); toast('Saved changes');
};

/* ---------- boot ---------- */
function start(data) {
  S = data && data.companies ? data : initialState();
  S.companies.forEach(c => migrateBlocks(c.d));
  const h = location.hash.slice(1);
  if (HASH_VIEW[h] && !S.view.draft) S.view = { name: HASH_VIEW[h] };
  render();
  window.claude?.hot?.snapshot?.(() => S);
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
