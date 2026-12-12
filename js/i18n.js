/* Show My Work - language (English / Español).
   The app is written in English. When Spanish is on, every piece of text the app
   puts on the screen is looked up in js/es.js and swapped as the screen is drawn.
   Text you type (job names, notes, inputs) is never changed: only text that
   exactly matches an app phrase is translated, and boxes you type in are never touched.
   Text is only ever swapped for other text. Nothing here runs typed text as code. */
(function (global) {
  'use strict';
  const KEY = 'showmywork.lang';
  let lang = null;
  try { lang = global.localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
  if (lang !== 'en' && lang !== 'es') lang = null; // null = not chosen yet (the first-visit question)
  const testPage = !!global.SMW_TEST_PAGE; // the test page always starts in English and never saves a language
  if (testPage) lang = 'en';

  const dict = new Map();   // exact English phrase -> Spanish
  const rules = [];         // [RegExp, function(match...) -> Spanish or null]
  const outputs = new Set(); // Spanish we produced, so it is never translated twice

  function add(text) {
    text.split('\n').forEach(line => {
      const i = line.indexOf('|');
      if (i <= 0) return;
      const en = line.slice(0, i).trim(), es = line.slice(i + 1).trim();
      if (en && es) dict.set(en, es);
    });
  }
  function rule(re, fn) { rules.push([re, fn]); }

  const hasWords = s => /[A-Za-z]{2}/.test(s);

  function core(b, depth) {
    if (dict.has(b)) return dict.get(b);
    for (let i = 0; i < rules.length; i++) {
      const m = rules[i][0].exec(b);
      if (m) { const out = rules[i][1].apply(null, m); if (out != null) return out; }
    }
    if (depth > 4) return null;
    let m;
    // several lines: each line on its own
    if (b.includes('\n')) return joinParts(b.split('\n'), '\n', depth, true);
    // "Phrase." / "Phrase:" / "Phrase…"
    m = /^([\s\S]*?)([.:…?!]+)$/.exec(b);
    if (m && m[1]) { const r = core(m[1], depth + 1); if (r != null) return r + m[2]; }
    // leading signs: "+ Add task", "✓ Done", "← Back", "★ Favorite", "· Built-in"
    m = /^([^A-Za-z0-9¿¡"(]+)([A-Za-z][\s\S]*)$/.exec(b);
    if (m) { const r = core(m[2], depth + 1); if (r != null) return m[1] + r; }
    // a trailing sign: "Every…", "1 time entry ›"
    m = /^([\s\S]*?[A-Za-z)])([^A-Za-z0-9)]+)$/.exec(b);
    if (m) { const r = core(m[1], depth + 1); if (r != null) return r + m[2]; }
    // "Label: value" when the label is an app phrase
    m = /^([A-Za-z][^:]{0,40}): ([\s\S]+)$/.exec(b);
    if (m && dict.has(m[1] + ':')) return dict.get(m[1] + ':') + ' ' + keep(m[2], depth + 1);
    // "12 items", "3 photos"
    m = /^([\d.,]+(?:\.\d+)?) ([A-Za-z][\s\S]*)$/.exec(b);
    if (m && dict.has(m[2])) return m[1] + ' ' + dict.get(m[2]);
    // labels joined with " · ", " — " or " → ": each one is translated if it can be (names stay as typed)
    for (const sep of [' · ', ' — ', ' → ']) if (b.includes(sep)) { const r = joinParts(b.split(sep), sep, depth, false); if (r != null) return r; }
    // a list or several sentences: only when every part is an app phrase, so a sentence is never half Spanish
    if (b.includes(', ')) { const r = joinParts(b.split(', '), ', ', depth, true); if (r != null) return r; }
    if (/[.?!] [A-Z]/.test(b)) { const r = joinParts(b.replace(/([.?!]) (?=[A-Z])/g, '$1\u0000').split('\u0000'), ' ', depth, true); if (r != null) return r; }
    return null;
  }
  // Translates each part. all = every part with words must translate, or nothing is changed.
  function joinParts(parts, sep, depth, all) {
    let any = false, missing = false;
    const out = parts.map(p => {
      const t = p.trim();
      if (!t || !hasWords(t)) return p;
      const r = core(t, depth + 1);
      if (r != null) { any = true; return p.replace(t, r); }
      missing = true;
      return p;
    });
    if (!any || (all && missing)) return null;
    return out.join(sep);
  }
  // Translate if it is an app phrase, otherwise keep it as it is (used inside rules).
  function keep(s, depth) {
    if (s == null) return s;
    const r = core(String(s).trim(), depth || 1);
    return r == null ? s : r;
  }
  function tr(s) {
    if (lang !== 'es' || s == null) return s;
    s = String(s);
    if (outputs.has(s) || !hasWords(s)) return s;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    const r = core(m[2], 0);
    if (r == null || r === m[2]) return s;
    const out = m[1] + r + m[3];
    outputs.add(out); outputs.add(r);
    return out;
  }
  // For searching: the Spanish words too, without accents.
  const plain = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* ---------- Swap text on the screen as it is drawn ---------- */
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const skip = el => !el || el.closest('[translate="no"], textarea, script, style, [contenteditable="true"]');
  function fixText(n) {
    if (skip(n.parentElement)) return;
    const v = n.nodeValue, t = tr(v);
    if (t !== v) n.nodeValue = t;
  }
  function fixAttrs(el) {
    if (!el || el.closest('[translate="no"]')) return; // hints on text boxes are translated; what you type is not
    ATTRS.forEach(a => {
      if (!el.hasAttribute(a)) return;
      const v = el.getAttribute(a), t = tr(v);
      if (t !== v) el.setAttribute(a, t);
    });
  }
  function walk(node) {
    if (node.nodeType === 3) { fixText(node); return; }
    if (node.nodeType !== 1 || skip(node)) return;
    fixAttrs(node);
    const tw = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) fixText(n); else fixAttrs(n); }
  }
  let mo = null;
  function watch() {
    if (mo || !global.MutationObserver) return;
    mo = new MutationObserver(list => {
      if (lang !== 'es') return;
      list.forEach(m => {
        if (m.type === 'characterData') fixText(m.target);
        else if (m.type === 'attributes') fixAttrs(m.target);
        else m.addedNodes.forEach(walk);
      });
    });
    mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function applyAll() {
    document.documentElement.lang = lang === 'es' ? 'es' : 'en';
    if (lang === 'es' && document.body) walk(document.body);
  }

  function set(l) {
    lang = l === 'es' ? 'es' : 'en';
    if (!testPage) try { global.localStorage.setItem(KEY, lang); } catch (e) { /* storage blocked */ }
    applyAll();
  }

  // Dates follow the language. Numbers stay 1,234.5 in both, so they read the same in the field.
  global.SMWLOC = () => (lang === 'es' ? 'es-US' : 'en-US');

  global.SMWi18n = {
    get lang() { return lang || 'en'; },
    get chosen() { return lang !== null; },
    set, tr, add, rule, keep: s => (lang === 'es' ? keep(s) : s), plain, watch, applyAll,
    has: en => dict.has(en), size: () => dict.size,
    made: s => outputs.has(s) // true for Spanish this file produced (used to find missing phrases)
  };
  watch();
  document.documentElement.lang = lang === 'es' ? 'es' : 'en';
})(window);
