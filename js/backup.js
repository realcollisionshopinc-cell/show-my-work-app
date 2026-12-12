/* Show My Work - stage 6: backup file and import.
   A backup is one .json file with everything: jobs, calculations, parts, reminders,
   notes, settings and the photos. Save it somewhere safe (Files → iCloud Drive, or email
   it to yourself). On a new phone, open the app and Import it.
   Importing only reads the file as data (JSON). Nothing in it is ever run as code. */
(function () {
  'use strict';
  const MARK = 'Show My Work backup';
  const MAX_BYTES = 300 * 1024 * 1024; // a backup bigger than this is refused (phones run out of memory)
  const BAD_KEYS = ['__proto__', 'constructor', 'prototype'];
  const PHOTO_KEY = /^[pt]:[A-Za-z0-9_-]{1,64}$/;
  const PHOTO_DATA = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

  // Copies plain JSON data, dropping keys that could change how objects behave.
  function clean(v, depth) {
    if (depth > 40) return null;
    if (Array.isArray(v)) return v.map(x => clean(x, depth + 1));
    if (v && typeof v === 'object') {
      const out = {};
      Object.keys(v).forEach(k => { if (!BAD_KEYS.includes(k)) out[k] = clean(v[k], depth + 1); });
      return out;
    }
    return typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null ? v : null;
  }

  // Checks a parsed backup file. Returns { ok, msg, data, photos, made, lang, counts }.
  function check(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, msg: 'This is not a Show My Work backup file.' };
    if (obj.app !== MARK) return { ok: false, msg: 'This is not a Show My Work backup file.' };
    if (typeof obj.version !== 'number' || obj.version > 1) return { ok: false, msg: 'This backup was made by a newer version of the app. Update the app, then try again.' };
    const data = obj.data;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, msg: 'This backup file is damaged: it has no saved data.' };
    const listOk = k => data[k] == null || Array.isArray(data[k]);
    if (!['jobs', 'saved', 'tasks', 'time', 'materials', 'photos', 'reminders', 'notes'].every(listOk)) return { ok: false, msg: 'This backup file is damaged: some lists are not lists.' };
    const photos = {};
    let badPhotos = 0;
    const src = obj.photos && typeof obj.photos === 'object' && !Array.isArray(obj.photos) ? obj.photos : {};
    Object.keys(src).forEach(k => {
      if (PHOTO_KEY.test(k) && typeof src[k] === 'string' && PHOTO_DATA.test(src[k])) photos[k] = src[k];
      else badPhotos++;
    });
    const n = k => (Array.isArray(data[k]) ? data[k].length : 0);
    return {
      ok: true, data: clean(data, 0), photos, badPhotos,
      made: typeof obj.made === 'string' ? obj.made : '',
      lang: obj.lang === 'es' ? 'es' : 'en',
      counts: { jobs: n('jobs'), saved: n('saved'), photos: n('photos'), materials: n('materials'), reminders: n('reminders'), tasks: n('tasks') }
    };
  }
  function toBlob(dataUrl) {
    const m = PHOTO_DATA.exec(dataUrl);
    const bin = atob(m[2]), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: 'image/' + m[1] });
  }
  function toDataUrl(blob) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
  }

  window.SMWBackup = { check, clean, MARK };

  /* ---------------- Screens and buttons (only in the app, not in the tests) ---------------- */
  const A = window.SMWApp;
  if (!A) return;
  const { S, st, esc, go, toast, sheet, closeSheet, render, actions, inputs, ext, ui } = A;
  const P = window.SMWPhotos;
  const T = s => (window.SMWi18n ? SMWi18n.tr(s) : s);
  const lang = () => (window.SMWi18n ? SMWi18n.lang : 'en');
  const day = ms => new Date(ms).toLocaleDateString(SMWLOC(), { month: 'short', day: 'numeric', year: 'numeric' });
  const todayStr = () => window.SMWLogic.dateStr(new Date());

  async function makeFile() {
    st().backupAt = Date.now();
    S.saveNow();
    const photos = {};
    for (const p of st().photos) {
      for (const k of ['p:' + p.id, 't:' + p.id]) {
        try { const b = await P.get(k); if (b) photos[k] = await toDataUrl(b); } catch (e) { /* a missing picture is skipped */ }
      }
    }
    const body = JSON.stringify({ app: MARK, version: 1, made: new Date().toISOString(), lang: lang(), data: st(), photos });
    return new File([body], 'show-my-work-backup-' + todayStr() + '.json', { type: 'application/json' });
  }
  function download(file) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  const pl = (n, one, many) => n + ' ' + (n === 1 ? one : many);
  const sizeText = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';

  actions['backup-save'] = async () => {
    toast('Making the backup file…');
    try {
      const f = await makeFile();
      download(f);
      toast(T('Backup saved') + ': ' + f.name + ' (' + sizeText(f.size) + '). ' + T('On iPhone it is in the Files app, in Downloads. Keep a copy in iCloud Drive or email it to yourself.'));
      render();
    } catch (e) { toast('The backup could not be made. Try again.'); }
  };
  actions['backup-share'] = async () => {
    try {
      const f = await makeFile();
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: T('Show My Work backup') }); } catch (e) { /* closed */ }
      } else { download(f); toast('Sharing files is not available here, so the backup was saved instead.'); }
      render();
    } catch (e) { toast('The backup could not be made. Try again.'); }
  };

  inputs['backup-file'] = async el => {
    const file = el.files && el.files[0];
    el.value = '';
    if (!file) return;
    if (file.size > MAX_BYTES) { toast('That file is too big to be a backup from this app.'); return; }
    let obj;
    try { obj = JSON.parse(await file.text()); }
    catch (e) { toast('This is not a Show My Work backup file.'); return; }
    const c = check(obj);
    if (!c.ok) { toast(c.msg); return; }
    ui.importing = c;
    const made = c.made && !isNaN(Date.parse(c.made)) ? day(Date.parse(c.made)) : '';
    const n = c.counts;
    sheet('Import this backup?', `
      <p>${made ? esc(T('Made on')) + ' <b>' + esc(made) + '</b>. ' : ''}${esc(T('It has'))}:</p>
      <ul class="imp-list">
        <li>${esc(T(pl(n.jobs, 'job', 'jobs')))}</li><li>${esc(T(pl(n.saved, 'saved calculation', 'saved calculations')))}</li>
        <li>${esc(T(pl(n.tasks, 'task', 'tasks')))}</li><li>${esc(T(pl(n.reminders, 'reminder', 'reminders')))}</li>
        <li>${esc(T(pl(n.materials, 'part', 'parts')))}</li><li>${esc(T(pl(n.photos, 'photo', 'photos')))}</li></ul>
      ${c.badPhotos ? `<p class="small">${esc(T('Some pictures in the file are damaged and will be skipped.'))}</p>` : ''}
      <div class="card warn small" style="color:inherit">Importing replaces everything on this phone with the backup. To keep what is here now, save a backup of this phone first.</div>
      <button class="btn line block" data-act="backup-save">Back up this phone first</button>
      <button class="btn main block" data-act="backup-replace">Replace with this backup</button>
      <button class="btn line block" data-act="close-sheet">Cancel</button>`);
  };
  actions['backup-replace'] = async () => {
    const c = ui.importing; if (!c) return;
    closeSheet();
    toast('Importing…');
    try {
      // Pictures first: if this fails, nothing on the phone has changed yet.
      const keys = Object.keys(c.photos);
      const blobs = keys.map(k => [k, toBlob(c.photos[k])]);
      const old = [];
      st().photos.forEach(p => old.push('p:' + p.id, 't:' + p.id));
      for (const [k, b] of blobs) await P.put(k, b);
      S.replace(c.data);
      const keep = new Set(keys);
      for (const k of old) if (!keep.has(k)) { try { await P.del(k); } catch (e) { /* already gone */ } }
      ui.importing = null;
      go('#/today');
      render();
      toast(T('Backup imported') + ': ' + T(pl(c.counts.jobs, 'job', 'jobs')) + ', ' + T(pl(c.counts.photos, 'photo', 'photos')) + '.');
    } catch (e) {
      console.error(e);
      toast('The backup could not be imported. Nothing was changed. The phone may be out of space.');
    }
  };

  // The backup part of Settings → Your data
  ext.dataCard = () => {
    const at = st().backupAt;
    const days = at ? Math.floor((Date.now() - at) / 86400000) : null;
    const last = at ? T('Last backup') + ': ' + day(at) + (days > 0 ? ' (' + T(pl(days, 'day ago', 'days ago')) + ')' : ' (' + T('today') + ')') : T('No backup yet.');
    return `<p class="small" style="color:var(--text)"><b>${esc(last)}</b></p>
      <p class="small">A backup is one file with all your jobs, calculations, parts, reminders, notes and photos. Keep it somewhere safe, like iCloud Drive, or email it to yourself. Use Import on a new phone.</p>
      <button class="btn main block" data-act="backup-save">Save a backup file</button>
      ${navigator.share ? '<button class="btn line block" data-act="backup-share">Share the backup</button>' : ''}
      <label class="btn line block file-btn">Import a backup<input type="file" accept=".json,application/json" data-in="backup-file"></label>
      <p class="small">On iPhone, add the app to your Home Screen (Safari → Share → Add to Home Screen) so Safari does not clear its data.</p>`;
  };

  // A quiet nudge on Today when there is work and no recent backup
  const prevTop = ext.todayTop;
  ext.todayTop = () => {
    const before = prevTop ? prevTop() : '';
    const s = st();
    if (!s.jobs.length) return before;
    const at = s.backupAt || 0, snooze = s.backupSnooze || 0, now = Date.now();
    const firstJob = Math.min.apply(null, s.jobs.map(j => j.createdAt || now));
    const due = at ? now - at > 30 * 86400000 : now - firstJob > 7 * 86400000;
    if (!due || now < snooze) return before;
    return before + `<div class="card tint small" style="color:var(--text)"><b>${at ? 'Your last backup was over a month ago.' : 'You have not saved a backup yet.'}</b>
      <div>Phones can be lost or reset. A backup file keeps your work safe.</div>
      <div class="row" style="margin-top:8px"><button class="btn main" data-act="backup-save">Back up now</button><button class="btn line" data-act="backup-later">Not now</button></div></div>`;
  };
  actions['backup-later'] = () => { st().backupSnooze = Date.now() + 14 * 86400000; S.save(); render(); };
})();
