// "Around or inside" and "How big a change" (sf-eqreal.js + lesson.html), Dec 16.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.circle && R.change), 'sf-eqreal.js has circle and change');
if (!(R && R.circle && R.change)) { console.log('EQ CIRCLE CHANGE FAILED'); process.exit(1); }

let bad = 0, seen = {}, kinds = {}, given = {};
for (let i = 0; i < 3000; i++) {
  const t = R.circle('c' + i);
  if (!t) { bad++; continue; }
  seen[t.id] = 1; kinds[t.kind] = 1; given[t.given] = 1;
  if (t.d !== 2 * t.r || t.r < 3) bad++;
  const k = t.kind === 'around' ? t.d : t.r * t.r;
  if (Math.abs(t.answer - 3.14 * k) > 1e-9) bad++;                       /* the key is 3.14 times the right thing */
  if (!R.judgeCircle(String(t.answer), t)) bad++;                         /* 3.14 */
  if (!R.judgeCircle((Math.PI * k).toFixed(2), t)) bad++;                 /* a calculator's pi */
  if (!R.judgeCircle((Math.PI * k).toFixed(1), t)) bad++;                 /* ...rounded to a tenth */
  if (R.judgeCircle(String(k), t) || R.circleSlip(String(k), t) !== 'nopi') bad++;
  if (t.opts.length !== 4 || new Set(t.opts.map(o => o.txt)).size !== 4) bad++;
  const vals = t.opts.map(o => o.val);
  if (new Set(vals.map(v => v.toFixed(2))).size !== 4) bad++;              /* no two workings come to the same number */
  t.opts.forEach((o, j) => {
    if (j === 0) { if (Math.abs(o.val - t.answer) > 1e-9 || R.circleSlip(String(o.val), t) !== '') bad++; return; }
    if (R.judgeCircle(String(o.val), t)) bad++;                           /* no slip is accepted */
    if (R.circleSlip(o.val.toFixed(2), t) !== o.id) bad++;                /* and each is named */
    if (!R.circleOptWhy(o.id, t)) bad++;
  });
  const g = t.given === 'r' ? t.r : t.d;
  if (!new RegExp('\\b' + g + ' ' + t.unit + '\\b').test(t.text)) bad++;   /* the given length is in the story */
  if (new RegExp('\\b' + (t.given === 'r' ? t.d : t.r) + ' ' + t.unit + '\\b').test(t.text)) bad++; /* the other one is not */
  if (!/3\.14/.test(t.text + t.note) || !R.whyCircle(t).includes(String(t.answer))) bad++;
  if (/\bundefined\b|NaN/.test(t.text + R.whyCircle(t))) bad++;
}
ok(bad === 0, '3000 circles: keys are 3.14 x d or 3.14 x r x r, calculator pi accepted, four different workings, every slip named (' + bad + ' bad)');
ok(Object.keys(seen).length === 8 && Object.keys(kinds).length === 2 && Object.keys(given).length === 2, 'eight stories; edge and inside; radius given and diameter given');

bad = 0; seen = {}; kinds = {};
for (let i = 0; i < 3000; i++) {
  const t = R.change('p' + i);
  if (!t) { bad++; continue; }
  seen[t.id] = 1; kinds[t.kind] = 1;
  if (!Number.isInteger(t.oldV) || !Number.isInteger(t.newV) || !Number.isInteger(t.pct)) bad++;
  if ((t.kind === 'up') !== (t.newV > t.oldV)) bad++;
  if (t.diff !== Math.abs(t.newV - t.oldV) || t.diff * 100 !== t.pct * t.oldV) bad++;
  const byNew = t.diff / t.newV * 100, ratio = t.newV / t.oldV * 100;
  if (Math.abs(byNew - t.pct) < 1 || ratio === t.pct || t.diff === t.pct) bad++;   /* no slip looks like the key */
  if (R.changeSlip(String(Math.round(byNew)), t) !== 'new') bad++;
  if (R.changeSlip(byNew.toFixed(1), t) !== 'new') bad++;
  if (R.changeSlip(String(ratio), t) !== 'ratio') bad++;
  if (R.changeSlip(String(t.diff), t) !== 'amount') bad++;
  if (R.changeSlip(String(t.pct), t) !== '') bad++;
  if (!R.judgeNumber(t.pct + '%', t.pct)) bad++;
  if (!R.whyChange(t).includes(t.pct + '%')) bad++;
  if (t.text.includes(t.pct + '%') || /\bundefined\b|NaN/.test(t.text + R.whyChange(t))) bad++;
}
ok(bad === 0, '3000 changes: whole-number keys, divide-by-new, new-over-old and the raw amount are all told apart (' + bad + ' bad)');
ok(Object.keys(seen).length === 8 && Object.keys(kinds).length === 2, 'eight stories, rises and falls');

const K = t => R.kindsFor(t);
ok(K('Circles: Circumference and Area').join() === 'circle', 'the real model title for circles gets the circle card and not the rectangle formulas');
ok(K('Area of a circle').join() === 'circle' && K('Circumference and pi').includes('circle'), 'circle days');
['Circle graphs and pie charts', 'The unit circle', 'Arc length and sector area', 'Equation of a circle', 'Circle theorems', 'Volume of cylinders'].forEach(t => ok(!K(t).includes('circle'), 'no circle card: ' + t));
ok(K('Percent Change: Increase and Decrease')[0] === 'change', 'the real model title for percent change gets the change card first');
ok(K('Percent of Change, Percent Error, Markup, and Discount').includes('change') && !K('Percent error').includes('change'), 'a mixed unit that names percent of change gets it (real model title); percent error alone does not');
ok(K('Percent increase').includes('change') && K('Percentage decrease').includes('change'), 'increase and decrease days');
ok(!K('Sales tax and tips').includes('change') && !K('Percent change and exponential growth').includes('change') && !K('Slope and rate of change').includes('change'), 'no change card off topic');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Circles: Circumference and Area', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'circle').length === 2 && d.length === 20, 'two circle cards on a circles day, still 20 equations');
const what = title => { const c = day(); R.assign(c, { title, dayIndex: 1 }); return c.filter(x => x.q.realKind === 'circle').map(x => R.model(x.q).kind).sort().join(); };
ok(what('Circumference of a Circle') === 'around,around', 'a circumference lesson gets only around cards');
ok(what('Area of a Circle') === 'inside,inside', 'an area lesson gets only inside cards');
ok(what('Circles: Circumference and Area') === 'around,inside', 'a lesson on both gets one of each');
{ const t = R.circle('c1'); ok(R.circleSlip(String(Math.floor(t.answer)), t) === 'round' || Number.isInteger(t.answer), 'an answer cut to a whole number is named'); }
d = day();
ok(R.assign(d, { title: 'Percent Change: Increase and Decrease', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'change').length === 1 && d.some(c => c.q.realKind === 'price'), 'a percent change day gets one change card and one price tag');
ok(R.assign(day(), { title: 'Area of a circle', method: true }) === 0 && R.assign(day(), { title: 'Percent increase', method: true }) === 0, "the teacher's method: no card");

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  for (const [title, kind] of [['Circles: Circumference and Area', 'circle'], ['Percent Change: Increase and Decrease', 'change']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqcc' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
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
      await show();
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      let b = await page.evaluate(() => correctCount);
      await shot('start');
      if (kind === 'circle') {
        const card = await page.evaluate(() => document.querySelector('#session-card').textContent);
        ok(await page.locator('.ci-fig svg').count() === 1 && !card.includes(String(m.answer)), tag + ': the circle is drawn and the answer is not on the card');
        const want = m.kind === 'around' ? 0 : 1;
        await page.click('#ci-what .em-op[data-i="' + want + '"]'); await page.waitForSelector('#ci-work');
        ok(await page.evaluate(k => document.querySelector('.ci-svg').classList.contains('ci-' + k), m.kind), tag + ': the ' + (m.kind === 'around' ? 'edge' : 'inside') + ' lights up');
        await page.click('#ci-work .em-op[data-i="0"]'); await page.waitForSelector('#ci-ans'); await shot('mid');
        await page.fill('#ci-ans', String(m.answer)); await page.press('#ci-ans', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show();
        let w = await page.evaluate(() => wrongItems.length);
        await page.click('#ci-what .em-op[data-i="' + (1 - want) + '"]'); await page.waitForSelector('#ci-work');
        ok(/edge|inside/i.test(await text('ci-let')), tag + ': edge and inside mixed up is named');
        await page.click('#ci-work .em-op[data-i="1"]'); await page.waitForSelector('#ci-ans');
        await page.fill('#ci-ans', m.opts[1].val.toFixed(2)); await page.press('#ci-ans', 'Enter');
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w), tag + ': a wrong working is a miss');
        ok((await text('feedback-box')).length > 40, tag + ': the miss is explained');
      } else {
        const card = await page.evaluate(() => document.querySelector('#session-card').textContent);
        ok(await page.locator('#pc-bars .pc-bar').count() === 2 && !card.includes(m.pct + '%'), tag + ': two bars, and the answer is not on the card');
        const widths = await page.evaluate(() => Array.from(document.querySelectorAll('#pc-bars .pc-fill')).map(e => e.getBoundingClientRect().width));
        ok(Math.abs(widths[1] / widths[0] - m.newV / m.oldV) < 0.03, tag + ': the bars are to scale');
        await page.click('#pc-bars .pc-bar[data-i="0"]'); await page.waitForSelector('#pc-diff');
        await page.fill('#pc-diff', String(m.diff)); await page.press('#pc-diff', 'Enter'); await page.waitForSelector('#pc-pct'); await shot('mid');
        await page.fill('#pc-pct', m.pct + '%'); await page.press('#pc-pct', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show();
        let w = await page.evaluate(() => wrongItems.length);
        await page.click('#pc-bars .pc-bar[data-i="1"]'); await page.waitForSelector('#pc-diff');
        ok(/started|before/.test(await text('pc-let')), tag + ': picking the new amount as 100% is named');
        await page.fill('#pc-diff', String(m.newV)); await page.press('#pc-diff', 'Enter');
        ok(/new amount|not the change/i.test(await text('pc-note')) && await page.locator('#pc-pct').count() === 0, tag + ': typing the new amount as the change gets one more go');
        await page.fill('#pc-diff', String(m.diff)); await page.press('#pc-diff', 'Enter'); await page.waitForSelector('#pc-pct');
        await page.fill('#pc-pct', (m.diff / m.newV * 100).toFixed(1)); await page.press('#pc-pct', 'Enter');
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w), tag + ': dividing by the new amount is a miss');
        ok(/divided by the new/i.test(await text('feedback-box')), tag + ': and it is named');
      }
      const walk = await page.evaluate(k => {
        const seed = k === 'circle' ? 'x|inside' : 's4', t = SFEqReal.model({ realKind: k, realSeed: seed });
        const spec = SFWhiteboard.fromWrongAnswer({ type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: seed, explanation: k === 'circle' ? SFEqReal.whyCircle(t) : SFEqReal.whyChange(t) }, {});
        return { type: spec && spec.type, text: JSON.stringify(spec) };
      }, kind);
      ok(walk.type === 'steps', tag + ': the walkthrough is sentences, not scraped equations (' + walk.type + ')');
      ok(kind === 'circle' ? walk.text.includes('18 ÷ 2 = 9 in, so 3.14 × 9 × 9 = 254.34') : walk.text.includes('45 ÷ 300 = 0.15'), tag + ': the walkthrough keeps the working whole, decimals included');
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 1, tag + ': no sideways scroll (' + over + ')');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ CIRCLE CHANGE FAILED' : 'EQ CIRCLE CHANGE OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ CIRCLE CHANGE FAILED'); process.exit(1); });
