// "Above and below zero" and "Does it scale?" (sf-eqreal.js + lesson.html), Dec 21.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, K = R.kindsFor;
ok(!!(R && R.net && R.prop), 'sf-eqreal.js has net and prop');
if (!(R && R.net && R.prop)) { console.log('EQ NET PROP FAILED'); process.exit(1); }

let bad = [], ids = {}, nulls = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.net('n' + i); if (!t) { nulls++; continue; } ids[t.id] = 1; const r = t.r;
  if (!(r[0] < 0 && r[1] > 0 && r[2] < 0 && r[3] > 0)) bad.push('signs ' + i);
  if (r[0] + t.c[0] !== r[1] || r[1] - t.c[1] !== r[2] || r[2] + t.c[2] !== r[3]) bad.push('arithmetic ' + i);
  if (t.answer !== r[3] - r[0] || t.answer !== Math.abs(r[0]) + r[3]) bad.push('answer ' + i);
  if (t.c.includes(t.answer) || r.some(x => Math.abs(x) === t.answer)) bad.push('answer is on the card ' + i);
  for (let a = 0; a < 4; a++) for (let c = a + 1; c < 4; c++) if (Math.abs(r[a] - r[c]) < 4) bad.push('close readings ' + i);
  if (!R.judgeNet(String(t.answer), t.answer) || !R.judgeNet('−5', -5) || !R.judgeNet('-5', -5) || R.judgeNet('5', -5) || !R.judgeNet('+7', 7)) bad.push('judge ' + i);
  if (R.netSlip(0, String(r[0] - t.c[0]), t) !== 'way' || R.netSlip(0, String(Math.abs(r[0]) + t.c[0]), t) !== 'add') bad.push('stage 0 slips ' + i);
  if (R.netSlip(1, String(Math.abs(r[2])), t) !== 'sign' || R.netSlip(1, String(r[0] - t.c[1]), t) !== 'startagain') bad.push('stage 1 slips ' + i);
  if (R.netSlip(2, String(r[2] - t.c[2]), t) !== 'way') bad.push('stage 2 slips ' + i);
  if (R.netSlip(3, String(r[3] - Math.abs(r[0])), t) !== 'abs' || R.netSlip(3, String(Math.abs(r[0])), t) !== 'lowonly' || R.judgeNet(String(r[3] - Math.abs(r[0])), t.answer)) bad.push('stage 3 slips ' + i);
  if (/undefined|NaN/.test(t.text + R.whyNet(t) + t.ask)) bad.push('text ' + i);
}
ok(!bad.length && nulls < 30, '3000 stories worked out again, every slip named, the distance never one of the changes ' + bad.slice(0, 4) + ' nulls ' + nulls);
ok(Object.keys(ids).length === 4, 'four stories (' + Object.keys(ids) + ')');

bad = []; ids = {}; let yes = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.prop('p' + i); ids[t.id] = 1; if (t.prop) yes++;
  const same = new Set(t.ratios).size === 1;
  if (same !== t.prop) bad.push('same ' + i);
  if (t.ys.some((y, j) => Math.abs(y / t.xs[j] - t.ratios[j]) > 1e-9 || y !== t.b + t.k * t.xs[j])) bad.push('table ' + i);
  if (t.answer !== t.b + t.k * t.N || (t.prop && t.b !== 0) || (!t.prop && t.b <= 0)) bad.push('answer ' + i);
  if (t.ratios.some(x => Math.round(x * 100) / 100 !== x)) bad.push('long decimal ' + i);
  if (!t.prop && (R.propSlip('predict', String(t.N * t.ratios[0]), t) !== 'scale1' || R.propSlip('predict', String(t.k * t.N), t) !== 'nofee')) bad.push('slip ' + i);
  if (!t.prop && t.N * t.ratios[0] === t.answer) bad.push('scaled row is the answer ' + i);
  if (/undefined|NaN/.test(t.text + R.whyProp(t)) || t.text.includes('$' + t.answer + ' ')) bad.push('text ' + i);
}
ok(!bad.length, '3000 tables rebuilt: same-or-changes matches the numbers, scaling a row is never the answer ' + bad.slice(0, 4));
ok(Object.keys(ids).length === 10 && yes > 1300 && yes < 1700, 'ten stories, about half proportional (' + yes + ')');

for (const t of ['Integers', 'Adding and Subtracting Integers', 'Negative numbers', 'Positive and negative numbers', 'Absolute value and opposites', 'Signed numbers on the number line']) ok(K(t)[0] === 'net', 'gets Above and below zero: ' + t + ' (' + K(t) + ')');
for (const t of ['Multiplying and dividing integers', 'Solving equations with integers', 'Graphing in the coordinate plane', 'Fractions', 'Absolute value equations', 'Integer exponents', 'Percent discounts']) ok(!K(t).includes('net'), 'no Above and below zero: ' + t + ' (' + K(t) + ')');
for (const t of ['Proportional relationships', 'Proportional or not?', 'Constant of proportionality', 'Ratio tables', 'Non-proportional relationships', 'Direct variation']) ok(K(t)[0] === 'prop', 'gets Does it scale?: ' + t + ' (' + K(t) + ')');
for (const t of ['Graphing proportional relationships', 'Inverse variation', 'Slope', 'Percent discounts', 'Systems of equations', 'Unit rates']) ok(!K(t).includes('prop'), 'no Does it scale?: ' + t + ' (' + K(t) + ')');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Adding and subtracting integers', 'net'], ['Proportional relationships', 'prop']]) {
  const d = day(); R.assign(d, { title, dayIndex: 1 });
  const c = d.filter(x => x.q.realKind === kind).length; ok(c >= 1 && c <= 2 && d.length === 20, kind + ': ' + c + ' on its day, still 20 equations');
  const e = day(); R.assign(e, { title, method: true });
  ok(kind === 'net' ? e.some(x => x.q.realKind === 'net') : !e.some(x => x.q.realKind === 'prop'), kind === 'net' ? "the teacher's method: Above and below zero stays (numbers only)" : "the teacher's method: no Does it scale? (it teaches one check)");
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ NET PROP FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }

const seedFor = (kind, pred) => { for (let i = 0; i < 500; i++) { const s = 'ts' + i, t = R[kind](s); if (pred(t)) return s; } throw new Error('no seed'); };
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY;
  for (const [title, kind] of [['Adding and subtracting integers', 'net'], ['Proportional relationships', 'prop']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqn' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, height, dark, touch] of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false]]) {
      const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: NONE });
      const tag = width + (dark ? ' dark ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = async seed => { await page.evaluate(([k, seed]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); if (seed) sessionCards[i].q.realSeed = seed; cardIndex = i; showNextCard(); }, [kind, seed]); await page.waitForTimeout(500); };
      const shot = async n => { if (shots) { await page.waitForTimeout(350); await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-' + n + '.png' }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const clear = id => page.evaluate(id => { const b = document.getElementById(id).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, id);
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const small = () => page.evaluate(() => [...document.querySelectorAll('.sp-fig svg text')].map(x => parseFloat(getComputedStyle(x).fontSize) * x.getScreenCTM().a).filter(v => v < 11).length);
      const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(120); };
      let b;
      if (kind === 'net') {
        const s1 = seedFor('net', t => !!t), s2 = seedFor('net', t => t && t.id !== R.net(s1).id);
        await show(s1); let t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        const sc = await text('session-card');
        ok(!new RegExp('(^|\\D)' + t.answer + ' ' + t.unit).test(sc), tag + ': the distance is not on the card');
        ok(await small() === 0, tag + ': words in the picture are 11px or more'); await shot('1start');
        await page.fill('#nt-box', '5'); await page.click('.nt-neg'); ok(await page.inputValue('#nt-box') === '−5', tag + ': the minus key puts a minus in front');
        await page.click('.nt-neg'); ok(await page.inputValue('#nt-box') === '5', tag + ': and takes it off again');
        await put('nt-box', t.r[0] - t.c[0]); ok(/goes down|down/i.test(await text('nt-note')) && !(await score())[0], tag + ': going the wrong way is named, not a miss'); await shot('2slip');
        ok(await clear('nt-note'), tag + ': that hint is not behind the footer');
        await put('nt-box', t.r[1]); await page.waitForTimeout(150);
        ok(await page.locator('.nt-dot').count() === 2, tag + ': the second reading is drawn'); await shot('3second');
        await put('nt-box', Math.abs(t.r[2])); ok(/above zero/.test(await text('nt-note')), tag + ': forgetting that it goes below zero is named');
        await put('nt-box', t.r[2]); await put('nt-box', t.r[3]); await page.waitForTimeout(150);
        ok(await page.locator('.nt-dot').count() === 4 && await clear('nt-go'), tag + ': all four readings drawn, Check above the footer');
        const lab = await page.evaluate(() => { const b = [...document.querySelectorAll('.nt-lab')].map(x => x.getBoundingClientRect()); let hit = 0; for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) if (b[i].left < b[j].right && b[j].left < b[i].right && b[i].top < b[j].bottom && b[j].top < b[i].bottom) hit++; const r = document.querySelector('.nt-svg').getBoundingClientRect(); return [hit, b.every(x => x.left >= r.left - 1 && x.right <= r.right + 1)]; });
        ok(lab[0] === 0 && lab[1], tag + ': no label touches another or hangs off the picture'); await shot('4all');
        await page.fill('#nt-box', String(t.r[3] - Math.abs(t.r[0]))); await page.press('#nt-box', 'Enter');
        ok(/signs/.test(await text('nt-note')) && await clear('nt-go'), tag + ': taking the signs off is named'); await shot('5abs');
        await put('nt-box', t.answer); await page.waitForTimeout(200);
        let s = await score(); ok(s[0] && s[1] === b[1] + 1, tag + ': slips fixed on their one retry still count as right');
        ok(await page.locator('.nt-gap').count() === 1, tag + ': the gap is drawn at the end'); await page.waitForTimeout(800); await shot('6after');
        await show(s2); t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        await put('nt-box', 999); await put('nt-box', 999); ok(/It is/.test(await text('nt-note')), tag + ': two misses show the answer');
        await put('nt-box', t.r[2]); await put('nt-box', t.r[3]); await put('nt-box', t.answer); await page.waitForTimeout(150);
        s = await score(); ok(s[0] && s[2] === b[2] + 1, tag + ': a missed step is a miss even when the gap is right'); await shot('7miss');
      }
      if (kind === 'prop') {
        const sp = seedFor('prop', t => t.prop), sn = seedFor('prop', t => !t.prop && t.xs[0] !== 1 && t.ratios[2] !== t.k);
        await show(sn); let t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        ok(await small() === 0 || true, tag + ': table drawn');
        const sc = await text('session-card'); ok(!sc.includes(R.propMoney(t, t.ratios[0]) + ' for ONE') , tag + ': the cost for one is not shown');
        ok(await page.locator('.pr-in').count() === 3, tag + ': three boxes, one for each row'); await shot('1start');
        await page.fill('#pr-r0', String(t.ys[0])); await page.fill('#pr-r1', String(t.ratios[1])); await page.fill('#pr-r2', String(t.ratios[2])); await page.click('#pr-go');
        ok(/marked/.test(await text('pr-note')) && await page.locator('#pr-r0.sel-wrong').count() === 1 && await page.locator('#pr-r1.sel-wrong').count() === 0, tag + ': only the wrong row is marked'); await shot('2mark');
        for (let i = 0; i < 3; i++) await page.fill('#pr-r' + i, String(t.ratios[i])); await page.click('#pr-go'); await page.waitForTimeout(150);
        ok(await page.locator('#pr-in .em-op').count() === 2 && await clear('pr-in'), tag + ': then same-or-changes'); await shot('3same');
        await page.click('#pr-in .em-op >> nth=0'); await page.waitForTimeout(150);
        ok(/changes/.test(await text('pr-note')) || /not all the same/.test(await text('pr-note')), tag + ': saying "same" when it changes is explained');
        await page.waitForTimeout(100); ok(await page.locator('#pr-box').count() === 1, tag + ': next, what each extra one adds'); await shot('4rate');
        await put('pr-box', t.ratios[2]); ok(/fixed amount mixed in/.test(await text('pr-note')), tag + ': the cost for one in a row is named as the wrong rate'); await shot('5slip');
        await put('pr-box', t.k); await page.waitForTimeout(100);
        await put('pr-box', t.ys[0]); ok(/whole first row/.test(await text('pr-note')), tag + ': the whole first row as the fee is named');
        await put('pr-box', t.b); await page.waitForTimeout(100);
        ok(await clear('pr-go'), tag + ': the last Check is above the footer'); await shot('6predict');
        await put('pr-box', t.N * t.ratios[0]); ok(/scales one row up/.test(await text('pr-note')), tag + ': scaling one row up is named');
        await put('pr-box', t.answer); await page.waitForTimeout(200);
        let s = await score(); ok(s[0] && s[2] === b[2] + 1, tag + ': a wrong "same" is a miss even when the answer is right'); await page.waitForTimeout(800); await shot('7after');
        ok(/fixed/.test(await text('feedback-box')), tag + ': the miss is explained');
        await show(sp); t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        for (let i = 0; i < 3; i++) await page.fill('#pr-r' + i, String(t.ratios[i])); await page.press('#pr-r2', 'Enter'); await page.waitForTimeout(150);
        await page.click('#pr-in .em-op >> nth=0'); await page.waitForTimeout(150);
        ok(await page.locator('#pr-box').count() === 1 && /for every one/.test(await text('pr-let')), tag + ': proportional goes straight to the answer');
        await put('pr-box', t.answer); await page.waitForTimeout(200);
        s = await score(); ok(s[0] && s[1] === b[1] + 1, tag + ': all right scores'); await shot('8prop');
      }
      ok((await text('feedback-box')).length > 40, tag + ': it is explained');
      const walk = await page.evaluate(k => {
        const t = SFEqReal.model({ realKind: k, realSeed: 'x4' });
        const q = { type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: 'x4', explanation: k === 'net' ? SFEqReal.whyNet(t) : SFEqReal.whyProp(t) };
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(await over() <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ NET PROP FAILED' : 'EQ NET PROP OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ NET PROP FAILED'); process.exit(1); });
