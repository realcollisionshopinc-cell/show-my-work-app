/* Show My Work - saving.
   Everything is saved on this device the moment it changes. No accounts, no server. */
(function (global) {
  'use strict';
  var KEY = 'showmywork.v1';

  function blank() {
    return {
      v: 1,
      settings: { sig: 4, theme: 'auto' },
      own: { formulas: [], conversions: [], tables: [], checklists: [], templates: [], reminderTypes: [] },
      hidden: { formulas: [], tables: [], converters: [], checklists: [], templates: [], reminderTypes: [] },
      pinned: { formulas: [], tables: [], converters: [], checklists: [], templates: [], materials: [], jobs: [], reminderTypes: [] },
      order: { formulas: [], tables: [], converters: [], checklists: [], templates: [], materials: [], reminderTypes: [] },
      calc: {},
      conv: { cat: 'pressure', text: '1', units: {}, favorites: [] },
      drafts: {},
      saved: [],
      // Stage 2
      jobs: [],        // { id, name, client, startDate, notes, status, statusAt, createdAt, checklists:[], bom:[] }
      tasks: [],       // { id, jobId, title, deadline, time, desc, priority, repeat, status, doneAt, createdAt }
      time: [],        // { id, jobId, start, end, notes, check, needsReview }
      timer: { lastSeen: 0, limitHours: 10, notify: false },
      materials: [],   // Where to buy entries, reused by every job's BOM
      photos: [],      // photo details; the pictures themselves are in IndexedDB
      lastJob: null,
      // Stage 3
      reminders: [],   // { id, title, desc, date, repeat:{every,unit,from}, jobId, status, doneAt, ignoredAt, nextId, createdAt }
      remind: { notify: false, sent: {} },
      // Stage 4
      daily: {},       // 'YYYY-MM-DD': { text (only if you edited it), basedOn, notes, editedAt }
      notes: [],       // leave-a-note: { id, text, at, doneAt }
      leave: { on: true, askedAt: 0 },
      // Stage 5-6
      reports: {},     // report choices per job
      backupAt: 0,     // when the last backup file was made
      backupSnooze: 0
    };
  }

  function merge(base, saved) {
    if (!saved || typeof saved !== 'object') return base;
    Object.keys(base).forEach(function (k) {
      if (!(k in saved)) return;
      var b = base[k], s = saved[k];
      if (b && typeof b === 'object' && !Array.isArray(b) && s && typeof s === 'object' && !Array.isArray(s)) base[k] = merge(b, s);
      else if (Array.isArray(b) === Array.isArray(s)) base[k] = s;
    });
    Object.keys(saved).forEach(function (k) { if (!(k in base) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') base[k] = saved[k]; });
    return base;
  }

  var state = blank();
  var storageOk = true;
  try {
    var raw = global.localStorage.getItem(KEY);
    if (raw) state = merge(blank(), JSON.parse(raw));
  } catch (e) { storageOk = false; }

  var timer = null;
  function saveNow() {
    clearTimeout(timer); timer = null;
    try { global.localStorage.setItem(KEY, JSON.stringify(state)); storageOk = true; }
    catch (e) { storageOk = false; }
  }
  function save() {
    if (timer) return;
    timer = setTimeout(saveNow, 150);
  }
  // Save straight away when the app is hidden or closed
  global.addEventListener('pagehide', saveNow);
  global.document.addEventListener('visibilitychange', function () { if (global.document.visibilityState === 'hidden') saveNow(); });

  // Ask the browser to keep our data (helps on iPhone)
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* not supported */ }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  global.SMWStore = {
    get state() { return state; },
    save: save, saveNow: saveNow, uid: uid,
    ok: function () { return storageOk; },
    reset: function () { state = blank(); saveNow(); },
    // Import: replace everything with a backup's data (already checked and cleaned)
    replace: function (data) { state = merge(blank(), data); saveNow(); }
  };
})(window);
