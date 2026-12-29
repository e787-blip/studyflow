// "Up, then down" and "Steepness" (sf-eqreal.js + lesson.html), Dec 17.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.twice && R.slope), 'sf-eqreal.js has twice and slope');
if (!(R && R.twice && R.slope)) { console.log('EQ TWICE SLOPE FAILED'); process.exit(1); }

let bad = 0; const kinds = {}, sl = {};
for (let i = 0; i < 3000; i++) {
  const t = R.twice('w' + i);
  if (!t) { bad++; continue; }
  kinds[t.kind] = 1;
  const c = t.a * (100 + t.d1 * t.p) / 100 * (100 + t.d2 * t.q) / 100;
  if (Math.abs(c - t.c) > 1e-9 || t.b !== t.a * (100 + t.d1 * t.p) / 100 || !Number.isInteger(t.c) || (t.c - t.a) / t.a * 100 !== t.net) bad++;
  if (!R.judgeNumber(String(t.net), t.net) || R.judgeNumber(String(t.add), t.net) || t.c === t.b || t.net === t.add) bad++;
  if (R.twiceSlip('end', String(t.b), t) !== 'stop' || R.twiceSlip('end', String(t.a * (100 + t.add) / 100), t) !== 'add' || R.twiceSlip('net', String(t.add), t) !== 'add') bad++;
  if (t.net && R.twiceSlip('net', String(-t.net), t) !== 'sign') bad++;
  if (/undefined|NaN/.test(t.text + R.whyTwice(t)) || (t.net !== 0 && new RegExp('(^|[^0-9])' + t.pre.replace('$', '\\$') + t.c + '(?![0-9%])').test(t.text))) bad++;
}
ok(bad === 0, '3000 up-then-down stories: every amount and the overall percent are whole numbers, adding the percents is a different answer and is named (' + bad + ' bad)');
ok(kinds.ud && kinds.dd && kinds.uu, 'up-down, down-down and up-up stories');
bad = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.slope('s' + i);
  if (!t) { bad++; continue; }
  sl[t.id] = 1;
  if (t.rise / t.run !== t.m || t.y2 - t.y1 !== t.rise || t.x2 - t.x1 !== t.run || t.b + t.m * t.x1 !== t.y1 || t.b + t.m * t.x2 !== t.y2) bad++;
  if (t.y1 <= 0 || t.y2 <= 0 || t.y1 > t.ymax || t.y2 > t.ymax || t.x2 > t.xmax || t.b < 0 || t.b + t.m * t.xmax < 0) bad++;
  if (!R.judgeSlope('rise', String(t.rise).replace('-', '−'), t) || !R.judgeSlope('run', String(t.run), t) || !R.judgeSlope('slope', String(t.m), t)) bad++;
  if (R.slopeSlip('rise', String(t.run), t) !== 'swap' || R.slopeSlip('run', String(t.rise), t) !== 'swap') bad++;
  if (R.slopeSlip('slope', String(-t.m), t) !== 'sign' || R.slopeSlip('slope', String(t.run / t.rise), t) !== 'flip') bad++;
  if (t.opts.length !== 3 || t.opts[1].txt === t.opts[0].txt || /undefined|NaN/.test(t.text + R.whySlope(t) + JSON.stringify(t.opts))) bad++;
}
ok(bad === 0, '3000 slope graphs: points on the line, inside the axes, rise ÷ run is the slope, slips named (' + bad + ' bad)');
ok(Object.keys(sl).length === 6, 'six graph stories, rising and falling');

const K = t => R.kindsFor(t);
ok(K('Slope and Rate of Change')[0] === 'slope' && K('Slope and Rate of Change').includes('rule'), 'a slope day gets steepness first and find-the-rule too');
ok(K('Percent Increase and Decrease').includes('twice') && K('Discounts and Sales').includes('twice') && K('Percent Change: Increase and Decrease').includes('twice'), 'percent days get two changes in a row');
['Graphing quadratic functions', 'Exponential growth', 'Systems of equations', 'Area of a circle', 'Solving two-step equations'].forEach(t => ok(!K(t).includes('slope') && !K(t).includes('twice'), 'neither card: ' + t));
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Slope and Rate of Change', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'slope').length === 1 && d.length === 20, 'a slope day: one steepness card, still 20 equations');
d = day();
R.assign(d, { title: 'Percent Increase and Decrease', dayIndex: 2 });
ok(d.filter(c => c.q.realKind).length === 2 && d.length === 20, 'a percent day still gets at most two special cards');
{ const c = day(); R.assign(c, { title: 'Slope', method: true }); ok(!c.some(x => x.q.realKind === 'slope') && R.assign(day(), { title: 'Discounts', method: true }) === 0, "the teacher's method: no steepness card, no two-changes card"); }

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  for (const [title, kind] of [['Discounts and Sales', 'twice'], ['Slope and Rate of Change', 'slope']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqts' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, dark] of [[320, false], [1280, true]]) {
      const { page, errors, browser } = await h.open({ plan, day: 0, width, dark, mock: NONE });
      const tag = width + (dark ? ' dark ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = async () => { await page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind); await page.waitForTimeout(500); };
      const shot = async n => { if (shots) { await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-' + n + '.png', fullPage: true }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const type = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(80); };
      await show();
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const b = await page.evaluate(() => correctCount);
      await shot('start');
      const card = await page.evaluate(() => document.querySelector('#session-card').textContent);
      if (kind === 'twice') {
        ok(await page.locator('#tw-bars .tw-row').count() === 3 && !card.includes(' ' + m.pre + m.c + m.suf) , tag + ': three bars, final amount not on the card');
        await type('tw-box', m.b); await shot('mid');
        ok(await page.evaluate(() => /second change/i.test(document.getElementById('tw-let').textContent)), tag + ': step two opens');
        await page.waitForTimeout(500);
        const w = await page.evaluate(() => Array.from(document.querySelectorAll('.tw-fill')).map(e => e.getBoundingClientRect().width));
        ok(w[0] > 0 && Math.abs(w[1] / w[0] - m.b / m.a) < 0.05, tag + ': bars to scale');
        await type('tw-box', m.c);
        await type('tw-box', (m.net > 0 ? '+' : m.net < 0 ? '-' : '') + Math.abs(m.net) + '%');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show();
        const w2 = await page.evaluate(() => wrongItems.length);
        await type('tw-box', m.b); await type('tw-box', m.b);
        ok(/FIRST change|first change/i.test(await text('tw-note')) && await page.locator('#tw-box').count() === 1, tag + ': stopping after change 1 is named and gets one more go');
        await type('tw-box', m.c);
        await type('tw-box', m.add); await type('tw-box', m.add);
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w2), tag + ': adding the percents is a miss');
        ok(/added the two percents/i.test(await text('feedback-box')), tag + ': and it is named');
      } else {
        ok(await page.locator('.sl-svg').count() === 1 && await page.locator('.sl-pt').count() === 2 && !card.includes('slope is'), tag + ': the graph with A and B is drawn');
        await type('sl-box', m.rise); await shot('mid');
        ok(await page.evaluate(() => document.getElementById('sl-fig').classList.contains('sl-on-rise')), tag + ': the rise leg lights');
        await type('sl-box', m.run);
        ok(await page.evaluate(() => document.getElementById('sl-fig').classList.contains('sl-on-run')), tag + ': the run leg lights');
        await type('sl-box', String(m.m).replace('-', '−'));
        ok(await page.locator('#sl-opts .q-option').count() === 3, tag + ': three meanings to pick from');
        const right = await page.evaluate(() => _ = window._slState.order.findIndex(o => o.id === 'right'));
        await page.click('#sl-opts .q-option[data-i="' + right + '"]');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show();
        const w2 = await page.evaluate(() => wrongItems.length);
        await type('sl-box', m.run);
        ok(/other leg/i.test(await text('sl-note')), tag + ': rise and run swapped is named');
        await type('sl-box', m.run);
        await type('sl-box', m.rise);
        await type('sl-box', m.run);
        await type('sl-box', m.run / m.rise); await type('sl-box', m.run / m.rise);
        const flipOpt = await page.evaluate(() => window._slState.order.findIndex(o => o.id === 'right'));
        await page.click('#sl-opts .q-option[data-i="' + ((flipOpt + 1) % 3) + '"]');
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w2), tag + ': a wrong slope and meaning is a miss');
      }
      ok((await text('feedback-box')).length > 40, tag + ': the miss is explained');
      const walk = await page.evaluate(k => {
        const seed = 'x4', t = SFEqReal.model({ realKind: k, realSeed: seed });
        const spec = SFWhiteboard.fromWrongAnswer({ type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: seed, explanation: k === 'twice' ? SFEqReal.whyTwice(t) : SFEqReal.whySlope(t) }, {});
        return { type: spec && spec.type, text: JSON.stringify(spec) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text), tag + ': the walkthrough is sentences (' + walk.type + ')');
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 1, tag + ': no sideways scroll (' + over + ')');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ TWICE SLOPE FAILED' : 'EQ TWICE SLOPE OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ TWICE SLOPE FAILED'); process.exit(1); });
