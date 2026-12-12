/* Show My Work - units.
   Every quantity type ("dim") has a list of units. Each unit has a factor to the
   SI unit (and an offset for temperatures). Wire gauge is special (not linear). */
(function (global) {
  'use strict';
  var D = global.SMW_DATA;

  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function dim(id) { return D.dims[id] || null; }

  function unit(dimId, sym) {
    var d = dim(dimId);
    if (!d) return null;
    for (var i = 0; i < d.units.length; i++) if (d.units[i].s === sym) return d.units[i];
    return null;
  }

  // To SI. Linear: x*f + o (o is used only for temperatures)
  function toSI(dimId, sym, x) {
    if (dimId === 'wire') return wireToDiameter(sym, x);
    var u = unit(dimId, sym);
    if (!u) throw new Error('Unknown unit ' + sym);
    return x * u.f + (u.o || 0);
  }
  function fromSI(dimId, sym, x) {
    if (dimId === 'wire') return wireFromDiameter(sym, x);
    var u = unit(dimId, sym);
    if (!u) throw new Error('Unknown unit ' + sym);
    return (x - (u.o || 0)) / u.f;
  }
  function convert(dimId, fromSym, toSym, x) {
    return fromSI(dimId, toSym, toSI(dimId, fromSym, x));
  }

  /* ---- Wire gauge ----
     AWG diameter: d = 0.127 mm × 92^((36 − n) / 39)  (ASTM B258)
     Sizes 1/0, 2/0, 3/0, 4/0 are n = 0, −1, −2, −3. */
  function awgNumber(label) {
    var s = String(label).trim();
    var m = /^([1-4])\/0$/.exec(s);
    if (m) return 1 - parseInt(m[1], 10);
    if (/^0{1,4}$/.test(s)) return 1 - s.length;
    var n = parseFloat(s);
    if (!isFinite(n)) throw new Error('Not a wire size: ' + label);
    return n;
  }
  function awgLabel(n) {
    if (n <= 0) return (1 - n) + '/0';
    return String(n);
  }
  function awgDiameterM(n) { return 0.127e-3 * Math.pow(92, (36 - n) / 39); }
  function awgFromDiameterM(d) { return 36 - 39 * Math.log(d / 0.127e-3) / Math.log(92); }

  function wireToDiameter(sym, x) {
    switch (sym) {
      case 'AWG': return awgDiameterM(typeof x === 'number' ? x : awgNumber(x));
      case 'mm²': return Math.sqrt(4 * x * 1e-6 / Math.PI);
      case 'kcmil': return Math.sqrt(x * 1000) * 25.4e-6; // circular mils: area = d(mils)²
      case 'mm dia': return x * 1e-3;
      case 'in dia': return x * 0.0254;
    }
    throw new Error('Unknown wire unit ' + sym);
  }
  function wireFromDiameter(sym, d) {
    switch (sym) {
      case 'AWG': return awgFromDiameterM(d);
      case 'mm²': return Math.PI * d * d / 4 * 1e6;
      case 'kcmil': { var mils = d / 25.4e-6; return mils * mils / 1000; }
      case 'mm dia': return d * 1e3;
      case 'in dia': return d / 0.0254;
    }
    throw new Error('Unknown wire unit ' + sym);
  }
  function nearestAwg(n) {
    // Standard sizes run 40 .. 4/0 (n = -3)
    var r = Math.round(n);
    if (r < -3) r = -3;
    if (r > 40) r = 40;
    return awgLabel(r);
  }

  /* ---- Finding a unit from typed text (for "Make my own") ---- */
  var index = null;
  function buildIndex() {
    index = { exact: Object.create(null), lower: Object.create(null) };
    Object.keys(D.dims).forEach(function (dimId) {
      if (dimId === 'wire' || dimId === 'temp') return;
      D.dims[dimId].units.forEach(function (u) {
        var names = [u.s].concat(u.a || []);
        names.forEach(function (n) {
          if (!(n in index.exact)) index.exact[n] = { dim: dimId, s: u.s };
          var l = n.toLowerCase();
          if (!(l in index.lower)) index.lower[l] = { dim: dimId, s: u.s };
        });
      });
    });
    // Absolute temperatures (so T2 − T1 in °C works)
    D.dims.temp.units.forEach(function (u) {
      [u.s].concat(u.a || []).forEach(function (n) {
        index.exact[n] = { dim: 'temp', s: u.s };
        index.lower[n.toLowerCase()] = { dim: 'temp', s: u.s };
      });
    });
  }
  function findUnit(text) {
    if (!index) buildIndex();
    var t = String(text || '').trim();
    if (!t) return null;
    if (t in index.exact) return index.exact[t];
    var l = t.toLowerCase().replace(/\s+/g, ' ');
    if (l in index.lower) return index.lower[l];
    var l2 = l.replace(/\*/g, '·').replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\^4/g, '⁴');
    if (l2 in index.lower) return index.lower[l2];
    return null;
  }

  global.SMWUnits = {
    dim: dim, unit: unit, toSI: toSI, fromSI: fromSI, convert: convert,
    awgNumber: awgNumber, awgLabel: awgLabel, nearestAwg: nearestAwg,
    findUnit: findUnit,
    siSymbol: function (dimId) { var d = dim(dimId); return d ? d.units[0].s : ''; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
