/* Show My Work - stage 4: daily update and leave-a-note */
(function () {
  'use strict';
  const A = window.SMWApp, L = window.SMWLogic;
  const { S, st, esc, go, header, toast, sheet, closeSheet, render, actions, inputs, ext, ui } = A;
  const H = ext.helpers;
  const now = () => Date.now();
  const todayStr = () => L.dateStr(new Date());
  const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

  /* ---------------- Daily update ---------------- */
  const T = s => (window.SMWi18n ? SMWi18n.tr(s) : s);
  // The text in the app's language. Edits are checked against the English one, so switching language never looks like changed data.
  const auto = d => L.daySummary(st(), d, id => H.jobName(id), now(), window.SMWi18n ? SMWi18n.lang : 'en');
  const autoEn = d => L.daySummary(st(), d, id => H.jobName(id), now());
  const entry = d => st().daily[d] || null;
  const ensure = d => (st().daily[d] = st().daily[d] || { notes: '' });
  const edited = d => { const e = entry(d); return !!(e && e.text != null); };
  const textFor = d => edited(d) ? entry(d).text : auto(d).text;
  function dayName(d) {
    const t = todayStr();
    if (d === t) return 'Today';
    if (L.diffDays(t, d) === 1) return 'Yesterday';
    return L.parseDate(d).toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'short', day: 'numeric' });
  }
  const longDate = d => L.parseDate(d).toLocaleDateString(SMWLOC(), { weekday: 'long', month: 'short', day: 'numeric' });

  function screenDaily(r) {
    const d = isDay(r.a) && r.a <= todayStr() ? r.a : todayStr();
    const e = entry(d), a = auto(d), isEdited = edited(d), editing = ui.dailyEdit === d;
    if (d === todayStr()) ensure(d).seenAt = now();
    const changed = isEdited && e.basedOn != null && e.basedOn !== autoEn(d).text;
    const prev = L.dateStr(new Date(L.parseDate(d).getTime() - 12 * 3600000)), next = L.addInterval(d, 1, 'days');
    const body = editing
      ? `<textarea class="input" id="daily-text" data-in="daily-text" data-d="${d}" style="min-height:180px" aria-label="What you did">${esc(textFor(d))}</textarea>`
      : textFor(d).split('\n').map(l => `<div>${esc(l)}</div>`).join('');
    return header('Daily update', { back: '#/today' }) + `
      <div class="small">${esc(longDate(d))} · ${isEdited ? 'edited by you' : 'written from your data'}</div>
      <div class="day-nav"><a class="btn line" href="#/daily/${prev}" aria-label="Day before">‹ ${esc(L.shortDate(prev))}</a>
        ${d < todayStr() ? `<a class="btn line" href="#/daily/${next}" aria-label="Day after">${esc(L.shortDate(next))} ›</a>` : '<span></span>'}</div>
      <div class="card daily-card"><b>What you did ${d === todayStr() ? 'today' : 'that day'}</b>${body}</div>
      ${changed ? `<div class="card warn small" style="color:inherit">Your saved data for this day changed after you edited the text.</div>` : ''}
      <div class="row">${editing ? `<button class="btn main" data-act="daily-edit" data-d="${d}">Done editing</button>` : `<button class="btn line" data-act="daily-edit" data-d="${d}">Edit the text</button>`}
        ${isEdited ? `<button class="btn line" data-act="daily-redo" data-d="${d}">Write it again from my data</button>` : ''}</div>
      <label class="field">My notes<textarea class="input" data-in="daily-notes" data-d="${d}" placeholder="Anything else about the day">${esc(e ? e.notes || '' : '')}</textarea></label>
      <div class="grid2"><a class="btn" href="#/days">Past days</a><button class="btn" data-act="daily-report" data-d="${d}">Add to report</button></div>
      <button class="btn line block" data-act="daily-share" data-d="${d}">Share or copy</button>
      ${d === todayStr() ? '<button class="btn line block" data-act="done-for-now">Done for now</button>' : ''}
      <p class="small">Written only from what you saved in the app. It never adds work that isn't there. Everything saves by itself.</p>`;
  }
  inputs['daily-text'] = el => {
    const d = el.dataset.d, e = ensure(d);
    if (e.text == null) e.basedOn = autoEn(d).text;
    e.text = el.value; e.editedAt = now(); S.save();
  };
  inputs['daily-notes'] = el => { ensure(el.dataset.d).notes = el.value; S.save(); };
  actions['daily-edit'] = el => {
    const d = el.dataset.d;
    ui.dailyEdit = ui.dailyEdit === d ? null : d;
    render();
    const t = document.getElementById('daily-text'); if (t) t.focus();
  };
  actions['daily-redo'] = el => {
    const e = entry(el.dataset.d); if (!e) return;
    const old = { text: e.text, basedOn: e.basedOn, editedAt: e.editedAt };
    delete e.text; delete e.basedOn; delete e.editedAt; ui.dailyEdit = null;
    S.save(); render();
    toast('Written again from your data.', () => Object.assign(e, old));
  };
  function shareText(d) {
    const e = entry(d);
    return T('Daily update') + ', ' + longDate(d) + '\n\n' + textFor(d) + (e && e.notes && e.notes.trim() ? '\n\n' + T('Notes:') + ' ' + e.notes.trim() : '');
  }
  actions['daily-share'] = async el => {
    const text = shareText(el.dataset.d);
    if (navigator.share) { try { await navigator.share({ title: T('Daily update'), text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    ext.buyHelpers.copyText(text, 'Copied. Paste it into a message or email.');
  };
  ext.screens.daily = { render: screenDaily, tab: 'today' };

  function screenDays() {
    const list = L.activeDays(st(), now()).slice(0, 120);
    if (!list.includes(todayStr())) list.unshift(todayStr());
    return header('Past days', { back: '#/daily' }) + `
      <div class="list">${list.map(d => {
        const e = entry(d), first = textFor(d).split('\n')[0];
        const tags = [edited(d) ? 'Edited' : '', e && e.notes && e.notes.trim() ? 'Has notes' : ''].filter(Boolean).join(' · ');
        return `<div class="item"><a class="main-tap" href="#/daily/${d}"><div class="name">${esc(dayName(d))}</div><div class="sub">${esc(first)}${tags ? ' · ' + esc(tags) : ''}</div></a></div>`;
      }).join('')}</div>
      <p class="small">Every day with something saved is listed here.</p>`;
  }
  ext.screens.days = { render: screenDays, tab: 'today' };

  /* ---------------- Leave a note ---------------- */
  const currentNote = () => st().notes.filter(n => !n.doneAt).slice(-1)[0] || null;
  function when(ms) {
    const d = new Date(ms), t = d.toLocaleTimeString(SMWLOC(), { hour: 'numeric', minute: '2-digit' });
    const ds = L.dateStr(d);
    if (ds === todayStr()) return 'today at ' + t;
    if (L.diffDays(todayStr(), ds) === 1) return 'yesterday at ' + t;
    return d.toLocaleDateString(SMWLOC(), { weekday: 'short', month: 'short', day: 'numeric' }) + ' at ' + t;
  }
  function timerWaiting() { const r = L.running(st()); return !!(r && r.check); }
  function askNote(from) {
    if (document.getElementById('sheet')) return false;
    const cur = currentNote();
    sheet('What do you have to finish when you come back?', `
      <textarea class="input" id="note-text" aria-label="Your note" placeholder="e.g. Finish the beam check and send photos to the client">${esc(cur ? cur.text : '')}</textarea>
      <button class="btn main block" data-act="note-save">Save note</button>
      <button class="btn block" data-act="note-skip">Skip</button>
      <p class="small">You will see this first next time.${from === 'away' ? ' Turn this pop-up off in Settings.' : ''}</p>`);
    document.getElementById('sheet').dataset.kind = 'note-ask';
    st().leave.askedAt = now(); S.saveNow();
    return true;
  }
  actions['done-for-now'] = () => { S.saveNow(); askNote('done'); };
  actions['note-save'] = () => {
    const text = (document.getElementById('note-text').value || '').trim();
    closeSheet();
    if (!text) { toast('Nothing saved.'); return; }
    const old = currentNote();
    if (old && old.text === text) { toast('Your note is kept.'); return; }
    if (old) old.doneAt = now();
    const n = { id: 'n' + S.uid(), text, at: now(), doneAt: null };
    st().notes.push(n); S.saveNow(); render();
    toast('Saved. You will see it first next time.', () => { st().notes = st().notes.filter(x => x.id !== n.id); if (old) old.doneAt = null; });
  };
  actions['note-skip'] = () => closeSheet();
  actions['note-done'] = () => {
    const n = currentNote(); if (!n) return;
    n.doneAt = now(); S.save(); closeSheet(); render();
    toast('Note cleared.', () => { n.doneAt = null; });
  };
  actions['note-edit'] = () => { closeSheet(); askNote('done'); };
  function noteCard(n) {
    return `<div class="card note-card" role="status"><div class="label">YOUR NOTE · LEFT ${esc(when(n.at).toUpperCase())}</div>
      <div class="note-text">${esc(n.text)}</div>
      <div class="row"><button class="btn main" data-act="note-done">Done</button><button class="btn line" data-act="note-edit">Change</button></div></div>`;
  }
  function showNoteSheet() {
    const n = currentNote();
    if (!n || timerWaiting() || document.getElementById('sheet') || A.parseRoute().name === 'today') return;
    sheet('Your note from last time', `<div class="small">Left ${esc(when(n.at))}</div><div class="note-text" style="margin:6px 0 4px">${esc(n.text)}</div>
      <button class="btn main block" data-act="note-done">Done, clear it</button><button class="btn block" data-act="close-sheet">Keep it for now</button>`);
  }

  // Top of Today: the note first, then (in the evening) the daily update.
  ext.todayTop = () => {
    const n = currentNote();
    let h = n ? noteCard(n) : '';
    const t = todayStr(), e = entry(t);
    if (new Date().getHours() >= 17 && !(e && e.seenAt)) {
      const a = auto(t);
      if (!a.empty) h += `<div class="card tint"><div class="label">YOUR DAILY UPDATE IS READY</div><div class="small" style="color:var(--text);margin:4px 0 8px">${esc(a.lines[0])}</div><a class="btn main" href="#/daily">Read it</a></div>`;
    }
    return h;
  };

  // Honest limit: a website can't catch the moment it is closed. So the question is put up when
  // the app goes to the background (and on "Done for now"), and the last note is always shown on return.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      ui.hiddenAt = now();
      if (st().leave.on && now() - (st().leave.askedAt || 0) > 30 * 60000 && !timerWaiting()) askNote('away');
      return;
    }
    const away = ui.hiddenAt ? now() - ui.hiddenAt : 0;
    ui.hiddenAt = 0;
    if (away > L.AWAY_MS) {
      const s = document.getElementById('sheet');
      if (s && s.dataset.kind === 'note-ask') closeSheet(); // they left without answering; ask again next time
      if (A.parseRoute().name === 'today') { if (!document.getElementById('sheet')) render(); }
      else setTimeout(showNoteSheet, 50);
    }
  });
  ext.onStart.push(() => setTimeout(showNoteSheet, 300));

  /* ---------------- Settings and search ---------------- */
  const prevSettings = ext.settingsExtra;
  ext.settingsExtra = () => (prevSettings ? prevSettings() : '') + `<div class="card"><div class="label">LEAVE-A-NOTE</div>
    <p class="small" style="color:var(--text);margin-top:4px">When you switch away from the app, ask "What do you have to finish when you come back?"</p>
    <div class="chips" role="group" aria-label="Leave-a-note" style="margin-top:8px">${[[true, 'On'], [false, 'Off']].map(([v, l]) => `<button class="chip ${st().leave.on === v ? 'on' : ''}" data-act="leave-set" data-v="${v}" aria-pressed="${st().leave.on === v}">${l}</button>`).join('')}</div>
    <p class="small" style="margin-top:6px">A website can't always tell when it is being closed, especially on iPhone. So it asks when the app goes to the background (at most every 30 minutes) or when you tap Done for now, and your last note is always shown when you come back.</p></div>`;
  actions['leave-set'] = el => { st().leave.on = el.dataset.v === 'true'; S.save(); render(); };

  ext.searchers.push((hit, item) => {
    const days = Object.keys(st().daily).filter(d => { const e = st().daily[d]; return e && hit([e.notes, e.text].join(' ')); }).sort().reverse();
    const notes = st().notes.filter(n => hit(n.text)).slice().reverse();
    let h = '';
    if (days.length) h += '<h2>Daily updates</h2><div class="list">' + days.map(d => item('#/daily/' + d, dayName(d), (st().daily[d].notes || textFor(d)).split('\n')[0])).join('') + '</div>';
    if (notes.length) h += '<h2>Notes</h2><div class="list">' + notes.map(n => item(n.doneAt ? '#/days' : '#/today', n.text, (n.doneAt ? 'Cleared · ' : '') + 'Left ' + when(n.at))).join('') + '</div>';
    return h;
  });
})();
