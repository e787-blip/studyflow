// "Read the plan" and "Slide the point" (sf-eqreal.js + lesson.html), Dec 19.
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.plan && R.sci), 'sf-eqreal.js has plan and sci');
if (!(R && R.plan && R.sci)) { console.log('EQ PLAN SCI FAILED'); process.exit(1); }

let bad = 0, made = 0; const pid = {}, ks = {};
for (let i = 0; i < 3000; i++) {
  const t = R.plan('p' + i); if (!t) continue; made++; pid[t.id] = 1; ks[t.k] = 1;
  if (t.W !== t.w * t.k || t.H !== t.h * t.k || t.answer !== t.W * t.H) bad++;
  const vals = [t.answer, t.w * t.h * t.k, t.w * t.h, 2 * (t.W + t.H)];
  if (new Set(vals).size !== vals.length) bad++;                          // a slip never looks like the answer
  if (R.planSlip('area', String(t.w * t.h * t.k), t) !== 'once' || R.planSlip('area', String(t.w * t.h), t) !== 'squares' || R.planSlip('area', String(2 * (t.W + t.H)), t) !== 'perim') bad++;
  if (!R.judgePlanSides(String(t.W), String(t.H), t).ok || !R.judgePlanSides(String(t.H), String(t.W), t).swap) bad++;
  if (R.judgePlanSides(String(t.w), String(t.h), t).slip !== 'squares') bad++;
  if (t.X !== t.a * t.k || t.Y !== t.b * t.k || !R.judgePlanDraw(t.a, t.b, t).ok || !R.judgePlanDraw(t.b, t.a, t).ok) bad++;
  if (R.judgePlanDraw(t.a + 1, t.b, t).ok) bad++;
  if (t.w + 1 > 7 || t.h > 3 || t.a > 6 || t.b > 3 || t.a === t.b) bad++;  // it all fits the grid that is drawn
  if (t.text.includes(String(t.answer)) || /undefined|NaN/.test(t.text + R.whyPlan(t))) bad++;
}
ok(bad === 0 && made === 3000, '3000 plans: sides, area and the thing to draw all follow the scale; "scaled once", "squares" and the perimeter are never the answer (' + bad + ' bad, ' + made + ' made)');
ok(Object.keys(pid).length === 4 && Object.keys(ks).length >= 3, 'four places and several scales');

bad = 0; const sid = {}; let big = 0, small = 0;
const big10 = e => BigInt('1' + '0'.repeat(e));
for (let i = 0; i < 3000; i++) {
  const t = R.sci('s' + i); sid[t.id + t.side] = 1;
  t.exp > 0 ? big++ : small++;
  // rebuild the long number from front and power with whole numbers only
  const m = t.front.replace('.', ''), dec = (t.front.split('.')[1] || '').length, sh = t.exp - dec;
  const plain = sh >= 0 ? m + '0'.repeat(sh) : '0.' + '0'.repeat(-sh - m.length) + m;
  if (plain !== t.plain || t.plain.replace('.', '') !== t.digits) bad++;
  const f = parseFloat(t.front); if (!(f >= 1 && f < 10)) bad++;
  if (R.sciFront(t, t.goal) !== t.front || R.sciFront(t, t.start) !== t.plain) bad++;
  if (Math.abs(t.goal - t.start) !== Math.abs(t.exp)) bad++;
  // big one = times x small one, exactly
  const L = t.big, S = t.small, ml = BigInt(Math.round(parseFloat(L.f) * 1000)), ms = BigInt(Math.round(parseFloat(S.f) * 1000)), d = L.e - S.e;
  if (d < 0 || ml * big10(d) * 10n !== ms * BigInt(Math.round(t.times * 10))) bad++;
  if (!R.judgePower(String(Math.abs(t.exp)), t.exp < 0, t).ok || R.judgePower(String(Math.abs(t.exp)), t.exp > 0, t).slip !== 'sign') bad++;
  if (!R.judgePower(String(t.exp), null, t).ok) bad++;                    // a typed minus is enough
  if (R.sciSlip(String(t.times), t) !== '') bad++;
  if (t.ten !== t.times && R.sciSlip(String(t.ten), t) !== 'ten') bad++;
  if (t.text.includes(t.front + ' ×') || /undefined|NaN/.test(t.text + t.ask + R.whySci(t))) bad++;
}
ok(bad === 0, '3000 sliding points: front x power rebuilds the number, and times x small = big, in whole-number arithmetic (' + bad + ' bad)');
ok(big > 600 && small > 600 && Object.keys(sid).length >= 12, 'very big AND very small numbers, at least 12 different cards (' + Object.keys(sid).length + ')');

const K = t => R.kindsFor(t);
['Scale drawings', 'Scale drawings and floor plans', 'Blueprints and scale factor', 'Scale Drawings: Finding Actual Lengths and Areas'].forEach(t => ok(K(t)[0] === 'plan', 'plan card first: ' + t + ' (' + K(t) + ')'));
['Dilations and scale factor', 'Similar triangles', 'Unit rates', 'Musical scales', 'Percent change', 'Temperature scales'].forEach(t => ok(!K(t).includes('plan'), 'no plan card: ' + t));
['Scientific notation', 'Very large and very small numbers', 'Operations with Scientific Notation', 'Powers of 10'].forEach(t => ok(K(t).includes('sci'), 'sci card: ' + t));
['Exponent rules', 'Standard form of a line', 'Solving exponential equations', 'Negative exponents'].forEach(t => ok(!K(t).includes('sci'), 'no sci card: ' + t));
// Titles the real model wrote (Dec 19). "Maps and Blueprints" used to be filled with 8x + 4x.
[['Using Scales on Maps and Blueprints', 'plan'], ['Math: scale drawings', 'plan'], ['Powers of 10 and Scientific Notation', 'sci']].forEach(([t, k]) => ok(K(t)[0] === k, 'a real title reaches its card: ' + t + ' (' + K(t) + ')'));
ok(global.window.SFMathGen.topicFor('Using Scales on Maps and Blueprints') === 'ratios' && global.window.SFMathGen.topicFor('Scale factor and area') !== 'quadratics' && global.window.SFMathGen.topicFor('Factoring quadratics') === 'quadratics', 'a maps and blueprints day is filled with ratio equations, not plain algebra');
ok(global.window.SFMathGen.topicFor('Dilations on the coordinate plane') !== 'ratios' && global.window.SFMathGen.topicFor('Scatter plots and scales') !== 'ratios', 'other "scale" days keep their own topic');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Scale drawings', 'plan'], ['Scientific notation', 'sci']]) {
  const d = day(); R.assign(d, { title, dayIndex: 1 });
  const nk = d.filter(c => c.q.realKind === kind).length; ok(nk >= 1 && nk <= 2 && d.length === 20, kind + ': a card on its day (' + nk + '), still 20 equations');
  const c = day(); ok(R.assign(c, { title, method: true }) === 0 || !c.some(x => x.q.realKind === kind), kind + ": the teacher's method: no card");
}
for (let k = 0; k < 40; k++) { const d = day(); R.assign(d, { title: 'Scientific notation', dayIndex: k }); const m = d.filter(c => c.q.realKind === 'sci').map(c => R.model(c.q).id); if (m.length === 2 && m[0] === m[1]) { ok(false, 'two sci cards on one day use the same pair'); break; } if (k === 39) ok(true, 'two sci cards on one day never use the same pair'); }

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  const only = process.env.SF_ONLY;
  for (const [title, kind] of [['Scale drawings', 'plan'], ['Scientific notation', 'sci']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqp' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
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
      const type = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(80); };
      const clear = id => page.evaluate(id => { const b = document.getElementById(id).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, id);
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      await show(kind === 'sci' ? 'eg0' : undefined);
      let m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const b = await page.evaluate(() => correctCount);
      await shot('1start');
      if (kind === 'plan') {
        const fig = await page.evaluate(() => { const r = document.getElementById('pl-room').getBoundingClientRect(), c = document.querySelector('.pl-svg').getBoundingClientRect(), s = c.width / 320; return { w: r.width / s, h: r.height / s, t: document.querySelector('.pl-svg').textContent }; });
        ok(Math.abs(fig.w / 30 - m.w) < 0.15 && Math.abs(fig.h / 30 - m.h) < 0.15, tag + ': the room drawn is ' + m.w + ' by ' + m.h + ' squares (' + fig.w / 30 + ',' + fig.h / 30 + ')');
        ok(!(await text('session-card')).includes(String(m.answer)), tag + ': the area is not on the card');
        await page.fill('#pl-w', String(m.W)); await page.press('#pl-w', 'Enter');
        ok(await page.evaluate(() => document.activeElement.id === 'pl-h'), tag + ': Enter goes to the next side');
        await type('pl-h', m.H); await shot('2area');
        ok(await clear('pl-go'), tag + ': the next Check is above the footer');
        await type('pl-box', m.answer);
        ok(await page.evaluate(() => document.querySelector('.pl-svg').classList.contains('pl-one')), tag + ': one square lights with its real size');
        await shot('3draw');
        ok(await clear('pl-go'), tag + ': the last Check is above the footer');
        const btn = await page.evaluate(() => { const r = document.querySelector('.pl-step button').getBoundingClientRect(); return Math.min(r.width, r.height); });
        ok(btn >= 44, tag + ': the plus and minus are big enough to tap (' + btn + ')');
        for (let i = 1; i < m.a; i++) await page.click('#pl-wp'); for (let i = 1; i < m.b; i++) await page.click('#pl-hp');
        const it = await page.evaluate(() => { const r = document.getElementById('pl-item'); return [r.getAttribute('width') / 30, r.getAttribute('height') / 30]; });
        ok(it[0] === m.a && it[1] === m.b, tag + ': the drawing grows with the buttons (' + it + ')');
        ok(await over() <= 1, tag + ': no sideways scroll');
        await page.click('#pl-go'); await page.waitForTimeout(100);
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(900); await shot('4after');
        await show();
        const w0 = await page.evaluate(() => wrongItems.length);
        await page.fill('#pl-w', String(m.w)); await type('pl-h', m.h);
        ok(/squares/i.test(await text('pl-note')), tag + ': typing the number of squares is named');
        await page.fill('#pl-w', String(m.W)); await type('pl-h', m.H);
        await type('pl-box', m.w * m.h * m.k);
        ok(/one direction/i.test(await text('pl-note')), tag + ': scaling the area once is named');
        await shot('5slip'); ok(await clear('pl-note'), tag + ': the hint is above the footer, not behind it');
        await type('pl-box', m.w * m.h * m.k);
        await page.click('#pl-go'); await page.click('#pl-go'); await page.waitForTimeout(100);
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w0), tag + ': scaling the area once is a miss');
        await page.waitForTimeout(600); await shot('6miss');
      } else {
        const f0 = await text('si-front');
        ok(f0.includes(m.plain), tag + ': the long number starts as written (' + f0 + ')');
        const dir = m.goal < m.start ? 'l' : 'r', n = Math.abs(m.exp);
        await page.click('#si-go'); ok(/between 1 and 10|at least 1/i.test(await text('si-note')), tag + ': a front that is not from 1 to 10 is named');
        for (let i = 0; i < n; i++) await page.click('#si-' + dir);
        ok(await text('si-front') === m.front && await page.locator('.si-svg .si-arc.on').count() === n, tag + ': ' + n + ' hops drawn, front ' + m.front);
        await shot('2slid');
        // dragging: press the dot and pull it one gap past, then back
        const bx = await page.evaluate(() => { const r = document.querySelector('.si-svg').getBoundingClientRect(), t = SFEqReal.model(currentCard.q), c = r.width / (t.digits.length * 28 + 24); return { y: r.top + 30 * c, g: t.digits.map ? 0 : c, l: r.left }; });
        const gx = p => bx.l + (12 + 28 * p) * bx.g;
        const past = m.goal + (dir === 'l' ? 1 : -1);
        await page.mouse.move(gx(m.goal), bx.y); await page.mouse.down(); await page.mouse.move(gx(past), bx.y, { steps: 4 }); await page.mouse.up();
        ok(await page.evaluate(() => _sciState.pos) === past, tag + ': the point can be dragged');
        await page.click('#si-' + dir);
        await page.click('#si-go'); await page.waitForTimeout(150); await shot('3power');
        ok(await page.locator('#si-pow').count() === 1 && await clear('si-go'), tag + ': the power box opens above the footer');
        await page.fill('#si-pow', String(n)); await page.click('#si-go');
        ok(/positive or negative/i.test(await text('si-note')), tag + ': it asks for the sign first');
        await page.click(m.exp < 0 ? '#si-neg' : '#si-pos'); await page.click('#si-go'); await page.waitForTimeout(150); await shot('4times');
        ok(await page.locator('#si-box').count() === 1 && await clear('si-go'), tag + ': then how many times as big, above the footer');
        ok(await over() <= 1, tag + ': no sideways scroll');
        await type('si-box', m.times);
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': right scores (moving the point about is never a miss)');
        await page.waitForTimeout(900); await shot('5after');
        for (const seed of ['eg1', 'eg2']) {
          await show(seed); m = await page.evaluate(() => SFEqReal.model(currentCard.q));
          const d2 = m.goal < m.start ? 'l' : 'r', n2 = Math.abs(m.exp), w0 = await page.evaluate(() => wrongItems.length);
          for (let i = 0; i < n2; i++) await page.click('#si-' + d2);
          await page.click('#si-go'); await page.waitForTimeout(100);
          await page.click(m.exp < 0 ? '#si-pos' : '#si-neg'); await type('si-pow', n2);
          ok(/smaller than 1|bigger than 10/i.test(await text('si-note')), tag + ' ' + seed + ': the wrong sign is named');
          await page.click(m.exp < 0 ? '#si-neg' : '#si-pos'); await type('si-pow', n2);
          if (m.ten !== m.times) { await type('si-box', m.ten); ok(/front numbers/i.test(await text('si-note')), tag + ' ' + seed + ': subtracting the powers only is named'); await shot('6slip-' + seed); }
          else await type('si-box', m.times + 1);
          await type('si-box', m.times + 1); await page.waitForTimeout(100);
          ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w0), tag + ' ' + seed + ': a wrong number of times is a miss');
        }
      }
      ok((await text('feedback-box')).length > 40, tag + ': the miss is explained');
      const walk = await page.evaluate(k => {
        const t = SFEqReal.model({ realKind: k, realSeed: 'x4' });
        const q = { type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: 'x4', explanation: k === 'plan' ? SFEqReal.whyPlan(t) : SFEqReal.whySci(t) };
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': the walkthrough is sentences, the results line has the answer (' + walk.right + ')');
      ok(await over() <= 1, tag + ': no sideways scroll at the end');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ PLAN SCI FAILED' : 'EQ PLAN SCI OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ PLAN SCI FAILED'); process.exit(1); });
