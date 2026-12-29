// "Price tag" and "Get it alone" (sf-eqreal.js + lesson.html).
// Pure rules in Node, then a real maths session answered on the card.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!R, 'sf-eqreal.js loads');
if (!R) { console.log('EQ REAL FAILED'); process.exit(1); }

// ── Price tag: every key is arithmetic, every option a real mistake ──
let badKey = 0, badOpts = 0, kinds = {};
for (let i = 0; i < 800; i++) {
  const t = R.priceTag('seed' + i);
  kinds[t.kind] = 1;
  /* 'was' (Dec 11): the story gives the sale price n, the key is the old price */
  const want = t.kind === 'was' ? Math.round(t.n * 100 * 100 / (100 - t.pct)) : t.kind === 'off' ? t.n * (100 - t.pct) : t.n * (100 + t.pct);
  if (want !== t.cents || !R.judgeMoney(t.answer, t) || !R.judgeMoney('$' + t.answer, t)) badKey++;
  if (t.text.indexOf('$' + t.n) < 0 || t.text.indexOf(t.pct + '%') < 0) badKey++;
  const uniq = new Set(t.opts.map(String));
  if (t.opts.length !== 4 || uniq.size !== 4 || t.opts.filter(v => Math.abs(v - t.mult) < 1e-9).length !== 1) badOpts++;
  if (t.cents % 100) badKey++; /* whole dollars, so the typed answer never needs rounding */
}
ok(badKey === 0, '800 price tags: keys are arithmetic on the story (' + badKey + ' bad)');
ok(badOpts === 0, '800 price tags: four different multipliers, exactly one right (' + badOpts + ' bad)');
ok(Object.keys(kinds).length === 5, 'discounts, tax, tips, markups and the price before a sale all appear: ' + Object.keys(kinds).join(' '));
const t0 = { cents: 9000 };
ok(R.judgeMoney('90', t0) && R.judgeMoney('$90.00', t0) && R.judgeMoney(' 90.0 ', t0), 'accepts 90, $90.00, 90.0');
['90.5', '9000', '', 'ninety', '90.001', '-90'].forEach(s => ok(!R.judgeMoney(s, t0), 'refuses ' + JSON.stringify(s)));
ok(R.multText(0.75) === '0.75' && R.multText(1.08) === '1.08' && R.multText(1.1) === '1.1', 'multipliers print as decimals');

// ── Get it alone: any correct rearrangement counts, no wrong one does ──
const g = (form, target) => ({ form: R.FORMS.findIndex(f => f.key === form), target });
const yes = [[g('drt', 't'), 't = d ÷ r'], [g('drt', 't'), 'd/r'], [g('drt', 't'), 'd × 1 ÷ r'], [g('drt', 'r'), 'r=d/t'],
  [g('alw', 'W'), 'A ÷ L'], [g('alw', 'W'), 'a/l'], [g('plw', 'W'), '(P − 2L) ÷ 2'], [g('plw', 'W'), 'P ÷ 2 − L'],
  [g('plw', 'W'), '(P-2×l)/2'], [g('fc', 'C'), '(F − 32) × 5 ÷ 9'], [g('fc', 'C'), '5/9(F-32)'], [g('fc', 'C'), '5(F − 32) ÷ 9']];
yes.forEach(([gg, s]) => ok(R.judgeRearr(s, gg), 'accepts ' + s));
const no = [[g('drt', 't'), 'r ÷ d'], [g('drt', 't'), 'd × r'], [g('drt', 't'), 'r = d ÷ t'], [g('drt', 't'), 't ÷ d'],
  [g('plw', 'W'), 'P − 2L ÷ 2'], [g('plw', 'W'), 'P ÷ 2 − 2L'], [g('fc', 'C'), 'F − 32 × 5 ÷ 9'], [g('fc', 'C'), '(F + 32) × 5 ÷ 9'],
  [g('fc', 'C'), '(F − 32) × 9 ÷ 5'], [g('drt', 't'), ''], [g('drt', 't'), 'd ÷ r = t = 2'], [g('drt', 't'), 'alert(1)'], [g('drt', 't'), 'd ÷ q']];
no.forEach(([gg, s]) => ok(!R.judgeRearr(s, gg), 'refuses ' + JSON.stringify(s)));
let badAlone = 0, seen = {};
for (let i = 0; i < 600; i++) {
  const a = R.getItAlone('s' + i);
  if (!a) { badAlone++; continue; }
  seen[a.formula + '>' + a.target] = 1;
  if (!R.judgeRearr(a.shown, a) || !R.judgeNumber(String(a.answer), a.answer) || a.answer !== Math.round(a.answer)) badAlone++;
  /* the story's numbers, put through the shown formula, give the key */
  const f = R.FORMS[a.form], body = a.shown.split('=')[1];
  if (Math.abs(R.evalExpr(body, a.given) - a.answer) > 1e-9) badAlone++;
  if (f.vars.filter(k => k !== a.target).some(k => !a.tiles.includes(k))) badAlone++;
  if (a.tiles.includes(a.target)) badAlone++; /* the letter asked for stands on the line already */
}
ok(badAlone === 0, '600 formula cards: each key checks out through its own formula (' + badAlone + ' bad)');
ok(Object.keys(seen).length === 7, 'seven formula targets appear: ' + Object.keys(seen).join(', '));
ok(R.judgeNumber('12', 12) && R.judgeNumber('12 hours', 12) && R.judgeNumber('−10', -10) && !R.judgeNumber('13', 12), 'reads a typed number');

// ── which days, which cards ──
ok(R.kindsFor('Percent increase and decrease').join() === 'change,price,twice', 'percent increase day: How big a change, then a price tag, then two changes in a row');
ok(R.kindsFor('Sales tax and tips').join() === 'price,twice', 'tax and tips day: price tags, then two changes in a row');
ok(R.kindsFor('Rearranging formulas').join() === 'alone' && R.kindsFor('Literal equations').join() === 'alone', 'formulas day: get it alone');
ok(R.kindsFor('Two-step equations').length === 0 && R.kindsFor('Solving systems by substitution').join() === 'swap' && R.kindsFor('Completing the square').length === 0 && R.kindsFor('Factoring quadratics').join() === 'sides', 'other maths days get neither (a factoring day gets Find the sides, Dec 20)');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
const n = R.assign(d, { title: 'Percent of a number', dayIndex: 1 });
const at = d.map((c, i) => c.q.realKind ? i : -1).filter(i => i >= 0);
ok(n === 2 && at.length === 2, 'two cards on a percent day (' + n + ')');
ok(at.every(i => i >= 8) && at[1] - at[0] > 1, 'only in place of the app\'s own made equations, never two in a row ' + at);
d = day(); d[9].mode = 'moves';
R.assign(d, { title: 'Percent of a number' });
ok(!d[8].q.realKind && !d[10].q.realKind, 'never next to a Same to both sides card');
d = day();
ok(R.assign(d, { title: 'Percent discounts', method: true }) === 0 && !d.some(c => c.q && c.q.realKind === 'price'), 'the teacher\'s method: no price tag');
d = day(); d.forEach(c => { c.q._generated = false; });
ok(R.assign(d, { title: 'Percent of a number' }) === 0, 'the model\'s own equations are never replaced');
d = day(); const again = day(); R.assign(d, { title: 'Formulas', dayIndex: 2 }); R.assign(again, { title: 'Formulas', dayIndex: 2 });
ok(JSON.stringify(d) === JSON.stringify(again), 'the same day draws the same problems');

// ── on a real session ──
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  for (const [title, kind] of [['Percent increase and decrease', 'price'], ['Rearranging formulas', 'alone']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqr' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x',
      equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const width of [320, 1280]) {
      const { page, browser, errors } = await h.open({ plan, day: 0, width, mock: NONE });
      const info = await page.evaluate(() => {
        const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest);
        return { n: eq.length, real: eq.map(c => c.q.realKind || '-') };
      });
      ok(info.real.filter(k => k === kind).length >= 1 && info.real.filter(k => k !== '-').length <= 2, width + ' ' + kind + ': on a ' + title + ' day (' + info.real.join(' ') + ')');
      ok(info.n >= 18, width + ' ' + kind + ': still at least 18 equations (' + info.n + ')');
      const show = () => page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind);
      await show(); await page.waitForTimeout(500);
      if (kind === 'price') {
        const t = await page.evaluate(() => SFEqReal.model(currentCard.q));
        const txt = await page.evaluate(() => document.querySelector('#session-card').textContent);
        ok(txt.includes(t.text) && !txt.includes('= ' + t.answer) && !txt.includes('$' + t.answer + ' '), width + ': the story shows, the answer does not');
        ok(await page.evaluate(() => document.querySelectorAll('.pt-mult').length === 4), width + ': four multiplier tiles');
        const b = await page.evaluate(() => correctCount);
        await page.click('.pt-mult[data-v="' + t.mult + '"]');
        await page.waitForSelector('#pt-price:not([hidden]) input');
        await page.fill('#pt-amt', t.answer); await page.press('#pt-amt', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), width + ': right multiplier and price scores');
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        const wrongV = t.opts.find(v => Math.abs(v - t.mult) > 1e-9);
        await page.click('.pt-mult[data-v="' + wrongV + '"]');
        await page.waitForSelector('#pt-amt');
        ok(await page.evaluate(() => document.querySelector('.pt-mult.sel-right') !== null), width + ': a wrong multiplier shows the right one');
        await page.fill('#pt-amt', t.answer); await page.press('#pt-amt', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), width + ': a wrong multiplier is a miss even with the right price');
        ok(await page.evaluate(() => /Your total is right/.test(document.getElementById('feedback-box').textContent)), width + ': says the total was right but the number was not');
        await page.evaluate(() => { window.SF_GUIDE_OFF = true; });
        const wl = await page.$('.sfwb-explain');
        if (wl) { await wl.click(); await page.waitForTimeout(600); }
        ok(!!wl && await page.evaluate(() => !!document.querySelector('#session-card .session-card, #session-card svg, #session-card .card-body')), width + ': the walkthrough opens after a miss');
      } else {
        const a = await page.evaluate(() => SFEqReal.model(currentCard.q));
        const txt = await page.evaluate(() => document.querySelector('#session-card').textContent);
        ok(txt.includes(a.formula) && !txt.includes(a.shown), width + ': shows the formula, not the rearranged one');
        const toks = a.shown.split('=')[1].match(/\d+|[a-zA-Z]|[−+×÷()\/]/g).map(t => t === '/' ? '÷' : t);
        const b = await page.evaluate(() => correctCount);
        for (const t of toks) await page.click('#ga-bank .ew-tile[data-t="' + t + '"]');
        await page.click('#ga-check');
        await page.waitForSelector('#ga-use:not([hidden]) input');
        await page.fill('#ga-num', String(a.answer)); await page.press('#ga-num', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), width + ': build the formula, then use it, scores');
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        await page.click('#ga-give');
        ok(await page.evaluate(([w, s]) => wrongItems.length === w + 1 && document.getElementById('feedback-box').textContent.includes(s), [w, a.shown]), width + ': giving up is a miss and shows ' + a.shown);
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 0, width + ' ' + kind + ': no sideways scroll');
      await show(); await page.waitForTimeout(400);
      const tutor = await page.evaluate(() => chatScene().question);
      ok(!/^Solve for x$/.test(tutor) && tutor.length > 20, width + ' ' + kind + ': the tutor sees the story: ' + tutor.slice(0, 60));
      ok(errors.length === 0, width + ' ' + kind + ': no page errors ' + errors.join(' | '));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ REAL FAILED (' + fails + ')' : 'EQ REAL OK');
})().catch(e => { console.log('FAIL ' + e.stack); console.log('EQ REAL FAILED'); process.exit(1); });
