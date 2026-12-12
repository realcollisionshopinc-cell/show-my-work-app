/* Show My Work - a small PDF writer. No library, works offline.
   Each page is a JPEG picture of the finished page, so every symbol (δ, σ, ², √, Ω) prints exactly as on screen. */
(function (global) {
  'use strict';
  const enc = s => new TextEncoder().encode(s);
  // Text for the PDF's info box (title, author), as UTF-16 so any letter works.
  function pdfString(s) {
    let hex = 'FEFF';
    for (const ch of String(s || '')) {
      const cp = ch.codePointAt(0);
      if (cp > 0xffff) { const v = cp - 0x10000; hex += (0xd800 + (v >> 10)).toString(16).padStart(4, '0') + (0xdc00 + (v & 0x3ff)).toString(16).padStart(4, '0'); }
      else hex += cp.toString(16).padStart(4, '0');
    }
    return '<' + hex.toUpperCase() + '>';
  }
  function pdfDate(d) {
    const p = n => String(n).padStart(2, '0');
    return '(D:' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + ')';
  }
  /* pages: [{ jpeg: Uint8Array, w, h }]  (w, h = picture size in pixels)
     opts: { pageW, pageH (points, 72 per inch), title, author, date } */
  function build(pages, opts) {
    const W = opts.pageW || 612, Hh = opts.pageH || 792;
    const chunks = []; let len = 0; const offsets = [];
    const push = b => { if (typeof b === 'string') b = enc(b); chunks.push(b); len += b.length; };
    const n = pages.length;
    // object numbers: 1 catalog, 2 pages, 3 info, then 3 per page (page, contents, image)
    const pageObj = i => 4 + i * 3;
    const obj = (num, body) => { offsets[num] = len; push(num + ' 0 obj\n'); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push('<< /Type /Pages /Count ' + n + ' /Kids [' + pages.map((_, i) => pageObj(i) + ' 0 R').join(' ') + '] >>'));
    obj(3, () => push('<< /Title ' + pdfString(opts.title) + ' /Author ' + pdfString(opts.author) + ' /Creator ' + pdfString('Show My Work') + ' /CreationDate ' + pdfDate(opts.date || new Date()) + ' >>'));
    pages.forEach((p, i) => {
      const po = pageObj(i), co = po + 1, io = po + 2;
      obj(po, () => push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + Hh + '] /Resources << /XObject << /Im' + i + ' ' + io + ' 0 R >> >> /Contents ' + co + ' 0 R >>'));
      const content = 'q ' + W + ' 0 0 ' + Hh + ' 0 0 cm /Im' + i + ' Do Q';
      obj(co, () => { push('<< /Length ' + content.length + ' >>\nstream\n'); push(content); push('\nendstream'); });
      obj(io, () => {
        push('<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.jpeg.length + ' >>\nstream\n');
        push(p.jpeg); push('\nendstream');
      });
    });
    const count = 4 + n * 3;
    const xref = len;
    let x = 'xref\n0 ' + count + '\n0000000000 65535 f \n';
    for (let k = 1; k < count; k++) x += String(offsets[k]).padStart(10, '0') + ' 00000 n \n';
    push(x);
    push('trailer\n<< /Size ' + count + ' /Root 1 0 R /Info 3 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    const out = new Uint8Array(len); let o = 0;
    chunks.forEach(c => { out.set(c, o); o += c.length; });
    return out;
  }
  global.SMWPdf = { build, pdfString };
})(typeof window !== 'undefined' ? window : globalThis);
