// "Best buy" and "Fill the box" (sf-eqreal.js + lesson.html), Dec 15.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.best && R.box), 'sf-eqreal.js has best and box');
if (!(R && R.best && R.box)) { console.log('EQ BEST BOX FAILED'); process.exit(1); }

let bad = 0, nulls = 0, seen = {}, bigWins = 0, smallWins = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.best('b' + i);
  if (!t) { nulls++; continue; }
  seen[t.id] = 1;
  if (t.u[0] * t.a[0] !== t.p[0] || t.u[1] * t.a[1] !== t.p[1]) bad++;       /* prices are whole cents per unit */
  if (t.u[0] === t.u[1] || t.a[0] >= t.a[1] || t.p[0] >= t.p[1]) bad++;       /* the big pack costs more in all */
  if (t.better !== (t.u[0] < t.u[1] ? 0 : 1)) bad++;
  if (t.diff !== Math.abs(t.u[0] - t.u[1]) || t.saveC !== t.diff * t.N || t.saveC < 100) bad++;
  if (Math.abs(t.saveD * 100 - t.saveC) > 1e-9 || !R.judgeNumber(t.save, t.saveD) || !R.judgeNumber('$' + t.save, t.saveD)) bad++;
  if (!t.opts[0].txt.includes('÷') || t.opts[0].txt !== R.usd(t.p[0]) + ' ÷ ' + t.a[0]) bad++;
  if (t.better === 1) bigWins++; else smallWins++;
  if (R.bestSlip(String(t.p[0]), t, 0) !== 'total') bad++;
  if (R.bestSlip(String(t.u[1]), t, 0) !== 'other') bad++;
  if (t.diff === t.saveD || R.bestSaveSlip(String(t.diff), t) !== 'perunit') bad++;
  if (!R.whyBest(t).includes('$' + t.save)) bad++;
  if (/\bundefined\b|NaN/.test(t.text + R.whyBest(t))) bad++;
}
ok(bad === 0, '3000 best-buy stories: unit prices are exact, the savings key is the gap times the amount (' + bad + ' bad)');
ok(nulls < 300, 'at most a few stories fail to build (' + nulls + ' of 3000)');
ok(Object.keys(seen).length === 6, 'all six things appear: ' + Object.keys(seen).join());
ok(smallWins > 400 && bigWins > smallWins, 'the bigger pack is the better buy most of the time but not always (' + bigWins + ' vs ' + smallWins + ')');

bad = 0; seen = {}; const kinds = {};
for (let i = 0; i < 3000; i++) {
  const t = R.box('v' + i);
  if (!t) { bad++; continue; }
  seen[t.id] = 1; kinds[t.kind] = 1;
  if (t.base !== t.l * t.w || t.V !== t.base * t.h || t.V > 9000) bad++;
  if (new Set([t.l, t.w, t.h]).size !== 3) bad++;
  if (t.answer !== (t.kind === 'fill' ? t.V : t.h)) bad++;
  const slips = t.kind === 'fill' ? { base: t.base, sum: t.l + t.w + t.h, perim: 2 * (t.l + t.w) } : { same: t.V, base: t.base };
  Object.keys(slips).forEach(k => { if (slips[k] === t.answer || R.boxSlip(String(slips[k]), t) !== k) bad++; });
  if (R.boxSlip(String(t.answer), t) !== '') bad++;
  if (t.kind === 'find' && (t.V / t.l === t.h || t.V / t.w === t.h)) bad++;
  if (t.kind === 'fill' && !t.text.includes(t.h + ' ' + t.unit)) bad++;
  if (t.kind === 'find' && (!t.text.includes(String(t.V)) || new RegExp('\\b' + t.h + ' ' + t.unit + '\\b').test(t.text))) bad++;   /* height not given */
  if (!R.whyBox(t).includes(String(t.V))) bad++;
}
ok(bad === 0, '3000 boxes: base, volume and height agree, sides all different, every named slip is told apart from the answer (' + bad + ' bad)');
ok(Object.keys(seen).length === 5 && Object.keys(kinds).length === 2, 'five boxes, fill and find both appear');

const K = t => R.kindsFor(t).join();
ok(K('Unit price and best buy').includes('best') && K('Comparing prices and unit rates').includes('best') && K('Grocery shopping math').includes('best'), 'best-buy days');
ok(K('Volume of rectangular prisms').includes('box') && K('Surface area and volume').includes('box') && K('Volume').includes('box'), 'volume days');
ok(!K('Volume of cylinders, cones and spheres').includes('box') && !K('Volume of pyramids').includes('box') && !K('Density and displacement volume').includes('box'), 'no box card for cylinders, cones, pyramids or density');
ok(!K('Quadratic equations').includes('best') && !K('Slope and rate of change').includes('best'), 'no best-buy card off topic');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Volume of rectangular prisms', dayIndex: 1 }) >= 1 && d.some(c => c.q.realKind === 'box') && d.length === 20, 'a box card on a volume day, still 20 equations');
d = day();
ok(R.assign(d, { title: 'Unit price and best buy', dayIndex: 1 }) >= 1 && d.some(c => c.q.realKind === 'best'), 'a best-buy card on a unit-price day');
ok(R.assign(day(), { title: 'Volume of prisms', method: true }) === 0 && R.assign(day(), { title: 'Best buy', method: true }) === 0, "the teacher's method: no card");

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  for (const [title, kind] of [['Unit price and best buy', 'best'], ['Volume of rectangular prisms', 'box']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqbb' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, dark] of [[320, false], [1280, true]]) {
      const { page, errors, browser } = await h.open({ plan, day: 0, width, dark, mock: NONE });
      const tag = width + (dark ? ' dark ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = (seedKind) => page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind);
      const shot = async n => { if (shots) await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-' + n + '.png', fullPage: true }); };
      await show(); await page.waitForTimeout(500);
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      let b = await page.evaluate(() => correctCount);
      await shot('start');
      if (kind === 'best') {
        const cardText = await page.evaluate(() => document.querySelector('#session-card').textContent);
        ok(!new RegExp('\\b' + m.u[m.better] + '¢').test(cardText) , tag + ': the unit prices are not on the card');
        await page.click('#bb-work .em-op[data-i="0"]'); await page.waitForSelector('#bb-u0');
        await page.fill('#bb-u0', String(m.u[0])); await page.fill('#bb-u1', String(m.u[1])); await page.press('#bb-u1', 'Enter');
        await page.waitForSelector('#bb-save'); await shot('mid');
        await page.click('.bb-pick .em-op[data-p="' + m.better + '"]'); await page.fill('#bb-save', '$' + m.save); await page.press('#bb-save', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await shot('after');
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        await page.click('#bb-work .em-op[data-i="1"]');
        ok(/for one dollar/.test(await page.evaluate(() => document.getElementById('bb-let').textContent)), tag + ': the flipped division is named');
        await page.fill('#bb-u0', String(m.p[0])); await page.fill('#bb-u1', String(m.u[1])); await page.press('#bb-u1', 'Enter');
        ok(/costs .*in all; divide/.test(await page.evaluate(() => document.getElementById('bb-note').textContent)), tag + ': typing the whole price is named');
        await page.click('.bb-pick .em-op[data-p="' + (1 - m.better) + '"]'); await page.fill('#bb-save', String(m.diff)); await page.press('#bb-save', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), tag + ': the wrong pack is a miss');
        ok(/saving on ONE/.test(await page.evaluate(() => document.getElementById('feedback-box').textContent)), tag + ': the one-unit saving slip is named');
      } else {
        const vis = await page.evaluate(() => getComputedStyle(document.getElementById('bx-lines')).opacity);
        ok(await page.locator('.bx-fig svg').count() === 1 && vis === '0', tag + ': the box is drawn, layers not yet shown');
        await page.fill('#bx-base', String(m.base)); await page.press('#bx-base', 'Enter'); await page.waitForSelector('#bx-ans');
        await page.waitForTimeout(500); await shot('mid');
        await page.fill('#bx-ans', String(m.answer)); await page.click('.bx-units .em-op[data-u="' + (m.kind === 'fill' ? 3 : 1) + '"]'); await page.click('#bx-db');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        await page.fill('#bx-base', String(m.l + m.w)); await page.press('#bx-base', 'Enter');
        ok(/length × width|distance along/.test(await page.evaluate(() => document.getElementById('bx-note').textContent)), tag + ': adding the sides is named');
        await page.fill('#bx-base', String(m.base)); await page.press('#bx-base', 'Enter'); await page.waitForSelector('#bx-ans');
        await page.fill('#bx-ans', String(m.answer)); await page.click('.bx-units .em-op[data-u="' + (m.kind === 'fill' ? 1 : 2) + '"]'); await page.click('#bx-db');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), tag + ': the right number with the wrong unit is a miss');
        ok(/Square units|cubed|cubic/.test(await page.evaluate(() => document.getElementById('feedback-box').textContent)), tag + ': the unit slip is named');
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 1, tag + ': no sideways scroll (' + over + ')');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ BEST BOX FAILED' : 'EQ BEST BOX OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ BEST BOX FAILED'); process.exit(1); });
