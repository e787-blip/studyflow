// "Leap ahead" (sequences) and "Same-size pieces" (unlike fractions), sf-eqreal.js +
// lesson.html, Dec 28; the sequence families in sf-mathgen.js; titles that got a card
// about something else; and Square it up seeds where a wrong equation gave the right
// answer. SF_RULES=1 stops before the page checks.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
const gcd = (a, b) => b ? gcd(b, a % b) : a;
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, G = global.window.SFMathGen, K = R.kindsFor;

/* Square it up: every wrong equation must give a wrong length. */
let bad = [];
for (let i = 0; i < 4000; i++) {
  const t = R.root('w' + i);
  const lens = t.v === 'cube' ? { per: t.A / 3, face: Math.sqrt(t.A / 6) } : { per: t.A / 4, two: t.A / 2 };
  for (const k in lens) if (Math.abs(lens[k] - t.answer) < .06) bad.push(t.A + ' ' + k);
}
ok(!bad.length, 'Square it up: no wrong equation leads to the right length ' + [...new Set(bad)].slice(0, 4));

/* A card about something else is worse than none. */
for (const [t, no] of [['Arithmetic sequences: explicit formulas', 'alone'], ['Recursive formulas', 'alone'], ['Distance between points', 'alone'],
  ['Converting fractions to decimals', 'units'], ['Converting decimals to percents', 'units'], ['Probability of two events', 'chance'], ['Independent and dependent events', 'chance']])
  ok(!K(t).includes(no), 'no ' + no + ' card on ' + t + ' (' + K(t) + ')');
for (const [t, yes] of [['Converting units', 'units'], ['Converting metric units with decimals', 'units'], ['Probability', 'chance'], ['Speed, distance and time', 'alone'], ['Rearranging formulas', 'alone'], ['Unit conversion', 'units']])
  ok(K(t).includes(yes), yes + ' still comes up on ' + t + ' (' + K(t) + ')');

ok(!!(R.leap && R.cut), 'sf-eqreal.js has leap and cut');
if (!(R.leap && R.cut)) { console.log('EQ LEAP CUT FAILED'); process.exit(1); }

/* ── Leap ahead: every number worked out again from the story ── */
bad = []; let vs = {}, ids = {};
for (let i = 0; i < 6000; i++) {
  const t = R.leap('l' + i + '|b' + (i % 2)); if (!t) { bad.push('null ' + i); continue; }
  vs[t.v] = (vs[t.v] || 0) + 1; ids[t.id] = 1;
  const at = k => { let x = t.a; for (let j = 1; j < k; j++) x = t.v === 'geo' ? x * t.d : t.v === 'down' ? x - t.d : x + t.d; return x; };
  if (at(t.N) !== t.far || at(t.R) !== t.back) bad.push('value ' + i);
  if (t.far <= 0 || t.back <= 0 || t.far > 5000 || t.back > 5000) bad.push('size ' + i + ' ' + t.far + ' ' + t.back);
  if (t.a === t.d) bad.push('first = change ' + i);
  if (t.R === t.N || t.R < 4 || t.N < 5) bad.push('terms ' + i);
  const n = (t.text.replace(/,/g, '').match(/\d+/g) || []).map(Number), words = /double|twice|triple|three times/.test(t.text);
  if (!n.includes(t.a) || !(n.includes(t.d) || (t.v === 'geo' && words))) bad.push('story ' + i + ' ' + t.text);
  if (n.includes(t.far) || n.includes(t.back) || n.includes(t.N) || n.includes(t.R)) bad.push('answer in the story ' + i);
  /* one true rule; each wrong one is wrong by term 3, and the card says where */
  const good = t.opts.filter(o => o.id === 'ok');
  if (t.opts.length !== 3 || good.length !== 1) bad.push('rules ' + i);
  for (const o of t.opts) {
    const f = [1, 2, 3, t.N].map(k => R.leapRule(t, o.id, k)), w = [1, 2, 3, t.N].map(at), same = f.every((x, j) => x === w[j]);
    if (same !== (o.id === 'ok')) bad.push('rule ' + o.id + ' ' + i);
    if (o.id !== 'ok') { const m = R.leapRuleMiss(t, o.id); if (R.leapRule(t, o.id, m.k) === at(m.k) || m.gives !== R.leapRule(t, o.id, m.k)) bad.push('miss ' + i); }
  }
  /* a named slip is never the right answer, and a right landing has no slip */
  for (const [k, m] of [[3, t.N], [1, t.N], [3, Math.min(t.N, 5)]]) {
    const right = at(m);
    if (!R.judgeLeap(String(right), t, m) || R.judgeLeap(String(right + 1), t, m)) bad.push('judge ' + i);
    const slips = t.v === 'geo' ? [at(k) * t.d * (m - k)] : [at(k) + (t.v === 'down' ? -1 : 1) * t.d * m, t.d * m];
    for (const s of slips) if (s !== right && !R.leapSlip(s, t, k, m)) bad.push('no word for ' + s + ' ' + i);
  }
  const plain = R.whyLeap(t, true) + ' ' + R.leapSlip(at(3) + t.d * t.N, t, 3, t.N);
  if (/multipl|divid|times (?:the|as)|×|÷|formula|\bn\b/.test(plain)) bad.push('teaches a way ' + i + ' ' + plain);
  if (/undefined|NaN/.test(t.text + R.whyLeap(t) + plain)) bad.push('text ' + i);
}
ok(!bad.length, '6000 sequences worked out again ' + bad.slice(0, 5));
ok(vs.up > 1200 && vs.down > 1200 && vs.geo > 1200 && Object.keys(ids).length >= 9, 'going up, going down and multiplying, nine or more stories ' + JSON.stringify(vs) + Object.keys(ids));
ok([...Array(300)].every((_, i) => R.leap('q' + i + '|b0').v !== R.leap('q' + i + '|b1').v), 'two on one day are never the same kind');
ok(['up', 'down', 'geo'].every(v => [...Array(200)].every((_, i) => R.leap('p' + i + '|' + v).v === v)), 'a seed can ask for its kind');

/* ── Same-size pieces ── */
bad = []; vs = {}; ids = {}; const gs = {};
for (let i = 0; i < 6000; i++) {
  const t = R.cut('c' + i + '|b' + (i % 2)); if (!t) { bad.push('null ' + i); continue; }
  vs[t.v] = (vs[t.v] || 0) + 1; ids[t.id] = 1;
  const [a, b] = t.A, [c, d] = t.B, L = b * d / gcd(b, d), top = t.v === 'add' ? a * d + c * b : a * d - c * b;
  if (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a >= b || c >= d || b === d) bad.push('fractions ' + i);
  if (top <= 0 || top * t.ans[1] !== t.ans[0] * b * d || gcd(t.ans[0], t.ans[1]) !== 1) bad.push('answer ' + i);
  if (L > 24 || L / b > 8 || L / d > 8 || L !== t.L) bad.push('too many pieces ' + i + ' ' + L);
  const f = (t.text.match(/\d+\/\d+/g) || []); if (f.join() !== [a + '/' + b, c + '/' + d].join()) bad.push('story ' + i + ' ' + t.text);
  /* tops with tops and bottoms with bottoms must be wrong */
  const nt = t.v === 'add' ? a + c : a - c, nb = t.v === 'add' ? b + d : b - d;
  if (nb && nt * t.ans[1] === t.ans[0] * nb) bad.push('the usual mistake is right ' + i);
  /* the guess has one true choice and the answer is never on its edge */
  const v = top / (b * d); if (v === .5 || v === 1) bad.push('edge ' + i);
  const g = v < .5 ? 'low' : v < 1 ? 'mid' : 'high'; if (t.guess !== g || !t.guesses.some(o => o.id === g)) bad.push('guess ' + i); gs[t.v + g] = 1;
  /* any equal size counts, unequal never */
  for (let k = 1; k <= 8; k++) for (let m = 1; m <= 8; m++) if (R.cutSame(t, k, m) !== (b * k === d * m)) bad.push('same ' + i);
  const S = String;
  if (!R.judgeCut([S(a * L / b), S(c * L / d), S(top * L / (b * d)), S(L)], t, L).every(Boolean)) bad.push('judge right ' + i);
  if (!R.judgeCut([S(a * L / b), S(c * L / d), S(t.ans[0]), S(t.ans[1])], t, L).every(Boolean)) bad.push('lowest terms ' + i);
  const w = R.judgeCut([S(a), S(c * L / d), S(top * L / (b * d)), S(2 * L)], t, L); if (w[3] || (L !== b && w[0])) bad.push('judge wrong ' + i);
  if (/undefined|NaN/.test(t.text + R.whyCut(t))) bad.push('text ' + i);
}
ok(!bad.length, '6000 fraction stories worked out again ' + bad.slice(0, 5));
ok(vs.add > 2000 && vs.sub > 2000 && Object.keys(ids).length >= 7 && ['addlow', 'addmid', 'addhigh', 'sublow', 'submid'].filter(k => gs[k]).length >= 4, 'adding and taking away, every guess comes up ' + JSON.stringify(vs) + Object.keys(gs));
ok([...Array(300)].every((_, i) => R.cut('q' + i + '|b0').v !== R.cut('q' + i + '|b1').v), 'two on one day are one of each');

for (const t of ['Arithmetic sequences', 'Geometric sequences', 'Arithmetic and geometric sequences', 'Sequences and patterns', 'Number patterns', 'Growing patterns', 'Recursive formulas', 'Finding the nth term', 'Arithmetic Sequences: Explicit Formulas']) ok(K(t).join() === 'leap', 'Leap ahead: ' + t + ' (' + K(t) + ')');
for (const t of ['DNA sequences', 'Sequence of events', 'Sequences of transformations', 'Sequences and series convergence', 'Quadratic sequences', 'Fibonacci sequence', 'Order of operations', 'Linear functions']) ok(!K(t).includes('leap'), 'no Leap ahead: ' + t + ' (' + K(t) + ')');
for (const t of ['Adding fractions', 'Adding and subtracting fractions', 'Adding fractions with unlike denominators', 'Subtracting fractions', 'Fractions with different denominators', 'Finding common denominators']) ok(K(t).join() === 'cut', 'Same-size pieces: ' + t + ' (' + K(t) + ')');
for (const t of ['Adding fractions with like denominators', 'Subtracting mixed numbers', 'Multiplying fractions', 'Dividing fractions', 'Adding algebraic fractions', 'Adding rational expressions', 'Equations with fractions', 'Adding integers', 'Comparing fractions']) ok(!K(t).includes('cut'), 'no Same-size pieces: ' + t + ' (' + K(t) + ')');

/* ── What fills the rest of the day ── */
for (const [t, w] of [['Arithmetic sequences', 'arithseq'], ['Geometric sequences', 'geoseq'], ['Sequences', 'sequences'], ['Arithmetic and geometric sequences', 'sequences'], ['Number patterns', 'arithseq'], ['Exponential functions and geometric sequences', 'exponents'], ['Order of operations', 'arithmetic'], ['DNA sequences', ''], ['Sequence of transformations', '']])
  ok(G.topicFor(t) === w, 'family of ' + t + ': ' + (G.topicFor(t) || 'none'));
bad = []; const seen = {};
for (const fam of ['arithseq', 'geoseq', 'sequences']) {
  const gens = G.equations(fam) || []; ok(gens.length >= 6 && !!G.promptFor(fam) && G.promptFor(fam).forms.length === 12 && G.wordFor(fam).length >= 2, fam + ': ' + gens.length + ' shapes, word problems and a rule for the model');
  for (const g of gens) for (let i = 0; i < 500; i++) {
    const e = g(), list = (e.eq.split(/\.\.\.|\. /)[0].match(/-?\d+|__/g) || []).map(x => x === '__' ? null : Number(x)); seen[g.name] = e;
    if ((!e.same && (e.q || '').length > 28) || /undefined|NaN/.test(JSON.stringify(e))) bad.push(g.name + ' text');
    if (e.same) { const m = /a\(n\) = (\d+)( \+ (\d+)\(n − 1\)| \* (\d+)\^\(n − 1\)). Find a\((\d+)\)/.exec(e.eq); if (!m) { bad.push(g.name + ' form ' + e.eq); continue; } const a = +m[1], n = +m[5]; if (String(m[3] ? a + m[3] * (n - 1) : a * Math.pow(m[4], n - 1)) !== e.ans) bad.push(g.name + ' ' + e.eq + ' ' + e.ans); continue; }
    /* rebuild the pattern from the numbers printed, then answer the question again */
    const full = list.filter(x => x !== null), gap = list.indexOf(null);
    let a = list[0], d, geo, at;
    const pr = []; for (let j = 0; j + 1 < list.length; j++) if (list[j] !== null && list[j + 1] !== null) pr.push([list[j], list[j + 1]]);
    geo = pr.length > 1 && pr.every(p => p[1] / p[0] === pr[0][1] / pr[0][0]) && pr[0][1] - pr[0][0] !== pr[1][1] - pr[1][0]; d = geo ? pr[0][1] / pr[0][0] : pr[0][1] - pr[0][0];
    at = k => geo ? a * Math.pow(d, k - 1) : a + d * (k - 1);
    if (!list.every((x, j) => x === null || Math.abs(at(j + 1) - x) < 1e-9)) { bad.push(g.name + ' not one pattern ' + e.eq); continue; }
    const q = (e.q || '') + ' ' + e.eq; let want, m;
    if (gap >= 0) want = at(gap + 1);
    else if (m = /Which term is (\d+)/.exec(q)) { want = 0; for (let k = 1; k < 60; k++) if (at(k) === +m[1]) want = k; }
    else if (m = /term (\d+)/i.exec(q)) want = at(+m[1]);
    else if (/difference|ratio/.test(q)) want = d;
    else want = at(list.length + 1);
    if (String(want) !== e.ans) bad.push(g.name + ' ' + q + ' -> ' + e.ans + ' not ' + want);
  }
  for (const w of G.wordFor(fam)) for (let i = 0; i < 300; i++) { const p = w(); if (/undefined|NaN/.test(JSON.stringify(p)) || String(p.steps[p.steps.length - 1].answer) !== p.answer) bad.push('word ' + JSON.stringify(p).slice(0, 80)); }
}
for (const w of G.wordFor('fracadd')) for (let i = 0; i < 300; i++) { const p = w(), f = [...p.scenario.matchAll(/(\d+)\/(\d+)/g)].map(m => m[1] / m[2]), D = { halves: 2, sixths: 6, tenths: 10, twelfths: 12, fifteenths: 15, twentieths: 20, 'eighths': 8 }[(/How many (\w+) of/.exec(p.question) || [])[1]]; if (f.length !== 2 || !D || Math.abs((/left/.test(p.question) ? f[0] - f[1] : f[0] + f[1]) * D - p.answer) > 1e-9 || p.steps[2].answer !== p.answer && String(p.steps[2].answer) !== p.answer) bad.push('fraction story ' + p.scenario + ' ' + p.question + ' ' + p.answer); }
ok(!bad.length, 'every sequence question answered again from its own words ' + bad.slice(0, 4));

/* ── The model's own sequence questions: worked out again, or dropped (three real ones first) ── */
{
  require(path.join(root, 'sf-questions.js'));
  const Q = global.window.SFQuestions || global.window, keep = (question, equation, answer) => Q.sanitizeDayQuestions({ questions: [{ type: 'bigequation', question, equation, answer, hint: 'h', explanation: 'e' }] }).questions.length === 1;
  for (const [q, e, a, why] of [['Which term is it?', '4, 7, 10, 13, ...', '6', 'no number is named'], ['Which term is it?', '3, 8, 13, 18, ...', '8', 'no number is named'], ['Find the missing number', '10, __, __, 31, ...', '17', 'two blanks'],
    ['Find term 10', '2, 5, 8, 11, ...', '32', 'one step too many'], ['Find the next number', '3, 7, 11, 15, ...', '18', 'wrong'], ['Find the common difference', '12, 9, 6, 3, ...', '3', 'the sign is lost'], ['Find the next number', '3, 7, 12, 15, ...', '19', 'not one pattern'], ['Which term is it?', '4, 7, 10, ... Which term is 61?', '19', 'one short'], ['Find term 6', '3, 6, 12, 24, ...', '18', 'added, not multiplied']])
    ok(!keep(q, e, a), 'dropped: ' + q + ' ' + e + ' => ' + a + ' (' + why + ')');
  for (const [q, e, a] of [['Find the next number', '3, 7, 11, 15, ...', '19'], ['Find the common difference', '12, 9, 6, 3, ...', '-3'], ['Find term 20', '1, 4, 7, 10, ...', '58'], ['Which term is it?', '2, 6, 18, ... Which term is 486?', '6'], ['Which term is 486?', '2, 6, 18, ...', '6'], ['Find the missing number', '2, __, 8, ...', '4'], ['Find the missing number', '5, __, 20, 40, ...', '10'], ['Find the missing number', '6, __, 16, 21', '11'], ['Find the common ratio', '10, 20, 40, 80, ...', '2'], ['Find term 6', '2, 6, 18, 54, ...', '486'], ['Find the 5th term', '1, 2, 4, 8, ...', '16'], ['Find term 4', '2.5, 5, 7.5, ...', '10'], ['Find the next number', '80, 40, 20, 10, ...', '5'], ['Find the next number', '1, 1, 2, 3, 5, 8, ...', '13'], ['Find the next number', '1, 4, 9, 16, ...', '25'],
    /* the same questions in other words */
    ['Which term of the sequence is 61?', '4, 7, 10, ...', '20'], ['What term number is 61?', '4, 7, 10, 13, ...', '20'], ['Which term has a value of 61?', '4, 7, 10, ...', '20'], ['Which term is it?', '4, 7, 10, ... 61', '20'], ['Which term is equal to 1,024?', '2, 4, 8, ...', '10'],
    ['In the sequence 5, 9, 13, ..., what is the 10th term?', '5, 9, 13, ...', '41'], ['What is the 10th term?', '5, 9, 13, ...', '41'], ['Find the 12th term of 5, 9, 13, ...', '5, 9, 13, ...', '49'],
    ['Find the next number', '1,000, 500, 250, ...', '125'], ['Find the next number', '1,000, 2,000, 3,000, ...', '4,000'],
    /* not sequences at all */
    ['Find the mean', '4, 8, 6, 10, 12', '8'], ['Find the median', '3, 5, 7', '5'], ['Solve for x', '2x + 3 = 11', '4'], ['Find the slope', '(1, 2) and (3, 8)', '3'], ['Evaluate', '1,200 + 3,400', '4600'], ['Find the range', '2, 5, 8, 11', '9']])
    ok(keep(q, e, a), 'kept: ' + q + ' ' + e + ' => ' + a);
}
for (const t of ['Adding fractions', 'Adding fractions with unlike denominators', 'Subtracting fractions', 'Adding and subtracting fractions']) ok(G.topicFor(t) === 'fracadd', t + ' is not padded with division (' + G.topicFor(t) + ')');
ok(G.topicFor('Multiplying fractions') === 'fracmul', 'Multiplying fractions is filled with multiplying');
for (const t of ['Fractions', 'Adding, subtracting, multiplying and dividing fractions']) ok(G.topicFor(t) === 'fractions', t + ' keeps every kind');
ok((G.equations('fracadd') || []).length >= 4 && !!G.promptFor('fracadd') && G.equations('fracadd').every(g => [...Array(200)].every(() => /[+−-]/.test(g().eq))) && [...Array(300)].every((_, i) => { const m = /\/(\d+) [+−] \d+\/(\d+)/.exec(G.equations('fracadd')[i % G.equations('fracadd').length]().eq); return !m || m[1] !== m[2]; }), 'the adding-fractions family only adds and takes away');
/* Every addition answered again. */
bad = []; for (const g of G.equations('fracadd') || []) for (let i = 0; i < 400; i++) { const e = g(), f = [...e.eq.matchAll(/(\d+)(?:\/(\d+))?/g)].map(m => +m[1] / (+m[2] || 1)), s = /[−-]/.test(e.eq) ? -1 : 1, v = f.slice(1).reduce((x, y) => x + s * y, f[0]), a = e.ans.split('/').map(Number); if (Math.abs(v - a[0] / (a[1] || 1)) > 1e-9) bad.push(e.eq + ' ' + e.ans); }
ok(!bad.length, 'and every one is right ' + bad.slice(0, 3));

/* ── On a day, with and without the teacher's method ── */
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind, want] of [['Arithmetic sequences', 'leap', ['up', 'down']], ['Geometric sequences', 'leap', ['geo']], ['Sequences', 'leap', ['up', 'geo']], ['Number patterns', 'leap', ['up']], ['Adding fractions', 'cut', ['add']], ['Subtracting fractions', 'cut', ['sub']], ['Adding and subtracting fractions', 'cut', ['add', 'sub']]]) for (const method of [false, true]) {
  const d = day(); R.assign(d, { title, dayIndex: 1, method });
  const c = d.filter(x => x.q.realKind === kind), got = c.map(x => R.model(x.q).v);
  if (method && kind === 'cut') ok(!c.length, title + ' with a method: none, cutting is one way of working');
  else ok(got.length >= 1 && got.length <= 2 && want.every(v => got.includes(v)) && got.every(v => want.includes(v)), title + (method ? ' with a method' : '') + ': ' + got);
  for (const x of c) {
    const t = R.model(x.q); ok(x.q.answer === String(kind === 'leap' ? t.far : t.ans.join('/')), title + ': the saved answer is the card\'s (' + x.q.equation + ' -> ' + x.q.answer + ')');
    if (kind === 'leap') { ok(!!x.q.realPlain === method, title + ': plain only with a method'); if (method) ok(!/multipl|divid|×|÷/.test(x.q.hint + x.q.explanation), title + ': names no way of working'); }
  }
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ LEAP CUT FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }

const seedFor = (kind, pred) => { for (let i = 0; i < 3000; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY, size = process.env.SF_SIZE;
  /* A sequences day is filled with sequences, and every one is marked right on the real card. */
  if ((!only && !size) || only === 'day') {
    const plan = JSON.parse(JSON.stringify(fx.plan)); plan.id = 'eqseq'; plan.subject = 'Maths: Geometric sequences'; plan.subjectType = 'math'; plan.days[0].title = 'Geometric sequences'; plan.days[0].microTopic = ''; plan.days[0].questions = [];
    const { page, errors, browser } = await h.open({ plan, day: 0, mock: NONE });
    const got = await page.evaluate(() => sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest && !c.q.realKind).map(c => c.q.equation));
    ok(got.length >= 14 && got.filter(e => /\.\.\.|__|a\(n\)/.test(e)).length === got.length, 'a sequences day is filled with sequences: ' + got.filter(e => !/\.\.\.|__|a\(n\)/.test(e)).slice(0, 3));
    const wrong = await page.evaluate(async () => {
      const bad = [];
      for (const f of ['arithseq', 'geoseq']) for (const g of SFMathGen.equations(f)) for (let i = 0; i < 4; i++) {
        const e = g(), q = { type: 'bigequation', question: e.q, equation: e.eq, answer: e.ans, hint: e.hint, explanation: e.why };
        const i0 = sessionCards.findIndex(c => c.type === 'bigequation' && !c.q.realKind && !c.isPretest); sessionCards[i0] = { type: 'bigequation', q }; cardIndex = i0; showNextCard(); await new Promise(r => setTimeout(r, 90));
        const box = document.getElementById('fill-input'), before = correctCount, shown = document.querySelector('#session-card').innerText;
        if (!box) { bad.push('no box ' + e.eq); continue; }
        if (/\^|\*/.test(shown)) bad.push('raw maths ' + shown.slice(0, 90));
        const p = document.querySelector('.mx-panel') || document.body; if (p.scrollWidth > p.clientWidth + 2) bad.push('too wide ' + e.eq);
        box.value = e.ans; box.dispatchEvent(new Event('input')); document.querySelector('.fill-submit').click();
        if (correctCount !== before + 1) bad.push('marked wrong ' + e.q + ' ' + e.eq + ' ' + e.ans);
        if (/Solve for/.test(shown) || (/\.\.\.$/.test(e.eq) && !/\.\.\./.test(shown))) bad.push('header or dots ' + shown.slice(0, 90));
      }
      return bad;
    });
    const lost = await page.evaluate(() => { const bad = []; ['arithseq', 'geoseq', 'fracadd'].forEach(f => SFMathGen.wordFor(f).forEach(w => { for (let i = 0; i < 40; i++) { const p = w(), n = swpValidate(JSON.parse(JSON.stringify(p.steps))).length; if (n !== p.steps.length) bad.push(f + ' ' + n + '/' + p.steps.length + ' ' + p.scenario); } })); return bad; });
    ok(!lost.length, 'every word problem keeps all its steps on the page ' + lost.slice(0, 3));
    ok(!wrong.length, 'every sequence shape reads well and its answer is marked right ' + wrong.slice(0, 4));
    ok(!errors.length, 'no page errors ' + errors.join('|')); await browser.close();
  }
  for (const [title, kind] of [['Sequences', 'leap'], ['Adding and subtracting fractions', 'cut']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eql' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, height, dark, touch, reduced] of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) {
      const code = width + (dark ? 'd' : reduced ? 'r' : ''); if (size && size !== code) continue;
      const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: NONE });
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      const tag = code + ' ' + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.filter(k => k === kind).length === 2 && info.n >= 18, tag + ': two on the day (' + info.n + ' equations)');
      const show = async (seed, plain) => { await page.evaluate(([k, seed, plain]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; sessionCards[i].q.realPlain = plain; cardIndex = i; showNextCard(); }, [kind, seed, !!plain]); await page.waitForTimeout(500); };
      const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(700); await page.screenshot({ path: shots + '/' + kind + '-' + code + '-' + n + '.png' }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const clear = sel => page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1; }, sel);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
      const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
      const tap = async (sel, ms) => { await page.click(sel); await page.waitForTimeout(ms || 200); };
      const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const spill = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].filter(b => b.offsetParent && b.scrollWidth > b.clientWidth + 1).map(b => b.textContent), sel);
      const big = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.width >= 43.5 && r.height >= 43.5; }), sel);
      let t, b, st;
      if (kind === 'leap') {
        const slide = v => page.evaluate(v => { const r = document.getElementById('hp-range'); r.value = v; r.dispatchEvent(new Event('input')); }, v);
        const labels = () => page.evaluate(() => { const L = [...document.querySelectorAll('.hp-marks span')].map(e => e.getBoundingClientRect()).sort((a, b) => a.left - b.left); return L.every((r, i) => (!i || r.left >= L[i - 1].right + 2) && r.left >= -1 && r.right <= innerWidth + 1); });
        const pick = async id => { const i = await page.evaluate(id => window._hpState.t.opts.findIndex(o => o.id === id), id); await tap('.hp-rules [data-i="' + i + '"]', 300); };
        // 1. two leaps with a stop, a named slip, a wrong rule, then backwards
        await show(seedFor('leap', t => t.v === 'up' && t.N > 22)); t = await model(); b = await score();
        ok(await clear('#hp-go') && await big('.hp-ask .em-op'), tag + ': slider, buttons and Check above the footer'); await shot('1start');
        ok(!new RegExp('(^|\\D)(' + t.far + '|' + t.R + ')(\\D|$)').test(await page.evaluate(() => document.querySelector('.sp-card').innerText)), tag + ': neither answer is on the card');
        const at = k => t.a + t.d * (k - 1);
        await slide(2); ok(await text('hp-to') === t.item + ' 4' && await page.locator('#hp-less').isDisabled(), tag + ': it cannot leap backwards');
        /* the thumb is under the end of the arc */
        await slide(13); const off = await page.evaluate(() => { const r = document.getElementById('hp-range').getBoundingClientRect(), m = document.getElementById('hp-marks').getBoundingClientRect(), t = window._hpState.t; return Math.abs((r.left + 14 + (r.width - 28) * (13 - 3) / (t.N - 3)) - (m.left + m.width * (13 - 3) / (t.N - 3))); });
        ok(off < 1.5, tag + ': the handle sits on the tick it names (' + off.toFixed(1) + 'px)'); await shot('2sliding');
        await put('hp-box', at(3) + t.d * 13); ok(/is 10 steps, not 13/.test(await text('hp-note')) && !(await score())[0], tag + ': counting from nothing is named: ' + await text('hp-note'));
        await put('hp-box', at(13)); ok(/has/.test(await text('hp-let')) && await text('hp-to') === t.item + ' 14' && await labels(), tag + ': it lands and goes on from there');
        await slide(t.N); ok(await page.locator('#hp-more').isDisabled(), tag + ': it stops at the end');
        await put('hp-box', at(t.N) + 1); await put('hp-box', at(t.N) + 1);
        ok(await page.locator('.hp-rules .em-op').count() === 3 && await clear('.hp-rules') && !(await spill('.hp-rules .em-op')).length && await labels(), tag + ': two misses show the number, then the rule'); await shot('3rule');
        await pick('late'); ok(/Try n = 1 in yours: it gives \$?\d/.test(await text('hp-note')) && await clear('#hp-end'), tag + ': a wrong rule is tried on term 1: ' + await text('hp-note')); await shot('4back');
        await put('hp-n', t.R - 1); ok(/as well/.test(await text('hp-note')), tag + ': one short is named');
        await put('hp-n', t.R); await page.waitForTimeout(300); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': the misses count'); await shot('5after');
        // 2. all in one leap, going down, by keyboard
        await show(seedFor('leap', t => t.v === 'down')); t = await model(); b = await score();
        await page.focus('#hp-range'); await page.keyboard.press('End'); await page.waitForTimeout(100);
        ok(await text('hp-to') === t.item + ' ' + t.N, tag + ': the arrow and End keys move it');
        await page.focus('#hp-box'); await page.keyboard.type(String(t.far)); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
        ok(await page.evaluate(() => !!document.activeElement.closest('.hp-rules')), tag + ': the focus moves on');
        await pick('ok'); await put('hp-n', t.R); await page.waitForTimeout(300);
        st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': one leap, right first time, scores'); await shot('6down');
        // 3. doubling, with the teacher's method: no rule, no way of working
        await show(seedFor('leap', t => t.v === 'geo'), true); t = await model(); b = await score(); await shot('7geo');
        await slide(t.N); await put('hp-box', t.a * t.d * (t.N - 1)); await put('hp-box', t.pre + t.far);
        ok(await page.locator('.hp-rules').count() === 0 && await page.locator('#hp-n').count() === 1, tag + ': with a method there is no rule to pick');
        await put('hp-n', t.R); await page.waitForTimeout(300); st = await score();
        const fb = await text('feedback-box'); ok(st[0] && st[1] === b[1] + 1 && !/×|÷|multipl|divid/.test(fb), tag + ': and no way of working is taught: ' + fb.slice(0, 160));
      } else {
        const cutTo = async (r, k) => { for (let i = 1; i < k; i++) await tap('.cp-more[data-r="' + r + '"]', 50); };
        await show(seedFor('cut', t => t.v === 'add' && t.guess === 'high' && t.L === 20)); t = await model(); b = await score();
        ok(await page.locator('.cp-guess .em-op').count() === 3 && await clear('.cp-guess') && !(await spill('.cp-guess .em-op')).length, tag + ': the guess comes first, above the footer'); await shot('1guess');
        await tap('.cp-guess [data-g="low"]'); ok(!(await score())[0] && await clear('#cp-same') && await big('.cp-cut .em-op'), tag + ': a guess is not marked'); await shot('2bars');
        const shaded = () => page.evaluate(() => [0, 1].map(r => { const B = document.getElementById('cp-b' + r).getBoundingClientRect(), c = [...document.querySelectorAll('#cp-b' + r + ' .is-in')]; return (c[c.length - 1].getBoundingClientRect().right - B.left) / B.width; }));
        const s0 = await shaded(); await tap('#cp-same'); ok(/Not yet/.test(await text('cp-note')), tag + ': unequal pieces are named: ' + await text('cp-note'));
        await cutTo(0, t.L / t.A[1]); await cutTo(1, t.L / t.B[1]); const s1 = await shaded();
        ok(s0.every((x, i) => Math.abs(x - s1[i]) < .012), tag + ': cutting never changes the shaded amount'); await shot('3cut');
        await tap('#cp-same', 300); ok(await page.locator('.cp-eq input').count() === 4 && await clear('#cp-go') && await wide() <= 1, tag + ': then the sum'); await shot('4sum');
        const x = t.A[0] * t.L / t.A[1], y = t.B[0] * t.L / t.B[1], fill = async v => { for (const [i, id] of ['cp-a', 'cp-c', 'cp-n', 'cp-d'].entries()) await page.fill('#' + id, String(v[i])); await tap('#cp-go'); };
        await fill([t.A[0], y, x + y, t.L]); ok(/more pieces now/.test(await text('cp-note')), tag + ': a top that did not change is named');
        await fill([x, y, x + y, 2 * t.L]); st = await score(); ok(st[0] && st[2] === b[2] + 1 && await page.locator('.cp-res .cp-bar').count() === 2, tag + ': bottoms added is wrong; the answer is drawn as one whole and some more'); await shot('5after');
        await show(seedFor('cut', t => t.v === 'sub' && t.A[1] !== t.L && t.B[1] !== t.L && t.L <= 12)); t = await model(); b = await score();
        ok(await page.locator('.cp-guess .em-op').count() === 2, tag + ': taking away offers two guesses');
        await tap('.cp-guess [data-g="' + t.guess + '"]'); await cutTo(0, 2 * t.L / t.A[1]); await cutTo(1, 2 * t.L / t.B[1]); await tap('#cp-same', 300);
        const D = 2 * t.L; await page.focus('#cp-a');
        for (const v of [t.A[0] * D / t.A[1], t.B[0] * D / t.B[1], t.ans[0], t.ans[1]]) { await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); }
        await page.waitForTimeout(700); st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': smaller pieces than needed and lowest terms both count, by keyboard');
        ok(/, and it is/.test(await text('cp-note')), tag + ': the guess is looked at again'); await shot('6sub');
        ok(await page.evaluate(() => document.querySelectorAll('.cp-res .is-gone').length) === t.B[0] * D / t.B[1], tag + ': what was taken stays as an outline');
      }
      ok((await text('feedback-box')).length > 40, tag + ': it is explained');
      const walk = await page.evaluate(k => {
        const q = { type: 'bigequation', question: k, equation: 'x', answer: '1', realKind: k, realSeed: 'x4' };
        const t = SFEqReal.model(q); q.explanation = k === 'leap' ? SFEqReal.whyLeap(t) : SFEqReal.whyCut(t);
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(await wide() <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ LEAP CUT FAILED' : 'EQ LEAP CUT OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ LEAP CUT FAILED'); process.exit(1); });
