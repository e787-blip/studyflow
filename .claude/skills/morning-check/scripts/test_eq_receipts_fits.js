// "Two orders" and "How many fit?" (sf-eqreal.js + lesson.html), Dec 22.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, K = R.kindsFor;
ok(!!(R && R.receipts && R.fits), 'sf-eqreal.js has receipts and fits');
if (!(R && R.receipts && R.fits)) { console.log('EQ RECEIPTS FITS FAILED'); process.exit(1); }

// Two orders: every price pair is found again by trying every pair, not by trusting the key.
let bad = [], ids = {}, ks = {};
for (let i = 0; i < 3000; i++) {
  const t = R.receipts('r' + i); if (!t) { bad.push('null ' + i); continue; } ids[t.id] = 1; ks[t.k] = 1;
  const sols = [];
  for (let x = 1; x <= 60; x++) for (let y = 1; y <= 60; y++) if (t.a * x + t.b * y === t.T1 && t.c * x + t.d * y === t.T2) sols.push([x, y]);
  if (sols.length !== 1 || sols[0][0] !== t.x || sols[0][1] !== t.y) bad.push('solution ' + i);
  if (t.c !== t.k * t.a || t.n !== t.k * t.b - t.d || t.n < 2 || t.gap !== t.k * t.T1 - t.T2 || t.gap !== t.n * t.y) bad.push('elimination ' + i);
  if (t.x === t.y || [t.a, t.b, t.c, t.d, t.T1, t.T2].some(v => v === t.x || v === t.y)) bad.push('a price is printed in the story ' + i);
  if (t.eqs.length !== 3 || t.eqs.filter(o => o.id === 'ok').length !== 1 || new Set(t.eqs.map(o => o.txt)).size !== 3) bad.push('eqs ' + i);
  if (R.receiptSlip('total', String(t.T1), t) !== 'items') bad.push('total slip ' + i);
  if (R.receiptSlip('gap', String(t.k * t.T1 + t.T2), t) !== 'added') bad.push('gap slip ' + i);
  if (R.receiptSlip('b', String(t.gap), t) !== 'all') bad.push('b slip ' + i);
  if (R.receiptSlip('a', String(t.a * t.x), t) !== 'all') bad.push('a slip ' + i);
  if (!R.judgeWhole('$' + t.x, t.x) || R.judgeWhole(String(t.x + 1), t.x) || R.judgeWhole('-' + t.x, t.x)) bad.push('judge ' + i);
  if (/undefined|NaN/.test(t.text + R.whyReceipts(t))) bad.push('text ' + i);
}
ok(!bad.length, '3000 pairs of orders solved again by brute force, no price printed, every slip named ' + bad.slice(0, 4));
ok(Object.keys(ids).length >= 4 && Object.keys(ks).length === 2, 'several stories, two multipliers (' + Object.keys(ids) + ')');

// How many fit: the count is made again with whole numbers (q-ths).
bad = []; ids = {}; let left = 0;
const val = f => f[0] / f[1];
for (let i = 0; i < 3000; i++) {
  const t = R.fits('f' + i); if (!t) { bad.push('null ' + i); continue; } ids[t.id] = 1;
  let n = 0, rest = t.T; while (rest >= t.p) { rest -= t.p; n++; }
  if (n !== t.whole || rest !== t.rem || n < 2 || n > 8 || t.T > 32) bad.push('count ' + i);
  if (Math.abs(val(t.answer) - t.T / t.p) > 1e-12) bad.push('answer ' + i);
  if (t.rem) { left++; if (Math.abs(val(t.part) - rest / t.p) > 1e-12 || Math.abs(val(t.part) - rest / t.q) < 1e-9) bad.push('part ' + i); }
  if (!R.judgeFrac(R.mixed(t.answer), t.answer) || !R.judgeFrac(t.T + '/' + t.p, t.answer) || R.judgeFrac(String(t.whole + 1), t.answer)) bad.push('judge ' + i);
  if (t.rem && R.fitSlip('part', R.mixed([t.rem, t.q]), t) !== 'cups') bad.push('part slip ' + i);
  if (t.rem && R.fitSlip('total', R.mixed([t.whole * t.q + t.rem, t.q]), t) !== 'cups') bad.push('total slip cups ' + i);
  if (t.rem && R.fitSlip('total', String(t.whole), t) !== 'drop') bad.push('total slip drop ' + i);
  if (R.fitSlip('total', t.T * t.p + '/' + t.q * t.q, t) !== 'times') bad.push('total slip times ' + i);
  if (R.fitSlip('total', t.p + '/' + t.T, t) !== 'flip') bad.push('total slip flip ' + i);
  if (t.exprs.length !== 3 || t.exprs.filter(o => o.id === 'ok').length !== 1) bad.push('exprs ' + i);
  if (/undefined|NaN/.test(t.text + R.whyFits(t))) bad.push('text ' + i);
}
ok(!bad.length, '3000 strips counted again, the leftover as part of a batch never equals the part of a cup, every slip named ' + bad.slice(0, 4));
ok(Object.keys(ids).length === 4 && left > 1800 && left < 2900, 'four stories, mostly with a leftover (' + left + ')');
ok(R.mixed([16, 3]) === '5 1/3' && R.mixed([6, 8]) === '3/4' && R.mixed([8, 4]) === '2' && R.judgeFrac('5 and 1/3', [16, 3]) && !R.judgeFrac('5.33', [16, 3]) && R.judgeFrac('4.5', [9, 2]) && !R.judgeFrac('1/0', [1, 1]) && !R.judgeFrac('', [1, 1]), 'fractions are read and written');

for (const t of ['Systems of equations', 'Solving systems of linear equations', 'Systems of linear equations by elimination', 'Elimination method', 'Simultaneous equations', 'Word problems with two unknowns']) ok(K(t).includes('receipts'), 'gets Two orders: ' + t + ' (' + K(t) + ')');
for (const t of ['Solving systems by substitution', 'Graphing systems of equations', 'Systems of inequalities', 'Systems in three variables', 'Number systems', 'The solar system', 'Systems with no solution', 'Linear and quadratic systems', 'The elimination of waste', 'Slope']) ok(!K(t).includes('receipts'), 'no Two orders: ' + t + ' (' + K(t) + ')');
for (const t of ['Dividing fractions', 'Dividing fractions by fractions', 'Multiplying and dividing fractions', 'Fraction division word problems', 'Dividing mixed numbers', 'Divide whole numbers by fractions']) ok(K(t)[0] === 'fits', 'gets How many fit?: ' + t + ' (' + K(t) + ')');
for (const t of ['Adding fractions', 'Multiplying fractions', 'Dividing decimals and fractions', 'Fractions, decimals and division', 'Dividing algebraic fractions', 'Long division', 'Equivalent fractions']) ok(!K(t).includes('fits'), 'no How many fit?: ' + t + ' (' + K(t) + ')');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Solving systems of linear equations', 'receipts'], ['Dividing fractions', 'fits']]) {
  const d = day(); R.assign(d, { title, dayIndex: 1 });
  const c = d.filter(x => x.q.realKind === kind).length; ok(c >= 1 && c <= 2 && d.length === 20, kind + ': ' + c + ' on its day, still 20 equations');
  const e = day(); R.assign(e, { title, method: true });
  ok(!e.some(x => x.q.realKind === kind), "the teacher's method: no " + kind + ' (it shows one way to work)');
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ RECEIPTS FITS FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }

const seedFor = (kind, pred) => { for (let i = 0; i < 900; i++) { const s = 'ts' + i, t = R[kind](s); if (pred(t)) return s; } throw new Error('no seed'); };
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY;
  for (const [title, kind] of [['Solving systems of linear equations', 'receipts'], ['Dividing fractions', 'fits']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqr' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, height, dark, touch, still] of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 700, false, true, true]]) {
      const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: NONE });
      if (still) await page.emulateMedia({ reducedMotion: 'reduce' });
      const tag = width + (dark ? ' dark ' : still ? ' still ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = async seed => { await page.evaluate(([k, seed]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); if (seed) sessionCards[i].q.realSeed = seed; cardIndex = i; showNextCard(); }, [kind, seed]); await page.waitForTimeout(500); };
      const shot = async n => { if (shots) { await page.waitForTimeout(350); await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : still ? '-still' : '') + '-' + n + '.png' }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const clear = id => page.evaluate(id => { const b = document.getElementById(id).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, id);
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
      const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
      if (kind === 'receipts') {
        const s1 = seedFor('receipts', t => !!t), s2 = seedFor('receipts', t => t && t.id !== R.receipts(s1).id);
        await show(s1); let t = await model(), b = await score();
        const sc = await text('session-card');
        ok(!sc.includes('$' + t.x + ' ') && await page.locator('.rc-slip').count() === 2, tag + ': two orders, no price given away');
        await shot('1start');
        await page.click('.rc-eq[data-id="ok"]'); await page.waitForTimeout(150);
        ok(await page.locator('.rc-mult').count() === 3 && await clear('rc-note'), tag + ': the equation, then how many of order 1'); await shot('2mult');
        const wrongK = [2, 3, 4].find(v => v !== t.k);
        await page.click('.rc-mult[data-k="' + wrongK + '"]'); await page.waitForTimeout(100);
        ok(new RegExp(String(wrongK * t.a)).test(await text('rc-note')) && !(await score())[0], tag + ': a multiplier that does not match says how many it gives');
        await page.click('.rc-mult[data-k="' + t.k + '"]'); await page.waitForTimeout(400);
        ok((await page.locator('.rc-slip').first().textContent()).includes(String(t.c)), tag + ': order 1 now shows ' + t.c);
        await put('rc-box', t.T1); ok(/money/.test(await text('rc-note')), tag + ': forgetting to multiply the money is named'); await shot('3total');
        await put('rc-box', t.k * t.T1); await page.waitForTimeout(400);
        ok(await page.locator('.rc-gone').count() >= 1, tag + ': the matching items are crossed out'); await shot('4take');
        ok(await clear('rc-go'), tag + ': Check is above the footer');
        await put('rc-box', t.k * t.T1 + t.T2); ok(/added/.test(await text('rc-note')), tag + ': adding instead of subtracting is named');
        await put('rc-box', t.gap); await put('rc-box', t.gap); ok(new RegExp('all ' + t.n).test(await text('rc-note')), tag + ': the price of all of them is not the price of one'); await shot('5slip');
        await put('rc-box', t.y); await shot('6other');
        ok(!(await score())[0], tag + ': one price is not the answer yet');
        await put('rc-box', t.x); await page.waitForTimeout(250);
        let s = await score(); ok(s[0] && s[1] === b[1] + 1, tag + ': slips fixed on their one retry still count as right'); await page.waitForTimeout(700); await shot('7after');
        ok((await text('feedback-box')).length > 40, tag + ': it is explained');
        await show(s2); t = await model(); b = await score();
        await page.click('.rc-eq[data-id="swap"]'); await page.waitForTimeout(150);
        ok((await text('rc-note')).length > 10, tag + ': a swapped equation is explained');
        await page.click('.rc-mult[data-k="' + t.k + '"]'); await page.waitForTimeout(300);
        await put('rc-box', 999); await put('rc-box', 999); ok(/It is/.test(await text('rc-note')), tag + ': two misses show the number');
        await put('rc-box', t.gap); await put('rc-box', t.y); await put('rc-box', t.x); await page.waitForTimeout(200);
        s = await score(); ok(s[0] && s[2] === b[2] + 1, tag + ': a missed step is a miss'); await shot('8miss');
      } else {
        const s1 = seedFor('fits', t => t.rem > 0 && t.q !== 2), s2 = seedFor('fits', t => t.rem === 0);
        await show(s1); let t = await model(), b = await score();
        ok(!(await text('session-card')).includes(R.mixed(t.answer) + ' '), tag + ': the answer is not on the card');
        await shot('1start');
        await page.click('.fn-expr[data-id="ok"]'); await page.waitForTimeout(150);
        ok(await page.locator('.fn-strip').count() === 1 && await page.locator('.fn-piece').count() === 0, tag + ': then an empty strip'); await shot('2strip');
        const small = await page.evaluate(() => [...document.querySelectorAll('.fn-strip text')].map(x => parseFloat(getComputedStyle(x).fontSize) * x.getScreenCTM().a).filter(v => v < 11).length);
        ok(small === 0, tag + ': words on the strip are 11px or more');
        await page.click('#fn-lay'); await page.click('#fn-stop'); await page.waitForTimeout(100);
        ok(/still fits/.test(await text('fn-note')), tag + ': stopping too early is caught');
        for (let i = 1; i < t.whole; i++) await page.click('#fn-lay');
        await page.waitForTimeout(400);
        ok(await page.locator('.fn-piece').count() === t.whole, tag + ': one piece for each batch'); await shot('3laid');
        ok(await clear('fn-stop'), tag + ': the buttons are above the footer');
        await page.click('#fn-lay'); await page.waitForTimeout(100);
        ok(/left/.test(await text('fn-note')) && await page.locator('.fn-piece').count() === t.whole, tag + ': a batch that does not fit is not laid');
        /* the second wrong tap on the strip is a miss, so score it on the next card */
        await page.click('#fn-stop'); await page.waitForTimeout(150);
        ok(await page.locator('.fn-left').count() === 1, tag + ': the leftover is marked');
        await put('fn-box', R.mixed([t.rem, t.q])); ok(/of a batch|of one|not of a/.test(await text('fn-note')), tag + ': naming the leftover in cups is caught'); await shot('4part');
        await put('fn-box', R.mixed(t.part)); await page.waitForTimeout(100);
        await put('fn-box', t.whole); ok((await text('fn-note')).length > 10 && !(await score())[0], tag + ': dropping the leftover is caught'); await shot('5drop');
        ok(await clear('fn-go'), tag + ': Check is above the footer');
        await page.fill('#fn-box', String(t.whole)); await page.click('.fn-key[data-ch=" "]'); ok(await page.inputValue('#fn-box') === t.whole + ' ', tag + ': the space key types a space');
        await put('fn-box', R.mixed(t.answer)); await page.waitForTimeout(250);
        let s = await score(); ok(s[0] && s[2] === b[2] + 1, tag + ': two wrong taps on the strip are a miss'); await page.waitForTimeout(700); await shot('6after');
        ok((await text('feedback-box')).length > 40, tag + ': it is explained');
        await show(s2); t = await model(); b = await score();
        await page.click('.fn-expr[data-id="ok"]');
        for (let i = 0; i < t.whole; i++) await page.click('#fn-lay');
        await page.click('#fn-stop'); await page.waitForTimeout(150);
        ok(await page.locator('.fn-left').count() === 0 && await page.locator('#fn-box').count() === 1, tag + ': no leftover goes straight to the total');
        await put('fn-box', R.mixed(t.answer)); await page.waitForTimeout(200);
        s = await score(); ok(s[0] && s[1] === b[1] + 1, tag + ': all right scores'); await shot('7exact');
      }
      const walk = await page.evaluate(k => {
        const t = SFEqReal.model({ realKind: k, realSeed: 'x4' });
        const q = { type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: 'x4', explanation: k === 'receipts' ? SFEqReal.whyReceipts(t) : SFEqReal.whyFits(t) };
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 4, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(await over() <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ RECEIPTS FITS FAILED' : 'EQ RECEIPTS FITS OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ RECEIPTS FITS FAILED'); process.exit(1); });
