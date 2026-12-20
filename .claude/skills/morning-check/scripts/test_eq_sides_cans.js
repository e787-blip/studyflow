// "Find the sides" and "Two cans" (sf-eqreal.js + lesson.html), Dec 20.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, K = R.kindsFor;
ok(!!(R && R.sides && R.cans), 'sf-eqreal.js has sides and cans');
if (!(R && R.sides && R.cans)) { console.log('EQ SIDES CANS FAILED'); process.exit(1); }

// Every story is solved again here by trying every whole number, not by trusting the key.
let bad = [], ids = {}, n = 0, starts = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.sides('s' + i); if (!t) { bad.push('null ' + i); continue; } n++; ids[t.id] = 1;
  const roots = []; for (let w = -60; w <= 60; w++) if (w * w + t.k * w - t.A === 0) roots.push(w);
  if (roots.length !== 2 || roots[0] !== -t.p || roots[1] !== t.w || t.w <= 0 || t.len !== t.w + t.k) bad.push('roots ' + i);
  if (t.pairs.some(x => x[0] * x[1] !== -t.A)) bad.push('pair product ' + i);
  if (t.pairs.filter(x => x[0] + x[1] === t.k).length !== 1) bad.push('one pair ' + i);
  if (!t.pairs.some(x => x[0] + x[1] === -t.k)) bad.push('flipped pair missing ' + i);
  if (t.pairs.length < 6 || new Set(t.pairs.map(String)).size !== t.pairs.length) bad.push('pairs ' + i);
  if (t.pairs[t.start][0] + t.pairs[t.start][1] === t.k) starts++;
  if (t.eqs.filter(o => o.id === 'ok').length !== 1 || new Set(t.eqs.map(o => o.txt)).size !== 3) bad.push('eqs ' + i);
  if (t.zeros.filter(o => o.id === 'ok').length !== 1 || new Set(t.zeros.map(o => o.txt)).size !== 3) bad.push('zeros ' + i);
  if (t.text.includes(' ' + t.w + ' ') || /undefined|NaN/.test(t.text + R.whySides(t))) bad.push('text ' + i);
  if (!R.judgeSides(String(t.w), String(t.len), t).ok || !R.judgeSides(String(t.len), String(t.w), t).swap) bad.push('judge ' + i);
  if (R.judgeSides('-' + t.w, String(t.len), t).ok || R.judgeSides('-' + t.p, String(t.len), t).slip !== 'neg') bad.push('minus sign ignored ' + i);
  if (R.judgeSides(String(t.w), String(t.w), t).ok || R.judgeSides(String(t.w), String(t.w), t).slip !== 'len') bad.push('len slip ' + i);
}
ok(n === 3000 && !bad.length, '3000 stories: two roots, one pair that works, every key plugged back in ' + bad.slice(0, 4));
ok(Object.keys(ids).length >= 5 && starts === 0, 'five places, and the dial never opens on the answer (' + Object.keys(ids) + ', ' + starts + ')');

bad = []; ids = {}; let wide = 0, m = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.cans('c' + i); if (!t) { bad.push('null ' + i); continue; } m++; ids[t.id] = 1; if (t.more === 1) wide++;
  const V = t.c.map(c => (c.d / 2) * (c.d / 2) * c.h);
  if (V[0] !== t.V[0] || V[1] !== t.V[1] || V[0] === V[1] || t.more !== (V[1] > V[0] ? 1 : 0) || t.diff !== Math.abs(V[0] - V[1])) bad.push('V ' + i);
  if (!(t.c[0].h > t.c[1].h && t.c[0].d < t.c[1].d)) bad.push('tall then wide ' + i);
  for (const j of [0, 1]) {
    const c = t.c[j], s = [V[j], c.d * c.d * c.h, c.r * c.h, 2 * c.r * c.h];
    if (new Set(s).size !== 4) bad.push('slips look alike ' + i);
    if (R.canSlip(j, String(s[1]), t) !== 'diam' || R.canSlip(j, String(s[2]), t) !== 'nosq' || R.canSlip(j, String(s[3]), t) !== 'double' || R.canSlip(j, String(V[j]), t) !== '') bad.push('slip ' + i);
  }
  const a = t.diff * 3.14, b = t.diff * Math.PI;
  for (const x of [a, b, Math.round(a), Math.round(b), Math.round(a * 10) / 10]) if (!R.judgeCanDiff(String(x), t).ok) bad.push('pi ' + x + ' of ' + i);
  if (R.judgeCanDiff(String(t.diff), t).ok || R.judgeCanDiff(String(t.diff), t).slip !== 'nopi' || R.judgeCanDiff(String(a + 4 + b - a), t).ok) bad.push('diff ' + i);
  if (/undefined|NaN/.test(t.text + R.whyCans(t)) || t.text.includes(String(t.diff) + ' ')) bad.push('text ' + i);
}
ok(m === 3000 && !bad.length, '3000 pairs of cans worked out again ' + bad.slice(0, 4));
ok(wide / m > .5 && wide / m < .8 && Object.keys(ids).length >= 4, 'the wide one wins often but not always (' + Math.round(wide / m * 100) + '%), ' + Object.keys(ids));

for (const t of ['Factoring quadratics', 'Solving Quadratic Equations by Factoring', 'Factoring Trinomials', 'Quadratic word problems', 'The Zero Product Property', 'Factoring Trinomials of the Form x² + bx + c', 'Solving Quadratics and Word Problems', 'Factoring Trinomials with Leading Coefficient One']) ok(K(t)[0] === 'sides', 'gets Find the sides: ' + t + ' (' + K(t) + ')');
for (const t of ['The quadratic formula', 'Completing the square', 'Graphing parabolas in vertex form', 'Factors and multiples', 'Quadratic inequalities', 'Greatest common factor', 'Scale factor', 'Adding polynomials', 'Systems of linear and quadratic equations', 'Factoring the difference of squares', 'Quadratic functions and their graphs', 'Factoring Trinomials When a is Not One', 'Factoring ax² + bx + c', 'Introduction to Multiplying Binomials Using FOIL Method']) ok(!K(t).includes('sides'), 'does not: ' + t + ' (' + K(t) + ')');
for (const t of ['Volume of cylinders', 'Volume of Cylinders, Cones, and Spheres', 'Cylinders', 'Cylinder Volume Fundamentals']) ok(K(t)[0] === 'cans', 'gets Two cans: ' + t + ' (' + K(t) + ')');
for (const t of ['Surface area of cylinders', 'Volume of cones', 'Volume of rectangular prisms', 'Circles: Circumference and Area', 'Cone Volume and Relationships to Cylinders']) ok(!K(t).includes('cans'), 'does not: ' + t + ' (' + K(t) + ')');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Factoring quadratics', 'sides'], ['Volume of cylinders', 'cans']]) {
  const d = day(); R.assign(d, { title, dayIndex: 1 });
  const c = d.filter(x => x.q.realKind === kind).length; ok(c >= 1 && c <= 2 && d.length === 20, kind + ': ' + c + ' on its day, still 20 equations');
  const e = day(); R.assign(e, { title, method: true }); ok(!e.some(x => x.q.realKind === kind), kind + ": the teacher's method: no card");
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ SIDES CANS FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY;
  for (const [title, kind] of [['Factoring quadratics', 'sides'], ['Volume of cylinders', 'cans']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqs' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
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
      const clear = id => page.evaluate(id => { const b = document.getElementById(id).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, id);
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const small = () => page.evaluate(() => [...document.querySelectorAll('.sp-fig svg text')].map(x => parseFloat(getComputedStyle(x).fontSize) * x.getScreenCTM().a).filter(v => v < 11).length);
      await show('eg0');
      let t = await page.evaluate(() => SFEqReal.model(currentCard.q)), b = await score();
      if (kind === 'sides') {
        const tap = (list, id) => page.click('#qs-in .em-op >> nth=' + list.findIndex(o => o.id === id));
        const dial = async (x) => { for (let i = 0; i < t.pairs.length; i++) { if (await page.evaluate(() => { const p = _qsState.t.pairs[_qsState.i]; return p[0] + p[1]; }) === x) return true; await page.click('#qs-dial button >> nth=1'); } return false; };
        const sc = await text('session-card');
        ok(!new RegExp('\\b' + t.w + ' ' + t.unit).test(sc) && !sc.includes(t.len + ' ' + t.unit), tag + ': the sides are not on the card');
        ok(await small() === 0, tag + ': words in the picture are 11px or more'); await shot('1start');
        await tap(t.eqs, 'ok'); await shot('2zero');
        ok(await page.evaluate(() => !!document.activeElement.closest('#qs-in')), tag + ': focus moves to the new choices'); await tap(t.zeros, 'ok'); await page.waitForTimeout(80);
        ok(await page.locator('.qs-mid').count() === 2 && await small() === 0, tag + ': the area box is drawn, big enough to read');
        ok(await clear('qs-go'), tag + ': Check is above the footer');
        ok(!/add to -?−?\d+ ?\./.test(await text('qs-pair')) , tag + ': the dial does not do the adding');
        await dial(t.k); await shot('3dial');
        const cells = await page.evaluate(() => [...document.querySelectorAll('.qs-cell + text')].map(x => x.textContent));
        ok(cells.join() === [t.v + '²', t.p + t.v, '−' + t.w + t.v, '−' + t.A].join(), tag + ': the box holds the pair (' + cells + ')');
        await page.focus('#qs-dial button'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
        ok(await page.evaluate(() => _qsState.t.pairs[_qsState.i][0] + _qsState.t.pairs[_qsState.i][1]) === t.k, tag + ': arrow keys turn the dial');
        await page.click('#qs-go'); await page.waitForTimeout(80);
        ok(await clear('qs-go'), tag + ': the zeros fit above the footer'); await shot('4zeros');
        await page.click('#qs-go'); ok(/each bracket/.test(await text('qs-note')), tag + ': an empty pick asks, it is not a miss');
        await page.click('.qs-zero[data-r="0"] .em-op >> nth=0'); await page.click('.qs-zero[data-r="1"] .em-op >> nth=1'); await page.click('#qs-go'); await page.waitForTimeout(80);
        ok(await clear('qs-go'), tag + ': the sides fit above the footer'); await shot('5sides');
        await page.fill('#qs-w', String(t.len)); await page.fill('#qs-l', String(t.w)); await page.click('#qs-go');
        ok(/way round/.test(await text('qs-note')) && !(await score())[0], tag + ': swapped sides are a nudge, not a miss');
        await page.fill('#qs-w', String(t.w)); await page.press('#qs-w', 'Enter');
        ok(await page.evaluate(() => document.activeElement.id) === 'qs-l', tag + ': Enter goes to the next side');
        await page.fill('#qs-l', String(t.len)); await page.press('#qs-l', 'Enter'); await page.waitForTimeout(100);
        let s = await score(); ok(s[0] && s[1] === b[1] + 1, tag + ': all right scores'); await page.waitForTimeout(900); await shot('6after');
        await show('eg3'); t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        await tap(t.eqs, 'perim'); ok(/distance around/.test(await text('qs-note')), tag + ': the perimeter slip is named');
        ok(await clear('qs-note'), tag + ': that hint is not behind the footer');
        await tap(t.zeros, 'plus'); ok(/minus/.test(await text('qs-note')), tag + ': the sign slip is named');
        await dial(-t.k); await page.click('#qs-go'); ok(/Swap the signs/.test(await text('qs-note')) && await clear('qs-note'), tag + ': flipped signs are named'); await shot('7slip');
        await page.click('#qs-go'); await page.click('.qs-zero[data-r="0"] .em-op >> nth=1'); await page.click('.qs-zero[data-r="1"] .em-op >> nth=1'); await page.click('#qs-go');
        ok(/not 0/.test(await text('qs-note')), tag + ': a zero with the bracket’s own sign is put back in');
        await page.click('#qs-go'); await page.fill('#qs-w', '-' + t.p); await page.fill('#qs-l', '-' + t.w); await page.click('#qs-go');
        ok(/negative/.test(await text('qs-note')), tag + ': a negative side is named');
        await page.fill('#qs-w', String(t.w)); await page.fill('#qs-l', String(t.len)); await page.click('#qs-go'); await page.waitForTimeout(100);
        s = await score(); ok(s[0] && s[2] === b[2] + 1 && s[1] === b[1], tag + ': a wrong equation is a miss even when the sides end up right'); await page.waitForTimeout(700); await shot('8miss');
      }
      if (kind === 'cans') {
        const pair = async (id, a, b) => { await page.fill('#' + id + '0', String(a)); await page.press('#' + id + '0', 'Enter'); await page.fill('#' + id + '1', String(b)); await page.press('#' + id + '1', 'Enter'); await page.waitForTimeout(80); };
        const boxes = await page.evaluate(() => [...document.querySelectorAll('.cn-text, .cn-svg text')].filter(x => x.textContent).map(x => x.getBoundingClientRect()).map(r => [r.left, r.top, r.right, r.bottom]));
        let hit = 0; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], c = boxes[j]; if (a[0] < c[2] && c[0] < a[2] && a[1] < c[3] && c[1] < a[3]) hit++; }
        const fig = await page.evaluate(() => { const r = document.querySelector('.cn-svg').getBoundingClientRect(), t = [...document.querySelectorAll('.cn-svg text')].map(x => x.getBoundingClientRect()); return t.every(b => b.left >= r.left - 1 && b.right <= r.right + 1); });
        ok(hit === 0 && fig, tag + ': no labels touch and none hang off the picture');
        ok(await small() === 0, tag + ': words in the picture are 11px or more');
        const bodies = await page.evaluate(() => [...document.querySelectorAll('.cn-body')].map(r => [r.getAttribute('width') / 2, +r.getAttribute('height')]));
        ok(Math.abs(bodies[0][0] / bodies[1][0] - t.c[0].r / t.c[1].r) < .01 && Math.abs(bodies[0][1] / bodies[1][1] - t.c[0].h / t.c[1].h) < .01 && Math.abs(bodies[0][0] / bodies[0][1] - t.c[0].r / t.c[0].h) < .01, tag + ': the cans are drawn to scale');
        ok(!(await text('session-card')).includes(t.V[0] + 'π'), tag + ': no volume on the card before the work'); await shot('1start');
        if (width === 1280) { await page.emulateMedia({ reducedMotion: 'reduce' }); ok(await page.evaluate(() => getComputedStyle(document.querySelector('.cn-fill')).transitionProperty) === 'opacity', tag + ': reduced motion: the cans fill without moving'); }
        await page.click('#cn-in .em-op >> nth=2'); ok(!(await score())[0], tag + ': the guess is not graded'); await shot('2radius');
        await pair('cn-r', t.c[0].d, t.c[1].r); ok(/half/.test(await text('cn-note')), tag + ': the diameter for the radius is named');
        await pair('cn-r', t.c[0].r, t.c[1].r); ok(await clear('cn-go'), tag + ': the volume Check is above the footer'); await shot('3volume');
        await pair('cn-v', t.c[0].r * t.c[0].h, t.V[1]); ok(/twice/.test(await text('cn-note')), tag + ': not squaring is named');
        await pair('cn-v', t.V[0], t.V[1]); await page.waitForTimeout(600);
        ok(await page.locator('#cn-work li').count() === 2 && await page.locator('#cn-in input').count() === 1, tag + ': finished steps fold into lines of working');
        ok(await page.locator('.cn-fill.on').count() === 2 && (await text('session-card')).includes(t.V[0] + 'π'), tag + ': the cans fill and show their volumes');
        ok(await clear('cn-go'), tag + ': the last Check is above the footer'); await shot('4more');
        await page.click('#cn-go'); ok(/Tap the one/.test(await text('cn-note')), tag + ': it asks which one first');
        await page.click('#cn-more .em-op >> nth=' + t.more); await page.fill('#cn-d', String(t.diff)); await page.press('#cn-d', 'Enter');
        ok(/3\.14/.test(await text('cn-note')), tag + ': forgetting π is named');
        await page.fill('#cn-d', String(Math.round(t.diff * Math.PI))); await page.press('#cn-d', 'Enter'); await page.waitForTimeout(100);
        let s = await score(); ok(s[0] && s[1] === b[1] + 1, tag + ': each slip fixed on its one retry still counts as right');
        await page.waitForTimeout(1100); ok(await page.evaluate(() => getComputedStyle(document.getElementById('cn-pour')).opacity) === '1', tag + ': the pour line shows'); await shot('5after');
        await show('eg2'); t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        await page.click('#cn-in .em-op >> nth=' + (1 - t.more)); await pair('cn-r', t.c[0].r, t.c[1].r); await pair('cn-v', t.V[0], t.V[1]);
        await page.click('#cn-more .em-op >> nth=' + t.more); await page.fill('#cn-d', String(t.answer)); await page.press('#cn-d', 'Enter'); await page.waitForTimeout(100);
        s = await score(); ok(s[0] && s[1] === b[1] + 1, tag + ': all right scores, even after a wrong guess');
        await show('eg5'); t = await page.evaluate(() => SFEqReal.model(currentCard.q)); b = await score();
        await page.click('#cn-in .em-op >> nth=0'); await pair('cn-r', t.c[0].r, t.c[1].r);
        await pair('cn-v', t.c[0].d * t.c[0].d * t.c[0].h, t.V[1]); ok(/radius/.test(await text('cn-note')), tag + ': the diameter in the volume is named');
        await pair('cn-v', t.c[0].d * t.c[0].d * t.c[0].h, t.V[1]);
        await page.click('#cn-more .em-op >> nth=' + t.more); await page.fill('#cn-d', String(t.answer)); await page.press('#cn-d', 'Enter'); await page.waitForTimeout(100);
        s = await score(); ok(s[0] && s[2] === b[2] + 1 && /distance across/.test(await text('feedback-box')), tag + ': the same slip twice is a miss, and named at the end'); await page.waitForTimeout(900); await shot('6right');
        ok(/guessed/.test(await text('feedback-box')), tag + ': the guess is shown again with the answer');
      }
      ok((await text('feedback-box')).length > 40, tag + ': the miss is explained');
      const walk = await page.evaluate(k => {
        const t = SFEqReal.model({ realKind: k, realSeed: 'x4' });
        const q = { type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: 'x4', explanation: k === 'sides' ? SFEqReal.whySides(t) : SFEqReal.whyCans(t) };
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(await over() <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ SIDES CANS FAILED' : 'EQ SIDES CANS OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ SIDES CANS FAILED'); process.exit(1); });
