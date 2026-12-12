/* Show My Work - accuracy tests.
   Every built-in formula and converter is checked against a known answer
   worked out by hand. Open tests.html to run them. */
(function () {
  'use strict';
  const D = window.SMW_DATA, M = window.SMWMath, U = window.SMWUnits, C = window.SMWCalc;
  const results = [];
  function rel(a, b) { return Math.abs(a - b) / Math.max(Math.abs(b), 1e-300); }
  function add(group, name, ok, detail) { results.push({ group, name, ok: !!ok, detail }); }

  /* ---------- Formulas ---------- */
  function f(id) { return C.fromBuiltIn(D.formulas.find(x => x.id === id)); }
  // inputs: {sym: [value, unit]}, expect: [value, unit]
  function formula(id, inputs, expect, target, tol, why) {
    const fo = f(id);
    const inp = {};
    Object.keys(inputs).forEach(k => { inp[k] = { text: String(inputs[k][0]), unit: inputs[k][1] }; });
    target = target || fo.resultSym;
    let r;
    try { r = C.compute(fo, target, inp, expect[1], 6); } catch (e) { r = { status: 'error', message: e.message }; }
    const ok = r.status === 'ok' && rel(r.answer.value, expect[0]) <= (tol || 1e-4);
    add('Formulas', `${fo.name}${target !== fo.resultSym ? ' (solve for ' + target + ')' : ''}`, ok,
      `${why ? why + ' · ' : ''}expected ${expect[0]} ${expect[1]}, got ${r.status === 'ok' ? C.fmt(r.answer.value, 8) + ' ' + r.answer.unit : r.message || r.missing}`);
  }

  formula('stress', { F: [10, 'kN'], A: [100, 'mm²'] }, [100, 'MPa'], null, null, '10,000 N ÷ 100 mm²');
  formula('stress', { F: [1000, 'lbf'], A: [2, 'in²'] }, [500, 'psi'], null, null, 'US units');
  formula('stress', { 'σ': [100, 'MPa'], F: [10, 'kN'] }, [100, 'mm²'], 'A');
  formula('shear', { F: [5000, 'N'], A: [50, 'mm²'] }, [100, 'MPa']);
  formula('strain', { 'ΔL': [0.5, 'mm'], L: [1000, 'mm'] }, [0.0005, '']);
  formula('hooke', { E: [200, 'GPa'], 'ε': [0.001, ''] }, [200, 'MPa']);
  formula('hooke', { E: [29000, 'ksi'], 'σ': [36, 'ksi'] }, [0.00124138, ''], 'ε', 1e-5);
  formula('fos', { Sy: [250, 'MPa'], 'σ': [100, 'MPa'] }, [2.5, '']);
  formula('bending', { M: [1, 'kN·m'], c: [50, 'mm'], I: [8333333.333, 'mm⁴'] }, [6, 'MPa'], null, 1e-6, '100 mm square bar');
  formula('i_rect', { b: [100, 'mm'], h: [200, 'mm'] }, [66666666.67, 'mm⁴']);
  formula('i_rect', { b: [2, 'in'], h: [6, 'in'] }, [36, 'in⁴']);
  formula('i_round', { d: [50, 'mm'] }, [306796.16, 'mm⁴']);
  formula('defl_ss_point', { P: [10, 'kN'], L: [2, 'm'], E: [200, 'GPa'], I: [1e7, 'mm⁴'] }, [0.833333, 'mm']);
  formula('defl_ss_udl', { w: [10, 'kN/m'], L: [4, 'm'], E: [200, 'GPa'], I: [1e8, 'mm⁴'] }, [1.666667, 'mm']);
  formula('defl_cant', { P: [1, 'kN'], L: [1, 'm'], E: [200, 'GPa'], I: [1e6, 'mm⁴'] }, [1.666667, 'mm']);
  formula('defl_cant', { 'δ': [1.666667, 'mm'], L: [1, 'm'], E: [200, 'GPa'], I: [1e6, 'mm⁴'] }, [1, 'kN'], 'P', 1e-5);
  formula('torque', { F: [100, 'N'], r: [0.5, 'm'] }, [50, 'N·m']);
  formula('torque', { F: [50, 'lbf'], r: [2, 'ft'] }, [100, 'lbf·ft']);
  formula('torsion', { T: [1000, 'N·m'], r: [25, 'mm'], J: [613592.3, 'mm⁴'] }, [40.7437, 'MPa'], null, 1e-5, '16T ÷ πd³ for d = 50 mm');
  formula('j_round', { d: [50, 'mm'] }, [613592.32, 'mm⁴']);
  formula('bolt_torque', { K: [0.2, ''], D: [0.5, 'in'], F: [10000, 'lbf'] }, [83.3333, 'lbf·ft']);
  formula('shaft_power', { T: [100, 'N·m'], 'ω': [1000, 'rpm'] }, [10.47198, 'kW'], null, 1e-6);
  formula('shaft_power', { T: [100, 'lbf·ft'], 'ω': [5252.113, 'rpm'] }, [100, 'hp'], null, 1e-5, 'hp = lbf·ft × rpm ÷ 5252');
  formula('shaft_power', { P: [10, 'kW'], 'ω': [1450, 'rpm'] }, [65.857, 'N·m'], 'T', 1e-4, 'kW = N·m × rpm ÷ 9549');
  formula('work', { F: [100, 'N'], d: [3, 'm'] }, [300, 'J']);
  formula('ke', { m: [1000, 'kg'], v: [20, 'm/s'] }, [200, 'kJ']);
  formula('ke', { KE: [200, 'kJ'], m: [1000, 'kg'] }, [20, 'm/s'], 'v');
  formula('pe', { m: [10, 'kg'], g: [9.80665, 'm/s²'], h: [10, 'm'] }, [980.665, 'J']);
  formula('gear_ratio', { Nout: [60, ''], Nin: [20, ''] }, [3, '']);
  formula('gear_speed', { n1: [1800, 'rpm'], N1: [20, ''], N2: [60, ''] }, [600, 'rpm']);
  formula('pulley', { n1: [1750, 'rpm'], D1: [4, 'in'], D2: [8, 'in'] }, [875, 'rpm']);
  formula('pressure', { F: [1000, 'lbf'], A: [2, 'in²'] }, [500, 'psi']);
  formula('cyl_force', { p: [1000, 'psi'], d: [2, 'in'] }, [3141.593, 'lbf']);
  formula('cyl_force', { F: [3141.593, 'lbf'], p: [1000, 'psi'] }, [2, 'in'], 'd', 1e-6, 'solve through a square');
  formula('pipe_flow', { d: [50, 'mm'], v: [2, 'm/s'] }, [235.619, 'L/min']);
  formula('reynolds', { 'ρ': [998, 'kg/m³'], v: [2, 'm/s'], d: [50, 'mm'], 'μ': [1, 'cP'] }, [99800, '']);
  formula('darcy', { f: [0.02, ''], L: [100, 'm'], d: [100, 'mm'], 'ρ': [1000, 'kg/m³'], v: [2, 'm/s'] }, [40, 'kPa']);
  formula('conduction', { k: [50, 'W/(m·K)'], A: [1, 'm²'], 'ΔT': [100, 'Δ°C'], L: [100, 'mm'] }, [50000, 'W']);
  formula('conduction', { k: [50, 'W/(m·K)'], A: [1, 'm²'], 'ΔT': [180, 'Δ°F'], L: [100, 'mm'] }, [50000, 'W'], null, 1e-9, '180 Δ°F = 100 K');
  formula('convection', { h: [10, 'W/(m²·K)'], A: [2, 'm²'], 'ΔT': [30, 'Δ°C'] }, [600, 'W']);
  formula('expansion', { 'α': [12, 'µm/(m·°C)'], L: [10, 'm'], 'ΔT': [50, 'Δ°C'] }, [6, 'mm']);
  formula('expansion', { 'α': [6.5, 'µin/(in·°F)'], L: [100, 'ft'], 'ΔT': [100, 'Δ°F'] }, [0.78, 'in'], null, 1e-9);
  formula('ohm', { I: [2, 'A'], R: [6, 'Ω'] }, [12, 'V']);
  formula('ohm', { V: [12, 'V'], I: [2, 'A'] }, [6, 'Ω'], 'R');
  formula('power_dc', { V: [120, 'V'], I: [8.5, 'A'] }, [1020, 'W'], null, 1e-9, 'mockup example');
  formula('divider', { Vin: [12, 'V'], R1: [10, 'kΩ'], R2: [5, 'kΩ'] }, [4, 'V']);
  formula('divider', { Vout: [4, 'V'], Vin: [12, 'V'], R1: [10, 'kΩ'] }, [5, 'kΩ'], 'R2', 1e-9, 'R2 is in twice, solved by trying values');
  formula('led', { Vs: [5, 'V'], Vf: [2, 'V'], I: [20, 'mA'] }, [150, 'Ω']);
  formula('concrete', { L: [10, 'ft'], W: [10, 'ft'], t: [4, 'in'] }, [1.234568, 'yd³']);

  // Resistor color code
  (function () {
    const r = C.resistor(4, 7, 2, 10);
    add('Formulas', 'Resistor color code: yellow violet red gold', r.ohms === 4700 && r.tol === 5, 'expected 4.7 kΩ ±5%, got ' + r.text + ' ±' + r.tol + '%');
    const r2 = C.resistor(1, 0, 10, 10);
    add('Formulas', 'Resistor color code: brown black gold gold', Math.abs(r2.ohms - 1) < 1e-12, 'expected 1 Ω, got ' + r2.text);
  })();

  // Every built-in formula has at least one test
  (function () {
    const tested = new Set(results.filter(r => r.group === 'Formulas').map(r => r.name.replace(/ \(solve.*$/, '').replace(/:.*$/, '')));
    D.formulas.forEach(fd => add('Coverage', 'Has a test: ' + fd.name, tested.has(fd.name), tested.has(fd.name) ? 'tested' : 'NO TEST'));
  })();

  /* ---------- Unit converter ---------- */
  function conv(dim, from, to, x, expect, tol, why) {
    let y;
    try { y = U.convert(dim, from, to, x); } catch (e) { y = NaN; }
    add('Converter', `${x} ${from} → ${to}`, rel(y, expect) <= (tol || 1e-6), `${why ? why + ' · ' : ''}expected ${expect}, got ${C.fmt(y, 9)}`);
  }
  conv('pressure', 'psi', 'kPa', 1, 6.894757);
  conv('pressure', 'bar', 'psi', 1, 14.503774);
  conv('pressure', 'atm', 'kPa', 1, 101.325, 1e-12, 'exact');
  conv('pressure', 'inH₂O', 'Pa', 1, 249.08891);
  conv('pressure', 'ksi', 'MPa', 1, 6.894757);
  conv('torque', 'lbf·ft', 'N·m', 1, 1.3558179);
  conv('torque', 'N·m', 'lbf·in', 1, 8.8507458);
  conv('force', 'lbf', 'N', 1, 4.4482216);
  conv('force', 'kip', 'kN', 1, 4.4482216);
  conv('flow', 'gpm', 'L/min', 1, 3.7854118);
  conv('flow', 'cfm', 'm³/h', 1, 1.6990108);
  conv('length', 'in', 'mm', 1, 25.4, 1e-12, 'exact by definition');
  conv('length', 'mi', 'km', 1, 1.609344, 1e-12, 'exact');
  conv('length', 'ft', 'm', 1, 0.3048, 1e-12, 'exact');
  conv('area', 'in²', 'mm²', 1, 645.16, 1e-12, 'exact');
  conv('area', 'acre', 'ft²', 1, 43560, 1e-9);
  conv('volume', 'gal', 'L', 1, 3.785411784, 1e-12, 'exact (US gallon)');
  conv('volume', 'yd³', 'ft³', 1, 27, 1e-12);
  conv('volume', 'ft³', 'gal', 1, 7.4805195);
  conv('mass', 'lb', 'kg', 1, 0.45359237, 1e-12, 'exact');
  conv('mass', 'ton (US)', 'lb', 1, 2000, 1e-12);
  conv('temp', '°C', '°F', 100, 212, 1e-12, 'boiling water');
  conv('temp', '°F', '°C', 32, 0, 1e-12);
  conv('temp', '°C', '°F', -40, -40, 1e-12, 'same in both');
  conv('temp', '°C', 'K', 0, 273.15, 1e-12);
  conv('temp', '°F', '°R', 0, 459.67, 1e-12);
  conv('power', 'hp', 'kW', 1, 0.74569987);
  conv('power', 'ton (refrig.)', 'BTU/h', 1, 12000, 1e-6);
  conv('energy', 'BTU', 'kJ', 1, 1.0550559);
  conv('energy', 'kWh', 'MJ', 1, 3.6, 1e-12);
  conv('speed', 'mph', 'km/h', 60, 96.56064, 1e-9);
  conv('speed', 'knot', 'm/s', 1, 0.5144444);
  conv('wire', 'AWG', 'mm dia', 10, 2.588, 1e-4, 'published 0.1019 in = 2.588 mm');
  conv('wire', 'AWG', 'mm²', 10, 5.2612, 1e-4);
  conv('wire', 'AWG', 'mm²', '4/0', 107.22, 1e-4);
  conv('wire', 'AWG', 'kcmil', '4/0', 211.6, 1e-3);
  conv('wire', 'AWG', 'in dia', 36, 0.005, 1e-9, 'AWG 36 is exactly 0.005 in');
  conv('wire', 'mm²', 'AWG', 5.2612, 10, 1e-4);
  add('Converter', 'Nearest AWG for 2.5 mm²', U.nearestAwg(U.convert('wire', 'mm²', 'AWG', 2.5)) === '13', 'expected 13, got ' + U.nearestAwg(U.convert('wire', 'mm²', 'AWG', 2.5)));
  // Every converter tab round-trips (A → B → A gives A back)
  D.converter.forEach(c => {
    if (c.dim === 'wire') return;
    let worst = 0;
    U.dim(c.dim).units.forEach(a => U.dim(c.dim).units.forEach(b => {
      const back = U.convert(c.dim, b.s, a.s, U.convert(c.dim, a.s, b.s, 123.456));
      worst = Math.max(worst, rel(back, 123.456));
    }));
    add('Converter', 'Round trip, every unit pair: ' + U.dim(c.dim).name, worst < 1e-12, 'largest error ' + worst.toExponential(2));
  });

  /* ---------- Math parser ---------- */
  function ev(expr, scope, expect, why) {
    let v, err = '';
    try { v = M.evaluate(M.parseExpression(expr), scope || {}); } catch (e) { err = e.message; }
    add('Math parser', expr, err === '' && rel(v, expect) < 1e-12, `${why ? why + ' · ' : ''}expected ${expect}, got ${err || v}`);
  }
  ev('2 + 3 * 4', {}, 14, 'times before plus');
  ev('(2 + 3) * 4', {}, 20, 'brackets first');
  ev('2 ^ 3 ^ 2', {}, 512, 'powers go right to left');
  ev('-2 ^ 2', {}, -4, 'minus is applied after the power');
  ev('2 × 3 ÷ 4', {}, 1.5, '× and ÷ signs');
  ev('8 − 3', {}, 5, 'typographic minus');
  ev('sqrt(16) + 2π', {}, 4 + 2 * Math.PI, 'implicit 2π');
  ev('sin(30)', {}, 0.5, 'degrees');
  ev('cos(60) + tan(45)', {}, 1.5);
  ev('ln(exp(2)) + log(1000)', {}, 5);
  ev('r²', { r: 3 }, 9, 'superscript 2');
  ev('1.5e3 / 3', {}, 500);
  function bad(expr, wantCode, why) {
    let code = 'none', msg = '';
    try { M.evaluate(M.parseExpression(expr), { a: 0, b: 2 }); } catch (e) { code = e.code; msg = e.message; }
    add('Math parser', 'Rejects: ' + expr, [].concat(wantCode).includes(code), `${why} · got "${msg || 'no error'}"`);
  }
  bad('b / a', 'div0', 'divide by zero is caught');
  bad('(2 + 3', 'bracket', 'missing bracket');
  bad('2 +', 'end', 'ends too early');
  bad('alert(1)', ['syntax', 'novalue'], 'typed text is never run as code');
  bad('constructor', 'novalue', 'no hidden object properties');
  bad('__proto__', 'novalue', 'no hidden object properties');
  bad('a; b', 'char', 'no code characters');
  bad('`x`', 'char', 'no code characters');
  bad('sqrt(-1)', 'domain', 'square root of a negative');

  // Rearranging
  function rearr(eqs, target, scope, expect) {
    const eq = M.parse(eqs);
    const ex = M.rearrange(eq, target);
    let v = NaN; try { v = ex ? M.evaluate(ex, scope) : NaN; } catch (e) { /* */ }
    add('Math parser', `Rearrange ${eqs} for ${target}`, ex && rel(v, expect) < 1e-12, `gives ${ex ? target + ' = ' + M.toText(ex) : 'nothing'} = ${v}`);
  }
  rearr('P = V * I', 'I', { P: 1020, V: 120 }, 8.5);
  rearr('δ = P * L^3 / (48 * E * I)', 'L', { 'δ': 8.333333333333333e-4, P: 1e4, E: 2e11, I: 1e-5 }, 2);
  rearr('Q = k * A * ΔT / L', 'ΔT', { Q: 50000, k: 50, A: 1, L: 0.1 }, 100);
  rearr('y = ln(x)', 'x', { y: 2 }, Math.exp(2));

  /* ---------- Make my own checks ---------- */
  function own(rec, test, name) {
    const ck = C.checkOwn(rec);
    add('Make my own', name, test(ck), [].concat(ck.errors, ck.warnings, ck.notes).join(' | ') || 'no messages');
  }
  own({ name: 'Electrical power', eq: 'P = V × I', vars: [{ sym: 'V', unit: 'volts' }, { sym: 'I', unit: 'amps' }], result: { sym: 'P', unit: 'W' } },
    ck => ck.ok && ck.allKnown && ck.dimsOk && !ck.scaleDiffers, 'Mockup example passes: units match, no divide by zero');
  own({ name: 'x', eq: 'P = V × I', vars: [{ sym: 'V', unit: 'V' }], result: { sym: 'P', unit: 'W' } },
    ck => !ck.ok && ck.missingVars.includes('I'), 'Missing variable is reported');
  own({ name: 'x', eq: 'P = V × I', vars: [{ sym: 'V', unit: 'V' }, { sym: 'I', unit: 'A' }], result: { sym: 'P', unit: 'm' } },
    ck => ck.ok && ck.dimsOk === false, 'Wrong unit is reported');
  own({ name: 'x', eq: 'y = a / (b - b)', vars: [{ sym: 'a', unit: '' }, { sym: 'b', unit: '' }], result: { sym: 'y', unit: '' } },
    ck => !ck.ok && ck.errors.some(e => /divides by zero/.test(e)), 'Always divides by zero is reported');
  own({ name: 'hp', eq: 'hp = T * n / 5252', vars: [{ sym: 'T', unit: 'lb-ft' }, { sym: 'n', unit: 'rpm' }], result: { sym: 'hp', unit: 'hp' } },
    ck => ck.ok && ck.scaleDiffers, 'Equation with its own conversion number asks how to treat units');
  own({ name: 'P', eq: 'P = V × I', vars: [{ sym: 'V', unit: 'V' }, { sym: 'I', unit: 'A' }], result: { sym: 'P', unit: 'kW' } },
    ck => ck.ok && ck.scaleDiffers, 'Result in kW from V × A is flagged');
  own({ name: 'w', eq: 'n = c × 3', vars: [{ sym: 'c', unit: 'widgets' }], result: { sym: 'n', unit: 'boxes' } },
    ck => ck.ok && ck.notes.length, 'Unknown units are allowed as labels');
  own({ name: 'x', eq: 'y = alert(a)', vars: [{ sym: 'a', unit: '' }], result: { sym: 'y', unit: '' } },
    ck => !ck.ok, 'Code is not accepted as an equation');
  (function () {
    const fo = C.fromOwn({ id: 'o:t', name: 'Electrical power', eq: 'P = V × I', vars: [{ sym: 'V', unit: 'volts' }, { sym: 'I', unit: 'amps' }], result: { sym: 'P', unit: 'W' }, mode: 'si' });
    const r = C.compute(fo, 'P', { V: { text: '120', unit: 'V' }, I: { text: '8.5', unit: 'A' } }, 'W', 4);
    add('Make my own', 'Built calculator: 120 V × 8.5 A', r.status === 'ok' && r.answer.value === 1020, 'got ' + (r.answer ? r.answer.value + ' ' + r.answer.unit : r.message));
    const r2 = C.compute(fo, 'I', { V: { text: '120', unit: 'V' }, P: { text: '1020', unit: 'W' } }, 'A', 4);
    add('Make my own', 'Built calculator: solve for I', r2.status === 'ok' && Math.abs(r2.answer.value - 8.5) < 1e-12, 'got ' + (r2.answer ? r2.answer.value : r2.message));
    const fr = C.fromOwn({ id: 'o:h', name: 'hp', eq: 'hp = T * n / 5252', vars: [{ sym: 'T', unit: 'lb-ft' }, { sym: 'n', unit: 'rpm' }], result: { sym: 'hp', unit: 'hp' }, mode: 'raw' });
    const r3 = C.compute(fr, 'hp', { T: { text: '5252' }, n: { text: '100' } }, null, 4);
    add('Make my own', 'Numbers-as-typed mode: 5252 lb-ft at 100 rpm', r3.status === 'ok' && Math.abs(r3.answer.value - 100) < 1e-12, 'got ' + (r3.answer ? r3.answer.value : r3.message));
  })();

  /* ---------- Number input and display ---------- */
  function inp(text, expect) {
    let v; try { v = C.parseInput(text); } catch (e) { v = 'error'; }
    add('Number input', `"${text}"`, v === expect || (typeof v === 'number' && rel(v, expect) < 1e-12), 'got ' + v);
  }
  inp('1,250', 1250); inp('3/8', 0.375); inp('1 1/2', 1.5); inp('1-1/2', 1.5); inp('-4.5', -4.5); inp('2.5e3', 2500); inp('', null);
  function show(x, s, expect) { const got = C.fmt(x, s); add('Number display', `${x} at ${s} figures`, got === expect, `expected "${expect}", got "${got}"`); }
  show(1020, 4, '1,020'); show(0.0005, 4, '0.0005'); show(6894.757, 4, '6,895'); show(1.6666667, 4, '1.667'); show(123456789012, 4, '1.235 × 10¹¹'); show(0.00001234, 3, '1.23 × 10⁻⁵');

  /* ---------- Spec tables sanity ---------- */
  D.tables.forEach(t => {
    const okShape = t.rows.every(r => r.length === t.columns.length);
    add('Tables', 'Every row is complete: ' + t.name, okShape, t.rows.length + ' rows');
    add('Tables', 'Has a source: ' + t.name, !!t.source, t.source ? 'yes' : 'NO SOURCE');
  });
  (function () {
    const t = D.tables.find(x => x.id === 'bolt_torque_inch');
    const row = t.rows.find(r => r[0] === 'Grade 5' && r[1] === '1/2-13 UNC');
    // 0.1419 in² × 85,000 psi = 12,062 lbf proof; × 0.75 = 9,046 lbf; 0.2 × 0.5 in × 9,046 / 12 = 75 lbf·ft
    add('Tables', 'Grade 5 1/2-13 torque worked by hand', row && row[3] === 12062 && row[4] === 9046 && row[5] === 75, row ? row.join(', ') : 'row missing');
    const p = D.tables.find(x => x.id === 'pipe').rows.find(r => r[0] === '2');
    add('Tables', '2" Sch 40 pipe ID = 2.067 in', p && p[4] === 2.067, p ? p.join(', ') : 'row missing');
    const fits = D.tables.find(x => x.id === 'fits').rows.find(r => r[0] === 'over 18 to 30');
    add('Tables', 'H7/p6 at 25 mm: hole +21/0, shaft +35/+22', fits && fits[1] === '+21 / 0' && fits[5] === '+35 / +22', fits ? fits.join(' | ') : 'row missing');
    const a = D.tables.find(x => x.id === 'ampacity').rows.find(r => r[0] === '12');
    add('Tables', '12 AWG area 3.31 mm²', a && Math.abs(a[1] - 3.31) < 0.01, a ? a.join(', ') : 'row missing');
  })();

  /* ---------- Timer (stage 2) ---------- */
  (function () {
    const L = window.SMWLogic;
    if (!L) return;
    const T = (y, mo, d, h, mi) => new Date(y, mo - 1, d, h, mi).getTime();
    const blank = () => ({ time: [], timer: { lastSeen: 0, limitHours: 10 } });

    // The spec's test: start at 8:00, last here 4:32 PM, phone closed for hours, reopen 9:15 PM.
    let s = blank();
    L.start(s, 'pier4', T(2026, 12, 10, 8, 0), 'e1');
    L.heartbeat(s, T(2026, 12, 10, 16, 32));
    const reopen = T(2026, 12, 10, 21, 15);
    const e = L.checkOnOpen(s, reopen);
    add('Timer', 'Reopening hours later asks first', !!(e && e.check), e && e.check ? 'last seen ' + new Date(e.check.lastSeen).toLocaleTimeString() : 'no check');
    add('Timer', 'No hours are added until you choose', L.jobMs(s, 'pier4', reopen) === 0 && L.jobMs(s, 'pier4', reopen + 5 * L.HOUR) === 0, 'counted ' + L.hours(L.jobMs(s, 'pier4', reopen)));
    add('Timer', 'Stop cannot skip the choice', L.stop(s, reopen) === null && L.running(s).end == null, '');
    add('Timer', 'Away 4.7 h (under the 10 h limit) is not flagged', !e.needsReview && !e.check.forgotten, '');
    L.resolve(s, 'e1', 'last', null, reopen);
    add('Timer', '"Stop at 4:32 PM" counts 8 h 32 min (shown 8.5 h)', L.jobMs(s, 'pier4', reopen) === (8 * 60 + 32) * 60000 && L.hours(L.jobMs(s, 'pier4', reopen)) === '8.5 h', L.hours(L.jobMs(s, 'pier4', reopen)));

    s = blank();
    L.start(s, 'j', T(2026, 12, 10, 8, 0), 'e1'); L.heartbeat(s, T(2026, 12, 10, 16, 32));
    L.checkOnOpen(s, reopen); L.resolve(s, 'e1', 'now', null, reopen);
    add('Timer', '"I was still working" counts to now (13.25 h)', L.jobMs(s, 'j', reopen) === 13.25 * L.HOUR, L.hours(L.jobMs(s, 'j', reopen)));

    s = blank();
    L.start(s, 'j', T(2026, 12, 10, 8, 0), 'e1'); L.heartbeat(s, T(2026, 12, 10, 9, 0));
    const next = T(2026, 12, 11, 7, 0);
    const f = L.checkOnOpen(s, next);
    add('Timer', 'Forgotten overnight (22 h > 10 h) is marked Needs review', f.check.forgotten && f.needsReview === true, '');
    let bad = L.resolve(s, 'e1', 'pick', T(2026, 12, 10, 7, 0), next);
    add('Timer', 'Picked time before the start is refused', !bad.ok && !!L.running(s).check, bad.msg || '');
    bad = L.resolve(s, 'e1', 'pick', next + 60000, next);
    add('Timer', 'Picked time in the future is refused', !bad.ok, bad.msg || '');
    const good = L.resolve(s, 'e1', 'pick', T(2026, 12, 10, 12, 0), next);
    add('Timer', 'Picked 12:00 PM counts 4 h', good.ok && L.jobMs(s, 'j', next) === 4 * L.HOUR, L.hours(L.jobMs(s, 'j', next)));
    add('Timer', 'A forgotten timer stays Needs review after the choice', s.time[0].needsReview === true, '');

    s = blank();
    L.start(s, 'j', T(2026, 12, 10, 8, 0), 'e1'); L.heartbeat(s, T(2026, 12, 10, 8, 30));
    const k = T(2026, 12, 10, 9, 0);
    L.checkOnOpen(s, k); L.resolve(s, 'e1', 'keep', null, k);
    add('Timer', '"Keep it running" keeps the start and runs on', L.running(s) && L.running(s).start === T(2026, 12, 10, 8, 0) && L.jobMs(s, 'j', k) === L.HOUR, L.hours(L.jobMs(s, 'j', k)));
    add('Timer', 'Back within 2 minutes: no question', L.checkOnOpen(s, k + 60000) === null, '');
    const second = L.start(s, 'other', k, 'e2');
    add('Timer', 'Only one timer at a time', !second.ok && second.running.jobId === 'j' && s.time.length === 1, '');
    s.timer.limitHours = 0;
    add('Timer', 'Safety limit is at least 1 hour', L.limitHours(s) === 1, String(L.limitHours(s)));
    add('Timer', 'Hours text', L.hours(8.5 * L.HOUR) === '8.5 h' && L.hours(0) === '0 h' && L.hours(5 * 60000) === '5 min', [L.hours(8.5 * L.HOUR), L.hours(5 * 60000)].join(', '));
  })();

  /* ---------- Tasks and dates (stage 2) ---------- */
  (function () {
    const L = window.SMWLogic;
    if (!L) return;
    const now = new Date(2026, 11, 10, 14, 0); // Thursday Dec 10, 2:00 PM
    const st = (deadline, time, status) => L.taskStatus({ deadline, time: time || '', status: status || 'open' }, now);
    let x = st('2026-12-08');
    add('Tasks', 'Two days past the deadline is OVERDUE', x.code === 'OVERDUE' && x.line === '2 days late', x.code + ' · ' + x.line);
    x = st('2026-12-10', '09:00');
    add('Tasks', 'Due earlier today is OVERDUE', x.code === 'OVERDUE' && /Late since 9:00/.test(x.line), x.line);
    x = st('2026-12-10', '17:00');
    add('Tasks', 'Due later today is TODAY', x.code === 'TODAY' && /5:00/.test(x.line), x.line);
    x = st('2026-12-11');
    add('Tasks', 'Tomorrow is SOON', x.code === 'SOON' && /tomorrow/.test(x.line), x.line);
    x = st('2026-12-15');
    add('Tasks', 'Five days out is SOON with the weekday', x.code === 'SOON' && /Tuesday/.test(x.line), x.line);
    x = st('2026-12-25');
    add('Tasks', 'Two weeks out is LATER', x.code === 'LATER' && /in 15 days/.test(x.line), x.line);
    x = st('', '', 'done');
    add('Tasks', 'A done task is DONE', x.code === 'DONE', x.code);
    x = st('');
    add('Tasks', 'No deadline has no status word', x.code === '' && x.line === 'No deadline', x.line);
    const sorted = L.sortTasks([{ title: 'c', deadline: '' }, { title: 'b', deadline: '2026-12-12' }, { title: 'a', deadline: '2026-12-11', time: '15:00' }, { title: 'a0', deadline: '2026-12-11', time: '08:00' }]).map(t => t.title).join(',');
    add('Tasks', 'Sorted by deadline, no deadline last', sorted === 'a0,a,b,c', sorted);
    add('Tasks', 'Monthly repeat on Jan 31 lands on Feb 28', L.addInterval('2026-01-31', 1, 'months') === '2026-02-28', L.addInterval('2026-01-31', 1, 'months'));
    add('Tasks', 'Yearly repeat on Feb 29 lands on Feb 28', L.addInterval('2028-02-29', 1, 'years') === '2029-02-28', L.addInterval('2028-02-29', 1, 'years'));
    add('Tasks', 'Every 2 weeks', L.addInterval('2026-12-28', 2, 'weeks') === '2027-01-11', L.addInterval('2026-12-28', 2, 'weeks'));
    const rep = L.nextRepeat({ id: 't1', title: 'Check pump', deadline: '2026-12-10', repeat: { every: 1, unit: 'weeks' }, status: 'done', doneAt: 1 }, 't2', 5);
    add('Tasks', 'Completing a weekly task makes the next one', rep && rep.id === 't2' && rep.deadline === '2026-12-17' && rep.status === 'open' && rep.doneAt === null, rep ? rep.deadline : 'none');
    add('Tasks', 'A task without repeat makes no next one', L.nextRepeat({ deadline: '2026-12-10' }, 'x', 1) === null, '');
  })();

  /* ---------- Reminders and calendar (stage 3) ---------- */
  (function () {
    const L = window.SMWLogic;
    if (!L || !L.reminderStatus) return;
    const now = new Date(2026, 11, 10, 14, 0); // Thursday Dec 10
    const rs = (date, status) => L.reminderStatus({ date, status: status || 'open' }, now);
    let x = rs('2026-12-07');
    add('Reminders', 'Three days late is OVERDUE', x.code === 'OVERDUE' && x.line === '3 days late', x.code + ' · ' + x.line);
    x = rs('2026-12-10');
    add('Reminders', 'Today is TODAY', x.code === 'TODAY' && x.line === 'Due today', x.line);
    x = rs('2026-12-13');
    add('Reminders', 'In 3 days is SOON, "Due in 3 days"', x.code === 'SOON' && x.line === 'Due in 3 days', x.line);
    x = rs('2026-12-17');
    add('Reminders', 'A week out is still SOON', x.code === 'SOON' && x.line === 'Due in 7 days', x.line);
    x = rs('2026-12-30');
    add('Reminders', 'Further out is LATER with the date', x.code === 'LATER' && /Dec 30 \(in 20 days\)/.test(x.line), x.line);
    x = rs('2026-12-30', 'done');
    add('Reminders', 'A completed reminder is DONE', x.code === 'DONE', x.code);

    const cal = { id: 'r1', title: 'Calibrate gauge', date: '2026-12-12', repeat: { every: 6, unit: 'months', from: 'done' }, status: 'open' };
    add('Reminders', 'Calibration done early: next is 6 months from the day it was done', L.nextReminderDate(cal, 'done', '2026-12-10') === '2027-06-10', L.nextReminderDate(cal, 'done', '2026-12-10'));
    add('Reminders', 'Calibration done late: next is 6 months from the day it was done', L.nextReminderDate(cal, 'done', '2026-12-20') === '2027-06-20', L.nextReminderDate(cal, 'done', '2026-12-20'));
    add('Reminders', 'Ignoring skips to the next date from the due date', L.nextReminderDate(cal, 'ignored', '2026-12-10') === '2027-06-12', L.nextReminderDate(cal, 'ignored', '2026-12-10'));
    const due = { date: '2026-12-15', repeat: { every: 1, unit: 'months', from: 'due' } };
    add('Reminders', 'Counted from the due date: done on the 14th, next is Jan 15', L.nextReminderDate(due, 'done', '2026-12-14') === '2027-01-15', L.nextReminderDate(due, 'done', '2026-12-14'));
    const old = { date: '2026-06-15', repeat: { every: 1, unit: 'months', from: 'due' } };
    add('Reminders', 'A long-missed monthly reminder jumps to the next date that is not past', L.nextReminderDate(old, 'ignored', '2026-12-10') === '2026-12-15', L.nextReminderDate(old, 'ignored', '2026-12-10'));
    add('Reminders', 'No repeat: no next one', L.nextReminder({ date: '2026-12-12', repeat: null }, 'done', 'x', now.getTime()) === null, '');
    const n = L.nextReminder(Object.assign({}, cal, { status: 'done', doneAt: 5, nextId: 'zz' }), 'done', 'r2', now.getTime());
    add('Reminders', 'The next one is open with a new id', n && n.id === 'r2' && n.status === 'open' && n.doneAt === null && !n.nextId && n.title === 'Calibrate gauge', n ? n.date : 'none');
    add('Reminders', 'Repeat text', L.repeatText({ every: 6, unit: 'months' }) === 'Every 6 months' && L.repeatText({ every: 1, unit: 'years' }) === 'Every year' && L.repeatText(null) === 'Does not repeat', L.repeatText({ every: 6, unit: 'months' }));

    const g = L.monthGrid(2026, 11);
    add('Calendar', 'December 2026 starts on a Tuesday', g[0] === null && g[1] === null && g[2] === '2026-12-01', g.slice(0, 3).join(','));
    add('Calendar', 'The month view has 31 days in full weeks', g.filter(Boolean).length === 31 && g.length % 7 === 0 && g[g.length - 1] === null, g.length + ' cells');
    const f = L.monthGrid(2026, 1);
    add('Calendar', 'February 2026 has 28 days and starts on a Sunday', f[0] === '2026-02-01' && f.filter(Boolean).length === 28 && f.length === 28, f.length + ' cells');
    const s = { tasks: [{ deadline: '2026-12-10', time: '15:00', status: 'open', title: 'b' }, { deadline: '2026-12-10', status: 'ignored', title: 'x' }, { deadline: '', status: 'open' }, { deadline: '2027-01-02', status: 'open' }],
      reminders: [{ date: '2026-12-10', status: 'open', title: 'c' }, { date: '2026-12-03', status: 'done', title: 'a' }] };
    const items = L.calItems(s, '2026-12-01', '2026-12-31');
    add('Calendar', 'Month list has tasks and reminders, not ignored or undated', items.length === 3 && items.map(i => i.item.title).join(',') === 'a,b,c', items.map(i => i.item.title).join(','));

    add('Calendar', 'Calendar file escapes commas, semicolons and new lines', L.icsText('a,b;c\\d\ne') === 'a\\,b\\;c\\\\d\\ne', L.icsText('a,b;c\\d\ne'));
    const ics = L.reminderIcs({ id: 'r1', title: 'Calibrate gauge, 0-100 psi', desc: 'Send to the lab', date: '2026-12-12', repeat: { every: 6, unit: 'months' } }, Date.UTC(2026, 11, 10, 12, 0, 0));
    add('Calendar', 'Calendar file has an all-day event, 6-month repeat and an alarm', /DTSTART;VALUE=DATE:20261212\r\n/.test(ics) && /DTEND;VALUE=DATE:20261213/.test(ics) && /RRULE:FREQ=MONTHLY;INTERVAL=6/.test(ics) && /BEGIN:VALARM/.test(ics) && /SUMMARY:Calibrate gauge\\, 0-100 psi/.test(ics), '');
    const long = L.icsFold('DESCRIPTION:' + 'x'.repeat(200));
    add('Calendar', 'Long lines are folded for phone calendars', long.split('\r\n').every(l => l.length <= 74) && long.replace(/\r\n /g, '') === 'DESCRIPTION:' + 'x'.repeat(200), long.split('\r\n').length + ' lines');
  })();

  /* ---------- Daily update (stage 4) ---------- */
  (function () {
    const L = window.SMWLogic;
    if (!L || !L.daySummary) return;
    const T = (d, h, mi) => new Date(2026, 11, d, h, mi || 0).getTime();
    const names = { p4: 'Pier 4 inspection', ps: 'Pump skid upgrade' };
    const nameOf = id => names[id] || '';
    const items = (n, done, at) => Array.from({ length: n }, (_, i) => ({ id: 'i' + i, text: 'x', done: i < done, doneAt: i < done ? at : null }));
    const st = {
      time: [{ jobId: 'p4', start: T(10, 8), end: T(10, 12, 30) }, { jobId: 'ps', start: T(10, 13), end: T(10, 15) }, { jobId: 'p4', start: T(9, 8), end: T(9, 9) }],
      saved: [{ name: 'Beam deflection', at: T(10, 9) }, { name: 'Bolt torque', at: T(10, 10) }, { name: 'Electrical power', at: T(10, 14) }, { name: 'Old one', at: T(9, 9) }],
      tasks: [], photos: Array.from({ length: 7 }, (_, i) => ({ jobId: 'p4', at: T(10, 11, i) })),
      jobs: [{ id: 'p4', name: 'Pier 4 inspection', checklists: [{ name: 'Inspection basics', items: items(9, 6, T(10, 10)) }] }],
      reminders: [{ title: 'Order epoxy kit', status: 'done', doneAt: T(10, 16) }, { title: 'Not done', status: 'open', doneAt: null }]
    };
    const s = L.daySummary(st, '2026-12-10', nameOf, T(10, 20));
    const want = ['6.5 hours worked: Pier 4 inspection (4.5 h) and Pump skid upgrade (2 h).', 'Ran 3 calculations: Beam deflection, Bolt torque and Electrical power.',
      'Finished 6 checklist items and added 7 photos.', 'Completed 1 reminder: Order epoxy kit.'];
    add('Daily update', 'The mockup\'s day is written from the data, line by line', s.lines.join('\n') === want.join('\n'), s.lines.join(' / '));
    add('Daily update', 'Other days are not mixed in', L.daySummary(st, '2026-12-09', nameOf, T(10, 20)).lines.join(' ') === '1 hour worked on Pier 4 inspection. Ran 1 calculation: Old one.', L.daySummary(st, '2026-12-09', nameOf, T(10, 20)).lines.join(' '));
    const empty = L.daySummary(st, '2026-12-08', nameOf, T(10, 20));
    add('Daily update', 'A day with nothing saved says so (it never makes up work)', empty.empty && empty.text === 'Nothing was logged in the app on this day.', empty.text);
    const night = { time: [{ jobId: 'p4', start: T(10, 22), end: T(11, 2) }] };
    add('Daily update', 'Overnight time is split at midnight', L.daySummary(night, '2026-12-10', nameOf, T(12, 0)).ms === 2 * L.HOUR && L.daySummary(night, '2026-12-11', nameOf, T(12, 0)).ms === 2 * L.HOUR, '');
    const wait = { time: [{ jobId: 'p4', start: T(10, 8), end: null, check: { lastSeen: T(10, 9) } }] };
    add('Daily update', 'A timer waiting for your choice counts nothing', L.daySummary(wait, '2026-12-10', nameOf, T(10, 20)).empty, '');
    const rev = { time: [{ jobId: 'p4', start: T(10, 8), end: T(10, 9), needsReview: true }] };
    add('Daily update', 'Time that needs review is pointed out', /Needs review/.test(L.daySummary(rev, '2026-12-10', nameOf, T(10, 20)).text), L.daySummary(rev, '2026-12-10', nameOf, T(10, 20)).text);
    const fin = { jobs: [{ name: 'Pier 4 inspection', checklists: [{ name: 'Site arrival', items: items(4, 4, T(10, 9)) }] }] };
    add('Daily update', 'A checklist finished that day is named', L.daySummary(fin, '2026-12-10', nameOf, T(10, 20)).lines.join(' ') === 'Finished 4 checklist items. Checklist finished: Site arrival (Pier 4 inspection).', L.daySummary(fin, '2026-12-10', nameOf, T(10, 20)).lines.join(' '));
    const days = L.activeDays(Object.assign({ daily: { '2026-12-05': { notes: 'Lab called' } } }, st), T(10, 20));
    add('Daily update', 'Past days lists every day with something saved, newest first', days.join(',') === '2026-12-10,2026-12-09,2026-12-05', days.join(','));
  })();

  /* ---------- PDF file (stage 5) ---------- */
  (function () {
    const P = window.SMWPdf;
    if (!P) return;
    const fake = n => ({ jpeg: new Uint8Array([0xff, 0xd8, 0xff, 0xe0, n, 0x80, 0x9f, 0xff, 0xd9]), w: 1275, h: 1650 });
    const bytes = P.build([fake(1), fake(2)], { title: 'Pier 4 — δ check', author: 'Alex R.', date: new Date(2026, 11, 10) });
    const s = new TextDecoder('iso-8859-1').decode(bytes);
    add('PDF', 'Starts as a PDF and ends properly', s.startsWith('%PDF-1.4') && s.trimEnd().endsWith('%%EOF'), s.slice(0, 8));
    const sx = Number(s.match(/startxref\n(\d+)/)[1]);
    add('PDF', 'The index points to the right place', s.slice(sx, sx + 4) === 'xref', s.slice(sx, sx + 4));
    const offs = s.slice(sx).split('\n').slice(3).filter(l => / n $/.test(l)).map(l => Number(l.slice(0, 10)));
    const ok = offs.every((o, i) => s.slice(o).startsWith((i + 1) + ' 0 obj'));
    add('PDF', 'Every object is where the index says', ok && offs.length === 9, offs.length + ' objects');
    add('PDF', 'Two pages, each with its picture', /\/Count 2 /.test(s) && (s.match(/\/Subtype \/Image/g) || []).length === 2 && /\/Width 1275 \/Height 1650/.test(s), '');
    add('PDF', 'Title with any letters is kept (δ, —)', P.pdfString('δ—') === '<FEFF03B42014>' && s.includes(P.pdfString('Pier 4 — δ check')), P.pdfString('δ—'));
  })();

  /* ---------- Spanish (stage 6) ---------- */
  (function () {
    const I = window.SMWi18n, L = window.SMWLogic;
    if (!I) return;
    const was = I.lang, chosen = I.chosen;
    I.set('es');
    const t = s => I.tr(s);
    const eq = (name, got, want) => add('Spanish', name, got === want, got);
    eq('A screen name', t('Saved calculations'), 'Cálculos guardados');
    eq('Spaces around the text are kept', t('  Daily update '), '  Resumen del día ');
    eq('A formula name', t('Beam deflection, simply supported, even load'), 'Deflexión de viga, simplemente apoyada, carga uniforme');
    eq('A phrase with a number', t('3 days late'), '3 días de retraso');
    eq('One day is singular', t('1 day late'), '1 día de retraso');
    eq('Counts like "6 of 14 done"', t('6 of 14 done'), '6 de 14 hechos');
    eq('Pieces joined with · are each translated', t('2 lines · Total $30.00'), '2 líneas · Total $30.00');
    eq('A name you typed is never translated', t('Pier 4 inspection'), 'Pier 4 inspection');
    eq('Your name inside a message is kept', t('Saved to Pier 4 inspection.'), 'Guardado en Pier 4 inspection.');
    eq('Numbers and units are left alone', t('δ = 2.5 mm'), 'δ = 2.5 mm');
    eq('Every 6 months', t('Every 6 months'), 'Cada 6 meses');
    eq('The install title from the spec', t('Put Show My Work on your phone or computer'), 'Pon Show My Work en tu teléfono o computadora');
    eq('Search ignores accents', I.plain('Deflexión'), 'deflexion');
    if (L && L.daySummary) {
      const T = (d, h) => new Date(2026, 11, d, h).getTime();
      const st = { time: [{ jobId: 'p4', start: T(10, 8), end: T(10, 12) }], saved: [{ name: 'Torque', at: T(10, 9) }, { name: 'Beam deflection, simply supported, even load', at: T(10, 10) }], tasks: [], photos: [], jobs: [], reminders: [] };
      const es = L.daySummary(st, '2026-12-10', () => 'Pier 4 inspection', T(10, 20), 'es').lines.join(' ');
      eq('The daily update is written in Spanish', es, '4 horas de trabajo en Pier 4 inspection. Hice 2 cálculos: Torque y Deflexión de viga, simplemente apoyada, carga uniforme.');
      const en = L.daySummary(st, '2026-12-10', () => 'Pier 4 inspection', T(10, 20)).lines.join(' ');
      eq('English stays the default', en, '4 hours worked on Pier 4 inspection. Ran 2 calculations: Torque and Beam deflection, simply supported, even load.');
    }
    I.set('en');
    eq('In English nothing is changed', t('Saved calculations'), 'Saved calculations');
    if (chosen) I.set(was); else { try { localStorage.removeItem('showmywork.lang'); } catch (e) { /* ignore */ } }
  })();

  /* ---------- Backup file (stage 6) ---------- */
  (function () {
    const B = window.SMWBackup;
    if (!B) return;
    const good = { app: B.MARK, version: 1, made: '2026-12-11T10:00:00Z', data: { jobs: [{ id: 'j1', name: 'Pier 4' }], saved: [], photos: [{ id: 'p1' }] },
      photos: { 'p:p1': 'data:image/jpeg;base64,/9j/4AAQ', 't:p1': 'data:text/html;base64,PHNjcmlwdD4=', 'x:bad': 'data:image/png;base64,AAAA' } };
    const c = B.check(good);
    add('Backup', 'A good backup is accepted and counted', c.ok && c.counts.jobs === 1 && c.counts.photos === 1, JSON.stringify(c.counts));
    add('Backup', 'Only real pictures are imported (no web pages, no odd names)', Object.keys(c.photos).join(',') === 'p:p1' && c.badPhotos === 2, Object.keys(c.photos).join(','));
    add('Backup', 'Any other file is refused', !B.check({ hello: 1 }).ok && !B.check([1, 2]).ok && !B.check(null).ok, B.check({ hello: 1 }).msg);
    add('Backup', 'A backup from a newer app is refused, not half-read', !B.check(Object.assign({}, good, { version: 2 })).ok, B.check(Object.assign({}, good, { version: 2 })).msg);
    add('Backup', 'A damaged list is refused', !B.check(Object.assign({}, good, { data: { jobs: 'oops' } })).ok, '');
    const evil = JSON.parse('{"a":1,"__proto__":{"polluted":true},"b":{"constructor":{"x":1},"c":[{"__proto__":{"y":2}}]}}');
    const cl = B.clean(evil, 0);
    add('Backup', 'Tricky keys in a file cannot change how the app works', !('polluted' in {}) && !Object.prototype.hasOwnProperty.call(cl, '__proto__') && !Object.prototype.hasOwnProperty.call(cl.b, 'constructor') && cl.a === 1, JSON.stringify(cl));
  })();

  /* ---------- Photo measuring (stage 2) ---------- */
  (function () {
    const P = window.SMWPhotos;
    if (!P) return;
    const meta = { lines: [{ id: 'a', x1: 0, y1: 0, x2: 300, y2: 400 }, { id: 'b', x1: 10, y1: 10, x2: 10, y2: 260 }], scale: null };
    add('Photos', 'No scale gives no length', P.measure(meta, meta.lines[1]) === null, '');
    meta.scale = { lineId: 'a', value: 1000, unit: 'mm' }; // line a is 500 px = 1000 mm
    add('Photos', 'Scale 500 px = 1000 mm makes a 250 px line 500 mm', Math.abs(P.measure(meta, meta.lines[1]) - 500) < 1e-9, String(P.measure(meta, meta.lines[1])));
    add('Photos', 'Tap distance to a line', Math.abs(P.distToSeg(20, 100, meta.lines[1]) - 10) < 1e-9, String(P.distToSeg(20, 100, meta.lines[1])));
  })();

  /* ---------- Show results ---------- */
  const pass = results.filter(r => r.ok).length;
  const groups = [...new Set(results.map(r => r.group))];
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  document.getElementById('summary').innerHTML = `<b>${pass} of ${results.length} tests passed.</b> ${pass === results.length ? 'Everything matches the known answers.' : '<span style="color:#9a2f2f">Some tests failed (marked FAIL).</span>'}`;
  document.getElementById('out').innerHTML = groups.map(g => `<h2>${g} (${results.filter(r => r.group === g && r.ok).length} / ${results.filter(r => r.group === g).length})</h2>
    <table><tbody>${results.filter(r => r.group === g).map(r => `<tr class="${r.ok ? 'ok' : 'fail'}"><td>${r.ok ? 'PASS' : 'FAIL'}</td><td>${esc(r.name)}</td><td>${esc(r.detail)}</td></tr>`).join('')}</tbody></table>`).join('');
  window.SMW_TEST_RESULTS = { pass, total: results.length, failed: results.filter(r => !r.ok) };
})();
