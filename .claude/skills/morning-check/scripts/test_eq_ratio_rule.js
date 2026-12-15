// "Set up the proportion" and "Find the rule" (sf-eqreal.js + lesson.html), Dec 10.
// Pure rules in Node, then a real maths session answered on the card.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.proportion && R.rule), 'sf-eqreal.js has proportion and rule');
if (!(R && R.proportion && R.rule)) { console.log('EQ RATIO RULE FAILED'); process.exit(1); }

// ── Set up the proportion: keys are arithmetic, the additive slip differs ──
let bad = 0, scen = {};
for (let i = 0; i < 800; i++) {
  const t = R.proportion('p' + i);
  if (!t) { bad++; continue; }
  scen[t.top] = 1;
  const known = t.known, want = t.ask === 'top' ? t.top1 * known / t.bot1 : t.bot1 * known / t.top1;
  if (Math.abs(want - t.answer) > 1e-9 || t.answer !== Math.round(t.answer)) bad++;
  if (t.additive === t.answer) bad++;
  if (new Set(t.chips).size !== 4) bad++;
  if (![t.top1, t.bot1, known].every(n => t.text.includes(String(n)))) bad++;
  const B = t.ask === 'top' ? ['x', String(known)] : [String(known), 'x'];
  if (!R.judgeProportion([String(t.top1), String(t.bot1), B[0], B[1]], t)) bad++;
  if (!R.judgeProportion([B[0], B[1], String(t.top1), String(t.bot1)], t)) bad++;
  /* units mixed across a row, or a column split up, is not the setup */
  if (R.judgeProportion([String(t.bot1), String(t.top1), B[1], B[0]], t)) bad++;
  if (R.judgeProportion([String(t.top1), B[1], B[0], String(t.bot1)], t)) bad++;
}
ok(bad === 0, '800 proportions: keys, slips, chips and setups check out (' + bad + ' bad)');
ok(Object.keys(scen).length === 6, 'six everyday situations appear: ' + Object.keys(scen).join(', '));
ok(!R.judgeProportion(['3', '2', 'x', null], { top1: 3, bot1: 2, known: 8, ask: 'top' }), 'an empty slot is not a setup');

// ── Find the rule: tables do not start at 0, steps are 2 or 3 ──
bad = 0; scen = {};
for (let i = 0; i < 800; i++) {
  const r = R.rule('r' + i);
  if (!r) { bad++; continue; }
  scen[r.xName] = 1;
  if (r.xs[0] === 0 || r.dx < 2 || r.ys[0] === r.b) bad++;
  if (r.xs.some((x, j) => r.ys[j] !== r.m * x + r.b)) bad++;
  if (r.answer !== r.m * r.xp + r.b || r.answer <= 0 || r.xp <= r.xs[3]) bad++;
  const s = R.ruleSlip(r.dy, r.ys[0], r);
  if (s.m || s.b || !s.slips.includes('step') || !s.slips.includes('first')) bad++;
  const g = R.ruleSlip(r.m, r.b, r);
  if (!g.m || !g.b) bad++;
}
ok(bad === 0, '800 rules: tables, keys and named slips check out (' + bad + ' bad)');
ok(Object.keys(scen).length === 5, 'five situations, rising and falling: ' + Object.keys(scen).join(', '));
const r0 = R.rule('r1');
ok(R.ruleSlip('−' + Math.abs(r0.m), String(r0.b), r0).m === (r0.m < 0), 'reads a typed minus sign');

// ── which days ──
ok(R.kindsFor('Ratios and proportions').join() === 'ratio' && R.kindsFor('Unit rates').join() === 'ratio', 'ratio days: proportions');
ok(R.kindsFor('Linear functions').join() === 'rule' && R.kindsFor('Rate of change and initial value').join() === 'rule' && R.kindsFor('Slope').join() === 'rule', 'linear days: find the rule');
ok(R.kindsFor('Factoring quadratics').length === 0 && R.kindsFor('Two-step equations').length === 0 && R.kindsFor('Systems of equations').join() === 'even', 'other maths days get neither (a systems day gets only Same cost)');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Ratios and proportions', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'ratio').length === 2, 'two proportion cards on a ratios day');
d = day();
ok(R.assign(d, { title: 'Ratios and proportions', method: true }) === 0, 'the teacher\'s method: no proportion frame');
d = day();
ok(R.assign(d, { title: 'Linear functions', method: true }) === 2, 'the teacher\'s method keeps Find the rule (numbers only)');

// ── on a real session ──
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  for (const [title, kind] of [['Ratios and proportions', 'ratio'], ['Linear functions', 'rule']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqrr' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x',
      equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const width of [320, 1280]) {
      const { page, browser, errors } = await h.open({ plan, day: 0, width, mock: NONE });
      const info = await page.evaluate(() => {
        const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest);
        return { n: eq.length, real: eq.map(c => c.q.realKind || '-') };
      });
      ok(info.real.filter(k => k === kind).length >= 1, width + ' ' + kind + ': on a ' + title + ' day (' + info.real.join(' ') + ')');
      ok(info.n >= 18, width + ' ' + kind + ': still at least 18 equations (' + info.n + ')');
      const show = () => page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind);
      await show(); await page.waitForTimeout(500);
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const txt = await page.evaluate(() => document.querySelector('#session-card').textContent);
      ok(!txt.includes('= ' + m.answer), width + ': the answer is not on the card');
      let b = await page.evaluate(() => correctCount);
      if (kind === 'ratio') {
        ok(txt.includes(m.text) && txt.includes(m.top) && txt.includes(m.bot), width + ': story and both row units show');
        ok(await page.evaluate(() => document.querySelectorAll('#rp-bank .rp-chip').length === 4 && document.querySelectorAll('.rp-slot').length === 4), width + ': four chips, four slots');
        const B = m.ask === 'top' ? ['x', String(m.known)] : [String(m.known), 'x'];
        for (const c of [String(m.top1), String(m.bot1), B[0], B[1]]) await page.click('#rp-bank .rp-chip[data-c="' + c + '"]');
        await page.click('#rp-check');
        await page.waitForSelector('#rp-solve:not([hidden]) input');
        await page.fill('#rp-x', String(m.answer)); await page.press('#rp-x', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), width + ': a right setup and answer scores');
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        for (const c of [String(m.top1), String(m.bot1), B[0], B[1]]) await page.click('#rp-bank .rp-chip[data-c="' + c + '"]');
        await page.click('#rp-check');
        await page.waitForSelector('#rp-x');
        await page.fill('#rp-x', String(m.additive)); await page.press('#rp-x', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), width + ': the additive answer is a miss');
        ok(await page.evaluate(() => /adds|added/i.test(document.getElementById('feedback-box').textContent)), width + ': the additive slip is named');
        await show(); await page.waitForTimeout(400);
        /* tap a placed chip to send it back */
        await page.click('#rp-bank .rp-chip[data-c="x"]');
        await page.click('.rp-slot.is-full');
        ok(await page.evaluate(() => !document.querySelector('.rp-slot.is-full') && !document.querySelector('#rp-bank .rp-chip[data-c="x"]').disabled), width + ': a placed chip goes back on a tap');
      } else {
        ok(txt.includes(m.say) && m.xs.every(x => txt.includes(String(x))), width + ': story and table show');
        ok(!txt.includes(m.ruleText || 'y = ' + m.m + 'x'), width + ': the rule is not on the card');
        await page.fill('#fr-m', String(m.m)); await page.fill('#fr-b', String(m.b));
        await page.click('#fr-check');
        await page.waitForSelector('#fr-use:not([hidden]) input');
        ok(await page.evaluate(() => document.querySelectorAll('.fr-delta').length >= 3), width + ': the changes between columns are drawn');
        await page.fill('#fr-y', String(m.answer)); await page.press('#fr-y', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), width + ': the right rule and prediction scores');
        await show(); await page.waitForTimeout(400);
        await page.fill('#fr-m', String(m.dy)); await page.fill('#fr-b', String(m.ys[0]));
        await page.click('#fr-check');
        const note = await page.evaluate(() => document.getElementById('fr-note').textContent);
        ok(/first|at 0|0 /i.test(note) && /each 1|one /i.test(note), width + ': both slips are named: ' + note.slice(0, 90));
        const w = await page.evaluate(() => wrongItems.length);
        await page.fill('#fr-m', String(m.dy)); await page.click('#fr-check');
        await page.waitForSelector('#fr-y');
        await page.fill('#fr-y', String(m.answer)); await page.press('#fr-y', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), width + ': a rule wrong twice is a miss even with the right number');
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 0, width + ' ' + kind + ': no sideways scroll');
      await show(); await page.waitForTimeout(400);
      const tutor = await page.evaluate(() => chatScene().question);
      ok(tutor.length > 30 && !/^Solve for x$/.test(tutor), width + ' ' + kind + ': the tutor sees the story');
      const corr = await page.evaluate(() => correctAnswerText(currentCard.q));
      ok(corr.includes(String(m.answer)), width + ' ' + kind + ': the results list says the answer: ' + corr);
      ok(errors.length === 0, width + ' ' + kind + ': no page errors ' + errors.join(' | '));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ RATIO RULE FAILED (' + fails + ')' : 'EQ RATIO RULE OK');
})().catch(e => { console.log('FAIL ' + e.stack); console.log('EQ RATIO RULE FAILED'); process.exit(1); });
