/* Show My Work - stage 5: report builder, preview and PDF */
(function () {
  'use strict';
  const A = window.SMWApp, L = window.SMWLogic, P = window.SMWPhotos, PDF = window.SMWPdf;
  const { S, st, esc, go, header, toast, sheet, closeSheet, render, actions, inputs, ext, ui } = A;
  const H = ext.helpers;
  const now = () => Date.now();
  const enc = encodeURIComponent;
  const todayStr = () => L.dateStr(new Date());
  const fmtDT = ms => new Date(ms).toLocaleString(SMWLOC(), { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const fmtD = ms => new Date(ms).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric', year: 'numeric' });
  const t12 = ms => new Date(ms).toLocaleTimeString(SMWLOC(), { hour: 'numeric', minute: '2-digit' });
  const money = v => H.money(v);
  const T = s => (window.SMWi18n ? SMWi18n.tr(s) : s); // PDF text in the app's language
  const price = m => ext.buyHelpers.priceNum(m); // a number, or null when there is no price

  /* ---------------- What can go in a job's report ---------------- */
  function cfg(jobId) {
    if (!st().reports) st().reports = {};
    const r = st().reports[jobId] || (st().reports[jobId] = { title: '', date: '', order: [], off: [], skipPhotos: [], days: [], size: 'letter' });
    ['order', 'off', 'skipPhotos', 'days'].forEach(k => { if (!Array.isArray(r[k])) r[k] = []; });
    return r;
  }
  function jobState(j) {
    const s = st();
    return { time: s.time.filter(e => e.jobId === j.id), saved: s.saved.filter(x => x.jobId === j.id), tasks: s.tasks.filter(t => t.jobId === j.id),
      reminders: (s.reminders || []).filter(x => x.jobId === j.id), photos: s.photos.filter(p => p.jobId === j.id), jobs: [j] };
  }
  function jobDays(j, c) {
    const set = new Set(L.activeDays(jobState(j), now()));
    c.days.forEach(d => set.add(d));
    return [...set].sort();
  }
  const shortDays = days => {
    if (!days.length) return '';
    const f = d => L.parseDate(d).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric' });
    return days.length > 4 ? f(days[0]) + ' to ' + f(days[days.length - 1]) + ' (' + days.length + ' days)' : days.map(f).join(', ');
  };
  function available(j) {
    const c = cfg(j.id), s = st(), out = [];
    s.saved.filter(x => x.jobId === j.id).sort((a, b) => a.at - b.at).forEach(x => out.push({ key: 'calc:' + x.id, name: x.name, sub: 'Formula, inputs, steps, answer' }));
    const clT = j.checklists.reduce((n, x) => n + x.items.length, 0), clD = j.checklists.reduce((n, x) => n + x.items.filter(i => i.done).length, 0);
    if (j.checklists.length) out.push({ key: 'checklists', name: 'Checklist results', sub: clD + ' of ' + clT + ' done' });
    const photos = s.photos.filter(p => p.jobId === j.id);
    if (photos.length) { const n = photos.filter(p => !c.skipPhotos.includes(p.id)).length; out.push({ key: 'photos', name: 'Photos with measurements', sub: n + ' of ' + photos.length + ' photo' + (photos.length > 1 ? 's' : '') + ' · tap Choose', choose: true }); }
    const done = s.tasks.filter(t => t.jobId === j.id && t.status === 'done');
    if (done.length) out.push({ key: 'tasks', name: 'Completed tasks', sub: done.length + ' done' });
    const time = s.time.filter(e => e.jobId === j.id);
    if (time.length) out.push({ key: 'time', name: 'Time logged', sub: L.hours(L.jobMs(s, j.id, now())) });
    if ((j.bom || []).length) {
      const tot = j.bom.reduce((t, b) => { const m = s.materials.find(x => x.id === b.materialId); const p = m ? price(m) : null; return t + (p != null ? p * (b.qty || 0) : 0); }, 0);
      out.push({ key: 'bom', name: 'Parts and BOM', sub: j.bom.length + ' line' + (j.bom.length > 1 ? 's' : '') + ' · Total ' + money(tot) });
    }
    const cal = calendarRows(j);
    if (cal.length) out.push({ key: 'calendar', name: 'Calendar items', sub: cal.length + ' reminder' + (cal.length > 1 ? 's' : '') + ' and deadline' + (cal.length > 1 ? 's' : '') });
    const days = jobDays(j, c);
    if (days.length) out.push({ key: 'daily', name: 'Daily updates', sub: shortDays(days) });
    if ((j.notes || '').trim()) out.push({ key: 'notes', name: 'Job notes', sub: j.notes.trim().slice(0, 60) });
    // the person's order first, new items after
    const pos = k => { const i = c.order.indexOf(k); return i < 0 ? 1e6 : i; };
    return out.map((x, i) => Object.assign(x, { i, on: !c.off.includes(x.key) })).sort((a, b) => pos(a.key) - pos(b.key) || a.i - b.i);
  }
  function calendarRows(j) {
    const s = st(), d = new Date(), rows = [];
    (s.reminders || []).filter(r => r.jobId === j.id && r.status !== 'ignored').forEach(r => rows.push({ date: r.date, what: r.title + ' (reminder' + (r.repeat ? ', ' + L.repeatText(r.repeat).toLowerCase() : '') + ')', status: L.reminderStatus(r, d) }));
    s.tasks.filter(t => t.jobId === j.id && t.deadline && t.status !== 'ignored').forEach(t => rows.push({ date: t.deadline, what: t.title + ' (task)', status: L.taskStatus(t, d) }));
    return rows.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  }

  /* ---------------- REPORT TAB: pick a job ---------------- */
  function screenPick() {
    const list = H.jobsSorted();
    return header('Report') + `
      <p class="small">Pick a job. You tick what to include, put it in order, and make one PDF that shows your work.</p>
      ${list.length ? '<div class="list">' + list.map(j => `<div class="item"><a class="main-tap" href="#/report/${esc(j.id)}"><div class="name">${esc(j.name)}</div><div class="sub">${esc(available(j).length + ' thing' + (available(j).length === 1 ? '' : 's') + ' saved')}${j.client ? ' · ' + esc(j.client) : ''}</div></a></div>`).join('') + '</div>'
        : '<p class="empty">No jobs yet. Make a job first, then build its report here.</p><a class="btn main block" href="#/newjob">New job</a>'}`;
  }

  /* ---------------- BUILDER ---------------- */
  function screenBuilder(j) {
    const c = cfg(j.id), items = available(j);
    const name = st().settings.myName || '';
    return header('Report', { back: '#/job/' + j.id }) + `
      <div class="small">Job: <b>${esc(j.name)}</b> · tick what to include</div>
      ${items.length ? `<div class="rep-list" id="rep-list">${items.map(x => `<div class="rep-item ${x.on ? 'on' : ''}" data-key="${esc(x.key)}">
          <button class="rep-tick" data-act="rep-tick" data-job="${esc(j.id)}" data-key="${esc(x.key)}" aria-pressed="${x.on}" aria-label="Include ${esc(x.name)}">${x.on ? H.checkSvg : ''}</button>
          <div class="rep-text"><div class="name">${esc(x.name)}</div><div class="sub">${esc(x.sub)}</div>
            ${x.choose ? `<button class="linkish" data-act="rep-photos" data-job="${esc(j.id)}">Choose photos</button>` : ''}</div>
          <button class="rep-handle" data-job="${esc(j.id)}" aria-label="Move ${esc(x.name)}. Drag, or use the up and down arrow keys.">↕</button></div>`).join('')}</div>
        <p class="small">Drag ↕ to change the order.</p>`
        : '<p class="empty">Nothing is saved in this job yet. Save calculations, tick checklists, add photos or log time, then come back.</p>'}
      <label class="field">Report title<input class="input" data-in="rep-f" data-job="${esc(j.id)}" data-f="title" value="${esc(c.title || j.name)}" autocomplete="off"></label>
      <label class="field">Prepared by<input class="input" data-in="rep-name" value="${esc(name)}" placeholder="Your name" autocomplete="name"></label>
      <label class="field">Date<input class="input" type="date" data-in="rep-f" data-job="${esc(j.id)}" data-f="date" value="${esc(c.date || todayStr())}"></label>
      <details><summary class="btn line block">More (optional) · Page size</summary>
        <div class="chips" role="group" aria-label="Page size" style="margin-top:10px">${[['letter', 'US Letter'], ['a4', 'A4']].map(([v, l]) => `<button class="chip ${c.size === v ? 'on' : ''}" data-act="rep-size" data-job="${esc(j.id)}" data-v="${v}" aria-pressed="${c.size === v}">${l}</button>`).join('')}</div></details>
      <a class="btn main block ${items.some(x => x.on) ? '' : 'disabled'}" href="#/report/${esc(j.id)}/preview" ${items.some(x => x.on) ? '' : 'aria-disabled="true" data-act="rep-none"'}>Preview report</a>
      <p class="small">Photos are made smaller so the PDF stays quick on older phones.</p>`;
  }
  actions['rep-none'] = () => toast('Tick at least one thing to include.');
  actions['rep-tick'] = el => {
    const c = cfg(el.dataset.job), k = el.dataset.key;
    c.off = c.off.includes(k) ? c.off.filter(x => x !== k) : c.off.concat(k);
    S.save(); render();
  };
  actions['rep-size'] = el => { cfg(el.dataset.job).size = el.dataset.v; S.save(); render(); };
  inputs['rep-f'] = el => { const c = cfg(el.dataset.job); if (el.dataset.f === 'date' && !el.value) return; c[el.dataset.f] = el.value; S.save(); };
  inputs['rep-name'] = el => { st().settings.myName = el.value; S.save(); };
  actions['rep-photos'] = el => {
    const j = H.job(el.dataset.job); if (!j) return;
    const c = cfg(j.id), list = st().photos.filter(p => p.jobId === j.id).sort((a, b) => a.at - b.at);
    ui.repJob = j.id;
    sheet('Choose photos', '<div class="rep-photos">' + list.map(p => `<button class="rep-ph ${c.skipPhotos.includes(p.id) ? '' : 'on'}" data-act="rep-ph" data-id="${esc(p.id)}" aria-pressed="${!c.skipPhotos.includes(p.id)}">
        <img data-photo="${esc(p.id)}" data-thumb="1" alt="${esc(p.note || 'Photo')}"><span>${c.skipPhotos.includes(p.id) ? 'Left out' : 'In report'}</span></button>`).join('') + '</div><button class="btn main block" data-act="rep-ph-done">Done</button>');
    P.fill(document.getElementById('sheet'));
  };
  actions['rep-ph'] = el => {
    const c = cfg(ui.repJob), id = el.dataset.id;
    c.skipPhotos = c.skipPhotos.includes(id) ? c.skipPhotos.filter(x => x !== id) : c.skipPhotos.concat(id);
    const on = !c.skipPhotos.includes(id);
    el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); el.querySelector('span').textContent = on ? 'In report' : 'Left out';
    S.save();
  };
  actions['rep-ph-done'] = () => { closeSheet(); render(); };

  // Drag to reorder (touch or mouse), plus arrow keys on the handle.
  function saveOrder(jobId) {
    const keys = [...document.querySelectorAll('#rep-list .rep-item')].map(x => x.dataset.key);
    cfg(jobId).order = keys; S.save();
  }
  document.addEventListener('pointerdown', ev => {
    const h = ev.target.closest('.rep-handle'); if (!h) return;
    ev.preventDefault();
    const row = h.closest('.rep-item'), list = row.parentElement;
    row.classList.add('dragging');
    try { h.setPointerCapture(ev.pointerId); } catch (e) { /* not needed: the page listens below */ }
    const move = e => {
      if (e.pointerId !== ev.pointerId) return;
      const rows = [...list.children].filter(x => x !== row);
      const after = rows.find(x => { const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
      if (after) { if (row.nextElementSibling !== after) list.insertBefore(row, after); }
      else if (list.lastElementChild !== row) list.appendChild(row);
    };
    const up = e => {
      if (e.pointerId !== ev.pointerId) return;
      row.classList.remove('dragging');
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      saveOrder(h.dataset.job);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
  document.addEventListener('keydown', ev => {
    const h = ev.target.closest && ev.target.closest('.rep-handle'); if (!h || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
    ev.preventDefault();
    const row = h.closest('.rep-item'), sib = ev.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
    if (!sib) return;
    if (ev.key === 'ArrowUp') row.parentElement.insertBefore(row, sib); else row.parentElement.insertBefore(sib, row);
    saveOrder(h.dataset.job); h.focus();
  });

  /* ---------------- PAGE LAYOUT ----------------
     Pages are laid out in points (72 per inch), then drawn to a picture at 150 dots per inch. */
  const SIZES = { letter: [612, 792], a4: [595.28, 841.89] };
  const DPI = 150, M = 54;
  const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const MONO = 'ui-monospace, Menlo, Consolas, "Courier New", monospace';
  const C = { text: '#22302c', muted: '#54635d', accent: '#4a6b62', line: '#d5ddd8', green: '#2f6b4f', amber: '#82560a', red: '#9a2f2f', tint: '#e3ebe6' };
  const mctx = document.createElement('canvas').getContext('2d');
  const font = (size, weight, mono) => (weight || 400) + ' ' + size + 'px ' + (mono ? MONO : SANS);
  function wrap(text, f, width) {
    mctx.font = f;
    const out = [];
    String(text).split('\n').forEach(par => {
      let line = '';
      par.split(/(\s+)/).forEach(word => {
        if (!word) return;
        const test = line + word;
        if (mctx.measureText(test).width <= width || !line.trim()) {
          if (mctx.measureText(test).width > width && !line.trim()) { // one very long word: cut it
            let piece = '';
            for (const ch of word) { if (mctx.measureText(piece + ch).width > width && piece) { out.push(piece); piece = ''; } piece += ch; }
            line = piece;
          } else line = test;
        } else { out.push(line.trimEnd()); line = word.trimStart(); }
      });
      out.push(line.trimEnd());
    });
    return out;
  }
  function Doc(size) {
    const [W, Hh] = SIZES[size] || SIZES.letter;
    const d = { W, H: Hh, pages: [], y: 0, cw: W - 2 * M, bottom: Hh - M - 24 };
    d.newPage = () => { d.page = []; d.pages.push(d.page); d.y = M; };
    d.ensure = h => { if (d.y + h > d.bottom) d.newPage(); };
    d.text = (s, o) => {
      o = o || {};
      const size = o.size || 10.5, lh = size * (o.lh || 1.4), x = M + (o.indent || 0), f = font(size, o.weight, o.mono);
      wrap(T(s), f, d.cw - (o.indent || 0)).forEach(line => { d.ensure(lh); d.y += lh; d.page.push({ t: 'text', x, y: d.y - lh * 0.28, s: line, f, c: o.color || C.text }); });
      d.y += o.after != null ? o.after : 3;
    };
    d.gap = h => { d.y += h; };
    d.rule = () => { d.ensure(8); d.y += 4; d.page.push({ t: 'line', x1: M, y1: d.y, x2: W - M, y2: d.y, c: C.line, w: 0.8 }); d.y += 6; };
    d.heading = (s, sz) => { d.ensure(70); d.gap(6); d.text(s, { size: sz || 15, weight: 800, after: 4 }); };
    d.label = s => { d.ensure(40); d.gap(4); d.text(T(s).toUpperCase(), { size: 8.5, weight: 700, color: C.muted, after: 1 }); };
    // A table with wrapped cells. cols: [{ label, w (share), align }]
    d.table = (cols, rows, o) => {
      o = o || {};
      const size = 9.5, lh = size * 1.35, pad = 4, total = cols.reduce((n, c) => n + c.w, 0);
      const widths = cols.map(c => c.w / total * d.cw);
      const head = () => {
        d.ensure(lh + 2 * pad);
        d.page.push({ t: 'rect', x: M, y: d.y, w: d.cw, h: lh + 2 * pad, c: C.tint });
        let x = M;
        cols.forEach((c, i) => { d.page.push({ t: 'text', x: x + pad, y: d.y + pad + lh * 0.75, s: T(c.label), f: font(size, 700), c: C.text, align: c.align, cw: widths[i] - 2 * pad }); x += widths[i]; });
        d.y += lh + 2 * pad;
      };
      head();
      rows.forEach(r => {
        const cells = r.cells.map((v, i) => wrap(v == null ? '' : T(v), font(size, r.bold ? 700 : 400, cols[i].mono), widths[i] - 2 * pad));
        const h = Math.max(...cells.map(c => c.length)) * lh + 2 * pad;
        if (d.y + h > d.bottom) { d.newPage(); head(); }
        let x = M;
        cells.forEach((lines, i) => {
          lines.forEach((ln, k) => d.page.push({ t: 'text', x: x + pad, y: d.y + pad + lh * (k + 0.75), s: ln, f: font(size, r.bold ? 700 : 400, cols[i].mono), c: r.colors && r.colors[i] || C.text, align: cols[i].align, cw: widths[i] - 2 * pad }));
          x += widths[i];
        });
        d.y += h;
        d.page.push({ t: 'line', x1: M, y1: d.y, x2: M + d.cw, y2: d.y, c: C.line, w: 0.6 });
      });
      d.gap(o.after != null ? o.after : 8);
    };
    d.image = (canvas, maxH) => {
      const k = Math.min(d.cw / canvas.width, (maxH || 380) / canvas.height);
      const w = canvas.width * k, h = canvas.height * k;
      d.ensure(h + 6);
      d.page.push({ t: 'img', x: M + (d.cw - w) / 2, y: d.y, w, h, src: canvas });
      d.y += h + 6;
    };
    return d;
  }

  async function photoCanvas(p) {
    const u = await P.url(p.id); if (!u) return null;
    const img = await P.loadImage(u);
    const k = Math.min(1, 1100 / Math.max(p.w, p.h));
    const cv = document.createElement('canvas');
    cv.width = Math.round(p.w * k); cv.height = Math.round(p.h * k);
    const ctx = cv.getContext('2d'); ctx.scale(k, k);
    P.draw(ctx, img, p, { fmt: v => A.fmt(v, 3) });
    return cv;
  }

  // Builds every page. Returns { doc, sections }.
  async function layout(j, progress) {
    const c = cfg(j.id), s = st();
    // leave out a Photos section when every photo was left out
    const items = available(j).filter(x => x.on && !(x.key === 'photos' && s.photos.every(p => p.jobId !== j.id || c.skipPhotos.includes(p.id))));
    const title = (c.title || j.name).trim() || j.name, by = (s.settings.myName || '').trim(), date = c.date || todayStr();
    const sig = s.settings.sig || 4;
    // photos first (they load from the phone's storage)
    const pics = {};
    if (items.some(x => x.key === 'photos')) {
      const list = s.photos.filter(p => p.jobId === j.id && !c.skipPhotos.includes(p.id)).sort((a, b) => a.at - b.at);
      for (let i = 0; i < list.length; i++) { progress('Getting photo ' + (i + 1) + ' of ' + list.length + '…'); try { pics[list[i].id] = await photoCanvas(list[i]); } catch (e) { pics[list[i].id] = null; } }
    }
    const doc = Doc(c.size);
    const sections = [];
    const tocPages = Math.max(1, Math.ceil(items.length / 25)); // a contents page holds at least 26 lines
    // content starts after the cover and contents pages; those are added at the front afterwards
    doc.newPage();
    items.forEach((x, n) => {
      const num = n + 1;
      // room = space the section's first block needs, so a heading is never left alone at the bottom of a page
      const start = room => { doc.ensure(room || 110); doc.heading(num + '. ' + x.name); sections.push({ name: x.name, page: doc.pages.length - 1 }); };
      if (x.key.startsWith('calc:')) {
        const r = s.saved.find(q => 'calc:' + q.id === x.key); if (!r) return;
        start();
        doc.text('Saved ' + fmtDT(r.at), { size: 9, color: C.muted });
        doc.label('Formula'); doc.text(r.eq, { mono: true, size: 11 });
        if (r.inputs.length) { doc.label('Numbers entered'); r.inputs.forEach(i => doc.text(i.sym + ' = ' + i.text + (i.unit ? ' ' + i.unit : '') + (i.label ? '   · ' + i.label : ''), { mono: true, size: 10.5, after: 1 })); }
        doc.label('Steps');
        r.steps.forEach(st2 => {
          if (typeof st2 === 'string') { doc.text(st2, { size: 10, after: 2 }); return; }
          doc.ensure(34); // keep a step's name with its first line
          doc.text(st2.k, { size: 9, weight: 700, color: C.muted, after: 0 });
          (st2.lines || [st2.text]).forEach(l => doc.text(l, { mono: true, size: 10, indent: 10, after: 1 }));
          doc.gap(2);
        });
        doc.label('Answer');
        doc.text(r.answer.sym + ' = ' + (r.answer.text || A.wu(r.answer.value, r.answer.unit, r.sig)), { mono: true, size: 14, weight: 800, color: C.green, after: 2 });
        if (r.answer.alts && r.answer.alts.length) doc.text('Also ' + r.answer.alts.map(a => A.wu(a.value, a.unit, r.sig)).join(' · '), { size: 9.5, color: C.green });
        doc.text('Steps are rounded to ' + (r.sig || sig) + ' significant figures for display. The answer uses full precision.', { size: 8.5, color: C.muted });
      } else if (x.key === 'checklists') {
        start();
        j.checklists.forEach(cl => {
          doc.ensure(60);
          doc.text(cl.name + '  ·  ' + cl.items.filter(i => i.done).length + ' of ' + cl.items.length + ' done', { size: 11.5, weight: 700, after: 4 });
          if (cl.items.length) doc.table([{ label: 'Item', w: 5 }, { label: 'Result', w: 1.4 }, { label: 'When', w: 2.4 }],
            cl.items.map(i => ({ cells: [i.text, i.done ? '✓ Done' : 'Not done', i.done && i.doneAt ? fmtDT(i.doneAt) : ''], colors: [null, i.done ? C.green : C.amber] })));
        });
      } else if (x.key === 'photos') {
        const list = s.photos.filter(p => p.jobId === j.id && !c.skipPhotos.includes(p.id)).sort((a, b) => a.at - b.at);
        const firstPic = list.length && pics[list[0].id];
        start(firstPic ? 70 + Math.min(360, doc.cw * firstPic.height / firstPic.width) : 110);
        list.forEach((p, k) => {
          const pc = pics[p.id];
          doc.ensure(pc ? 30 + Math.min(360, doc.cw * pc.height / pc.width) : 60); // keep the caption with its photo
          doc.text('Photo ' + (k + 1) + ' · ' + fmtDT(p.at), { size: 10.5, weight: 700, after: 4 });
          if (pics[p.id]) doc.image(pics[p.id], 360); else doc.text('(The picture is missing from this phone.)', { color: C.muted });
          if (p.note) doc.text('Note: ' + p.note, { size: 10 });
          const ref = p.scale ? p.lines.find(l => l.id === p.scale.lineId) : null;
          if (p.lines.length) {
            if (ref) doc.text('Scale: one line was set to ' + A.fmt(p.scale.value) + ' ' + p.scale.unit + '. Other lengths are measured from it on the photo, so they are estimates.', { size: 9, color: C.muted });
            else doc.text('No scale set, so lines are shown without lengths.', { size: 9, color: C.muted });
            const rows = p.lines.map((l, i) => { const m = P.measure(p, l); return { cells: [l.label || 'Line ' + (i + 1), m != null ? A.fmt(m, 3) + ' ' + p.scale.unit + (ref && l.id === ref.id ? ' (scale)' : '') : '—'] }; });
            doc.table([{ label: 'Line', w: 3 }, { label: 'Length', w: 2, mono: true }], rows);
          }
          doc.gap(6);
        });
      } else if (x.key === 'tasks') {
        start();
        const done = s.tasks.filter(t => t.jobId === j.id && t.status === 'done').sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0));
        doc.table([{ label: 'Task', w: 5 }, { label: 'Completed', w: 2.4 }], done.map(t => ({ cells: [t.title + (t.desc ? ' — ' + t.desc : ''), t.doneAt ? fmtDT(t.doneAt) : ''] })));
      } else if (x.key === 'time') {
        start();
        const list = s.time.filter(e => e.jobId === j.id).sort((a, b) => a.start - b.start);
        const rows = list.map(e => {
          const flag = e.check ? 'Waiting for a choice, not counted' : e.end == null ? 'Still running' : e.needsReview ? 'Needs review' : '';
          return { cells: [fmtD(e.start), t12(e.start) + ' – ' + (e.check ? '?' : e.end == null ? 'now' : t12(e.end)), L.hours(L.entryMs(e, now())), [e.notes, flag].filter(Boolean).join(' · ')], colors: [null, null, null, flag ? C.amber : null] };
        });
        rows.push({ cells: ['Total', '', L.hours(L.jobMs(s, j.id, now())), ''], bold: true });
        doc.table([{ label: 'Date', w: 2 }, { label: 'Time', w: 2.4 }, { label: 'Hours', w: 1.3 }, { label: 'Notes', w: 3 }], rows);
      } else if (x.key === 'bom') {
        start();
        let tot = 0, unpriced = 0;
        const rows = (j.bom || []).map(b => {
          const m = s.materials.find(q => q.id === b.materialId) || { name: '(part removed)' };
          const p = price(m), line = p != null ? p * (b.qty || 0) : null;
          if (line != null) tot += line; else unpriced++;
          return { cells: [m.name + (m.partNo ? ' · ' + m.partNo : '') + (m.store ? ' · ' + m.store : ''), String(b.qty || 0), p != null ? money(p) : '—', line != null ? money(line) : '—'] };
        });
        rows.push({ cells: ['Total', '', '', money(tot)], bold: true });
        doc.table([{ label: 'Part', w: 5 }, { label: 'Qty', w: 1 }, { label: 'Each', w: 1.4 }, { label: 'Line total', w: 1.6 }], rows);
        if (unpriced) doc.text(unpriced + ' part' + (unpriced > 1 ? 's have' : ' has') + ' no price and ' + (unpriced > 1 ? 'are' : 'is') + ' not in the total.', { size: 9, color: C.muted });
      } else if (x.key === 'calendar') {
        start();
        const color = code => code === 'OVERDUE' ? C.red : code === 'DONE' ? C.green : code === 'TODAY' || code === 'SOON' ? C.amber : C.muted;
        doc.table([{ label: 'Date', w: 1.6 }, { label: 'Item', w: 4.4 }, { label: 'Status', w: 2.4 }],
          calendarRows(j).map(r => ({ cells: [L.shortDate(r.date) + ', ' + L.parseDate(r.date).getFullYear(), r.what, (r.status.code ? r.status.code + ' · ' : '') + r.status.line], colors: [null, null, color(r.status.code)] })));
      } else if (x.key === 'daily') {
        start();
        doc.text('Written for this job from the saved data of each day, with your notes from that day.', { size: 9, color: C.muted });
        jobDays(j, c).forEach(d => {
          const sum = L.daySummary(jobState(j), d, id => H.jobName(id), now(), window.SMWi18n ? SMWi18n.lang : 'en');
          doc.ensure(50);
          doc.text(L.parseDate(d).toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }), { size: 11, weight: 700, after: 2 });
          sum.lines.forEach(l => doc.text('• ' + l, { indent: 6, after: 1 }));
          if (sum.empty) doc.text('Nothing for this job was logged in the app on this day.', { indent: 6, color: C.muted });
          const e = s.daily && s.daily[d];
          if (e && (e.notes || '').trim()) doc.text('Notes: ' + e.notes.trim(), { indent: 6, size: 10, color: C.muted });
          doc.gap(6);
        });
      } else if (x.key === 'notes') {
        start();
        doc.text(j.notes.trim());
      }
      doc.gap(10);
    });
    // Contents pages and cover, put at the front.
    const first = 1 + tocPages; // index of the first content page after cover + contents
    const toc = [];
    let tp = null, ty = 0;
    const tocNew = () => { tp = []; toc.push(tp); ty = M; };
    tocNew();
    tp.push({ t: 'text', x: M, y: ty + 22, s: T('Contents'), f: font(20, 800), c: C.text }); ty += 44;
    sections.forEach((sec, i) => {
      if (ty + 22 > doc.bottom) tocNew();
      const label = (i + 1) + '. ' + T(sec.name), pg = String(sec.page + first + 1);
      tp.push({ t: 'text', x: M, y: ty + 14, s: label, f: font(11.5, 400), c: C.text, cw: doc.cw - 50, clip: true });
      tp.push({ t: 'text', x: M, y: ty + 14, s: pg, f: font(11.5, 700), c: C.text, align: 'right', cw: doc.cw });
      tp.push({ t: 'line', x1: M, y1: ty + 20, x2: M + doc.cw, y2: ty + 20, c: C.line, w: 0.5, dash: true });
      ty += 22;
    });
    while (toc.length < tocPages) toc.push([]);
    const cover = [];
    let cy = 200;
    cover.push({ t: 'logo', x: M, y: cy - 100, s: 46 });
    cover.push({ t: 'text', x: M + 58, y: cy - 71, s: 'Show My Work', f: font(14, 700), c: C.accent });
    wrap(title, font(30, 800), doc.cw).forEach(l => { cy += 38; cover.push({ t: 'text', x: M, y: cy, s: l, f: font(30, 800), c: C.text }); });
    cy += 30;
    [[j.name !== title ? 'Job' : '', j.name !== title ? j.name : ''], ['Client or location', j.client], ['Prepared by', by], ['Date', L.parseDate(date).toLocaleDateString(SMWLOC(), { month: 'long', day: 'numeric', year: 'numeric' })]]
      .filter(([k, v]) => k && v).forEach(([k, v]) => {
        cover.push({ t: 'text', x: M, y: cy, s: T(k).toUpperCase(), f: font(9, 700), c: C.muted }); cy += 18;
        wrap(v, font(15, 600), doc.cw).forEach(l => { cover.push({ t: 'text', x: M, y: cy, s: l, f: font(15, 600), c: C.text }); cy += 20; });
        cy += 12;
      });
    cover.push({ t: 'text', x: M, y: doc.H - M - 30, s: T(sections.length + ' section' + (sections.length === 1 ? '' : 's') + '. Every calculation shows the formula, the numbers entered, the steps and the answer.'), f: font(9.5, 400), c: C.muted, cw: doc.cw, clip: true });
    doc.pages.unshift(cover, ...toc);
    return { doc, title, by, sections };
  }

  // The app logo, drawn straight onto the page (same shapes as icons/icon.svg)
  function drawLogo(ctx, x, y, size) {
    const k = size / 120;
    const rr = (rx, ry, w, h, r, c) => {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(rx + r, ry); ctx.arcTo(rx + w, ry, rx + w, ry + h, r); ctx.arcTo(rx + w, ry + h, rx, ry + h, r);
      ctx.arcTo(rx, ry + h, rx, ry, r); ctx.arcTo(rx, ry, rx + w, ry, r); ctx.closePath(); ctx.fill();
    };
    rr(x, y, 120 * k, 120 * k, 27 * k, '#e3ebe6');
    [[20, 20, '#4a6b62'], [63, 20, '#8fc4b2'], [20, 63, '#e0a845'], [63, 63, '#1b2423']].forEach(([tx, ty, c]) => rr(x + tx * k, y + ty * k, 37 * k, 37 * k, 11 * k, c));
    ctx.strokeStyle = '#e3ebe6'; ctx.lineWidth = 6 * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x + 71 * k, y + 82 * k); ctx.lineTo(x + 78 * k, y + 89 * k); ctx.lineTo(x + 92 * k, y + 72 * k); ctx.stroke();
  }

  function drawPage(doc, ops, index, total, title) {
    const k = DPI / 72;
    const cv = document.createElement('canvas');
    cv.width = Math.round(doc.W * k); cv.height = Math.round(doc.H * k);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.scale(k, k);
    ctx.textBaseline = 'alphabetic';
    ops.forEach(o => {
      if (o.t === 'text') {
        ctx.font = o.f; ctx.fillStyle = o.c;
        let s = o.s;
        if (o.clip && o.cw) { while (s.length > 1 && ctx.measureText(s).width > o.cw) s = s.slice(0, -2) + '…'; }
        if (o.align === 'right' && o.cw) { ctx.textAlign = 'right'; ctx.fillText(s, o.x + o.cw, o.y); ctx.textAlign = 'left'; }
        else ctx.fillText(s, o.x, o.y);
      } else if (o.t === 'line') {
        ctx.strokeStyle = o.c; ctx.lineWidth = o.w; ctx.setLineDash(o.dash ? [1.5, 2.5] : []);
        ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke(); ctx.setLineDash([]);
      } else if (o.t === 'rect') { ctx.fillStyle = o.c; ctx.fillRect(o.x, o.y, o.w, o.h); }
      else if (o.t === 'logo') drawLogo(ctx, o.x, o.y, o.s);
      else if (o.t === 'img') { ctx.drawImage(o.src, o.x, o.y, o.w, o.h); ctx.strokeStyle = C.line; ctx.lineWidth = 0.6; ctx.strokeRect(o.x, o.y, o.w, o.h); }
    });
    if (index > 0) { // footer (not on the cover)
      ctx.font = font(8, 400); ctx.fillStyle = C.muted;
      let t = title; while (t.length > 1 && ctx.measureText(t).width > doc.cw - 90) t = t.slice(0, -2) + '…';
      ctx.fillText(t, M, doc.H - M + 10);
      ctx.textAlign = 'right'; ctx.fillText(T('Page ' + (index + 1) + ' of ' + total), doc.W - M, doc.H - M + 10); ctx.textAlign = 'left';
      ctx.fillText(T('Made with Show My Work. Check results before any safety-critical use.'), M, doc.H - M + 21);
    }
    return cv;
  }
  const toBlob = cv => new Promise(res => cv.toBlob(b => res(b), 'image/jpeg', 0.85));

  /* ---------------- PREVIEW ---------------- */
  function screenPreview(j) {
    return header('Preview', { back: '#/report/' + j.id }) + `
      <div id="rep-status" class="small" role="status">Making the pages…</div>
      <div class="grid2 rep-actions"><button class="btn" data-act="rep-share" data-job="${esc(j.id)}" disabled>Share</button><button class="btn main" data-act="rep-save" data-job="${esc(j.id)}" disabled>Save PDF</button></div>
      <p class="small">Check every page below before you save or share it. To change something, go Back.</p>
      <div id="rep-pages" class="rep-pages"></div>`;
  }
  async function makePreview(j) {
    const token = (ui.repToken = (ui.repToken || 0) + 1);
    const alive = () => ui.repToken === token && document.getElementById('rep-pages');
    const status = t => { const el = document.getElementById('rep-status'); if (el) el.textContent = t; };
    if (ui.repOut) ui.repOut.pages.forEach(p => URL.revokeObjectURL(p.url));
    ui.repOut = null;
    try {
      const { doc, title, by } = await layout(j, status);
      if (!alive()) return;
      const pages = [], box = document.getElementById('rep-pages');
      for (let i = 0; i < doc.pages.length; i++) {
        status('Making page ' + (i + 1) + ' of ' + doc.pages.length + '…');
        const cv = drawPage(doc, doc.pages[i], i, doc.pages.length, title);
        const blob = await toBlob(cv);
        cv.width = cv.height = 0; // let the phone free the memory
        if (!alive()) return;
        const url = URL.createObjectURL(blob);
        pages.push({ blob, url, w: Math.round(doc.W * DPI / 72), h: Math.round(doc.H * DPI / 72) });
        box.insertAdjacentHTML('beforeend', `<img class="rep-page" src="${url}" alt="Page ${i + 1}">`);
      }
      ui.repOut = { jobId: j.id, pages, title, by, size: doc };
      const kb = pages.reduce((n, p) => n + p.blob.size, 0) / 1024;
      status(pages.length + ' page' + (pages.length > 1 ? 's' : '') + ', about ' + (kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB') + '.');
      document.querySelectorAll('[data-act="rep-share"],[data-act="rep-save"]').forEach(b => { b.disabled = false; });
    } catch (e) {
      console.error(e);
      status('The report could not be made: ' + (e && e.message ? e.message : 'unknown problem') + '. Try leaving out some photos.');
    }
  }
  async function pdfFile() {
    const o = ui.repOut; if (!o) return null;
    const parts = await Promise.all(o.pages.map(async p => ({ jpeg: new Uint8Array(await p.blob.arrayBuffer()), w: p.w, h: p.h })));
    const bytes = PDF.build(parts, { pageW: o.size.W, pageH: o.size.H, title: o.title, author: o.by });
    const name = (o.title.replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 60) || 'report') + '.pdf';
    return new File([bytes], name, { type: 'application/pdf' });
  }
  function download(file) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  actions['rep-save'] = async () => {
    const f = await pdfFile(); if (!f) return;
    download(f); toast('Saved ' + f.name + '. On iPhone, look in the Files app (Downloads).');
  };
  actions['rep-share'] = async () => {
    const f = await pdfFile(); if (!f) return;
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f], title: ui.repOut.title }); } catch (e) { /* closed */ }
    } else { download(f); toast('Sharing files is not available here, so the PDF was saved instead.'); }
  };
  ext.afterRender.push(r => {
    if (r.name === 'report' && r.a && r.b === 'preview') { const j = H.job(r.a); if (j) makePreview(j); }
  });

  ext.screens.report = {
    render: r => {
      if (!r.a) return screenPick();
      const j = H.job(r.a); if (!j) return A.notFound('That job is not here anymore.');
      return r.b === 'preview' ? screenPreview(j) : screenBuilder(j);
    },
    tab: 'report'
  };

  // From the daily update: put that day in a job's report.
  actions['daily-report'] = el => {
    const d = el.dataset.d;
    ext.pickJob({ title: 'Add to which job\'s report?' }, jid => {
      if (!jid) return;
      const c = cfg(jid);
      if (!c.days.includes(d)) c.days.push(d);
      c.off = c.off.filter(k => k !== 'daily');
      S.save(); go('#/report/' + jid); toast('Daily update added to the report.');
    });
  };
  ext.reportLayout = layout; // for the tests in the browser
})();
