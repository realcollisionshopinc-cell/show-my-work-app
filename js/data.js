/* =====================================================================
   Show My Work - DATA FILE
   Every built-in unit, formula and spec table lives in this one file so
   you can check or edit it. Rules:
   - Unit factors convert TO the SI unit (the first unit in each list).
     SI value = typed value × f + o   (o is only used for temperatures)
   - Formulas use the app's own math parser (never run as code).
     Signs: + - * / ^ ( ), sqrt sin cos tan ln log exp, pi.
   - Every table says where its numbers come from. Anything not taken
     from a standard is marked "typical".
   ===================================================================== */
(function (global) {
  'use strict';

  /* ---------------- QUANTITIES AND UNITS ----------------
     d = dimensions [mass, length, time, temperature, current]
     units: s = symbol, f = factor to SI, o = offset, a = other names you can type
     alts = units shown under an answer as "also" */
  var dims = {
    length: { name: 'Length', d: [0, 1, 0, 0, 0], alts: ['mm', 'in', 'ft', 'm'], units: [
      { s: 'm', f: 1, a: ['meter', 'meters', 'metre', 'metres'] },
      { s: 'mm', f: 1e-3, a: ['millimeter', 'millimeters'] },
      { s: 'cm', f: 1e-2, a: ['centimeter', 'centimeters'] },
      { s: 'µm', f: 1e-6, a: ['um', 'micron', 'microns'] },
      { s: 'km', f: 1e3, a: ['kilometer', 'kilometers'] },
      { s: 'in', f: 0.0254, a: ['inch', 'inches', '"'] },
      { s: 'ft', f: 0.3048, a: ['foot', 'feet', "'"] },
      { s: 'yd', f: 0.9144, a: ['yard', 'yards'] },
      { s: 'mi', f: 1609.344, a: ['mile', 'miles'] },
      { s: 'mil', f: 0.0000254, a: ['thou', 'mils'] }
    ] },
    area: { name: 'Area', d: [0, 2, 0, 0, 0], alts: ['mm²', 'in²', 'm²', 'ft²'], units: [
      { s: 'm²', f: 1, a: ['m2', 'sq m', 'square meters'] },
      { s: 'mm²', f: 1e-6, a: ['mm2', 'sq mm'] },
      { s: 'cm²', f: 1e-4, a: ['cm2'] },
      { s: 'in²', f: 6.4516e-4, a: ['in2', 'sq in', 'square inches'] },
      { s: 'ft²', f: 0.09290304, a: ['ft2', 'sq ft', 'square feet'] },
      { s: 'yd²', f: 0.83612736, a: ['yd2', 'sq yd'] },
      { s: 'acre', f: 4046.8564224, a: ['acres'] },
      { s: 'ha', f: 1e4, a: ['hectare', 'hectares'] }
    ] },
    volume: { name: 'Volume', d: [0, 3, 0, 0, 0], alts: ['L', 'gal', 'ft³', 'yd³'], units: [
      { s: 'm³', f: 1, a: ['m3', 'cubic meters'] },
      { s: 'L', f: 1e-3, a: ['l', 'liter', 'liters', 'litre', 'litres'] },
      { s: 'mL', f: 1e-6, a: ['ml', 'milliliter', 'milliliters'] },
      { s: 'cm³', f: 1e-6, a: ['cm3', 'cc'] },
      { s: 'in³', f: 1.6387064e-5, a: ['in3', 'cu in', 'cubic inches'] },
      { s: 'ft³', f: 0.028316846592, a: ['ft3', 'cu ft', 'cubic feet'] },
      { s: 'yd³', f: 0.764554857984, a: ['yd3', 'cu yd', 'cubic yards', 'yards of concrete'] },
      { s: 'gal', f: 3.785411784e-3, a: ['gallon', 'gallons', 'us gal'] },
      { s: 'qt', f: 9.46352946e-4, a: ['quart', 'quarts'] },
      { s: 'fl oz', f: 2.95735295625e-5, a: ['fluid ounce', 'fluid ounces'] },
      { s: 'gal (UK)', f: 4.54609e-3, a: ['imperial gallon', 'uk gal'] }
    ] },
    mass: { name: 'Mass', d: [1, 0, 0, 0, 0], alts: ['kg', 'lb'], units: [
      { s: 'kg', f: 1, a: ['kilogram', 'kilograms', 'kilo', 'kilos'] },
      { s: 'g', f: 1e-3, a: ['gram', 'grams'] },
      { s: 't', f: 1000, a: ['tonne', 'tonnes', 'metric ton'] },
      { s: 'lb', f: 0.45359237, a: ['lbm', 'pound', 'pounds'] },
      { s: 'oz', f: 0.028349523125, a: ['ounce', 'ounces'] },
      { s: 'ton (US)', f: 907.18474, a: ['short ton', 'ton'] },
      { s: 'slug', f: 14.593902937206, a: ['slugs'] }
    ] },
    force: { name: 'Force', d: [1, 1, -2, 0, 0], alts: ['N', 'kN', 'lbf'], units: [
      { s: 'N', f: 1, a: ['newton', 'newtons'] },
      { s: 'kN', f: 1000, a: ['kilonewton', 'kilonewtons'] },
      { s: 'lbf', f: 4.4482216152605, a: ['pound force', 'pounds force', 'lb force'] },
      { s: 'kip', f: 4448.2216152605, a: ['kips'] },
      { s: 'kgf', f: 9.80665, a: ['kilogram force'] },
      { s: 'ozf', f: 0.27801385095378, a: ['ounce force'] }
    ] },
    pressure: { name: 'Pressure / stress', d: [1, -1, -2, 0, 0], alts: ['MPa', 'psi', 'kPa', 'bar'], units: [
      { s: 'Pa', f: 1, a: ['pascal', 'pascals', 'N/m²', 'n/m2'] },
      { s: 'kPa', f: 1e3, a: ['kilopascal'] },
      { s: 'MPa', f: 1e6, a: ['megapascal', 'N/mm²', 'n/mm2'] },
      { s: 'GPa', f: 1e9, a: ['gigapascal'] },
      { s: 'bar', f: 1e5, a: ['bars'] },
      { s: 'mbar', f: 100, a: ['millibar'] },
      { s: 'psi', f: 6894.757293168, a: ['lb/in²', 'lb/in2', 'lbf/in²', 'pounds per square inch'] },
      { s: 'ksi', f: 6894757.293168, a: ['kip/in²'] },
      { s: 'psf', f: 47.880258980336, a: ['lb/ft²', 'lb/ft2'] },
      { s: 'atm', f: 101325, a: ['atmosphere', 'atmospheres'] },
      { s: 'inHg', f: 3386.38864, a: ['in hg', 'inches of mercury'] },
      { s: 'inH₂O', f: 249.08891, a: ['inh2o', 'in h2o', 'in wc', 'inches of water'] },
      { s: 'mmHg', f: 133.322387415, a: ['mm hg', 'torr'] },
      { s: 'kgf/cm²', f: 98066.5, a: ['kgf/cm2', 'kg/cm2'] }
    ] },
    torque: { name: 'Torque / moment', d: [1, 2, -2, 0, 0], alts: ['N·m', 'lbf·ft', 'lbf·in'], units: [
      { s: 'N·m', f: 1, a: ['nm', 'n.m', 'n-m', 'n m', 'newton meter', 'newton meters'] },
      { s: 'kN·m', f: 1000, a: ['knm', 'kn.m', 'kn-m'] },
      { s: 'N·mm', f: 1e-3, a: ['nmm', 'n.mm', 'n-mm'] },
      { s: 'lbf·ft', f: 1.3558179483314, a: ['lb-ft', 'lb ft', 'lbft', 'ft-lb', 'ft lb', 'ft·lbf', 'foot pounds', 'lb·ft'] },
      { s: 'lbf·in', f: 0.1129848290276, a: ['lb-in', 'lb in', 'in-lb', 'in lb', 'inch pounds', 'lb·in'] },
      { s: 'ozf·in', f: 0.0070615518142, a: ['oz-in', 'oz in'] },
      { s: 'kgf·m', f: 9.80665, a: ['kgm', 'kgf-m'] }
    ] },
    energy: { name: 'Energy / work', d: [1, 2, -2, 0, 0], alts: ['kJ', 'kWh', 'BTU', 'ft·lbf'], units: [
      { s: 'J', f: 1, a: ['joule', 'joules'] },
      { s: 'kJ', f: 1e3, a: ['kilojoule', 'kilojoules'] },
      { s: 'MJ', f: 1e6, a: ['megajoule'] },
      { s: 'Wh', f: 3600, a: ['watt hour', 'watt hours'] },
      { s: 'kWh', f: 3.6e6, a: ['kilowatt hour', 'kilowatt hours'] },
      { s: 'cal', f: 4.184, a: ['calorie', 'calories'] },
      { s: 'kcal', f: 4184, a: ['kilocalorie', 'kilocalories', 'food calories'] },
      { s: 'BTU', f: 1055.05585262, a: ['btu', 'btus'] },
      { s: 'ft·lbf', f: 1.3558179483314, a: ['ft-lbf', 'foot pound force'] }
    ] },
    power: { name: 'Power', d: [1, 2, -3, 0, 0], alts: ['kW', 'hp', 'W', 'BTU/h'], units: [
      { s: 'W', f: 1, a: ['watt', 'watts'] },
      { s: 'kW', f: 1e3, a: ['kilowatt', 'kilowatts'] },
      { s: 'MW', f: 1e6, a: ['megawatt', 'megawatts'] },
      { s: 'hp', f: 745.69987158227, a: ['horsepower', 'bhp'] },
      { s: 'hp (metric)', f: 735.49875, a: ['ps', 'metric horsepower'] },
      { s: 'BTU/h', f: 0.29307107017222, a: ['btu/hr', 'btuh', 'btu per hour'] },
      { s: 'ft·lbf/s', f: 1.3558179483314, a: ['ft-lbf/s', 'ft lb/s'] },
      { s: 'ton (refrig.)', f: 3516.8528420667, a: ['tons of refrigeration', 'tr'] }
    ] },
    speed: { name: 'Speed', d: [0, 1, -1, 0, 0], alts: ['m/s', 'ft/s', 'mph', 'km/h'], units: [
      { s: 'm/s', f: 1, a: ['meters per second'] },
      { s: 'km/h', f: 1 / 3.6, a: ['kph', 'kmh'] },
      { s: 'ft/s', f: 0.3048, a: ['fps', 'feet per second'] },
      { s: 'ft/min', f: 0.00508, a: ['fpm', 'sfm', 'feet per minute'] },
      { s: 'mph', f: 0.44704, a: ['miles per hour'] },
      { s: 'knot', f: 1852 / 3600, a: ['knots', 'kn', 'kt'] }
    ] },
    angspeed: { name: 'Rotational speed', d: [0, 0, -1, 0, 0], alts: ['rpm', 'rad/s'], units: [
      { s: 'rad/s', f: 1, a: ['radians per second'] },
      { s: 'rpm', f: 2 * Math.PI / 60, a: ['rev/min', 'r/min'] },
      { s: 'rev/s', f: 2 * Math.PI, a: ['rps', 'hz (rotation)'] },
      { s: 'deg/s', f: Math.PI / 180, a: ['°/s'] }
    ] },
    accel: { name: 'Acceleration', d: [0, 1, -2, 0, 0], alts: ['m/s²', 'ft/s²'], units: [
      { s: 'm/s²', f: 1, a: ['m/s2'] },
      { s: 'ft/s²', f: 0.3048, a: ['ft/s2'] },
      { s: 'g₀', f: 9.80665, a: ['gee', 'standard gravity'] }
    ] },
    flow: { name: 'Flow (volume per time)', d: [0, 3, -1, 0, 0], alts: ['L/min', 'gpm', 'm³/h', 'cfm'], units: [
      { s: 'm³/s', f: 1, a: ['m3/s', 'cumecs'] },
      { s: 'm³/h', f: 1 / 3600, a: ['m3/h', 'm3/hr'] },
      { s: 'L/s', f: 1e-3, a: ['l/s', 'lps'] },
      { s: 'L/min', f: 1e-3 / 60, a: ['l/min', 'lpm'] },
      { s: 'gpm', f: 3.785411784e-3 / 60, a: ['gal/min', 'us gpm'] },
      { s: 'cfm', f: 0.028316846592 / 60, a: ['ft³/min', 'ft3/min'] },
      { s: 'ft³/s', f: 0.028316846592, a: ['ft3/s', 'cfs'] }
    ] },
    density: { name: 'Density', d: [1, -3, 0, 0, 0], alts: ['kg/m³', 'lb/ft³'], units: [
      { s: 'kg/m³', f: 1, a: ['kg/m3'] },
      { s: 'g/cm³', f: 1000, a: ['g/cm3', 'g/cc'] },
      { s: 'lb/ft³', f: 16.018463373960, a: ['lb/ft3', 'pcf'] },
      { s: 'lb/in³', f: 27679.904710191, a: ['lb/in3'] }
    ] },
    viscosity: { name: 'Viscosity (dynamic)', d: [1, -1, -1, 0, 0], alts: ['Pa·s', 'cP'], units: [
      { s: 'Pa·s', f: 1, a: ['pa.s', 'pa s', 'n·s/m²'] },
      { s: 'cP', f: 1e-3, a: ['cp', 'centipoise', 'mPa·s', 'mpa.s', 'mpa s'] },
      { s: 'poise', f: 0.1, a: ['P (poise)'] },
      { s: 'lbf·s/ft²', f: 47.880258980336, a: ['lbf s/ft2', 'reyn-ft'] }
    ] },
    temp: { name: 'Temperature', d: [0, 0, 0, 1, 0], alts: ['°C', '°F', 'K'], units: [
      { s: 'K', f: 1, o: 0, a: ['kelvin'] },
      { s: '°C', f: 1, o: 273.15, a: ['c', 'degc', 'deg c', 'celsius'] },
      { s: '°F', f: 5 / 9, o: 459.67 * 5 / 9, a: ['f', 'degf', 'deg f', 'fahrenheit'] },
      { s: '°R', f: 5 / 9, o: 0, a: ['rankine'] }
    ] },
    tempdiff: { name: 'Temperature change', d: [0, 0, 0, 1, 0], alts: ['Δ°C', 'Δ°F'], units: [
      { s: 'K', f: 1 },
      { s: 'Δ°C', f: 1, a: ['delta c', 'delta °c'] },
      { s: 'Δ°F', f: 5 / 9, a: ['delta f', 'delta °f'] }
    ] },
    conductivity: { name: 'Thermal conductivity', d: [1, 1, -3, -1, 0], alts: ['W/(m·K)', 'BTU/(h·ft·°F)'], units: [
      { s: 'W/(m·K)', f: 1, a: ['w/mk', 'w/m·k', 'w/m-k'] },
      { s: 'BTU/(h·ft·°F)', f: 1.7307346663713, a: ['btu/hr-ft-f', 'btu/h·ft·°f'] }
    ] },
    htc: { name: 'Heat transfer coefficient', d: [1, 0, -3, -1, 0], alts: ['W/(m²·K)', 'BTU/(h·ft²·°F)'], units: [
      { s: 'W/(m²·K)', f: 1, a: ['w/m2k', 'w/m²k', 'w/m2-k'] },
      { s: 'BTU/(h·ft²·°F)', f: 5.6782633411134, a: ['btu/hr-ft2-f'] }
    ] },
    expansion: { name: 'Thermal expansion', d: [0, 0, 0, -1, 0], alts: ['µm/(m·°C)', 'µin/(in·°F)'], units: [
      { s: '1/K', f: 1, a: ['/k', 'per k'] },
      { s: 'µm/(m·°C)', f: 1e-6, a: ['um/m-c', 'µm/m·°c', 'ppm/°c', 'ppm/c', 'ppm/k'] },
      { s: 'µin/(in·°F)', f: 1.8e-6, a: ['uin/in-f', 'µin/in·°f', 'ppm/°f', 'ppm/f'] },
      { s: '1/°F', f: 1.8, a: ['/f', 'per °f'] }
    ] },
    inertia: { name: 'Second moment of area', d: [0, 4, 0, 0, 0], alts: ['mm⁴', 'in⁴'], units: [
      { s: 'm⁴', f: 1, a: ['m4', 'm^4'] },
      { s: 'mm⁴', f: 1e-12, a: ['mm4', 'mm^4'] },
      { s: 'cm⁴', f: 1e-8, a: ['cm4', 'cm^4'] },
      { s: 'in⁴', f: 4.162314256e-7, a: ['in4', 'in^4'] }
    ] },
    lineload: { name: 'Load per length', d: [1, 0, -2, 0, 0], alts: ['kN/m', 'lbf/ft'], units: [
      { s: 'N/m', f: 1, a: ['n/m'] },
      { s: 'kN/m', f: 1000, a: ['kn/m'] },
      { s: 'N/mm', f: 1000, a: ['n/mm'] },
      { s: 'lbf/ft', f: 14.593902937206, a: ['lb/ft', 'plf'] },
      { s: 'lbf/in', f: 175.12683524647, a: ['lb/in', 'pli'] },
      { s: 'kip/ft', f: 14593.902937206, a: ['klf'] }
    ] },
    voltage: { name: 'Voltage', d: [1, 2, -3, 0, -1], alts: ['V', 'mV'], units: [
      { s: 'V', f: 1, a: ['volt', 'volts', 'v'] },
      { s: 'mV', f: 1e-3, a: ['millivolt', 'millivolts'] },
      { s: 'kV', f: 1e3, a: ['kilovolt', 'kilovolts'] }
    ] },
    current: { name: 'Current', d: [0, 0, 0, 0, 1], alts: ['A', 'mA'], units: [
      { s: 'A', f: 1, a: ['amp', 'amps', 'ampere', 'amperes', 'a'] },
      { s: 'mA', f: 1e-3, a: ['milliamp', 'milliamps'] },
      { s: 'µA', f: 1e-6, a: ['ua', 'microamp', 'microamps'] }
    ] },
    resistance: { name: 'Resistance', d: [1, 2, -3, 0, -2], alts: ['Ω', 'kΩ'], units: [
      { s: 'Ω', f: 1, a: ['ohm', 'ohms'] },
      { s: 'kΩ', f: 1e3, a: ['kohm', 'kohms', 'k ohm'] },
      { s: 'MΩ', f: 1e6, a: ['mohm', 'megohm', 'megohms'] }
    ] },
    time: { name: 'Time', d: [0, 0, 1, 0, 0], alts: ['s', 'min', 'h'], units: [
      { s: 's', f: 1, a: ['sec', 'second', 'seconds'] },
      { s: 'min', f: 60, a: ['minute', 'minutes'] },
      { s: 'h', f: 3600, a: ['hr', 'hour', 'hours'] }
    ] },
    none: { name: 'No unit', d: [0, 0, 0, 0, 0], alts: [], units: [
      { s: '', f: 1, a: ['none', '-', 'ratio', 'number'] },
      { s: '%', f: 0.01, a: ['percent'] }
    ] },
    wire: { name: 'Wire gauge', special: true, d: [0, 1, 0, 0, 0], alts: [], units: [
      { s: 'AWG' }, { s: 'mm²' }, { s: 'kcmil' }, { s: 'mm dia' }, { s: 'in dia' }
    ] }
  };

  /* ---------------- UNIT CONVERTER TABS (in this order) ---------------- */
  var converter = [
    { id: 'pressure', dim: 'pressure', from: 'psi', to: 'kPa' },
    { id: 'torque', dim: 'torque', from: 'lbf·ft', to: 'N·m' },
    { id: 'force', dim: 'force', from: 'lbf', to: 'N' },
    { id: 'flow', dim: 'flow', from: 'gpm', to: 'L/min' },
    { id: 'length', dim: 'length', from: 'in', to: 'mm' },
    { id: 'area', dim: 'area', from: 'in²', to: 'mm²' },
    { id: 'volume', dim: 'volume', from: 'gal', to: 'L' },
    { id: 'mass', dim: 'mass', from: 'lb', to: 'kg' },
    { id: 'temp', dim: 'temp', from: '°F', to: '°C' },
    { id: 'power', dim: 'power', from: 'hp', to: 'kW' },
    { id: 'energy', dim: 'energy', from: 'BTU', to: 'kJ' },
    { id: 'speed', dim: 'speed', from: 'mph', to: 'km/h' },
    { id: 'wire', dim: 'wire', from: 'AWG', to: 'mm²' }
  ];

  /* ---------------- FORMULA GROUPS ---------------- */
  var categories = [
    { id: 'stress', name: 'Stress and strength' },
    { id: 'beams', name: 'Beams and sections' },
    { id: 'torque', name: 'Torque and power' },
    { id: 'motion', name: 'Energy and motion' },
    { id: 'drives', name: 'Gears and pulleys' },
    { id: 'fluids', name: 'Fluids' },
    { id: 'heat', name: 'Heat' },
    { id: 'elec', name: 'Electrical' },
    { id: 'general', name: 'General' }
  ];

  /* ---------------- FORMULAS ----------------
     vars: symbol -> [what it is, quantity, default unit, default value (optional)]
     The symbol before "=" is the answer. Any variable can be solved for. */
  var formulas = [
    { id: 'stress', cat: 'stress', name: 'Normal stress', eq: 'σ = F / A',
      vars: { 'σ': ['stress', 'pressure', 'MPa'], F: ['force', 'force', 'N'], A: ['area', 'area', 'mm²'] },
      note: 'Average tension or compression stress on a cross-section.' },
    { id: 'shear', cat: 'stress', name: 'Shear stress', eq: 'τ = F / A',
      vars: { 'τ': ['shear stress', 'pressure', 'MPa'], F: ['shear force', 'force', 'N'], A: ['area in shear', 'area', 'mm²'] },
      note: 'Average shear stress, for example on a pin or bolt (use the area of each shear plane).' },
    { id: 'strain', cat: 'stress', name: 'Strain', eq: 'ε = ΔL / L',
      vars: { 'ε': ['strain', 'none', ''], 'ΔL': ['change in length', 'length', 'mm'], L: ['original length', 'length', 'mm'] },
      note: 'Strain has no unit. 0.001 strain is 1000 microstrain.' },
    { id: 'hooke', cat: 'stress', name: 'Hooke\'s law', eq: 'σ = E * ε',
      vars: { 'σ': ['stress', 'pressure', 'MPa'], E: ['elastic modulus', 'pressure', 'GPa'], 'ε': ['strain', 'none', ''] },
      note: 'Only valid below the yield point. Steel E is about 200 GPa (29,000 ksi).' },
    { id: 'fos', cat: 'stress', name: 'Factor of safety', eq: 'n = Sy / σ',
      vars: { n: ['factor of safety', 'none', ''], Sy: ['yield strength', 'pressure', 'MPa'], 'σ': ['working stress', 'pressure', 'MPa'] },
      note: 'Above 1 means the stress is below yield. Your code or spec sets the minimum.' },
    { id: 'bending', cat: 'beams', name: 'Bending stress', eq: 'σ = M * c / I',
      vars: { 'σ': ['bending stress', 'pressure', 'MPa'], M: ['bending moment', 'torque', 'N·m'], c: ['distance from neutral axis to edge', 'length', 'mm'], I: ['second moment of area', 'inertia', 'mm⁴'] },
      note: 'Largest stress is at the outer edge. For a symmetric section, c is half the depth.' },
    { id: 'i_rect', cat: 'beams', name: 'Second moment of area, rectangle', eq: 'I = b * h^3 / 12',
      vars: { I: ['second moment of area', 'inertia', 'mm⁴'], b: ['width', 'length', 'mm'], h: ['height (in the bending direction)', 'length', 'mm'] },
      note: 'About the centroid, bending about the axis parallel to the width.' },
    { id: 'i_round', cat: 'beams', name: 'Second moment of area, round bar', eq: 'I = pi * d^4 / 64',
      vars: { I: ['second moment of area', 'inertia', 'mm⁴'], d: ['diameter', 'length', 'mm'] },
      note: 'Solid round section about its centroid.' },
    { id: 'defl_ss_point', cat: 'beams', name: 'Beam deflection, simply supported, center load', eq: 'δ = P * L^3 / (48 * E * I)',
      vars: { 'δ': ['deflection at center', 'length', 'mm'], P: ['load at center', 'force', 'kN'], L: ['span', 'length', 'm'], E: ['elastic modulus', 'pressure', 'GPa'], I: ['second moment of area', 'inertia', 'mm⁴'] },
      note: 'Single point load at mid-span, pinned at both ends. Elastic, small deflections.' },
    { id: 'defl_ss_udl', cat: 'beams', name: 'Beam deflection, simply supported, even load', eq: 'δ = 5 * w * L^4 / (384 * E * I)',
      vars: { 'δ': ['deflection at center', 'length', 'mm'], w: ['load per length', 'lineload', 'kN/m'], L: ['span', 'length', 'm'], E: ['elastic modulus', 'pressure', 'GPa'], I: ['second moment of area', 'inertia', 'mm⁴'] },
      note: 'Load spread evenly along the whole span, pinned at both ends.' },
    { id: 'defl_cant', cat: 'beams', name: 'Beam deflection, cantilever, end load', eq: 'δ = P * L^3 / (3 * E * I)',
      vars: { 'δ': ['deflection at free end', 'length', 'mm'], P: ['load at free end', 'force', 'kN'], L: ['length', 'length', 'm'], E: ['elastic modulus', 'pressure', 'GPa'], I: ['second moment of area', 'inertia', 'mm⁴'] },
      note: 'Fixed at one end, point load at the free end.' },
    { id: 'torque', cat: 'torque', name: 'Torque', eq: 'T = F * r',
      vars: { T: ['torque', 'torque', 'N·m'], F: ['force', 'force', 'N'], r: ['lever arm (radius)', 'length', 'm'] },
      note: 'Force at right angles to the lever arm.' },
    { id: 'torsion', cat: 'torque', name: 'Torsional shear stress', eq: 'τ = T * r / J',
      vars: { 'τ': ['shear stress at outer surface', 'pressure', 'MPa'], T: ['torque', 'torque', 'N·m'], r: ['outer radius', 'length', 'mm'], J: ['polar moment of area', 'inertia', 'mm⁴'] },
      note: 'Round shafts. For a solid shaft J = π d⁴ / 32 (see the next formula).' },
    { id: 'j_round', cat: 'torque', name: 'Polar moment of area, solid round', eq: 'J = pi * d^4 / 32',
      vars: { J: ['polar moment of area', 'inertia', 'mm⁴'], d: ['diameter', 'length', 'mm'] },
      note: 'Solid round shaft.' },
    { id: 'bolt_torque', cat: 'torque', name: 'Bolt tightening torque', eq: 'T = K * D * F',
      vars: { T: ['tightening torque', 'torque', 'lbf·ft'], K: ['nut factor (about 0.2 dry, 0.15 oiled)', 'none', '', 0.2], D: ['nominal bolt diameter', 'length', 'in'], F: ['clamp load (preload)', 'force', 'lbf'] },
      note: 'Short-form torque equation. K is a typical value and changes a lot with finish and lube. Follow the maker\'s torque spec when there is one.' },
    { id: 'shaft_power', cat: 'torque', name: 'Shaft power', eq: 'P = T * ω',
      vars: { P: ['power', 'power', 'kW'], T: ['torque', 'torque', 'N·m'], 'ω': ['shaft speed', 'angspeed', 'rpm'] },
      note: 'Same as hp = lbf·ft × rpm ÷ 5252 and kW = N·m × rpm ÷ 9549. The units are handled for you.' },
    { id: 'work', cat: 'motion', name: 'Work', eq: 'W = F * d',
      vars: { W: ['work', 'energy', 'J'], F: ['force', 'force', 'N'], d: ['distance moved', 'length', 'm'] },
      note: 'Force in the direction of motion.' },
    { id: 'ke', cat: 'motion', name: 'Kinetic energy', eq: 'KE = 0.5 * m * v^2',
      vars: { KE: ['kinetic energy', 'energy', 'J'], m: ['mass', 'mass', 'kg'], v: ['speed', 'speed', 'm/s'] },
      note: 'Energy of a moving mass.' },
    { id: 'pe', cat: 'motion', name: 'Potential energy', eq: 'PE = m * g * h',
      vars: { PE: ['potential energy', 'energy', 'J'], m: ['mass', 'mass', 'kg'], g: ['gravity', 'accel', 'm/s²', 9.80665], h: ['height', 'length', 'm'] },
      note: 'Energy gained by lifting a mass. Standard gravity is 9.80665 m/s².' },
    { id: 'gear_ratio', cat: 'drives', name: 'Gear ratio', eq: 'GR = Nout / Nin',
      vars: { GR: ['gear ratio', 'none', ''], Nout: ['teeth on driven gear', 'none', ''], Nin: ['teeth on driving gear', 'none', ''] },
      note: 'A ratio above 1 slows the output down and multiplies torque.' },
    { id: 'gear_speed', cat: 'drives', name: 'Gear output speed', eq: 'n2 = n1 * N1 / N2',
      vars: { n2: ['output speed', 'angspeed', 'rpm'], n1: ['input speed', 'angspeed', 'rpm'], N1: ['teeth on driving gear', 'none', ''], N2: ['teeth on driven gear', 'none', ''] },
      note: 'Simple gear pair.' },
    { id: 'pulley', cat: 'drives', name: 'Pulley speed', eq: 'n2 = n1 * D1 / D2',
      vars: { n2: ['driven pulley speed', 'angspeed', 'rpm'], n1: ['driving pulley speed', 'angspeed', 'rpm'], D1: ['driving pulley diameter', 'length', 'in'], D2: ['driven pulley diameter', 'length', 'in'] },
      note: 'Belt drive, ignoring belt slip.' },
    { id: 'pressure', cat: 'fluids', name: 'Pressure', eq: 'p = F / A',
      vars: { p: ['pressure', 'pressure', 'psi'], F: ['force', 'force', 'lbf'], A: ['area', 'area', 'in²'] },
      note: 'Force spread over an area.' },
    { id: 'cyl_force', cat: 'fluids', name: 'Hydraulic cylinder force', eq: 'F = p * pi * d^2 / 4',
      vars: { F: ['push force', 'force', 'lbf'], p: ['pressure', 'pressure', 'psi'], d: ['bore diameter', 'length', 'in'] },
      note: 'Theoretical push force (no friction). For pull, use the bore area minus the rod area.' },
    { id: 'pipe_flow', cat: 'fluids', name: 'Flow in a pipe', eq: 'Q = pi * d^2 / 4 * v',
      vars: { Q: ['flow rate', 'flow', 'L/min'], d: ['pipe inside diameter', 'length', 'mm'], v: ['average flow speed', 'speed', 'm/s'] },
      note: 'Flow = area × average speed. Use the inside diameter.' },
    { id: 'reynolds', cat: 'fluids', name: 'Reynolds number', eq: 'Re = ρ * v * d / μ',
      vars: { Re: ['Reynolds number', 'none', ''], 'ρ': ['fluid density', 'density', 'kg/m³', 998], v: ['average flow speed', 'speed', 'm/s'], d: ['pipe inside diameter', 'length', 'mm'], 'μ': ['dynamic viscosity', 'viscosity', 'cP', 1.002] },
      note: 'Below about 2300 the flow is usually smooth (laminar). Above about 4000 it is turbulent. Defaults are water at 20 °C.' },
    { id: 'darcy', cat: 'fluids', name: 'Pipe friction loss (Darcy–Weisbach)', eq: 'Δp = f * (L / d) * ρ * v^2 / 2',
      vars: { 'Δp': ['pressure drop', 'pressure', 'kPa'], f: ['Darcy friction factor', 'none', '', 0.02], L: ['pipe length', 'length', 'm'], d: ['pipe inside diameter', 'length', 'mm'], 'ρ': ['fluid density', 'density', 'kg/m³', 998], v: ['average flow speed', 'speed', 'm/s'] },
      note: 'f depends on the Reynolds number and pipe roughness (Moody chart). Laminar flow: f = 64 ÷ Re.' },
    { id: 'conduction', cat: 'heat', name: 'Heat conduction', eq: 'Q = k * A * ΔT / L',
      vars: { Q: ['heat flow', 'power', 'W'], k: ['thermal conductivity', 'conductivity', 'W/(m·K)'], A: ['area', 'area', 'm²'], 'ΔT': ['temperature difference', 'tempdiff', 'Δ°C'], L: ['thickness', 'length', 'mm'] },
      note: 'Steady heat flow through a flat wall.' },
    { id: 'convection', cat: 'heat', name: 'Heat convection', eq: 'Q = h * A * ΔT',
      vars: { Q: ['heat flow', 'power', 'W'], h: ['heat transfer coefficient', 'htc', 'W/(m²·K)'], A: ['surface area', 'area', 'm²'], 'ΔT': ['surface to fluid temperature difference', 'tempdiff', 'Δ°C'] },
      note: 'Newton\'s law of cooling.' },
    { id: 'expansion', cat: 'heat', name: 'Thermal expansion', eq: 'ΔL = α * L * ΔT',
      vars: { 'ΔL': ['change in length', 'length', 'mm'], 'α': ['expansion coefficient', 'expansion', 'µm/(m·°C)'], L: ['original length', 'length', 'm'], 'ΔT': ['temperature change', 'tempdiff', 'Δ°C'] },
      note: 'Steel is about 12 µm/(m·°C). See the Material properties table.' },
    { id: 'ohm', cat: 'elec', name: 'Ohm\'s law', eq: 'V = I * R',
      vars: { V: ['voltage', 'voltage', 'V'], I: ['current', 'current', 'A'], R: ['resistance', 'resistance', 'Ω'] },
      note: 'Solve for any one of the three.' },
    { id: 'power_dc', cat: 'elec', name: 'Electrical power', eq: 'P = V * I',
      vars: { P: ['power', 'power', 'W'], V: ['voltage', 'voltage', 'V'], I: ['current', 'current', 'A'] },
      note: 'DC, or AC with a resistive load (power factor 1).' },
    { id: 'divider', cat: 'elec', name: 'Voltage divider', eq: 'Vout = Vin * R2 / (R1 + R2)',
      vars: { Vout: ['output voltage', 'voltage', 'V'], Vin: ['input voltage', 'voltage', 'V'], R1: ['top resistor', 'resistance', 'kΩ'], R2: ['bottom resistor', 'resistance', 'kΩ'] },
      note: 'No load on the output.' },
    { id: 'led', cat: 'elec', name: 'LED resistor', eq: 'R = (Vs - Vf) / I',
      vars: { R: ['series resistor', 'resistance', 'Ω'], Vs: ['supply voltage', 'voltage', 'V'], Vf: ['LED forward voltage', 'voltage', 'V'], I: ['LED current', 'current', 'mA'] },
      note: 'Pick the next standard resistor value up. Typical red LED Vf is about 2 V; check the datasheet.' },
    { id: 'resistor_code', cat: 'elec', name: 'Resistor color code', special: 'resistor', eq: '',
      vars: {},
      note: '4-band code (IEC 60062): two digits, multiplier, tolerance.' },
    { id: 'concrete', cat: 'general', name: 'Concrete volume (slab)', eq: 'V = L * W * t',
      vars: { V: ['concrete volume', 'volume', 'yd³'], L: ['length', 'length', 'ft'], W: ['width', 'length', 'ft'], t: ['thickness', 'length', 'in'] },
      note: 'Order extra for waste and uneven ground (often 5 to 10 percent).' }
  ];

  /* ---------------- RESISTOR COLOR CODE (IEC 60062) ---------------- */
  var resistorColors = [
    { c: 'Black', hex: '#1d1d1d', digit: 0, mult: 1 },
    { c: 'Brown', hex: '#6b3e1f', digit: 1, mult: 10, tol: 1 },
    { c: 'Red', hex: '#b3261e', digit: 2, mult: 100, tol: 2 },
    { c: 'Orange', hex: '#d9731a', digit: 3, mult: 1e3 },
    { c: 'Yellow', hex: '#e8c51e', digit: 4, mult: 1e4 },
    { c: 'Green', hex: '#2f7d3a', digit: 5, mult: 1e5, tol: 0.5 },
    { c: 'Blue', hex: '#2459b8', digit: 6, mult: 1e6, tol: 0.25 },
    { c: 'Violet', hex: '#7a3fa8', digit: 7, mult: 1e7, tol: 0.1 },
    { c: 'Gray', hex: '#808080', digit: 8, mult: 1e8, tol: 0.05 },
    { c: 'White', hex: '#f4f4f4', digit: 9, mult: 1e9 },
    { c: 'Gold', hex: '#b8962e', mult: 0.1, tol: 5 },
    { c: 'Silver', hex: '#b5b5b5', mult: 0.01, tol: 10 }
  ];

  /* ---------------- SPEC TABLE SOURCE NUMBERS ----------------
     Raw numbers from standards. Tables below are built from them. */

  // Tensile stress areas, ASME B1.1 (Unified inch screw threads)
  var inchBolts = [
    // size, diameter (in), UNC tpi, UNC As (in²), UNF tpi, UNF As (in²), hex bolt wrench (ASME B18.2.1), UNC tap drill, UNF tap drill
    ['1/4', 0.25, 20, 0.0318, 28, 0.0364, '7/16', '#7 (0.201)', '#3 (0.213)'],
    ['5/16', 0.3125, 18, 0.0524, 24, 0.0580, '1/2', 'F (0.257)', 'I (0.272)'],
    ['3/8', 0.375, 16, 0.0775, 24, 0.0878, '9/16', '5/16 (0.3125)', 'Q (0.332)'],
    ['7/16', 0.4375, 14, 0.1063, 20, 0.1187, '5/8', 'U (0.368)', '25/64 (0.3906)'],
    ['1/2', 0.5, 13, 0.1419, 20, 0.1599, '3/4', '27/64 (0.4219)', '29/64 (0.4531)'],
    ['9/16', 0.5625, 12, 0.182, 18, 0.203, '13/16', '31/64 (0.4844)', '33/64 (0.5156)'],
    ['5/8', 0.625, 11, 0.226, 18, 0.256, '15/16', '17/32 (0.5312)', '37/64 (0.5781)'],
    ['3/4', 0.75, 10, 0.334, 16, 0.373, '1-1/8', '21/32 (0.6562)', '11/16 (0.6875)'],
    ['7/8', 0.875, 9, 0.462, 14, 0.509, '1-5/16', '49/64 (0.7656)', '13/16 (0.8125)'],
    ['1', 1.0, 8, 0.606, 12, 0.663, '1-1/2', '7/8 (0.875)', '59/64 (0.9219)']
  ];
  // Proof strength, SAE J429 (psi). [grade, max size it applies to (in), proof psi]
  var saeProof = {
    '2': [[0.75, 55000], [1.5, 33000]],
    '5': [[1.0, 85000], [1.5, 74000]],
    '8': [[1.5, 120000]]
  };
  // Metric coarse threads: size, d (mm), pitch, As (mm²) ISO 898-1, wrench (ISO 4014/4017), tap drill
  var metricBolts = [
    ['M5', 5, 0.8, 14.2, 8, 4.2],
    ['M6', 6, 1.0, 20.1, 10, 5.0],
    ['M8', 8, 1.25, 36.6, 13, 6.8],
    ['M10', 10, 1.5, 58.0, 16, 8.5],
    ['M12', 12, 1.75, 84.3, 18, 10.2],
    ['M14', 14, 2.0, 115, 21, 12.0],
    ['M16', 16, 2.0, 157, 24, 14.0],
    ['M20', 20, 2.5, 245, 30, 17.5],
    ['M24', 24, 3.0, 353, 36, 21.0],
    ['M30', 30, 3.5, 561, 46, 26.5]
  ];
  // Proof stress, ISO 898-1 (MPa). [class, max d (mm), proof MPa]
  var isoProof = {
    '8.8': [[16, 580], [999, 600]],
    '10.9': [[999, 830]],
    '12.9': [[999, 970]]
  };
  // Typical torque assumptions (NOT from a standard)
  var torqueAssumptions = { preloadFraction: 0.75, kDry: 0.20, kLube: 0.15 };

  function proofFor(table, key, size) {
    var list = table[key];
    for (var i = 0; i < list.length; i++) if (size <= list[i][0] + 1e-9) return list[i][1];
    return null;
  }
  function r0(x) { return Math.round(x); }

  function buildInchTorque() {
    var rows = [];
    ['2', '5', '8'].forEach(function (g) {
      inchBolts.forEach(function (b) {
        [['UNC', b[2], b[3]], ['UNF', b[4], b[5]]].forEach(function (t) {
          var proof = proofFor(saeProof, g, b[1]);
          var proofLoad = proof * t[2];
          var clamp = proofLoad * torqueAssumptions.preloadFraction;
          rows.push(['Grade ' + g, b[0] + '-' + t[1] + ' ' + t[0], t[2], r0(proofLoad), r0(clamp),
            r0(torqueAssumptions.kDry * b[1] * clamp / 12), r0(torqueAssumptions.kLube * b[1] * clamp / 12)]);
        });
      });
    });
    return rows;
  }
  function buildMetricTorque() {
    var rows = [];
    ['8.8', '10.9', '12.9'].forEach(function (c) {
      metricBolts.forEach(function (b) {
        var proof = proofFor(isoProof, c, b[1]);
        var proofLoadN = proof * b[3];
        var clamp = proofLoadN * torqueAssumptions.preloadFraction;
        rows.push(['Class ' + c, b[0] + ' × ' + b[2], b[3], Math.round(proofLoadN / 100) / 10, Math.round(clamp / 100) / 10,
          r0(torqueAssumptions.kDry * b[1] / 1000 * clamp), r0(torqueAssumptions.kLube * b[1] / 1000 * clamp)]);
      });
    });
    return rows;
  }

  // Pipe sizes, ASME B36.10M: NPS, OD (in), wall sch 40 (in), wall sch 80 (in)
  var pipe = [
    ['1/8', 0.405, 0.068, 0.095], ['1/4', 0.540, 0.088, 0.119], ['3/8', 0.675, 0.091, 0.126],
    ['1/2', 0.840, 0.109, 0.147], ['3/4', 1.050, 0.113, 0.154], ['1', 1.315, 0.133, 0.179],
    ['1-1/4', 1.660, 0.140, 0.191], ['1-1/2', 1.900, 0.145, 0.200], ['2', 2.375, 0.154, 0.218],
    ['2-1/2', 2.875, 0.203, 0.276], ['3', 3.500, 0.216, 0.300], ['4', 4.500, 0.237, 0.337],
    ['5', 5.563, 0.258, 0.375], ['6', 6.625, 0.280, 0.432], ['8', 8.625, 0.322, 0.500],
    ['10', 10.750, 0.365, 0.594], ['12', 12.750, 0.406, 0.688]
  ];
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function buildPipe() {
    return pipe.map(function (p) {
      return [p[0], p[1], r1(p[1] * 25.4), p[2], r3(p[1] - 2 * p[2]), r1((p[1] - 2 * p[2]) * 25.4), p[3], r3(p[1] - 2 * p[3]), r1((p[1] - 2 * p[3]) * 25.4)];
    });
  }

  // Copper conductor ampacity, NEC (NFPA 70) Table 310.16. [size, 60°C, 75°C, 90°C]
  var ampacity = [
    ['14', 15, 20, 25], ['12', 20, 25, 30], ['10', 30, 35, 40], ['8', 40, 50, 55],
    ['6', 55, 65, 75], ['4', 70, 85, 95], ['3', 85, 100, 115], ['2', 95, 115, 130],
    ['1', 110, 130, 145], ['1/0', 125, 150, 170], ['2/0', 145, 175, 195], ['3/0', 165, 200, 225],
    ['4/0', 195, 230, 260], ['250 kcmil', 215, 255, 290], ['300 kcmil', 240, 285, 320],
    ['350 kcmil', 260, 310, 350], ['500 kcmil', 320, 380, 430]
  ];
  function buildAmpacity() {
    return ampacity.map(function (a) {
      var area;
      var m = /^(\d+) kcmil$/.exec(a[0]);
      if (m) area = parseInt(m[1], 10) * 0.506707479; // 1 kcmil = 0.5067 mm²
      else {
        var n = /^([1-4])\/0$/.test(a[0]) ? 1 - parseInt(a[0], 10) : parseInt(a[0], 10);
        var d = 0.127 * Math.pow(92, (36 - n) / 39);
        area = Math.PI * d * d / 4;
      }
      return [a[0], Math.round(area * 100) / 100, a[1], a[2], a[3]];
    });
  }

  // ISO 286 tolerances in micrometers for the hole-basis fits H7/g6, H7/h6, H7/k6, H7/p6, H7/s6.
  // [range (mm), IT6, IT7, g upper dev, k lower dev, p lower dev, s lower dev]
  var iso286 = [
    ['over 3 to 6', 8, 12, -4, 1, 12, 19],
    ['over 6 to 10', 9, 15, -5, 1, 15, 23],
    ['over 10 to 18', 11, 18, -6, 1, 18, 28],
    ['over 18 to 30', 13, 21, -7, 2, 22, 35],
    ['over 30 to 50', 16, 25, -9, 2, 26, 43],
    ['over 50 to 65', 19, 30, -10, 2, 32, 53],
    ['over 65 to 80', 19, 30, -10, 2, 32, 59],
    ['over 80 to 100', 22, 35, -12, 3, 37, 71],
    ['over 100 to 120', 22, 35, -12, 3, 37, 79]
  ];
  function dev(lo, hi) {
    function s(x) { return x > 0 ? '+' + x : x === 0 ? '0' : '−' + Math.abs(x); }
    return s(hi) + ' / ' + s(lo);
  }
  function buildFits() {
    return iso286.map(function (r) {
      var it6 = r[1], it7 = r[2];
      return [r[0], dev(0, it7), dev(r[3] - it6, r[3]), dev(-it6, 0), dev(r[4], r[4] + it6), dev(r[5], r[5] + it6), dev(r[6], r[6] + it6)];
    });
  }

  /* ---------------- SPEC TABLES ----------------
     columns: label, typical: true marks numbers not taken from a standard */
  var tables = [
    { id: 'bolt_torque_inch', name: 'Bolt torque, inch (SAE grades)', cat: 'Fasteners', filterCol: 0,
      source: 'Stress areas: ASME B1.1. Proof strengths: SAE J429 (Grade 2: 55 ksi to 3/4 in, 33 ksi above; Grade 5: 85 ksi to 1 in, 74 ksi above; Grade 8: 120 ksi).',
      typical: 'Clamp load is 75% of proof load and torque uses T = K × D × F with K = 0.20 (dry) or 0.15 (oiled). These are typical shop practice, not from a standard. Use the maker\'s torque spec when there is one.',
      columns: [{ label: 'Grade' }, { label: 'Size' }, { label: 'Stress area (in²)' }, { label: 'Proof load (lbf)' },
        { label: 'Clamp load (lbf)', typical: true }, { label: 'Torque dry (lbf·ft)', typical: true }, { label: 'Torque oiled (lbf·ft)', typical: true }],
      rows: buildInchTorque() },
    { id: 'bolt_torque_metric', name: 'Bolt torque, metric (property classes)', cat: 'Fasteners', filterCol: 0,
      source: 'Stress areas and proof stresses: ISO 898-1 (8.8: 580 MPa to M16, 600 MPa above; 10.9: 830 MPa; 12.9: 970 MPa).',
      typical: 'Clamp load is 75% of proof load and torque uses T = K × d × F with K = 0.20 (dry) or 0.15 (oiled). Typical practice, not from a standard.',
      columns: [{ label: 'Class' }, { label: 'Size × pitch' }, { label: 'Stress area (mm²)' }, { label: 'Proof load (kN)' },
        { label: 'Clamp load (kN)', typical: true }, { label: 'Torque dry (N·m)', typical: true }, { label: 'Torque oiled (N·m)', typical: true }],
      rows: buildMetricTorque() },
    { id: 'fasteners_inch', name: 'Fastener sizes, inch', cat: 'Fasteners',
      source: 'Threads per inch: ASME B1.1. Hex bolt wrench size: ASME B18.2.1.',
      typical: 'Tap drills give about 75% thread. They are common shop practice, not from a standard.',
      columns: [{ label: 'Size (in)' }, { label: 'UNC threads/in' }, { label: 'UNF threads/in' }, { label: 'Wrench (in)' },
        { label: 'UNC tap drill', typical: true }, { label: 'UNF tap drill', typical: true }],
      rows: inchBolts.map(function (b) { return [b[0], b[2], b[4], b[6], b[7], b[8]]; }) },
    { id: 'fasteners_metric', name: 'Fastener sizes, metric', cat: 'Fasteners',
      source: 'Coarse pitch: ISO 261. Hex bolt wrench size: ISO 4014 / ISO 4017.',
      typical: 'Tap drill = diameter − pitch (about 75% thread). Common shop practice, not from a standard.',
      columns: [{ label: 'Size' }, { label: 'Pitch (mm)' }, { label: 'Wrench (mm)' }, { label: 'Tap drill (mm)', typical: true }],
      rows: metricBolts.map(function (b) { return [b[0], b[2], b[4], b[5]]; }) },
    { id: 'fits', name: 'Fits and tolerances (ISO 286)', cat: 'Machining',
      source: 'ISO 286-2 (same values as ANSI B4.2). Limits in micrometers (µm). Hole H7 with shafts g6 (sliding), h6 (locational clearance), k6 (transition), p6 (press), s6 (medium drive).',
      columns: [{ label: 'Size (mm)' }, { label: 'Hole H7 (µm)' }, { label: 'Shaft g6' }, { label: 'Shaft h6' }, { label: 'Shaft k6' }, { label: 'Shaft p6' }, { label: 'Shaft s6' }],
      rows: buildFits() },
    { id: 'pipe', name: 'Pipe sizes (NPS, schedule 40 and 80)', cat: 'Piping',
      source: 'ASME B36.10M (welded and seamless steel pipe). Inside diameter = OD − 2 × wall. Millimeters are converted (1 in = 25.4 mm).',
      columns: [{ label: 'NPS' }, { label: 'OD (in)' }, { label: 'OD (mm)' }, { label: 'Sch 40 wall (in)' }, { label: 'Sch 40 ID (in)' }, { label: 'Sch 40 ID (mm)' },
        { label: 'Sch 80 wall (in)' }, { label: 'Sch 80 ID (in)' }, { label: 'Sch 80 ID (mm)' }],
      rows: buildPipe() },
    { id: 'ampacity', name: 'Wire size and ampacity (copper)', cat: 'Electrical',
      source: 'NEC (NFPA 70) Table 310.16: copper, not more than 3 current-carrying conductors in a raceway or cable, 30 °C ambient. Area from ASTM B258 (AWG formula). Small wire is also limited by NEC 240.4(D): 14 AWG 15 A, 12 AWG 20 A, 10 AWG 30 A breaker. Always check your local code and terminal ratings.',
      columns: [{ label: 'Size (AWG)' }, { label: 'Area (mm²)' }, { label: '60 °C (A)' }, { label: '75 °C (A)' }, { label: '90 °C (A)' }],
      rows: buildAmpacity() },
    { id: 'materials', name: 'Material properties', cat: 'Materials', allTypical: true,
      source: 'Handbook values (for example ASM handbooks and maker data sheets).',
      typical: 'All values are typical, not from a standard. Real values change with grade, heat treatment and temperature. Use the material certificate for design.',
      columns: [{ label: 'Material' }, { label: 'E (GPa)', typical: true }, { label: 'Yield (MPa)', typical: true }, { label: 'Density (kg/m³)', typical: true },
        { label: 'Expansion (µm/(m·°C))', typical: true }, { label: 'Conductivity (W/(m·K))', typical: true }],
      rows: [
        ['Carbon steel (A36)', 200, 250, 7850, 11.7, 50],
        ['Stainless steel 304', 193, 215, 8000, 17.3, 16.2],
        ['Aluminum 6061-T6', 68.9, 276, 2700, 23.6, 167],
        ['Brass (C360)', 97, 310, 8500, 20.5, 115],
        ['Copper (C110)', 117, 69, 8900, 17.0, 390],
        ['Gray cast iron', 100, 'none (brittle)', 7200, 10.8, 50],
        ['Titanium Ti-6Al-4V', 114, 880, 4430, 8.6, 6.7],
        ['Concrete (normal weight)', 25, 'none (use f\'c)', 2400, 10, 1.4]
      ] }
  ];

  /* ---------------- CHECKLISTS (reusable, built-in) ----------------
     Starting points only. Edit them, hide them, or make your own. */
  var checklists = [
    { id: 'site_arrival', name: 'Site arrival', items: ['Signed in at the site office', 'PPE on', 'Hazards and permits checked', 'Photos of the site on arrival'] },
    { id: 'inspection', name: 'Inspection basics', items: ['Drawings and specs on hand', 'Measuring tools checked and in calibration', 'Readings written down', 'Defects photographed and marked', 'Findings explained to the client'] },
    { id: 'leaving_site', name: 'Before leaving site', items: ['Tools and materials collected', 'Work area clean and safe', 'Photos of finished work', 'Client or site contact told', 'Signed out'] }
  ];

  /* ---------------- JOB TEMPLATES (built-in) ----------------
     checklists: ids from the list above. tasks: dueDays = days after the job starts (optional). */
  var templates = [
    { id: 'site_inspection', name: 'Site inspection', checklists: ['site_arrival', 'inspection', 'leaving_site'],
      tasks: [{ title: 'Write up findings', dueDays: 2 }, { title: 'Send report to client', dueDays: 5 }],
      reminders: [{ title: 'Follow-up: check the findings were fixed', dueDays: 30 }] }
  ];

  /* ---------------- REMINDER TYPES (built-in) ----------------
     Starting points only. The repeat is a suggestion: use what the maker, the code or your company asks for.
     from: 'done' = the next one is counted from the day you complete it; 'due' = from the due date. */
  var reminderTypes = [
    { id: 'calibration', name: 'Calibration', desc: 'Calibrate or send to the lab. Keep the certificate.', repeat: { every: 1, unit: 'years', from: 'done' } },
    { id: 'inspection', name: 'Equipment inspection', desc: 'Inspect and write down what you found.', repeat: { every: 1, unit: 'years', from: 'done' } },
    { id: 'maintenance', name: 'Maintenance', desc: 'Service the tool or equipment.', repeat: { every: 3, unit: 'months', from: 'done' } },
    { id: 'certification', name: 'Certification renewal', desc: 'Renew before it runs out.', repeat: null },
    { id: 'deadline', name: 'Deadline', desc: '', repeat: null }
  ];

  global.SMW_DATA = {
    version: 2,
    checklists: checklists,
    templates: templates,
    reminderTypes: reminderTypes,
    dims: dims,
    converter: converter,
    categories: categories,
    formulas: formulas,
    resistorColors: resistorColors,
    tables: tables
  };
})(typeof window !== 'undefined' ? window : globalThis);
