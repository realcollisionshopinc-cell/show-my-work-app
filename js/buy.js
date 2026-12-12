/* Show My Work - stage 2: Where to buy (one place for each part or material) and Parts/BOM per job */
(function () {
  'use strict';
  const A = window.SMWApp, P = window.SMWPhotos;
  const { S, st, esc, go, header, toast, sheet, closeSheet, render, actions, inputs, ext, ui } = A;
  const H = () => ext.helpers;
  const now = () => Date.now();
  ui.buy = ui.buy || { q: '', tag: '', sort: 'name' };

  const mat = id => st().materials.find(m => m.id === id) || null;
  const priceNum = m => { const v = parseFloat(String(m && m.price || '').replace(/[$,\s]/g, '')); return isFinite(v) ? v : null; };
  const money = v => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const lastBuy = m => (m.buys && m.buys.length ? m.buys[m.buys.length - 1] : null);
  const day = ms => new Date(ms).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric', year: 'numeric' });
  // Only real web links open; anything else is shown as plain text.
  function safeLink(s) {
    s = String(s || '').trim(); if (!s) return null;
    if (!/^https?:\/\//i.test(s)) { if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) s = 'https://' + s; else return null; }
    try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : null; } catch (e) { return null; }
  }
  const telHref = s => { const d = String(s || '').replace(/[^\d+]/g, ''); return d.length >= 3 ? 'tel:' + d : null; };
  const tagsOf = m => (m.tags || []);

  function blankMat() {
    return { id: 'm' + S.uid(), name: '', desc: '', store: '', link: '', address: '', partNo: '', price: '', phone: '', qty: '', tags: [], notes: '', photoId: null, need: false, buys: [], createdAt: now() };
  }

  ext.kinds.materials = {
    label: 'Part or material',
    list() { return A.sortKind('materials', st().materials.map(m => Object.assign({}, m))); },
    edit: id => '#/buy/' + encodeURIComponent(id),
    duplicate(id) {
      const m = mat(id); if (!m) return;
      const c = Object.assign(JSON.parse(JSON.stringify(m)), { id: 'm' + S.uid(), name: m.name + ' (copy)', buys: [], photoId: null, createdAt: now() });
      st().materials.push(c); S.save();
      toast('Made a copy: ' + c.name + '.', () => { st().materials = st().materials.filter(x => x.id !== c.id); });
    }
  };

  /* ---------------- WHERE TO BUY list ---------------- */
  function screenBuy() {
    const b = ui.buy;
    const allTags = Array.from(new Set(st().materials.flatMap(tagsOf))).sort();
    const need = st().materials.filter(m => m.need).length;
    return header('Where to buy', { back: '#/tools' }) + `
      <input class="input" type="search" data-in="buy-q" value="${esc(b.q)}" placeholder="Search any word: name, store, part number…" aria-label="Search where to buy" autocomplete="off">
      ${allTags.length ? `<div class="chips" role="group" aria-label="Filter by tag"><button class="chip ${b.tag ? '' : 'on'}" data-act="buy-tag" data-t="">All</button>${allTags.map(t => `<button class="chip ${b.tag === t ? 'on' : ''}" data-act="buy-tag" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
      <div class="row" style="align-items:center"><span class="small" style="flex:none">Sort</span>
        <button class="chip ${b.sort === 'name' ? 'on' : ''}" data-act="buy-sort" data-v="name">Name</button>
        <button class="chip ${b.sort === 'last' ? 'on' : ''}" data-act="buy-sort" data-v="last">Last bought</button></div>
      <div id="buy-list">${buyList()}</div>
      <button class="btn main block" data-act="buy-new">Add a part or material</button>
      <a class="btn block" href="#/needbuy">Need to buy${need ? ' (' + need + ')' : ''}</a>`;
  }
  function buyList() {
    const b = ui.buy;
    const words = b.q.toLowerCase().split(/\s+/).filter(Boolean);
    let list = A.sortKind('materials', st().materials.slice()).filter(m => {
      if (b.tag && !tagsOf(m).includes(b.tag)) return false;
      const text = [m.name, m.desc, m.store, m.link, m.address, m.partNo, m.phone, m.notes, tagsOf(m).join(' ')].join(' ').toLowerCase();
      return words.every(w => text.includes(w));
    });
    if (b.sort === 'name') list.sort((x, y) => x.name.localeCompare(y.name));
    else list.sort((x, y) => ((lastBuy(y) || {}).at || 0) - ((lastBuy(x) || {}).at || 0));
    if (!st().materials.length) return '<p class="empty">Nothing here yet. Add the parts and materials you buy, and where you get them.</p>';
    if (!list.length) return '<p class="empty">Nothing matches. Try another word or tag.</p>';
    return '<div class="list">' + list.map(m => {
      const lb = lastBuy(m);
      const sub = [m.store, m.partNo ? '#' + m.partNo : '', lb ? 'Last bought ' + day(lb.at) + (lb.price ? ' · ' + lb.price : '') : (m.price ? m.price : '')].filter(Boolean).join(' · ');
      return `<div class="item"><a class="main-tap" href="#/buy/${esc(m.id)}"><div class="name">${esc(m.name)}${m.need ? ' <span class="badge amber">NEED</span>' : ''}</div><div class="sub">${esc(sub)}</div></a>
        <button class="more" data-act="menu" data-kind="materials" data-id="${esc(m.id)}" aria-label="More for ${esc(m.name)}">⋯</button></div>`;
    }).join('') + '</div>';
  }
  inputs['buy-q'] = el => { ui.buy.q = el.value; const l = document.getElementById('buy-list'); if (l) l.innerHTML = buyList(); };
  actions['buy-tag'] = el => { ui.buy.tag = el.dataset.t; render(); };
  actions['buy-sort'] = el => { ui.buy.sort = el.dataset.v; render(); };
  actions['buy-new'] = () => {
    const m = blankMat(); st().materials.push(m); S.save();
    ui.newMat = m.id; go('#/buy/' + m.id);
  };
  ext.screens.buy = { render: r => r.a ? screenMat(r) : screenBuy(), tab: 'tools' };

  /* ---------------- One entry ---------------- */
  function screenMat(r) {
    const m = mat(r.a); if (!m) return A.notFound('That entry is not here anymore.');
    const link = safeLink(m.link), tel = telHref(m.phone), lb = lastBuy(m);
    const fromBom = r.q.get('bom');
    const f = (label, k, ph, type, mode) => `<label class="field">${label}<input class="input" data-in="mat-f" data-id="${esc(m.id)}" data-f="${k}" value="${esc(m[k])}" placeholder="${esc(ph || '')}" ${type ? 'type="' + type + '"' : ''} ${mode ? 'inputmode="' + mode + '"' : ''} autocomplete="off"></label>`;
    const more = m.store || m.link || m.address || m.partNo || m.price || m.phone || m.qty || m.notes || tagsOf(m).length || m.photoId;
    return header(m.name || 'New part or material', { back: fromBom ? '#/bom/' + fromBom : '#/buy' }) + `
      ${f('Title', 'name', 'e.g. 3/8" stainless bolts')}
      <div id="mat-err" class="small" style="color:var(--red)"></div>
      <label class="field">Description <span class="hint">optional</span><textarea class="input" data-in="mat-f" data-id="${esc(m.id)}" data-f="desc">${esc(m.desc)}</textarea></label>
      ${link || tel || m.address ? `<div class="grid2">${link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open store page</a>` : ''}${tel ? `<a class="btn" href="${esc(tel)}">Call ${esc(m.phone)}</a>` : ''}</div>` : ''}
      <div class="card"><div style="display:flex;align-items:center;gap:8px"><div style="flex:1"><div class="label">LAST BOUGHT</div>
          <div style="font-weight:700">${lb ? esc(day(lb.at)) + (lb.price ? ' · ' + esc(lb.price) : '') + (lb.qty ? ' · qty ' + esc(lb.qty) : '') : 'Not yet'}</div></div>
        <button class="btn main" data-act="mat-buy" data-id="${esc(m.id)}">Buy again</button></div>
        ${m.buys.length > 1 ? `<details style="margin-top:6px"><summary class="small">All ${m.buys.length} buys</summary>${m.buys.slice().reverse().map(x => `<div class="small">${esc(day(x.at))}${x.price ? ' · ' + esc(x.price) : ''}${x.qty ? ' · qty ' + esc(x.qty) : ''}</div>`).join('')}</details>` : ''}</div>
      <button class="btn ${m.need ? 'main' : 'line'} block" data-act="mat-need" data-id="${esc(m.id)}" aria-pressed="${!!m.need}">${m.need ? '✓ On the Need to buy list' : 'Add to Need to buy'}</button>
      <details ${more ? 'open' : ''}><summary class="btn line block">More (optional) · Store, price, part number…</summary>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
          ${f('Store', 'store', 'e.g. Fastenal')}
          ${f('Link', 'link', 'https://…', 'url', 'url')}
          ${f('Address', 'address', '')}
          ${f('Part number', 'partNo', '')}
          <div class="grid2">${f('Price', 'price', 'e.g. $4.20', '', 'decimal')}${f('Usual quantity', 'qty', 'e.g. 25', '', 'decimal')}</div>
          ${f('Phone', 'phone', '', 'tel', 'tel')}
          <label class="field">Tags <span class="hint">separate with commas</span><input class="input" data-in="mat-tags" data-id="${esc(m.id)}" value="${esc(tagsOf(m).join(', '))}" placeholder="e.g. fasteners, stainless" autocomplete="off"></label>
          <label class="field">Notes<textarea class="input" data-in="mat-f" data-id="${esc(m.id)}" data-f="notes">${esc(m.notes)}</textarea></label>
          <div class="label">PHOTO</div>
          ${m.photoId ? `<a href="#/photo/${esc(m.photoId)}"><img data-photo="${esc(m.photoId)}" alt="Photo of ${esc(m.name)}" style="max-width:100%;border-radius:12px"></a><button class="btn line" data-act="mat-photo-del" data-id="${esc(m.id)}">Remove photo</button>` : ''}
          <label class="btn line block file-btn">${m.photoId ? 'Change photo' : 'Add photo'}<input type="file" accept="image/*" data-in="mat-photo" data-id="${esc(m.id)}"></label>
        </div></details>
      ${fromBom ? `<a class="btn main block" href="#/bom/${esc(fromBom)}">Done</a>` : `<a class="btn main block" href="#/buy">Done</a>`}
      <button class="btn line block" data-act="mat-to-bom" data-id="${esc(m.id)}">Add to a job's parts list</button>
      <p class="small">Everything saves by itself. One entry is used by every job that lists it.</p>`;
  }
  inputs['mat-f'] = el => {
    const m = mat(el.dataset.id); if (!m) return;
    if (el.dataset.f === 'name') {
      const e = document.getElementById('mat-err');
      if (!el.value.trim()) { e.textContent = 'A title is needed.'; m.name = ''; S.save(); return; }
      e.textContent = '';
    }
    m[el.dataset.f] = el.value; S.save();
  };
  inputs['mat-tags'] = el => { const m = mat(el.dataset.id); if (!m) return; m.tags = Array.from(new Set(el.value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean))); S.save(); };
  inputs['mat-photo'] = async el => {
    const m = mat(el.dataset.id); const f = el.files && el.files[0]; if (!m || !f) return;
    const id = 'p' + S.uid();
    try {
      const size = await P.save(id, f);
      if (m.photoId) { const old = m.photoId; st().photos = st().photos.filter(p => p.id !== old); P.remove(old).catch(() => {}); }
      st().photos.push({ id, jobId: null, materialId: m.id, note: '', at: now(), w: size.w, h: size.h, lines: [], scale: null });
      m.photoId = id; S.save(); render();
    } catch (e) { toast(e.message || 'The photo could not be saved.'); }
  };
  actions['mat-photo-del'] = el => {
    const m = mat(el.dataset.id); if (!m || !m.photoId) return;
    const pid = m.photoId, i = st().photos.findIndex(p => p.id === pid), rec = st().photos[i];
    m.photoId = null; if (i >= 0) st().photos.splice(i, 1); S.save(); render();
    let undone = false;
    toast('Photo removed.', () => { undone = true; m.photoId = pid; if (rec) st().photos.push(rec); });
    setTimeout(() => { if (!undone) P.remove(pid).catch(() => {}); }, 11000);
  };
  actions['mat-need'] = el => { const m = mat(el.dataset.id); if (!m) return; m.need = !m.need; S.save(); render(); };
  actions['mat-buy'] = el => {
    const m = mat(el.dataset.id); if (!m) return;
    const lb = lastBuy(m);
    sheet('Buy again: ' + (m.name || 'part'), `
      ${lb ? `<p class="small">Last time: ${esc(day(lb.at))}${lb.price ? ', ' + esc(lb.price) : ''}.</p>` : ''}
      <div class="grid2"><label class="field">Price paid<input class="input" id="bb-price" inputmode="decimal" value="${esc(m.price || '')}" placeholder="e.g. $4.20"></label>
        <label class="field">Quantity<input class="input" id="bb-qty" inputmode="decimal" value="${esc(m.qty || '')}"></label></div>
      <button class="btn main block" data-act="mat-buy-save" data-id="${esc(m.id)}">Log it (today)</button>`);
  };
  actions['mat-buy-save'] = el => {
    const m = mat(el.dataset.id); if (!m) return;
    const price = document.getElementById('bb-price').value.trim(), qty = document.getElementById('bb-qty').value.trim();
    const rec = { at: now(), price, qty };
    const old = { price: m.price, need: m.need };
    m.buys.push(rec); if (price) m.price = price; m.need = false; S.save(); closeSheet(); render();
    toast('Logged. Last price paid: ' + (price || 'not given') + '.', () => { m.buys = m.buys.filter(x => x !== rec); m.price = old.price; m.need = old.need; });
  };
  actions['mat-to-bom'] = el => {
    const m = mat(el.dataset.id); if (!m) return;
    ext.pickJob({ title: 'Add to which job?' }, jid => {
      const j = H().job(jid); if (!j) return;
      addToBom(j, m.id); go('#/bom/' + jid);
    });
  };
  function addToBom(j, mid) {
    j.bom = j.bom || [];
    const ex = j.bom.find(b => b.materialId === mid);
    const m = mat(mid);
    if (ex) { ex.qty = (Number(ex.qty) || 0) + 1; toast('Already listed. Quantity is now ' + ex.qty + '.'); }
    else { j.bom.push({ id: S.uid(), materialId: mid, qty: Number(parseFloat(m && m.qty)) || 1 }); toast('Added ' + (m ? m.name : 'part') + '.'); }
    S.save();
  }

  // Leaving an empty new entry behind should not leave a blank row.
  ext.afterRender.push(r => {
    if (ui.newMat && !(r.name === 'buy' && r.a === ui.newMat)) {
      const m = mat(ui.newMat);
      if (m && !m.name.trim() && !m.desc && !m.photoId && !m.buys.length) st().materials = st().materials.filter(x => x.id !== m.id);
      ui.newMat = null; S.save();
    }
  });

  /* ---------------- NEED TO BUY ---------------- */
  function needText() {
    const list = st().materials.filter(m => m.need);
    return 'Need to buy\n' + list.map(m => '- ' + m.name + (m.qty ? ' x' + m.qty : '') + (m.partNo ? ' (#' + m.partNo + ')' : '') + (m.store ? ' @ ' + m.store : '') + (m.price ? ' ' + m.price : '')).join('\n');
  }
  function screenNeed() {
    const list = st().materials.filter(m => m.need).sort((a, b) => (a.store || '').localeCompare(b.store || '') || a.name.localeCompare(b.name));
    return header('Need to buy', { back: '#/buy' }) + `
      ${list.length ? '<div class="list">' + list.map(m => `<div class="item"><a class="main-tap" href="#/buy/${esc(m.id)}"><div class="name">${esc(m.name)}${m.qty ? ' × ' + esc(m.qty) : ''}</div><div class="sub">${esc([m.store, m.partNo ? '#' + m.partNo : '', m.price].filter(Boolean).join(' · '))}</div></a>
        <button class="btn" style="margin-right:6px" data-act="mat-buy" data-id="${esc(m.id)}">Bought</button></div>`).join('') + '</div>'
        : '<p class="empty">The list is empty. Open a part and tap Add to Need to buy.</p>'}
      ${list.length ? `<div class="grid2"><button class="btn main" data-act="need-share">Share</button><button class="btn" data-act="need-copy">Copy as text</button></div>` : ''}
      <a class="btn line block" href="#/buy">Where to buy</a>`;
  }
  async function copyText(text, okMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg); }
    catch (e) {
      sheet('Copy this text', `<textarea class="input mono" id="copy-box" style="min-height:200px" readonly>${esc(text)}</textarea><p class="small">Press and hold, then Select All and Copy.</p>`);
      const b = document.getElementById('copy-box'); if (b) { b.focus(); b.select(); }
    }
  }
  actions['need-copy'] = () => copyText(needText(), 'Copied. Paste it into a message or note.');
  actions['need-share'] = async () => {
    const text = needText();
    if (navigator.share) { try { await navigator.share({ title: 'Need to buy', text }); } catch (e) { /* cancelled */ } }
    else copyText(text, 'Sharing is not available here, so it was copied instead.');
  };
  ext.screens.needbuy = { render: screenNeed, tab: 'tools' };

  /* ---------------- PARTS / BOM ---------------- */
  function screenBomPick() {
    const jobs = st().jobs.filter(j => j.status !== 'done');
    return header('Parts and BOM', { back: '#/tools' }) + `
      <p class="small">Each job keeps its own parts list. The parts come from Where to buy, so they are typed once.</p>
      ${jobs.length ? '<div class="list">' + jobs.map(j => `<div class="item"><a class="main-tap" href="#/bom/${esc(j.id)}"><div class="name">${esc(j.name)}</div><div class="sub">${(j.bom || []).length} part line${(j.bom || []).length === 1 ? '' : 's'}</div></a></div>`).join('') + '</div>' : '<p class="empty">No open jobs. Make a job first.</p>'}
      <a class="btn main block" href="#/newjob">New job</a>
      <a class="btn block" href="#/buy">Where to buy</a>`;
  }
  function bomRows(j) {
    return (j.bom || []).map(b => { const m = mat(b.materialId); const p = priceNum(m); return { b, m, p, line: p != null ? p * (Number(b.qty) || 0) : null }; });
  }
  function screenBom(r) {
    if (!r.a) return screenBomPick();
    const j = H().job(r.a); if (!j) return A.notFound('That job is not here anymore.');
    const rows = bomRows(j);
    const total = rows.reduce((s, x) => s + (x.line || 0), 0), unpriced = rows.filter(x => x.m && x.line == null).length;
    return header('Parts and BOM', { back: '#/job/' + j.id, sub: j.name }) + `
      ${rows.length ? '<div class="list">' + rows.map(({ b, m, p, line }) => !m ? '' : `<div class="card bom-row">
        <div style="display:flex;gap:8px;align-items:flex-start"><a href="#/buy/${esc(m.id)}?bom=${esc(j.id)}" style="flex:1;min-width:0;color:inherit;text-decoration:none"><div class="name" style="font-weight:700">${esc(m.name)}</div>
          <div class="small">${esc([m.partNo ? '#' + m.partNo : '', m.store, p != null ? money(p) + ' each' : 'no price'].filter(Boolean).join(' · '))}</div></a>
          <button class="more" data-act="bom-rm" data-job="${esc(j.id)}" data-id="${esc(b.id)}" aria-label="Remove ${esc(m.name)}">✕</button></div>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px"><button class="btn line" data-act="bom-q" data-job="${esc(j.id)}" data-id="${esc(b.id)}" data-d="-1" aria-label="One less">−</button>
          <input class="input mono" style="max-width:90px;text-align:center" inputmode="decimal" data-in="bom-qty" data-job="${esc(j.id)}" data-id="${esc(b.id)}" value="${esc(b.qty)}" aria-label="Quantity of ${esc(m.name)}">
          <button class="btn line" data-act="bom-q" data-job="${esc(j.id)}" data-id="${esc(b.id)}" data-d="1" aria-label="One more">+</button>
          <span style="flex:1;text-align:right;font-weight:700" class="mono" data-bomline="${esc(b.id)}">${line != null ? money(line) : '—'}</span></div></div>`).join('') + '</div>'
        : '<p class="empty">No parts yet. Tap Add a part.</p>'}
      ${rows.length ? `<div class="card answer"><div class="label" style="color:var(--green)">TOTAL</div><div class="big-answer mono" id="bom-total">${money(total)}</div>
        ${unpriced ? `<div class="small">${unpriced} part${unpriced > 1 ? 's have' : ' has'} no price and ${unpriced > 1 ? 'are' : 'is'} not in the total.</div>` : ''}</div>` : ''}
      <button class="btn main block" data-act="bom-add" data-job="${esc(j.id)}">Add a part</button>
      ${rows.length ? `<button class="btn block" data-act="bom-copy" data-job="${esc(j.id)}">Copy as spreadsheet text</button>
        <p class="small">Paste it into Excel, Numbers or Google Sheets and the columns line up.</p>` : ''}`;
  }
  actions['bom-add'] = el => {
    const j = H().job(el.dataset.job); if (!j) return;
    ui.bomJob = j.id;
    const list = st().materials.filter(m => m.name.trim()).sort((a, b) => a.name.localeCompare(b.name));
    sheet('Add a part', `<input class="input" type="search" id="bom-q" data-in="bom-search" placeholder="Search your parts" autocomplete="off">
      <div id="bom-opts">${bomOpts(list, '')}</div>
      <button class="btn block" data-act="bom-newmat">New part (add it to Where to buy)</button>`);
  };
  function bomOpts(list, q) {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean);
    const f = list.filter(m => { const t = [m.name, m.partNo, m.store, (m.tags || []).join(' ')].join(' ').toLowerCase(); return w.every(x => t.includes(x)); });
    if (!list.length) return '<p class="empty">No parts saved yet. Tap New part.</p>';
    if (!f.length) return '<p class="empty">Nothing matches.</p>';
    return f.slice(0, 40).map(m => `<button class="btn line block" style="justify-content:space-between" data-act="bom-pick" data-id="${esc(m.id)}"><span>${esc(m.name)}</span><span class="small">${esc(m.price || '')}</span></button>`).join('');
  }
  inputs['bom-search'] = el => { const list = st().materials.filter(m => m.name.trim()).sort((a, b) => a.name.localeCompare(b.name)); document.getElementById('bom-opts').innerHTML = bomOpts(list, el.value); };
  actions['bom-pick'] = el => { const j = H().job(ui.bomJob); if (!j) return; closeSheet(); addToBom(j, el.dataset.id); render(); };
  actions['bom-newmat'] = () => {
    const j = H().job(ui.bomJob); if (!j) return;
    const m = blankMat(); st().materials.push(m);
    j.bom = j.bom || []; j.bom.push({ id: S.uid(), materialId: m.id, qty: 1 });
    S.save(); closeSheet(); ui.newMatBom = { mid: m.id, job: j.id }; go('#/buy/' + m.id + '?bom=' + j.id);
  };
  // A new part made from a BOM and left with no title is removed again (with its BOM line).
  ext.afterRender.push(r => {
    const nb = ui.newMatBom;
    if (nb && !(r.name === 'buy' && r.a === nb.mid)) {
      const m = mat(nb.mid);
      if (m && !m.name.trim()) {
        st().materials = st().materials.filter(x => x.id !== m.id);
        const j = H().job(nb.job); if (j) j.bom = j.bom.filter(b => b.materialId !== m.id);
        S.save(); if (r.name === 'bom') { ui.newMatBom = null; render(); return; }
      }
      ui.newMatBom = null;
    }
  });
  function setQty(j, id, q) {
    const b = (j.bom || []).find(x => x.id === id); if (!b) return;
    b.qty = Math.max(0, Math.round(q * 1000) / 1000); S.save();
  }
  actions['bom-q'] = el => { const j = H().job(el.dataset.job); const b = j && j.bom.find(x => x.id === el.dataset.id); if (!b) return; setQty(j, b.id, (Number(b.qty) || 0) + Number(el.dataset.d)); render(); };
  inputs['bom-qty'] = el => {
    const j = H().job(el.dataset.job); if (!j) return;
    const v = parseFloat(el.value); if (!isFinite(v) || v < 0) return;
    setQty(j, el.dataset.id, v);
    const rows = bomRows(j), row = rows.find(x => x.b.id === el.dataset.id);
    const ln = document.querySelector('[data-bomline="' + el.dataset.id + '"]'); if (ln && row) ln.textContent = row.line != null ? money(row.line) : '—';
    const t = document.getElementById('bom-total'); if (t) t.textContent = money(rows.reduce((s, x) => s + (x.line || 0), 0));
  };
  actions['bom-rm'] = el => {
    const j = H().job(el.dataset.job); if (!j) return;
    const i = j.bom.findIndex(b => b.id === el.dataset.id); if (i < 0) return;
    const [b] = j.bom.splice(i, 1); S.save(); render();
    toast('Removed from the list.', () => j.bom.splice(i, 0, b));
  };
  function cell(s) { return String(s == null ? '' : s).replace(/[\t\r\n]+/g, ' ').replace(/^([=+\-@])/, "'$1"); }
  actions['bom-copy'] = el => {
    const j = H().job(el.dataset.job); if (!j) return;
    const rows = bomRows(j).filter(x => x.m);
    const total = rows.reduce((s, x) => s + (x.line || 0), 0);
    const lines = [['Part', 'Part number', 'Supplier', 'Price each', 'Quantity', 'Line total'].join('\t')]
      .concat(rows.map(x => [x.m.name, x.m.partNo, x.m.store, x.p != null ? x.p.toFixed(2) : '', x.b.qty, x.line != null ? x.line.toFixed(2) : ''].map(cell).join('\t')))
      .concat([['', '', '', '', 'Total', total.toFixed(2)].join('\t')]);
    copyText(lines.join('\n'), 'Copied. Paste it into a spreadsheet.');
  };
  ext.screens.bom = { render: screenBom, tab: r => r.a ? 'jobs' : 'tools' };

  /* ---------------- Search ---------------- */
  ext.searchers.push((hit, item) => {
    const ms = st().materials.filter(m => m.name.trim() && hit([m.name, m.desc, m.store, m.partNo, m.notes, tagsOf(m).join(' ')].join(' ')));
    return ms.length ? '<h2>Parts and materials</h2><div class="list">' + ms.map(m => item('#/buy/' + m.id, m.name, [m.store, m.partNo ? '#' + m.partNo : '', m.price].filter(Boolean).join(' · '))).join('') + '</div>' : '';
  });

  ext.buyHelpers = { safeLink, telHref, priceNum, needText, cell, copyText };
})();
