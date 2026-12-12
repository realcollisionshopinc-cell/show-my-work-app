/* Show My Work - stage 2: Today, jobs, timer, tasks, checklists, templates, photos */
(function () {
  'use strict';
  const A = window.SMWApp, L = window.SMWLogic, P = window.SMWPhotos;
  const { S, D, st, esc, go, header, icon, toast, sheet, closeSheet, render, actions, inputs, ext, ui } = A;
  const now = () => Date.now();
  const enc = encodeURIComponent;
  ui.showDone = ui.showDone || {};

  /* ---------------- Small helpers ---------------- */
  const job = id => st().jobs.find(j => j.id === id) || null;
  const jobName = id => { const j = job(id); return j ? j.name : ''; };
  ext.jobName = jobName;
  const todayStr = () => L.dateStr(new Date());
  const t12 = ms => new Date(ms).toLocaleTimeString(SMWLOC(), { hour: 'numeric', minute: '2-digit' });
  function whenText(ms) {
    const d = new Date(ms), today = L.dateStr(new Date()), ds = L.dateStr(d);
    if (ds === today) return t12(ms);
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (ds === L.dateStr(y)) return 'yesterday at ' + t12(ms);
    return d.toLocaleDateString(SMWLOC(), { weekday: 'short', month: 'short', day: 'numeric' }) + ' at ' + t12(ms);
  }
  function toLocalInput(ms) {
    const d = new Date(ms), p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function fromLocalInput(s) { if (!s) return null; const t = new Date(s).getTime(); return isFinite(t) ? t : null; }
  const BADGE = { OVERDUE: 'red', TODAY: 'amber', SOON: 'amber', LATER: 'gray', DONE: 'green', ACTIVE: 'sage', 'ON HOLD': 'gray', 'NEEDS REVIEW': 'amber', IGNORED: 'gray' };
  const badge = code => code ? `<span class="badge ${BADGE[code] || 'gray'}">${esc(code)}</span>` : '';
  const checkSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
  const bellSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/></svg>';

  function jobTasks(jobId) { return st().tasks.filter(t => t.jobId === jobId && t.status !== 'ignored'); }
  function taskCount(jobId) { const all = jobTasks(jobId); return { done: all.filter(t => t.status === 'done').length, total: all.length }; }
  function jobStatusCode(j) { return j.status === 'hold' ? 'ON HOLD' : j.status === 'done' ? 'DONE' : 'ACTIVE'; }
  function jobsSorted() {
    const rank = { active: 0, hold: 1, done: 2 };
    const pins = st().pinned.jobs;
    return st().jobs.slice().sort((a, b) => {
      const pa = pins.includes(a.id) ? 0 : 1, pb = pins.includes(b.id) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return (rank[a.status] || 0) - (rank[b.status] || 0) || (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  /* ---------------- Reusable checklists and job templates ---------------- */
  ext.kinds.checklists = {
    label: 'Checklist',
    list(includeHidden) {
      const out = [];
      D.checklists.forEach(c => { const id = 'b:' + c.id; if (includeHidden || !st().hidden.checklists.includes(id)) out.push({ id, name: c.name, items: c.items, builtIn: true }); });
      st().own.checklists.forEach(c => out.push({ id: c.id, name: c.name, items: c.items, builtIn: false }));
      return A.sortKind('checklists', out);
    },
    edit: id => id.startsWith('b:') ? '#/make?from=' + enc(id) : '#/make/' + enc(id),
    duplicate(id) {
      const c = ext.kinds.checklists.list(true).find(x => x.id === id); if (!c) return;
      const rec = { id: 'o:' + S.uid(), type: 'checklist', name: c.name + ' (copy)', items: c.items.slice() };
      st().own.checklists.push(rec); S.save();
      toast('Made a copy: ' + rec.name + '.', () => { st().own.checklists = st().own.checklists.filter(x => x.id !== rec.id); });
    }
  };
  function templateFull(id) {
    if (id.startsWith('b:')) {
      const t = D.templates.find(x => 'b:' + x.id === id); if (!t) return null;
      return { id, name: t.name, builtIn: true,
        checklists: t.checklists.map(cid => D.checklists.find(c => c.id === cid)).filter(Boolean).map(c => ({ name: c.name, items: c.items.slice() })),
        tasks: t.tasks.map(x => Object.assign({}, x)), reminders: (t.reminders || []).map(x => Object.assign({}, x)) };
    }
    const t = st().own.templates.find(x => x.id === id);
    return t ? Object.assign({ builtIn: false, reminders: [] }, t) : null;
  }
  ext.kinds.templates = {
    label: 'Job template',
    list(includeHidden) {
      const out = [];
      D.templates.forEach(t => { const id = 'b:' + t.id; if (includeHidden || !st().hidden.templates.includes(id)) out.push(templateFull(id)); });
      st().own.templates.forEach(t => out.push(templateFull(t.id)));
      return A.sortKind('templates', out);
    },
    edit(id) {
      if (!id.startsWith('b:')) return '#/template/' + enc(id);
      const t = templateFull(id);
      const rec = { id: 'o:' + S.uid(), name: t.name, checklists: t.checklists, tasks: t.tasks, reminders: t.reminders, replaces: id };
      st().own.templates.push(rec);
      if (!st().hidden.templates.includes(id)) st().hidden.templates.push(id);
      S.save(); toast('Saved as your own copy. The original is in Hidden items.');
      return '#/template/' + enc(rec.id);
    },
    duplicate(id) {
      const t = templateFull(id); if (!t) return;
      const rec = { id: 'o:' + S.uid(), name: t.name + ' (copy)', checklists: JSON.parse(JSON.stringify(t.checklists)), tasks: JSON.parse(JSON.stringify(t.tasks)), reminders: JSON.parse(JSON.stringify(t.reminders || [])) };
      st().own.templates.push(rec); S.save();
      toast('Made a copy: ' + rec.name + '.', () => { st().own.templates = st().own.templates.filter(x => x.id !== rec.id); });
    }
  };
  function newChecklist(name, items) {
    return { id: S.uid(), name, items: items.map(text => ({ id: S.uid(), text, done: false, doneAt: null })) };
  }

  /* ---------------- Picking a job ---------------- */
  ext.pickJob = function (opts, cb) {
    const list = jobsSorted().filter(j => j.status !== 'done');
    const last = st().lastJob;
    list.sort((a, b) => (b.id === last) - (a.id === last));
    ui.pickCb = cb;
    sheet(opts.title || 'Pick a job',
      (list.length ? list.map(j => `<button class="btn ${j.id === last ? 'main' : 'line'} block" data-act="pick-job" data-id="${esc(j.id)}">${esc(j.name)}</button>`).join('') : '<p class="empty">No open jobs yet.</p>') +
      `<div class="in-row"><input class="input" id="pick-new" placeholder="New job name" autocomplete="off"><button class="btn" data-act="pick-new">Create</button></div>` +
      (opts.allowNone ? '<button class="btn line block" data-act="pick-job" data-id="">Not in a job</button>' : ''));
  };
  actions['pick-job'] = el => { const cb = ui.pickCb; closeSheet(); if (cb) cb(el.dataset.id || null); };
  actions['pick-new'] = () => {
    const name = (document.getElementById('pick-new').value || '').trim();
    if (!name) { document.getElementById('pick-new').focus(); return; }
    const j = createJob({ name });
    const cb = ui.pickCb; closeSheet(); if (cb) cb(j.id);
  };

  /* ---------------- Creating jobs ---------------- */
  function createJob(d) {
    const j = {
      id: 'j' + S.uid(), name: d.name.trim(), client: (d.client || '').trim(), startDate: d.startDate || todayStr(),
      notes: d.notes || '', status: 'active', statusAt: now(), createdAt: now(), checklists: [], bom: []
    };
    if (d.templateId) {
      const t = templateFull(d.templateId);
      if (t) {
        j.templateName = t.name;
        t.checklists.forEach(c => j.checklists.push(newChecklist(c.name, c.items)));
        t.tasks.forEach(x => st().tasks.push(Object.assign(blankTask(j.id), {
          title: x.title, desc: x.desc || '', priority: x.priority || 'normal', repeat: x.repeat || null,
          deadline: x.dueDays != null && x.dueDays !== '' ? L.addInterval(j.startDate, Math.max(1, x.dueDays), 'days') : ''
        }, x.dueDays === 0 ? { deadline: j.startDate } : {})));
      }
    }
    if (d.fromJobId) {
      const src = job(d.fromJobId);
      if (src) {
        src.checklists.forEach(c => j.checklists.push(newChecklist(c.name, c.items.map(i => i.text))));
        (src.bom || []).forEach(b => j.bom.push({ id: S.uid(), materialId: b.materialId, qty: b.qty }));
        st().tasks.filter(t => t.jobId === src.id && t.status !== 'ignored').forEach(t => st().tasks.push(Object.assign(blankTask(j.id), {
          title: t.title, desc: t.desc, priority: t.priority, repeat: t.repeat, deadline: ''
        })));
      }
    }
    (ext.jobCreated || []).forEach(fn => fn(j, d.templateId ? templateFull(d.templateId) : null, d.fromJobId ? job(d.fromJobId) : null));
    st().jobs.push(j);
    st().lastJob = j.id;
    S.save();
    return j;
  }
  function blankTask(jobId) {
    return { id: 't' + S.uid(), jobId, title: '', deadline: '', time: '', desc: '', priority: 'normal', repeat: null, status: 'open', doneAt: null, createdAt: now() };
  }

  /* ---------------- Timer ---------------- */
  function startTimer(jobId) {
    const r = L.running(st());
    if (r && r.check) { showCheck(true); return; }
    if (r && r.jobId === jobId) return;
    if (r) {
      ui.pendingStart = jobId;
      sheet('Only one timer at a time',
        `<p>Stop <b>${esc(jobName(r.jobId))}</b> and start <b>${esc(jobName(jobId))}</b>?</p>
         <button class="btn main block" data-act="timer-switch">Stop it and start this one</button>
         <button class="btn line block" data-act="close-sheet">Keep ${esc(jobName(r.jobId))} running</button>`);
      return;
    }
    L.start(st(), jobId, now(), 'e' + S.uid());
    st().lastJob = jobId;
    S.save(); render();
    toast('Timer started on ' + jobName(jobId) + '.');
  }
  function stopTimer() {
    const r = L.running(st());
    if (!r) return;
    if (r.check) { showCheck(true); return; }
    L.stop(st(), now());
    S.save(); render();
    toast('Stopped. ' + L.hours(L.entryMs(r, now())) + ' on ' + jobName(r.jobId) + '.', () => { r.end = null; });
  }
  actions['timer-start'] = el => startTimer(el.dataset.job);
  actions['timer-stop'] = () => stopTimer();
  actions['timer-switch'] = () => {
    closeSheet();
    const r = L.running(st()); if (r && !r.check) L.stop(st(), now());
    const jid = ui.pendingStart; ui.pendingStart = null;
    if (jid) { L.start(st(), jid, now(), 'e' + S.uid()); st().lastJob = jid; }
    S.save(); render(); toast('Timer started on ' + jobName(jid) + '.');
  };

  // The one pop-up allowed to interrupt: a timer left running while the app was away.
  function pendingEntry() { const r = L.running(st()); return r && r.check ? r : null; }
  function showCheck(force) {
    const e = pendingEntry();
    if (!e) return;
    if (!force && ui.checkDismissed === e.id) return;
    if (document.getElementById('sheet')) return;
    const c = e.check, n = now();
    const toLast = c.lastSeen - e.start, toNow = n - e.start;
    sheet('Your timer was still running', `
      <div class="card"><div style="font-weight:800;font-size:17px">${esc(jobName(e.jobId))}</div>
        <p style="margin-top:4px">Started ${esc(whenText(e.start))}. You were last here ${esc(whenText(c.lastSeen))}. It is now ${esc(t12(n))}.</p>
        <p style="margin-top:4px"><b>No time has been counted yet.</b></p></div>
      ${c.forgotten ? `<div class="card warn">More than ${L.limitHours(st())} hours without opening the app, so this entry is marked <b>Needs review</b>.</div>` : ''}
      <button class="btn main block" data-act="check" data-c="last">Stop at ${esc(t12(c.lastSeen))} (${esc(L.hours(toLast))})</button>
      <button class="btn line block" data-act="check" data-c="now">I was still working, stop now (${esc(L.hours(toNow))})</button>
      <button class="btn line block" data-act="check-pick">Pick a time</button>
      <div id="check-pick" hidden><label class="field">When did you stop?<input class="input" type="datetime-local" id="check-time" value="${esc(toLocalInput(c.lastSeen))}" min="${esc(toLocalInput(e.start))}" max="${esc(toLocalInput(n))}"></label>
        <div id="check-err" class="small" style="color:var(--red)"></div>
        <button class="btn main block" data-act="check" data-c="pick" style="margin-top:8px">Stop at this time</button></div>
      <button class="btn line block" data-act="check" data-c="keep">Keep it running</button>
      <p class="small">Nothing is added until you choose. Over ${L.limitHours(st())} hours without opening the app is marked Needs review.</p>`);
    // Closing with ✕ keeps the choice waiting (the bar at the bottom says so).
    const bd = document.getElementById('sheet');
    const mark = () => { ui.checkDismissed = e.id; };
    bd.querySelector('[data-act="close-sheet"]').addEventListener('click', mark);
    bd.addEventListener('click', ev => { if (ev.target === bd) mark(); });
  }
  actions['check-pick'] = () => { const b = document.getElementById('check-pick'); if (b) { b.hidden = false; document.getElementById('check-time').focus(); } };
  actions.check = el => {
    const e = pendingEntry(); if (!e) { closeSheet(); return; }
    const choice = el.dataset.c;
    const pick = choice === 'pick' ? fromLocalInput(document.getElementById('check-time').value) : null;
    const r = L.resolve(st(), e.id, choice, pick, now());
    if (!r.ok) { const er = document.getElementById('check-err'); if (er) er.textContent = r.msg; else toast(r.msg); return; }
    S.saveNow(); closeSheet(); render();
    toast(choice === 'keep' ? 'Timer is still running.' : 'Logged ' + L.hours(L.entryMs(e, now())) + ' on ' + jobName(e.jobId) + '.');
  };
  actions['check-open'] = () => showCheck(true);

  // Running-timer bar on every screen
  function timerBar() {
    const el = document.getElementById('timerbar'); if (!el) return;
    const r = L.running(st());
    document.body.classList.toggle('has-timer', !!r);
    if (!r) { el.innerHTML = ''; return; }
    if (r.check) {
      el.innerHTML = `<div class="tbar warn-bar"><div class="tb-text"><b>Timer needs your choice</b><div class="small" style="color:inherit">${esc(jobName(r.jobId))}</div></div><button class="btn main" data-act="check-open">Choose</button></div>`;
      return;
    }
    el.innerHTML = `<div class="tbar"><a class="tb-text" href="#/job/${esc(r.jobId)}"><span class="dot" aria-hidden="true"></span><b>${esc(jobName(r.jobId))}</b> <span class="mono" data-live="clock">${L.clock(now() - r.start)}</span></a><button class="btn stop" data-act="timer-stop">Stop</button></div>`;
  }
  function tick() {
    const r = L.running(st());
    document.querySelectorAll('[data-live="clock"]').forEach(s => { s.textContent = r && !r.check ? L.clock(now() - r.start) : ''; });
    document.querySelectorAll('[data-live="jobhours"]').forEach(s => { s.textContent = L.hours(L.jobMs(st(), s.dataset.job, now())); });
  }
  ext.afterRender.push(() => { timerBar(); P.fill(); if (pendingEntry()) setTimeout(() => showCheck(false), 0); });

  // Last seen + the check when coming back
  function cameBack() {
    const e = L.checkOnOpen(st(), now());
    L.heartbeat(st(), now());
    S.saveNow();
    return e;
  }
  ext.onStart.push(() => { cameBack(); });
  setInterval(() => { if (document.visibilityState === 'visible') { L.heartbeat(st(), now()); S.save(); } }, 60000);
  setInterval(tick, 1000);
  let notifyTimer = null;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      L.heartbeat(st(), now()); S.saveNow();
      scheduleNotify();
    } else {
      clearTimeout(notifyTimer);
      const e = cameBack();
      if (e) { ui.checkDismissed = null; render(); }
      else timerBar();
    }
  });
  window.addEventListener('pagehide', () => { L.heartbeat(st(), now()); S.saveNow(); });

  // Gentle notification after the limit, only where the browser allows it (usually not on iPhone).
  function scheduleNotify() {
    clearTimeout(notifyTimer);
    const r = L.running(st());
    if (!r || r.check || !st().timer.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    notifyTimer = setTimeout(() => {
      const title = 'Is your timer still on?', body = jobName(r.jobId) + ' has been running a long time.';
      if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(reg => reg.showNotification(title, { body, tag: 'timer' })).catch(() => { try { new Notification(title, { body }); } catch (e) { /* not allowed */ } });
      else { try { new Notification(title, { body }); } catch (e) { /* not allowed */ } }
    }, L.limitHours(st()) * L.HOUR);
  }

  ext.settingsExtra = () => {
    const t = st().timer;
    const can = 'Notification' in window;
    const perm = can ? Notification.permission : 'unsupported';
    return `<div class="card"><div class="label">TIMER</div>
      <label class="field" style="margin-top:6px">Safety limit (hours) <span class="hint">A timer left this long without opening the app is marked Needs review. At least 1.</span>
        <input class="input" type="number" min="1" step="1" inputmode="numeric" data-in="limit" value="${esc(t.limitHours)}"></label>
      <div style="margin-top:10px">${can && perm !== 'denied'
        ? `<button class="btn line block" data-act="notify-toggle">${t.notify && perm === 'granted' ? 'Turn off the "Is your timer still on?" reminder' : 'Turn on the "Is your timer still on?" reminder'}</button>`
        : '<p class="small">This browser won\'t show reminder notifications.</p>'}
      <p class="small" style="margin-top:6px">Phone notifications only work where the browser allows them, and on iPhone they usually won't. The check when you come back to the app always works.</p></div></div>
      <a class="btn line" href="#/library">Checklists and job templates</a>`;
  };
  inputs.limit = el => {
    if (el.value === '' || !isFinite(Number(el.value))) return; // keep the old limit while typing
    st().timer.limitHours = Math.max(1, Math.round(Number(el.value))); S.save();
  };
  actions['notify-toggle'] = async () => {
    const t = st().timer;
    if (t.notify && Notification.permission === 'granted') { t.notify = false; S.save(); render(); return; }
    try { const p = await Notification.requestPermission(); t.notify = p === 'granted'; if (p !== 'granted') toast('Notifications are not allowed in this browser.'); }
    catch (e) { toast('Notifications are not available here.'); }
    S.save(); render();
  };

  /* ---------------- Task row (used on Today and in jobs) ---------------- */
  function taskRow(t, showJob) {
    const s = L.taskStatus(t, new Date());
    const done = t.status === 'done';
    const extra = [showJob ? jobName(t.jobId) : '', t.priority === 'high' ? 'High priority' : '', t.repeat ? 'Repeats every ' + (t.repeat.every > 1 ? t.repeat.every + ' ' : '') + (t.repeat.every > 1 ? t.repeat.unit : t.repeat.unit.replace(/s$/, '')) : ''].filter(Boolean).join(' · ');
    return `<div class="card task ${done ? 'is-done' : ''}">
      <div class="task-top"><div style="flex:1;min-width:0"><a class="name task-name" href="#/task/${esc(t.id)}">${esc(t.title)}</a>${extra ? `<div class="small">${esc(extra)}</div>` : ''}</div>
        <button class="circle ${done ? 'on' : ''}" data-act="task-done" data-id="${esc(t.id)}" aria-label="${done ? 'Mark ' + esc(t.title) + ' not done' : 'Mark ' + esc(t.title) + ' complete'}" aria-pressed="${done}">${checkSvg}</button></div>
      <div class="task-bottom">${badge(s.code)}<span class="small task-line">${esc(s.line)}</span>
        ${done ? '' : `<button class="linkish" data-act="task-ignore" data-id="${esc(t.id)}">Ignore</button>`}
        <button class="more" data-act="task-menu" data-id="${esc(t.id)}" aria-label="More for ${esc(t.title)}">⋯</button></div></div>`;
  }
  const findTask = id => st().tasks.find(t => t.id === id);
  actions['task-done'] = el => {
    const t = findTask(el.dataset.id); if (!t) return;
    if (t.status === 'done') {
      t.status = 'open'; t.doneAt = null;
      // Taking back a completed repeat also takes back the next one it made, if it is still open.
      const k = st().tasks.findIndex(x => x.id === t.nextId && x.status === 'open');
      if (k >= 0) st().tasks.splice(k, 1);
      delete t.nextId; S.save(); render(); return;
    }
    t.status = 'done'; t.doneAt = now();
    const next = L.nextRepeat(t, 't' + S.uid(), now());
    if (next) { delete next.nextId; st().tasks.push(next); t.nextId = next.id; }
    S.save(); render();
    toast('Done: ' + t.title + (next ? '. Next one is due ' + L.shortDate(next.deadline) + '.' : '.'), () => {
      t.status = 'open'; t.doneAt = null; if (next) st().tasks = st().tasks.filter(x => x.id !== next.id);
    });
  };
  actions['task-ignore'] = el => {
    const t = findTask(el.dataset.id); if (!t) return;
    t.status = 'ignored'; t.ignoredAt = now();
    const next = L.nextRepeat(t, 't' + S.uid(), now());
    if (next) st().tasks.push(next);
    S.save(); render();
    toast('Ignored: ' + t.title + '.', () => { t.status = 'open'; delete t.ignoredAt; if (next) st().tasks = st().tasks.filter(x => x.id !== next.id); });
  };
  actions['task-menu'] = el => {
    const t = findTask(el.dataset.id); if (!t) return;
    sheet(t.title, `<a class="btn line block" href="#/task/${esc(t.id)}">Edit</a>
      <button class="btn line block" data-act="task-move" data-id="${esc(t.id)}">Move to another job</button>
      <button class="btn line block" data-act="task-dup" data-id="${esc(t.id)}">Duplicate</button>
      <button class="btn line block" data-act="task-del" data-id="${esc(t.id)}">Delete</button>
      <p class="small">You can undo a delete for 10 seconds.</p>`);
  };
  actions['task-move'] = el => {
    const t = findTask(el.dataset.id); if (!t) return;
    ext.pickJob({ title: 'Move to which job?' }, jid => { if (!jid) return; const old = t.jobId; t.jobId = jid; S.save(); render(); toast('Moved to ' + jobName(jid) + '.', () => { t.jobId = old; }); });
  };
  actions['task-dup'] = el => {
    const t = findTask(el.dataset.id); if (!t) return;
    const c = Object.assign({}, t, { id: 't' + S.uid(), status: 'open', doneAt: null, createdAt: now(), title: t.title + ' (copy)' });
    st().tasks.push(c); S.save(); closeSheet(); render();
    toast('Made a copy.', () => { st().tasks = st().tasks.filter(x => x.id !== c.id); });
  };
  actions['task-del'] = el => {
    const i = st().tasks.findIndex(t => t.id === el.dataset.id); if (i < 0) return;
    const [t] = st().tasks.splice(i, 1); S.save(); closeSheet();
    const r = A.parseRoute();
    if (r.name === 'task') go(t.jobId ? '#/job/' + t.jobId : '#/today'); else render();
    toast('Deleted: ' + t.title + '.', () => st().tasks.splice(i, 0, t));
  };

  /* ---------------- TODAY ---------------- */
  // Open tasks and reminders due within 7 days (and everything overdue), soonest first.
  function urgentTasks() {
    const d = new Date(), today = L.dateStr(d);
    const list = st().tasks.filter(t => t.status === 'open' && t.deadline && L.diffDays(t.deadline, today) <= 7)
      .map(t => ({ kind: 'task', t, s: L.taskStatus(t, d), key: t.deadline + (t.time || '99:99') }));
    (st().reminders || []).filter(r => r.status === 'open' && r.date && L.diffDays(r.date, today) <= 7)
      .forEach(r => list.push({ kind: 'reminder', t: r, s: L.reminderStatus(r, d), key: r.date + '99:99' }));
    return list.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  }
  const dueRow = (x, showJob) => x.kind === 'reminder' && ext.reminderRow ? ext.reminderRow(x.t, showJob) : taskRow(x.t, showJob);
  function bellItems() {
    const items = [];
    const p = pendingEntry();
    if (p) items.push({ kind: 'check', text: 'Timer on ' + jobName(p.jobId) + ' needs your choice' });
    st().time.filter(e => e.needsReview && !e.check).forEach(e => items.push({ kind: 'review', id: e.id, text: 'Time on ' + jobName(e.jobId) + ' needs review' }));
    urgentTasks().filter(x => x.s.code === 'OVERDUE' || x.s.code === 'TODAY').forEach(x => items.push(x));
    return items;
  }
  ext.bellCount = () => bellItems().length;
  function screenToday() {
    const d = new Date().toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'short', day: 'numeric' });
    const bell = bellItems();
    const right = `<div class="row" style="flex:none;gap:8px"><button class="icon-btn bell" data-act="bell" aria-label="Alerts: ${bell.length}">${bellSvg}${bell.length ? `<span class="count">${bell.length}</span>` : ''}</button>
      <a class="icon-btn" href="#/settings" aria-label="Settings">${icon('gear')}</a></div>`;
    const r = L.running(st());
    const urgent = urgentTasks();
    const top = urgent.find(x => x.s.code === 'OVERDUE') || urgent.find(x => x.s.code === 'TODAY');
    const reviews = st().time.filter(e => e.needsReview && !e.check);
    const saved = st().saved.slice(-3).reverse();
    return header('Today', { sub: d, logo: true, right }) + `
      ${ext.todayTop ? ext.todayTop() : ''}
      ${r && r.check ? `<div class="card warn" role="status" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>Your timer on ${esc(jobName(r.jobId))} needs a choice.</b><div class="small" style="color:inherit">No time is counted until you choose.</div></div><button class="btn main" data-act="check-open">Choose</button></div>` : ''}
      ${top ? `<div class="banner ${top.s.code === 'OVERDUE' ? 'red' : 'amber'}" role="status">${bellSvg}<div><b>${esc(top.t.title)}</b> ${top.s.code === 'OVERDUE' ? 'is ' + esc(top.s.line) : 'is due today'}${top.t.jobId ? ' · ' + esc(jobName(top.t.jobId)) : ''}.</div></div>` : ''}
      ${r && !r.check ? `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><a href="#/job/${esc(r.jobId)}" style="text-decoration:none;color:inherit;min-width:0"><div class="small">Timer · ${esc(jobName(r.jobId))}</div><div class="mono" style="font-size:28px;font-weight:800" data-live="clock">${L.clock(now() - r.start)}</div></a><button class="btn stop big" data-act="timer-stop">Stop</button></div>` : ''}
      ${reviews.length ? `<h2>Needs review</h2><div class="list">${reviews.map(e => `<div class="item"><a class="main-tap" href="#/timeentry/${esc(e.id)}"><div class="name">${esc(jobName(e.jobId))}</div><div class="sub">${esc(whenText(e.start))} · ${esc(L.hours(L.entryMs(e, now())))}</div></a><span style="margin-right:10px">${badge('NEEDS REVIEW')}</span></div>`).join('')}</div>` : ''}
      <h2>Due today and soon</h2>
      ${urgent.length ? '<div class="list">' + urgent.map(x => dueRow(x, true)).join('') + '</div>' : '<p class="empty">Nothing due in the next week.</p>'}
      <div class="grid2"><a class="btn" href="#/newjob">New job</a><a class="btn" href="#/reminder/new">Add reminder</a><a class="btn" href="#/daily">Daily update</a><a class="btn" href="#/convert">Convert units</a></div>
      <button class="btn line block" data-act="done-for-now">Done for now</button>
      <h2>Last saved</h2>
      ${saved.length ? '<div class="list">' + saved.map(A.savedItem).join('') + '</div>' : '<p class="empty">No saved calculations yet. Open a formula and tap Save to a job.</p>'}
      ${A.SAFETY}`;
  }
  actions.bell = () => {
    const items = bellItems();
    sheet('Alerts', items.length ? '<div class="list">' + items.map(x => {
      if (x.kind === 'check') return `<button class="btn main block" data-act="check-open">${esc(x.text)}</button>`;
      if (x.kind === 'review') return `<a class="btn line block" href="#/timeentry/${esc(x.id)}">${esc(x.text)}</a>`;
      return dueRow(x, true);
    }).join('') + '</div>' : '<p class="empty">Nothing needs you right now.</p>');
  };
  ext.screens.today = { render: screenToday, tab: 'today' };

  /* ---------------- JOBS LIST ---------------- */
  function screenJobs() {
    const list = jobsSorted();
    return header('Jobs') + `
      ${list.length ? '<div class="list">' + list.map(j => {
        const c = taskCount(j.id), code = jobStatusCode(j);
        const since = j.status === 'hold' ? 'On hold since ' + new Date(j.statusAt).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric' })
          : j.status === 'done' ? 'Finished ' + new Date(j.statusAt).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric' })
            : L.hours(L.jobMs(st(), j.id, now())) + (c.total ? ' · ' + c.done + ' of ' + c.total + ' tasks done' : '');
        const runningHere = (L.running(st()) || {}).jobId === j.id;
        return `<div class="item"><a class="main-tap" href="#/job/${esc(j.id)}"><div class="name">${esc(j.name)}</div>
          <div class="sub">${runningHere ? '<b>Timer running</b> · ' : ''}${esc(since)}${j.client ? ' · ' + esc(j.client) : ''}</div></a><span style="margin-right:10px">${badge(code)}</span></div>`;
      }).join('') + '</div>' : '<p class="empty">No jobs yet. Tap New job.</p>'}
      <a class="btn main block" href="#/newjob">New job</a>
      <button class="btn block" data-act="pick-template">Start from a template</button>
      <a class="btn line block" href="#/library">Checklists and job templates</a>`;
  }
  actions['pick-template'] = () => {
    const list = ext.kinds.templates.list();
    sheet('Start from a template', list.length ? list.map(t => `<a class="btn line block" href="#/newjob?template=${enc(t.id)}">${esc(t.name)}</a>`).join('') : '<p class="empty">No templates yet. Open a job, tap ⋯ and Save as template.</p>');
  };
  ext.screens.jobs = { render: screenJobs, tab: 'jobs' };

  /* ---------------- NEW JOB ---------------- */
  function newJobDraft() {
    const dr = st().drafts;
    if (!dr.newjob) dr.newjob = { name: '', client: '', startDate: '', notes: '', templateId: '', fromJobId: '' };
    return dr.newjob;
  }
  function screenNewJob(r) {
    const d = newJobDraft();
    if (r.q.get('template')) { d.templateId = r.q.get('template'); d.fromJobId = ''; history.replaceState(null, '', '#/newjob'); ui.lastHash = '#/newjob'; }
    if (r.q.get('from')) { d.fromJobId = r.q.get('from'); d.templateId = ''; history.replaceState(null, '', '#/newjob'); ui.lastHash = '#/newjob'; }
    const t = d.templateId ? templateFull(d.templateId) : null, src = d.fromJobId ? job(d.fromJobId) : null;
    return header('New job', { back: '#/jobs' }) + `
      <label class="field">Job name<input class="input" id="nj-name" data-in="nj" data-f="name" value="${esc(d.name)}" placeholder="e.g. Pier 4 inspection" autocomplete="off" enterkeyhint="done"></label>
      <div id="nj-err" class="small" style="color:var(--red)"></div>
      <button class="btn main block" data-act="nj-create">Create job</button>
      <button class="btn block" data-act="nj-create" data-timer="1">Create and start timer</button>
      <h2>Or start from</h2>
      ${t || src ? `<div class="card tint" style="display:flex;align-items:center;gap:8px"><div style="flex:1"><div class="label">${t ? 'TEMPLATE' : 'SAME AS'}</div><b>${esc(t ? t.name : src.name)}</b>
          <div class="small">${t ? t.checklists.length + ' checklist(s), ' + t.tasks.length + ' task(s)' + ((t.reminders || []).length ? ', ' + t.reminders.length + ' reminder(s)' : '') : 'Copies its checklists, tasks, reminders and parts (not its time or photos)'}</div></div>
          <button class="btn line" data-act="nj-clear" aria-label="Don't use it">✕</button></div>` : ''}
      <div class="grid2"><button class="btn" data-act="nj-from">Same as a past job</button><button class="btn" data-act="nj-tpl">A template</button></div>
      <details ${d.client || d.notes || d.startDate ? 'open' : ''}><summary class="btn line block">More (optional) · Client, date, notes</summary>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
          <label class="field">Client or location<input class="input" data-in="nj" data-f="client" value="${esc(d.client)}" autocomplete="off"></label>
          <label class="field">Start date<input class="input" type="date" data-in="nj" data-f="startDate" value="${esc(d.startDate || todayStr())}"></label>
          <label class="field">Notes<textarea class="input" data-in="nj" data-f="notes">${esc(d.notes)}</textarea></label></div></details>
      <p class="small">Only the name is needed. You can fill in the rest later.</p>`;
  }
  inputs.nj = el => { const d = newJobDraft(); d[el.dataset.f] = el.value; S.save(); if (el.dataset.f === 'name') { const e = document.getElementById('nj-err'); if (e) e.textContent = ''; } };
  actions['nj-create'] = el => {
    const d = newJobDraft();
    if (!d.name.trim()) { document.getElementById('nj-err').textContent = 'Type a name for the job.'; document.getElementById('nj-name').focus(); return; }
    const j = createJob(d);
    delete st().drafts.newjob;
    S.save();
    location.replace('#/job/' + j.id);
    if (el.dataset.timer) setTimeout(() => startTimer(j.id), 0);
  };
  actions['nj-clear'] = () => { const d = newJobDraft(); d.templateId = ''; d.fromJobId = ''; S.save(); render(); };
  actions['nj-tpl'] = () => {
    const list = ext.kinds.templates.list();
    sheet('Start from a template', list.length ? list.map(t => `<button class="btn line block" data-act="nj-set" data-k="templateId" data-id="${esc(t.id)}">${esc(t.name)}</button>`).join('') : '<p class="empty">No templates yet.</p>');
  };
  actions['nj-from'] = () => {
    const list = jobsSorted();
    sheet('Same as a past job', list.length ? list.map(j => `<button class="btn line block" data-act="nj-set" data-k="fromJobId" data-id="${esc(j.id)}">${esc(j.name)}</button>`).join('') : '<p class="empty">No past jobs yet.</p>');
  };
  actions['nj-set'] = el => { const d = newJobDraft(); d.templateId = ''; d.fromJobId = ''; d[el.dataset.k] = el.dataset.id; S.save(); closeSheet(); render(); };
  ext.screens.newjob = { render: screenNewJob, tab: 'jobs' };

  /* ---------------- JOB DETAIL ---------------- */
  function screenJob(r) {
    const j = job(r.a);
    if (!j) return A.notFound('That job is not here anymore.');
    st().lastJob = j.id;
    const run = L.running(st());
    const here = run && run.jobId === j.id;
    const entries = st().time.filter(e => e.jobId === j.id);
    const reviews = entries.filter(e => e.needsReview || e.check).length;
    const tasks = jobTasks(j.id);
    const open = L.sortTasks(tasks.filter(t => t.status === 'open'));
    const done = tasks.filter(t => t.status === 'done').sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    const clTotal = j.checklists.reduce((n, c) => n + c.items.length, 0), clDone = j.checklists.reduce((n, c) => n + c.items.filter(i => i.done).length, 0);
    const calcs = st().saved.filter(s => s.jobId === j.id).reverse();
    const photos = st().photos.filter(p => p.jobId === j.id);
    const bomTotal = (j.bom || []).reduce((s, b) => { const m = st().materials.find(x => x.id === b.materialId); return s + (m && isFinite(parseFloat(m.price)) ? parseFloat(m.price) * (b.qty || 0) : 0); }, 0);
    const right = `<button class="icon-btn" data-act="job-menu" data-id="${esc(j.id)}" aria-label="More for this job" style="font-size:22px;font-weight:800">⋯</button>`;
    return header(j.name, { back: '#/jobs', right }) + `
      <div class="small">${badge(jobStatusCode(j))} ${j.client ? esc(j.client) + ' · ' : ''}Started ${esc(L.shortDate(j.startDate))}${j.templateName ? ' · from ' + esc(j.templateName) : ''}</div>
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <a href="#/time/${esc(j.id)}" style="text-decoration:none;color:inherit"><div class="small">Time this job</div><div style="font-size:26px;font-weight:800" class="mono" data-live="jobhours" data-job="${esc(j.id)}">${esc(L.hours(L.jobMs(st(), j.id, now())))}</div>
          <div class="small">${here && !run.check ? 'Running now · <span class="mono" data-live="clock"></span>' : entries.length + ' time entr' + (entries.length === 1 ? 'y' : 'ies') + ' ›'}${reviews ? ` · <span style="color:var(--amber);font-weight:700">${reviews} to review</span>` : ''}</div></a>
        ${here ? (run.check ? '<button class="btn main" data-act="check-open">Choose</button>' : '<button class="btn stop big" data-act="timer-stop">Stop</button>') : `<button class="btn main" data-act="timer-start" data-job="${esc(j.id)}">Start timer</button>`}</div>

      <div class="sec-head"><h2>Tasks · ${done.length} of ${tasks.length} done</h2><a class="btn" href="#/task/new?job=${enc(j.id)}">+ Add task</a></div>
      ${open.length ? '<div class="list">' + open.map(t => taskRow(t, false)).join('') + '</div>' : `<p class="empty">${tasks.length ? 'All tasks are done.' : 'No tasks yet. Tap Add task.'}</p>`}
      ${done.length ? `<button class="linkish" data-act="toggle-done" data-id="${esc(j.id)}">${ui.showDone[j.id] ? 'Hide' : 'Show'} done tasks (${done.length})</button>${ui.showDone[j.id] ? '<div class="list">' + done.map(t => taskRow(t, false)).join('') + '</div>' : ''}` : ''}

      ${ext.jobReminders ? ext.jobReminders(j) : ''}

      <div class="sec-head"><h2>Checklist · ${clDone} of ${clTotal}</h2><button class="btn" data-act="cl-add" data-job="${esc(j.id)}">+ Add checklist</button></div>
      ${j.checklists.length ? j.checklists.map(c => checklistCard(j, c)).join('') : '<p class="empty">No checklists yet. Tap Add checklist.</p>'}

      <div class="sec-head"><h2>Saved calculations (${calcs.length})</h2><a class="btn" href="#/formulas">+ Calculate</a></div>
      ${calcs.length ? '<div class="list">' + calcs.map(c => `<div class="item"><a class="main-tap" href="#/saved/${esc(c.id)}"><div class="name">${esc(c.name)}</div><div class="sub">${esc(c.answer.sym)} = ${esc(c.answer.text || A.wu(c.answer.value, c.answer.unit, c.sig))}</div></a></div>`).join('') + '</div>' : '<p class="empty">No calculations yet. Tap Calculate, then Save to a job.</p>'}

      <div class="grid2">
        <a class="btn" href="#/photos/${esc(j.id)}">Photos (${photos.length})</a>
        <a class="btn" href="#/bom/${esc(j.id)}">Parts and BOM${(j.bom || []).length ? ' (' + j.bom.length + ')' : ''}</a>
        <a class="btn" href="#/time/${esc(j.id)}">Time entries</a>
        <a class="btn" href="#/report/${esc(j.id)}">Build report</a></div>
      ${bomTotal ? `<p class="small">Parts total ${esc(money(bomTotal))}</p>` : ''}
      <label class="field">Notes<textarea class="input" data-in="job-notes" data-id="${esc(j.id)}" placeholder="Anything about this job">${esc(j.notes)}</textarea></label>`;
  }
  const money = v => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  inputs['job-notes'] = el => { const j = job(el.dataset.id); if (j) { j.notes = el.value; S.save(); } };
  actions['toggle-done'] = el => { ui.showDone[el.dataset.id] = !ui.showDone[el.dataset.id]; render(); };
  actions['job-menu'] = el => {
    const j = job(el.dataset.id); if (!j) return;
    const st3 = [['active', 'Active'], ['hold', 'On hold'], ['done', 'Done']];
    sheet(j.name, `<div class="label">STATUS</div><div class="row">${st3.map(([v, l]) => `<button class="btn ${j.status === v ? 'main' : 'line'}" data-act="job-status" data-id="${esc(j.id)}" data-v="${v}">${l}</button>`).join('')}</div>
      <a class="btn line block" href="#/jobedit/${esc(j.id)}">Edit name, client, date</a>
      <button class="btn line block" data-act="job-template" data-id="${esc(j.id)}">Save as template</button>
      <a class="btn line block" href="#/newjob?from=${enc(j.id)}">Start a new job like this one</a>
      <button class="btn line block" data-act="job-pin" data-id="${esc(j.id)}">${st().pinned.jobs.includes(j.id) ? 'Unpin from top' : 'Pin to top'}</button>
      <button class="btn line block" data-act="job-del" data-id="${esc(j.id)}">Delete job</button>
      <p class="small">Deleting removes its time, tasks, reminders and photos. You can undo for 10 seconds. Its saved calculations stay in Saved calculations.</p>`);
  };
  actions['job-status'] = el => { const j = job(el.dataset.id); j.status = el.dataset.v; j.statusAt = now(); S.save(); closeSheet(); render(); };
  actions['job-pin'] = el => { const p = st().pinned.jobs, id = el.dataset.id; st().pinned.jobs = p.includes(id) ? p.filter(x => x !== id) : [id].concat(p); S.save(); closeSheet(); render(); };
  actions['job-template'] = el => {
    const j = job(el.dataset.id); if (!j) return;
    const rec = { id: 'o:' + S.uid(), name: j.name + ' template',
      checklists: j.checklists.map(c => ({ name: c.name, items: c.items.map(i => i.text) })),
      tasks: jobTasks(j.id).map(t => ({ title: t.title, desc: t.desc, priority: t.priority, repeat: t.repeat, dueDays: t.deadline ? Math.max(0, L.diffDays(t.deadline, j.startDate)) : null })),
      reminders: (st().reminders || []).filter(x => x.jobId === j.id && x.status === 'open').map(x => ({ title: x.title, desc: x.desc, repeat: x.repeat, dueDays: Math.max(0, L.diffDays(x.date, j.startDate)) })) };
    st().own.templates.push(rec); S.save(); closeSheet();
    go('#/template/' + enc(rec.id));
    toast('Saved as a template. Rename it here.');
  };
  actions['job-del'] = el => {
    const id = el.dataset.id, i = st().jobs.findIndex(j => j.id === id); if (i < 0) return;
    const r = L.running(st());
    if (r && r.jobId === id) { toast('Stop the timer on this job first.'); return; }
    const snap = { job: st().jobs[i], tasks: st().tasks.filter(t => t.jobId === id), time: st().time.filter(e => e.jobId === id), photos: st().photos.filter(p => p.jobId === id), calcs: st().saved.filter(s => s.jobId === id), rems: st().reminders.filter(x => x.jobId === id) };
    st().jobs.splice(i, 1);
    st().tasks = st().tasks.filter(t => t.jobId !== id);
    st().reminders = st().reminders.filter(x => x.jobId !== id);
    st().time = st().time.filter(e => e.jobId !== id);
    st().photos = st().photos.filter(p => p.jobId !== id);
    snap.calcs.forEach(c => { c.jobId = null; });
    S.save(); closeSheet(); go('#/jobs');
    let undone = false;
    toast('Deleted: ' + snap.job.name + '.', () => {
      undone = true;
      st().jobs.splice(i, 0, snap.job); st().tasks.push(...snap.tasks); st().time.push(...snap.time); st().photos.push(...snap.photos); st().reminders.push(...snap.rems);
      snap.calcs.forEach(c => { c.jobId = id; });
    });
    setTimeout(() => { if (!undone) snap.photos.forEach(p => P.remove(p.id).catch(() => {})); }, 11000);
  };
  ext.screens.job = { render: screenJob, tab: 'jobs' };

  function screenJobEdit(r) {
    const j = job(r.a); if (!j) return A.notFound('That job is not here anymore.');
    return header('Edit job', { back: '#/job/' + j.id }) + `
      <label class="field">Job name<input class="input" data-in="job-f" data-id="${esc(j.id)}" data-f="name" value="${esc(j.name)}" autocomplete="off"></label>
      <div id="je-err" class="small" style="color:var(--red)"></div>
      <label class="field">Client or location<input class="input" data-in="job-f" data-id="${esc(j.id)}" data-f="client" value="${esc(j.client)}" autocomplete="off"></label>
      <label class="field">Start date<input class="input" type="date" data-in="job-f" data-id="${esc(j.id)}" data-f="startDate" value="${esc(j.startDate)}"></label>
      <label class="field">Notes<textarea class="input" data-in="job-f" data-id="${esc(j.id)}" data-f="notes">${esc(j.notes)}</textarea></label>
      <a class="btn main block" href="#/job/${esc(j.id)}">Done</a>
      <p class="small">Everything saves by itself.</p>`;
  }
  inputs['job-f'] = el => {
    const j = job(el.dataset.id); if (!j) return;
    if (el.dataset.f === 'name' && !el.value.trim()) { document.getElementById('je-err').textContent = 'A job needs a name. The old name is kept until you type one.'; return; }
    if (el.dataset.f === 'name') document.getElementById('je-err').textContent = '';
    if (el.dataset.f === 'startDate' && !el.value) return;
    j[el.dataset.f] = el.value; S.save();
  };
  ext.screens.jobedit = { render: screenJobEdit, tab: 'jobs' };

  /* ---------------- Checklists inside a job ---------------- */
  function checklistCard(j, c) {
    const d = c.items.filter(i => i.done).length;
    return `<div class="card cl"><div class="cl-head"><div style="flex:1"><b>${esc(c.name)}</b> <span class="small">${d} of ${c.items.length}</span></div>
        <button class="more" data-act="cl-menu" data-job="${esc(j.id)}" data-cl="${esc(c.id)}" aria-label="More for ${esc(c.name)}">⋯</button></div>
      ${c.items.length ? c.items.map(i => `<button class="cl-item ${i.done ? 'done' : ''}" data-act="cl-toggle" data-job="${esc(j.id)}" data-cl="${esc(c.id)}" data-item="${esc(i.id)}" aria-pressed="${i.done}">
        <span class="cl-text">${esc(i.text)}</span><span class="pill">${i.done ? 'Done' : 'To do'}</span></button>`).join('') : '<p class="empty">No items. Tap ⋯ to add some.</p>'}</div>`;
  }
  const findCl = el => { const j = job(el.dataset.job); return j ? { j, c: j.checklists.find(c => c.id === el.dataset.cl) } : {}; };
  actions['cl-toggle'] = el => {
    const { c } = findCl(el); if (!c) return;
    const i = c.items.find(x => x.id === el.dataset.item); if (!i) return;
    i.done = !i.done; i.doneAt = i.done ? now() : null; S.save(); render();
  };
  actions['cl-add'] = el => {
    const list = ext.kinds.checklists.list();
    ui.clJob = el.dataset.job;
    sheet('Add a checklist', (list.length ? list.map(c => `<button class="btn line block" data-act="cl-use" data-id="${esc(c.id)}">${esc(c.name)} <span class="small">(${c.items.length})</span></button>`).join('') : '') +
      '<button class="btn block" data-act="cl-blank">Blank checklist</button><a class="btn line block" href="#/make?t=checklist">Make a new reusable checklist</a>');
  };
  actions['cl-use'] = el => {
    const j = job(ui.clJob); const c = ext.kinds.checklists.list(true).find(x => x.id === el.dataset.id); if (!j || !c) return;
    j.checklists.push(newChecklist(c.name, c.items)); S.save(); closeSheet(); render(); toast('Added ' + c.name + '.');
  };
  actions['cl-blank'] = () => {
    const j = job(ui.clJob); if (!j) return;
    const c = newChecklist('Checklist', []); j.checklists.push(c); S.save(); closeSheet(); render();
    editItems(j.id, c.id);
  };
  actions['cl-menu'] = el => {
    const { j, c } = findCl(el); if (!c) return;
    const b = (act, label) => `<button class="btn line block" data-act="${act}" data-job="${esc(j.id)}" data-cl="${esc(c.id)}">${label}</button>`;
    sheet(c.name, b('cl-edit', 'Edit items and name') + b('cl-uncheck', 'Uncheck all') + b('cl-save', 'Save as a reusable checklist') + b('cl-up', 'Move up') + b('cl-remove', 'Remove from this job'));
  };
  function editItems(jobId, clId) {
    const j = job(jobId), c = j.checklists.find(x => x.id === clId);
    sheet('Edit checklist', `<label class="field">Name<input class="input" id="cle-name" value="${esc(c.name)}" autocomplete="off"></label>
      <label class="field">Items <span class="hint">one per line</span><textarea class="input" id="cle-items">${esc(c.items.map(i => i.text).join('\n'))}</textarea></label>
      <button class="btn main block" data-act="cl-edit-save" data-job="${esc(jobId)}" data-cl="${esc(clId)}">Save</button>`);
  }
  actions['cl-edit'] = el => editItems(el.dataset.job, el.dataset.cl);
  actions['cl-edit-save'] = el => {
    const { c } = findCl(el); if (!c) return;
    const name = document.getElementById('cle-name').value.trim() || c.name;
    const lines = document.getElementById('cle-items').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const old = c.items.slice();
    c.name = name;
    c.items = lines.map(text => { const k = old.findIndex(i => i.text === text); if (k >= 0) return old.splice(k, 1)[0]; return { id: S.uid(), text, done: false, doneAt: null }; });
    S.save(); closeSheet(); render();
  };
  actions['cl-uncheck'] = el => {
    const { c } = findCl(el); if (!c) return;
    const before = c.items.map(i => [i.done, i.doneAt]);
    c.items.forEach(i => { i.done = false; i.doneAt = null; }); S.save(); closeSheet(); render();
    toast('Unchecked all.', () => c.items.forEach((i, k) => { if (before[k]) { i.done = before[k][0]; i.doneAt = before[k][1]; } }));
  };
  actions['cl-save'] = el => {
    const { c } = findCl(el); if (!c) return;
    const rec = { id: 'o:' + S.uid(), type: 'checklist', name: c.name, items: c.items.map(i => i.text) };
    st().own.checklists.push(rec); S.save(); closeSheet(); toast('Saved. You can add it to any job.');
  };
  actions['cl-up'] = el => {
    const { j, c } = findCl(el); if (!c) return;
    const i = j.checklists.indexOf(c); if (i > 0) { j.checklists.splice(i, 1); j.checklists.splice(i - 1, 0, c); S.save(); }
    closeSheet(); render();
  };
  actions['cl-remove'] = el => {
    const { j, c } = findCl(el); if (!c) return;
    const i = j.checklists.indexOf(c); j.checklists.splice(i, 1); S.save(); closeSheet(); render();
    toast('Removed ' + c.name + '.', () => j.checklists.splice(i, 0, c));
  };

  /* ---------------- Library: reusable checklists and templates ---------------- */
  function screenLibrary() {
    const cls = ext.kinds.checklists.list(), tps = ext.kinds.templates.list();
    const row = (kind, it, href, sub) => `<div class="item"><a class="main-tap" href="${href}"><div class="name">${esc(it.name)}</div><div class="sub">${esc(sub)}${it.builtIn ? '' : ' · Made by me'}</div></a>
      <button class="more" data-act="menu" data-kind="${kind}" data-id="${esc(it.id)}" aria-label="More for ${esc(it.name)}">⋯</button></div>`;
    return header('Checklists and templates', { back: '#/jobs' }) + `
      <h2>Checklists</h2>
      ${cls.length ? '<div class="list">' + cls.map(c => row('checklists', c, '#/checklist/' + enc(c.id), c.items.length + ' items')).join('') + '</div>' : '<p class="empty">No checklists. Tap Make a checklist.</p>'}
      <a class="btn block" href="#/make?t=checklist">Make a checklist</a>
      <h2>Job templates</h2>
      ${tps.length ? '<div class="list">' + tps.map(t => row('templates', t, t.builtIn ? '#/newjob?template=' + enc(t.id) : '#/template/' + enc(t.id), t.checklists.length + ' checklists, ' + t.tasks.length + ' tasks' + ((t.reminders || []).length ? ', ' + t.reminders.length + ' reminder' + (t.reminders.length > 1 ? 's' : '') : ''))).join('') + '</div>' : '<p class="empty">No templates. Open a job, tap ⋯ and Save as template.</p>'}
      <button class="btn block" data-act="tpl-new">Make a template</button>
      <a class="btn line block" href="#/remtypes">Reminder types</a>`;
  }
  actions['tpl-new'] = () => {
    const rec = { id: 'o:' + S.uid(), name: 'New template', checklists: [], tasks: [], reminders: [] };
    st().own.templates.push(rec); S.save(); go('#/template/' + enc(rec.id));
  };
  ext.screens.library = { render: screenLibrary, tab: 'jobs' };

  function screenChecklist(r) {
    const c = ext.kinds.checklists.list(true).find(x => x.id === r.a);
    if (!c) return A.notFound('That checklist is not here anymore.');
    return header(c.name, { back: '#/library', right: `<button class="icon-btn" data-act="menu" data-kind="checklists" data-id="${esc(c.id)}" aria-label="More" style="font-size:22px;font-weight:800">⋯</button>` }) + `
      <div class="card">${c.items.map(i => `<div class="step"><div class="v">☐ ${esc(i)}</div></div>`).join('')}</div>
      <button class="btn main block" data-act="cl-to-job" data-id="${esc(c.id)}">Add to a job</button>`;
  }
  actions['cl-to-job'] = el => {
    const c = ext.kinds.checklists.list(true).find(x => x.id === el.dataset.id); if (!c) return;
    ext.pickJob({ title: 'Add to which job?' }, jid => { const j = job(jid); if (!j) return; j.checklists.push(newChecklist(c.name, c.items)); S.save(); go('#/job/' + jid); toast('Added ' + c.name + '.'); });
  };
  ext.screens.checklist = { render: screenChecklist, tab: 'jobs' };

  function screenTemplate(r) {
    const t = st().own.templates.find(x => x.id === r.a);
    if (!t) return A.notFound('That template is not here anymore.');
    return header('Job template', { back: '#/library' }) + `
      <label class="field">Name<input class="input" data-in="tpl-name" data-id="${esc(t.id)}" value="${esc(t.name)}" autocomplete="off"></label>
      <h2>Checklists</h2>
      ${t.checklists.length ? '<div class="list">' + t.checklists.map((c, i) => `<div class="item"><div class="main-tap"><div class="name">${esc(c.name)}</div><div class="sub">${c.items.length} items</div></div><button class="more" data-act="tpl-rm" data-id="${esc(t.id)}" data-k="checklists" data-i="${i}" aria-label="Remove ${esc(c.name)}">✕</button></div>`).join('') + '</div>' : '<p class="empty">No checklists. Tap Add checklist.</p>'}
      <button class="btn" data-act="tpl-addcl" data-id="${esc(t.id)}">Add checklist</button>
      <h2>Tasks</h2>
      ${t.tasks.length ? '<div class="list">' + t.tasks.map((x, i) => `<div class="item"><div class="main-tap"><div class="name">${esc(x.title)}</div><div class="sub">${x.dueDays != null ? 'Due ' + x.dueDays + ' day' + (x.dueDays === 1 ? '' : 's') + ' after the job starts' : 'No deadline'}</div></div><button class="more" data-act="tpl-rm" data-id="${esc(t.id)}" data-k="tasks" data-i="${i}" aria-label="Remove ${esc(x.title)}">✕</button></div>`).join('') + '</div>' : '<p class="empty">No tasks. Add one below.</p>'}
      <div class="var-row" style="grid-template-columns:1fr 96px"><label class="field">Task<input class="input" id="tpl-task" autocomplete="off" placeholder="e.g. Send report"></label>
        <label class="field">Due after<input class="input" id="tpl-days" type="number" min="0" inputmode="numeric" placeholder="days"></label></div>
      <button class="btn" data-act="tpl-addtask" data-id="${esc(t.id)}">Add task</button>
      <h2>Reminders</h2>
      ${(t.reminders || []).length ? '<div class="list">' + t.reminders.map((x, i) => `<div class="item"><div class="main-tap"><div class="name">${esc(x.title)}</div><div class="sub">${x.dueDays != null ? x.dueDays + ' day' + (x.dueDays === 1 ? '' : 's') + ' after the job starts' : 'On the start day'} · ${esc(L.repeatText(x.repeat))}</div></div><button class="more" data-act="tpl-rm" data-id="${esc(t.id)}" data-k="reminders" data-i="${i}" aria-label="Remove ${esc(x.title)}">✕</button></div>`).join('') + '</div>' : '<p class="empty">No reminders. Add one below.</p>'}
      <div class="var-row" style="grid-template-columns:1fr 96px"><label class="field">Reminder<input class="input" id="tpl-rem" autocomplete="off" placeholder="e.g. Recheck torque"></label>
        <label class="field">Due after<input class="input" id="tpl-remdays" type="number" min="0" inputmode="numeric" placeholder="days"></label></div>
      <div class="row" style="align-items:center"><span style="flex:none">Repeat</span><select class="input" id="tpl-remrep"><option value="">Never</option>${[[1, 'weeks'], [1, 'months'], [3, 'months'], [6, 'months'], [1, 'years']].map(([n, u]) => `<option value="${n} ${u}">${esc(L.repeatText({ every: n, unit: u }))}</option>`).join('')}</select></div>
      <button class="btn" data-act="tpl-addrem" data-id="${esc(t.id)}">Add reminder</button>
      <a class="btn main block" href="#/newjob?template=${enc(t.id)}">Start a job from this template</a>
      <p class="small">Everything saves by itself.</p>`;
  }
  inputs['tpl-name'] = el => { const t = st().own.templates.find(x => x.id === el.dataset.id); if (t && el.value.trim()) { t.name = el.value.trim(); S.save(); } };
  actions['tpl-rm'] = el => {
    const t = st().own.templates.find(x => x.id === el.dataset.id); if (!t) return;
    const i = +el.dataset.i, [rm] = t[el.dataset.k].splice(i, 1); S.save(); render();
    toast('Removed.', () => t[el.dataset.k].splice(i, 0, rm));
  };
  actions['tpl-addcl'] = el => {
    ui.tplId = el.dataset.id;
    sheet('Add a checklist', ext.kinds.checklists.list().map(c => `<button class="btn line block" data-act="tpl-usecl" data-id="${esc(c.id)}">${esc(c.name)}</button>`).join('') || '<p class="empty">No checklists yet.</p>');
  };
  actions['tpl-usecl'] = el => {
    const t = st().own.templates.find(x => x.id === ui.tplId); const c = ext.kinds.checklists.list(true).find(x => x.id === el.dataset.id);
    if (t && c) { t.checklists.push({ name: c.name, items: c.items.slice() }); S.save(); }
    closeSheet(); render();
  };
  actions['tpl-addtask'] = el => {
    const t = st().own.templates.find(x => x.id === el.dataset.id); if (!t) return;
    const title = document.getElementById('tpl-task').value.trim(); if (!title) { document.getElementById('tpl-task').focus(); return; }
    const dv = document.getElementById('tpl-days').value;
    t.tasks.push({ title, dueDays: dv === '' ? null : Math.max(0, Math.round(Number(dv))) }); S.save(); render();
  };
  actions['tpl-addrem'] = el => {
    const t = st().own.templates.find(x => x.id === el.dataset.id); if (!t) return;
    const title = document.getElementById('tpl-rem').value.trim(); if (!title) { document.getElementById('tpl-rem').focus(); return; }
    const dv = document.getElementById('tpl-remdays').value, rv = document.getElementById('tpl-remrep').value;
    const rep = rv ? { every: Number(rv.split(' ')[0]), unit: rv.split(' ')[1], from: 'done' } : null;
    t.reminders = t.reminders || [];
    t.reminders.push({ title, desc: '', repeat: rep, dueDays: dv === '' ? 0 : Math.max(0, Math.round(Number(dv))) }); S.save(); render();
  };
  ext.screens.template = { render: screenTemplate, tab: 'jobs' };

  /* ---------------- ADD / EDIT TASK ---------------- */
  function taskDraft(jobId) {
    const k = 'task-' + (jobId || 'none');
    if (!st().drafts[k]) st().drafts[k] = Object.assign(blankTask(jobId), { repeatOn: false, every: 1, unit: 'weeks' });
    return st().drafts[k];
  }
  function screenTask(r) {
    let t, isNew = r.a === 'new';
    if (isNew) { const jid = r.q.get('job') || st().lastJob || null; t = taskDraft(jid && job(jid) ? jid : null); }
    else { t = findTask(r.a); if (!t) return A.notFound('That task is not here anymore.'); }
    const rep = isNew ? { on: t.repeatOn, every: t.every, unit: t.unit } : { on: !!t.repeat, every: t.repeat ? t.repeat.every : 1, unit: t.repeat ? t.repeat.unit : 'weeks' };
    const f = (fname) => `data-in="task-f" data-id="${esc(isNew ? '' : t.id)}" data-job="${esc(t.jobId || '')}" data-f="${fname}"`;
    const units = ['days', 'weeks', 'months', 'years'];
    const pr = [['low', 'Low'], ['normal', 'Normal'], ['high', 'High']];
    return header(isNew ? 'Add task' : 'Edit task', { back: t.jobId ? '#/job/' + t.jobId : '#/today' }) + `
      <div class="card tint" style="display:flex;align-items:center;gap:8px;padding:8px 12px"><div style="flex:1"><div class="label">JOB</div><b>${t.jobId ? esc(jobName(t.jobId)) : 'Pick a job'}</b></div>
        <button class="btn line" data-act="task-pickjob" data-id="${esc(isNew ? '' : t.id)}" data-job="${esc(t.jobId || '')}">Change</button></div>
      <label class="field">Task<input class="input" id="task-title" ${f('title')} value="${esc(t.title)}" placeholder="e.g. Send photos to the client" autocomplete="off"></label>
      <div id="task-err" class="small" style="color:var(--red)"></div>
      <label class="field">Deadline <span class="hint">optional</span><input class="input" type="date" ${f('deadline')} value="${esc(t.deadline)}"></label>
      <details ${t.time || t.desc || t.priority !== 'normal' || rep.on ? 'open' : ''}><summary class="btn line block">More (optional) · Time, notes, priority, repeat</summary>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
          <label class="field">Time <span class="hint">optional</span><input class="input" type="time" ${f('time')} value="${esc(t.time)}"></label>
          <label class="field">Notes<textarea class="input" ${f('desc')}>${esc(t.desc)}</textarea></label>
          <div class="label">PRIORITY</div><div class="row">${pr.map(([v, l]) => `<button class="btn ${t.priority === v ? 'main' : 'line'}" data-act="task-pri" data-v="${v}" data-id="${esc(isNew ? '' : t.id)}" data-job="${esc(t.jobId || '')}">${l}</button>`).join('')}</div>
          <label class="radio"><input type="checkbox" ${f('repeatOn')} ${rep.on ? 'checked' : ''}><span>Repeat</span></label>
          ${rep.on ? `<div class="row" style="align-items:center"><span style="flex:none">Every</span><input class="input" type="number" min="1" inputmode="numeric" ${f('every')} value="${esc(rep.every)}" style="max-width:90px">
            <select class="input" ${f('unit')}>${units.map(u => `<option value="${u}" ${rep.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
            <p class="small">The next one is made when you complete or ignore this one.${t.deadline ? '' : ' Pick a deadline so the app knows when to repeat.'}</p>` : ''}
        </div></details>
      ${isNew ? `<button class="btn main block" data-act="task-add" data-job="${esc(t.jobId || '')}">Add task</button>
        <button class="btn block" data-act="task-add" data-job="${esc(t.jobId || '')}" data-again="1">Add and add another</button>
        <p class="small">Only the task name is needed. Tasks with deadlines show on the Calendar and on Today.</p>`
        : `<a class="btn main block" href="${t.jobId ? '#/job/' + esc(t.jobId) : '#/today'}">Done</a>
        <button class="btn line block" data-act="task-del" data-id="${esc(t.id)}">Delete task</button><p class="small">Everything saves by itself.</p>`}`;
  }
  function taskTarget(el) { return el.dataset.id ? findTask(el.dataset.id) : taskDraft(el.dataset.job || null); }
  function applyRepeat(t) {
    if (t.repeatOn !== undefined) return; // draft keeps its own fields
  }
  inputs['task-f'] = el => {
    const t = taskTarget(el); if (!t) return;
    const f = el.dataset.f, isDraft = !el.dataset.id;
    if (f === 'title') { if (!isDraft && !el.value.trim()) { document.getElementById('task-err').textContent = 'A task needs a name. The old one is kept until you type one.'; return; } t.title = el.value; document.getElementById('task-err').textContent = ''; }
    else if (f === 'repeatOn' || f === 'every' || f === 'unit') {
      const cur = isDraft ? { on: t.repeatOn, every: t.every, unit: t.unit } : { on: !!t.repeat, every: t.repeat ? t.repeat.every : 1, unit: t.repeat ? t.repeat.unit : 'weeks' };
      if (f === 'repeatOn') cur.on = el.checked;
      if (f === 'every') cur.every = Math.max(1, Math.round(Number(el.value) || 1));
      if (f === 'unit') cur.unit = el.value;
      if (isDraft) { t.repeatOn = cur.on; t.every = cur.every; t.unit = cur.unit; }
      else t.repeat = cur.on ? { every: cur.every, unit: cur.unit } : null;
      S.save(); if (f === 'repeatOn') render(); return;
    } else t[f] = el.value;
    S.save();
  };
  actions['task-pri'] = el => { const t = taskTarget(el); if (!t) return; t.priority = el.dataset.v; S.save(); render(); };
  actions['task-pickjob'] = el => {
    const t = taskTarget(el);
    ext.pickJob({ title: 'Which job?' }, jid => {
      if (!jid) return;
      if (el.dataset.id) { t.jobId = jid; S.save(); render(); }
      else {
        const d = Object.assign({}, t, { jobId: jid });
        delete st().drafts['task-' + (el.dataset.job || 'none')];
        st().drafts['task-' + jid] = d; S.save(); go('#/task/new?job=' + enc(jid));
      }
    });
  };
  actions['task-add'] = el => {
    const d = taskDraft(el.dataset.job || null);
    if (!d.title.trim()) { document.getElementById('task-err').textContent = 'Type what the task is.'; document.getElementById('task-title').focus(); return; }
    if (!d.jobId) { document.getElementById('task-err').textContent = 'Pick a job for this task.'; return; }
    const t = Object.assign(blankTask(d.jobId), { title: d.title.trim(), deadline: d.deadline, time: d.deadline ? d.time : '', desc: d.desc, priority: d.priority,
      repeat: d.repeatOn ? { every: d.every, unit: d.unit } : null });
    st().tasks.push(t);
    delete st().drafts['task-' + d.jobId];
    S.save();
    if (el.dataset.again) { render(); const i = document.getElementById('task-title'); if (i) i.focus(); toast('Added: ' + t.title + '.'); }
    else { go('#/job/' + d.jobId); toast('Added: ' + t.title + '.'); }
  };
  ext.screens.task = { render: screenTask, tab: 'jobs' };

  /* ---------------- TIME ENTRIES ---------------- */
  function screenTime(r) {
    const j = job(r.a); if (!j) return A.notFound('That job is not here anymore.');
    const list = st().time.filter(e => e.jobId === j.id).sort((a, b) => b.start - a.start);
    return header('Time entries', { back: '#/job/' + j.id, sub: j.name }) + `
      <div class="card"><div class="small">Total</div><div style="font-size:26px;font-weight:800" data-live="jobhours" data-job="${esc(j.id)}">${esc(L.hours(L.jobMs(st(), j.id, now())))}</div></div>
      ${list.length ? '<div class="list">' + list.map(e => {
        const range = whenText(e.start) + ' – ' + (e.check ? 'waiting for your choice' : e.end == null ? 'running' : t12(e.end));
        return `<div class="item"><a class="main-tap" href="#/timeentry/${esc(e.id)}"><div class="name">${esc(L.hours(L.entryMs(e, now())))}${e.check ? ' (not counted yet)' : ''}</div>
          <div class="sub">${esc(range)}${e.notes ? ' · ' + esc(e.notes) : ''}</div></a>
          <span style="margin-right:10px">${e.needsReview || e.check ? badge('NEEDS REVIEW') : ''}</span></div>`;
      }).join('') + '</div>' : '<p class="empty">No time yet. Tap Start timer on the job, or Add time by hand.</p>'}
      <button class="btn main block" data-act="time-add" data-job="${esc(j.id)}">Add time by hand</button>`;
  }
  actions['time-add'] = el => {
    const d = new Date(); d.setMinutes(0, 0, 0);
    const end = d.getTime(), start = end - L.HOUR;
    const e = { id: 'e' + S.uid(), jobId: el.dataset.job, start, end, notes: '', manual: true };
    st().time.push(e); S.save(); go('#/timeentry/' + e.id);
    toast('Added 1 hour. Change the times to match.', () => { st().time = st().time.filter(x => x.id !== e.id); });
  };
  function screenTimeEntry(r) {
    const e = st().time.find(x => x.id === r.a); if (!e) return A.notFound('That time entry is not here anymore.');
    const runningNow = e.end == null;
    return header('Time entry', { back: '#/time/' + e.jobId, sub: jobName(e.jobId) }) + `
      ${e.check ? `<div class="card warn"><b>This timer is waiting for your choice.</b> No time is counted until you choose.<div style="margin-top:8px"><button class="btn main" data-act="check-open">Choose</button></div></div>` : ''}
      ${e.needsReview && !e.check ? `<div class="card warn"><b>Needs review.</b> The timer was left on longer than ${L.limitHours(st())} hours without the app being used. Check the times, then tap Looks right.
        <div style="margin-top:8px"><button class="btn main" data-act="time-ok" data-id="${esc(e.id)}">Looks right</button></div></div>` : ''}
      <div class="card"><div class="small">Counts as</div><div style="font-size:26px;font-weight:800">${esc(L.hours(L.entryMs(e, now())))}</div></div>
      <label class="field">Start<input class="input" type="datetime-local" data-in="time-f" data-id="${esc(e.id)}" data-f="start" value="${esc(toLocalInput(e.start))}" ${e.check ? 'disabled' : ''}></label>
      ${runningNow ? '<p class="small">Still running. Stop the timer to set the end.</p>' : `<label class="field">End<input class="input" type="datetime-local" data-in="time-f" data-id="${esc(e.id)}" data-f="end" value="${esc(toLocalInput(e.end))}"></label>`}
      <div id="time-err" class="small" style="color:var(--red)"></div>
      <label class="field">Notes<textarea class="input" data-in="time-f" data-id="${esc(e.id)}" data-f="notes">${esc(e.notes || '')}</textarea></label>
      <a class="btn main block" href="#/time/${esc(e.jobId)}">Done</a>
      ${runningNow ? '' : `<button class="btn line block" data-act="time-del" data-id="${esc(e.id)}">Delete this entry</button>`}
      <p class="small">Everything saves by itself.</p>`;
  }
  inputs['time-f'] = el => {
    const e = st().time.find(x => x.id === el.dataset.id); if (!e) return;
    const err = document.getElementById('time-err');
    if (el.dataset.f === 'notes') { e.notes = el.value; S.save(); return; }
    const v = fromLocalInput(el.value);
    if (v == null) { err.textContent = 'Pick a date and time.'; return; }
    const start = el.dataset.f === 'start' ? v : e.start, end = el.dataset.f === 'end' ? v : e.end;
    if (end != null && end <= start) { err.textContent = 'The end has to be after the start. Not saved yet.'; return; }
    if (v > now() + 60000) { err.textContent = 'That time is in the future. Not saved yet.'; return; }
    err.textContent = '';
    e[el.dataset.f] = v; S.save();
    const big = document.querySelector('main .card div[style*="26px"]'); if (big) big.textContent = L.hours(L.entryMs(e, now()));
  };
  actions['time-ok'] = el => { const e = st().time.find(x => x.id === el.dataset.id); if (e) { e.needsReview = false; S.save(); render(); toast('Marked as reviewed.', () => { e.needsReview = true; }); } };
  actions['time-del'] = el => {
    const i = st().time.findIndex(x => x.id === el.dataset.id); if (i < 0) return;
    const [e] = st().time.splice(i, 1); S.save(); go('#/time/' + e.jobId);
    toast('Deleted ' + L.hours(L.entryMs(e, now())) + '.', () => st().time.splice(i, 0, e));
  };
  ext.screens.time = { render: screenTime, tab: 'jobs' };
  ext.screens.timeentry = { render: screenTimeEntry, tab: 'jobs' };

  /* ---------------- PHOTOS ---------------- */
  function screenPhotos(r) {
    const j = job(r.a); if (!j) return A.notFound('That job is not here anymore.');
    const list = st().photos.filter(p => p.jobId === j.id).sort((a, b) => b.at - a.at);
    return header('Photos', { back: '#/job/' + j.id, sub: j.name }) + `
      ${list.length ? '<div class="photo-grid">' + list.map(p => `<a class="ph" href="#/photo/${esc(p.id)}"><img data-photo="${esc(p.id)}" data-thumb="1" alt="${esc(p.note || 'Photo')}">
        <span class="ph-cap">${p.lines.length ? p.lines.length + ' line' + (p.lines.length > 1 ? 's' : '') : ''}${p.note ? (p.lines.length ? ' · ' : '') + esc(p.note) : ''}</span></a>`).join('') + '</div>'
        : '<p class="empty">No photos yet. Tap Add photo.</p>'}
      <label class="btn main block file-btn">Add photo<input type="file" accept="image/*" multiple data-in="photo-add" data-job="${esc(j.id)}"></label>
      <p class="small">Photos are made smaller to save space, and kept only on this phone.</p>`;
  }
  inputs['photo-add'] = async el => {
    const files = Array.from(el.files || []); const jobId = el.dataset.job;
    if (!files.length) return;
    toast('Saving ' + files.length + ' photo' + (files.length > 1 ? 's' : '') + '…');
    let ok = 0, lastId = null;
    for (const f of files) {
      const id = 'p' + S.uid();
      try {
        const size = await P.save(id, f);
        st().photos.push({ id, jobId, note: '', at: now(), w: size.w, h: size.h, lines: [], scale: null });
        ok++; lastId = id;
      } catch (e) { toast(e.message || 'A photo could not be saved.'); }
    }
    S.save();
    if (ok === 1 && files.length === 1) go('#/photo/' + lastId);
    else { render(); if (ok) toast('Saved ' + ok + ' photo' + (ok > 1 ? 's' : '') + '.'); }
  };
  ext.screens.photos = { render: screenPhotos, tab: 'jobs' };

  // Photo measurement
  const meas = { mode: 'line', sel: null, undo: [], img: null, id: null, drag: null };
  function screenPhoto(r) {
    const p = st().photos.find(x => x.id === r.a); if (!p) return A.notFound('That photo is not here anymore.');
    if (meas.id !== p.id) { meas.id = p.id; meas.sel = null; meas.undo = []; meas.img = null; meas.mode = 'line'; }
    const ref = p.scale ? p.lines.find(l => l.id === p.scale.lineId) : null;
    const back = p.jobId ? '#/photos/' + p.jobId : '#/buy';
    const tool = (act, label, on, dis) => `<button class="btn ${on ? 'main' : ''}" data-act="${act}" ${dis ? 'disabled' : ''} aria-pressed="${!!on}">${label}</button>`;
    return header('Measure photo', { back, right: `<button class="icon-btn" data-act="photo-menu" data-id="${esc(p.id)}" aria-label="More" style="font-size:22px;font-weight:800">⋯</button>` }) + `
      <div class="canvas-wrap"><canvas id="mcanvas" aria-label="Photo with measurement lines"></canvas></div>
      <p class="small" id="m-status">${ref ? 'Scale set from a line: ' + esc(A.fmt(p.scale.value)) + ' ' + esc(p.scale.unit) + '.' : 'No scale yet. Draw a line along something you know the length of, then tap Set scale.'}
        ${meas.mode === 'line' ? ' Drag on the photo to draw a line. Tap a line to pick it.' : ' Tap a line to pick it.'}</p>
      <div class="grid4">${tool('m-line', 'Line', meas.mode === 'line')}${tool('m-label', 'Label', false, !meas.sel)}${tool('m-scale', 'Set scale', false, !meas.sel)}${tool('m-note', 'Note')}</div>
      <div class="row">${tool('m-del', 'Delete line', false, !meas.sel)}${tool('m-undo', 'Undo', false, !meas.undo.length)}</div>
      ${p.note ? `<div class="card small" style="color:var(--text)"><b>Note:</b> ${esc(p.note)}</div>` : ''}
      <button class="btn main block" data-act="m-save" data-id="${esc(p.id)}">${p.jobId ? 'Save to job' : 'Done'}</button>`;
  }
  function photoMeta() { return st().photos.find(x => x.id === meas.id); }
  function redraw(preview) {
    const cv = document.getElementById('mcanvas'), p = photoMeta(); if (!cv || !p || !meas.img) return;
    P.draw(cv.getContext('2d'), meas.img, p, { selected: meas.sel, preview, fmt: v => A.fmt(v, 3) });
  }
  async function initCanvas() {
    const cv = document.getElementById('mcanvas'); const p = photoMeta(); if (!cv || !p) return;
    cv.width = p.w; cv.height = p.h;
    if (!meas.img) {
      const u = await P.url(p.id);
      if (!u) { cv.replaceWith(Object.assign(document.createElement('p'), { className: 'empty', textContent: 'The picture is missing from this phone.' })); return; }
      meas.img = await P.loadImage(u);
    }
    redraw();
    const pt = ev => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * p.w / r.width, y: (ev.clientY - r.top) * p.h / r.height, k: p.w / r.width }; };
    cv.addEventListener('pointerdown', ev => { cv.setPointerCapture(ev.pointerId); const a = pt(ev); meas.drag = { x: a.x, y: a.y, moved: false, k: a.k }; });
    cv.addEventListener('pointermove', ev => {
      if (!meas.drag) return; const b = pt(ev);
      if (Math.hypot(b.x - meas.drag.x, b.y - meas.drag.y) > 10 * meas.drag.k) meas.drag.moved = true;
      if (meas.drag.moved && meas.mode === 'line') redraw({ x1: meas.drag.x, y1: meas.drag.y, x2: b.x, y2: b.y });
    });
    cv.addEventListener('pointerup', ev => {
      const d = meas.drag; meas.drag = null; if (!d) return;
      const b = pt(ev);
      if (d.moved && meas.mode === 'line') {
        snapshot();
        const l = { id: 'l' + S.uid(), x1: d.x, y1: d.y, x2: b.x, y2: b.y, label: '' };
        p.lines.push(l); meas.sel = l.id; S.save(); render(); return;
      }
      // tap: pick the nearest line
      let best = null, bd = 24 * d.k;
      p.lines.forEach(l => { const dd = P.distToSeg(b.x, b.y, l); if (dd < bd) { bd = dd; best = l; } });
      meas.sel = best ? best.id : null; render();
    });
    cv.addEventListener('pointercancel', () => { meas.drag = null; redraw(); });
  }
  function snapshot() { const p = photoMeta(); meas.undo.push(JSON.stringify({ lines: p.lines, scale: p.scale, note: p.note })); if (meas.undo.length > 30) meas.undo.shift(); }
  ext.afterRender.push(r => { if (r.name === 'photo') initCanvas().catch(() => toast('The picture could not be opened.')); });
  actions['m-line'] = () => { meas.mode = meas.mode === 'line' ? 'pick' : 'line'; render(); };
  actions['m-del'] = () => {
    const p = photoMeta(); if (!meas.sel) return; snapshot();
    p.lines = p.lines.filter(l => l.id !== meas.sel);
    if (p.scale && p.scale.lineId === meas.sel) p.scale = null;
    meas.sel = null; S.save(); render();
  };
  actions['m-undo'] = () => { const p = photoMeta(); const s = meas.undo.pop(); if (!s) return; Object.assign(p, JSON.parse(s)); meas.sel = null; S.save(); render(); };
  actions['m-label'] = () => {
    const p = photoMeta(); const l = p.lines.find(x => x.id === meas.sel); if (!l) return;
    sheet('Label this line', `<input class="input" id="m-text" value="${esc(l.label)}" placeholder="e.g. Plate width" autocomplete="off"><button class="btn main block" data-act="m-label-save">Save label</button>`);
  };
  actions['m-label-save'] = () => { const p = photoMeta(); const l = p.lines.find(x => x.id === meas.sel); if (!l) return; snapshot(); l.label = document.getElementById('m-text').value.trim(); S.save(); closeSheet(); render(); };
  actions['m-scale'] = () => {
    const p = photoMeta(); if (!p.lines.find(x => x.id === meas.sel)) return;
    const units = ['mm', 'cm', 'm', 'in', 'ft'];
    sheet('Set scale', `<p class="small">How long is the picked line in real life? All other lines are measured from it.</p>
      <div class="in-row"><input class="input mono" id="m-len" inputmode="decimal" placeholder="e.g. 300" value="${p.scale && p.scale.lineId === meas.sel ? esc(p.scale.value) : ''}">
        <select class="input" id="m-unit">${units.map(u => `<option ${p.scale && p.scale.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
      <div id="m-err" class="small" style="color:var(--red)"></div>
      <button class="btn main block" data-act="m-scale-save">Use as scale</button>
      ${p.scale ? '<button class="btn line block" data-act="m-scale-clear">Remove the scale</button>' : ''}`);
  };
  actions['m-scale-save'] = () => {
    const p = photoMeta(); let v;
    try { v = A.C.parseInput(document.getElementById('m-len').value); } catch (e) { v = null; }
    if (!(v > 0)) { document.getElementById('m-err').textContent = 'Type a length bigger than 0.'; return; }
    snapshot(); p.scale = { lineId: meas.sel, value: v, unit: document.getElementById('m-unit').value }; S.save(); closeSheet(); render();
  };
  actions['m-scale-clear'] = () => { const p = photoMeta(); snapshot(); p.scale = null; S.save(); closeSheet(); render(); };
  actions['m-note'] = () => {
    const p = photoMeta();
    sheet('Note', `<textarea class="input" id="m-notetext" placeholder="What this photo shows">${esc(p.note)}</textarea><button class="btn main block" data-act="m-note-save">Save note</button>`);
  };
  actions['m-note-save'] = () => { const p = photoMeta(); snapshot(); p.note = document.getElementById('m-notetext').value.trim(); S.save(); closeSheet(); render(); };
  actions['m-save'] = el => { const p = st().photos.find(x => x.id === el.dataset.id); S.saveNow(); if (p && p.jobId) { go('#/photos/' + p.jobId); toast('Saved to ' + jobName(p.jobId) + '.'); } else history.back(); };
  actions['photo-menu'] = el => sheet('Photo', `<button class="btn line block" data-act="photo-del" data-id="${esc(el.dataset.id)}">Delete photo</button><p class="small">You can undo for 10 seconds.</p>`);
  actions['photo-del'] = el => {
    const i = st().photos.findIndex(x => x.id === el.dataset.id); if (i < 0) return;
    const [p] = st().photos.splice(i, 1); S.save(); closeSheet();
    go(p.jobId ? '#/photos/' + p.jobId : '#/buy');
    let undone = false;
    toast('Photo deleted.', () => { undone = true; st().photos.splice(i, 0, p); });
    setTimeout(() => { if (!undone) P.remove(p.id).catch(() => {}); }, 11000);
  };
  ext.screens.photo = { render: screenPhoto, tab: 'jobs' };

  /* ---------------- Search ---------------- */
  ext.searchers.push((hit, item) => {
    const js = st().jobs.filter(j => hit([j.name, j.client, j.notes].join(' ')));
    const ts = st().tasks.filter(t => t.status !== 'ignored' && hit([t.title, t.desc].join(' ')));
    const ph = st().photos.filter(p => p.jobId && hit([p.note].concat(p.lines.map(l => l.label)).join(' ')));
    const calcs = st().saved.filter(s => hit([s.name, s.eq].join(' ')));
    let h = '';
    if (js.length) h += '<h2>Jobs</h2><div class="list">' + js.map(j => item('#/job/' + j.id, j.name, [j.client, L.hours(L.jobMs(st(), j.id, now()))].filter(Boolean).join(' · '))).join('') + '</div>';
    if (ts.length) h += '<h2>Tasks</h2><div class="list">' + ts.map(t => item('#/task/' + t.id, t.title, jobName(t.jobId) + ' · ' + L.taskStatus(t, new Date()).line)).join('') + '</div>';
    if (calcs.length) h += '<h2>Saved calculations</h2><div class="list">' + calcs.map(s => item('#/saved/' + s.id, s.name, (s.jobId ? jobName(s.jobId) + ' · ' : '') + s.answer.sym + ' = ' + (s.answer.text || A.wu(s.answer.value, s.answer.unit, s.sig)))).join('') + '</div>';
    if (ph.length) h += '<h2>Photo notes</h2><div class="list">' + ph.map(p => item('#/photo/' + p.id, p.note || p.lines.map(l => l.label).filter(Boolean).join(', '), jobName(p.jobId))).join('') + '</div>';
    return h;
  });

  ext.helpers = { job, jobName, money, badge, taskRow, createJob, checkSvg, bellSvg, jobsSorted, urgentTasks };
})();
