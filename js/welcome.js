/* Show My Work - stage 6: first visit (language, then install help) */
(function () {
  'use strict';
  const A = window.SMWApp, I = window.SMWi18n;
  const { sheet, closeSheet, render, actions, ext, toast } = A;
  const ASKED = 'showmywork.installAsked';
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };
  const installed = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);

  // Chrome and Edge offer a one-click install; keep it for the Install button.
  let installEvent = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; const b = document.querySelector('[data-act="inst-now"]'); if (b) b.hidden = false; });
  window.addEventListener('appinstalled', () => { installEvent = null; ls.set(ASKED, '1'); });

  // Runs a function once the sheet of this kind is closed (by a button, ✕, the backdrop or Escape).
  function whenClosed(kind, fn) {
    const mo = new MutationObserver(() => {
      const s = document.getElementById('sheet');
      if (!s || s.dataset.kind !== kind) { mo.disconnect(); fn(); }
    });
    mo.observe(document.body, { childList: true });
  }

  /* ---------- 1. Language ---------- */
  function askLanguage() {
    sheet('English or Español?', `<div class="sheet-logo">${A.logo(72)}</div>
      <p class="small" translate="no">Pick a language. You can switch any time with EN | ES at the top.<br>Elige un idioma. Puedes cambiarlo cuando quieras con EN | ES arriba.</p>
      <div class="lang-pick" translate="no">
        <button class="btn main big-choice" data-act="lang-first" data-v="en" translate="no">English</button>
        <button class="btn main big-choice" data-act="lang-first" data-v="es" translate="no">Español</button>
      </div>`);
    const s = document.getElementById('sheet');
    s.dataset.kind = 'lang';
    s.setAttribute('translate', 'no');
    whenClosed('lang', () => {
      if (!I.chosen) I.set(/^es\b/i.test(navigator.language || '') ? 'es' : 'en'); // closed with ✕: use the phone's language
      render();
      setTimeout(maybeInstall, 300);
    });
  }
  actions['lang-first'] = el => { I.set(el.dataset.v); closeSheet(); };

  /* ---------- 2. Install help ---------- */
  const pic = {
    share: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
    addHome: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    add: '<span class="pic-pill">Add</span>',
    dots: '<span class="pic-dots" aria-hidden="true">⋮</span>',
    phone: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    install: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7v6M9 10l3 3 3-3M8 21h8"/></svg>'
  };
  const step = (n, p, text) => `<li class="inst-step"><span class="inst-n">${n}</span><span class="inst-pic">${p}</span><span>${text}</span></li>`;
  function phoneHtml() {
    const ios = `<div class="label">iPhone (Safari)</div><ol class="inst-steps">
        ${step(1, pic.share, 'Tap Share')}${step(2, pic.addHome, 'Tap Add to Home Screen')}${step(3, pic.add, 'Tap Add')}</ol>`;
    const android = `<div class="label">Android (Chrome)</div><ol class="inst-steps">
        ${step(1, pic.dots, 'Tap the three-dot menu')}${step(2, pic.phone, 'Tap Add to Home screen')}${step(3, pic.add, 'Tap Add')}</ol>`;
    return (isAndroid ? android + ios : ios + android) + '<p class="small">Then open it from the new icon. It works offline, and your phone keeps its data.</p>';
  }
  function computerHtml() {
    return `<div class="label">Chrome or Edge</div><ol class="inst-steps">
        ${step(1, pic.install, 'Click the install icon at the right end of the address bar')}${step(2, pic.add, 'Click Install')}</ol>
      <button class="btn main block" data-act="inst-now" ${installEvent ? '' : 'hidden'}>Install now</button>
      <p class="small">Safari on a Mac: File, then Add to Dock.</p>`;
  }
  function showInstall(fromSettings) {
    if (installed()) {
      if (fromSettings) sheet('Put Show My Work on your phone or computer', '<p>Show My Work is already installed on this device.</p><button class="btn main block" data-act="close-sheet">OK</button>');
      return;
    }
    const pc = !isIOS && !isAndroid;
    sheet('Put Show My Work on your phone or computer', `<div class="sheet-logo">${A.logo(72)}</div>
      <div class="grid2 inst-tiles" role="group" aria-label="Phone or computer">
        <button class="tile inst-tile ${pc ? '' : 'on'}" data-act="inst-tab" data-v="phone" aria-pressed="${!pc}"><span class="inst-emoji" aria-hidden="true">📱</span><span class="t">Phone</span></button>
        <button class="tile inst-tile ${pc ? 'on' : ''}" data-act="inst-tab" data-v="pc" aria-pressed="${pc}"><span class="inst-emoji" aria-hidden="true">💻</span><span class="t">Computer</span></button>
      </div>
      <div id="inst-body">${pc ? computerHtml() : phoneHtml()}</div>
      <button class="btn line block" data-act="close-sheet">Not now</button>
      ${fromSettings ? '' : '<p class="small">You can open this again any time in Settings → Install help.</p>'}`);
    document.getElementById('sheet').dataset.kind = 'install';
    ls.set(ASKED, '1'); // never pops up by itself again
  }
  function maybeInstall() {
    if (installed() || ls.get(ASKED) || document.getElementById('sheet')) return;
    showInstall(false);
  }
  actions['inst-tab'] = el => {
    document.querySelectorAll('.inst-tile').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    document.getElementById('inst-body').innerHTML = el.dataset.v === 'pc' ? computerHtml() : phoneHtml();
  };
  actions['inst-now'] = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    try { const c = await installEvent.userChoice; if (c && c.outcome === 'accepted') { closeSheet(); toast('Installed. Open it from your apps.'); } } catch (e) { /* closed */ }
    installEvent = null;
  };
  actions['inst-help'] = () => showInstall(true);
  ext.installButton = () => `<button class="btn line block" data-act="inst-help">Install help</button>`;

  /* ---------- On start ---------- */
  ext.onStart.push(() => {
    setTimeout(() => {
      if (document.getElementById('sheet')) return; // the timer check or your note comes first
      if (!I.chosen) askLanguage(); else maybeInstall();
    }, 400);
  });
})();
