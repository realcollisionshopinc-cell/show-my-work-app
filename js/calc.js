/* Show My Work - calculations with steps.
   Works out any formula (built-in or your own), solves for any variable,
   and writes every step so the work can be checked by hand. */
(function (global) {
  'use strict';
  var M = global.SMWMath, U = global.SMWUnits, D = global.SMW_DATA;

  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ---------- Numbers ---------- */
  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function fmt(x, sig) {
    sig = sig || 4;
    if (typeof x !== 'number' || !isFinite(x)) return '—';
    if (x === 0) return '0';
    var ax = Math.abs(x);
    if (ax >= 1e9 || ax < 1e-4) {
      var parts = x.toExponential(sig - 1).split('e');
      var mant = parts[0].replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
      var ex = String(parseInt(parts[1], 10)).split('').map(function (c) { return SUP[c]; }).join('');
      return mant.replace('-', '−') + ' × 10' + ex;
    }
    var s = new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig, useGrouping: true }).format(x);
    return s.replace('-', '−');
  }
  function withUnit(x, unit, sig) {
    return fmt(x, sig) + (unit ? (unit === '%' ? '%' : ' ' + unit) : '');
  }

  // Reads what was typed into a number box. Accepts 1,250  3/8  1 1/2  1-1/2  2.5e3  and simple sums.
  function parseInput(text) {
    var s = String(text == null ? '' : text).trim();
    if (s === '') return null;
    s = s.replace(/,/g, '').replace(/−/g, '-');
    var mixed = /^(-?)(\d+)[\s-]+(\d+)\/(\d+)$/.exec(s);
    if (mixed) {
      var den = parseInt(mixed[4], 10);
      if (den === 0) throw new M.MathError('div0', 'Can\'t divide by zero.');
      var v = parseInt(mixed[2], 10) + parseInt(mixed[3], 10) / den;
      return mixed[1] ? -v : v;
    }
    var node = M.parseExpression(s);
    if (M.vars(node).length) throw new M.MathError('notnum', '"' + text + '" is not a number.');
    return M.evaluate(node, {});
  }

  /* ---------- Turning built-in and own formulas into one shape ---------- */
  function fromBuiltIn(f) {
    if (f.special) return { id: f.id, name: f.name, cat: f.cat, special: f.special, note: f.note, builtIn: true, vars: [] };
    var parsed = M.parse(f.eq);
    var vars = Object.keys(f.vars).map(function (sym) {
      var v = f.vars[sym];
      return { sym: sym, label: v[0], dim: v[1], unit: v[2], def: v.length > 3 ? v[3] : null };
    });
    return { id: f.id, name: f.name, cat: f.cat, eq: f.eq, parsed: parsed, resultSym: M.strip(parsed.lhs).n,
      vars: vars, mode: 'si', note: f.note, builtIn: true };
  }

  // Own formula record: { id, name, cat, eq, vars:[{sym, unit}], result:{sym, unit}, mode }
  function fromOwn(rec) {
    var parsed = M.parse(fullEquation(rec));
    var resultSym = M.strip(parsed.lhs).n;
    var all = [{ sym: resultSym, unit: rec.result.unit || '' }].concat(rec.vars.filter(function (v) { return v.sym && v.sym !== resultSym; }));
    var mode = rec.mode === 'raw' ? 'raw' : 'si';
    var vars = all.map(function (v) {
      var known = unitInfo(v.unit);
      if (mode === 'si' && known) return { sym: v.sym, label: v.label || '', dim: known.dim, unit: known.s, def: null };
      return { sym: v.sym, label: v.label || '', dim: null, unit: (v.unit || '').trim(), def: null };
    });
    var anyUnknown = vars.some(function (v) { return v.dim === null && v.unit !== ''; });
    if (mode === 'si' && anyUnknown) {
      vars = all.map(function (v) { return { sym: v.sym, label: v.label || '', dim: null, unit: (v.unit || '').trim(), def: null }; });
      mode = 'raw';
    }
    return { id: rec.id, name: rec.name, cat: rec.cat || 'mine', eq: fullEquation(rec), parsed: parsed, resultSym: resultSym,
      vars: vars, mode: mode, note: rec.note || '', builtIn: false };
  }
  function unitInfo(text) {
    var t = String(text || '').trim();
    if (t === '') return { dim: 'none', s: '' };
    return U.findUnit(t);
  }
  function fullEquation(rec) {
    var eq = String(rec.eq || '').trim();
    if (eq.indexOf('=') < 0 && rec.result && rec.result.sym) eq = rec.result.sym + ' = ' + eq;
    return eq;
  }

  /* ---------- Working out a formula ---------- */
  // inputs: { sym: { text, unit } }   target: symbol to find   outUnit: unit for the answer
  function compute(f, target, inputs, outUnit, sig) {
    sig = sig || 4;
    target = target || f.resultSym;
    var eq = f.parsed;
    var tVar = varOf(f, target);
    var unitOut = outUnit != null && outUnit !== undefined ? outUnit : tVar.unit;
    if (f.mode === 'raw' || tVar.dim === null) unitOut = tVar.unit;

    // 1. Read the numbers
    var missing = [], vals = {}, shown = {}, convLines = [], errors = [];
    f.vars.forEach(function (v) {
      if (v.sym === target) return;
      var inp = inputs[v.sym] || {};
      var x;
      try { x = parseInput(inp.text); } catch (e) { errors.push(v.sym + ': ' + e.message); return; }
      if (x === null) { missing.push(v.sym); return; }
      var u = f.mode === 'si' && v.dim ? (inp.unit != null ? inp.unit : v.unit) : v.unit;
      if (f.mode === 'si' && v.dim) {
        var si = U.toSI(v.dim, u, x);
        vals[v.sym] = si;
        var siSym = U.siSymbol(v.dim);
        if (u !== siSym && !(v.dim === 'tempdiff' && u === 'Δ°C')) {
          convLines.push(v.sym + ' = ' + withUnit(x, u, sig) + ' = ' + withUnit(si, siSym, sig));
        }
        shown[v.sym] = withUnit(si, siSym, sig);
      } else {
        vals[v.sym] = x;
        shown[v.sym] = withUnit(x, u, sig);
      }
    });
    if (errors.length) return { status: 'error', message: errors.join(' ') };
    if (missing.length) return { status: 'missing', missing: missing };

    // 2. Rearrange or solve
    var steps = [];
    var lhsSym = eq.lhs && M.strip(eq.lhs).t === 'var' ? M.strip(eq.lhs).n : null;
    steps.push({ k: 'Formula', text: eqText(eq) });
    var expr = null, value, numeric = false;
    if (target === lhsSym && M.countVar(eq.rhs, target) === 0) expr = eq.rhs;
    else expr = M.rearrange(eq, target);

    if (convLines.length) steps.push({ k: 'Change to SI units', lines: convLines });

    try {
      if (expr) {
        if (target !== lhsSym) steps.push({ k: 'Rearrange for ' + target, text: target + ' = ' + M.toText(expr) });
        steps.push({ k: 'Put in the numbers', text: target + ' = ' + M.toText(expr, { sub: function (n) { return hasOwn(shown, n) ? shown[n] : null; }, fmtNum: numText }) });
        value = M.evaluate(expr, vals);
      } else {
        numeric = true;
        steps.push({ k: 'Solve for ' + target, text: target + ' appears more than once, so the app finds it by trying values until both sides are equal.' });
        steps.push({ k: 'Put in the numbers', text: eqText(eq, function (n) { return n === target ? target : (hasOwn(shown, n) ? shown[n] : null); }) });
        var g = function (x) {
          var sc = Object.assign({}, vals); sc[target] = x;
          return M.evaluate(eq.lhs, sc) - M.evaluate(eq.rhs, sc);
        };
        value = M.findRoot(g);
        if (value === null) return { status: 'error', message: 'No answer for ' + target + ' works with these numbers. Check the inputs.' };
      }
    } catch (e) {
      return { status: 'error', message: e.message || String(e) };
    }
    if (!isFinite(value)) return { status: 'error', message: 'The answer is not a real number. Check the inputs.' };

    // 3. Answer in the chosen unit
    var siSymT = f.mode === 'si' && tVar.dim ? U.siSymbol(tVar.dim) : tVar.unit;
    steps.push({ k: 'Work it out', text: target + ' = ' + withUnit(value, siSymT, sig) });
    var outValue = value;
    if (f.mode === 'si' && tVar.dim) {
      outValue = U.fromSI(tVar.dim, unitOut, value);
      if (unitOut !== siSymT && !(tVar.dim === 'tempdiff' && unitOut === 'Δ°C')) {
        steps.push({ k: 'Change to ' + (unitOut || 'no unit'), text: withUnit(value, siSymT, sig) + ' = ' + withUnit(outValue, unitOut, sig) });
      }
    }
    if (numeric) {
      var sc2 = Object.assign({}, vals); sc2[target] = value;
      var left = M.evaluate(eq.lhs, sc2), right = M.evaluate(eq.rhs, sc2);
      steps.push({ k: 'Check', text: 'Left side = ' + fmt(left, sig + 2) + ', right side = ' + fmt(right, sig + 2) + '. They match.' });
    }

    var alts = [];
    if (f.mode === 'si' && tVar.dim) {
      var d = U.dim(tVar.dim);
      (d.alts || []).forEach(function (s) {
        if (s !== unitOut && alts.length < 2) alts.push({ value: U.fromSI(tVar.dim, s, value), unit: s });
      });
    } else if (f.mode === 'raw') {
      var known = unitInfo(tVar.unit);
      if (known && known.dim !== 'none' && known.dim !== 'temp') {
        var si = U.toSI(known.dim, known.s, value);
        (U.dim(known.dim).alts || []).forEach(function (s) {
          if (s !== known.s && alts.length < 2) alts.push({ value: U.fromSI(known.dim, s, si), unit: s });
        });
      }
    }

    return {
      status: 'ok', steps: steps, numeric: numeric,
      answer: { sym: target, value: outValue, unit: unitOut, si: value, alts: alts, label: tVar.label }
    };
  }
  function numText(v) { return String(v); }
  function varOf(f, sym) {
    for (var i = 0; i < f.vars.length; i++) if (f.vars[i].sym === sym) return f.vars[i];
    return { sym: sym, label: '', dim: null, unit: '' };
  }
  function eqText(eq, sub) {
    var o = sub ? { sub: sub, fmtNum: numText } : {};
    return (eq.lhs ? M.toText(eq.lhs, o) + ' = ' : '') + M.toText(eq.rhs, o);
  }

  /* ---------- Checking a formula you made ---------- */
  // rec: { name, eq, vars:[{sym, unit}], result:{sym, unit} }
  // Returns { errors:[], warnings:[], notes:[], ok, scaleDiffers, dimsOk, allKnown, missingVars:[] }
  function checkOwn(rec) {
    var out = { errors: [], warnings: [], notes: [], ok: false, scaleDiffers: false, dimsOk: null, allKnown: false, missingVars: [] };
    if (!String(rec.name || '').trim()) out.errors.push('Give it a name.');
    var eqStr = String(rec.eq || '').trim();
    if (!eqStr) { out.errors.push('Type the equation, like P = V × I.'); return out; }
    var parsed;
    try { parsed = M.parse(fullEquation(rec)); } catch (e) { out.errors.push(e.message); return out; }
    if (!parsed.lhs) { out.errors.push('Add the result name, or start the equation with it, like P = V × I.'); return out; }
    var lhs = M.strip(parsed.lhs);
    if (lhs.t !== 'var') { out.errors.push('Start the equation with the result on its own, like P = V × I.'); return out; }
    var resultSym = lhs.n;
    var resSym = String((rec.result && rec.result.sym) || '').trim();
    if (resSym && resSym !== resultSym) out.errors.push('The equation starts with "' + resultSym + ' =", but the result is named ' + resSym + '. Make them the same.');
    if (M.FUNCTIONS.indexOf(resultSym.toLowerCase()) >= 0) out.errors.push('"' + resultSym + '" is a math word. Pick another name.');

    var used = M.vars(parsed.rhs);
    if (used.indexOf(resultSym) >= 0) out.errors.push(resultSym + ' is on both sides of the equation.');
    var listed = (rec.vars || []).map(function (v) { return String(v.sym || '').trim(); }).filter(Boolean);
    var seen = {};
    listed.forEach(function (s) {
      if (seen[s]) out.errors.push('There are two variables named ' + s + '.');
      seen[s] = true;
      if (s === resultSym) out.errors.push(s + ' is the result, so it can\'t also be a variable.');
      if (M.FUNCTIONS.indexOf(s.toLowerCase()) >= 0) out.errors.push('"' + s + '" is a math word. Pick another name.');
      if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(s)) out.errors.push('Variable "' + s + '" can only have letters, numbers and _ (no spaces).');
    });
    used.forEach(function (s) {
      if (listed.indexOf(s) < 0) { out.missingVars.push(s); }
    });
    if (out.missingVars.length) out.errors.push(listWords(out.missingVars) + (out.missingVars.length > 1 ? ' are' : ' is') + ' in the equation but not in your variables. Add ' + (out.missingVars.length > 1 ? 'them' : 'it') + ', or fix the spelling.');
    var unused = listed.filter(function (s) { return used.indexOf(s) < 0 && s !== resultSym; });
    if (unused.length) out.warnings.push(listWords(unused) + (unused.length > 1 ? ' are' : ' is') + ' in your variables but not used in the equation.');
    if (out.errors.length) return out;

    // Divide by zero: try three sets of sample numbers
    var div0 = 0, lastMsg = '';
    for (var k = 0; k < 3; k++) {
      var sc = {};
      used.forEach(function (s, i) { sc[s] = 1.37 + k * 2.11 + i * 0.73; });
      try { M.evaluate(parsed.rhs, sc); } catch (e) { if (e.code === 'div0') { div0++; lastMsg = e.message; } }
    }
    if (div0 === 3) { out.errors.push(lastMsg + ' It always divides by zero. Check the equation.'); return out; }

    // Units
    var unitsBySym = {};
    (rec.vars || []).forEach(function (v) { unitsBySym[String(v.sym).trim()] = v.unit; });
    var resUnit = (rec.result && rec.result.unit) || '';
    var unknown = [];
    var dimScope = {}, info = {};
    used.forEach(function (s) {
      var u = unitInfo(unitsBySym[s]);
      if (!u) unknown.push(unitsBySym[s]);
      else { info[s] = u; dimScope[s] = U.dim(u.dim).d; }
    });
    var resInfo = unitInfo(resUnit);
    if (!resInfo) unknown.push(resUnit);
    if (unknown.length) {
      out.notes.push('I don\'t know the unit' + (unknown.length > 1 ? 's ' : ' ') + listWords(unknown.map(function (u) { return '"' + u + '"'; })) +
        ', so ' + (unknown.length > 1 ? 'they are' : 'it is') + ' only a label. Numbers are used exactly as you type them.');
    } else {
      out.allKnown = true;
      try {
        var rd = M.evalDims(parsed.rhs, dimScope).d;
        var want = U.dim(resInfo.dim).d;
        out.dimsOk = M.dimEq(rd, want);
        if (!out.dimsOk) {
          out.warnings.push('The units don\'t match: the right side works out to ' + dimWords(rd) + ', but ' + (resUnit || 'no unit') + ' is ' + U.dim(resInfo.dim).name.toLowerCase() + '. Numbers will be used exactly as you type them.');
        }
      } catch (e) {
        out.dimsOk = false;
        out.warnings.push(e.message + ' Numbers will be used exactly as you type them.');
      }
      if (out.dimsOk) {
        // Does the answer change if units are changed to SI first? (equations with built-in factors like ÷ 5252)
        var raw = {}, si = {};
        used.forEach(function (s, i) {
          raw[s] = 1.37 + i * 0.73;
          si[s] = U.toSI(info[s].dim, info[s].s, raw[s]);
        });
        try {
          var a = M.evaluate(parsed.rhs, raw);
          var b = U.fromSI(resInfo.dim, resInfo.s, M.evaluate(parsed.rhs, si));
          if (Math.abs(a - b) > 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-300)) out.scaleDiffers = true;
        } catch (e) { /* checked above */ }
      }
    }
    out.ok = out.errors.length === 0;
    return out;
  }
  function listWords(arr) {
    if (arr.length <= 1) return arr.join('');
    return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
  }
  function dimWords(d) {
    var ids = Object.keys(D.dims);
    for (var i = 0; i < ids.length; i++) {
      if (ids[i] === 'wire') continue;
      if (M.dimEq(D.dims[ids[i]].d, d)) return D.dims[ids[i]].name.toLowerCase() + ' (' + D.dims[ids[i]].units[0].s + ')';
    }
    return 'a mix of units';
  }

  /* ---------- Unit converter with steps ---------- */
  function convertSteps(dimId, from, to, x, sig) {
    sig = sig || 4;
    var y = U.convert(dimId, from, to, x);
    var steps = [];
    if (dimId === 'wire') {
      var dM = U.toSI('wire', from, x);
      if (from === 'AWG') steps.push('Diameter = 0.127 mm × 92^((36 − n) ÷ 39) = ' + fmt(dM * 1000, sig) + ' mm (n = ' + x + ')');
      else steps.push(withUnit(x, from, sig) + ' → diameter ' + fmt(dM * 1000, sig) + ' mm');
      if (to === 'AWG') steps.push('n = 36 − 39 × log₉₂(d ÷ 0.127 mm) = ' + fmt(y, sig) + ', nearest standard size ' + U.nearestAwg(y) + ' AWG');
      else if (to === 'mm²') steps.push('Area = π × d² ÷ 4 = ' + withUnit(y, to, sig));
      else if (to === 'kcmil') steps.push('Area = d(mils)² ÷ 1000 = ' + withUnit(y, to, sig));
      else steps.push('= ' + withUnit(y, to, sig));
      return { value: y, steps: steps };
    }
    var uf = U.unit(dimId, from), ut = U.unit(dimId, to);
    if (uf.o || ut.o) {
      var k = U.toSI(dimId, from, x);
      if (from !== 'K') steps.push(withUnit(x, from, sig) + ' = ' + formulaToK(from, x, sig) + ' = ' + fmt(k, sig + 2) + ' K');
      if (to !== 'K') steps.push(fmt(k, sig + 2) + ' K = ' + formulaFromK(to, k, sig) + ' = ' + withUnit(y, to, sig));
      else steps.push('= ' + withUnit(y, to, sig));
    } else {
      var factor = uf.f / ut.f;
      steps.push('1 ' + from + ' = ' + fmt(factor, 7) + ' ' + to);
      steps.push(withUnit(x, from, sig) + ' × ' + fmt(factor, 7) + ' = ' + withUnit(y, to, sig));
    }
    return { value: y, steps: steps };
  }
  function formulaToK(u, x, sig) {
    if (u === '°C') return fmt(x, sig + 2) + ' + 273.15';
    if (u === '°F') return '(' + fmt(x, sig + 2) + ' + 459.67) × 5/9';
    if (u === '°R') return fmt(x, sig + 2) + ' × 5/9';
    return fmt(x, sig);
  }
  function formulaFromK(u, k, sig) {
    if (u === '°C') return fmt(k, sig + 2) + ' − 273.15';
    if (u === '°F') return fmt(k, sig + 2) + ' × 9/5 − 459.67';
    if (u === '°R') return fmt(k, sig + 2) + ' × 9/5';
    return fmt(k, sig);
  }

  /* ---------- Resistor color code ---------- */
  function resistor(b1, b2, mult, tol) {
    var C = D.resistorColors;
    var v = (C[b1].digit * 10 + C[b2].digit) * C[mult].mult;
    v = parseFloat(v.toPrecision(12));
    var unit = 'Ω', shown = v;
    if (v >= 1e6) { shown = v / 1e6; unit = 'MΩ'; } else if (v >= 1e3) { shown = v / 1e3; unit = 'kΩ'; }
    return { ohms: v, text: parseFloat(shown.toPrecision(6)) + ' ' + unit, tol: C[tol].tol,
      steps: ['Digits: ' + C[b1].c + ' = ' + C[b1].digit + ', ' + C[b2].c + ' = ' + C[b2].digit + ' → ' + (C[b1].digit * 10 + C[b2].digit),
        'Multiplier: ' + C[mult].c + ' = × ' + C[mult].mult,
        (C[b1].digit * 10 + C[b2].digit) + ' × ' + C[mult].mult + ' = ' + v + ' Ω',
        'Tolerance: ' + C[tol].c + ' = ±' + C[tol].tol + '%'] };
  }

  global.SMWCalc = {
    fmt: fmt, withUnit: withUnit, parseInput: parseInput,
    fromBuiltIn: fromBuiltIn, fromOwn: fromOwn, fullEquation: fullEquation,
    compute: compute, checkOwn: checkOwn, convertSteps: convertSteps, resistor: resistor, unitInfo: unitInfo
  };
})(typeof window !== 'undefined' ? window : globalThis);
