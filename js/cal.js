/* Show My Work - stage 3: Calendar, reminders, reminder types, notifications */
(function () {
  'use strict';
  const A = window.SMWApp, L = window.SMWLogic;
  const { S, D, st, esc, go, header, toast, sheet, closeSheet, render, actions, inputs, ext, ui } = A;
  const H = ext.helpers;
  const now = () => Date.now();
  const enc = encodeURIComponent;
  const todayStr = () => L.dateStr(new Date());
  const rems = () => st().reminders;
  const findRem = id => rems().find(r => r.id === id) || null;
  const UNITS = ['days', 'weeks', 'months', 'years'];
  ui.remShowDone = ui.remShowDone || false;

  /* ---------------- Reminder card ---------------- */
  function reminderRow(r, showJob) {
    const s = L.reminderStatus(r, new Date());
    const done = r.status === 'done', open = r.status === 'open';
    const extra = ['Reminder', showJob && r.jobId ? H.jobName(r.jobId) : '', r.repeat ? L.repeatText(r.repeat) : ''].filter(Boolean).join(' · ');
    return `<div class="card task ${done ? 'is-done' : ''}">
      <div class="task-top"><div style="flex:1;min-width:0"><a class="name task-name" href="#/reminder/${esc(r.id)}">${esc(r.title)}</a><div class="small">${esc(extra)}</div></div>
        ${r.status === 'ignored' ? '' : `<button class="circle ${done ? 'on' : ''}" data-act="rem-done" data-id="${esc(r.id)}" aria-label="${done ? 'Mark ' + esc(r.title) + ' not done' : 'Mark ' + esc(r.title) + ' complete'}" aria-pressed="${done}">${H.checkSvg}</button>`}</div>
      <div class="task-bottom">${H.badge(s.code)}<span class="small task-line">${esc(s.line)}</span>
        ${open ? `<button class="linkish" data-act="rem-ignore" data-id="${esc(r.id)}">Ignore</button>` : ''}
        <button class="more" data-act="rem-menu" data-id="${esc(r.id)}" aria-label="More for ${esc(r.title)}">⋯</button></div></div>`;
  }
  ext.reminderRow = reminderRow;
  const rowFor = x => x.kind === 'reminder' ? reminderRow(x.item, true) : H.taskRow(x.item, true);

  actions['rem-done'] = el => {
    const r = findRem(el.dataset.id); if (!r) return;
    if (r.status === 'done') {
      r.status = 'open'; r.doneAt = null;
      const k = rems().findIndex(x => x.id === r.nextId && x.status === 'open');
      if (k >= 0) rems().splice(k, 1);
      delete r.nextId; S.save(); render(); return;
    }
    r.status = 'done'; r.doneAt = now();
    const next = L.nextReminder(r, 'done', 'r' + S.uid(), now());
    if (next) { rems().push(next); r.nextId = next.id; }
    S.save(); render();
    toast('Done: ' + r.title + (next ? '. Next one is due ' + L.shortDate(next.date) + '.' : '.'), () => {
      r.status = 'open'; r.doneAt = null; delete r.nextId;
      if (next) st().reminders = rems().filter(x => x.id !== next.id);
    });
  };
  actions['rem-ignore'] = el => {
    const r = findRem(el.dataset.id); if (!r) return;
    r.status = 'ignored'; r.ignoredAt = now();
    const next = L.nextReminder(r, 'ignored', 'r' + S.uid(), now());
    if (next) { rems().push(next); r.nextId = next.id; }
    S.save(); render();
    toast('Ignored: ' + r.title + (next ? '. Next one is due ' + L.shortDate(next.date) + '.' : '.'), () => {
      r.status = 'open'; delete r.ignoredAt; delete r.nextId;
      if (next) st().reminders = rems().filter(x => x.id !== next.id);
    });
  };
  actions['rem-menu'] = el => {
    const r = findRem(el.dataset.id); if (!r) return;
    const b = (act, label) => `<button class="btn line block" data-act="${act}" data-id="${esc(r.id)}">${label}</button>`;
    sheet(r.title, `<a class="btn line block" href="#/reminder/${esc(r.id)}">Edit</a>
      ${b('rem-ics', 'Add to my phone\'s calendar')}
      ${b('rem-move', r.jobId ? 'Move to another job' : 'Put in a job')}
      ${r.jobId ? b('rem-nojob', 'Take out of ' + esc(H.jobName(r.jobId))) : ''}
      ${b('rem-dup', 'Duplicate')}
      ${b('rem-del', 'Delete')}
      <p class="small">You can undo a delete for 10 seconds.</p>`);
  };
  actions['rem-move'] = el => {
    const r = findRem(el.dataset.id); if (!r) return;
    ext.pickJob({ title: 'Which job?' }, jid => { if (!jid) return; const old = r.jobId; r.jobId = jid; S.save(); render(); toast('Moved to ' + H.jobName(jid) + '.', () => { r.jobId = old; }); });
  };
  actions['rem-nojob'] = el => {
    const r = findRem(el.dataset.id); if (!r) return;
    const old = r.jobId; r.jobId = null; S.save(); closeSheet(); render(); toast('Taken out of ' + H.jobName(old) + '.', () => { r.jobId = old; });
  };
  actions['rem-dup'] = el => {
    const r = findRem(el.dataset.id); if (!r) return;
    const c = Object.assign({}, r, { id: 'r' + S.uid(), status: 'open', doneAt: null, createdAt: now(), title: r.title + ' (copy)' });
    delete c.nextId; delete c.ignoredAt;
    rems().push(c); S.save(); closeSheet(); render();
    toast('Made a copy.', () => { st().reminders = rems().filter(x => x.id !== c.id); });
  };
  actions['rem-del'] = el => {
    const i = rems().findIndex(x => x.id === el.dataset.id); if (i < 0) return;
    const [r] = rems().splice(i, 1); S.save(); closeSheet();
    if (A.parseRoute().name === 'reminder') A.back('#/calendar'); else render();
    toast('Deleted: ' + r.title + '.', () => rems().splice(i, 0, r));
  };
  // A calendar file (.ics) the phone's own calendar can open. On iPhone this is the reliable way to get an alert.
  actions['rem-ics'] = async el => {
    const r = findRem(el.dataset.id); if (!r) return;
    closeSheet();
    const text = L.reminderIcs(r, now());
    const name = (r.title.replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 40) || 'reminder') + '.ics';
    const blob = new Blob([text], { type: 'text/calendar' });
    try {
      const file = new File([blob], name, { type: 'text/calendar' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: r.title }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    toast('Open the file to add it to your calendar. It alerts at 9 AM on the day.');
  };

  /* ---------------- Reminders inside a job ---------------- */
  ext.jobReminders = j => {
    const list = rems().filter(r => r.jobId === j.id && r.status === 'open').sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    const done = rems().filter(r => r.jobId === j.id && r.status === 'done').length;
    return `<div class="sec-head"><h2>Reminders (${list.length})</h2><a class="btn" href="#/reminder/new?job=${enc(j.id)}">+ Add reminder</a></div>
      ${list.length ? '<div class="list">' + list.map(r => reminderRow(r, false)).join('') + '</div>' : '<p class="empty">No reminders for this job.</p>'}
      ${done ? `<p class="small">${done} completed. See them in <a href="#/reminders">All reminders</a>.</p>` : ''}`;
  };
  // New job from a template or a past job brings its reminders.
  ext.jobCreated = ext.jobCreated || [];
  ext.jobCreated.push((j, tpl, src) => {
    if (tpl) (tpl.reminders || []).forEach(x => rems().push(newRem({
      title: x.title, desc: x.desc || '', jobId: j.id, repeat: x.repeat || null,
      date: x.dueDays > 0 ? L.addInterval(j.startDate, x.dueDays, 'days') : j.startDate })));
    if (src) {
      const shift = L.diffDays(j.startDate, src.startDate);
      rems().filter(r => r.jobId === src.id && r.status === 'open').forEach(r => {
        const d = L.parseDate(r.date); d.setDate(d.getDate() + shift);
        rems().push(newRem({ title: r.title, desc: r.desc, jobId: j.id, repeat: r.repeat, date: L.dateStr(d) }));
      });
    }
  });
  function newRem(o) {
    return Object.assign({ id: 'r' + S.uid(), title: '', desc: '', date: todayStr(), repeat: null, jobId: null, status: 'open', doneAt: null, createdAt: now() }, o);
  }

  /* ---------------- CALENDAR ---------------- */
  function calState() {
    if (!ui.calDay) ui.calDay = todayStr();
    if (!ui.calMonth) ui.calMonth = ui.calDay.slice(0, 7);
    return { day: ui.calDay, month: ui.calMonth };
  }
  function statusOf(x, d) { return x.kind === 'reminder' ? L.reminderStatus(x.item, d) : L.taskStatus(x.item, d); }
  const DOT = { OVERDUE: 'red', TODAY: 'amber', SOON: 'amber', LATER: 'sage', DONE: 'green' };
  function screenCalendar() {
    const c = calState(), d = new Date(), today = todayStr();
    const [y, m] = c.month.split('-').map(Number);
    const cells = L.monthGrid(y, m - 1);
    const first = y + '-' + String(m).padStart(2, '0') + '-01', last = cells.filter(Boolean).pop();
    const items = L.calItems(st(), first, last);
    const byDay = {};
    items.forEach(x => { (byDay[x.date] = byDay[x.date] || []).push(x); });
    const monthName = new Date(y, m - 1, 1).toLocaleDateString(SMWLOC(), { month: 'long', year: 'numeric' });
    const firstWd = new Date(y, m - 1, 1).toLocaleDateString(SMWLOC(), { weekday: 'long' });
    const overdue = L.calItems(st(), '0000-01-01', today).filter(x => x.item.status === 'open' && statusOf(x, d).code === 'OVERDUE' && x.date < first);
    const dayItems = L.calItems(st(), c.day, c.day);
    const dayTitle = L.parseDate(c.day).toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase();
    const right = `<button class="btn line" data-act="cal-today">Today</button>`;
    const cell = ds => {
      if (!ds) return '<div></div>';
      const list = byDay[ds] || [];
      const dots = list.slice(0, 3).map(x => `<span class="cdot ${DOT[statusOf(x, d).code] || 'sage'}"></span>`).join('');
      const nOver = list.filter(x => statusOf(x, d).code === 'OVERDUE').length;
      const label = L.parseDate(ds).toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'long', day: 'numeric' }) + (list.length ? ', ' + list.length + ' item' + (list.length > 1 ? 's' : '') + (nOver ? ', ' + nOver + ' overdue' : '') : '');
      return `<button class="cday ${ds === c.day ? 'sel' : ''} ${ds === today ? 'today' : ''}" data-act="cal-day" data-d="${ds}" aria-label="${esc(label)}" aria-pressed="${ds === c.day}">${Number(ds.slice(8))}<span class="cdots">${dots}</span></button>`;
    };
    return header('Calendar', { right }) + `
      ${overdue.length ? `<div class="banner red" role="status">${H.bellSvg}<div><b>${overdue.length} overdue</b> from before this month: ${esc(overdue.slice(0, 3).map(x => x.item.title).join(', '))}${overdue.length > 3 ? '…' : ''}. <a href="#/reminders" style="color:inherit">See them</a></div></div>` : ''}
      <div class="cal-head"><button class="icon-btn cal-nav" data-act="cal-move" data-n="-1" aria-label="Previous month">‹</button>
        <div style="flex:1;text-align:center"><div style="font-size:18px;font-weight:800">${esc(monthName)}</div><div class="small">${esc(new Date(y, m - 1, 1).toLocaleDateString(SMWLOC(), { month: 'short' }))} 1 starts on a ${esc(firstWd)}</div></div>
        <button class="icon-btn cal-nav" data-act="cal-move" data-n="1" aria-label="Next month">›</button></div>
      <div class="cal-grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => `<div class="cwd" aria-hidden="true" title="${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i]}">${w}</div>`).join('')}${cells.map(cell).join('')}</div>
      <div class="label" style="margin-top:4px">${esc(dayTitle)}</div>
      ${dayItems.length ? '<div class="list">' + dayItems.map(rowFor).join('') + '</div>' : '<p class="empty">Nothing on this day.</p>'}
      <a class="btn main block" href="#/reminder/new?date=${esc(c.day)}">Add reminder</a>
      <div class="grid2"><a class="btn line" href="#/reminders">All reminders</a><a class="btn line" href="#/remtypes">Reminder types</a></div>
      <p class="small">Use reminders for calibrations, inspections, certifications, deadlines and tool upkeep. Tasks with deadlines show here too.</p>`;
  }
  actions['cal-day'] = el => { ui.calDay = el.dataset.d; render(); };
  actions['cal-move'] = el => {
    const [y, m] = calState().month.split('-').map(Number);
    const d = new Date(y, m - 1 + Number(el.dataset.n), 1);
    ui.calMonth = L.dateStr(d).slice(0, 7);
    // pick the same day number in the new month (or today if it is this month)
    const t = todayStr();
    ui.calDay = t.slice(0, 7) === ui.calMonth ? t : ui.calMonth + '-01';
    render();
  };
  actions['cal-today'] = () => { ui.calDay = todayStr(); ui.calMonth = ui.calDay.slice(0, 7); render(); };
  ext.screens.calendar = { render: screenCalendar, tab: 'calendar' };

  /* ---------------- ALL REMINDERS ---------------- */
  function screenReminders() {
    const open = rems().filter(r => r.status === 'open').sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    const past = rems().filter(r => r.status !== 'open').sort((a, b) => (b.doneAt || b.ignoredAt || 0) - (a.doneAt || a.ignoredAt || 0));
    return header('Reminders', { back: '#/calendar' }) + `
      ${open.length ? '<div class="list">' + open.map(r => reminderRow(r, true)).join('') + '</div>' : '<p class="empty">No reminders yet. Tap Add reminder.</p>'}
      <a class="btn main block" href="#/reminder/new">Add reminder</a>
      ${past.length ? `<button class="linkish" data-act="rem-past">${ui.remShowDone ? 'Hide' : 'Show'} done and ignored (${past.length})</button>
        ${ui.remShowDone ? '<div class="list">' + past.map(r => reminderRow(r, true)).join('') + '</div>' : ''}` : ''}`;
  }
  actions['rem-past'] = () => { ui.remShowDone = !ui.remShowDone; render(); };
  ext.screens.reminders = { render: screenReminders, tab: 'calendar' };

  /* ---------------- REMINDER TYPES ---------------- */
  ext.kinds.reminderTypes = {
    label: 'Reminder type',
    list(includeHidden) {
      const out = [];
      (D.reminderTypes || []).forEach(t => { const id = 'b:' + t.id; if (includeHidden || !st().hidden.reminderTypes.includes(id)) out.push({ id, name: t.name, desc: t.desc, repeat: t.repeat, builtIn: true }); });
      st().own.reminderTypes.forEach(t => out.push({ id: t.id, name: t.name, desc: t.desc, repeat: t.repeat, builtIn: false }));
      return A.sortKind('reminderTypes', out);
    },
    edit: id => id.startsWith('b:') ? '#/make?from=' + enc(id) : '#/make/' + enc(id),
    duplicate(id) {
      const t = ext.kinds.reminderTypes.list(true).find(x => x.id === id); if (!t) return;
      const rec = { id: 'o:' + S.uid(), type: 'remtype', name: t.name + ' (copy)', desc: t.desc, repeat: t.repeat ? Object.assign({}, t.repeat) : null };
      st().own.reminderTypes.push(rec); S.save();
      toast('Made a copy: ' + rec.name + '.', () => { st().own.reminderTypes = st().own.reminderTypes.filter(x => x.id !== rec.id); });
    }
  };
  function screenRemTypes() {
    const list = ext.kinds.reminderTypes.list();
    return header('Reminder types', { back: '#/calendar' }) + `
      <p class="small">Tap one to start a reminder with its name, notes and repeat filled in.</p>
      ${list.length ? '<div class="list">' + list.map(t => `<div class="item"><a class="main-tap" href="#/reminder/new?type=${enc(t.id)}"><div class="name">${esc(t.name)}</div><div class="sub">${esc(L.repeatText(t.repeat))}${t.builtIn ? '' : ' · Made by me'}</div></a>
        <button class="more" data-act="menu" data-kind="reminderTypes" data-id="${esc(t.id)}" aria-label="More for ${esc(t.name)}">⋯</button></div>`).join('') + '</div>' : '<p class="empty">No reminder types. Tap Make a reminder type.</p>'}
      <a class="btn block" href="#/make?t=remtype">Make a reminder type</a>
      <p class="small">The repeat on a built-in type is only a starting point. Use what the maker, the code or your company asks for.</p>`;
  }
  ext.screens.remtypes = { render: screenRemTypes, tab: 'calendar' };

  /* ---------------- NEW / EDIT REMINDER ---------------- */
  function remDraft() {
    const dr = st().drafts;
    if (!dr.reminder) dr.reminder = { title: '', desc: '', date: todayStr(), repeatOn: false, every: 1, unit: 'months', from: 'done', jobId: null, typeId: '' };
    return dr.reminder;
  }
  function applyType(d, id) {
    const t = ext.kinds.reminderTypes.list(true).find(x => x.id === id); if (!t) return;
    const prev = d.typeId ? ext.kinds.reminderTypes.list(true).find(x => x.id === d.typeId) : null;
    if (!d.title.trim() || (prev && d.title === prev.name)) d.title = t.name;
    if (!d.desc.trim() || (prev && d.desc === prev.desc)) d.desc = t.desc || '';
    d.repeatOn = !!t.repeat;
    if (t.repeat) { d.every = t.repeat.every; d.unit = t.repeat.unit; d.from = t.repeat.from || 'done'; }
    d.typeId = id;
  }
  function screenReminder(r) {
    const isNew = r.a === 'new';
    let v, target;
    if (isNew) {
      const d = remDraft();
      let changed = false;
      if (r.q.get('date') && /^\d{4}-\d{2}-\d{2}$/.test(r.q.get('date'))) { d.date = r.q.get('date'); changed = true; }
      if (r.q.get('job')) { d.jobId = H.job(r.q.get('job')) ? r.q.get('job') : null; changed = true; }
      if (r.q.get('type')) { applyType(d, r.q.get('type')); changed = true; }
      if (changed) { history.replaceState(null, '', '#/reminder/new'); ui.lastHash = '#/reminder/new'; S.save(); }
      v = d; target = '';
    } else {
      const rec = findRem(r.a); if (!rec) return A.notFound('That reminder is not here anymore.');
      v = { title: rec.title, desc: rec.desc, date: rec.date, repeatOn: !!rec.repeat, every: rec.repeat ? rec.repeat.every : 1, unit: rec.repeat ? rec.repeat.unit : 'months', from: rec.repeat ? rec.repeat.from || 'done' : 'done', jobId: rec.jobId };
      target = rec.id;
    }
    const f = name => `data-in="rem-f" data-id="${esc(target)}" data-f="${name}"`;
    const types = isNew ? ext.kinds.reminderTypes.list() : [];
    const s = isNew ? null : L.reminderStatus(findRem(target), new Date());
    return header(isNew ? 'New reminder' : 'Reminder', { back: '#/calendar' }) + `
      ${s ? `<div class="small">${H.badge(s.code)} ${esc(s.line)}</div>` : ''}
      ${types.length ? `<div class="label">START FROM A TYPE (optional)</div><div class="chips" role="group" aria-label="Reminder type">${types.map(t => `<button class="chip ${v.typeId === t.id ? 'on' : ''}" data-act="rem-type" data-id="${esc(t.id)}" aria-pressed="${v.typeId === t.id}">${esc(t.name)}</button>`).join('')}</div>` : ''}
      <label class="field">Title<input class="input" id="rem-title" ${f('title')} value="${esc(v.title)}" placeholder="What is it?" autocomplete="off"></label>
      <div id="rem-err" class="small" style="color:var(--red)"></div>
      <label class="field">Description<input class="input" ${f('desc')} value="${esc(v.desc)}" placeholder="Details (optional)" autocomplete="off"></label>
      <label class="field">Date<input class="input" type="date" id="rem-date" ${f('date')} value="${esc(v.date)}"></label>
      <div class="label">REPEAT</div>
      <div class="rep-row"><button class="btn ${v.repeatOn ? 'line' : 'main'}" data-act="rem-rep" data-id="${esc(target)}" data-on="0" aria-pressed="${!v.repeatOn}">Never</button>
        <button class="btn ${v.repeatOn ? 'main' : 'line'}" data-act="rem-rep" data-id="${esc(target)}" data-on="1" aria-pressed="${!!v.repeatOn}">Repeat</button></div>
      <div class="rep-row">${v.repeatOn ? `<span style="flex:none;font-weight:700">Every</span><input class="input mono" type="number" min="1" step="1" inputmode="numeric" aria-label="How many" ${f('every')} value="${esc(v.every)}" style="width:72px;flex:none;text-align:center">
          <select class="input" aria-label="Days, weeks, months or years" ${f('unit')}>${UNITS.map(u => `<option value="${u}" ${v.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select>` : ''}</div>
      <p class="small">Choose never, or every number of days, weeks, months or years. When you complete it, the next one is scheduled for you.${v.typeId && v.typeId.startsWith('b:') && v.repeatOn ? ' The repeat from a type is only a starting point: use what the maker, code or your company asks for.' : ''}</p>
      <details ${v.jobId || (v.repeatOn && v.from === 'due') ? 'open' : ''}><summary class="btn line block">More (optional) · Job, how it repeats</summary>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
          <div class="card tint" style="display:flex;align-items:center;gap:8px;padding:8px 12px"><div style="flex:1"><div class="label">JOB</div><b>${v.jobId ? esc(H.jobName(v.jobId)) : 'Not in a job'}</b></div>
            <button class="btn line" data-act="rem-pickjob" data-id="${esc(target)}">Change</button></div>
          ${v.repeatOn ? `<div class="label">COUNT THE NEXT ONE FROM</div>
            <label class="radio"><input type="radio" name="remfrom" value="done" ${f('from')} ${v.from !== 'due' ? 'checked' : ''}><span><b>The day I complete it.</b> Good for calibrations and service.</span></label>
            <label class="radio"><input type="radio" name="remfrom" value="due" ${f('from')} ${v.from === 'due' ? 'checked' : ''}><span><b>The due date.</b> Good for fixed deadlines, like the 15th of each month.</span></label>` : ''}
        </div></details>
      ${isNew ? `<button class="btn main block" data-act="rem-save">Save reminder</button><button class="btn block" data-act="rem-cancel">Cancel</button>`
        : `<button class="btn main block" data-act="back" data-to="#/calendar">Done</button>
          <button class="btn line block" data-act="rem-ics" data-id="${esc(target)}">Add to my phone's calendar</button>
          <button class="btn line block" data-act="rem-del" data-id="${esc(target)}">Delete reminder</button>
          <p class="small">Everything saves by itself.</p>`}`;
  }
  const remTarget = el => el.dataset.id ? findRem(el.dataset.id) : remDraft();
  inputs['rem-f'] = el => {
    const isDraft = !el.dataset.id, t = remTarget(el); if (!t) return;
    const fname = el.dataset.f, err = document.getElementById('rem-err');
    if (fname === 'title') {
      if (!isDraft && !el.value.trim()) { err.textContent = 'A reminder needs a title. The old one is kept until you type one.'; return; }
      t.title = el.value; err.textContent = '';
    } else if (fname === 'date') {
      if (!el.value) { if (!isDraft) err.textContent = 'Pick a date. The old date is kept.'; return; }
      t.date = el.value; err.textContent = '';
    } else if (fname === 'every' || fname === 'unit' || fname === 'from') {
      const val = fname === 'every' ? Math.max(1, Math.round(Number(el.value) || 1)) : el.value;
      if (fname === 'every' && el.value === '') return;
      if (isDraft) t[fname] = val; else if (t.repeat) t.repeat[fname] = val;
    } else t[fname] = el.value;
    S.save();
  };
  actions['rem-type'] = el => { const d = remDraft(); if (d.typeId === el.dataset.id) d.typeId = ''; else applyType(d, el.dataset.id); S.save(); render(); };
  actions['rem-rep'] = el => {
    const on = el.dataset.on === '1';
    if (!el.dataset.id) { remDraft().repeatOn = on; }
    else { const r = findRem(el.dataset.id); if (!r) return; r.repeat = on ? (r.repeat || { every: 1, unit: 'months', from: 'done' }) : null; }
    S.save(); render();
  };
  actions['rem-pickjob'] = el => {
    ext.pickJob({ title: 'Which job?', allowNone: true }, jid => {
      if (el.dataset.id) { const r = findRem(el.dataset.id); if (r) r.jobId = jid; } else remDraft().jobId = jid;
      S.save(); render();
    });
  };
  actions['rem-save'] = () => {
    const d = remDraft(), err = document.getElementById('rem-err');
    if (!d.title.trim()) { err.textContent = 'Type what the reminder is for.'; document.getElementById('rem-title').focus(); return; }
    if (!d.date) { err.textContent = 'Pick a date.'; document.getElementById('rem-date').focus(); return; }
    const r = newRem({ title: d.title.trim(), desc: (d.desc || '').trim(), date: d.date, jobId: d.jobId || null,
      repeat: d.repeatOn ? { every: Math.max(1, Math.round(Number(d.every) || 1)), unit: d.unit, from: d.from === 'due' ? 'due' : 'done' } : null });
    rems().push(r);
    delete st().drafts.reminder;
    ui.calDay = r.date; ui.calMonth = r.date.slice(0, 7);
    S.save();
    A.back('#/calendar');
    const s = L.reminderStatus(r, new Date());
    toast('Saved: ' + r.title + '. ' + s.line + '.', () => { st().reminders = rems().filter(x => x.id !== r.id); });
  };
  actions['rem-cancel'] = () => { delete st().drafts.reminder; S.save(); A.back('#/calendar'); };
  ext.screens.reminder = { render: screenReminder, tab: 'calendar' };

  /* ---------------- Search ---------------- */
  ext.searchers.push((hit, item) => {
    const list = rems().filter(r => r.status !== 'ignored' && hit([r.title, r.desc].join(' ')));
    if (!list.length) return '';
    return '<h2>Reminders</h2><div class="list">' + list.map(r => item('#/reminder/' + r.id, r.title, [r.jobId ? H.jobName(r.jobId) : '', L.reminderStatus(r, new Date()).line].filter(Boolean).join(' · '))).join('') + '</div>';
  });

  /* ---------------- Notifications (only where the browser allows) ---------------- */
  function dueNow() {
    return H.urgentTasks().filter(x => x.s.code === 'OVERDUE' || x.s.code === 'TODAY').map(x => ({ id: x.t.id, title: x.t.title }));
  }
  function notifyDue() {
    const rs = st().remind;
    if (!rs.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    const today = todayStr();
    const sent = (rs.sent && rs.sent[today]) || [];
    const fresh = dueNow().filter(x => !sent.includes(x.id));
    if (!fresh.length) return;
    const title = fresh.length === 1 ? 'Due: ' + fresh[0].title : fresh.length + ' things are due';
    const body = fresh.slice(0, 4).map(x => x.title).join('\n') + (fresh.length > 4 ? '\n…' : '');
    const show = () => { try { new Notification(title, { body, tag: 'due' }); } catch (e) { /* not allowed */ } };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(reg => reg.showNotification(title, { body, tag: 'due' })).catch(show);
    else show();
    rs.sent = { [today]: sent.concat(fresh.map(x => x.id)) };
    S.save();
  }
  ext.onStart.push(() => setTimeout(notifyDue, 1500));
  setInterval(notifyDue, 15 * 60000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (ui.renderDay && ui.renderDay !== todayStr()) render(); // a new day: statuses change
    notifyDue();
  });
  ext.afterRender.push(() => { ui.renderDay = todayStr(); });

  const prevSettings = ext.settingsExtra;
  ext.settingsExtra = () => {
    const rs = st().remind, can = 'Notification' in window, perm = can ? Notification.permission : 'unsupported';
    return (prevSettings ? prevSettings() : '') + `<div class="card"><div class="label">REMINDERS</div>
      <p class="small" style="color:var(--text);margin-top:4px">The bell on Today and the banner always show what is due.</p>
      <div style="margin-top:8px">${can && perm !== 'denied'
        ? `<button class="btn line block" data-act="rem-notify">${rs.notify && perm === 'granted' ? 'Turn off phone notifications for reminders' : 'Turn on phone notifications for reminders'}</button>`
        : '<p class="small">This browser won\'t show notifications.</p>'}
      <p class="small" style="margin-top:6px">Notifications only come while the app is open or in the background, and only where the browser allows them. iPhone may not show them at all. For an alert you can count on, open a reminder and tap <b>Add to my phone's calendar</b>.</p></div></div>`;
  };
  actions['rem-notify'] = async () => {
    const rs = st().remind;
    if (rs.notify && Notification.permission === 'granted') { rs.notify = false; S.save(); render(); return; }
    try { const p = await Notification.requestPermission(); rs.notify = p === 'granted'; if (p !== 'granted') toast('Notifications are not allowed in this browser.'); else notifyDue(); }
    catch (e) { toast('Notifications are not available here.'); }
    S.save(); render();
  };
})();
