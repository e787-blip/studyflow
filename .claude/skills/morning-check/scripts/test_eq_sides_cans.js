// "Find the sides" and "Two cans" (sf-eqreal.js + lesson.html), Dec 20.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, K = R.kindsFor;
ok(!!(R && R.sides && R.cans), 'sf-eqreal.js has sides and cans');
if (!(R && R.sides && R.cans)) { console.log('EQ SIDES CANS FAILED'); process.exit(1); }

// Every story is solved again here by trying every whole number, not by trusting the key.
let bad = [], ids = {}, n = 0, starts = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.sides('s' + i); if (!t) { bad.push('null ' + i); continue; } n++; ids[t.id] = 1;
  const roots = []; for (let w = -60; w <= 60; w++) if (w * w + t.k * w - t.A === 0) roots.push(w);
  if (roots.length !== 2 || roots[0] !== -t.p || roots[1] !== t.w || t.w <= 0 || t.len !== t.w + t.k) bad.push('roots ' + i);
  if (t.pairs.some(x => x[0] * x[1] !== -t.A)) bad.push('pair product ' + i);
  if (t.pairs.filter(x => x[0] + x[1] === t.k).length !== 1) bad.push('one pair ' + i);
  if (!t.pairs.some(x => x[0] + x[1] === -t.k)) bad.push('flipped pair missing ' + i);
  if (t.pairs.length < 6 || new Set(t.pairs.map(String)).size !== t.pairs.length) bad.push('pairs ' + i);
  if (t.pairs[t.start][0] + t.pairs[t.start][1] === t.k) starts++;
  if (t.eqs.filter(o => o.id === 'ok').length !== 1 || new Set(t.eqs.map(o => o.txt)).size !== 3) bad.push('eqs ' + i);
  if (t.zeros.filter(o => o.id === 'ok').length !== 1 || new Set(t.zeros.map(o => o.txt)).size !== 3) bad.push('zeros ' + i);
  if (t.text.includes(' ' + t.w + ' ') || /undefined|NaN/.test(t.text + R.whySides(t))) bad.push('text ' + i);
  if (!R.judgeSides(String(t.w), String(t.len), t).ok || !R.judgeSides(String(t.len), String(t.w), t).swap) bad.push('judge ' + i);
  if (R.judgeSides('-' + t.w, String(t.len), t).ok || R.judgeSides('-' + t.p, String(t.len), t).slip !== 'neg') bad.push('minus sign ignored ' + i);
  if (R.judgeSides(String(t.w), String(t.w), t).ok || R.judgeSides(String(t.w), String(t.w), t).slip !== 'len') bad.push('len slip ' + i);
}
ok(n === 3000 && !bad.length, '3000 stories: two roots, one pair that works, every key plugged back in ' + bad.slice(0, 4));
ok(Object.keys(ids).length >= 5 && starts === 0, 'five places, and the dial never opens on the answer (' + Object.keys(ids) + ', ' + starts + ')');

bad = []; ids = {}; let wide = 0, m = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.cans('c' + i); if (!t) { bad.push('null ' + i); continue; } m++; ids[t.id] = 1; if (t.more === 1) wide++;
  const V = t.c.map(c => (c.d / 2) * (c.d / 2) * c.h);
  if (V[0] !== t.V[0] || V[1] !== t.V[1] || V[0] === V[1] || t.more !== (V[1] > V[0] ? 1 : 0) || t.diff !== Math.abs(V[0] - V[1])) bad.push('V ' + i);
  if (!(t.c[0].h > t.c[1].h && t.c[0].d < t.c[1].d)) bad.push('tall then wide ' + i);
  for (const j of [0, 1]) {
    const c = t.c[j], s = [V[j], c.d * c.d * c.h, c.r * c.h, 2 * c.r * c.h];
    if (new Set(s).size !== 4) bad.push('slips look alike ' + i);
    if (R.canSlip(j, String(s[1]), t) !== 'diam' || R.canSlip(j, String(s[2]), t) !== 'nosq' || R.canSlip(j, String(s[3]), t) !== 'double' || R.canSlip(j, String(V[j]), t) !== '') bad.push('slip ' + i);
  }
  const a = t.diff * 3.14, b = t.diff * Math.PI;
  for (const x of [a, b, Math.round(a), Math.round(b), Math.round(a * 10) / 10]) if (!R.judgeCanDiff(String(x), t).ok) bad.push('pi ' + x + ' of ' + i);
  if (R.judgeCanDiff(String(t.diff), t).ok || R.judgeCanDiff(String(t.diff), t).slip !== 'nopi' || R.judgeCanDiff(String(a + 4 + b - a), t).ok) bad.push('diff ' + i);
  if (/undefined|NaN/.test(t.text + R.whyCans(t)) || t.text.includes(String(t.diff) + ' ')) bad.push('text ' + i);
}
ok(m === 3000 && !bad.length, '3000 pairs of cans worked out again ' + bad.slice(0, 4));
ok(wide / m > .5 && wide / m < .8 && Object.keys(ids).length >= 4, 'the wide one wins often but not always (' + Math.round(wide / m * 100) + '%), ' + Object.keys(ids));

for (const t of ['Factoring quadratics', 'Solving Quadratic Equations by Factoring', 'Factoring Trinomials', 'Quadratic word problems', 'The Zero Product Property']) ok(K(t)[0] === 'sides', 'gets Find the sides: ' + t + ' (' + K(t) + ')');
for (const t of ['The quadratic formula', 'Completing the square', 'Graphing parabolas in vertex form', 'Factors and multiples', 'Quadratic inequalities', 'Greatest common factor', 'Scale factor', 'Adding polynomials', 'Systems of linear and quadratic equations', 'Factoring the difference of squares', 'Quadratic functions and their graphs']) ok(!K(t).includes('sides'), 'does not: ' + t + ' (' + K(t) + ')');
for (const t of ['Volume of cylinders', 'Volume of Cylinders, Cones, and Spheres', 'Cylinders']) ok(K(t)[0] === 'cans', 'gets Two cans: ' + t + ' (' + K(t) + ')');
for (const t of ['Surface area of cylinders', 'Volume of cones', 'Volume of rectangular prisms', 'Circles: Circumference and Area']) ok(!K(t).includes('cans'), 'does not: ' + t + ' (' + K(t) + ')');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Factoring quadratics', 'sides'], ['Volume of cylinders', 'cans']]) {
  const d = day(); R.assign(d, { title, dayIndex: 1 });
  const c = d.filter(x => x.q.realKind === kind).length; ok(c >= 1 && c <= 2 && d.length === 20, kind + ': ' + c + ' on its day, still 20 equations');
  const e = day(); R.assign(e, { title, method: true }); ok(!e.some(x => x.q.realKind === kind), kind + ": the teacher's method: no card");
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ SIDES CANS FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }
