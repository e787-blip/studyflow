// "Same bill?" (like terms, the distributive property) and "Unfold the powers"
// (rules of exponents), sf-eqreal.js + lesson.html, Dec 31. Every key is worked out
// again here. SF_RULES=1 stops before the page; SF_ONLY=bill|unfold, SF_SIZE=320|375d|1280|375r run parts.
const path = require('path'), root = path.join(__dirname, '../../../..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {}; require(path.join(root, 'sf-mathgen.js')); require(path.join(root, 'sf-eqreal.js'));
const R = window.SFEqReal, K = R.kindsFor, M = window.SFMathGen;
const at = (e, v, x) => { const p = M.parse(e); if (!p) return NaN; return Object.keys(p).reduce((s, k) => s + p[k] * (k ? (k === v + '1' ? x : NaN) : 1), 0); };
let bad = [], seen = {};
for (let i = 0; i < 5000 && bad.length < 6; i++) {
  const t = R.bill && R.bill('s' + i); if (!t) { bad.push('none'); break; } seen[t.ver] = (seen[t.ver] || 0) + 1; seen[t.id] = 1;
  const f = x => t.N * (x + t.c) + t.M * x;
  for (const x of [1, 4, 9, 17]) { if (at(t.order, t.v, x) !== f(x)) bad.push('order ' + t.order); if (at(t.key, t.v, x) !== f(x)) bad.push('key ' + t.key + ' for ' + t.order); if ((at(t.short, t.v, x) === f(x)) !== (t.same || (t.ver === 'join' && x === 1))) bad.push('short ' + t.ver + ' ' + t.short + ' at ' + x); }
  if (t.total !== f(t.answer) || t.answer < 3 || !t.later.includes(String(t.total)) || new RegExp('\\b' + t.answer + '\\b').test(t.later)) bad.push('later ' + t.later + ' ' + t.answer);
  if (at(t.order, t.v, t.low) < 0 || t.ver === 'join' && t.low !== 1) bad.push('a bill below zero ' + t.order);
  if (!M.exprGrade(t.key, t.key, t.order, 'Simplify').ok || M.exprGrade(t.order, t.key, t.order, 'Simplify').ok) bad.push('grade ' + t.key);
  if (t.same && M.exprGrade(t.short, t.key, t.order, 'Simplify').ok) bad.push('the friend gives the answer away ' + t.short);
  for (const s of ['1' + t.v, '9', t.v + t.v, 'abc', '', '-' + t.key, t.order, t.short]) { const n = R.billSlip(s, t); if (/undefined|NaN/.test(n) || !n && !M.exprGrade(s, t.key, t.order, 'Simplify')?.ok) bad.push('slip "' + s + '" ' + n); if (n.includes(t.key)) bad.push('slip gives it away ' + n); }
}
ok(!bad.length, 'bill: 5000 worked out again ' + bad.slice(0, 4).join(' | '));
ok(['join', 'first', 'once', 'same', 'lunch', 'coupon', 'fence'].every(k => seen[k]), 'bill: every kind of shortcut and story turns up ' + JSON.stringify(seen));
bad = []; seen = {};
for (let i = 0; i < 5000 && bad.length < 6; i++) {
  const t = R.unfold && R.unfold('s' + i); if (!t) { bad.push('none'); break; } seen[t.v] = 1; seen[t.tw.kind] = 1;
  for (const p of [t.small, t.big]) { const want = t.v === 'mul' ? p.x + p.y : t.v === 'div' ? p.x - p.y : p.x * p.y; if (p.n !== want || want < 2) bad.push('exponent ' + JSON.stringify(p));
    const ops = [p.x + p.y, p.x - p.y, p.x * p.y, p.x / p.y]; if (ops.filter(o => o === want).length !== 1) bad.push('a slip is right ' + t.v + JSON.stringify(p)); }
  if (t.small.x + t.small.y > 10 || (t.v === 'pow' && t.small.n > 9)) bad.push('too many factors');
  const w = t.tw; if (w.kind === 'zero' && (w.answer !== '1' || !w.text.includes('⁰'))) bad.push('zero');
  if (w.kind === 'neg' && (w.answer !== '1/' + Math.pow(t.b, w.n) || !R.judgeUnfold('twist', w.answer, t) || !R.judgeUnfold('twist', String(Math.pow(t.b, -w.n)), t) || R.judgeUnfold('twist', '-' + t.b * w.n, t) || R.judgeUnfold('twist', String(Math.pow(t.b, w.n)), t))) bad.push('neg ' + w.answer);
  if (w.kind === 'back' && (t.v === 'mul' ? w.from + +w.answer !== w.to : w.from * +w.answer !== w.to)) bad.push('back');
  if (!R.judgeUnfold('big', String(t.big.n), t) || !R.judgeUnfold('big', t.b + '^' + t.big.n, t) || R.judgeUnfold('big', '9^' + t.big.n, t)) bad.push('judge');
  for (const st of ['small', 'big', 'twist']) for (const x of ['', 'x', '0', '1', '-8', '7', '12', String(t.big.x * t.big.y), String(t.big.x + t.big.y)]) for (const pl of st === 'small' ? [false] : [false, true]) { const n = R.unfoldSlip(st, x, t, pl); if (/undefined|NaN/.test(n) || (!n && !R.judgeUnfold(st, x, t))) bad.push('slip ' + st + ' ' + x + ' ' + n); if (pl && /add|subtract|multipl|cancel|count the|take away/i.test(n)) bad.push('plain teaches ' + n); }
  if (/undefined|NaN/.test(JSON.stringify(t) + R.whyUnfold(t) + R.whyUnfold(t, true))) bad.push('words');
  if (/\badd|subtract|multipl|cancel/i.test(R.whyUnfold(t, true))) bad.push('plain why teaches');
}
ok(!bad.length, 'unfold: 5000 worked out again ' + bad.slice(0, 4).join(' | '));
ok(['div', 'mul', 'pow', 'zero', 'neg', 'back'].every(k => seen[k]), 'unfold: every rule and every last step turns up ' + Object.keys(seen));
// ── which lessons get which card ──
for (const t of ['Combining like terms', 'Distributive property', 'Expanding brackets', 'Equivalent expressions', 'Simplifying algebraic expressions', 'The Distributive Property and Combining Like Terms']) ok(K(t).join() === 'bill' && M.topicFor(t) === 'expressions', 'bill card and its own filler: ' + t + ' (' + M.topicFor(t) + ' ' + K(t) + ')');
for (const t of ['Exponent rules', 'Laws of exponents', 'Properties of Integer Exponents', 'Multiplying powers with the same base', 'Zero and negative exponents', 'Product of powers and quotient of powers']) ok(K(t).join() === 'unfold' && M.topicFor(t) === 'exponents', 'unfold card: ' + t + ' (' + M.topicFor(t) + ' ' + K(t) + ')');
for (const t of ['Rational exponents', 'Exponential functions', 'Exponential growth', 'Scientific notation', 'Powers of ten', 'Order of operations with exponents', 'The power rule for derivatives', 'Properties of logarithms', 'Solving exponential equations', 'Multiplying polynomials', 'Normal distribution', 'Combinations', 'Simplifying radical expressions', 'Rational expressions', 'Numerical expressions', 'Two-step equations', 'Equations with the distributive property', 'Factoring quadratics', 'Separation of powers', 'Laws of motion', 'Properties of matter']) ok(!K(t).includes('bill') && !K(t).includes('unfold'), 'neither card: ' + t + ' (' + K(t) + ')');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = 9', answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Combining like terms', 'bill'], ['Distributive property', 'bill'], ['Exponent rules', 'unfold'], ['Zero and negative exponents', 'unfold']]) for (const method of [false, true]) {
  let off = '', sames = 0; for (let di = 0; di < 20; di++) { const d = day(); R.assign(d, { title, dayIndex: di, method }); const c = d.filter(x => x.q.realKind === kind), m = c.map(x => R.model(x.q)); if (c.length !== 2 || m[0].id === m[1].id || c.some(x => !!x.q.realPlain !== method || /undefined|NaN/.test(JSON.stringify(x.q)))) off = 'day ' + di + ' ' + m.map(x => x && x.id);
    if (kind === 'bill') { sames += m.filter(x => x.same).length; if (title[0] === 'D' && m.some(x => x.ver === 'join')) off = 'joined terms on a brackets day'; } if (title[0] === 'Z' && m.some(x => !/zero|neg/.test(x.tw.kind))) off = 'no zero or negative ' + m.map(x => x.tw.kind);
    if (method && c.some(x => /open|multipl|\badd|subtract|like terms|cancel|÷ \d+ =/i.test(x.q.hint + x.q.explanation))) off = 'method taught: ' + c.map(x => x.q.hint + x.q.explanation); }
  ok(!off && (kind !== 'bill' || sames > 8 && sames < 32), title + (method ? ', with a method' : '') + ': two different cards, 20 days ' + off + (kind === 'bill' ? ' (same bill ' + sames + ' of 40)' : ''));
}
const DONE = () => { console.log(fails ? 'EQ BILL UNFOLD FAILED' : 'EQ BILL UNFOLD OK'); process.exit(fails ? 1 : 0); };
if (process.env.SF_RULES) DONE();
const seedFor = (kind, pred) => { for (let i = 0; i < 6000; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
const one = async (title, kind, [width, height, dark, touch, reduced]) => {
  const h = require('./harness'), fx = require('./fixture'), shots = process.env.SF_SHOTS, code = width + (dark ? 'd' : reduced ? 'r' : ''), tag = code + ' ' + kind;
  const plan = JSON.parse(JSON.stringify(fx.plan)); plan.id = 'eqb' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math'; plan.days[0].title = title; plan.days[0].microTopic = '';
  plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
  const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  ok(await page.evaluate(k => sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest && c.q.realKind === k).length, kind) === 2, tag + ': two on the day');
  const show = async (seed, plain) => { await page.evaluate(([k, seed, plain]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; sessionCards[i].q.realPlain = plain; cardIndex = i; showNextCard(); }, [kind, seed, !!plain]); await page.waitForTimeout(450); };
  const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(700); await page.screenshot({ path: shots + '/' + kind + '-' + code + '-' + n + '.png' }); } };
  const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
  const clear = sel => page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, sel);
  const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
  const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
  const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
  /* nothing sideways, and no text wider than its own cell */
  const wide = () => page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.sp-card .bl-tab > div, .sp-card .uf-eq, .sp-card .em-op, .sp-card .uf-ans')].filter(e => e.offsetParent).map(e => e.scrollWidth - e.clientWidth)));
  let t, b, st;
  if (kind === 'bill') {
    for (const id of ['lunch', 'coupon', 'shirts', 'fence', 'bowling']) { await show(seedFor('bill', t => t.id === id)); ok(await clear('.bl-say') && await wide() <= 1, tag + ' ' + id + ': story, table, dial and both answers above the footer, nothing cut (' + await wide() + ')'); ok(id !== 'fence' || !/order|price/i.test(await page.evaluate(() => document.querySelector('.sp-card').textContent)), tag + ': a fence is not an order'); await shot('0' + id); }
    await show(seedFor('bill', t => t.ver === 'join' && t.id === 'lunch')); t = await model(); b = await score();
    ok(await page.isDisabled('#bl-yes'), tag + ': no answer before one price is tried');
    ok(!(await page.evaluate(() => document.querySelector('.sp-card').textContent)).includes(t.key), tag + ': the short line is not on the card');
    await page.click('#bl-try'); ok((await text('bl-tab')).includes('=') && !(await text('bl-tab')).includes('≠'), tag + ': the joined line really does match at $1');
    await page.click('#bl-yes'); ok(/luck/.test(await text('bl-note')) && !(await score())[0], tag + ': one match is not enough: ' + await text('bl-note')); await shot('1luck');
    await page.click('#bl-try'); ok(/tried/.test(await text('bl-note')), tag + ': the same price twice is not a second try');
    const y0 = await page.evaluate(() => document.querySelector('.bl-say').getBoundingClientRect().top);
    for (let i = 0; i < 3; i++) { await page.click('#bl-more'); await page.click('#bl-try'); }
    ok(Math.abs(y0 - await page.evaluate(() => document.querySelector('.bl-say').getBoundingClientRect().top)) < 24 && (await text('bl-tab')).includes('≠') && (await text('bl-tab')).includes('$1$'), tag + ': new rows do not push the buttons about, and the price that matched stays'); await shot('2rows');
    await page.click('#bl-yes'); ok(/not the same/.test(await text('bl-note')), tag + ': the row that differs is pointed at: ' + await text('bl-note'));
    await page.click('#bl-no'); await page.waitForTimeout(150); ok(await page.locator('#bl-k').count() === 1 && await clear('#bl-go'), tag + ': then the short line');
    await put('bl-k', t.short); ok(/yours says/.test(await text('bl-note')) && !(await text('bl-note')).includes(t.key), tag + ': the slip is shown in dollars: ' + await text('bl-note')); await shot('3key');
    await put('bl-k', t.key.replace(/ /g, '').split('+').reverse().join('+')); ok((await text('bl-q')).includes(String(t.total)) && await clear('#bl-go') && !(await page.isVisible('#bl-tab')), tag + ': the other order counts; then the price'); await shot('4price');
    await put('bl-a', t.answer + 1); ok(/not \$/.test(await text('bl-note')), tag + ': a wrong price is tried in the bill: ' + await text('bl-note'));
    await put('bl-a', '$' + t.answer); await page.waitForTimeout(250); st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': one slip each, fixed, scores'); await shot('5after');
    await show(seedFor('bill', t => t.same && t.id === 'coupon'), true); t = await model(); b = await score();
    await page.focus('#bl-try'); await page.keyboard.press('Enter'); await page.focus('#bl-more'); await page.keyboard.press('Space'); await page.focus('#bl-try'); await page.keyboard.press('Enter');
    await page.focus('#bl-no'); await page.keyboard.press('Enter'); ok(/find one that does not/.test(await text('bl-note')), tag + ': "not the same" with no difference found is asked for one');
    await page.focus('#bl-yes'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    await page.keyboard.type(t.order); await page.keyboard.press('Enter'); await page.waitForTimeout(100); ok(/shorter/.test(await text('bl-note')), tag + ': the order typed back is the same bill, not shorter');
    await put('bl-k', '5'); await put('bl-a', 1); await put('bl-a', 1); await page.waitForTimeout(250); st = await score();
    ok(st[0] && st[2] === b[2] + 1 && !/brackets|goes with/.test(await text('feedback-box')), tag + ': by keyboard, with a method: wrong is a miss, and no way of working is shown'); await shot('6miss');
  } else {
    const open = async () => { while (await page.locator('.uf-p').count()) await page.click('.uf-p'); };
    for (const [n, pred] of [['div', t => t.v === 'div' && t.id === 'card'], ['mul', t => t.v === 'mul' && t.id === 'songs' && t.small.n >= 6], ['pow', t => t.v === 'pow' && t.id === 'cukm' && t.small.n >= 6]]) { await show(seedFor('unfold', pred)); await shot('0' + n); await open(); ok(await clear(n === 'div' ? '#uf-r1' : '#uf-go') && await wide() <= 1, tag + ' ' + n + ': written out, above the footer'); await shot('1' + n); }
    await show(seedFor('unfold', t => t.v === 'div' && t.tw.kind === 'neg' && t.id === 'download')); t = await model(); b = await score();
    await open(); ok(await page.locator('#uf-r0 .uf-f').count() === t.small.x && await page.locator('#uf-n').count() === 0, tag + ': the factors are there, nothing to type yet');
    for (let i = 0; i < t.small.y; i++) await page.click('#uf-r1 .uf-f:not(.is-x)');
    ok(await page.locator('#uf-r0 .uf-f.is-x').count() === t.small.y && await clear('#uf-go'), tag + ': each tap crosses out a pair'); await shot('2cross');
    await put('uf-n', 9); ok(/Count/.test(await text('uf-note')), tag + ': a wrong count: ' + await text('uf-note')); await put('uf-n', t.small.n);
    ok(await clear('#uf-go') && await wide() <= 1 && !(await page.evaluate(() => document.querySelector('.sp-card').textContent)).includes(t.answer), tag + ': then the big one, answer not shown'); await shot('3big');
    await put('uf-n', t.big.x * t.big.y); ok(/small one/.test(await text('uf-note')), tag + ': multiplying the powers is tried on the small one: ' + await text('uf-note')); await put('uf-n', t.b + '^' + t.big.n);
    ok(await clear('#uf-go'), tag + ': then a power below zero'); await shot('4twist'); await put('uf-n', -t.b * t.tw.n); ok(/below zero/.test(await text('uf-note')), tag + ': a negative answer is named'); await put('uf-n', t.tw.answer); await page.waitForTimeout(250);
    st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': one slip each, fixed, scores'); await shot('5after');
    await show(seedFor('unfold', t => t.v === 'pow')); t = await model(); b = await score();
    await page.focus('.uf-p'); for (let i = 0; i < t.small.y; i++) { await page.keyboard.press(i % 2 ? 'Space' : 'Enter'); await page.waitForTimeout(80); }
    for (const v of [t.small.n, t.big.n, 1, 1]) { await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await page.waitForTimeout(150); }
    st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': by keyboard; the last one wrong twice is a miss');
    await show(seedFor('unfold', t => t.v === 'mul'), true); t = await model(); b = await score(); ok(await page.locator('.uf-p').count() === 0 && await clear('#uf-go'), tag + ': with a method, nothing is unfolded'); await shot('6plain');
    await put('uf-n', t.big.n); await shot('7back'); await put('uf-n', t.tw.answer); await page.waitForTimeout(250); st = await score(); ok(st[0] && st[1] === b[1] + 1 && !/ more is |cancel|\d \+ \d/.test(await text('feedback-box')), tag + ': the plain card scores and teaches no way of working');
  }
  ok((await text('feedback-box')).length > 40 && await wide() <= 1, tag + ': explained, no sideways scroll');
  const walk = await page.evaluate(k => { const q = { type: 'bigequation', question: k, equation: 'x', answer: '1', realKind: k, realSeed: 'x4' }, t = SFEqReal.model(q); q.explanation = k === 'bill' ? SFEqReal.whyBill(t) : SFEqReal.whyUnfold(t); const s = SFWhiteboard.fromWrongAnswer(q, {}); return { type: s && s.type, text: JSON.stringify(s), right: correctAnswerText(q), sc: JSON.stringify(chatScene()) }; }, kind);
  ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right + walk.sc) && walk.right.length > 8, tag + ': walkthrough, tutor and results line (' + walk.right + ')');
  ok(!errors.length, tag + ': no page errors ' + errors.join('|')); await browser.close();
};
(async () => {
  const jobs = [];
  for (const [title, kind] of [['Combining like terms', 'bill'], ['Exponent rules', 'unfold']]) { if (process.env.SF_ONLY && process.env.SF_ONLY !== kind) continue;
    for (const s of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) { const code = s[0] + (s[2] ? 'd' : s[4] ? 'r' : ''); if (!process.env.SF_SIZE || process.env.SF_SIZE === code) jobs.push([title, kind, s]); } }
  if (!jobs.length) ok(false, 'no size or kind matched: nothing was tested');
  for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(j => one(...j).catch(e => ok(false, j[1] + ' ' + j[2][0] + ' ' + e.message.slice(0, 300)))));
  DONE();
})();
