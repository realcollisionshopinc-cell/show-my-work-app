/* Show My Work - photos.
   Pictures are made smaller on the phone (longest side 1600 px) and kept in the
   browser's database on this device. Lines and labels are kept separately, so
   they can always be edited and the original photo is never changed. */
(function (global) {
  'use strict';
  const DB = 'showmywork', STORE = 'blobs';
  const MAX = 1600, THUMB = 360;
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(d => new Promise((res, rej) => {
      const t = d.transaction(STORE, mode);
      const out = fn(t.objectStore(STORE));
      t.oncomplete = () => res(out && out.result !== undefined ? out.result : undefined);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error('Not saved'));
    }));
  }
  const put = (k, v) => tx('readwrite', s => s.put(v, k));
  const get = k => tx('readonly', s => s.get(k));
  const del = k => tx('readwrite', s => s.delete(k));

  function loadImage(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('This picture could not be opened.'));
      img.src = src;
    });
  }
  function shrink(img, max, quality) {
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return new Promise(res => c.toBlob(b => res({ blob: b, w, h }), 'image/jpeg', quality));
  }

  // Saves a picked file. Returns { w, h } of the saved picture.
  async function save(id, file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const big = await shrink(img, MAX, 0.82);
      const small = await shrink(img, THUMB, 0.75);
      await put('p:' + id, big.blob);
      await put('t:' + id, small.blob);
      return { w: big.w, h: big.h };
    } finally { URL.revokeObjectURL(url); }
  }
  async function remove(id) {
    forget(id);
    await del('p:' + id); await del('t:' + id);
  }

  const urls = new Map();
  async function url(id, thumb) {
    const key = (thumb ? 't:' : 'p:') + id;
    if (urls.has(key)) return urls.get(key);
    const blob = await get(key);
    if (!blob) return null;
    const u = URL.createObjectURL(blob);
    urls.set(key, u);
    return u;
  }
  function forget(id) {
    ['p:', 't:'].forEach(p => { const k = p + id; if (urls.has(k)) { URL.revokeObjectURL(urls.get(k)); urls.delete(k); } });
  }

  // Fill every <img data-photo="id"> on the page.
  function fill(root) {
    (root || document).querySelectorAll('img[data-photo]').forEach(el => {
      if (el.dataset.loaded) return;
      el.dataset.loaded = '1';
      url(el.dataset.photo, el.dataset.thumb === '1').then(u => { if (u) el.src = u; else el.alt = 'Picture missing'; })
        .catch(() => { el.alt = 'Picture missing'; });
    });
  }

  /* ---------- Measuring ---------- */
  function lineLen(l) { return Math.hypot(l.x2 - l.x1, l.y2 - l.y1); }
  // Length of a line in the scale's unit, or null when no scale is set.
  function measure(meta, l) {
    const s = meta.scale;
    if (!s) return null;
    const ref = meta.lines.find(x => x.id === s.lineId);
    if (!ref || lineLen(ref) === 0) return null;
    return lineLen(l) / lineLen(ref) * s.value;
  }
  function distToSeg(px, py, l) {
    const dx = l.x2 - l.x1, dy = l.y2 - l.y1;
    const len2 = dx * dx + dy * dy;
    let t = len2 ? ((px - l.x1) * dx + (py - l.y1) * dy) / len2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (l.x1 + t * dx), py - (l.y1 + t * dy));
  }

  // Draws the picture with its lines. ctx is sized to the picture (w × h). fmt formats numbers.
  function draw(ctx, img, meta, opts) {
    opts = opts || {};
    const w = meta.w, h = meta.h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const k = Math.max(w, h) / 800; // keeps lines and text readable at any size
    const lines = meta.lines.slice();
    if (opts.preview) lines.push(opts.preview);
    lines.forEach(l => {
      const sel = l.id && l.id === opts.selected;
      const isRef = meta.scale && meta.scale.lineId === l.id;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(20,30,28,.85)'; ctx.lineWidth = 7 * k;
      seg(ctx, l, k); ctx.stroke();
      ctx.strokeStyle = sel ? '#f2c14e' : isRef ? '#8fc4b2' : '#ffffff'; ctx.lineWidth = 3.5 * k;
      seg(ctx, l, k); ctx.stroke();
      const m = measure(meta, l);
      const parts = [];
      if (l.label) parts.push(l.label);
      if (m !== null && opts.fmt) parts.push(opts.fmt(m) + ' ' + meta.scale.unit);
      if (isRef) parts.push(global.SMWi18n ? global.SMWi18n.tr('(scale)') : '(scale)');
      if (parts.length) {
        const text = parts.join(' · ');
        ctx.font = '700 ' + Math.round(18 * k) + 'px system-ui, sans-serif';
        const tw = ctx.measureText(text).width, th = 26 * k;
        const cx = (l.x1 + l.x2) / 2, cy = (l.y1 + l.y2) / 2;
        let bx = cx - tw / 2 - 8 * k, by = cy - th - 10 * k;
        const pad = 12 * k;
        bx = Math.max(pad, Math.min(w - tw - 16 * k - pad, bx)); by = Math.max(pad, by);
        ctx.fillStyle = 'rgba(20,30,28,.85)';
        roundRect(ctx, bx, by, tw + 16 * k, th, 6 * k); ctx.fill();
        ctx.fillStyle = sel ? '#f2c14e' : '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + 8 * k, by + th / 2);
      }
    });
  }
  function seg(ctx, l, k) {
    // line with small end ticks (dimension style)
    const a = Math.atan2(l.y2 - l.y1, l.x2 - l.x1) + Math.PI / 2, t = 9 * k;
    const ox = Math.cos(a) * t, oy = Math.sin(a) * t;
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2);
    ctx.moveTo(l.x1 - ox, l.y1 - oy); ctx.lineTo(l.x1 + ox, l.y1 + oy);
    ctx.moveTo(l.x2 - ox, l.y2 - oy); ctx.lineTo(l.x2 + ox, l.y2 + oy);
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  global.SMWPhotos = { save, remove, url, fill, loadImage, draw, measure, distToSeg, lineLen, get, put, del };
})(window);
