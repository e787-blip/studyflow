// "Split the shape" and "Right triangle" (sf-eqreal.js + lesson.html), Dec 12.
// Pure rules in Node (every figure and triangle checked by arithmetic), then
// real maths sessions answered on the card at 320 and 1280, light and dark.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, M = global.window.SFMathGen;
ok(!!(R && R.split && R.pythag), 'sf-eqreal.js has split and pythag');
if (!(R && R.split && R.pythag)) { console.log('EQ SPLIT PYTH FAILED'); process.exit(1); }

// ── Split the shape: either cut gives the same area, the missing side is a subtraction ──
let bad = 0, seen = {};
for (let i = 0; i < 2000; i++) {
  const t = R.split('s' + i);
  if (!t) { bad++; continue; }
  seen[t.unit + t.what] = 1;
  const area = t.W * t.H - t.cw * t.ch;
  if (t.answer !== area || area <= 0 || area > 250) bad++;
  for (const c of ['v', 'h']) {
    const p = t.cuts[c].pieces;
    if (p[0].w * p[0].h + p[1].w * p[1].h !== area) { bad++; console.log('pieces', c, JSON.stringify(t)); }
    if (t.cuts[c].from[0] - t.cuts[c].from[1] !== t.cuts[c].missing) bad++;
  }
  if (t.tw + t.cw !== t.W || t.rh + t.ch !== t.H) bad++;
  const L = [t.W, t.H, t.tw, t.rh, t.cw, t.ch];
  if (new Set(L).size !== 6) bad++;
  if (R.splitSlip(t.perimeter, t) !== 'perimeter' || R.splitSlip(t.whole, t) !== 'whole' || R.splitSlip(area, t) !== '') bad++;
  if (!R.whySplit(t, 'v').includes(String(area)) || !R.whySplit(t, 'h').includes(String(area))) bad++;
}
ok(bad === 0, '2000 L-shapes: both cuts give the same area, the notch side is whole minus part, slips named (' + bad + ' bad)');
ok(Object.keys(seen).length === 4, 'four settings: ' + Object.keys(seen).join(', '));

// ── Right triangle: whole-number triples, the right working first, slips named ──
bad = 0; seen = {}; let legs = 0;
for (let i = 0; i < 2000; i++) {
  const t = R.pythag('p' + i);
  seen[t.id] = 1;
  if (t.H * t.H + t.V * t.V !== t.C * t.C) { bad++; console.log('not right', t.text); }
  if (t.answer !== { h: t.H, v: t.V, c: t.C }[t.ask] || t.answer <= 0 || t.answer !== Math.round(t.answer)) bad++;
  const o = t.opts[0], val = Math.sqrt(o.op === '+' ? o.x * o.x + o.y * o.y : o.x * o.x - o.y * o.y);
  if (Math.abs(val - t.answer) > 1e-9) bad++;
  const texts = t.opts.map(R.pythOptText);
  if (new Set(texts).size !== 4) { bad++; console.log('dup options', texts); }
  /* the story never prints the asked side */
  if (new RegExp('\\b' + t.answer + '\\b').test(t.text)) { bad++; console.log('leak', t.text); }
  if (R.pythSlip(t.squared, t) !== 'root') bad++;
  if (t.ask !== 'c') { legs++; if (R.pythSlip(Math.round(t.plus * 10) / 10, t) !== 'added') bad++; }
  if (R.pythSlip(t.answer, t) !== '') bad++;
  if (!R.whyPyth(t).includes(String(t.answer))) bad++;
}
ok(bad === 0, '2000 triangle stories: a real right triangle, the right working computes the key, no leak (' + bad + ' bad)');
ok(Object.keys(seen).length === 5 && legs > 900, 'five stories, many asking a shorter side (' + legs + ')');

// ── which days, and "The metric system" is not a systems day ──
const K = t => R.kindsFor(t).join();
ok(K('Area of composite figures') === 'split' && K('Composite shapes') === 'split' && K('Area of irregular figures') === 'split', 'composite-figure days: split (not Get it alone)');
ok(K('Measurement: area and perimeter') === 'alone', 'a plain area day keeps Get it alone');
ok(K('The Pythagorean theorem') === 'pythag' && K('Right triangles') === 'pythag' && K('Finding the hypotenuse') === 'pythag', 'Pythagoras days: pythag');
ok(K('Right triangle trigonometry') === 'trig' && K('Square roots and radicals') === 'root' && K('Triangles and angles') === 'angles', 'trig, radicals and angle days: no triangle story (a roots day has its own card, Dec 27)');
ok(M.topicFor('The metric system') !== 'systems' && M.topicFor('The solar system to scale') !== 'systems' && K('The metric system') === 'units', '"The metric system" is not a systems-of-equations day');
ok(M.topicFor('Systems of equations') === 'systems' && M.topicFor('Solve the system') === 'systems' && M.topicFor('Systems of linear inequalities') === 'systems', 'real systems titles still route to systems');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Area of composite figures', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'split').length === 2 && d.length === 20, 'two split cards on a composite day, still 20 equations');
d = day();
ok(R.assign(d, { title: 'The Pythagorean theorem', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'pythag').length === 2, 'two triangle cards on a Pythagoras day');
ok(R.assign(day(), { title: 'Area of composite figures', method: true }) === 0 && R.assign(day(), { title: 'The Pythagorean theorem', method: true }) === 0, 'the teacher\'s method: neither card');

{
  const app = require('fs').readFileSync(path.join(root, 'app.html'), 'utf8');
  const m = app.match(/sysDay = edits && edits\.mathTopic \? edits\.mathTopic === 'systems' : (\/system[^;]*?\.replace\(\/[^;]*?, ' '\)\))/);
  ok(!!m, 'app.html sysDay expression found');
  if (m) {
    const expr = m[1].replace(/\(String\(subject \|\| ''\) \+ ' ' \+ String\(allNotes\(\) \|\| ''\)\.substring\(0, 3000\)\)/, 'T');
    const f = new Function('T', 'return ' + expr);
    ok(f('Maths: The metric system') === false && f('Systems of equations') === true && f('Solve the system') === true, 'app.html sysDay: metric system is not a systems day, real systems titles are');
  }
}
// ── on a real session ──
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  for (const [title, kind] of [['Area of composite figures', 'split'], ['The Pythagorean theorem', 'pythag']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqsp' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x',
      equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, dark] of [[320, false], [1280, true]]) {
      const { page, browser, errors } = await h.open({ plan, day: 0, width, dark, mock: NONE });
      const info = await page.evaluate(() => {
        const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest);
        return { n: eq.length, real: eq.map(c => c.q.realKind || '-') };
      });
      const tag = width + (dark ? ' dark ' : ' ') + kind;
      if (kind === 'split' && width === 320) {
        const g = await page.evaluate(() => ({ metric: generatorsFor('the metric system').indexOf(genSystemEasy) >= 0, sys: generatorsFor('systems of equations').indexOf(genSystemEasy) >= 0 }));
        ok(!g.metric && g.sys, 'lesson generatorsFor: no systems filler on "the metric system", systems filler on "systems of equations"');
      }
      ok(info.real.filter(k => k === kind).length >= 1, tag + ': on a ' + title + ' day (' + info.real.join(' ') + ')');
      ok(info.n >= 18, tag + ': still at least 18 equations (' + info.n + ')');
      const show = () => page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind);
      await show(); await page.waitForTimeout(500);
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const txt = await page.evaluate(() => document.querySelector('#session-card').textContent + ' ' + Array.from(document.querySelectorAll('#session-card [aria-label]')).map(e => e.getAttribute('aria-label')).join(' '));
      const fig = await page.evaluate(() => { const f = document.querySelector('.sp-fig'); return f ? getComputedStyle(f).backgroundColor : ''; });
      ok(dark ? fig === 'rgb(20, 26, 42)' : /247|248|249/.test(fig), tag + ': the figure matches the page, light or dark (' + fig + ')');
      const small = await page.evaluate(() => Math.min(...Array.from(document.querySelectorAll('.sp-svg text')).map(t => t.getBoundingClientRect().height)));
      ok(small >= 9, tag + ': figure labels at least 9px tall on screen (' + small.toFixed(1) + ')');
      if (shots) await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-before.png', fullPage: true });
      let b = await page.evaluate(() => correctCount);
      if (kind === 'split') {
        ok(await page.evaluate(() => !!document.querySelector('.sp-card .sp-svg')), tag + ': the split card renders a figure');
        ok(!new RegExp('\\b' + m.answer + '\\b').test(txt) && !new RegExp('\\b' + m.cw + ' ' + m.unit).test(txt) && !new RegExp('\\b' + m.ch + ' ' + m.unit).test(txt), tag + ': neither the area nor the notch sides are on the card');
        await page.click('#sp-cuts .em-op[data-c="v"]');
        await page.waitForSelector('#sp-miss');
        ok(await page.evaluate(() => document.querySelectorAll('.sp-piece').length === 2), tag + ': the cut tints two pieces');
        await page.fill('#sp-miss', String(m.W)); await page.press('#sp-miss', 'Enter');
        ok(/already marked|whole side/i.test(await page.evaluate(() => document.getElementById('sp-note').textContent)), tag + ': typing the whole side is named');
        await page.fill('#sp-miss', String(m.cw)); await page.press('#sp-miss', 'Enter');
        await page.waitForSelector('#sp-aA');
        const p = m.cuts.v.pieces;
        await page.fill('#sp-aA', String(p[0].w * p[0].h)); await page.fill('#sp-aB', String(p[1].w * p[1].h));
        await page.fill('#sp-tot', String(m.answer));
        if (shots) await page.screenshot({ path: shots + '/split-' + width + (dark ? '-dark' : '') + '-mid.png', fullPage: true });
        await page.press('#sp-tot', 'Enter');
        ok(await page.evaluate(b => currentAnswered && correctCount === b, b), tag + ': right after one slip on the side is NOT full credit');
        await show(); await page.waitForTimeout(400);
        b = await page.evaluate(() => correctCount);
        await page.click('#sp-cuts .em-op[data-c="h"]');
        await page.fill('#sp-miss', String(m.ch)); await page.press('#sp-miss', 'Enter');
        await page.waitForSelector('#sp-aA');
        const q2 = m.cuts.h.pieces;
        await page.fill('#sp-aA', String(q2[0].w * q2[0].h)); await page.fill('#sp-aB', String(q2[1].w * q2[1].h));
        await page.fill('#sp-tot', String(m.answer)); await page.press('#sp-tot', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), tag + ': the other cut, all right first time, scores');
        if (shots) await page.screenshot({ path: shots + '/split-' + width + (dark ? '-dark' : '') + '-after.png', fullPage: true });
        await show(); await page.waitForTimeout(400);
        await page.click('#sp-cuts .em-op[data-c="v"]');
        await page.fill('#sp-miss', String(m.cw)); await page.press('#sp-miss', 'Enter');
        await page.waitForSelector('#sp-aA');
        await page.fill('#sp-aA', '1'); await page.fill('#sp-aB', '1'); await page.fill('#sp-tot', String(m.perimeter)); await page.press('#sp-tot', 'Enter');
        ok(/perimeter/i.test(await page.evaluate(() => document.getElementById('feedback-box').textContent)), tag + ': typing the perimeter is named');
      } else {
        ok(await page.evaluate(() => !!document.querySelector('.sp-card .sp-svg .pt-side')), tag + ': the triangle card renders a triangle');
        ok(!new RegExp('\\b' + m.answer + '\\b').test(txt), tag + ': the asked side is not on the card');
        await page.click('#pt-sides .em-op[data-k="c"]');
        await page.waitForSelector('.pt-eqo');
        ok(await page.evaluate(() => document.querySelectorAll('.pt-eqo').length === 4 && !!document.querySelector('.pt-side.is-on[data-k="c"]')), tag + ': four workings to pick from, the hypotenuse lit');
        await page.click('.pt-eqo[data-i="0"]');
        await page.waitForSelector('#pt-x');
        if (shots) await page.screenshot({ path: shots + '/pythag-' + width + (dark ? '-dark' : '') + '-mid.png', fullPage: true });
        await page.fill('#pt-x', String(m.answer)); await page.press('#pt-x', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), tag + ': hypotenuse, working and length right scores');
        if (shots) await page.screenshot({ path: shots + '/pythag-' + width + (dark ? '-dark' : '') + '-after.png', fullPage: true });
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        await page.click('#pt-sides .em-op[data-k="h"]');
        await page.click('.pt-eqo[data-i="3"]');
        await page.fill('#pt-x', String(m.squared)); await page.press('#pt-x', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), tag + ': a wrong pick is a miss');
        ok(/square root/i.test(await page.evaluate(() => document.getElementById('feedback-box').textContent)), tag + ': typing the side squared is named');
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 0, tag + ': no sideways scroll (' + over + ')');
      await show(); await page.waitForTimeout(400);
      const tutor = await page.evaluate(() => chatScene().question);
      ok(tutor.length > 30 && !/^Solve for x$/.test(tutor), tag + ': the tutor sees the story');
      const mm = await page.evaluate(() => SFEqReal.model(currentCard.q));
      ok(!new RegExp('\\b' + mm.answer + '\\b').test(tutor), tag + ': the tutor is not told the answer before it is given');
      const corr = await page.evaluate(() => correctAnswerText(currentCard.q));
      ok(corr.includes(String(mm.answer)), tag + ': the results list says the answer: ' + corr);
      ok(errors.length === 0, tag + ': no page errors ' + errors.join(' | '));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ SPLIT PYTH FAILED (' + fails + ')' : 'EQ SPLIT PYTH OK');
})().catch(e => { console.log('FAIL ' + e.stack); console.log('EQ SPLIT PYTH FAILED'); process.exit(1); });
