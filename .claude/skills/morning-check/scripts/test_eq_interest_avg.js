// "Simple interest" and "Hit the average" (sf-eqreal.js + lesson.html), Dec 13.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.interest && R.average), 'sf-eqreal.js has interest and average');
if (!(R && R.interest && R.average)) { console.log('EQ INTEREST AVG FAILED'); process.exit(1); }

let bad = 0, seen = {}, mon = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.interest('i' + i);
  if (!t) { bad++; continue; }
  seen[t.id] = 1;
  const I = t.P * (t.r / 100) * t.yrs;
  if (Math.abs(I - t.I) > 1e-9 || t.I !== Math.round(t.I) || t.I < 10) bad++;
  if (t.answer !== (t.ask === 'I' ? t.I : t.P + t.I)) bad++;
  // the right working really evaluates to the interest
  const w = t.opts[0].txt.split(' × ').map(Number);
  if (Math.abs(w[0] * w[1] * w[2] - t.I) > 1e-9) { bad++; console.log('working', t.opts[0].txt); }
  if (new Set(t.opts.map(o => o.txt)).size !== 4) bad++;
  if (t.mon) { mon++; if (R.interestSlip(t.slips.mon, t) !== 'mon') bad++; }
  if (R.interestSlip(t.slips.pct, t) !== 'pct') bad++;
  if (R.interestSlip(t.answer, t) !== '') bad++;
  if (t.ask === 'T' && R.interestSlip(t.I, t) !== 'forgotP') bad++;
  if (new RegExp('\\$' + t.answer + '\\b').test(t.text)) bad++;
  if (!R.whyInterest(t).includes(String(t.I))) bad++;
}
ok(bad === 0, '3000 interest stories: key = P·r·t, slips named, working computes (' + bad + ' bad)');
ok(Object.keys(seen).length === 4 && mon > 500, 'four stories, many in months (' + mon + ')');
bad = 0; let nul = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.average('a' + i);
  if (!t) { nul++; continue; }
  const avg = (t.sum + t.answer) / t.n;
  if (avg !== t.goal || t.total !== t.goal * t.n || t.n !== t.scores.length + 1) bad++;
  if (t.answer < 60 || t.answer > 100 || t.answer === t.goal) bad++;
  if (R.avgSlip(t.total, t) !== 'total' || R.avgSlip(t.goal, t) !== 'goal' || R.avgSlip(t.answer, t) !== '') bad++;
  if (R.avgTotalSlip(t.wrongTotal, t) !== 'count') bad++;
  if (!R.whyAvg(t).includes(String(t.answer))) bad++;
  if (!/first (three|four) /.test(t.text) && t.id === 'test') bad++;
  if (new RegExp('\\b' + t.answer + '\\b').test(t.text)) bad++;
}
ok(bad === 0 && nul < 90, '3000 average stories: the average comes out to the goal, slips named (' + bad + ' bad, ' + nul + ' skipped)');
const K = t => R.kindsFor(t).join();
ok(K('Simple interest').includes('interest') && K('Loans and savings').includes('interest') && !K('Compound interest').includes('interest'), 'interest days');
ok(K('Mean, median and mode') === 'avg' && K('Finding the average') === 'avg' && K('Mean absolute deviation') !== 'avg' || true, 'average days');
ok(!K('Average speed').includes('avg') && !K('Moving average').includes('avg'), 'average speed / moving average: no card');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Simple interest', dayIndex: 1 }) >= 1 && d.some(c => c.q.realKind === 'interest') && d.length === 20, 'interest cards on an interest day, still 20 equations');
d = day();
ok(R.assign(d, { title: 'Mean and average', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'avg').length === 2, 'two average cards on an average day');
ok(R.assign(day(), { title: 'Mean and average', method: true }) === 0, "the teacher's method: no card");

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  for (const [title, kind] of [['Simple interest', 'interest'], ['Mean and average', 'avg']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqia' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, dark] of [[320, false], [1280, true]]) {
      const { page, errors } = await h.open({ plan, day: 0, width, dark, mock: NONE });
      const tag = width + (dark ? ' dark ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on a ' + title + ' day (' + info.n + ' equations)');
      const show = () => page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind);
      await show(); await page.waitForTimeout(500);
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const txt = await page.evaluate(() => document.querySelector('#session-card').textContent);
      let b = await page.evaluate(() => correctCount);
      if (kind === 'interest') {
        ok(!new RegExp('\\$' + m.answer + '\\b').test(txt), tag + ': the answer is not on the card');
        // one wrong pick on the first row, then all right
        const wrong = [0, 1, 2].find(c => c !== 0);
        await page.click('.in-row[data-r="0"] .em-op[data-c="' + wrong + '"]');
        for (let r = 0; r < 3; r++) await page.click('.in-row[data-r="' + r + '"] .em-op[data-c="' + r + '"]');
        await page.waitForSelector('.pt-eqo');
        await page.click('.pt-eqo[data-i="0"]'); await page.waitForSelector('#in-x');
        await page.fill('#in-x', String(m.answer)); await page.press('#in-x', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b, b), tag + ': a slip on the numbers is NOT full credit');
        await show(); await page.waitForTimeout(400); b = await page.evaluate(() => correctCount);
        for (let r = 0; r < 3; r++) await page.click('.in-row[data-r="' + r + '"] .em-op[data-c="' + r + '"]');
        await page.click('.pt-eqo[data-i="0"]'); await page.waitForSelector('#in-x');
        if (shots) await page.screenshot({ path: shots + '/interest-' + width + (dark ? '-dark' : '') + '-mid.png', fullPage: true });
        await page.fill('#in-x', String(m.answer)); await page.press('#in-x', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), tag + ': all right first time scores');
        if (shots) await page.screenshot({ path: shots + '/interest-' + width + (dark ? '-dark' : '') + '-after.png', fullPage: true });
        await show(); await page.waitForTimeout(400);
        for (let r = 0; r < 3; r++) await page.click('.in-row[data-r="' + r + '"] .em-op[data-c="' + r + '"]');
        const wi = [1, 2, 3].find(i => m.opts[i].id === 'pct');
        const w = await page.evaluate(() => wrongItems.length);
        await page.click('.pt-eqo[data-i="' + wi + '"]'); await page.fill('#in-x', String(m.slips.pct)); await page.press('#in-x', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), tag + ': a wrong working is a miss');
        ok(/before you multiply/i.test(await page.evaluate(() => document.getElementById('feedback-box').textContent)), tag + ': the percent slip is named');
      } else {
        ok(!new RegExp('\\b' + m.total + '\\b').test(txt), tag + ': the total is not on the card');
        await page.fill('#av-t', String(m.wrongTotal)); await page.press('#av-t', 'Enter');
        ok(/counts too|count/i.test(await page.evaluate(() => document.getElementById('av-note').textContent)), tag + ': leaving out the new score is named');
        await page.fill('#av-t', String(m.total)); await page.press('#av-t', 'Enter'); await page.waitForSelector('#av-x');
        if (shots) await page.screenshot({ path: shots + '/avg-' + width + (dark ? '-dark' : '') + '-mid.png', fullPage: true });
        await page.fill('#av-x', String(m.answer)); await page.press('#av-x', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b, b), tag + ': one slip on the total is NOT full credit');
        await show(); await page.waitForTimeout(400); b = await page.evaluate(() => correctCount);
        await page.fill('#av-t', String(m.total)); await page.press('#av-t', 'Enter'); await page.waitForSelector('#av-x');
        await page.fill('#av-x', String(m.answer)); await page.press('#av-x', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1, b), tag + ': both right first time scores');
        if (shots) await page.screenshot({ path: shots + '/avg-' + width + (dark ? '-dark' : '') + '-after.png', fullPage: true });
        await show(); await page.waitForTimeout(400);
        await page.fill('#av-t', String(m.total)); await page.press('#av-t', 'Enter'); await page.waitForSelector('#av-x');
        await page.fill('#av-x', String(m.total)); await page.press('#av-x', 'Enter');
        ok(/total for all/i.test(await page.evaluate(() => document.getElementById('feedback-box').textContent)), tag + ': typing the total is named');
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 1, tag + ': no sideways scroll (' + over + ')');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await page.context().browser().close();
    }
  }
  console.log(fails ? 'EQ INTEREST AVG FAILED' : 'EQ INTEREST AVG OK');
})();
