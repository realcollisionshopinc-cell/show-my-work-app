/* Show My Work - math parser.
   Reads typed equations into a tree and works them out.
   It NEVER runs typed text as code: there is no eval and no Function().
   Supports + - × ÷ ^ ( ), sqrt sin cos tan asin acos atan ln log exp abs, pi.
   Angles for sin, cos and tan are in degrees. */
(function (global) {
  'use strict';

  var DEG = Math.PI / 180;
  var FUNCS = Object.freeze({
    sqrt: { f: Math.sqrt, inv: function (y) { return { t: 'op', op: '^', a: y, b: num(2) }; } },
    sin: { f: function (x) { return cleanTrig(Math.sin(x * DEG)); }, inv: function (y) { return fn('asin', y); } },
    cos: { f: function (x) { return cleanTrig(Math.cos(x * DEG)); }, inv: function (y) { return fn('acos', y); } },
    tan: { f: function (x) { return cleanTrig(Math.tan(x * DEG)); }, inv: function (y) { return fn('atan', y); } },
    asin: { f: function (x) { return Math.asin(x) / DEG; }, inv: function (y) { return fn('sin', y); } },
    acos: { f: function (x) { return Math.acos(x) / DEG; }, inv: function (y) { return fn('cos', y); } },
    atan: { f: function (x) { return Math.atan(x) / DEG; }, inv: function (y) { return fn('tan', y); } },
    ln: { f: Math.log, inv: function (y) { return fn('exp', y); } },
    log: { f: Math.log10, inv: function (y) { return { t: 'op', op: '^', a: num(10), b: y }; } },
    exp: { f: Math.exp, inv: function (y) { return fn('ln', y); } },
    abs: { f: Math.abs, inv: null }
  });
  var CONSTS = Object.freeze({ pi: Math.PI, 'π': Math.PI });

  function cleanTrig(v) { return Math.abs(v) < 1e-15 ? 0 : v; }
  function num(v) { return { t: 'num', v: v }; }
  function fn(name, a) { return { t: 'fn', f: name, a: a }; }

  function MathError(code, message, extra) {
    this.code = code; this.message = message; this.extra = extra || {};
  }

  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ---------- Tokenizer ---------- */
  var SUPERS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  var IDENT_START = /[\p{L}_]/u;
  var IDENT_PART = /[\p{L}\p{N}_]/u;

  function tokenize(src) {
    var s = String(src);
    var toks = [];
    var i = 0;
    while (i < s.length) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        var m = /^(\d+\.?\d*|\.\d+)([eE][+\-]?\d+)?/.exec(s.slice(i));
        if (!m) throw new MathError('syntax', 'There is a stray dot near "' + s.slice(i, i + 4) + '".');
        toks.push({ k: 'num', v: parseFloat(m[0]), p: i });
        i += m[0].length; continue;
      }
      if (hasOwn(SUPERS, c)) {
        var digits = '';
        while (i < s.length && hasOwn(SUPERS, s[i])) { digits += SUPERS[s[i]]; i++; }
        toks.push({ k: 'op', v: '^', p: i }); toks.push({ k: 'num', v: parseInt(digits, 10), p: i });
        continue;
      }
      if (IDENT_START.test(c) && c !== '×' && c !== '÷') {
        var j = i + 1;
        while (j < s.length && IDENT_PART.test(s[j]) && !hasOwn(SUPERS, s[j])) j++;
        toks.push({ k: 'id', v: s.slice(i, j), p: i });
        i = j; continue;
      }
      var map = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '×': '*', '·': '*', '⋅': '*', '/': '/', '÷': '/', '^': '^', '(': '(', ')': ')', '[': '(', ']': ')', '=': '=' };
      if (hasOwn(map, c)) { toks.push({ k: 'op', v: map[c], p: i }); i++; continue; }
      throw new MathError('char', 'I can\'t use the sign "' + c + '". Use only + - × ÷ ^ ( ) and numbers.', { ch: c });
    }
    return toks;
  }

  /* ---------- Parser (recursive descent) ---------- */
  function parse(src) {
    var toks = tokenize(src);
    var pos = 0;
    function peek() { return toks[pos]; }
    function isOp(t, v) { return t && t.k === 'op' && t.v === v; }
    function next() { return toks[pos++]; }

    function parseExpr() {
      var node = parseTerm();
      while (isOp(peek(), '+') || isOp(peek(), '-')) {
        var op = next().v;
        node = { t: 'op', op: op, a: node, b: parseTerm() };
      }
      return node;
    }
    function startsFactor(t) {
      return t && (t.k === 'num' || t.k === 'id' || isOp(t, '('));
    }
    function parseTerm() {
      var node = parseUnary();
      for (;;) {
        var t = peek();
        if (isOp(t, '*') || isOp(t, '/')) {
          var op = next().v;
          node = { t: 'op', op: op, a: node, b: parseUnary() };
        } else if (startsFactor(t) && implicitOk(node, t)) {
          node = { t: 'op', op: '*', a: node, b: parseUnary(), implicit: true };
        } else break;
      }
      return node;
    }
    // Implicit multiply only after a number or a closing bracket, e.g. 2π, 2(x+1), (a)(b)
    function implicitOk(left, t) {
      var prev = toks[pos - 1];
      if (!prev) return false;
      if (prev.k === 'num') return t.k === 'id' || isOp(t, '(');
      if (isOp(prev, ')')) return t.k === 'id' || isOp(t, '(') || t.k === 'num';
      return false;
    }
    function parseUnary() {
      if (isOp(peek(), '-')) { next(); return { t: 'neg', a: parseUnary() }; }
      if (isOp(peek(), '+')) { next(); return parseUnary(); }
      return parsePower();
    }
    function parsePower() {
      var base = parsePrimary();
      if (isOp(peek(), '^')) {
        next();
        return { t: 'op', op: '^', a: base, b: parseUnary() };
      }
      return base;
    }
    function parsePrimary() {
      var t = next();
      if (!t) throw new MathError('end', 'The equation ends too early. Something is missing at the end.');
      if (t.k === 'num') return num(t.v);
      if (t.k === 'id') {
        var name = t.v;
        if (hasOwn(FUNCS, name.toLowerCase()) && isOp(peek(), '(')) {
          next();
          var arg = parseExpr();
          if (!isOp(next(), ')')) throw new MathError('bracket', 'A bracket is missing after ' + name + '(.');
          return fn(name.toLowerCase(), arg);
        }
        if (hasOwn(CONSTS, name) || name === 'PI' || name === 'Pi') return { t: 'const', n: 'π', v: Math.PI };
        return { t: 'var', n: name };
      }
      if (isOp(t, '(')) {
        var inner = parseExpr();
        if (!isOp(next(), ')')) throw new MathError('bracket', 'A closing bracket ")" is missing.');
        return { t: 'group', a: inner };
      }
      if (isOp(t, ')')) throw new MathError('bracket', 'There is an extra closing bracket ")".');
      throw new MathError('syntax', 'Something is off near "' + t.v + '". Check the signs.');
    }

    if (!toks.length) throw new MathError('empty', 'The equation is empty.');
    var left = parseExpr();
    var result;
    if (isOp(peek(), '=')) {
      next();
      var right = parseExpr();
      result = { lhs: left, rhs: right };
    } else {
      result = { lhs: null, rhs: left };
    }
    if (pos < toks.length) {
      var extra = toks[pos];
      if (isOp(extra, '=')) throw new MathError('equals', 'Use only one = sign.');
      if (isOp(extra, ')')) throw new MathError('bracket', 'There is an extra closing bracket ")".');
      throw new MathError('syntax', 'Something is off near "' + extra.v + '". Check the signs.');
    }
    return result;
  }

  function parseExpression(src) {
    var r = parse(src);
    if (r.lhs) throw new MathError('equals', 'Type only a number or sum here, without "=".');
    return r.rhs;
  }

  /* ---------- Walkers ---------- */
  function strip(node) { while (node && node.t === 'group') node = node.a; return node; }

  function vars(node, out) {
    out = out || [];
    (function walk(n) {
      if (!n) return;
      if (n.t === 'var') { if (out.indexOf(n.n) < 0) out.push(n.n); return; }
      if (n.a) walk(n.a);
      if (n.b) walk(n.b);
    })(node);
    return out;
  }
  function countVar(node, name) {
    var c = 0;
    (function walk(n) {
      if (!n) return;
      if (n.t === 'var' && n.n === name) c++;
      if (n.a) walk(n.a);
      if (n.b) walk(n.b);
    })(node);
    return c;
  }

  // scope: plain object of name -> number. Uses own properties only.
  function evaluate(node, scope) {
    switch (node.t) {
      case 'num': return node.v;
      case 'const': return node.v;
      case 'group': return evaluate(node.a, scope);
      case 'var':
        if (!scope || !hasOwn(scope, node.n) || typeof scope[node.n] !== 'number' || !isFinite(scope[node.n])) {
          throw new MathError('novalue', 'There is no number for ' + node.n + '.', { name: node.n });
        }
        return scope[node.n];
      case 'neg': return -evaluate(node.a, scope);
      case 'fn': {
        var x = evaluate(node.a, scope);
        var v = FUNCS[node.f].f(x);
        if (!isFinite(v)) {
          if (node.f === 'sqrt') throw new MathError('domain', 'Can\'t take the square root of a negative number.');
          if (node.f === 'ln' || node.f === 'log') throw new MathError('domain', 'Can\'t take ' + node.f + ' of zero or a negative number.');
          throw new MathError('domain', node.f + ' can\'t use that number.');
        }
        return v;
      }
      case 'op': {
        var a = evaluate(node.a, scope), b = evaluate(node.b, scope);
        switch (node.op) {
          case '+': return a + b;
          case '-': return a - b;
          case '*': return a * b;
          case '/':
            if (b === 0) throw new MathError('div0', 'This divides by zero: ' + toText(node.b) + ' is 0.', { node: node.b });
            return a / b;
          case '^': {
            var p = Math.pow(a, b);
            if (!isFinite(p)) throw new MathError('domain', 'This power can\'t be worked out (' + toText(node) + ').');
            return p;
          }
        }
      }
    }
    throw new MathError('internal', 'Unknown part in the equation.');
  }

  /* ---------- Dimensions ----------
     dims are arrays [mass, length, time, temperature, current] */
  function dimEq(a, b) { for (var i = 0; i < 5; i++) if (Math.abs(a[i] - b[i]) > 1e-9) return false; return true; }
  function dimZero(a) { return dimEq(a, [0, 0, 0, 0, 0]); }
  function evalDims(node, dimScope) {
    switch (node.t) {
      case 'num': case 'const': return { d: [0, 0, 0, 0, 0], v: node.v };
      case 'group': return evalDims(node.a, dimScope);
      case 'var': return { d: (dimScope[node.n] || [0, 0, 0, 0, 0]).slice(), v: null };
      case 'neg': return evalDims(node.a, dimScope);
      case 'fn': {
        var x = evalDims(node.a, dimScope);
        if (node.f === 'sqrt') return { d: x.d.map(function (k) { return k / 2; }), v: null };
        if (node.f === 'abs') return x;
        if (!dimZero(x.d)) throw new MathError('units', node.f + '( ) needs a plain number inside, but it gets a value with units.');
        return { d: [0, 0, 0, 0, 0], v: null };
      }
      case 'op': {
        var a = evalDims(node.a, dimScope), b = evalDims(node.b, dimScope);
        if (node.op === '+' || node.op === '-') {
          if (!dimEq(a.d, b.d)) throw new MathError('units', 'You add or subtract things with different units in "' + toText(node) + '".');
          return { d: a.d, v: null };
        }
        if (node.op === '*') return { d: a.d.map(function (k, i) { return k + b.d[i]; }), v: null };
        if (node.op === '/') return { d: a.d.map(function (k, i) { return k - b.d[i]; }), v: null };
        if (node.op === '^') {
          if (!dimZero(b.d)) throw new MathError('units', 'A power can\'t have units in "' + toText(node) + '".');
          if (dimZero(a.d)) return { d: a.d, v: null };
          var ex = constValue(node.b);
          if (ex === null) throw new MathError('units', 'Only a fixed number can be the power of a value with units ("' + toText(node) + '").');
          return { d: a.d.map(function (k) { return k * ex; }), v: null };
        }
      }
    }
    return { d: [0, 0, 0, 0, 0], v: null };
  }
  function constValue(node) {
    try { if (vars(node).length === 0) return evaluate(node, {}); } catch (e) { /* not constant */ }
    return null;
  }

  /* ---------- Rearranging for a variable ---------- */
  // Returns an expression tree for `target`, or null if it can't be done by rearranging.
  function rearrange(eq, target) {
    var lhs = eq.lhs, rhs = eq.rhs;
    var inL = countVar(lhs, target), inR = countVar(rhs, target);
    if (inL + inR !== 1) return null;
    var side = inL ? lhs : rhs;
    var other = inL ? rhs : lhs;
    for (var guard = 0; guard < 200; guard++) {
      side = strip(side);
      if (side.t === 'var' && side.n === target) return other;
      if (side.t === 'neg') { other = { t: 'neg', a: wrap(other) }; side = side.a; continue; }
      if (side.t === 'fn') {
        var inv = FUNCS[side.f].inv;
        if (!inv) return null;
        other = inv(wrap(other)); side = side.a; continue;
      }
      if (side.t !== 'op') return null;
      var inA = countVar(side.a, target) > 0;
      var a = side.a, b = side.b;
      switch (side.op) {
        case '+':
          if (inA) { other = { t: 'op', op: '-', a: other, b: wrap(b) }; side = a; }
          else { other = { t: 'op', op: '-', a: other, b: wrap(a) }; side = b; }
          break;
        case '-':
          if (inA) { other = { t: 'op', op: '+', a: other, b: wrap(b) }; side = a; }
          else { other = { t: 'op', op: '-', a: wrap(a), b: wrap(other) }; side = b; }
          break;
        case '*':
          if (inA) { other = { t: 'op', op: '/', a: wrap(other), b: wrap(b) }; side = a; }
          else { other = { t: 'op', op: '/', a: wrap(other), b: wrap(a) }; side = b; }
          break;
        case '/':
          if (inA) { other = { t: 'op', op: '*', a: wrap(other), b: wrap(b) }; side = a; }
          else { other = { t: 'op', op: '/', a: wrap(a), b: wrap(other) }; side = b; }
          break;
        case '^':
          if (inA) {
            var ex = constValue(b);
            if (ex === 2) other = fn('sqrt', other);
            else other = { t: 'op', op: '^', a: wrap(other), b: { t: 'group', a: { t: 'op', op: '/', a: num(1), b: wrap(b) } } };
            side = a;
          } else {
            other = { t: 'op', op: '/', a: fn('ln', other), b: fn('ln', a) };
            side = b;
          }
          break;
        default: return null;
      }
    }
    return null;
  }
  function wrap(n) {
    n = strip(n);
    if (n.t === 'num' || n.t === 'var' || n.t === 'const' || n.t === 'fn') return n;
    return { t: 'group', a: n };
  }

  /* ---------- Numeric solving (when rearranging is not possible) ---------- */
  // f(x) = 0. Finds a root by scanning for a sign change, then bisection. Prefers positive roots.
  function findRoot(f) {
    function safe(x) { try { var v = f(x); return isFinite(v) ? v : NaN; } catch (e) { return NaN; } }
    var pts = [];
    for (var e = -15; e <= 15; e += 0.25) pts.push(Math.pow(10, e));
    var tries = [pts, pts.map(function (x) { return -x; })];
    for (var t = 0; t < tries.length; t++) {
      var xs = tries[t];
      var prevX = null, prevV = NaN;
      for (var i = 0; i < xs.length; i++) {
        var x = xs[i], v = safe(x);
        if (v === 0) return x;
        if (!isNaN(v) && !isNaN(prevV) && (v > 0) !== (prevV > 0)) {
          var r = bisect(safe, prevX, x, prevV);
          if (r !== null) return r;
        }
        if (!isNaN(v)) { prevX = x; prevV = v; }
      }
    }
    return null;
  }
  function bisect(f, a, b, fa) {
    for (var i = 0; i < 300; i++) {
      var m = (a + b) / 2, fm = f(m);
      if (isNaN(fm)) return null;
      if (fm === 0 || Math.abs(b - a) <= Math.abs(m) * 1e-15) return m;
      if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
    }
    return (a + b) / 2;
  }

  /* ---------- Writing equations back as text ---------- */
  var PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  // opts.sub(name) may return a string to show in place of a variable (for "plug in the numbers" steps).
  function toText(node, opts) {
    opts = opts || {};
    function prec(n) {
      n = n.t === 'group' ? n : n;
      if (n.t === 'op') return PREC[n.op];
      if (n.t === 'neg') return 3;
      return 9;
    }
    function w(n, parentPrec, rightSide) {
      var s = go(n);
      var p = prec(n);
      if (p < parentPrec || (rightSide && p === parentPrec && p < 4)) return '(' + s + ')';
      return s;
    }
    function go(n) {
      switch (n.t) {
        case 'num': return opts.fmtNum ? opts.fmtNum(n.v) : String(n.v);
        case 'const': return 'π';
        case 'var': {
          if (opts.sub) { var r = opts.sub(n.n); if (r != null) return r; }
          return n.n;
        }
        case 'group': return '(' + go(n.a) + ')';
        case 'neg': return '−' + w(n.a, 3);
        case 'fn': return n.f + '(' + go(strip(n.a)) + ')';
        case 'op': {
          var p = PREC[n.op];
          if (n.op === '^') {
            var base = n.a;
            var ex = strip(n.b);
            if (!opts.sub && ex.t === 'num' && Number.isInteger(ex.v) && ex.v >= 0 && ex.v < 10 && (base.t === 'var' || base.t === 'group' || base.t === 'num')) {
              return w(base, 5) + SUP[String(ex.v)];
            }
            return w(base, 5) + '^' + w(n.b, 4);
          }
          var sym = n.op === '*' ? ' × ' : n.op === '/' ? ' ÷ ' : ' ' + (n.op === '-' ? '−' : '+') + ' ';
          if (n.implicit && !opts.sub) sym = n.a.t === 'num' ? '' : ' × ';
          return w(n.a, p, false) + sym + w(n.b, p, true);
        }
      }
      return '?';
    }
    return go(node);
  }

  global.SMWMath = {
    parse: parse,
    parseExpression: parseExpression,
    evaluate: evaluate,
    evalDims: evalDims,
    dimEq: dimEq,
    vars: vars,
    countVar: countVar,
    rearrange: rearrange,
    findRoot: findRoot,
    toText: toText,
    strip: strip,
    MathError: MathError,
    FUNCTIONS: Object.keys(FUNCS)
  };
})(typeof window !== 'undefined' ? window : globalThis);
