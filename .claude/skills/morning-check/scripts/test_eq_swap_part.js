// "Swap it in" (two unknown prices, substitution) and "Part of a part" (a fraction of a
// fraction), sf-eqreal.js + lesson.html, Dec 29. Every story is solved again here from its
// own words. SF_RULES=1 stops before the page; SF_ONLY=swap|part and SF_SIZE run parts.
const path = require('path'), root = path.join(__dirname, '../../../..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js')); require(path.join(root, 'sf-eqreal.js'));
const R = window.SFEqReal, K = R.kindsFor, gcd = (a, b) => b ? gcd(b, a % b) : a;
let bad = [], vs = {}, ids = {};
/* an equation in two letters -> is it true for these prices? */
const holds = (eq, v) => { const js = eq.replace(/−/g, '-').replace(/(\d)([a-z(])/g, '$1*$2').replace(/([a-z])\b/g, m => v[m] === undefined ? 'NaN' : v[m]).split('='); return Math.abs(eval(js[0]) - eval(js[1])) < 1e-9; };
for (let i = 0; i < 6000; i++) {
  const t = R.swap && R.swap('s' + i); if (!t) { bad.push('none ' + i); if (bad.length > 5) break; continue; }
  vs[t.v] = 1; ids[t.id] = 1;
  const V = { [t.P.v]: t.p, [t.Q.v]: t.q }, say = t.text; let m;
  const rel = (m = /\$?(\d+) more/.exec(say)) ? t.q + +m[1] : (m = /\$?(\d+) (?:less|fewer)/.exec(say)) ? t.q - m[1] : (m = /twice|(\d) times/.exec(say)) ? t.q * (m[1] || 2) : NaN;
  if (rel !== t.p) bad.push('story ' + say);
  const c = new RegExp('(\\d+) ' + t.P.many + ' and (\\d+) ' + t.Q.many + ' (?:cost|hold) \\$?(\\d+)').exec(say);
  if (!c || c[1] * t.p + c[2] * t.q !== +c[3]) bad.push('total ' + say);
  if (t.P.v === t.Q.v || t.p === t.q || t.p < 1 || t.q < 1) bad.push('same ' + say);
  const nums = say.match(/\d+/g).map(Number); if (nums.includes(t.p) || nums.includes(t.q)) bad.push('answer in the story ' + say);
  if (t.rels.length !== 3 || t.rels.filter(o => holds(o.txt, V)).map(o => o.id).join() !== 'ok') bad.push('rels ' + JSON.stringify(t.rels) + t.p + ',' + t.q);
  /* only the right line leads to the right price */
  if (t.lines.length !== 3 || t.lines.filter(o => holds(o.txt, V)).map(o => o.id).join() !== 'ok') bad.push('lines ' + JSON.stringify(t.lines) + t.q);
  if (!holds(t.eq, V) || !R.judgeSwap(String(t.q), t.q) || !R.judgeSwap('$' + t.q, t.q) || R.judgeSwap(t.q + 1 + '', t.q) || R.judgeSwap('', t.q)) bad.push('judge ' + say);
  if (R.swapSlip('q', String(t.q), t) || /undefined|NaN/.test(say + R.whySwap(t) + R.whySwap(t, true) + JSON.stringify(t))) bad.push('text ' + say);
  if (/swap|bracket|substitut|instead of|put .* in place/i.test(R.whySwap(t, true))) bad.push('plain teaches ' + R.whySwap(t, true));
  if (t.tiles > 11) bad.push('too many tiles ' + say);
}
ok(!bad.length, '6000 price stories solved again ' + [...new Set(bad)].slice(0, 4)); ok(['more', 'less', 'times'].every(k => vs[k]) && Object.keys(ids).length >= 5, 'more, less and times, five settings ' + Object.keys(ids));
bad = []; let same = 0, diff = 0; const pid = {};
for (let i = 0; i < 6000; i++) {
  const t = R.part && R.part('p' + i); if (!t) { bad.push('none ' + i); if (bad.length > 5) break; continue; }
  pid[t.id] = 1; const f = [...t.text.matchAll(/(\d+)\/(\d+)/g)].map(m => [+m[1], +m[2]]), [a, b] = t.A, [c, d] = t.B; b === d ? same++ : diff++;
  if (f.length !== 2 || !f.some(x => x + '' === t.A + '') || !f.some(x => x + '' === t.B + '')) bad.push('story ' + t.text);
  if (t.ans[0] * b * d !== a * c * t.ans[1] || gcd(...t.ans) !== 1 || a >= b || c >= d || gcd(a, b) > 1 || gcd(c, d) > 1) bad.push('answer ' + t.text + t.ans);
  if (!R.judgePart(String(a * c), String(b * d), t) || !R.judgePart(...t.ans.map(String), t) || R.judgePart(String(a * c), String(b * c), t) || R.judgePart(String(a + c), String(b + d), t) || (b === d && R.judgePart(String(a * c), String(b), t)) || R.judgePart('', '', t)) bad.push('judge ' + t.text);
  if (R.partSlip(String(a * c), String(b * d), t) || /undefined|NaN/.test(R.whyPart(t) + R.whyPart(t, true))) bad.push('text ' + t.text);
  for (const [n, e] of [[a * c, b * c], [a + c, b + d], ...(b === d ? [[a * c, b]] : [])]) for (const pl of [false, true]) if (!R.partSlip(String(n), String(e), t, pl)) bad.push('unnamed ' + n + '/' + e + ' ' + t.text);
  if (b > 5 || d > 6 || /\b(?:cut|rows?|columns?|pieces?|multipl\w*|×)\b|×/.test(R.whyPart(t, true) + R.partSlip(String(a + c), String(b + d), t, true) + R.partSlip(String(a * c), String(b * c), t, true))) bad.push('plain teaches ' + R.whyPart(t, true));
}
ok(!bad.length, '6000 parts of parts worked out again ' + [...new Set(bad)].slice(0, 4)); ok(same > 800 && diff > 2500 && Object.keys(pid).length >= 5, 'equal bottoms often enough (' + same + ' of 6000), five settings');
ok([...Array(300)].every((_, i) => { const x = R.part('q' + i + '|b0'), y = R.part('q' + i + '|b1'); return (x.A[1] === x.B[1]) !== (y.A[1] === y.B[1]) && R.swap('q' + i + '|b0').v !== R.swap('q' + i + '|b1').v; }), 'two on one day are different kinds');
for (const t of ['Solving systems by substitution', 'Substitution method', 'Systems of equations: substitution']) ok(K(t).join() === 'swap', 'Swap it in: ' + t + ' (' + K(t) + ')');
for (const t of ['Multiplying fractions', 'Multiplying fractions and mixed numbers', 'Fractions: multiplication']) ok(K(t).join() === 'part', 'Part of a part: ' + t + ' (' + K(t) + ')');
for (const t of ['Systems of equations', 'Elimination method', 'Evaluating expressions by substitution', 'Substitution and elimination methods', 'Graphing systems', 'Integration by substitution']) ok(K(t).join() !== 'swap', 'not only Swap it in: ' + t + ' (' + K(t) + ')');
for (const t of ['Fraction of a number', 'Dividing fractions', 'Adding fractions', 'Multiplying fractions by whole numbers', 'Multiplying algebraic fractions', 'Multiplying decimals', 'Fractions']) ok(!K(t).includes('part'), 'no Part of a part: ' + t + ' (' + K(t) + ')');
ok([...Array(300)].every((_, i) => R.part('q' + i + '|b0').id !== R.part('q' + i + '|b1').id && R.swap('q' + i + '|b0').id !== R.swap('q' + i + '|b1').id), 'two on one day tell different stories');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Substitution method', 'swap'], ['Multiplying fractions', 'part']]) for (const method of [false, true]) {
  const d = day(); R.assign(d, { title, dayIndex: 1, method }); const c = d.filter(x => x.q.realKind === kind);
  ok(c.length === 2 && c.every(x => !!x.q.realPlain === method && x.q.answer && !/undefined|NaN/.test(JSON.stringify(x.q))), title + (method ? ' with a method: the plain card' : '') + ': two (' + c.map(x => x.q.answer) + ')');
  if (method) ok(c.every(x => !/swap|bracket|substitut|\bcut\b|\brows?\b|pieces|multipl/i.test(x.q.hint + x.q.explanation)), title + ': the plain card names no way of working');
}
const DONE = () => { console.log(fails ? 'EQ SWAP PART FAILED' : 'EQ SWAP PART OK'); process.exit(fails ? 1 : 0); };
if (process.env.SF_RULES) DONE();
const seedFor = (kind, pred) => { for (let i = 0; i < 6000; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
const one = async (title, kind, [width, height, dark, touch, reduced]) => {
  const h = require('./harness'), fx = require('./fixture'), shots = process.env.SF_SHOTS, code = width + (dark ? 'd' : reduced ? 'r' : ''), tag = code + ' ' + kind;
  const plan = JSON.parse(JSON.stringify(fx.plan)); plan.id = 'eqs' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math'; plan.days[0].title = title; plan.days[0].microTopic = '';
  plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
  const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  const eq = await page.evaluate(() => sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest).map(c => c.q.realKind || '-'));
  ok(eq.filter(k => k === kind).length === 2 && eq.length >= 18, tag + ': two on the day (' + eq.length + ' equations)');
  const show = async (seed, plain) => { await page.evaluate(([k, seed, plain]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; sessionCards[i].q.realPlain = plain; cardIndex = i; showNextCard(); }, [kind, seed, !!plain]); await page.waitForTimeout(450); };
  const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(600); await page.screenshot({ path: shots + '/' + kind + '-' + code + '-' + n + '.png' }); } };
  const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
  const clear = sel => page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, sel);
  const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
  const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
  const tap = async (sel, ms) => { await page.click(sel); await page.waitForTimeout(ms || 160); };
  const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const fits = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].filter(b => b.offsetParent).every(b => b.scrollWidth <= b.clientWidth + 1), sel);
  let t, b, st;
  if (kind === 'swap') {
    const pick = id => tap('#sw-in .em-op[data-id="' + id + '"]', 250);
    await show(seedFor('swap', t => t.v === 'more' && t.m === 3 && t.n === 4)); t = await model(); b = await score();
    ok(await clear('.hp-rules') && await fits('.hp-rules .em-op'), tag + ': the story and three lines above the footer'); await shot('1start');
    await pick('rev'); ok(/yours makes it/.test(await text('sw-note')) && !(await score())[0], tag + ': a line the wrong way round is tried on a price: ' + await text('sw-note')); await shot('2tiles');
    ok(await page.locator('.sw-p').count() === 3 && await page.locator('.sw-tiles > .sw-t').count() === 4 && await clear('#sw-tiles'), tag + ': a tile for everything bought');
    await tap('.sw-p[data-k="1"]'); await tap('.sw-p[data-k="1"]'); ok(await page.locator('.sw-p.is-on').count() === 0, tag + ': a swap can be undone');
    await tap('.sw-p[data-k="0"]'); await tap('.sw-p[data-k="1"]'); ok(await page.locator('.sw-grp').count() === 2 && await page.locator('#sw-next .em-op').count() === 0, tag + ': every one has to be swapped'); await tap('.sw-p[data-k="2"]', 300);
    ok(await page.locator('.sw-tiles .sw-t.is-num').count() === 3 && await clear('#sw-next') && await wide() <= 1, tag + ': three swaps bring three amounts, then the line'); await shot('3line');
    await pick('nob'); ok(/there are 3/.test(await text('sw-note')) && await clear('#sw-go'), tag + ': lost brackets are named: ' + await text('sw-note')); await shot('4solve');
    await put('sw-box', t.T - t.sum.d); ok(/together/.test(await text('sw-note')), tag + ': not divided is named: ' + await text('sw-note'));
    await put('sw-box', t.q); ok(/half of it/.test(await text('sw-let')) && !(await score())[0], tag + ': one price is not the end');
    await put('sw-box', t.q); ok(/again/.test(await text('sw-note')), tag + ': the same price twice is named'); await put('sw-box', t.pre + t.p); await page.waitForTimeout(300);
    st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': the wrong lines count'); await shot('5after');
    /* by keyboard, right first time, "less" and "times" */
    for (const v of ['less', 'times']) {
      await show(seedFor('swap', t => t.v === v && (v === 'times' ? t.tiles === 10 : t.id === 'boxes'))); t = await model(); b = await score();
      await page.focus('#sw-in .em-op[data-id="ok"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
      for (let i = 0; i < t.m; i++) { await page.keyboard.press(i ? 'Enter' : 'Space'); await page.waitForTimeout(80); }
      ok(await wide() <= 1 && await page.evaluate(() => !!document.activeElement.closest('#sw-next')), tag + ': ' + v + ', swapped by keyboard, the focus moves on'); await shot('6' + v);
      await page.focus('#sw-next .em-op[data-id="ok"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
      await page.keyboard.type(String(t.q)); await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.type(String(t.p)); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
      st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': ' + v + ', right first time, scores');
    }
    await show(seedFor('swap', t => t.v === 'more'), true); t = await model(); b = await score(); await shot('7plain');
    ok(await page.locator('.hp-rules, .sw-tiles, .sw-key').count() === 0 && await clear('#sw-go') && await page.evaluate(() => { const c = document.querySelector('.sp-card').getBoundingClientRect().right; return [...document.querySelectorAll('.sw-two input')].every(e => e.getBoundingClientRect().right <= c + 1); }), tag + ': with a method, no line and no tiles, both boxes inside the card');
    await page.fill('#sw-a', String(t.q)); await put('sw-b', t.p); ok(/wrong way round/.test(await text('sw-note')), tag + ': the two swapped over is named');
    await page.fill('#sw-a', String(t.p)); await put('sw-b', t.q); await page.waitForTimeout(300); st = await score();
    ok(st[0] && st[1] === b[1] + 1 && !/swap|bracket|substitut|stand in/i.test(await text('feedback-box')), tag + ': the plain card scores and teaches no way of working'); await shot('8plain');
  } else {
    const cut = async n => { for (let i = 1; i < n; i++) await tap('#pp-more', 50); }, row = i => tap('#pp-had .pp-row:nth-child(' + i + ')');
    await show(seedFor('part', t => t.A[1] === t.B[1] && t.A[1] === 5 && t.A[0] === 3)); t = await model(); b = await score();
    ok(await clear('.cp-guess') && await fits('.cp-guess .em-op'), tag + ': the story and the guess above the footer'); await shot('1guess');
    ok(!(await page.evaluate(() => document.querySelector('.sp-card').innerText)).includes(t.ans.join('/')), tag + ': the answer is not on the card');
    await tap('[data-g="more"]'); ok(!(await score())[0] && await clear('#pp-took'), tag + ': a guess is not marked');
    await tap('#pp-took'); ok(/Press \+/.test(await text('pp-note')), tag + ': no cuts yet'); await cut(4); await row(2); await tap('#pp-took'); ok(/cannot take exactly/.test(await text('pp-note')), tag + ': 4 rows cannot give fifths: ' + await text('pp-note'));
    await cut(2); await tap('#pp-took'); ok(/2 of 5 rows/.test(await text('pp-note')), tag + ': too few rows: ' + await text('pp-note')); await row(3); await shot('2cut');
    const h0 = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.pp-row')].map(r => r.getBoundingClientRect().height))); ok(h0 > 24, tag + ': rows are big enough to tap (' + Math.round(h0) + 'px)');
    await tap('#pp-took', 700); ok(await page.locator('#pp-rest i').count() === 4 && await clear('#pp-go') && await wide() <= 1, tag + ': the cuts run across the whole');
    const line = await page.evaluate(() => { const r = [...document.querySelectorAll('#pp-had .pp-row')].slice(1).map(e => e.getBoundingClientRect().top + 1), x = [...document.querySelectorAll('#pp-rest i')].map(e => e.getBoundingClientRect().top + 1); return Math.max(...r.map((y, i) => Math.abs(y - x[i]))); }); ok(line < 1.6, tag + ': and meet the cuts already there (' + line.toFixed(1) + 'px)'); await shot('3count');
    await page.fill('#pp-a', String(t.A[0] * t.B[0])); await put('pp-b', 5 * t.B[0]); ok(/in the whole/.test(await text('pp-note')) && await clear('#pp-note'), tag + ': counting the shaded part only is named: ' + await text('pp-note'));
    await page.fill('#pp-a', String(t.A[0] * t.B[0])); await put('pp-b', 5); await page.waitForTimeout(400); st = await score(); ok(st[0] && st[2] === b[2] + 1 && /never gives you more/.test(await text('pp-note')), tag + ': keeping the bottom is wrong, and the guess is looked at again'); await shot('4after');
    await show(seedFor('part', t => t.A + '' === '1,2' && t.B + '' === '3,4')); t = await model(); b = await score();
    await page.focus('[data-g="less"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(120); for (let i = 0; i < 3; i++) await page.keyboard.press('Enter');
    await page.focus('#pp-had .pp-row:nth-child(2)'); await page.keyboard.press('Space'); ok(await page.evaluate(() => document.activeElement.classList.contains('pp-row')), tag + ': the row keeps the focus');
    await tap('#pp-took', 300); await page.keyboard.type('6'); await page.keyboard.press('Enter'); await page.keyboard.type('16'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': 2 of 4 rows is a half, and 6/16 counts, by keyboard'); await shot('5half');
    await show(seedFor('part', t => t.B[1] === 6), true); t = await model(); b = await score(); await tap('[data-g="less"]'); await shot('6plain');
    ok(await page.locator('.pp-fig').count() === 0, tag + ': with a method, no picture and no cutting'); await page.fill('#pp-a', String(t.ans[0])); await put('pp-b', t.ans[1]); await page.waitForTimeout(300);
    st = await score(); ok(st[0] && st[1] === b[1] + 1 && !/\bcut|rows?\b|pieces|×/i.test(await text('feedback-box')), tag + ': the plain card scores and teaches no way of working');
  }
  ok((await text('feedback-box')).length > 40 && await wide() <= 1, tag + ': explained, no sideways scroll');
  const walk = await page.evaluate(k => { const q = { type: 'bigequation', question: k, equation: 'x', answer: '1', realKind: k, realSeed: 'x4' }, t = SFEqReal.model(q); q.explanation = k === 'swap' ? SFEqReal.whySwap(t) : SFEqReal.whyPart(t); const s = SFWhiteboard.fromWrongAnswer(q, {}); return { type: s && s.type, text: JSON.stringify(s), right: correctAnswerText(q) }; }, kind);
  ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
  ok(!errors.length, tag + ': no page errors ' + errors.join('|')); await browser.close();
};
(async () => {
  const jobs = [];
  for (const [title, kind] of [['Substitution method', 'swap'], ['Multiplying fractions', 'part']]) { if (process.env.SF_ONLY && process.env.SF_ONLY !== kind) continue;
    for (const s of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) { const code = s[0] + (s[2] ? 'd' : s[4] ? 'r' : ''); if (!process.env.SF_SIZE || process.env.SF_SIZE === code) jobs.push([title, kind, s]); } }
  if (!jobs.length) ok(false, 'no size or kind matched: nothing was tested');
  for (let i = 0; i < jobs.length; i += 2) await Promise.all(jobs.slice(i, i + 2).map(j => one(...j).catch(e => ok(false, j[1] + ' ' + j[2][0] + ' ' + e.message.slice(0, 300)))));
  DONE();
})();
