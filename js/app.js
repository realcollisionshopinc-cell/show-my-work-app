/* Show My Work - screens (stage 1: Tools) */
(function () {
  'use strict';
  const S = window.SMWStore, D = window.SMW_DATA, M = window.SMWMath, U = window.SMWUnits, C = window.SMWCalc;
  const st = () => S.state;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const ui = { fq: '', fcat: 'all', tq: {}, tf: {}, toolsQ: '', last: null, convManage: false };
  // Later stages plug in here: screens by route name, item kinds for the ⋯ menu, hooks.
  const ext = { screens: {}, kinds: {}, afterRender: [], onStart: [], searchers: [], pickJob: null, jobName: null };

  /* ---------- Small helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const sig = () => st().settings.sig || 4;
  const fmt = (x, s) => C.fmt(x, s || sig());
  const wu = (x, u, s) => C.withUnit(x, u, s || sig());
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function back(fallback) {
    if (history.length > 1 && ui.navCount > 1) history.back(); else go(fallback || '#/tools');
  }

  const I = {
    home: '<path d="M4 11l8-7 8 7v9H4z"/>',
    tools: '<path d="M14 6a4 4 0 005 5l-9 9a2 2 0 01-3-3l9-9a4 4 0 00-2-2z"/>',
    jobs: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>',
    cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    report: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    swap: '<path d="M7 4v16M7 4l-3 3M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    saved: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const icon = (name, size) => `<svg width="${size || 24}" height="${size || 24}" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[name]}</svg>`;

  // The app's logo: four tiles (tools, jobs, calendar, reports), the last one checked off.
  // Colors come from CSS (.smw-logo) so it switches with dark mode.
  const LOGO_TILES = '<rect class="l1" x="20" y="20" width="37" height="37" rx="11"/><rect class="l2" x="63" y="20" width="37" height="37" rx="11"/>' +
    '<rect class="l3" x="20" y="63" width="37" height="37" rx="11"/><rect class="l4" x="63" y="63" width="37" height="37" rx="11"/>' +
    '<path class="lk" d="M71 82 L78 89 L92 72" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
  const logo = (size, bg) => `<svg class="smw-logo" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">${bg === false ? '' : '<rect class="lb" width="120" height="120" rx="27"/>'}${LOGO_TILES}</svg>`;

  function header(title, opts) {
    opts = opts || {};
    const left = opts.back ? `<button class="back" data-act="back" data-to="${esc(opts.back)}">&#8592; Back</button>` : (opts.logo ? logo(44) : '');
    const sub = opts.sub ? `<div class="date">${esc(opts.sub)}</div>` : '';
    return `<div class="top"><div class="top-left">${left}<div>${sub}<h1>${esc(title)}</h1></div></div><div class="top-right">${langSwitch()}${opts.right || ''}</div></div>`;
  }
  // The small EN | ES switch in the top corner of every screen
  function langSwitch() {
    const l = window.SMWi18n ? SMWi18n.lang : 'en';
    const b = (v, t, name) => `<button class="${l === v ? 'on' : ''}" data-act="lang" data-v="${v}" aria-pressed="${l === v}" aria-label="${name}" translate="no">${t}</button>`;
    return `<div class="lang-sw" role="group" aria-label="Language">${b('en', 'EN', 'English')}<span aria-hidden="true">|</span>${b('es', 'ES', 'Español')}</div>`;
  }
  function setLang(v) {
    if (!window.SMWi18n) return;
    SMWi18n.set(v);
    render();
  }

  /* ---------- Built-in + own items, in the user's order ---------- */
  function catName(id) {
    if (id === 'mine') return 'My own';
    const c = D.categories.find(c => c.id === id);
    return c ? c.name : id;
  }
  function allFormulas(includeHidden) {
    const out = [];
    D.formulas.forEach(f => {
      const id = 'b:' + f.id;
      if (!includeHidden && st().hidden.formulas.includes(id)) return;
      const n = C.fromBuiltIn(f); n.id = id; out.push(n);
    });
    st().own.formulas.forEach(r => {
      try { const n = C.fromOwn(r); n.id = r.id; out.push(n); }
      catch (e) { out.push({ id: r.id, name: r.name, broken: true, eq: r.eq, vars: [], cat: r.cat || 'mine' }); }
    });
    return sortKind('formulas', out);
  }
  function getFormula(id) { return allFormulas(true).find(f => f.id === id) || null; }

  function allTables(includeHidden) {
    const out = [];
    D.tables.forEach(t => {
      const id = 'b:' + t.id;
      if (!includeHidden && st().hidden.tables.includes(id)) return;
      out.push(Object.assign({}, t, { id: id, builtIn: true }));
    });
    st().own.tables.forEach(r => {
      out.push({ id: r.id, name: r.name, cat: 'My own', builtIn: false, source: r.typical ? '' : r.source, typical: r.typical ? 'Typical, not from a standard.' : '',
        columns: r.columns.map(c => ({ label: c, typical: !!r.typical })), rows: r.rows });
    });
    return sortKind('tables', out);
  }
  function getTable(id) { return allTables(true).find(t => t.id === id) || null; }

  function allConverters(includeHidden) {
    const out = [];
    D.converter.forEach(c => {
      const id = 'b:' + c.id;
      if (!includeHidden && st().hidden.converters.includes(id)) return;
      out.push({ id: id, name: U.dim(c.dim).name, dim: c.dim, from: c.from, to: c.to, builtIn: true });
    });
    st().own.conversions.forEach(r => out.push({ id: r.id, name: r.name, dim: 'custom', from: r.from, to: r.to, rec: r, builtIn: false }));
    return sortKind('converters', out);
  }
  function getConverter(id) { return allConverters(true).find(c => c.id === id) || null; }

  function sortKind(kind, items) {
    const ord = st().order[kind] || [], pins = st().pinned[kind] || [];
    const base = items.map((it, i) => ({ it, i }));
    base.sort((a, b) => {
      const pa = pins.includes(a.it.id) ? 0 : 1, pb = pins.includes(b.it.id) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      const oa = ord.indexOf(a.it.id), ob = ord.indexOf(b.it.id);
      return (oa < 0 ? 10000 + a.i : oa) - (ob < 0 ? 10000 + b.i : ob);
    });
    return base.map(x => x.it);
  }
  function kindOf(id) {
    if (st().own.formulas.some(r => r.id === id) || D.formulas.some(f => 'b:' + f.id === id)) return 'formulas';
    if (st().own.tables.some(r => r.id === id) || D.tables.some(t => 'b:' + t.id === id)) return 'tables';
    return 'converters';
  }
  function ownList(kind) {
    if (kind === 'materials') return st().materials;
    if (st().own[kind]) return st().own[kind];
    return st().own.conversions;
  }
  function itemName(kind, id) {
    if (ext.kinds[kind]) { const it = ext.kinds[kind].list(true).find(x => x.id === id); return it ? it.name : ''; }
    const it = kind === 'formulas' ? getFormula(id) : kind === 'tables' ? getTable(id) : getConverter(id);
    return it ? it.name : '';
  }
  function eqPretty(f) {
    if (f.special === 'resistor') return 'Pick the color bands';
    if (f.broken) return f.eq;
    try { const p = f.parsed; return M.toText(p.lhs) + ' = ' + M.toText(p.rhs); } catch (e) { return f.eq; }
  }

  /* ---------- Toast with 10-second undo ---------- */
  let toastTimer = null;
  function toast(msg, undo) {
    const old = $('.toast'); if (old) old.remove();
    clearTimeout(toastTimer);
    const el = document.createElement('div');
    el.className = 'toast'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="msg">${esc(msg)}</div>` + (undo ? '<button type="button">Undo</button>' : '');
    document.body.appendChild(el);
    if (undo) el.querySelector('button').addEventListener('click', () => { undo(); S.save(); el.remove(); render(); });
    toastTimer = setTimeout(() => el.remove(), undo ? 10000 : 3500);
  }

  /* ---------- Bottom sheet ---------- */
  function sheet(title, body) {
    closeSheet();
    const bd = document.createElement('div');
    bd.className = 'backdrop'; bd.id = 'sheet';
    bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-head"><h3>${esc(title)}</h3><button class="icon-btn" data-act="close-sheet" aria-label="Close">${icon('close')}</button></div>${body}</div>`;
    bd.addEventListener('click', e => { if (e.target === bd) closeSheet(); });
    document.body.appendChild(bd);
    const first = bd.querySelector('.sheet button:not([data-act="close-sheet"]), .sheet input');
    if (first) first.focus(); else bd.querySelector('[data-act="close-sheet"]').focus();
  }
  function closeSheet() { const s = $('#sheet'); if (s) s.remove(); }

  /* ---------- Item menu: Edit, Duplicate, Pin, Move, Hide or Delete ---------- */
  function itemMenu(kind, id) {
    const builtIn = id.startsWith('b:');
    const pinned = st().pinned[kind].includes(id);
    const name = itemName(kind, id);
    const editable = !(kind === 'converters' && builtIn) && !(kind === 'formulas' && id === 'b:resistor_code');
    const dupable = !(kind === 'converters' && builtIn) && !(kind === 'formulas' && id === 'b:resistor_code');
    const b = (act, label) => `<button class="btn line block" data-act="${act}" data-kind="${kind}" data-id="${esc(id)}">${label}</button>`;
    sheet(name,
      (editable ? b('m-edit', builtIn ? 'Edit (saves your own copy)' : 'Edit') : '') +
      (dupable ? b('m-dup', 'Duplicate') : '') +
      b('m-pin', pinned ? 'Unpin from top' : 'Pin to top') +
      `<div class="row">${b('m-up', 'Move up')}${b('m-down', 'Move down')}</div>` +
      b(builtIn ? 'm-hide' : 'm-del', builtIn ? 'Hide' : 'Delete') +
      (builtIn ? '<p class="small">Built-in items are never destroyed. Hidden ones are in Settings → Hidden items.</p>' : '<p class="small">You can undo a delete for 10 seconds.</p>'));
  }
  function listFor(kind) { if (ext.kinds[kind]) return ext.kinds[kind].list(); return kind === 'formulas' ? allFormulas() : kind === 'tables' ? allTables() : allConverters(); }
  function move(kind, id, dir) {
    const ids = listFor(kind).map(x => x.id);
    const i = ids.indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    st().order[kind] = ids;
    const pins = st().pinned[kind];
    if (pins.includes(ids[i]) && pins.includes(ids[j])) st().pinned[kind] = ids.filter(x => pins.includes(x));
    S.save();
  }
  function hideItem(kind, id) {
    const list = st().hidden[kind];
    if (!list.includes(id)) list.push(id);
    S.save();
    toast('Hidden: ' + itemName(kind, id) + '.', () => { st().hidden[kind] = st().hidden[kind].filter(x => x !== id); });
  }
  function deleteOwn(kind, id) {
    const list = ownList(kind);
    const i = list.findIndex(r => r.id === id);
    if (i < 0) return;
    const [rec] = list.splice(i, 1);
    S.save();
    toast('Deleted: ' + rec.name + '.', () => { ownList(kind).splice(Math.min(i, ownList(kind).length), 0, rec); });
  }
  function duplicate(kind, id) {
    if (ext.kinds[kind] && ext.kinds[kind].duplicate) { ext.kinds[kind].duplicate(id); return; }
    if (kind === 'formulas') {
      const rec = id.startsWith('b:') ? builtinToOwn(id) : JSON.parse(JSON.stringify(st().own.formulas.find(r => r.id === id)));
      rec.id = 'o:' + S.uid(); rec.name = rec.name + ' (copy)'; delete rec.replaces;
      st().own.formulas.push(rec); S.save();
      toast('Made a copy: ' + rec.name + '.', () => { st().own.formulas = st().own.formulas.filter(r => r.id !== rec.id); });
    } else if (kind === 'tables') {
      const rec = id.startsWith('b:') ? builtinTableToOwn(id) : JSON.parse(JSON.stringify(st().own.tables.find(r => r.id === id)));
      rec.id = 'o:' + S.uid(); rec.name = rec.name + ' (copy)';
      st().own.tables.push(rec); S.save();
      toast('Made a copy: ' + rec.name + '.', () => { st().own.tables = st().own.tables.filter(r => r.id !== rec.id); });
    } else {
      const src = st().own.conversions.find(r => r.id === id); if (!src) return;
      const rec = Object.assign({}, src, { id: 'o:' + S.uid(), name: src.name + ' (copy)' });
      st().own.conversions.push(rec); S.save();
      toast('Made a copy: ' + rec.name + '.', () => { st().own.conversions = st().own.conversions.filter(r => r.id !== rec.id); });
    }
  }
  function builtinToOwn(id) {
    const f = D.formulas.find(x => 'b:' + x.id === id);
    const n = C.fromBuiltIn(f);
    return {
      id: null, type: 'formula', name: f.name, cat: f.cat, eq: f.eq, mode: 'si', note: f.note,
      result: { sym: n.resultSym, unit: n.vars.find(v => v.sym === n.resultSym).unit },
      vars: n.vars.filter(v => v.sym !== n.resultSym).map(v => ({ sym: v.sym, unit: v.unit, label: v.label }))
    };
  }
  function builtinTableToOwn(id) {
    const t = D.tables.find(x => 'b:' + x.id === id);
    return { id: null, type: 'table', name: t.name, source: t.source + (t.typical ? ' ' + t.typical : ''), typical: false,
      columns: t.columns.map(c => c.label + (c.typical ? ' (typical)' : '')), rows: t.rows.map(r => r.map(String)) };
  }

  /* =================== SCREENS =================== */
  function tabs(active) {
    const t = (href, key, label, ic) => `<a href="${href}" class="${active === key ? 'on' : ''}" ${active === key ? 'aria-current="page"' : ''}>${icon(ic, 22)}${label}</a>`;
    return `<nav class="tabs" aria-label="Main"><div class="bar">${t('#/today', 'today', 'Today', 'home')}${t('#/tools', 'tools', 'Tools', 'tools')}${t('#/jobs', 'jobs', 'Jobs', 'jobs')}${t('#/calendar', 'calendar', 'Calendar', 'cal')}${t('#/report', 'report', 'Report', 'report')}</div></nav>`;
  }
  const SAFETY = '<p class="foot-note">Show My Work is a helper. Check results before any safety-critical use.</p>';

  function screenToday() {
    const d = new Date().toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'short', day: 'numeric' });
    const saved = st().saved.slice(-3).reverse();
    return header('Today', { sub: d, logo: true, right: `<a class="icon-btn" href="#/settings" aria-label="Settings">${icon('gear')}</a>` }) + `
      <div class="card tint"><div class="label">STAGE 1 OF 6</div>
        <div style="font-size:16px;font-weight:700;margin-top:2px">Tools are ready: unit converter, formulas, spec tables and Make my own.</div>
        <div class="small" style="margin-top:4px">Jobs, the timer, calendar, daily update and reports come in the next stages.</div></div>
      <div class="grid2"><a class="btn" href="#/convert">Convert units</a><a class="btn" href="#/formulas">Formulas</a>
        <a class="btn" href="#/tables">Specs and tables</a><a class="btn" href="#/make">Make my own</a></div>
      <h2>Last saved</h2>
      ${saved.length ? '<div class="list">' + saved.map(savedItem).join('') + '</div>' : '<p class="empty">No saved calculations yet. Open a formula and tap Save calculation.</p>'}
      ${SAFETY}`;
  }
  function savedItem(r) {
    return `<div class="item"><a class="main-tap" href="#/saved/${esc(r.id)}"><div class="name">${esc(r.name)}</div>
      <div class="sub">${esc(r.answer.sym)} = ${esc(wu(r.answer.value, r.answer.unit, r.sig))} · ${esc(new Date(r.at).toLocaleString(SMWLOC(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</div></a>
      <button class="more" data-act="saved-menu" data-id="${esc(r.id)}" aria-label="More for ${esc(r.name)}">⋯</button></div>`;
  }

  function screenTools() {
    return header('Tools') + `
      <label class="sr" for="tools-q">Search</label>
      <input id="tools-q" class="input search" type="search" placeholder="Search jobs, formulas, tables, parts" value="${esc(ui.toolsQ)}" data-in="tools-q" autocomplete="off">
      <div id="tools-body">${toolsBody()}</div>${SAFETY}`;
  }
  function toolsBody() {
    if (ui.toolsQ.trim()) return toolsSearch(ui.toolsQ);
    const own = [].concat(
      st().own.formulas.map(r => ({ href: '#/formula/' + r.id, name: r.name, sub: 'Formula · ' + C.fullEquation(r), kind: 'formulas', id: r.id })),
      st().own.conversions.map(r => ({ href: '#/convert/' + r.id, name: r.name, sub: 'Conversion · 1 ' + r.from + ' = ' + r.factor + ' ' + r.to, kind: 'converters', id: r.id })),
      st().own.tables.map(r => ({ href: '#/table/' + r.id, name: r.name, sub: 'Table · ' + r.rows.length + ' rows', kind: 'tables', id: r.id })));
    const hiddenCount = st().hidden.formulas.length + st().hidden.tables.length + st().hidden.converters.length;
    const tile = (href, ic, t, s, soon) => soon
      ? `<button class="tile soon" data-act="soon" data-stage="2">${icon(ic, 28)}<div class="t">${t}</div><div class="small">${s}</div></button>`
      : `<a class="tile" href="${href}">${icon(ic, 28)}<div class="t">${t}</div><div class="small">${s}</div></a>`;
    return `
      <div class="grid2">
        ${tile('#/convert', 'tools', 'Unit converter', 'Pressure, torque, flow, wire gauge')}
        ${tile('#/formulas', 'report', 'Formula sheet', 'Calculator under each one')}
        ${tile('#/tables', 'table', 'Specs and tables', 'Bolt torque, wire size, fits')}
        ${tile('#/saved', 'saved', 'Saved calculations', st().saved.length + ' saved')}
        ${tile('#/bom', 'cal', 'Parts and BOM', 'Part numbers, prices, totals')}
        ${tile('#/buy', 'home', 'Where to buy', 'Materials and sources')}
      </div>
      <a class="card tint wide-tile" href="#/make" style="text-decoration:none;color:var(--text)">${icon('plus', 32)}<div><div style="font-size:17px;font-weight:800">Make my own</div><div class="small">Not here? Type the equation and it builds the calculator.</div></div></a>
      <h2>My own</h2>
      ${own.length ? '<div class="list">' + own.map(o => `<div class="item"><a class="main-tap" href="${o.href}"><div class="name">${esc(o.name)}</div><div class="sub">${esc(o.sub)}</div></a><button class="more" data-act="menu" data-kind="${o.kind}" data-id="${esc(o.id)}" aria-label="More for ${esc(o.name)}">⋯</button></div>`).join('') + '</div>'
        : '<p class="empty">Nothing of your own yet. Tap Make my own.</p>'}
      ${hiddenCount ? `<a class="btn line" href="#/hidden">Hidden items (${hiddenCount})</a>` : ''}`;
  }
  // Search ignores capitals and accents. In Spanish it also matches the Spanish names.
  const plain = s => window.SMWi18n ? SMWi18n.plain(s) : String(s || '').toLowerCase();
  function searchHit(q) {
    const words = plain(q).split(/\s+/).filter(Boolean);
    return s => { const l = plain(s); return words.every(w => l.includes(w)); };
  }
  // The English text plus, in Spanish, the Spanish text, ready for searchHit
  function es(parts) {
    const en = parts.join(' ');
    if (!window.SMWi18n || SMWi18n.lang !== 'es') return en;
    return en + ' ' + parts.map(p => SMWi18n.tr(p)).join(' ');
  }
  function toolsSearch(q) {
    const hit = searchHit(q);
    const fs = allFormulas().filter(f => hit(es([f.name, f.note || '', catName(f.cat)].concat((f.vars || []).map(v => v.label))) + ' ' + eqPretty(f) + ' ' + (f.vars || []).map(v => v.sym).join(' ')));
    const ts = allTables().map(t => {
      const head = hit(es([t.name, t.source || '', t.cat || '']));
      const rows = t.rows.filter(r => hit(es(r.map(String)))).length;
      return { t, head, rows };
    }).filter(x => x.head || x.rows);
    const cs = allConverters().filter(c => hit(es([c.name]) + ' ' + (c.dim === 'custom' ? c.from + ' ' + c.to : U.dim(c.dim).units.map(u => u.s + ' ' + (u.a || []).join(' ')).join(' '))));
    const item = (href, name, sub) => `<div class="item"><a class="main-tap" href="${href}"><div class="name">${esc(name)}</div><div class="sub">${esc(sub)}</div></a></div>`;
    const parts = [];
    ext.searchers.forEach(fn => { const h = fn(hit, item); if (h) parts.push(h); });
    if (fs.length) parts.push('<h2>Formulas</h2><div class="list">' + fs.map(f => item('#/formula/' + f.id, f.name, eqPretty(f))).join('') + '</div>');
    if (ts.length) parts.push('<h2>Tables</h2><div class="list">' + ts.map(x => item('#/table/' + x.t.id + (x.rows && !x.head ? '?q=' + encodeURIComponent(q) : ''), x.t.name, x.rows ? x.rows + ' matching row' + (x.rows > 1 ? 's' : '') : (x.t.cat || ''))).join('') + '</div>');
    if (cs.length) parts.push('<h2>Unit converter</h2><div class="list">' + cs.map(c => item('#/convert/' + c.id, c.name, c.dim === 'custom' ? c.from + ' → ' + c.to : U.dim(c.dim).units.slice(0, 6).map(u => u.s).join(', '))).join('') + '</div>');
    return parts.length ? parts.join('') : `<p class="empty">Nothing found for "${esc(q)}". Try another word, or tap Make my own.</p>`;
  }

  /* ----- Formula sheet ----- */
  function screenFormulas() {
    const cats = ['all'].concat(D.categories.map(c => c.id), st().own.formulas.length ? ['mine'] : []);
    return header('Formula sheet', { back: '#/tools' }) + `
      <label class="sr" for="fq">Search formulas</label>
      <input id="fq" class="input search" type="search" placeholder="Search formulas" value="${esc(ui.fq)}" data-in="fq" autocomplete="off">
      <div class="chips" role="group" aria-label="Groups">${cats.map(c => `<button class="chip ${ui.fcat === c ? 'on' : ''}" data-act="fcat" data-c="${c}" aria-pressed="${ui.fcat === c}">${c === 'all' ? 'All' : esc(catName(c))}</button>`).join('')}</div>
      <div id="flist">${formulaList()}</div>
      <a class="btn main block" href="#/make">Add formula</a>${SAFETY}`;
  }
  function formulaList() {
    const hit = searchHit(ui.fq);
    const list = allFormulas().filter(f => {
      if (ui.fcat !== 'all' && (ui.fcat === 'mine' ? f.builtIn : f.cat !== ui.fcat)) return false;
      return hit(es([f.name, f.note || ''].concat((f.vars || []).map(v => v.label))) + ' ' + eqPretty(f));
    });
    if (!list.length) return `<p class="empty">${ui.fq ? 'No formulas match. Try another word, or tap Add formula.' : 'No formulas here yet. Tap Add formula.'}</p>`;
    const pins = st().pinned.formulas;
    return '<div class="list">' + list.map(f => `<div class="item"><a class="main-tap" href="#/formula/${esc(f.id)}">
      <div class="name">${pins.includes(f.id) ? '<span class="pin">PINNED · </span>' : ''}${esc(f.name)}</div>
      <div class="sub">${esc(eqPretty(f))}${f.builtIn ? '' : ' · Built by me'}</div></a>
      <button class="more" data-act="menu" data-kind="formulas" data-id="${esc(f.id)}" aria-label="More for ${esc(f.name)}">⋯</button></div>`).join('') + '</div>';
  }

  /* ----- One formula: calculator with steps ----- */
  function calcState(f) {
    const all = st().calc;
    if (!all[f.id]) all[f.id] = { inputs: {}, target: null, out: {} };
    const cs = all[f.id];
    f.vars.forEach(v => {
      if (!cs.inputs[v.sym]) cs.inputs[v.sym] = { text: v.def != null ? String(v.def) : '', unit: v.unit };
      if (f.mode === 'si' && v.dim && !U.unit(v.dim, cs.inputs[v.sym].unit)) cs.inputs[v.sym].unit = v.unit;
    });
    if (!cs.target || !f.vars.some(v => v.sym === cs.target)) cs.target = f.resultSym;
    return cs;
  }
  function unitSelect(v, current, dataIn, id) {
    const d = U.dim(v.dim);
    return `<select class="input" id="${id || ''}" data-in="${dataIn}" data-sym="${esc(v.sym)}" aria-label="Unit for ${esc(v.sym)}">` +
      d.units.map(u => `<option value="${esc(u.s)}" ${u.s === current ? 'selected' : ''}>${esc(u.s || 'no unit')}</option>`).join('') + '</select>';
  }
  const canBeNegative = v => !v.dim || ['temp', 'tempdiff', 'none', 'voltage', 'current', 'length', 'force', 'torque', 'speed', 'angspeed', 'energy', 'power'].includes(v.dim);

  function screenFormula(id) {
    const f = getFormula(id);
    if (!f) return notFound('That formula is not here anymore.');
    if (f.special === 'resistor') return screenResistor(f);
    if (f.broken) return header(f.name, { back: '#/formulas' }) + `<div class="card bad">This formula has a problem and can't be worked out. Tap ⋯ to edit it.</div>`;
    const cs = calcState(f);
    const target = cs.target;
    const tv = f.vars.find(v => v.sym === target);
    const inputs = f.vars.filter(v => v.sym !== target).map((v, i) => {
      const inp = cs.inputs[v.sym];
      const unitPart = f.mode === 'si' && v.dim && v.dim !== 'none' ? unitSelect(v, inp.unit, 'funit')
        : (v.unit ? `<span class="unit-tag">${esc(v.unit)}</span>` : '');
      const pm = canBeNegative(v) ? `<button class="btn line pm" data-act="pm" data-sym="${esc(v.sym)}" aria-label="Make ${esc(v.sym)} negative or positive">±</button>` : '';
      return `<div><label class="field" for="in-${i}">${esc(v.sym)}${v.label ? ` <span class="hint">${esc(v.label)}</span>` : ''}</label>
        <div class="in-row"><input id="in-${i}" class="input mono" inputmode="decimal" enterkeyhint="next" autocomplete="off" data-in="fval" data-sym="${esc(v.sym)}" value="${esc(inp.text)}" placeholder="${esc(v.unit || 'number')}">${unitPart}${pm}</div></div>`;
    }).join('');
    return header(f.name, { back: '#/formulas' }) + `
      <div class="small">Formula: <b>${esc(eqPretty(f))}</b> · ${f.builtIn ? 'Built-in' : 'Built by me'}</div>
      ${f.note ? `<div class="small">${esc(f.note)}</div>` : ''}
      <div class="card tint" style="padding:10px 12px"><div class="label">FINDING</div><div style="font-weight:800;font-size:17px">${esc(target)}${tv && tv.label ? ' · ' + esc(tv.label) : ''}</div></div>
      ${inputs}
      <div id="calc-result">${resultHtml(f)}</div>
      <div class="grid2"><button class="btn" data-act="solve-for" data-id="${esc(f.id)}">Solve for…</button><button class="btn" data-act="precision">Precision: ${sig()}</button></div>
      <button class="btn main block" data-act="save-calc" data-id="${esc(f.id)}">Save to a job</button>
      ${SAFETY}`;
  }
  function resultHtml(f) {
    const cs = calcState(f);
    const tv = f.vars.find(v => v.sym === cs.target);
    const r = C.compute(f, cs.target, cs.inputs, cs.out[cs.target] || tv.unit, sig());
    ui.last = { fid: f.id, r };
    if (r.status === 'missing') return `<div class="card"><div class="label">ANSWER</div><div style="font-size:16px">Type ${esc(listWords(r.missing))} to see the answer.</div></div>`;
    if (r.status === 'error') return `<div class="card bad" role="alert"><b>Can't work this out yet.</b><div>${esc(r.message)}</div></div>`;
    const a = r.answer;
    const outSel = f.mode === 'si' && tv.dim && tv.dim !== 'none' && U.dim(tv.dim).units.length > 1
      ? `<div class="in-row" style="margin-top:8px;align-items:center"><label class="small" for="outu" style="flex:none">Show answer in</label>${unitSelect(tv, a.unit, 'fout', 'outu')}</div>` : '';
    const alts = a.alts.length ? `<div class="small" style="color:var(--green)">Also ${a.alts.map(x => esc(wu(x.value, x.unit))).join(' · ')}</div>` : '';
    return `<div class="card answer" aria-live="polite"><div class="label" style="color:var(--green)">ANSWER</div>
        <div class="big-answer mono">${esc(a.sym)} = ${esc(wu(a.value, a.unit))}</div>${alts}${outSel}</div>
      <div class="card"><div class="label">STEPS</div><div class="steps">${r.steps.map(stepHtml).join('')}</div>
        <div class="small" style="margin-top:6px">Steps are rounded to ${sig()} significant figures for display. The answer uses full precision.</div></div>`;
  }
  function stepHtml(s) {
    return `<div class="step"><div class="k">${esc(s.k)}</div>${s.lines ? s.lines.map(l => `<div class="v mono">${esc(l)}</div>`).join('') : `<div class="v mono">${esc(s.text)}</div>`}</div>`;
  }
  function listWords(arr) { return arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]; }

  function screenResistor(f) {
    const cs = st().calc[f.id] || (st().calc[f.id] = { bands: [4, 7, 2, 10] });
    const RC = D.resistorColors;
    const opts = (allowed, sel) => allowed.map(i => `<option value="${i}" ${i === sel ? 'selected' : ''}>${RC[i].c}</option>`).join('');
    const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], mults = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], tols = [1, 2, 5, 6, 7, 8, 10, 11];
    const b = cs.bands;
    const r = C.resistor(b[0], b[1], b[2], b[3]);
    ui.last = { fid: f.id, resistor: r, bands: b.slice() };
    const sel = (i, label, allowed) => `<label class="field" for="rb${i}"><span><span class="swatch" style="background:${RC[b[i]].hex}"></span>${label}</span>
      <select id="rb${i}" class="input" data-in="band" data-i="${i}">${opts(allowed, b[i])}</select></label>`;
    return header(f.name, { back: '#/formulas' }) + `<div class="small">${esc(f.note)}</div>
      <div class="res-bands" aria-hidden="true"><div class="res-body">${b.map(i => `<span style="background:${RC[i].hex}"></span>`).join('')}</div></div>
      <div class="grid2">${sel(0, 'Band 1 (digit)', digits)}${sel(1, 'Band 2 (digit)', digits)}${sel(2, 'Band 3 (multiplier)', mults)}${sel(3, 'Band 4 (tolerance)', tols)}</div>
      <div class="card answer"><div class="label" style="color:var(--green)">ANSWER</div><div class="big-answer">${esc(r.text)} <span class="alt">±${r.tol}%</span></div></div>
      <div class="card"><div class="label">STEPS</div><div class="steps">${r.steps.map(s => `<div class="step"><div class="v">${esc(s)}</div></div>`).join('')}</div></div>
      <button class="btn main block" data-act="save-calc" data-id="${esc(f.id)}">Save to a job</button>${SAFETY}`;
  }

  /* ----- Unit converter ----- */
  function convState(c) {
    const cv = st().conv;
    if (!cv.units[c.id]) cv.units[c.id] = { from: c.from, to: c.to };
    const u = cv.units[c.id];
    if (c.dim !== 'custom') {
      if (!U.unit(c.dim, u.from) && c.dim !== 'wire') u.from = c.from;
      if (!U.unit(c.dim, u.to) && c.dim !== 'wire') u.to = c.to;
    } else {
      if (![c.from, c.to].includes(u.from)) u.from = c.from;
      if (![c.from, c.to].includes(u.to)) u.to = c.to;
    }
    return u;
  }
  function screenConvert(id) {
    const list = allConverters();
    if (!list.length) return header('Unit converter', { back: '#/tools' }) + '<p class="empty">All converters are hidden. Bring them back in Settings → Hidden items.</p>';
    let c = id ? getConverter(id) : null;
    if (!c) c = list.find(x => x.id === st().conv.cat) || list.find(x => x.id === 'b:' + st().conv.cat) || list[0];
    st().conv.cat = c.id;
    const u = convState(c);
    const units = c.dim === 'custom' ? [c.from, c.to] : U.dim(c.dim).units.map(x => x.s);
    const sel = (which, cur) => `<select class="input" data-in="cunit" data-which="${which}" aria-label="${which === 'from' ? 'From' : 'To'} unit">${units.map(s => `<option value="${esc(s)}" ${s === cur ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>`;
    const favs = st().conv.favorites;
    const isFav = favs.some(x => x.cat === c.id && x.from === u.from && x.to === u.to);
    const awgPad = c.dim === 'wire' && u.from === 'AWG';
    const AWG = ['24', '22', '20', '18', '16', '14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0', '2/0', '3/0', '4/0'];
    const keypad = awgPad
      ? `<div class="awg" role="group" aria-label="Wire size">${AWG.map(a => `<button class="key ${st().conv.text === a ? 'soft' : ''}" data-act="awg" data-v="${a}">${a}</button>`).join('')}</div>`
      : `<div class="keypad" role="group" aria-label="Keypad">${['7', '8', '9', '⌫', '4', '5', '6', 'C', '1', '2', '3', '±', '0', '.', '⇅'].map(k => {
        const span = k === '0' ? ' style="grid-column:span 2"' : '';
        const soft = /[⌫C±⇅]/.test(k) ? ' soft' : '';
        const lab = { '⌫': 'Delete last digit', 'C': 'Clear', '±': 'Plus or minus', '⇅': 'Swap units' }[k];
        return `<button class="key${soft}" data-act="key" data-k="${k}"${span}${lab ? ` aria-label="${lab}"` : ''}>${k}</button>`;
      }).join('')}</div>`;
    return header('Unit converter', { back: '#/tools' }) + `
      ${favs.length ? `<div class="chips" role="group" aria-label="Favorite pairs">${favs.map((x, i) => { const cc = getConverter(x.cat); return cc ? `<button class="chip ${x.cat === c.id && x.from === u.from && x.to === u.to ? 'on' : ''}" data-act="fav-go" data-i="${i}">★ ${esc(x.from)} → ${esc(x.to)}</button>` : ''; }).join('')}</div>` : ''}
      <div class="chips" role="group" aria-label="What to convert">${list.map(x => `<button class="chip ${x.id === c.id ? 'on' : ''}" data-act="conv-cat" data-id="${esc(x.id)}" aria-pressed="${x.id === c.id}">${esc(x.name)}</button>`).join('')}
        <button class="chip" data-act="conv-manage">Edit list</button></div>
      <div class="conv-box"><div class="in-row" style="align-items:center"><span class="label" style="flex:1">FROM</span>${sel('from', u.from)}</div>
        <div class="conv-val mono" id="conv-from" aria-live="polite">${esc(st().conv.text || '0')}</div></div>
      <div class="row"><button class="btn" data-act="swap">${icon('swap', 20)} Swap</button><button class="btn" data-act="fav" aria-pressed="${isFav}">${isFav ? '★ Favorite' : '☆ Add to favorites'}</button></div>
      <div class="conv-box"><div class="in-row" style="align-items:center"><span class="label" style="flex:1">TO</span>${sel('to', u.to)}</div>
        <div id="conv-out">${convOut(c).to}</div></div>
      ${keypad}
      <div id="conv-steps">${convOut(c).steps}</div>
      ${c.dim === 'wire' && u.from !== 'AWG' ? '<p class="small">Type a size, then pick the units above.</p>' : ''}
      <a class="btn line" href="#/make?t=conversion">Make my own conversion</a>${SAFETY}`;
  }
  function convValue(c, u, text) {
    if (c.dim === 'wire' && u.from === 'AWG') return U.awgNumber(text);
    const x = C.parseInput(text);
    return x;
  }
  function convOut(c) {
    const u = convState(c);
    const text = st().conv.text;
    let x;
    const none = { to: '<div class="conv-val to mono">—</div>', steps: '' };
    try { x = convValue(c, u, text); } catch (e) { return none; }
    if (x === null || x === undefined || text === '' || text === '-') return none;
    let value, steps;
    if (c.dim === 'custom') {
      const r = c.rec, fac = Number(r.factor), off = Number(r.offset || 0);
      if (u.from === u.to) { value = x; steps = ['Same unit']; }
      else if (u.from === r.from) { value = x * fac + off; steps = [`${r.to} = ${r.from} × ${r.factor}${off ? ' + ' + r.offset : ''}`, `${fmt(x)} × ${r.factor}${off ? ' + ' + r.offset : ''} = ${wu(value, r.to)}`]; }
      else { value = (x - off) / fac; steps = [`${r.from} = (${r.to}${off ? ' − ' + r.offset : ''}) ÷ ${r.factor}`, `(${fmt(x)}${off ? ' − ' + r.offset : ''}) ÷ ${r.factor} = ${wu(value, r.from)}`]; }
    } else if (u.from === u.to) { value = x; steps = ['Same unit, nothing to change.']; }
    else {
      const res = C.convertSteps(c.dim, u.from, u.to, x, sig());
      value = res.value; steps = res.steps;
    }
    if (!isFinite(value)) return none;
    const shown = c.dim === 'wire' && u.to === 'AWG' ? `${fmt(value, 3)} AWG <span class="small" style="color:inherit">(nearest ${esc(U.nearestAwg(value))})</span>` : esc(wu(value, u.to));
    return { to: `<div class="conv-val to mono" aria-live="polite">${shown}</div>`,
      steps: `<div class="card"><div class="label">STEPS</div><div class="steps">${steps.map(s => `<div class="step"><div class="v mono">${esc(s)}</div></div>`).join('')}</div></div>` };
  }
  function refreshConv() {
    const c = getConverter(st().conv.cat); if (!c) return render();
    const from = $('#conv-from'); if (from) from.textContent = st().conv.text || '0';
    const o = convOut(c);
    const out = $('#conv-out'); if (out) out.innerHTML = o.to;
    const stp = $('#conv-steps'); if (stp) stp.innerHTML = o.steps;
    S.save();
  }
  function keyPress(k) {
    const cv = st().conv;
    let t = cv.text || '';
    if (t === '0' && /[0-9]/.test(k)) t = '';
    if (/^[0-9]$/.test(k)) t += k;
    else if (k === '.') { if (!t.includes('.')) t += (t === '' || t === '-' ? '0.' : '.'); }
    else if (k === '⌫' || k === 'Backspace') t = t.slice(0, -1);
    else if (k === 'C' || k === 'Escape') t = '';
    else if (k === '±' || k === '-') t = t.startsWith('-') ? t.slice(1) : '-' + t;
    else if (k === '⇅') return swapUnits();
    if (t.length > 18) return;
    cv.text = t;
    refreshConv();
  }
  function swapUnits() {
    const c = getConverter(st().conv.cat); const u = convState(c);
    // Put the current answer in as the new starting number
    const out = (() => { try { const x = convValue(c, u, st().conv.text); if (x === null) return null; return c.dim === 'custom' ? null : U.convert(c.dim, u.from, u.to, x); } catch (e) { return null; } })();
    [u.from, u.to] = [u.to, u.from];
    if (c.dim === 'wire' && u.from === 'AWG') st().conv.text = out !== null ? U.nearestAwg(out) : '10';
    else if (out !== null && isFinite(out)) st().conv.text = String(parseFloat(out.toPrecision(10)));
    S.save(); render();
  }

  /* ----- Spec tables ----- */
  function screenTables() {
    const list = allTables();
    const groups = {};
    list.forEach(t => { (groups[t.cat || 'Other'] = groups[t.cat || 'Other'] || []).push(t); });
    const pins = st().pinned.tables;
    return header('Specs and tables', { back: '#/tools' }) + `
      <p class="small">Every table says where its numbers come from. Numbers marked <span class="typ">typical</span> are not from a standard.</p>
      ${list.length ? Object.keys(groups).map(g => `<h2>${esc(g)}</h2><div class="list">${groups[g].map(t => `<div class="item"><a class="main-tap" href="#/table/${esc(t.id)}">
        <div class="name">${pins.includes(t.id) ? '<span class="pin">PINNED · </span>' : ''}${esc(t.name)}</div><div class="sub">${t.rows.length} rows${t.builtIn ? '' : ' · Made by me'}</div></a>
        <button class="more" data-act="menu" data-kind="tables" data-id="${esc(t.id)}" aria-label="More for ${esc(t.name)}">⋯</button></div>`).join('')}</div>`).join('')
        : '<p class="empty">No tables yet. Tap Add table.</p>'}
      <a class="btn main block" href="#/make?t=table">Add table</a>${SAFETY}`;
  }
  function screenTable(id, query) {
    const t = getTable(id);
    if (!t) return notFound('That table is not here anymore.');
    if (query && ui.tq[id] === undefined) ui.tq[id] = query;
    const q = ui.tq[id] || '';
    const filterVals = t.filterCol != null ? Array.from(new Set(t.rows.map(r => String(r[t.filterCol])))) : [];
    const fsel = ui.tf[id] || (filterVals.length ? filterVals[0] : null);
    return header(t.name, { back: '#/tables' }) + `
      <div class="card"><div class="label">SOURCE</div><div class="small" style="color:var(--text)">${esc(t.source || 'No source given.')}</div>
        ${t.typical ? `<div class="small" style="margin-top:6px"><span class="typ">typical</span> ${esc(t.typical)}</div>` : ''}</div>
      ${filterVals.length ? `<div class="chips" role="group" aria-label="Filter">${filterVals.map(v => `<button class="chip ${v === fsel ? 'on' : ''}" data-act="tfilter" data-id="${esc(id)}" data-v="${esc(v)}" aria-pressed="${v === fsel}">${esc(v)}</button>`).join('')}</div>` : ''}
      <label class="sr" for="tq">Search this table</label>
      <input id="tq" class="input search" type="search" placeholder="Search this table" value="${esc(q)}" data-in="tq" data-id="${esc(id)}" autocomplete="off">
      <div id="tbody">${tableHtml(t, q, fsel)}</div>${SAFETY}`;
  }
  function tableHtml(t, q, fsel) {
    const words = (q || '').toLowerCase().split(/\s+/).filter(Boolean);
    const cols = t.columns.map((c, i) => i).filter(i => i !== t.filterCol || t.filterCol == null);
    const rows = t.rows.filter(r => (fsel == null || t.filterCol == null || String(r[t.filterCol]) === fsel) && words.every(w => r.join(' ').toLowerCase().includes(w)));
    if (!rows.length) return '<p class="empty">No rows match. Try another word.</p>';
    const cell = v => typeof v === 'number' ? esc(v.toLocaleString('en-US', { maximumFractionDigits: 4 })) : esc(v);
    return `<div class="table-wrap"><table class="spec"><thead><tr>${cols.map(i => `<th scope="col">${esc(t.columns[i].label)}${t.columns[i].typical ? '<br><span class="typ">typical</span>' : ''}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${cols.map((i, k) => k === 0 ? `<th scope="row">${cell(r[i])}</th>` : `<td class="mono">${cell(r[i] == null ? '' : r[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="small">${rows.length} row${rows.length > 1 ? 's' : ''}. Scroll sideways for more columns.</p>`;
  }

  /* ----- Make my own ----- */
  function blankDraft(type) {
    if (type === 'conversion') return { type, name: '', from: '', to: '', factor: '', offset: '' };
    if (type === 'table') return { type, name: '', source: '', typical: false, columns: '', rows: '' };
    if (type === 'checklist') return { type, name: '', items: '' };
    if (type === 'remtype') return { type, name: '', desc: '', repeatOn: '1', every: '1', unit: 'years', from: 'done' };
    return { type: 'formula', name: '', cat: 'mine', eq: '', vars: [{ sym: '', unit: '' }, { sym: '', unit: '' }], result: { sym: '', unit: '' }, mode: null };
  }
  function draftKey(route) {
    if (route.id) return 'edit-' + route.id;
    if (route.from) return 'from-' + route.from;
    return 'new-' + (route.type || 'formula');
  }
  function getDraft(route) {
    const key = draftKey(route);
    const dr = st().drafts;
    if (!dr[key]) {
      if (route.id) {
        const own = findOwn(route.id);
        if (!own) return null;
        const r = JSON.parse(JSON.stringify(own.rec));
        if (own.kind === 'formulas') dr[key] = Object.assign(blankDraft('formula'), r, { vars: r.vars.length ? r.vars : [{ sym: '', unit: '' }] });
        else if (own.kind === 'conversions') dr[key] = Object.assign(blankDraft('conversion'), r, { factor: String(r.factor), offset: r.offset ? String(r.offset) : '' });
        else if (own.kind === 'checklists') dr[key] = Object.assign(blankDraft('checklist'), r, { items: r.items.join('\n') });
        else if (own.kind === 'reminderTypes') dr[key] = remTypeDraft(r);
        else dr[key] = Object.assign(blankDraft('table'), r, { columns: r.columns.join(', '), rows: r.rows.map(x => x.join(', ')).join('\n') });
      } else if (route.from) {
        if (route.from.startsWith('b:') && D.formulas.some(f => 'b:' + f.id === route.from)) dr[key] = Object.assign(blankDraft('formula'), builtinToOwn(route.from), { replaces: route.from });
        else if (D.tables.some(t => 'b:' + t.id === route.from)) {
          const r = builtinTableToOwn(route.from);
          dr[key] = Object.assign(blankDraft('table'), r, { replaces: route.from, columns: r.columns.join(', '), rows: r.rows.map(x => x.join(', ')).join('\n') });
        } else if (D.checklists.some(c => 'b:' + c.id === route.from)) {
          const c = D.checklists.find(x => 'b:' + x.id === route.from);
          dr[key] = Object.assign(blankDraft('checklist'), { name: c.name, items: c.items.join('\n'), replaces: route.from });
        } else if ((D.reminderTypes || []).some(t => 'b:' + t.id === route.from)) {
          dr[key] = Object.assign(remTypeDraft(D.reminderTypes.find(t => 'b:' + t.id === route.from)), { id: undefined, replaces: route.from });
        } else return null;
      } else dr[key] = blankDraft(route.type || 'formula');
    }
    return dr[key];
  }
  function findOwn(id) {
    for (const kind of ['formulas', 'conversions', 'tables', 'checklists', 'reminderTypes']) {
      const list = st().own[kind]; const i = list.findIndex(r => r.id === id);
      if (i >= 0) return { kind, rec: list[i], index: i };
    }
    return null;
  }

  function screenMake(route) {
    const dr = getDraft(route);
    if (!dr) return notFound('That item is not here anymore.');
    const editing = !!(route.id || route.from);
    const typeChips = editing ? '' : `<div class="chips" role="group" aria-label="What to make">${[['formula', 'Formula'], ['conversion', 'Conversion'], ['table', 'Spec table'], ['checklist', 'Checklist'], ['remtype', 'Reminder type']].map(([t, l]) =>
      `<button class="chip ${dr.type === t ? 'on' : ''}" data-act="mk-type" data-t="${t}" aria-pressed="${dr.type === t}">${l}</button>`).join('')}</div>`;
    let body = '';
    if (dr.type === 'formula') body = makeFormulaForm(dr);
    else if (dr.type === 'conversion') body = makeConversionForm(dr);
    else if (dr.type === 'checklist') body = makeChecklistForm(dr);
    else if (dr.type === 'remtype') body = makeRemTypeForm(dr);
    else body = makeTableForm(dr);
    return header(editing ? 'Edit' : 'Make my own', { back: '#/tools' }) + typeChips +
      (route.from ? '<div class="card tint small" style="color:var(--text)">This is a built-in item. Your changes are saved as your own copy, and the original goes to Hidden items, where you can bring it back.</div>' : '') +
      body +
      '<p class="small">Everything you type here is saved as you go.</p>';
  }
  function remTypeDraft(r) {
    return Object.assign(blankDraft('remtype'), { id: r.id, name: r.name, desc: r.desc || '', repeatOn: r.repeat ? '1' : '',
      every: String(r.repeat ? r.repeat.every : 1), unit: r.repeat ? r.repeat.unit : 'years', from: r.repeat && r.repeat.from === 'due' ? 'due' : 'done' });
  }
  function makeRemTypeForm(dr) {
    const sel = (f, opts) => `<select class="input" data-in="mk" data-f="${f}">${opts.map(([v, l]) => `<option value="${v}" ${String(dr[f]) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    return `${fld('Name', 'name', dr.name, 'e.g. Torque wrench calibration')}
      ${fld('Description', 'desc', dr.desc, 'Details (optional)')}
      <label class="field">Repeat${sel('repeatOn', [['', 'Never'], ['1', 'Every…']])}</label>
      <div class="rep-row"><span style="flex:none">Every</span><input class="input mono" type="number" min="1" step="1" inputmode="numeric" aria-label="How many" data-in="mk" data-f="every" value="${esc(dr.every)}" style="width:72px;flex:none;text-align:center">
        ${sel('unit', [['days', 'days'], ['weeks', 'weeks'], ['months', 'months'], ['years', 'years']])}</div>
      <label class="field">Count the next one from${sel('from', [['done', 'The day I complete it'], ['due', 'The due date']])}</label>
      <div id="mk-check">${remTypeCheckHtml(dr)}</div>`;
  }
  function remTypeCheck(dr) {
    const errs = [];
    if (!String(dr.name).trim()) errs.push('Give it a name.');
    const n = Number(dr.every);
    if (dr.repeatOn && !(Number.isInteger(n) && n >= 1)) errs.push('"Every" needs a whole number, 1 or more.');
    return errs;
  }
  function remTypeCheckHtml(dr) {
    if (!dr.name && !dr.desc) return `<button class="btn main block" disabled>Build my reminder type</button>`;
    const errs = remTypeCheck(dr);
    const rep = dr.repeatOn ? 'every ' + (Number(dr.every) > 1 ? dr.every + ' ' + dr.unit : String(dr.unit).replace(/s$/, '')) + ', counted from ' + (dr.from === 'due' ? 'the due date' : 'the day you complete it') : 'does not repeat';
    return (errs.length ? `<div class="card bad"><ul class="msg-list">${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`
      : `<div class="card answer check-ok">Checked: ${esc(dr.name.trim())}, ${esc(rep)}.</div>`) +
      `<button class="btn main block" data-act="mk-build" ${errs.length ? 'disabled' : ''}>Build my reminder type</button>`;
  }
  const fld = (label, f, val, ph, hint, extra) => `<label class="field">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}<input class="input" data-in="mk" data-f="${f}" value="${esc(val)}" placeholder="${esc(ph || '')}" autocomplete="off" ${extra || ''}></label>`;

  function makeFormulaForm(dr) {
    const cats = [['mine', 'My own']].concat(D.categories.map(c => [c.id, c.name]));
    return `${fld('Name', 'name', dr.name, 'e.g. Electrical power')}
      <div class="label">VARIABLES (what you type in)</div>
      ${dr.vars.map((v, i) => `<div class="var-row">
        <label class="field">Variable ${i + 1}<input class="input" data-in="mkvar" data-i="${i}" data-f="sym" value="${esc(v.sym)}" placeholder="name, e.g. V" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
        <label class="field">Unit<input class="input" data-in="mkvar" data-i="${i}" data-f="unit" value="${esc(v.unit)}" placeholder="e.g. volts" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        <button class="btn line" data-act="mk-delvar" data-i="${i}" aria-label="Remove variable ${i + 1}">✕</button></div>`).join('')}
      <button class="btn" data-act="mk-addvar">Add variable</button>
      <div class="grid2">
        <label class="field">Result name<input class="input" data-in="mk" data-f="resSym" value="${esc(dr.result.sym)}" placeholder="e.g. P" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        <label class="field">Result unit<input class="input" data-in="mk" data-f="resUnit" value="${esc(dr.result.unit)}" placeholder="e.g. W" autocomplete="off" autocapitalize="off" spellcheck="false"></label></div>
      <label class="field" for="mk-eq">Equation</label>
      <input id="mk-eq" class="input mono" data-in="mk" data-f="eq" value="${esc(dr.eq)}" placeholder="P = V × I" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
      <div class="sym-keys" role="group" aria-label="Insert a math sign">${[['×', '×'], ['÷', '÷'], ['^', '^'], ['(', '('], [')', ')'], ['√', 'sqrt('], ['π', 'pi'], ['−', '-'], ['+', '+'], ['=', ' = ']].map(([l, s]) => `<button data-act="ins" data-s="${esc(s)}" aria-label="Insert ${esc(l)}">${esc(l)}</button>`).join('')}</div>
      <label class="field">Group<select class="input" data-in="mk" data-f="cat">${cats.map(([id, n]) => `<option value="${id}" ${dr.cat === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <div id="mk-check">${makeCheckHtml(dr)}</div>
      <p class="small">Math only: + − × ÷ ^ ( ) sqrt sin cos tan ln log exp pi. sin, cos and tan use degrees.</p>`;
  }
  function draftRec(dr) {
    return { name: dr.name, eq: dr.eq, vars: dr.vars.filter(v => String(v.sym).trim()).map(v => ({ sym: String(v.sym).trim(), unit: String(v.unit || '').trim(), label: v.label || '' })),
      result: { sym: String(dr.result.sym || '').trim(), unit: String(dr.result.unit || '').trim() } };
  }
  function makeChecklistForm(dr) {
    return `${fld('Name', 'name', dr.name, 'e.g. Pump start-up')}
      <label class="field">Items <span class="hint">one per line</span><textarea class="input" data-in="mk" data-f="items" placeholder="Valves open&#10;Guards on&#10;Rotation checked">${esc(dr.items)}</textarea></label>
      <div id="mk-check">${checklistCheckHtml(dr)}</div>`;
  }
  const checklistItems = dr => String(dr.items || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  function checklistCheckHtml(dr) {
    if (!dr.name && !dr.items) return `<button class="btn main block" disabled>Build my checklist</button>`;
    const errs = [];
    if (!String(dr.name).trim()) errs.push('Give it a name.');
    const n = checklistItems(dr).length;
    if (!n) errs.push('Add at least one item, one per line.');
    return (errs.length ? `<div class="card bad"><ul class="msg-list">${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`
      : `<div class="card answer check-ok">Checked: ${n} item${n > 1 ? 's' : ''}. You can add it to any job.</div>`) +
      `<button class="btn main block" data-act="mk-build" ${errs.length ? 'disabled' : ''}>Build my checklist</button>`;
  }
  function makeCheckHtml(dr) {
    if (dr.type === 'checklist') return checklistCheckHtml(dr);
    if (dr.type === 'remtype') return remTypeCheckHtml(dr);
    if (dr.type === 'conversion') return conversionCheckHtml(dr);
    if (dr.type === 'table') return tableCheckHtml(dr);
    const rec = draftRec(dr);
    if (!rec.name.trim() && !rec.eq.trim()) return `<button class="btn main block" disabled>Build my calculator</button>`;
    const ck = C.checkOwn(rec);
    let html = '';
    if (ck.errors.length) {
      html += `<div class="card bad"><ul class="msg-list">${ck.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul>${ck.missingVars.length ? `<button class="btn line" style="margin-top:8px" data-act="mk-addmissing">Add ${esc(listWords(ck.missingVars))}</button>` : ''}</div>`;
    } else {
      const good = [];
      good.push('all variables are used');
      if (ck.allKnown && ck.dimsOk) good.push('units match');
      good.push('no divide by zero');
      html += `<div class="card answer check-ok">Checked: ${good.join(', ')}.</div>`;
    }
    if (ck.warnings.length) html += `<div class="card"><ul class="msg-list">${ck.warnings.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
    if (ck.notes.length) html += `<div class="card small" style="color:var(--text)">${ck.notes.map(esc).join('<br>')}</div>`;
    let ready = ck.ok;
    if (ck.ok && ck.scaleDiffers) {
      ready = !!dr.mode;
      html += `<div class="card"><div style="font-weight:700">With these units, converting to SI first gives a different answer than using your numbers as typed.</div>
        <div class="small" style="margin:4px 0 8px">That's normal when an equation has its own conversion number built in, like hp = T × rpm ÷ 5252. Which is it?</div>
        <label class="radio"><input type="radio" name="mkmode" data-in="mkmode" value="raw" ${dr.mode === 'raw' ? 'checked' : ''}><span><b>Use my numbers as typed.</b> My equation already has its conversion numbers.</span></label>
        <label class="radio" style="margin-top:8px"><input type="radio" name="mkmode" data-in="mkmode" value="si" ${dr.mode === 'si' ? 'checked' : ''}><span><b>Convert units for me.</b> The equation is a plain physics formula.</span></label></div>`;
    }
    html += `<button class="btn main block" data-act="mk-build" ${ready ? '' : 'disabled'}>Build my calculator</button>`;
    return html;
  }

  function makeConversionForm(dr) {
    return `${fld('Name', 'name', dr.name, 'e.g. Bags of concrete')}
      <div class="grid2">${fld('From unit', 'from', dr.from, 'e.g. ft³')}${fld('To unit', 'to', dr.to, 'e.g. bags')}</div>
      ${fld('How many "to" in one "from"', 'factor', dr.factor, 'e.g. 0.6', '', 'inputmode="decimal"')}
      <details ${dr.offset ? 'open' : ''}><summary class="btn line" style="list-style:none">More</summary>
        <div style="margin-top:8px">${fld('Add after multiplying (offset)', 'offset', dr.offset, '0', 'Only for scales like °F = °C × 1.8 + 32', 'inputmode="decimal"')}</div></details>
      <div id="mk-check">${conversionCheckHtml(dr)}</div>`;
  }
  function conversionCheck(dr) {
    const errs = [];
    if (!String(dr.name).trim()) errs.push('Give it a name.');
    if (!String(dr.from).trim()) errs.push('Type the "from" unit.');
    if (!String(dr.to).trim()) errs.push('Type the "to" unit.');
    if (String(dr.from).trim() && String(dr.from).trim() === String(dr.to).trim()) errs.push('The two units need different names.');
    let f = null, o = 0;
    try { f = C.parseInput(dr.factor); } catch (e) { errs.push('The factor is not a number.'); }
    if (f === 0) errs.push('The factor can\'t be 0 (it would divide by zero going back).');
    else if (f === null && !errs.some(e => e.includes('factor'))) errs.push('Type how many "to" are in one "from".');
    try { o = C.parseInput(dr.offset) || 0; } catch (e) { errs.push('The offset is not a number.'); }
    return { errs, f, o };
  }
  function conversionCheckHtml(dr) {
    if (!dr.name && !dr.from && !dr.to && !dr.factor) return `<button class="btn main block" disabled>Build my conversion</button>`;
    const { errs, f, o } = conversionCheck(dr);
    const msg = errs.length ? `<div class="card bad"><ul class="msg-list">${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`
      : `<div class="card answer check-ok">Checked: 1 ${esc(dr.from)} = ${esc(fmt(f + o, 6))} ${esc(dr.to)}${o ? ` (× ${esc(fmt(f, 6))} then + ${esc(fmt(o, 6))})` : ''}. It works both ways.</div>`;
    return msg + `<button class="btn main block" data-act="mk-build" ${errs.length ? 'disabled' : ''}>Build my conversion</button>`;
  }

  function makeTableForm(dr) {
    return `${fld('Name', 'name', dr.name, 'e.g. Shop hose sizes')}
      ${fld('Columns', 'columns', dr.columns, 'e.g. Size, OD (in), Max psi', 'commas between')}
      <label class="field">Rows <span class="hint">one row per line, commas between values</span><textarea class="input mono" data-in="mk" data-f="rows" placeholder="1/4, 0.50, 300">${esc(dr.rows)}</textarea></label>
      ${fld('Where the numbers come from', 'source', dr.source, 'e.g. Maker catalog, page 12', '', dr.typical ? 'disabled' : '')}
      <label class="radio"><input type="checkbox" data-in="mk-typ" ${dr.typical ? 'checked' : ''}><span>Not from a standard: mark every number <b>typical</b></span></label>
      <div id="mk-check">${tableCheckHtml(dr)}</div>`;
  }
  function parseTable(dr) {
    const cols = String(dr.columns || '').split(',').map(s => s.trim()).filter(Boolean);
    const rows = String(dr.rows || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => l.split(',').map(s => s.trim()));
    return { cols, rows };
  }
  function tableCheck(dr) {
    const { cols, rows } = parseTable(dr);
    const errs = [], warns = [];
    if (!String(dr.name).trim()) errs.push('Give it a name.');
    if (!cols.length) errs.push('Add at least one column name.');
    if (!dr.typical && !String(dr.source).trim()) errs.push('Say where the numbers come from, or tick "Not from a standard".');
    rows.forEach((r, i) => { if (cols.length && r.length !== cols.length) warns.push(`Row ${i + 1} has ${r.length} value${r.length > 1 ? 's' : ''} but there ${cols.length > 1 ? 'are' : 'is'} ${cols.length} column${cols.length > 1 ? 's' : ''}.`); });
    return { cols, rows, errs, warns };
  }
  function tableCheckHtml(dr) {
    if (!dr.name && !dr.columns && !dr.rows) return `<button class="btn main block" disabled>Build my table</button>`;
    const { cols, rows, errs, warns } = tableCheck(dr);
    let h = errs.length ? `<div class="card bad"><ul class="msg-list">${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`
      : `<div class="card answer check-ok">Checked: ${cols.length} column${cols.length > 1 ? 's' : ''}, ${rows.length} row${rows.length === 1 ? '' : 's'}.</div>`;
    if (warns.length) h += `<div class="card"><ul class="msg-list">${warns.slice(0, 5).map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
    return h + `<button class="btn main block" data-act="mk-build" ${errs.length ? 'disabled' : ''}>Build my table</button>`;
  }

  function buildFromDraft(route) {
    const key = draftKey(route);
    const dr = st().drafts[key];
    if (!dr) return;
    const existing = route.id ? findOwn(route.id) : null;
    const id = existing ? existing.rec.id : 'o:' + S.uid();
    let rec, kind, dest;
    if (dr.type === 'formula') {
      const r = draftRec(dr);
      const ck = C.checkOwn(r);
      if (!ck.ok) return;
      const parsed = M.parse(C.fullEquation(r));
      r.result.sym = M.strip(parsed.lhs).n;
      r.mode = ck.scaleDiffers ? (dr.mode || 'si') : (ck.allKnown && ck.dimsOk ? 'si' : 'raw');
      rec = Object.assign({ id, type: 'formula', cat: dr.cat || 'mine', note: dr.note || '' }, r);
      kind = 'formulas'; dest = '#/formula/' + id;
    } else if (dr.type === 'conversion') {
      const { errs, f, o } = conversionCheck(dr);
      if (errs.length) return;
      rec = { id, type: 'conversion', name: dr.name.trim(), from: dr.from.trim(), to: dr.to.trim(), factor: f, offset: o };
      kind = 'conversions'; dest = '#/convert/' + id;
    } else if (dr.type === 'checklist') {
      const items = checklistItems(dr);
      if (!String(dr.name).trim() || !items.length) return;
      rec = { id, type: 'checklist', name: dr.name.trim(), items };
      kind = 'checklists'; dest = '#/checklist/' + id;
    } else if (dr.type === 'remtype') {
      if (remTypeCheck(dr).length) return;
      rec = { id, type: 'remtype', name: dr.name.trim(), desc: String(dr.desc || '').trim(),
        repeat: dr.repeatOn ? { every: Number(dr.every), unit: dr.unit, from: dr.from === 'due' ? 'due' : 'done' } : null };
      kind = 'reminderTypes'; dest = '#/remtypes';
    } else {
      const { cols, rows, errs } = tableCheck(dr);
      if (errs.length) return;
      rec = { id, type: 'table', name: dr.name.trim(), source: dr.source.trim(), typical: !!dr.typical, columns: cols, rows };
      kind = 'tables'; dest = '#/table/' + id;
    }
    if (existing) st().own[kind][existing.index] = rec;
    else st().own[kind].push(rec);
    if (route.from) {
      const hk = kind;
      rec.replaces = route.from;
      // Put the copy where the original was, then hide the original
      const ids = listFor(hk).map(x => x.id).filter(x => x !== id);
      const pos = ids.indexOf(route.from);
      ids.splice(pos < 0 ? ids.length : pos, 0, id);
      st().order[hk] = ids;
      if (!st().hidden[hk].includes(route.from)) st().hidden[hk].push(route.from);
    }
    delete st().drafts[key];
    S.save();
    toast(route.from ? 'Saved as your own copy. The original is in Hidden items.' : existing ? 'Saved.' : 'Built. It is saved with the others.');
    if (dr.type === 'conversion') st().conv.cat = id;
    location.replace(dest);
  }

  /* ----- Saved calculations ----- */
  function screenSaved() {
    const list = st().saved.slice().reverse();
    return header('Saved calculations', { back: '#/tools' }) + `
      <p class="small">Each one keeps the formula, your numbers, the units, the steps and the answer.</p>
      ${list.length ? '<div class="list">' + list.map(savedItem).join('') + '</div>' : '<p class="empty">No saved calculations yet. Open a formula and tap Save to a job.</p>'}`;
  }
  function screenSavedOne(id) {
    const r = st().saved.find(x => x.id === id);
    if (!r) return notFound('That saved calculation is not here anymore.');
    const jn = r.jobId && ext.jobName ? ext.jobName(r.jobId) : '';
    return header(r.name, { back: '#/saved', sub: new Date(r.at).toLocaleString(SMWLOC(), { dateStyle: 'medium', timeStyle: 'short' }) }) + `
      <div class="small">Formula: <b>${esc(r.eq)}</b></div>
      <div class="card tint" style="display:flex;align-items:center;gap:8px;padding:8px 12px"><div style="flex:1"><div class="label">JOB</div><div style="font-weight:700">${jn ? `<a href="#/job/${esc(r.jobId)}">${esc(jn)}</a>` : 'Not in a job'}</div></div>
        <button class="btn line" data-act="saved-move" data-id="${esc(r.id)}">${jn ? 'Move' : 'Put in a job'}</button></div>
      ${r.inputs.length ? `<div class="card"><div class="label">NUMBERS ENTERED</div>${r.inputs.map(i => `<div class="step"><div class="v mono">${esc(i.sym)} = ${esc(i.text)} ${esc(i.unit || '')}${i.label ? ` <span class="small">(${esc(i.label)})</span>` : ''}</div></div>`).join('')}</div>` : ''}
      <div class="card answer"><div class="label" style="color:var(--green)">ANSWER</div><div class="big-answer mono">${esc(r.answer.sym)} = ${esc(r.answer.text || wu(r.answer.value, r.answer.unit, r.sig))}</div></div>
      <div class="card"><div class="label">STEPS</div><div class="steps">${r.steps.map(s => typeof s === 'string' ? `<div class="step"><div class="v">${esc(s)}</div></div>` : stepHtml(s)).join('')}</div></div>
      <a class="btn" href="#/formula/${esc(r.fid)}">Open the calculator</a>
      <button class="btn line" data-act="saved-del" data-id="${esc(r.id)}">Delete</button>`;
  }
  function saveCalcAsk(fid) {
    const f = getFormula(fid);
    if (!f || !ui.last || ui.last.fid !== fid) return;
    if (f.special !== 'resistor' && ui.last.r.status !== 'ok') { toast('Fill in the numbers first.'); return; }
    if (ext.pickJob) ext.pickJob({ title: 'Save to a job', allowNone: true }, jobId => saveCalc(fid, jobId));
    else saveCalc(fid, null);
  }
  function saveCalc(fid, jobId) {
    const f = getFormula(fid);
    if (!f || !ui.last || ui.last.fid !== fid) return;
    if (f.special === 'resistor') {
      const r = ui.last.resistor, RC = D.resistorColors;
      st().saved.push({ id: S.uid(), at: Date.now(), fid, jobId, name: f.name, eq: '4-band color code', sig: sig(),
        inputs: ui.last.bands.map((b, i) => ({ sym: 'Band ' + (i + 1), text: RC[b].c, unit: '' })),
        steps: r.steps, answer: { sym: 'R', value: r.ohms, unit: 'Ω', text: r.text + ' ±' + r.tol + '%' } });
    } else {
      const res = ui.last.r;
      if (res.status !== 'ok') { toast('Fill in the numbers first.'); return; }
      const cs = calcState(f);
      st().saved.push({ id: S.uid(), at: Date.now(), fid, jobId, name: f.name, eq: eqPretty(f), sig: sig(), target: cs.target,
        inputs: f.vars.filter(v => v.sym !== cs.target).map(v => ({ sym: v.sym, label: v.label, text: cs.inputs[v.sym].text, unit: f.mode === 'si' && v.dim ? cs.inputs[v.sym].unit : v.unit })),
        steps: res.steps, answer: { sym: res.answer.sym, value: res.answer.value, unit: res.answer.unit, alts: res.answer.alts } });
    }
    S.save();
    const saved = st().saved[st().saved.length - 1];
    const jn = jobId && ext.jobName ? ext.jobName(jobId) : '';
    if (jobId) st().lastJob = jobId;
    toast(jn ? 'Saved to ' + jn + '.' : 'Saved. Find it in Tools → Saved calculations.', () => { st().saved = st().saved.filter(x => x.id !== saved.id); });
  }

  /* ----- Hidden items, settings, later stages ----- */
  function screenHidden() {
    const h = st().hidden;
    const rows = [];
    h.formulas.forEach(id => { const f = getFormula(id); if (f) rows.push(['formulas', id, f.name, 'Formula']); });
    h.tables.forEach(id => { const t = getTable(id); if (t) rows.push(['tables', id, t.name, 'Table']); });
    h.converters.forEach(id => { const c = getConverter(id); if (c) rows.push(['converters', id, c.name, 'Converter']); });
    Object.keys(ext.kinds).forEach(k => (h[k] || []).forEach(id => { const it = ext.kinds[k].list(true).find(x => x.id === id); if (it) rows.push([k, id, it.name, ext.kinds[k].label]); }));
    return header('Hidden items', { back: '#/settings' }) + `
      <p class="small">Built-in items you hid. Bring any of them back with one tap.</p>
      ${rows.length ? '<div class="list">' + rows.map(([k, id, n, t]) => `<div class="item"><div class="main-tap"><div class="name">${esc(n)}</div><div class="sub">${t}</div></div>
        <button class="btn" style="margin-right:6px" data-act="unhide" data-kind="${k}" data-id="${esc(id)}">Bring back</button></div>`).join('') + '</div>'
        : '<p class="empty">Nothing is hidden.</p>'}`;
  }
  function screenSettings() {
    const s = st().settings;
    const hiddenCount = Object.values(st().hidden).reduce((n, a) => n + a.length, 0);
    const themes = [['auto', 'Match my phone'], ['light', 'Light'], ['dark', 'Dark']];
    const lang = window.SMWi18n ? SMWi18n.lang : 'en';
    return header('Settings', { back: '#/today' }) + `
      <div class="label">LANGUAGE</div>
      <div class="chips" role="group" aria-label="Language"><button class="chip ${lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en" aria-pressed="${lang === 'en'}" translate="no">English</button><button class="chip ${lang === 'es' ? 'on' : ''}" data-act="lang" data-v="es" aria-pressed="${lang === 'es'}" translate="no">Español</button></div>
      <div class="label">PRECISION (significant figures)</div>
      <div class="chips" role="group" aria-label="Precision">${[2, 3, 4, 5, 6, 8].map(n => `<button class="chip ${s.sig === n ? 'on' : ''}" data-act="set-sig" data-n="${n}" aria-pressed="${s.sig === n}">${n}</button>`).join('')}</div>
      <p class="small">Answers never round in the middle of a calculation. This only changes how many figures are shown.</p>
      <div class="label">LOOK</div>
      <div class="chips" role="group" aria-label="Light or dark">${themes.map(([v, l]) => `<button class="chip ${s.theme === v ? 'on' : ''}" data-act="set-theme" data-v="${v}" aria-pressed="${s.theme === v}">${l}</button>`).join('')}</div>
      <a class="btn line" href="#/hidden">Hidden items${hiddenCount ? ' (' + hiddenCount + ')' : ''}</a>
      ${ext.settingsExtra ? ext.settingsExtra() : ''}
      <div class="card"><div class="label">YOUR DATA</div><p class="small" style="color:var(--text)">Everything stays on this device. Nothing is sent anywhere.${S.ok() ? '' : ' <b style="color:var(--red)">This browser is not letting the app save. Private browsing can do this.</b>'}</p>
        ${ext.dataCard ? ext.dataCard() : ''}</div>
      ${ext.installButton ? ext.installButton() : ''}
      ${SAFETY}`;
  }
  function screenSoon(title, stage, what) {
    return header(title) + `<div class="card tint"><div class="label">COMING IN STAGE ${stage}</div><div style="font-size:16px;margin-top:4px">${esc(what)}</div></div>
      <a class="btn" href="#/tools">Go to Tools</a>`;
  }
  function notFound(msg) { return header('Not found', { back: '#/tools' }) + `<p class="empty">${esc(msg)}</p>`; }

  /* =================== ROUTER =================== */
  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const parts = path.split('/').map(decodeURIComponent);
    const q = new URLSearchParams(qs || '');
    return { name: parts[0] || 'today', a: parts[1], b: parts[2], q };
  }
  function makeRoute(r) {
    if (r.a && r.a !== 'from') return { id: r.a };
    if (r.q.get('from')) return { from: r.q.get('from') };
    return { type: r.q.get('t') || st().drafts.lastType || 'formula' };
  }
  function render() {
    closeSheet();
    const r = parseRoute();
    let html, tab = 'tools';
    const xs = ext.screens[r.name];
    if (xs) { html = xs.render(r); tab = typeof xs.tab === 'function' ? xs.tab(r) : (xs.tab || 'tools'); }
    else switch (r.name) {
      case 'today': html = screenToday(); tab = 'today'; break;
      case 'tools': html = screenTools(); break;
      case 'formulas': html = screenFormulas(); break;
      case 'formula': html = screenFormula(r.a); break;
      case 'convert': html = screenConvert(r.a); break;
      case 'tables': html = screenTables(); break;
      case 'table': html = screenTable(r.a, r.q.get('q')); break;
      case 'make': html = screenMake(makeRoute(r)); break;
      case 'saved': html = r.a ? screenSavedOne(r.a) : screenSaved(); break;
      case 'hidden': html = screenHidden(); tab = 'today'; break;
      case 'settings': html = screenSettings(); tab = 'today'; break;
      case 'jobs': html = screenSoon('Jobs', 2, 'Jobs with a timer, tasks, checklists, photos with measurements, parts and every calculation you run.'); tab = 'jobs'; break;
      case 'calendar': html = screenSoon('Calendar', 3, 'Calendar and reminders for due dates, calibrations and inspections.'); tab = 'calendar'; break;
      case 'report': html = screenSoon('Report', 5, 'Pick what to include and make one PDF that shows your work.'); tab = 'report'; break;
      default: html = notFound('That page does not exist.');
    }
    const root = $('#app');
    const sameScreen = ui.lastHash === location.hash;
    const y = window.scrollY;
    root.innerHTML = `<main id="main">${html}</main><div id="timerbar"></div>${tabs(tab)}`;
    window.scrollTo(0, sameScreen ? y : 0);
    ui.lastHash = location.hash;
    ext.afterRender.forEach(fn => { try { fn(r); } catch (e) { console.error(e); } });
    S.save();
  }

  /* =================== EVENTS =================== */
  const actions = {
    back: el => back(el.dataset.to),
    lang: el => setLang(el.dataset.v),
    'close-sheet': () => closeSheet(),
    soon: el => toast('Coming in stage ' + el.dataset.stage + '.'),
    menu: el => itemMenu(el.dataset.kind, el.dataset.id),
    'm-edit': el => {
      closeSheet();
      const { kind, id } = el.dataset;
      if (ext.kinds[kind] && ext.kinds[kind].edit) return go(ext.kinds[kind].edit(id));
      if (kind === 'converters' && id.startsWith('b:')) return;
      go(id.startsWith('b:') ? '#/make?from=' + encodeURIComponent(id) : '#/make/' + encodeURIComponent(id));
    },
    'm-dup': el => { closeSheet(); duplicate(el.dataset.kind, el.dataset.id); render(); },
    'm-pin': el => {
      const { kind, id } = el.dataset; const p = st().pinned[kind];
      st().pinned[kind] = p.includes(id) ? p.filter(x => x !== id) : [id].concat(p);
      S.save(); closeSheet(); render();
    },
    'm-up': el => { move(el.dataset.kind, el.dataset.id, -1); render(); itemMenu(el.dataset.kind, el.dataset.id); },
    'm-down': el => { move(el.dataset.kind, el.dataset.id, 1); render(); itemMenu(el.dataset.kind, el.dataset.id); },
    'm-hide': el => { closeSheet(); hideItem(el.dataset.kind, el.dataset.id); render(); },
    'm-del': el => { closeSheet(); deleteOwn(el.dataset.kind === 'converters' ? 'conversions' : el.dataset.kind, el.dataset.id); render(); },
    unhide: el => { const { kind, id } = el.dataset; st().hidden[kind] = st().hidden[kind].filter(x => x !== id); S.save(); toast('Brought back.'); render(); },
    fcat: el => { ui.fcat = el.dataset.c; render(); },
    tfilter: el => { ui.tf[el.dataset.id] = el.dataset.v; render(); },
    'solve-for': el => {
      const f = getFormula(el.dataset.id); const cs = calcState(f);
      sheet('Solve for', f.vars.map(v => `<button class="btn ${v.sym === cs.target ? 'main' : 'line'} block" data-act="set-target" data-id="${esc(f.id)}" data-sym="${esc(v.sym)}">${esc(v.sym)}${v.label ? ' · ' + esc(v.label) : ''}</button>`).join(''));
    },
    'set-target': el => {
      const f = getFormula(el.dataset.id); const cs = calcState(f);
      // Keep the answer we had as an input when switching
      if (ui.last && ui.last.fid === f.id && ui.last.r.status === 'ok' && el.dataset.sym !== cs.target) {
        const a = ui.last.r.answer;
        cs.inputs[cs.target] = { text: String(parseFloat(a.value.toPrecision(10))), unit: a.unit };
      }
      cs.target = el.dataset.sym;
      if (cs.inputs[cs.target]) cs.out[cs.target] = cs.inputs[cs.target].unit;
      S.save(); render();
    },
    precision: () => sheet('Precision', `<p class="small">How many significant figures to show. The math always keeps full precision.</p>
      <div class="grid2">${[2, 3, 4, 5, 6, 8].map(n => `<button class="btn ${sig() === n ? 'main' : 'line'}" data-act="set-sig" data-n="${n}">${n}</button>`).join('')}</div>`),
    'set-sig': el => { st().settings.sig = parseInt(el.dataset.n, 10); S.save(); render(); },
    'set-theme': el => { st().settings.theme = el.dataset.v; S.save(); applyTheme(); render(); },
    pm: el => {
      const f = getFormula(parseRoute().a); const cs = calcState(f); const sym = el.dataset.sym;
      const t = String(cs.inputs[sym].text || '').trim();
      cs.inputs[sym].text = t.startsWith('-') || t.startsWith('−') ? t.slice(1) : '-' + t;
      const input = [...document.querySelectorAll('[data-in="fval"]')].find(i => i.dataset.sym === sym);
      if (input) input.value = cs.inputs[sym].text;
      refreshCalc(f);
    },
    'save-calc': el => saveCalcAsk(el.dataset.id),
    'saved-move': el => { const r = st().saved.find(x => x.id === el.dataset.id); if (r && ext.pickJob) ext.pickJob({ title: 'Put in a job', allowNone: true }, jobId => { r.jobId = jobId; S.save(); render(); }); },
    'saved-menu': el => sheet('Saved calculation', `<a class="btn line block" href="#/saved/${esc(el.dataset.id)}">Open</a><button class="btn line block" data-act="saved-del" data-id="${esc(el.dataset.id)}">Delete</button>`),
    'saved-del': el => {
      const i = st().saved.findIndex(x => x.id === el.dataset.id); if (i < 0) return;
      const [rec] = st().saved.splice(i, 1); S.save(); closeSheet();
      toast('Deleted: ' + rec.name + '.', () => st().saved.splice(i, 0, rec));
      if (parseRoute().name === 'saved' && parseRoute().a) go('#/saved'); else render();
    },
    key: el => keyPress(el.dataset.k),
    awg: el => { st().conv.text = el.dataset.v; S.save(); render(); },
    swap: () => swapUnits(),
    'conv-cat': el => { st().conv.cat = el.dataset.id; const c = getConverter(el.dataset.id); if (c && c.dim === 'wire') { const u = convState(c); if (u.from === 'AWG') { try { U.awgNumber(st().conv.text); } catch (e) { st().conv.text = '10'; } } } S.save(); go('#/convert/' + el.dataset.id); },
    'conv-manage': () => {
      const list = allConverters();
      sheet('Converters', '<p class="small">Tap ⋯ to hide, move or pin a converter.</p><div class="list">' + list.map(c => `<div class="item"><div class="main-tap"><div class="name">${esc(c.name)}</div></div><button class="more" data-act="menu" data-kind="converters" data-id="${esc(c.id)}" aria-label="More for ${esc(c.name)}">⋯</button></div>`).join('') + '</div>');
    },
    fav: () => {
      const c = getConverter(st().conv.cat); const u = convState(c); const favs = st().conv.favorites;
      const i = favs.findIndex(x => x.cat === c.id && x.from === u.from && x.to === u.to);
      if (i >= 0) { const [rm] = favs.splice(i, 1); toast('Removed from favorites.', () => favs.splice(i, 0, rm)); }
      else { favs.push({ cat: c.id, from: u.from, to: u.to }); toast('Added to favorites.'); }
      S.save(); render();
    },
    'fav-go': el => {
      const x = st().conv.favorites[parseInt(el.dataset.i, 10)]; if (!x) return;
      st().conv.cat = x.cat; st().conv.units[x.cat] = { from: x.from, to: x.to };
      const c = getConverter(x.cat);
      if (c && c.dim === 'wire' && x.from === 'AWG') { try { U.awgNumber(st().conv.text); } catch (e) { st().conv.text = '10'; } }
      S.save(); go('#/convert/' + x.cat);
    },
    'mk-type': el => { const t = el.dataset.t; st().drafts.lastType = t; S.save(); go('#/make?t=' + t); },
    'mk-addvar': () => { const dr = getDraft(makeRoute(parseRoute())); dr.vars.push({ sym: '', unit: '' }); S.save(); render(); focusLastVar(); },
    'mk-delvar': el => {
      const dr = getDraft(makeRoute(parseRoute())); const i = parseInt(el.dataset.i, 10);
      const [rm] = dr.vars.splice(i, 1); if (!dr.vars.length) dr.vars.push({ sym: '', unit: '' });
      S.save(); render();
      if (rm && rm.sym) toast('Removed ' + rm.sym + '.', () => { const d = getDraft(makeRoute(parseRoute())); d.vars.splice(i, 0, rm); });
    },
    'mk-addmissing': () => {
      const dr = getDraft(makeRoute(parseRoute()));
      const ck = C.checkOwn(draftRec(dr));
      ck.missingVars.forEach(s => {
        const empty = dr.vars.find(v => !String(v.sym).trim());
        if (empty) empty.sym = s; else dr.vars.push({ sym: s, unit: '' });
      });
      S.save(); render();
    },
    ins: el => {
      const input = $('#mk-eq'); if (!input) return;
      const s = el.dataset.s, a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? input.value.length;
      input.value = input.value.slice(0, a) + s + input.value.slice(b);
      input.focus(); input.setSelectionRange(a + s.length, a + s.length);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    },
    'mk-build': () => buildFromDraft(makeRoute(parseRoute()))
  };
  function focusLastVar() {
    const all = document.querySelectorAll('[data-in="mkvar"][data-f="sym"]');
    if (all.length) all[all.length - 1].focus();
  }
  function refreshCalc(f) {
    const box = $('#calc-result'); if (box) box.innerHTML = resultHtml(f);
    S.save();
  }

  const inputs = {
    'tools-q': el => { ui.toolsQ = el.value; $('#tools-body').innerHTML = toolsBody(); },
    fq: el => { ui.fq = el.value; $('#flist').innerHTML = formulaList(); },
    tq: el => { const id = el.dataset.id; ui.tq[id] = el.value; const t = getTable(id); const fv = t.filterCol != null ? (ui.tf[id] || String(t.rows[0][t.filterCol])) : null; $('#tbody').innerHTML = tableHtml(t, el.value, fv); },
    fval: el => { const f = getFormula(parseRoute().a); calcState(f).inputs[el.dataset.sym].text = el.value; refreshCalc(f); },
    funit: el => { const f = getFormula(parseRoute().a); calcState(f).inputs[el.dataset.sym].unit = el.value; refreshCalc(f); },
    fout: el => { const f = getFormula(parseRoute().a); const cs = calcState(f); cs.out[cs.target] = el.value; refreshCalc(f); const s = $('#outu'); if (s) s.focus(); },
    band: el => { const f = getFormula(parseRoute().a); st().calc[f.id].bands[parseInt(el.dataset.i, 10)] = parseInt(el.value, 10); S.save(); render(); },
    cunit: el => {
      const c = getConverter(st().conv.cat); const u = convState(c);
      const wasAwg = c.dim === 'wire' && u.from === 'AWG';
      u[el.dataset.which] = el.value;
      if (c.dim === 'wire' && el.dataset.which === 'from') {
        if (u.from === 'AWG') { try { U.awgNumber(st().conv.text); } catch (e) { st().conv.text = '10'; } }
        else if (wasAwg) st().conv.text = '';
      }
      S.save(); render();
    },
    mk: el => {
      const dr = getDraft(makeRoute(parseRoute())); const f = el.dataset.f;
      if (f === 'resSym') dr.result.sym = el.value; else if (f === 'resUnit') dr.result.unit = el.value; else dr[f] = el.value;
      if (f !== 'mode') dr.mode = dr.mode || null;
      S.save(); const box = $('#mk-check'); if (box) box.innerHTML = makeCheckHtml(dr);
    },
    mkvar: el => {
      const dr = getDraft(makeRoute(parseRoute())); dr.vars[parseInt(el.dataset.i, 10)][el.dataset.f] = el.value;
      S.save(); const box = $('#mk-check'); if (box) box.innerHTML = makeCheckHtml(dr);
    },
    mkmode: el => { const dr = getDraft(makeRoute(parseRoute())); dr.mode = el.value; S.save(); $('#mk-check').innerHTML = makeCheckHtml(dr); },
    'mk-typ': el => { const dr = getDraft(makeRoute(parseRoute())); dr.typical = el.checked; S.save(); render(); }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = actions[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el); }
  });
  function onInput(e) {
    const el = e.target.closest('[data-in]');
    if (!el) return;
    const k = el.dataset.in;
    // selects and checkboxes fire 'change'; text boxes fire 'input'
    const isText = el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio'].includes(el.type));
    if ((e.type === 'input') !== isText) return;
    if (inputs[k]) inputs[k](el);
  }
  document.addEventListener('input', onInput);
  document.addEventListener('change', onInput);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#sheet')) { closeSheet(); return; }
    if (parseRoute().name !== 'convert') return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9.]$/.test(e.key) || ['Backspace', 'Escape', '-'].includes(e.key)) { e.preventDefault(); keyPress(e.key); }
  });

  /* ---------- Theme ---------- */
  const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const t = st().settings.theme;
    const dark = t === 'dark' || (t === 'auto' && darkMq.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#131a1a' : '#f3f5f2');
  }
  if (darkMq.addEventListener) darkMq.addEventListener('change', applyTheme);

  /* ---------- Shared with the other screen files ---------- */
  window.SMWApp = {
    S, D, M, U, C, st, $, esc, fmt, wu, sig, go, back, header, icon, logo, I, toast, sheet, closeSheet, render, SAFETY,
    actions, inputs, ext, ui, parseRoute, listWords, getFormula, eqPretty, notFound, itemMenu, sortKind, stepHtml, savedItem, applyTheme,
    start() {
      ui.navCount = 0;
      window.addEventListener('hashchange', () => { ui.navCount++; render(); });
      applyTheme();
      ext.onStart.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
      render();
      ui.navCount = 1;
      // Offline support
      if ('serviceWorker' in navigator && location.protocol !== 'file:') {
        window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* offline support not available */ }));
        // A new version was installed: reload so every file is from that version.
        // Right away if the app just opened, otherwise the next time it goes to the background
        // (everything is already saved, so nothing is lost).
        const hadOld = !!navigator.serviceWorker.controller, opened = Date.now();
        let reloading = false;
        const reloadNow = () => { if (!reloading) { reloading = true; S.saveNow(); location.reload(); } };
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!hadOld) return; // first install: the files already match
          if (Date.now() - opened < 8000 || document.hidden) reloadNow();
          else document.addEventListener('visibilitychange', () => { if (document.hidden) reloadNow(); });
        });
      }
    }
  };
})();
