// Lessons that were filled with the wrong maths (Dec 29): probability days got twelve
// means and medians, compound events "x + 7 = 15", "Substitution method" one-variable
// equations, multiplying fractions got adding and dividing, "Domain and range" got the
// range of a list; and cards that were about something else. Every generated answer is
// worked out again from the words of its own question. No page needed for the rules;
// SF_RULES=1 stops there.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../../..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js')); require(path.join(root, 'sf-eqreal.js'));
const G = window.SFMathGen, K = window.SFEqReal.kindsFor;
const want = { probability: ['Probability', 'Simple probability', 'Theoretical and experimental probability', 'Probability of simple events'],
  compound: ['Compound events', 'Compound probability', 'Probability of compound events', 'Independent events', 'Tree diagrams and sample spaces'],
  systems: ['Substitution method', 'Solving by substitution', 'Solving systems by substitution', 'Systems of equations'],
  fracmul: ['Multiplying fractions', 'Multiply fractions', 'Multiplying fractions and mixed numbers', 'Fraction of a number', 'Multiplication of fractions'],
  functions: ['Domain and range', 'Functions: domain and range'],
  data: ['Mean, median, mode and range', 'Statistics and probability', 'Median and mode', 'Data and probability'],
  fractions: ['Fractions', 'Multiplying and dividing fractions', 'Dividing fractions'], fracadd: ['Adding fractions'],
  '': ['Evaluating expressions by substitution', 'Integration by substitution', 'Substitution reactions', 'Two-step equations', 'Family tree diagrams'] };
for (const f in want) for (const t of want[f]) ok(G.topicFor(t) === f, 'family of ' + t + ': ' + (G.topicFor(t) || 'none') + ' (want ' + (f || 'none') + ')');
for (const [t, no] of [['Volume of triangular prisms', 'box'], ['Area of triangles', 'alone'], ['Area of trapezoids and parallelograms', 'alone'], ['Coordinate plane', 'rule'], ['Compound events', 'chance']]) ok(!K(t).includes(no), 'no ' + no + ' card on ' + t + ' (' + K(t) + ')');
for (const [t, yes] of [['Volume of rectangular prisms', 'box'], ['Volume of prisms', 'box'], ['Area and perimeter', 'alone'], ['Graphing linear equations on the coordinate plane', 'rule'], ['Probability', 'chance'], ['Slope on the coordinate plane', 'rule']]) ok(K(t).includes(yes), yes + ' stays on ' + t + ' (' + K(t) + ')');

const val = s => { const m = /^(-?\d+)(?:\/(\d+))?$/.exec(s); return m ? m[1] / (m[2] || 1) : NaN; };
const low = s => { const m = /^(\d+)\/(\d+)$/.exec(s); if (!m) return true; let a = +m[1], b = +m[2]; while (b) [a, b] = [b, a % b]; return a === 1 && m[2] !== '1'; };
const bad = [], seen = {};
/* What a two-event question is worth, counted out one outcome at a time. */
function count(eq) {
  const sets = { coin: ['heads', 'tails'], cube: [1, 2, 3, 4, 5, 6] }; let m;
  if (m = /How many different (?:\w+) are there/.exec(eq)) return (eq.match(/\d+/g) || []).reduce((x, y) => x * y, 1);
  if (m = /A bag has (\d+) (\w+) and (\d+) (\w+) .*put back.*P\((\w+), then (\w+)\)/.exec(eq)) { const bag = [...Array(+m[1]).fill(m[2]), ...Array(+m[3]).fill(m[4])]; let n = 0; bag.forEach(a => bag.forEach(b => { if (a === m[5] && b === m[6]) n++; })); return n / bag.length ** 2; }
  if (m = /P\((heads|tails) and (?:a |an )?(.+?)\)/.exec(eq)) { const t = m[2], hit = x => /even/.test(t) ? x % 2 === 0 : /odd/.test(t) ? x % 2 === 1 : (/greater than (\d)/.exec(t)) ? x > +/greater than (\d)/.exec(t)[1] : x === +t; let n = 0; sets.coin.forEach(a => sets.cube.forEach(b => { if (a === m[1] && hit(b)) n++; })); return n / 12; }
  if (m = /Two coins.*P\((.+)\)/.exec(eq)) { const all = ['HH', 'HT', 'TH', 'TT'], f = { 'two heads': x => x === 'HH', 'two tails': x => x === 'TT', 'one of each': x => x[0] !== x[1], 'at least one head': x => /H/.test(x) }[m[1]]; return all.filter(f).length / 4; }
  return NaN;
}
for (const fam of ['probability', 'compound', 'fracmul']) {
  const gens = G.equations(fam) || []; const p = G.promptFor(fam);
  ok(gens.length >= 4 && !!p && p.forms.length === 12 && G.wordFor(fam).length >= 1, fam + ': ' + gens.length + ' shapes and a rule for the model');
  for (const g of gens) for (let i = 0; i < 400; i++) {
    const e = g(); let v = NaN, m; seen[g.name] = e;
    if (fam === 'fracmul') {
      const f = (e.eq.match(/\d+ \d+\/\d+|\d+\/\d+|\d+/g) || []).map(s => s.split(' ').map(val).reduce((a, b) => a + b, 0));
      v = f.length === 2 && /×| of /.test(e.eq) ? f[0] * f[1] : NaN;
    } else if (fam === 'compound') v = count(e.eq);
    else if (m = /There are (\d+) (\w+) and (\d+) (\w+) .*P\((not )?(\w+)\)/.exec(e.eq)) { const n = { [m[2]]: +m[1], [m[4]]: +m[3] }, T = +m[1] + +m[3]; v = (m[5] ? T - n[m[6]] : n[m[6]]) / T; }
    else if (m = /The chance of (?:\w+ )+is (\d+\/\d+)\. .*?(\d+) (?:games|days|tries)/.exec(e.eq)) v = val(m[1]) * m[2];
    else if (m = /happened (\d+) times in (\d+) tries/.exec(e.eq)) v = m[1] / m[2];
    if (!(Math.abs(v - val(e.ans)) < 1e-9) || !low(e.ans) || (e.q || '').length > 28 || /undefined|NaN/.test(JSON.stringify(e))) bad.push(g.name + ' ' + e.eq + ' => ' + e.ans + ' not ' + v);
  }
  for (const w of G.wordFor(fam)) for (let i = 0; i < 200; i++) { const q = w(); if (/undefined|NaN/.test(JSON.stringify(q)) || String(q.steps[q.steps.length - 1].answer) !== q.answer) bad.push('word ' + JSON.stringify(q).slice(0, 90)); }
}
ok(!bad.length, 'every answer worked out again ' + bad.slice(0, 4)); if (process.env.SF_SEE) console.log(seen);
const app = fs.readFileSync(path.join(root, 'app.html'), 'utf8').split('\n'), at = x => app.findIndex(l => l.includes(x));
let e = at('function subjText'); const st = e; while (!/^  }/.test(app[e])) e++;
const classify = Function(app.slice(st, e + 1).join('\n') + app.slice(at('var SUBJECT_TERMS = {'), at('// ── STRONG SUBJECT AUTO-DETECTION')).join('\n') + ';return classifySubject')();
for (const t of ['Substitution method', 'Solving systems by substitution', 'Multiply fractions', 'Fraction of a number', 'Probability of compound events', 'Probability', 'Basic probability', 'Theoretical and experimental probability']) ok(classify(t, 'a shop sells drinks and snacks') === 'math', t + ' is maths (' + classify(t, 'a shop sells drinks and snacks') + ')');
{ const n = 'Probability tells how likely something is. A bag has red and blue marbles. Experimental probability is what happened in trials. Expected number: chance times number of tries.'; for (const t of ['Probability', 'Basic probability']) ok(classify(t, n) === 'math', t + ' is maths with its own notes (' + classify(t, n) + ')'); }
for (const t of ['Probability in genetics', 'Substitution reactions', 'Genetics: probability and Punnett squares']) ok(classify(t, 'atoms and alleles in the cell nucleus') !== 'math', t + ' is not maths');
require(path.join(root, 'sf-questions.js'));
{ const Q = window.SFQuestions || window, key = a => (Q.sanitizeDayQuestions({ questions: [{ type: 'bigequation', question: 'Find the probability', equation: 'P(red, then green)?', answer: a, hint: 'h', explanation: 'e' }] }).questions[0] || {}).answer;
  ok(key('15/144 or 5/48') === '5/48' && key('4/8 = 1/2') === '1/2', 'one amount written twice is one answer (' + key('15/144 or 5/48') + ')');
  ok(key('x = 3 or x = -3') === 'x = 3 or x = -3' && key('1/2 or 1/3') === '1/2 or 1/3' && key('3/8') === '3/8', 'two different answers are kept'); }
{ const src = fs.readFileSync(path.join(root, 'lesson.html'), 'utf8'), g = /function genSystemSub\(\) \{[\s\S]*?\n  \}/.exec(src)[0], mk = Function('randInt', 'co', 'sgn', 'return ' + g)((a, b) => a + Math.floor(Math.random() * (b - a + 1)), a => a === 1 ? '' : String(a), String);
  ok([...Array(3000)].every(() => !/[+−] 0;/.test(mk().eq)), 'no "y = x + 0"'); }
const DONE = () => { console.log(fails ? 'MATH FAMILIES FAILED' : 'MATH FAMILIES OK'); process.exit(fails ? 1 : 0); };
// Dec 31: a geometry lesson that names one thing is filled with that thing.
{ const G = window.SFMathGen, pr = s => (s.match(/\d+/g) || []).map(Number);
  const work = (c) => { const n = pr(c.eq.replace(/[²³]/g, '')); if (/surface/.test(c.q)) return n.length > 1 ? 2 * (n[0] * n[1] + n[0] * n[2] + n[1] * n[2]) : 6 * n[0] * n[0]; if (/height/.test(c.q)) return n[0] / n[1] / n[2]; if (/volume/.test(c.q)) return n.length > 1 ? n[0] * n[1] * n[2] : n[0] ** 3; return null; };
  for (const [t, re] of [['Volume of rectangular prisms', /^(Box|Cube)/], ['Surface area of prisms', /^(Box|Cube)/], ['Circumference and area of circles', /^Circle/], ['Pythagorean theorem', /^Right triangle/], ['Angles in polygons', /sides|triangle/], ['Area and perimeter of rectangles', /^Rectangle/]]) {
    const off = [], all = new Set(); for (const g of G.equations(G.topicFor(t), t)) for (let i = 0; i < 200; i++) { const c = g(), w = work(c); all.add(c.eq); if (/^Circle: (\d+) cm across/.test(c.eq) && c.ans !== (/area/.test(c.q) ? pr(c.eq)[0] ** 2 / 4 : pr(c.eq)[0]) + 'π') off.push(c.eq + c.ans); if (!re.test(c.eq)) off.push(c.eq); if (w !== null && w !== Number(c.ans)) off.push(c.eq + ' = ' + c.ans); }
    ok(all.size >= 18, t + ': enough different problems for a whole day (' + all.size + ')'); ok(!off.length, 'geometry filler on its own topic, worked out again: ' + t + ' ' + off.slice(0, 2)); }
  ok(!G.equations(G.topicFor('Surface area of cylinders') || 'geometry', 'Surface area of cylinders').some(g => /surface/.test(g().q)), 'a cylinder surface day is not filled with boxes only');
  ok(G.equations('geometry', 'Geometry review').length > 6, 'a general geometry day keeps the mix'); }
if (process.env.SF_RULES) DONE(); else (async () => {
  const h = require('./harness'), fx = require('./fixture');
  for (const [title, re] of [['Substitution method', /;|\by\b/], ['Multiplying fractions', /×| of /], ['Compound events', /How many different|P\(/], ['Probability', /P\(|chance|tries/]]) {
    const plan = JSON.parse(JSON.stringify(fx.plan)); plan.id = 'fam' + title.length; plan.subject = 'Maths: ' + title; plan.subjectType = 'math'; plan.days[0].title = title; plan.days[0].microTopic = ''; plan.days[0].questions = [];
    const { page, errors, browser } = await h.open({ plan, day: 0, width: 375, height: 812, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
    const got = await page.evaluate(() => sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest && !c.q.realKind).map(c => c.q.equation));
    ok(got.length >= 14 && got.every(x => re.test(x)), title + ': ' + got.length + ' equations, all about it ' + got.filter(x => !re.test(x)).slice(0, 2));
    const wrong = await page.evaluate(async () => {
      const bad = []; const cards = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest && !c.q.realKind);
      for (const c of cards) {
        cardIndex = sessionCards.indexOf(c); showNextCard(); await new Promise(r => setTimeout(r, 90));
        const box = document.getElementById('fill-input'), before = correctCount, shown = document.querySelector('#session-card').innerText;
        if (!box) { bad.push('no box ' + c.q.equation); continue; }
        const p = document.querySelector('.mx-panel') ; if (p && p.scrollWidth > p.clientWidth + 2) bad.push('too wide ' + c.q.equation);
        const multi = document.querySelectorAll('.mx-multi input:not(#fill-input)');
        if (multi.length) { const v = c.q.answer.match(/-?\d+/g); multi.forEach((el, i) => { el.value = v[i]; el.dispatchEvent(new Event('input', { bubbles: true })); }); } else { box.value = c.q.answer; box.dispatchEvent(new Event('input')); }
        document.querySelector('.fill-submit').click();
        if (correctCount !== before + 1) bad.push('marked wrong ' + c.q.equation + ' ' + c.q.answer);
        if (/\^|\*/.test(shown)) bad.push('raw maths ' + shown.slice(0, 80));
      }
      return bad;
    });
    if (title === 'Probability') ok(await page.evaluate(() => [['5/10', '5/10', true], ['1/2', '5/10', true], ['5/9', '5/10', false], ['6/16', '3/8', false], ['3/8', '3/8', true]].every(x => sysGrade(x[0], x[1], '') === x[2])), 'a fraction typed just as the key says is right, and lowest terms still count');
    ok(!wrong.length, title + ': every card reads well and its answer is right ' + wrong.slice(0, 3)); ok(!errors.length, title + ': no page errors ' + errors.join('|'));
    await browser.close();
  }
  DONE();
})().catch(e => { console.log('FAIL ' + e.message); fails++; DONE(); });
