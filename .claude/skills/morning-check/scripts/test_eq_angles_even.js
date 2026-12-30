// "Angle equation" and "Same cost" (sf-eqreal.js + lesson.html), Dec 14.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.angles && R.sameCost), 'sf-eqreal.js has angles and sameCost');
if (!(R && R.angles && R.sameCost)) { console.log('EQ ANGLES EVEN FAILED'); process.exit(1); }

/* the right equation as tiles, from the model's own numbers */
const angleKey = t => {
  const lhs = [t.a + 'x', '+', String(t.b)];
  if (t.rel === 'eq') return lhs.concat(['=', String(t.known[0])]);
  t.known.forEach(k => lhs.push('+', String(k)));
  return lhs.concat(['=', String(t.total)]);
};
let bad = 0, seen = {};
for (let i = 0; i < 3000; i++) {
  const t = R.angles('g' + i);
  if (!t) { bad++; continue; }
  seen[t.shape] = 1;
  if (t.angle !== t.a * t.x + t.b || t.angle < 25 || t.angle > 155 || t.x !== Math.round(t.x)) bad++;
  const sum = t.angle + t.known.reduce((s, k) => s + k, 0);
  if (t.shape === 'line' && sum !== 180) bad++;
  if (t.shape === 'right' && sum !== 90) bad++;
  if (t.shape === 'tri' && (sum !== 180 || t.known.length !== 2)) bad++;
  if (t.shape === 'vert' && t.angle !== t.known[0]) bad++;
  if (t.known.some(k => k < 20)) bad++;
  if (!R.judgeAngleEq(angleKey(t), t)) { bad++; console.log('key refused', angleKey(t).join(' ')); }
  const k = angleKey(t);
  if (!R.judgeAngleEq(k.slice(k.indexOf('=') + 1).concat(['='], k.slice(0, k.indexOf('='))), t)) bad++;
  if (R.judgeAngleEq([String(t.angle), '=', String(t.angle)], t)) bad++;
  if (R.judgeAngleEq([t.a + 'x', '=', String(t.angle - t.b)], t) && t.b !== 0) bad++;
  const wrong = angleKey(t); wrong[wrong.length - 1] = String(t.rel === 'eq' ? 180 - t.known[0] : (t.total === 180 ? 90 : 180));
  if (wrong[wrong.length - 1] !== k[k.length - 1] && R.judgeAngleEq(wrong, t)) bad++;
  if (!R.whyAngles(t).includes(String(t.angle))) bad++;
}
ok(bad === 0, '3000 angle figures: the angles fit the figure, any order accepted, wrong totals refused (' + bad + ' bad)');
ok(Object.keys(seen).length === 4, 'all four figures appear: ' + Object.keys(seen).join());

const planKey = t => [String(t.p[0].start), '+', t.p[0].rate + 'x', '=', String(t.p[1].start), '+', t.p[1].rate + 'x'];
bad = 0; seen = {};
for (let i = 0; i < 3000; i++) {
  const t = R.sameCost('s' + i);
  if (!t) { bad++; continue; }
  seen[t.id] = 1;
  const cost = (p, x) => p.start + p.rate * x;
  if (cost(t.p[0], t.x) !== cost(t.p[1], t.x) || t.x < 3 || t.x > 12) bad++;
  if (t.p[0].start === t.p[1].start || t.p[0].rate === t.p[1].rate) bad++;
  const diff = cost(t.p[0], t.n) - cost(t.p[1], t.n);
  if (t.n <= t.x || diff === 0 || t.cheaper !== (diff < 0 ? 0 : 1) || t.save !== Math.abs(diff)) bad++;
  if (!R.judgePlanEq(planKey(t), t)) bad++;
  const k = planKey(t);
  if (!R.judgePlanEq(k.slice(4).concat(['='], k.slice(0, 3)), t)) bad++;
  if (R.judgePlanEq([String(cost(t.p[0], t.x)), '=', String(cost(t.p[1], t.x))], t)) bad++;
  if (R.judgePlanEq([String(t.p[0].start), '+', t.p[1].rate + 'x', '=', String(t.p[1].start), '+', t.p[0].rate + 'x'], t)) bad++;
  if (new RegExp('\\b' + t.x + ' ' + t.units).test(t.text)) bad++;
  if (!R.whySame(t).includes(String(t.save))) bad++;
}
ok(bad === 0, '3000 plan stories: the plans meet where the key says, swapped rates refused (' + bad + ' bad)');
ok(Object.keys(seen).length >= 4, 'at least four stories');

const K = t => R.kindsFor(t).join();
ok(K('Supplementary and complementary angles').includes('angles') && K('Angle relationships').includes('angles') && K('Angles in a triangle').includes('angles'), 'angle days');
ok(!K('Trigonometry: finding angles').includes('angles') && !K('Angle of elevation and trigonometry').includes('angles'), 'trig days: no angle card');
ok(K('Comparing two plans').includes('even') && K('Variables on both sides').includes('even') && K('Break-even points').includes('even'), 'same-cost days');
ok(String(K('Systems of equations')) === 'receipts' && String(K('Systems of linear equations')) === 'receipts', 'a plain systems day gets only Two orders (Dec 22), which also asks for both unknowns');
ok(K('Linear equations Two-step equations') === '' && K('Linear equations Solving multi-step equations') === '', 'a two-step breadcrumb gets no Find the rule card');
ok(!K('The solar system').includes('even') && !K('Systems of inequalities').includes('even') && !K('Linear and quadratic systems').includes('even'), 'no same-cost card off topic');
ok(K('Statistics: summarizing test scores').includes('avg') && K('Measures of central tendency').includes('avg'), 'a real model title for averages routes');

/* real titles from claude-haiku-4-5, Dec 14 */
{
  const d0 = Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve', equation: 'x = ' + i, answer: String(i), _generated: i >= 8 } }));
  ok(R.assign(d0, { title: 'Tables and patterns', microTopic: 'Algebra > Linear functions > Finding slope and initial value from tables', dayIndex: 1 }) >= 1 && d0.some(c => c.q.realKind === 'rule'), 'a vague title falls back to the micro-topic');
}
{
  const d1 = Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve', equation: 'x = ' + i, answer: String(i), _generated: i >= 8 } }));
  R.assign(d1, { title: 'Solving and graphing on a number line', microTopic: 'algebra > linear inequalities > solving and representing solutions', dayIndex: 1 });
  ok(d1.some(c => c.q.realKind === 'shade') && !d1.some(c => c.q.realKind === 'rule'), 'a number-line inequalities day shades, and is not a lines day');
}
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Angle relationships', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'angles').length === 2 && d.length === 20, 'angle cards on an angle day, still 20 equations');
d = day();
ok(R.assign(d, { title: 'Break-even points', dayIndex: 1 }) >= 1 && d.some(c => c.q.realKind === 'even'), 'same-cost card on a break-even day');
ok(R.assign(day(), { title: 'Angle relationships', method: true }) === 0 && R.assign(day(), { title: 'Break-even points', method: true }) === 0, "the teacher's method: no card");

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  for (const [title, kind] of [['Angle relationships', 'angles'], ['Variables on both sides', 'even']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqae' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, dark] of [[320, false], [1280, true]]) {
      const { page, errors, browser } = await h.open({ plan, day: 0, width, dark, mock: NONE });
      const tag = width + (dark ? ' dark ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = () => page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind);
      const tap = async tiles => { for (const t of tiles) await page.click('#ae-bank .ew-tile:not([disabled])[data-t="' + t + '"]'); };
      await show(); await page.waitForTimeout(500);
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      let b = await page.evaluate(() => correctCount);
      const shot = async n => { if (shots) await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-' + n + '.png', fullPage: true }); };
      await shot('start');
      if (kind === 'angles') {
        const right = m.rel === 'eq' ? 'eq' : String(m.total);
        ok(await page.locator('.ae-fig svg').count() === 1, tag + ': the figure is drawn');
        ok(!new RegExp('x = ' + m.x + '\\b').test(await page.evaluate(() => document.querySelector('#session-card').textContent)), tag + ': x is not on the card');
        await page.click('.ae-rel .em-op[data-r="' + right + '"]');
        await tap(angleKey(m)); await page.click('#ae-check'); await page.waitForSelector('#ae-x');
        await shot('mid');
        await page.fill('#ae-x', String(m.x)); await page.fill('#ae-ang', String(m.angle)); await page.press('#ae-ang', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await shot('after');
        await show(); await page.waitForTimeout(400); b = await page.evaluate(() => correctCount);
        const w = await page.evaluate(() => wrongItems.length);
        await page.click('.ae-rel .em-op[data-r="' + right + '"]');
        await tap(angleKey(m)); await page.click('#ae-check'); await page.waitForSelector('#ae-x');
        await page.fill('#ae-x', String(m.x)); await page.fill('#ae-ang', String(m.x)); await page.press('#ae-ang', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), tag + ': giving x for the angle is a miss');
        ok(/put x back/i.test(await page.evaluate(() => document.getElementById('feedback-box').textContent)), tag + ': that slip is named');
      } else {
        ok(await page.locator('.se-graph svg').count() === 0, tag + ': no graph before the answer (it would give the month away)');
        for (let i = 0; i < 14; i++) { const cur = await page.evaluate(() => window._seState.try); if (cur === m.x) break; await page.click('.se-step[data-d="' + (cur < m.x ? 1 : -1) + '"]'); }
        await page.click('#se-same');
        await tap(planKey(m)); await page.click('#ae-check'); await page.waitForSelector('#se-save');
        await shot('mid');
        await page.click('.se-pick .em-op[data-p="' + m.cheaper + '"]'); await page.fill('#se-save', String(m.save)); await page.press('#se-save', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        ok(await page.locator('.se-graph svg').count() === 1, tag + ': the graph appears after');
        await page.waitForTimeout(900); await shot('after');
        await show(); await page.waitForTimeout(400); b = await page.evaluate(() => correctCount);
        await page.click('#se-same');
        ok(/costs less|cheaper|more than/i.test(await page.evaluate(() => document.getElementById('se-note').textContent)), tag + ': a month that is not equal says which costs less');
        for (let i = 0; i < 14; i++) { const cur = await page.evaluate(() => window._seState.try); if (cur === m.x) break; await page.click('.se-step[data-d="1"]'); }
        await page.click('#se-same');
        await tap(planKey(m)); await page.click('#ae-check'); await page.waitForSelector('#se-save');
        const w = await page.evaluate(() => wrongItems.length);
        await page.click('.se-pick .em-op[data-p="' + (1 - m.cheaper) + '"]'); await page.fill('#se-save', String(m.save)); await page.press('#se-save', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), tag + ': the wrong plan is a miss');
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 1, tag + ': no sideways scroll (' + over + ')');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ ANGLES EVEN FAILED' : 'EQ ANGLES EVEN OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ ANGLES EVEN FAILED'); process.exit(1); });
