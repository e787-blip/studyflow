// "Shadow height" and "Draw the line" (sf-eqreal.js + lesson.html), Dec 23.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, K = R.kindsFor;
ok(!!(R && R.shadow && R.draw), 'sf-eqreal.js has shadow and draw');
if (!(R && R.shadow && R.draw)) { console.log('EQ SHADOW DRAW FAILED'); process.exit(1); }

// shadows: rebuilt from the story's own numbers
let bad = [], ids = {}, asks = {};
for (let i = 0; i < 3000; i++) {
  const t = R.shadow('s' + i); if (!t) { bad.push('null ' + i); continue; }
  ids[t.id] = 1; asks[t.ask] = 1;
  const { h, s, H, S } = t;                       // small height, small shadow, big height, big shadow
  if (Math.abs(H / S - h / s) > 1e-9) bad.push('not similar ' + i);
  if (h === s || H === S) bad.push('square ' + i);
  const want = t.ask === 'height' ? H : S, given = t.ask === 'height' ? S : H;
  if (t.answer !== want) bad.push('answer ' + i);
  const nums = (t.text.match(/\d+(\.\d+)?/g) || []).map(Number);
  if (!(nums.includes(h) && nums.includes(s) && nums.includes(given))) bad.push('story numbers ' + i + ' ' + t.text);
  if (nums.includes(want)) bad.push('answer in the story ' + i + ' ' + t.text);
  if ([want, given, h, s].some(v => Math.round(v * 2) !== v * 2)) bad.push('not a half ' + i);
  const add = t.ask === 'height' ? h + (S - s) : s + (H - h), flip = t.ask === 'height' ? S * s / h : H * h / s;
  if (Math.abs(add - want) < 1e-9 || Math.abs(flip - want) < 1e-9) bad.push('slip equals answer ' + i);
  if (R.shadowSlip(String(add), t) !== 'add') bad.push('add slip ' + i);
  if (Math.abs(flip - add) > 1e-9 && R.shadowSlip(String(flip), t) !== 'flip') bad.push('flip slip ' + i);
  if (R.shadowSlip(String(want), t) !== '') bad.push('right answer named a slip ' + i);
  if (t.pick !== (t.ask === 'height' ? 'h' : 's')) bad.push('pick ' + i);
  if (/undefined|NaN/.test(t.text + R.whyShadow(t))) bad.push('text ' + i);
  if (/÷|times|multipl|cross/i.test(R.whyShadow(t))) bad.push('teaches a method ' + i);
}
ok(!bad.length, '3000 shadow stories: similar, halves only, answer never printed, slips never right ' + bad.slice(0, 4));
ok(Object.keys(ids).length >= 6 && asks.height && asks.shadow, 'six or more stories, both unknowns (' + Object.keys(ids) + ')');

// lines: every point the learner can tap, checked against the rule
bad = []; ids = {}; let falls = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.draw('d' + i); if (!t) { bad.push('null ' + i); continue; }
  ids[t.id] = 1; if (t.m < 0) falls++;
  const u = t.u, onGrid = v => Math.abs(v / u - Math.round(v / u)) < 1e-9;
  let fit = 0;
  for (let x = 0; x <= 8; x++) for (let k = 0; k <= 10; k++) {
    const y = k * u, right = y === t.b + t.m * x;
    if (R.judgePoint(x, y, t) !== right) bad.push('judge ' + i);
    if (right) { fit++; if (R.pointSlip(x, y, t)) bad.push('right point named ' + i); }
  }
  if (fit < 4) bad.push('too few points ' + i + ' ' + fit);
  if (!onGrid(t.b) || !onGrid(t.m) || t.b <= 0) bad.push('grid ' + i);
  if (t.T !== t.b + t.m * t.answer || t.answer < 3 || t.answer > 8 || !Number.isInteger(t.answer) || t.T < 0 || t.T > 10 * u) bad.push('target ' + i);
  const x = [1, 2].find(v => t.m * v >= 0 && t.m * v <= 10 * u && t.m * v !== t.b + t.m * v);
  if (t.m > 0 && R.pointSlip(x, t.m * x, t) !== 'nostart') bad.push('no start slip ' + i);
  if (R.lineSlip(String(t.answer), t) !== '') bad.push('right x named ' + i);
  if (t.m > 0 && t.T / t.m !== t.answer && R.lineSlip(String(t.T / t.m), t) !== 'nostart') bad.push('x slip ' + i);
  if (new RegExp('(^|\\D)' + t.answer + ' ' + t.xn.toLowerCase()).test(t.text + ' ' + t.ask)) bad.push('answer printed ' + i);
  if (/undefined|NaN/.test(t.text + t.ask + R.whyDraw(t))) bad.push('text ' + i);
}
ok(!bad.length, '3000 graphs: every grid point judged by the rule, at least four fit, target on the grid ' + bad.slice(0, 4));
ok(Object.keys(ids).length >= 6 && falls > 300 && falls < 1800, 'six or more stories, some fall (' + falls + ')');

for (const t of ['Similar Triangles', 'Indirect Measurement', 'Indirect Measurement with Similar Figures', 'Using similar triangles to find heights', 'Shadow reckoning']) ok(K(t).includes('shadow'), 'gets Shadow height: ' + t + ' (' + K(t) + ')');
for (const t of ['Proving triangles similar', 'Similarity proofs: AA criterion', 'Dilations and similarity', 'Trigonometry in right triangles', 'Congruent triangles', 'Area of triangles']) ok(!K(t).includes('shadow'), 'no Shadow height: ' + t + ' (' + K(t) + ')');
for (const t of ['Graphing Linear Equations', 'Slope-Intercept Form', 'Graphing lines', 'Graphing linear functions', 'Graphing y = mx + b']) ok(K(t).includes('draw'), 'gets Draw the line: ' + t + ' (' + K(t) + ')');
for (const t of ['Graphing linear inequalities', 'Systems by graphing', 'Graphing quadratics', 'Graphing lines from standard form', 'Exponential graphs', 'Graphing absolute value functions', 'Slope', 'Percent discounts', 'Bar graphs and line graphs']) ok(!K(t).includes('draw'), 'no Draw the line: ' + t + ' (' + K(t) + ')');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Similar Triangles', 'shadow'], ['Graphing Linear Equations', 'draw']]) {
  for (const method of [false, true]) {
    const d = day(); R.assign(d, { title, dayIndex: 1, method });
    const c = d.filter(x => x.q.realKind === kind).length;
    ok(c >= 1 && c <= 2 && d.length === 20, kind + ': ' + c + ' on its day' + (method ? " with the teacher's method (numbers only)" : ''));
  }
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ SHADOW DRAW FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }
const seedFor = (kind, pred) => { for (let i = 0; i < 800; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY;
  for (const [title, kind] of [['Similar Triangles', 'shadow'], ['Graphing Linear Equations', 'draw']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqd' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, height, dark, touch, reduced] of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) {
      const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: NONE });
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      const tag = width + (dark ? ' dark ' : reduced ? ' reduced ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = async seed => { await page.evaluate(([k, seed]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; cardIndex = i; showNextCard(); }, [kind, seed]); await page.waitForTimeout(500); };
      const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(650); await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-' + n + '.png' }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const clear = id => page.evaluate(id => { const b = document.getElementById(id).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1; }, id);
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const small = () => page.evaluate(() => [...document.querySelectorAll('.sp-fig svg text')].map(x => parseFloat(getComputedStyle(x).fontSize) * x.getScreenCTM().a).filter(v => v < 9.5));
      const overlap = sel => page.evaluate(sel => { const svg = document.querySelector(sel).getBoundingClientRect(), b = [...document.querySelectorAll(sel + ' text')].map(x => [x.getBoundingClientRect(), x.textContent]); const hit = []; for (let i = 0; i < b.length; i++) { const r = b[i][0]; if (r.left < svg.left - 1 || r.right > svg.right + 1) hit.push('off ' + b[i][1]); for (let j = i + 1; j < b.length; j++) { const q = b[j][0]; if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 2 && q.top < r.bottom - 2) hit.push(b[i][1] + '|' + b[j][1]); } } return hit; }, sel);
      const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(120); };
      let b;
      if (kind === 'shadow') {
        const s1 = seedFor('shadow', t => t.ask === 'height' && t.id === 'school'), s2 = seedFor('shadow', t => t.ask === 'shadow');
        await show(s1); let t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        const sc = await text('session-card');
        ok(!new RegExp('(^|\\D)' + t.answer + '\\sm').test(sc), tag + ': the answer is not on the card');
        ok((await small()).length === 0, tag + ': picture words are readable ' + await small());
        ok((await overlap('.sd-svg')).length === 0, tag + ': no label touches another ' + await overlap('.sd-svg')); await shot('1start');
        ok(await page.locator('.sd-opts .em-op').count() === 3 && await page.locator('#sd-box').count() === 0, tag + ': first the matching side, no box yet');
        await page.click('.sd-opts .em-op[data-k="s"]'); await page.waitForTimeout(1100);
        ok(/matches the/.test(await text('sd-note')) && await page.locator('.sd-side.is-on[data-s="h"]').count() === 2, tag + ': a wrong side is corrected and both heights light'); await shot('2side');
        ok(await page.locator('#sd-box').count() === 1 && await clear('sd-go'), tag + ': then the box, Check above the footer');
        await put('sd-box', t.h + (t.S - t.s)); ok(/TIMES, not by plus/.test(await text('sd-note')) && !(await score())[0], tag + ': adding the difference is named, one more try'); await shot('3add');
        await put('sd-box', t.answer); await page.waitForTimeout(300);
        let st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': a wrong side is a miss even when the height is right'); await shot('4after');
        await show(s2); t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        await page.locator('.sd-svg .sd-hit[data-s], .sd-svg .sd-hit').first().dispatchEvent('click'); await page.waitForTimeout(100);
        const picked = await page.evaluate(() => window._sdState.step);
        ok(picked === 1, tag + ': tapping the side in the picture counts too'); await page.waitForTimeout(1000);
        await show(s2); b = await score();
        await page.click('.sd-opts .em-op[data-k="' + t.pick + '"]'); await page.waitForTimeout(600);
        await put('sd-box', t.answer); await page.waitForTimeout(300);
        st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': all right scores');
      }
      if (kind === 'draw') {
        const s1 = seedFor('draw', t => t.id === 'gym'), s2 = seedFor('draw', t => t.m < 0);
        const press = async (x, y, t) => { const p = await page.evaluate(([x, y, u]) => { const s = document.getElementById('ln-svg'), p = s.createSVGPoint(); p.x = 46 + x * 32; p.y = 264 - y / u * 23; const q = p.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y, t.u]); if (touch) await page.touchscreen.tap(p[0], p[1]); else await page.mouse.click(p[0], p[1]); await page.waitForTimeout(80); };
        const place = async (x, y, t) => { await page.evaluate(() => document.getElementById('ln-svg').scrollIntoView({ block: 'center' })); await press(x, y, t); await page.click('#ln-place'); await page.waitForTimeout(120); };
        await show(s1); let t = await page.evaluate(() => SFEqReal.model(currentCard.q));
        await place(1, t.b, t); ok(/not at 1 visit/.test(await text('ln-note')) && await page.locator('.ln-pt.is-bad').count() === 1 && !(await score())[0], tag + ': the start plotted at 1, as a first try, is named');
        await show(s1); b = await score();
        ok((await small()).length === 0, tag + ': grid words are readable ' + await small());
        ok((await overlap('.ln-svg')).length === 0, tag + ': no label touches another ' + await overlap('.ln-svg'));
        ok(await page.locator('#ln-place').isDisabled(), tag + ': nothing to place yet'); await shot('1start');
        await page.evaluate(() => document.getElementById('ln-svg').scrollIntoView({ block: 'center' }));
        await press(3, 0 + t.m * 3, t); ok((await text('ln-read')).includes(String(t.m * 3)) && await page.locator('.ln-pt').count() === 0, tag + ': a tap shows where you are, and places nothing'); await shot('2cursor');
        await page.click('#ln-place'); await page.waitForTimeout(150);
        ok(/starts from 0/.test(await text('ln-note')) && !(await score())[0], tag + ': leaving out the start is named'); await shot('3slip');
        await show(s1); b = await score();
        await place(0, t.b, t); ok(await page.locator('.ln-pt').count() === 1, tag + ': the first point is placed');
        await place(0, t.b, t); ok(/already have a point/.test(await text('ln-note')), tag + ': the same number twice is refused');
        await place(2, t.b + 2 * t.m, t); await page.waitForTimeout(600);
        ok(await page.locator('.ln-line').count() === 1 && await page.locator('.ln-target').count() === 1 && await page.locator('#ln-box').count() === 1, tag + ': two points draw the line and the target');
        ok(await clear('ln-go'), tag + ': Check is above the footer'); await shot('4line');
        const onLine = await page.evaluate(() => { const l = document.querySelector('.ln-line'), pts = [...document.querySelectorAll('.ln-pt')]; const x1 = +l.getAttribute('x1'), y1 = +l.getAttribute('y1'), x2 = +l.getAttribute('x2'), y2 = +l.getAttribute('y2'); return pts.every(p => Math.abs((y2 - y1) / (x2 - x1) * (+p.getAttribute('cx') - x1) + y1 - +p.getAttribute('cy')) < .5); });
        ok(onLine, tag + ': the line goes through both points');
        await put('ln-box', t.T); ok(/how many|amount/.test(await text('ln-note')) && !(await score())[0], tag + ': typing the amount is named');
        await put('ln-box', t.answer); await page.waitForTimeout(400);
        let st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': slips fixed on their retry still score'); await shot('5after');
        ok(await page.locator('.ln-hit').count() === 1, tag + ': the crossing point is marked');
        await show(s2); t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        /* keyboard only */
        await page.focus('#ln-svg'); await page.keyboard.press('ArrowUp'); for (let i = 0; i < 20; i++) await page.keyboard.press(i < 10 ? 'ArrowUp' : 'ArrowDown');
        const c = await page.evaluate(() => window._lnState.cur); ok(c && c.x === 0 && c.y === 0, tag + ': arrow keys move the point, and stay on the grid');
        for (let i = 0; i < t.b / t.u; i++) await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Enter'); await page.waitForTimeout(150);
        ok(await page.locator('.ln-pt').count() === 1, tag + ': Enter places it and does not skip the card');
        await place(1, 10 * t.u, t); await place(1, 10 * t.u, t); await page.waitForTimeout(600);
        ok(await page.locator('.ln-pt.is-given').count() === 1 && await page.locator('#ln-box').count() === 1, tag + ': two misses put the point there for you');
        await put('ln-box', t.answer); await page.waitForTimeout(400);
        st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': a missed point is a miss'); await shot('6miss');
      }
      ok((await text('feedback-box')).length > 40, tag + ': it is explained');
      const walk = await page.evaluate(k => {
        const t = SFEqReal.model({ realKind: k, realSeed: 'x4' });
        const q = { type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: 'x4', explanation: k === 'shadow' ? SFEqReal.whyShadow(t) : SFEqReal.whyDraw(t) };
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(await over() <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ SHADOW DRAW FAILED' : 'EQ SHADOW DRAW OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ SHADOW DRAW FAILED'); process.exit(1); });
