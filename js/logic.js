/* Show My Work - timer and task rules.
   Plain logic with no screens, so the tests can check it directly.

   TIMER RULES (it must never count hours by mistake, and never lose real time):
   1. A timer stores its START TIME, never a running counter. Time = end − start.
   2. While the app is open, "last seen" is saved every minute (and when the app is hidden).
   3. When the app opens and a timer was running but the app was away for more than
      2 minutes, the timer is put "on hold for a choice". It counts NOTHING until you
      pick: stop at last seen, stop now, pick a time, or keep it running.
   4. If the app was away longer than the safety limit (default 10 h, at least 1 h),
      the entry is also marked "Needs review".
   5. Only one timer runs at a time. */
(function (global) {
  if (!global.SMWLOC) global.SMWLOC = () => 'en-US'; // js/i18n.js switches this to Spanish dates
  'use strict';
  const AWAY_MS = 2 * 60 * 1000;
  const HOUR = 3600 * 1000;

  /* ---------------- Timer ---------------- */
  function running(st) { return st.time.find(e => e.end == null) || null; }
  function limitHours(st) {
    const v = st.timer.limitHours, n = Number(v);
    return v === '' || v == null || !isFinite(n) ? 10 : Math.max(1, n);
  }
  // Milliseconds this entry counts for. An entry waiting for a choice counts nothing.
  function entryMs(e, now) {
    if (e.check) return 0;
    const end = e.end != null ? e.end : now;
    return Math.max(0, end - e.start);
  }
  function jobMs(st, jobId, now) {
    return st.time.filter(e => e.jobId === jobId).reduce((s, e) => s + entryMs(e, now), 0);
  }
  function heartbeat(st, now) { st.timer.lastSeen = now; }

  // Call when the app opens or comes back, BEFORE heartbeat. Returns the entry that needs a choice, or null.
  function checkOnOpen(st, now) {
    const e = running(st);
    if (!e) return null;
    if (e.check) return e;
    const last = Math.max(st.timer.lastSeen || 0, e.start);
    if (now - last <= AWAY_MS) return null;
    const forgotten = now - last > limitHours(st) * HOUR;
    e.check = { lastSeen: last, at: now, forgotten: forgotten };
    if (forgotten) e.needsReview = true;
    return e;
  }

  // choice: 'last' | 'now' | 'pick' | 'keep'
  function resolve(st, id, choice, pickTime, now) {
    const e = st.time.find(x => x.id === id);
    if (!e || !e.check) return { ok: false, msg: 'There is nothing to choose for this timer.' };
    if (choice === 'last') e.end = e.check.lastSeen;
    else if (choice === 'now') e.end = now;
    else if (choice === 'pick') {
      if (!(typeof pickTime === 'number' && pickTime > e.start && pickTime <= now)) {
        return { ok: false, msg: 'Pick a time after the start (' + new Date(e.start).toLocaleString(SMWLOC(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ') and not in the future.' };
      }
      e.end = pickTime;
    } else if (choice === 'keep') e.end = null;
    else return { ok: false, msg: 'Unknown choice.' };
    // A forgotten timer stays "Needs review" after the choice (the time was a guess);
    // the person clears it on the entry with "Looks right".
    e.needsReview = !!e.check.forgotten;
    delete e.check;
    e.decided = choice;
    st.timer.lastSeen = now;
    return { ok: true, entry: e };
  }

  function start(st, jobId, now, id) {
    const r = running(st);
    if (r) return { ok: false, running: r };
    const e = { id: id, jobId: jobId, start: now, end: null, notes: '' };
    st.time.push(e);
    st.timer.lastSeen = now;
    return { ok: true, entry: e };
  }
  // Stops the running timer now. A timer waiting for a choice is not stopped here (the choice is needed).
  function stop(st, now) {
    const e = running(st);
    if (!e || e.check) return null;
    e.end = Math.max(now, e.start);
    return e;
  }

  function hours(ms) {
    const h = ms / HOUR;
    if (h === 0) return '0 h';
    if (ms < 60000) return 'under 1 min';
    if (h < 0.1) return Math.round(ms / 60000) + ' min';
    return (Math.round(h * 10) / 10).toLocaleString('en-US') + ' h';
  }
  function clock(ms) {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return h + ':' + String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }

  /* ---------------- Dates (local, as YYYY-MM-DD) ---------------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function dateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function diffDays(a, b) { // a − b in whole days
    return Math.round((parseDate(a) - parseDate(b)) / 86400000);
  }
  function addInterval(s, n, unit) {
    const d = parseDate(s);
    n = Math.max(1, Math.round(Number(n) || 1));
    if (unit === 'days') d.setDate(d.getDate() + n);
    else if (unit === 'weeks') d.setDate(d.getDate() + 7 * n);
    else {
      const months = unit === 'years' ? 12 * n : n;
      const day = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + months);
      const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      d.setDate(Math.min(day, last));
    }
    return dateStr(d);
  }
  function timeText(hhmm) {
    if (!hhmm) return '';
    const [h, m] = hhmm.split(':').map(Number);
    return new Date(2000, 0, 1, h, m).toLocaleTimeString(SMWLOC(), { hour: 'numeric', minute: '2-digit' });
  }
  function shortDate(s) { return parseDate(s).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric' }); }

  /* ---------------- Task status ----------------
     OVERDUE (red), TODAY and SOON (amber), LATER (gray), DONE (green) */
  function taskStatus(t, now) {
    if (t.status === 'done') return { code: 'DONE', line: 'Done ' + (t.doneAt ? new Date(t.doneAt).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric' }) : ''), rank: 5 };
    if (!t.deadline) return { code: '', line: 'No deadline', rank: 4 };
    const today = dateStr(now);
    const days = diffDays(t.deadline, today);
    const nowHHMM = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const at = t.time ? ' at ' + timeText(t.time) : '';
    if (days < 0) return { code: 'OVERDUE', line: (-days) + (days === -1 ? ' day late' : ' days late'), rank: 0 };
    if (days === 0 && t.time && t.time < nowHHMM) return { code: 'OVERDUE', line: 'Late since ' + timeText(t.time), rank: 0 };
    if (days === 0) return { code: 'TODAY', line: 'Due today' + at, rank: 1 };
    const wd = parseDate(t.deadline).toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'short', day: 'numeric' });
    if (days === 1) return { code: 'SOON', line: 'Due tomorrow, ' + shortDate(t.deadline) + at, rank: 2 };
    if (days <= 6) return { code: 'SOON', line: 'Due ' + wd + at, rank: 2 };
    return { code: 'LATER', line: 'Due ' + shortDate(t.deadline) + (days < 30 ? ' (in ' + days + ' days)' : ''), rank: 3 };
  }
  function sortTasks(list) {
    return list.slice().sort((a, b) => {
      if (!a.deadline && !b.deadline) return (a.createdAt || 0) - (b.createdAt || 0);
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      const ka = a.deadline + (a.time || '99:99'), kb = b.deadline + (b.time || '99:99');
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
  }
  // Completing or skipping a repeating task makes the next one. Returns the new task or null.
  function nextRepeat(t, newId, now) {
    if (!t.repeat || !t.deadline) return null;
    let next = addInterval(t.deadline, t.repeat.every, t.repeat.unit);
    const n = Object.assign({}, t, { id: newId, deadline: next, status: 'open', doneAt: null, createdAt: now });
    delete n.ignoredAt;
    return n;
  }

  /* ---------------- Reminders (stage 3) ----------------
     { id, title, desc, date:'YYYY-MM-DD', repeat:{every, unit, from:'done'|'due'}|null,
       jobId, status:'open'|'done'|'ignored', doneAt, ignoredAt, nextId, createdAt } */
  function reminderStatus(r, now) {
    if (r.status === 'done') return { code: 'DONE', line: 'Done ' + (r.doneAt ? new Date(r.doneAt).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric' }) : ''), rank: 5 };
    if (r.status === 'ignored') return { code: 'IGNORED', line: 'Ignored', rank: 6 };
    if (!r.date) return { code: '', line: 'No date', rank: 4 };
    const days = diffDays(r.date, dateStr(now));
    if (days < 0) return { code: 'OVERDUE', line: (-days) + (days === -1 ? ' day late' : ' days late'), rank: 0 };
    if (days === 0) return { code: 'TODAY', line: 'Due today', rank: 1 };
    if (days === 1) return { code: 'SOON', line: 'Due tomorrow', rank: 2 };
    if (days <= 7) return { code: 'SOON', line: 'Due in ' + days + ' days', rank: 2 };
    return { code: 'LATER', line: 'Due ' + shortDate(r.date) + (days < 60 ? ' (in ' + days + ' days)' : ', ' + parseDate(r.date).getFullYear()), rank: 3 };
  }
  // The next date of a repeating reminder.
  //  how = 'done': completed. Counted from the day it was done (calibrations, service), unless repeat.from === 'due'.
  //  how = 'ignored': skipped. Counted from the due date.
  // A next date that would already be in the past moves forward until it is today or later.
  function nextReminderDate(r, how, today) {
    if (!r.repeat || !r.date) return null;
    const every = r.repeat.every, unit = r.repeat.unit;
    const fromDone = how === 'done' && r.repeat.from !== 'due';
    let d = addInterval(fromDone ? today : r.date, every, unit);
    let guard = 0;
    while (d < today && guard++ < 1000) d = addInterval(d, every, unit);
    return d;
  }
  function nextReminder(r, how, newId, now) {
    const date = nextReminderDate(r, how, dateStr(new Date(now)));
    if (!date) return null;
    const n = Object.assign({}, r, { id: newId, date, status: 'open', doneAt: null, createdAt: now });
    delete n.ignoredAt; delete n.nextId;
    return n;
  }
  function repeatText(rep) {
    if (!rep) return 'Does not repeat';
    const n = Math.max(1, Number(rep.every) || 1);
    return 'Every ' + (n > 1 ? n + ' ' + rep.unit : rep.unit.replace(/s$/, ''));
  }

  /* ---------------- Calendar ---------------- */
  // Cells for a month view, Sunday first. Blanks are null.
  function monthGrid(y, m) { // m: 0-11
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < first; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(y + '-' + pad(m + 1) + '-' + pad(d));
    while (cells.length % 7) cells.push(null);
    return cells;
  }
  // Everything with a date between from and to (inclusive): open and done tasks with deadlines and reminders.
  function calItems(st, from, to) {
    const out = [];
    (st.tasks || []).forEach(t => { if (t.deadline && t.status !== 'ignored' && t.deadline >= from && t.deadline <= to) out.push({ kind: 'task', date: t.deadline, time: t.time || '', item: t }); });
    (st.reminders || []).forEach(r => { if (r.date && r.status !== 'ignored' && r.date >= from && r.date <= to) out.push({ kind: 'reminder', date: r.date, time: '', item: r }); });
    return out.sort((a, b) => (a.date + (a.time || '99:99')) < (b.date + (b.time || '99:99')) ? -1 : (a.date + (a.time || '99:99')) > (b.date + (b.time || '99:99')) ? 1 : 0);
  }

  /* ---------------- Phone calendar file (.ics) ----------------
     Text only, built by hand. Special characters are escaped so nothing typed can break the file. */
  function icsText(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function icsFold(line) {
    const out = []; let cur = '';
    for (const ch of line) { // keep characters whole; 73 leaves room for multi-byte letters
      if (cur.length >= 73) { out.push(cur); cur = ' '; }
      cur += ch;
    }
    out.push(cur);
    return out.join('\r\n');
  }
  function reminderIcs(r, stamp) {
    const ymd = s => s.replace(/-/g, '');
    const z = new Date(stamp).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const freq = { days: 'DAILY', weeks: 'WEEKLY', months: 'MONTHLY', years: 'YEARLY' };
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Show My Work//Reminders//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + String(r.id).replace(/[^A-Za-z0-9_-]/g, '') + '@showmywork', 'DTSTAMP:' + z,
      'DTSTART;VALUE=DATE:' + ymd(r.date), 'DTEND;VALUE=DATE:' + ymd(addInterval(r.date, 1, 'days')),
      'SUMMARY:' + icsText(r.title)];
    if (r.desc) lines.push('DESCRIPTION:' + icsText(r.desc));
    if (r.repeat && freq[r.repeat.unit]) lines.push('RRULE:FREQ=' + freq[r.repeat.unit] + ';INTERVAL=' + Math.max(1, Math.round(Number(r.repeat.every) || 1)));
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(r.title), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }

  /* ---------------- Daily update (stage 4) ----------------
     Written only from what is saved in the app for that day. It never adds work that is not there. */
  function listWords(a) { return a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function hoursWords(ms) {
    if (ms < 60000) return 'Under 1 minute';
    const h = ms / HOUR;
    if (h < 0.1) return Math.round(ms / 60000) + ' minutes';
    const r = Math.round(h * 10) / 10;
    return r === 1 ? '1 hour' : r.toLocaleString('en-US') + ' hours';
  }
  function dayBounds(day) {
    const d = parseDate(day);
    return [d.getTime(), new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()];
  }
  function inDay(ms, b) { return typeof ms === 'number' && ms >= b[0] && ms < b[1]; }
  function names(list, max) {
    max = max || 5;
    if (list.length <= max) return listWords(list);
    return list.slice(0, max).join(', ') + ' and ' + (list.length - max) + ' more';
  }
  // The same summary in Spanish. App names (formulas, built-in checklists) are translated; your own text is kept.
  function daySummaryEs(st, day, nameOf, now) {
    const tx = s => (global.SMWi18n ? global.SMWi18n.keep(s) : s);
    const y = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
    const nm = (list, max) => { max = max || 5; list = list.map(tx); return list.length <= max ? y(list) : list.slice(0, max).join(', ') + ' y ' + (list.length - max) + ' más'; };
    const pl = (n, one, many) => n + ' ' + (n === 1 ? one : many);
    const hrs = ms => { if (ms < 60000) return 'Menos de 1 minuto'; const h = ms / HOUR; if (h < 0.1) return Math.round(ms / 60000) + ' minutos'; const r = Math.round(h * 10) / 10; return r === 1 ? '1 hora' : r.toLocaleString('en-US') + ' horas'; };
    const b = dayBounds(day), lines = [];
    const jn = id => (id && nameOf(id)) || 'sin trabajo';
    const perJob = {}, order = []; let total = 0, review = false;
    (st.time || []).forEach(e => {
      if (e.check) return;
      const end = e.end != null ? e.end : now;
      const ms = Math.max(0, Math.min(end, b[1]) - Math.max(e.start, b[0]));
      if (!ms) return;
      if (!(e.jobId in perJob)) { perJob[e.jobId] = 0; order.push(e.jobId); }
      perJob[e.jobId] += ms; total += ms;
      if (e.needsReview) review = true;
    });
    if (total > 0) {
      const parts = order.sort((a, c) => perJob[c] - perJob[a]).map(id => jn(id) + ' (' + hours(perJob[id]).replace('under 1 min', 'menos de 1 min') + ')');
      lines.push(hrs(total) + ' de trabajo' + (order.length === 1 ? ' en ' + jn(order[0]) : ': ' + y(parts)) + '.' +
        (review ? ' Parte de este tiempo está marcado Por revisar.' : ''));
    }
    const calcs = (st.saved || []).filter(s => inDay(s.at, b));
    if (calcs.length) lines.push('Hice ' + pl(calcs.length, 'cálculo', 'cálculos') + ': ' + nm(calcs.map(s => s.name)) + '.');
    const tasks = (st.tasks || []).filter(t => t.status === 'done' && inDay(t.doneAt, b));
    if (tasks.length) lines.push('Terminé ' + pl(tasks.length, 'tarea', 'tareas') + ': ' + nm(tasks.map(t => t.title)) + '.');
    let items = 0; const finished = [];
    (st.jobs || []).forEach(j => (j.checklists || []).forEach(c => {
      const today = c.items.filter(i => i.done && inDay(i.doneAt, b)).length;
      items += today;
      if (today && c.items.length && c.items.every(i => i.done)) finished.push(tx(c.name) + ' (' + j.name + ')');
    }));
    const photos = (st.photos || []).filter(p => p.jobId && inDay(p.at, b)).length;
    const cp = [];
    if (items) cp.push('marqué ' + pl(items, 'punto de lista', 'puntos de lista'));
    if (photos) cp.push('agregué ' + pl(photos, 'foto', 'fotos'));
    if (cp.length) { const s = cp.join(' y '); lines.push(s[0].toUpperCase() + s.slice(1) + '.'); }
    if (finished.length) lines.push((finished.length === 1 ? 'Lista terminada: ' : 'Listas terminadas: ') + y(finished.slice(0, 5)) + (finished.length > 5 ? ' y ' + (finished.length - 5) + ' más' : '') + '.');
    const rems = (st.reminders || []).filter(r => r.status === 'done' && inDay(r.doneAt, b));
    if (rems.length) lines.push('Completé ' + pl(rems.length, 'recordatorio', 'recordatorios') + ': ' + nm(rems.map(r => r.title)) + '.');
    return { lines, empty: !lines.length, ms: total, text: lines.length ? lines.join('\n') : 'No se registró nada en la app este día.' };
  }
  // nameOf(jobId) gives a job's name. Returns { lines: [...], text, empty, ms }
  // lang: 'es' for Spanish; anything else is English.
  function daySummary(st, day, nameOf, now, lang) {
    if (lang === 'es') return daySummaryEs(st, day, nameOf, now);
    const b = dayBounds(day), lines = [];
    const jn = id => (id && nameOf(id)) || 'no job';
    // Time: only the part of each entry inside this day. An entry waiting for a choice counts nothing.
    const perJob = {}, order = []; let total = 0, review = false;
    (st.time || []).forEach(e => {
      if (e.check) return;
      const end = e.end != null ? e.end : now;
      const ms = Math.max(0, Math.min(end, b[1]) - Math.max(e.start, b[0]));
      if (!ms) return;
      if (!(e.jobId in perJob)) { perJob[e.jobId] = 0; order.push(e.jobId); }
      perJob[e.jobId] += ms; total += ms;
      if (e.needsReview) review = true;
    });
    if (total > 0) {
      const parts = order.sort((a, c) => perJob[c] - perJob[a]).map(id => jn(id) + ' (' + hours(perJob[id]) + ')');
      lines.push(hoursWords(total) + ' worked' + (order.length === 1 ? ' on ' + jn(order[0]) : ': ' + listWords(parts)) + '.' +
        (review ? ' Some of this time is marked Needs review.' : ''));
    }
    const calcs = (st.saved || []).filter(s => inDay(s.at, b));
    if (calcs.length) lines.push('Ran ' + plural(calcs.length, 'calculation') + ': ' + names(calcs.map(s => s.name)) + '.');
    const tasks = (st.tasks || []).filter(t => t.status === 'done' && inDay(t.doneAt, b));
    if (tasks.length) lines.push('Completed ' + plural(tasks.length, 'task') + ': ' + names(tasks.map(t => t.title)) + '.');
    let items = 0; const finished = [];
    (st.jobs || []).forEach(j => (j.checklists || []).forEach(c => {
      const today = c.items.filter(i => i.done && inDay(i.doneAt, b)).length;
      items += today;
      if (today && c.items.length && c.items.every(i => i.done)) finished.push(c.name + ' (' + j.name + ')');
    }));
    const photos = (st.photos || []).filter(p => p.jobId && inDay(p.at, b)).length;
    const cp = [];
    if (items) cp.push('finished ' + plural(items, 'checklist item'));
    if (photos) cp.push('added ' + plural(photos, 'photo'));
    if (cp.length) { const s = cp.join(' and '); lines.push(s[0].toUpperCase() + s.slice(1) + '.'); }
    if (finished.length) lines.push((finished.length === 1 ? 'Checklist finished: ' : 'Checklists finished: ') + names(finished) + '.');
    const rems = (st.reminders || []).filter(r => r.status === 'done' && inDay(r.doneAt, b));
    if (rems.length) lines.push('Completed ' + plural(rems.length, 'reminder') + ': ' + names(rems.map(r => r.title)) + '.');
    return { lines, empty: !lines.length, ms: total, text: lines.length ? lines.join('\n') : 'Nothing was logged in the app on this day.' };
  }
  // Days that have anything saved, newest first (for the Past days list).
  function activeDays(st, now) {
    const set = new Set();
    const add = ms => { if (typeof ms === 'number' && ms > 0) set.add(dateStr(new Date(ms))); };
    (st.time || []).forEach(e => { if (e.check) return; const end = e.end != null ? e.end : now; for (let t = e.start; t < end; t += 86400000) add(t); add(end - 1); });
    (st.saved || []).forEach(s => add(s.at));
    (st.tasks || []).forEach(t => { if (t.status === 'done') add(t.doneAt); });
    (st.reminders || []).forEach(r => { if (r.status === 'done') add(r.doneAt); });
    (st.photos || []).forEach(p => { if (p.jobId) add(p.at); });
    (st.jobs || []).forEach(j => (j.checklists || []).forEach(c => c.items.forEach(i => { if (i.done) add(i.doneAt); })));
    Object.keys(st.daily || {}).forEach(k => { const d = st.daily[k]; if (d && (d.notes || d.text)) set.add(k); });
    return [...set].filter(d => d <= dateStr(new Date(now))).sort().reverse();
  }

  global.SMWLogic = {
    AWAY_MS, HOUR,
    running, entryMs, jobMs, heartbeat, checkOnOpen, resolve, start, stop, limitHours, hours, clock,
    dateStr, parseDate, diffDays, addInterval, timeText, shortDate, taskStatus, sortTasks, nextRepeat,
    reminderStatus, nextReminderDate, nextReminder, repeatText, monthGrid, calItems, icsText, icsFold, reminderIcs,
    listWords, hoursWords, daySummary, activeDays
  };
})(typeof window !== 'undefined' ? window : globalThis);
