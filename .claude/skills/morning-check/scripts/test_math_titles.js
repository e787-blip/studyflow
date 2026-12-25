// A lesson whose title names a maths skill is filed as maths, whatever its
// notes mention. "Math: Order of operations" was business and "Math: Surface
// area" was general, so neither got one equation (Dec 25). No page needed.
const fs = require('fs'), path = require('path');
const s = fs.readFileSync(path.join(__dirname, '../../../../app.html'), 'utf8').split('\n');
const at = x => { const i = s.findIndex(l => l.includes(x)); if (i < 0) throw new Error('not found: ' + x); return i; };
let e = at('function subjText'); const st = e; while (!/^  }/.test(s[e])) e++;
const classify = Function(s.slice(st, e + 1).join('\n') + s.slice(at('var SUBJECT_TERMS = {'), at('// ── STRONG SUBJECT AUTO-DETECTION')).join('\n') + ';return classifySubject')();
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
const wrap = 'Surface area is the outside covering. Used for wrapping gifts, painting and packaging. A net is an unfolded solid.';
for (const [t, n] of [['Math: Surface area', wrap], ['Surface area', wrap], ['Math: Order of operations', 'grouping symbols and operations'], ['Order of operations', ''], ['7th grade math - Nets', ''], ['Volume of prisms', 'capacity of a tank of water'],
  ['Percent discounts', 'a store sale and a price'], ['Unit rates', 'miles per hour, price per pound'], ['Adding integers', 'temperature and sea level'], ['Decimals', 'money'], ['Scale drawings', 'floor plans and maps'], ['Simple interest', 'a bank loan'], ['Inequalities', ''], ['Similar triangles', 'shadow of a tree'], ['Factors and multiples', ''], ['Chapter 3: Decimals', ''], ['Order of operations: PEMDAS', ''], ['Solving inequalities', ''], ['Grade 6: Surface area', wrap]]) ok(classify(t, n) === 'math', t + ' is maths (' + classify(t, n) + ')');
for (const [t, n, want] of [['Business operations', 'supply chain operations management', 'business'], ['Social inequalities in health', '', 'health'], ['Biology: surface area of the lungs', 'alveoli, organ', 'science'], ['Physics: scientific notation and units', '', 'science'],
  ['History of mathematics', 'Euclid', 'history'], ['Python: integers and strings', 'code', 'cs'], ['Economics: inflation', 'percent change in prices', 'economics']]) ok(classify(t, n) === want, t + ' stays ' + want + ' (' + classify(t, n) + ')');
for (const t of ['Income inequalities', 'Inequalities in education', 'Housing inequalities', 'Art: scale drawings', 'Geography: scale drawings and maps', 'Personal finance: simple interest', 'Nutrition: percent of daily value', 'English: word problems']) ok(classify(t, '') !== 'math', t + ' is not maths (' + classify(t, '') + ')');
console.log(fails ? 'MATH TITLES FAILED' : 'MATH TITLES OK');
