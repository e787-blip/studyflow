// "Fill the bar" and "Stand at the angle" (sf-eqreal.js + lesson.html), Dec 26,
// and the trigonometry family in sf-mathgen.js.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, G = global.window.SFMathGen, K = R.kindsFor;
ok(!!(R.bar && R.trig), 'sf-eqreal.js has bar and trig');
if (!(R.bar && R.trig)) { console.log('EQ BAR TRIG FAILED'); process.exit(1); }

// percent bars: the key worked out again from the numbers in the story
let bad = [], ids = {}, asks = {};
for (let i = 0; i < 3000; i++) {
  const t = R.bar('b' + i + '|b' + (i % 2)); if (!t) { bad.push('null ' + i); continue; }
  ids[t.id] = 1; asks[t.ask] = (asks[t.ask] || 0) + 1;
  const nums = (t.text.replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
  const given = { part: [t.p, t.W], percent: [t.A, t.W], whole: [t.A, t.p] }[t.ask];
  if (nums.length !== 2 || !given.every(n => nums.includes(n))) bad.push('story numbers ' + i + ' ' + t.text);
  const [x, y] = given, want = t.ask === 'part' ? x * y / 100 : t.ask === 'percent' ? x / y * 100 : x / y * 100;
  if (Math.abs(want - t.answer) > 1e-9 || !Number.isInteger(t.answer)) bad.push('answer ' + i + ' ' + want + ' ' + t.answer);
  if (nums.includes(t.answer)) bad.push('answer printed ' + i);
  if (t.p < 5 || t.p > 90 || t.p2 <= t.p || t.p2 > 95) bad.push('percent range ' + i);
  const n2 = (t.later.replace(/,/g, '').match(/\d+/g) || []).map(Number);
  const w2 = t.ask === 'part' ? n2[0] / t.W * 100 : n2[0] * t.W / 100;
  if (n2.length !== 1 || Math.abs(w2 - t.answer2) > 1e-9 || !Number.isInteger(t.answer2)) bad.push('second ' + i + ' ' + t.later);
  if (t.answer2 === t.answer) bad.push('same twice ' + i);
  for (const [stage, a] of [[1, t.answer], [2, t.answer2]]) {
    if (R.barSlip(stage, String(a), t)) bad.push('right named a slip ' + i);
    if (!R.judgeBar(stage, String(a), t) || R.judgeBar(stage, String(a + 1), t)) bad.push('judge ' + i);
  }
  if (t.ask === 'part' && R.barSlip(1, String(t.W - t.A), t) !== 'rest') bad.push('rest ' + i);
  if (t.ask === 'part' && R.barSlip(1, String(t.p), t) !== 'pct') bad.push('pct ' + i);
  if (t.ask === 'percent' && R.barSlip(1, String(t.A), t) !== 'amount') bad.push('amount ' + i);
  if (t.ask === 'percent' && R.barSlip(1, String(t.A / t.W), t) !== 'dec') bad.push('dec ' + i);
  if (t.ask === 'whole' && R.barSlip(1, String(t.A * t.p / 100), t) !== 'small') bad.push('small ' + i);
  const s = R.barSlots(t); if (s.w !== (t.ask === 'whole' ? '?' : 'W') || s.a !== (t.ask === 'part' ? '?' : 'A') || s.p !== (t.ask === 'percent' ? '?' : 'P')) bad.push('slots ' + i);
  if (/undefined|NaN/.test(t.text + t.later + R.whyBar(t))) bad.push('text ' + i);
  if (/÷|×|divid|multipl|cross|decimal|times/i.test(R.whyBar(t))) bad.push('teaches a method ' + i);
}
ok(!bad.length, '3000 bars: both answers worked out again from the story, never printed, slips named ' + bad.slice(0, 4));
ok(Object.keys(ids).length >= 6 && ['part', 'percent', 'whole'].every(a => asks[a] > 600), 'six or more stories, all three unknowns ' + JSON.stringify(asks));
ok([...Array(300)].every((_, i) => R.bar('q' + i + '|b0').ask !== R.bar('q' + i + '|b1').ask), 'two on one day never ask for the same thing');

// triangles: worked out again from the angle, the roles and the known side
bad = []; ids = {}; const fns = {}, den = { n: 0 }, top = { n: 0 }, flip = { n: 0 };
for (let i = 0; i < 4000; i++) {
  const t = R.trig('t' + i + '|b' + (i % 2)); if (!t) { bad.push('null ' + i); continue; }
  ids[t.id] = 1; fns[t.fn] = (fns[t.fn] || 0) + 1; if (t.den) den.n++; if (t.at === 'top') top.n++; if (t.mirror) flip.n++;
  // coordinates: right angle at the foot of the wall
  const g = (t.at === 'top' ? 90 - t.deg : t.deg) * Math.PI / 180, S = 1, V = Math.sin(g), H = Math.cos(g), len = { V, G: H, S };
  const want = t.n * len[t.ask] / len[t.known];
  if (Math.abs(want - t.exact) > 1e-6) bad.push('answer ' + i + ' ' + want + ' ' + t.exact);
  const role = s => s === 'S' ? 'hyp' : (s === 'V') === (t.at === 'ground') ? 'opp' : 'adj';
  if (t.role[t.ask] !== role(t.ask) || t.role[t.known] !== role(t.known)) bad.push('role ' + i);
  const nums = (t.text.match(/\d+(\.\d+)?/g) || []).map(Number);
  if (nums.length !== 2 || !nums.includes(t.n) || !nums.includes(t.deg)) bad.push('story ' + i + ' ' + t.text);
  if (!R.judgeTrig(String(t.answer), t) || !R.judgeTrig(want.toFixed(2), t) || !R.judgeTrig(want.toFixed(1), t)) bad.push('judge ' + i);
  const v3 = { sin: 0, cos: 0, tan: 0 }; for (const f in v3) v3[f] = Number(Math[f](t.deg * Math.PI / 180).toFixed(3));
  const byTable = t.den ? t.n / v3[t.fn] : t.n * v3[t.fn];
  if (!R.judgeTrig(byTable.toFixed(1), t) || !R.judgeTrig(byTable.toFixed(2), t)) bad.push('printed value refused ' + i + ' ' + byTable + ' ' + want);
  for (const f of ['sin', 'cos', 'tan']) for (const up of [true, false]) {
    const v = up ? t.n * v3[f] : t.n / v3[f]; if (f === t.fn && up !== t.den) continue;
    if (Math.abs(v - want) < 0.3) bad.push('a wrong way lands on the answer ' + i);
    if (R.judgeTrig(v.toFixed(1), t)) bad.push('wrong accepted ' + i);
  }
  if (R.trigSlip(String(t.answer), t)) bad.push('right named ' + i);
  if (R.trigSlip((t.den ? t.n * v3[t.fn] : t.n / v3[t.fn]).toFixed(1), t) !== 'op') bad.push('op ' + i);
  const o = R.trigOpts(t); if (o.length !== 4 || new Set(o.map(x => x.fn + x.top + '/' + x.bot)).size !== 4 || o.filter(x => x.id === 'ok').length !== 1) bad.push('options ' + i);
  const r = o.find(x => x.id === 'ok'), val = x => x === 'x' ? want : t.n;
  if (Math.abs(val(r.top) / val(r.bot) - Math[r.fn](t.deg * Math.PI / 180)) > 1e-6) bad.push('the equation is false ' + i);
  if (o.some(x => x.id !== 'ok' && Math.abs(val(x.top) / val(x.bot) - Math[x.fn](t.deg * Math.PI / 180)) < .02)) bad.push('two true equations ' + i);
  if (/undefined|NaN/.test(t.text + R.whyTrig(t))) bad.push('text ' + i);
}
ok(!bad.length, '4000 triangles: worked out again from coordinates, one true equation, no slip near the answer ' + bad.slice(0, 4));
ok(Object.keys(ids).length >= 7 && ['sin', 'cos', 'tan'].every(f => fns[f] > 500) && den.n > 500 && top.n > 800 && flip.n > 1500, 'stories, all three ratios, x on the bottom, angle at the top, mirrored: ' + JSON.stringify([Object.keys(ids).length, fns, den.n, top.n, flip.n]));

for (const t of ['Percent of a number', 'Finding percents', 'Percents: part, whole and percent', 'Introduction to percents', 'Percent word problems', 'Percent equations', 'Fractions, decimals and percents', 'Percents']) ok(K(t)[0] === 'bar' && !K(t).includes('twice'), 'Fill the bar first: ' + t + ' (' + K(t) + ')');
for (const t of ['Percent change', 'Percent increase and decrease', 'Percent discounts', 'Tips and sales tax', 'Percent error', 'Percentiles', 'Markups and markdowns', 'Compound interest', 'Simple interest']) ok(!K(t).includes('bar'), 'no Fill the bar: ' + t + ' (' + K(t) + ')');
for (const t of ['Trigonometric ratios', 'Sine, cosine and tangent', 'SOHCAHTOA', 'Right triangle trigonometry', 'Finding missing sides with trigonometry', 'Angles of elevation and depression', 'Trigonometry', 'Trigonometry: finding sides', 'SOH-CAH-TOA', 'Finding Sine, Cosine, and Tangent Ratios in Right Triangles', 'Right Triangle Trigonometry']) ok(K(t).join() === 'trig', 'Stand at the angle, and nothing off topic: ' + t + ' (' + K(t) + ')');
for (const t of ['Law of sines', 'Law of sines and cosines', 'Unit circle trigonometry', 'Trigonometric identities', 'Graphing sine and cosine', 'Inverse trigonometric ratios', 'Finding angles with trigonometry', 'Special right triangles', 'Radians and degrees', 'Tangent lines to circles', 'Pythagorean theorem', 'Similar triangles', 'Solving trigonometric equations']) ok(!K(t).includes('trig'), 'no Stand at the angle: ' + t + ' (' + K(t) + ')');
for (const t of ['Trigonometric ratios', 'Sine, cosine and tangent', 'SOHCAHTOA', 'Right triangle trigonometry']) ok(G.topicFor(t) === 'trig', 'the trigonometry family: ' + t + ' (' + G.topicFor(t) + ')');
for (const [t, w] of [['Ratios and proportions', 'ratios'], ['Pythagorean theorem', 'geometry'], ['Law of sines', ''], ['Unit circle', 'geometry'], ['Angle relationships', 'geometry']]) ok(G.topicFor(t) === w, 'family of ' + t + ' stays ' + (w || 'none') + ' (' + G.topicFor(t) + ')');
// the family's own problems
const gens = G.equations('trig') || []; bad = [];
ok(gens.length >= 6 && !!G.promptFor('trig'), 'the trigonometry family has its own problems (' + gens.length + ') and a rule for the model');
for (const g of gens) for (let i = 0; i < 400; i++) {
  const q = g(), s = JSON.stringify(q); if (!q.q || q.q.length > 28 || /undefined|NaN/.test(s)) bad.push(s);
  const n = (q.eq.match(/\d+/g) || []).map(Number); let w = null, m;
  if ((m = /opposite (\d+), adjacent (\d+), hypotenuse (\d+)\. (sin|cos|tan)/.exec(q.eq))) w = m[4] === 'sin' ? m[1] / m[3] : m[4] === 'cos' ? m[2] / m[3] : m[1] / m[2];
  else if ((m = /^(sin|cos|tan) A = (\d+)\/(\d+)\. The (opposite side|adjacent side|hypotenuse) is (\d+)\. Find the (opposite side|adjacent side|hypotenuse)\.$/.exec(q.eq))) {
    const r = { sin: ['opposite side', 'hypotenuse'], cos: ['adjacent side', 'hypotenuse'], tan: ['opposite side', 'adjacent side'] }[m[1]], k = m[5] / (m[4] === r[0] ? m[2] : m[3]);
    if (!r.includes(m[4]) || !r.includes(m[6]) || m[4] === m[6]) bad.push('sides ' + s); w = k * (m[6] === r[0] ? m[2] : m[3]);
  } else if ((m = /^(sin|cos) (\d+)° = (cos|sin) x°$/.exec(q.eq)) && m[1] !== m[3]) w = 90 - m[2];
  const a = /\//.test(q.ans) ? q.ans.split('/').reduce((x, y) => x / y) : Number(q.ans);
  if (w === null || Math.abs(w - a) > 1e-9) bad.push('key ' + s);
}
ok(!bad.length, 'every trigonometry problem worked out again from its text ' + bad.slice(0, 3));

const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind, stays] of [['Percent of a number', 'bar', true], ['Trigonometric ratios', 'trig', false]]) for (const method of [false, true]) {
  const d = day(); R.assign(d, { title, dayIndex: 1, method });
  const c = d.filter(x => x.q.realKind === kind).length;
  ok(method && !stays ? c === 0 : c >= 1 && c <= 2, kind + ': ' + c + ' on its day' + (method ? " with the teacher's method" : ''));
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ BAR TRIG FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }
const seedFor = (kind, pred) => { for (let i = 0; i < 1500; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY, size = process.env.SF_SIZE;
  for (const [title, kind] of [['Percent of a number', 'bar'], ['Trigonometric Ratios', 'trig']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqb' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, height, dark, touch, reduced] of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) {
      const code = width + (dark ? 'd' : reduced ? 'r' : ''); if (size && size !== code) continue;
      const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: NONE });
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      const tag = code + ' ' + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-'), eqs: eq.map(c => c.q.equation) }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      if (kind === 'trig') ok(info.eqs.filter(e => /\b(sin|cos|tan) (A|\d+°)|sin |cos |tan /.test(e)).length >= 8, tag + ': the other generated equations are trigonometry too');
      const show = async seed => { await page.evaluate(([k, seed]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; cardIndex = i; showNextCard(); }, [kind, seed]); await page.waitForTimeout(500); };
      const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(700); await page.screenshot({ path: shots + '/' + kind + '-' + code + '-' + n + '.png' }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const clear = sel => page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1; }, sel);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
      const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
      let t, b, st;
      if (kind === 'bar') {
        const drop = async (c, k) => { await page.click('.bf-chip[data-c="' + c + '"]'); await page.click('.bf-slot[data-k="' + k + '"]'); };
        /* labels never touch or leave the picture */
        const clash = () => page.evaluate(() => { const box = document.getElementById('bf-in').getBoundingClientRect(), L = [...document.querySelectorAll('.bf-slot, .bf-endlab')].map(e => [e.getBoundingClientRect(), e.textContent]), hit = []; L.forEach(([r, x], i) => { if (r.left < box.left - 1 || r.right > box.right + 1) hit.push('off ' + x); L.slice(i + 1).forEach(([q, y]) => { if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) hit.push(x + '|' + y); }); }); return hit; });
        const at = () => page.evaluate(() => { const f = document.querySelector('.bf-fill').getBoundingClientRect(), k = document.querySelector('.bf-track').getBoundingClientRect(); return Math.round(f.width / k.width * 100); });
        const later = () => page.waitForFunction(() => window._bfState.step === 2 && document.querySelector('#bf-let.bf-later'), null, { timeout: 4000 });
        // 1. a percent is missing: nothing gives it away
        await show(seedFor('bar', t => t.ask === 'percent' && t.p > 60)); t = await model(); b = await score();
        ok(await page.locator('#bf-check').isDisabled() && await page.locator('.bf-chip').count() === 3, tag + ': three things to place, nothing to check yet'); ok(await clear('.bf-bank'), tag + ': the numbers are above the footer');
        ok(!new RegExp('(^|\\D)' + t.p + '\\s?%').test(await page.evaluate(() => document.getElementById('session-card').innerHTML.replace(/style="[^"]*"/g, ''))) && await at() === 50 && await page.locator('.bf-in.is-open').count() === 1, tag + ': the percent is nowhere on the card, and the bar is not to scale'); await shot('1start');
        await drop('W', 'a'); await drop('A', 'w'); await drop('?', 'p');
        ok((await clash()).length === 0, tag + ': no label touches another ' + await clash()); ok(await clear('#bf-check'), tag + ': Check is above the footer'); await shot('2placed');
        await page.click('#bf-check'); await page.waitForTimeout(150);
        ok(/all there is/.test(await text('bf-note')) && await page.locator('.bf-chip:visible').count() === 2 && !(await score())[0], tag + ': part and whole swapped is named, and only those two come back'); await shot('3swap');
        await drop('A', 'a'); await drop('W', 'w'); await page.click('#bf-check'); await page.waitForTimeout(200);
        ok(await page.locator('#bf-box').count() === 1 && await at() === 50, tag + ': still not to scale while the percent is missing'); ok(await clear('#bf-go'), tag + ': the box is above the footer');
        await put('bf-box', t.A); ok(/number of/.test(await text('bf-note')), tag + ': the amount typed for a percent is named');
        await put('bf-box', t.p + '%'); await page.waitForTimeout(700); ok(await at() === t.p, tag + ': the bar goes to the true place (' + await at() + ')'); ok((await clash()).length === 0, tag + ': labels clear at ' + t.p + '% ' + await clash());
        await later(); await page.waitForTimeout(700); ok(await at() === t.p2 && (await text('bf-let')) === t.later, tag + ': the bar moves on and asks again'); await shot('4later');
        ok(await page.evaluate(() => document.activeElement.id) === 'bf-box' && await clear('#bf-go'), tag + ': the new box has the focus, above the footer');
        await put('bf-box', t.answer2); await page.waitForTimeout(500);
        st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': slips put right on their second try still score'); await shot('5after');
        // 2. drag, keyboard, and a part missing
        await show(seedFor('bar', t => t.ask === 'part' && t.p >= 80)); t = await model(); b = await score();
        await page.evaluate(() => document.querySelector('.bf-bank').scrollIntoView({ block: 'center' }));
        const c = await page.locator('.bf-chip[data-c="W"]').boundingBox(), s = await page.locator('.bf-slot[data-k="w"]').boundingBox();
        await page.mouse.move(c.x + 20, c.y + 20); await page.mouse.down(); await page.mouse.move(c.x + 40, c.y - 10, { steps: 3 }); await page.mouse.move(s.x + s.width / 2, s.y + s.height / 2, { steps: 5 });
        ok(await page.locator('.bf-slot.is-want').count() === 1, tag + ': the place under a dragged number lights up'); await page.mouse.up(); await page.waitForTimeout(80);
        ok((await page.evaluate(() => window._bfState.put.w)) === 'W', tag + ': dropped where it was let go');
        await page.focus('.bf-chip[data-c="P"]'); await page.keyboard.press('Enter'); await page.focus('.bf-slot[data-k="p"]'); await page.keyboard.press('Space'); await page.waitForTimeout(60);
        ok((await page.evaluate(() => window._bfState.put.p)) === 'P' && !(await score())[0], tag + ': keyboard places one too, without skipping the card');
        await page.click('.bf-slot[data-k="a"]'); await page.click('.bf-chip[data-c="?"]');
        ok((await page.evaluate(() => window._bfState.put.a)) === '?', tag + ': place first, then number, works as well');
        await page.click('#bf-check'); await page.waitForTimeout(800); ok(await at() === t.p, tag + ': a known percent puts the bar to scale'); ok((await clash()).length === 0, tag + ': labels clear at ' + t.p + '% ' + await clash());
        await put('bf-box', t.W - t.A); ok(/empty part/.test(await text('bf-note')), tag + ': what is left, typed for what is there, is named');
        await put('bf-box', 1); ok(/It is/.test(await text('bf-note')), tag + ': a second miss shows it'); await later();
        ok(await page.locator('.bf-in.is-open').count() === 1 && !(await page.locator('#bf-in').innerText()).includes(t.p2 + '%'), tag + ': asked for a percent, the bar gives nothing away');
        await put('bf-box', t.p2); await page.waitForTimeout(400); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': a miss is a miss'); await shot('6miss');
        // 3. the whole is missing, wrong twice on the bar
        await show(seedFor('bar', t => t.ask === 'whole' && t.pre)); t = await model(); b = await score();
        for (let i = 0; i < 2; i++) { const free = await page.evaluate(() => ['p', 'a', 'w'].filter(k => !window._bfState.put[k])); for (const k of free) await drop({ p: 'P', a: '?', w: 'A' }[k], k); await page.click('#bf-check'); await page.waitForTimeout(150); }
        ok(/looking for/.test(await text('bf-note')) && await page.locator('#bf-box').count() === 1, tag + ': two wrong bars and it is set right for you');
        await put('bf-box', 1); ok(/bigger than the part/.test(await text('bf-note')), tag + ': a whole smaller than its part is named');
        await put('bf-box', t.answer); await later(); await put('bf-box', t.answer2); await page.waitForTimeout(300); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': the wrong bar counts');
      }
      if (kind === 'trig') {
        const ROLE = k => t.role[k];
        const fig = () => page.evaluate(() => { const svg = document.querySelector('.tg-svg').getBoundingClientRect(), T = [...document.querySelectorAll('.tg-svg text')].map(e => [e.getBoundingClientRect(), e.textContent, parseFloat(getComputedStyle(e).fontSize) * e.getScreenCTM().a]), hit = []; T.forEach(([r, x, fs], i) => { if (r.left < svg.left - 1 || r.right > svg.right + 1 || r.bottom > svg.bottom + 1 || r.top < svg.top - 1) hit.push('off ' + x); if (fs < 10) hit.push('small ' + x + fs); T.slice(i + 1).forEach(([q, y]) => { if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 4 && q.top < r.bottom - 4) hit.push(x + '|' + y); }); }); return hit; });
        const name = async (r, ms) => { await page.click('.tg-names [data-r="' + r + '"]'); await page.waitForTimeout(ms || 600); };
        const pick = async id => { const i = await page.evaluate(id => window._tgState.opts.findIndex(o => o.id === id), id); await page.click('.tg-eqs [data-i="' + i + '"]'); await page.waitForTimeout(150); };
        await show(seedFor('trig', t => t.id === 'ladder' && t.at === 'ground' && !t.mirror)); t = await model(); b = await score();
        ok(!new RegExp('(^|\\D)' + String(t.answer).replace('.', '\\.') + '(\\D|$)').test(await page.evaluate(() => document.getElementById('session-card').innerText)), tag + ': the length is nowhere on the card');
        ok((await fig()).length === 0, tag + ': words on the picture clear and readable ' + await fig()); ok(await clear('.tg-names') && await page.evaluate(() => [...document.querySelectorAll('.tg-names .em-op')].every(b => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width <= b.clientWidth - 6; })), tag + ': the names fit, above the footer'); await shot('1start');
        ok(await page.locator('.tg-side.is-on').getAttribute('data-s') === t.known, tag + ': the side it asks about is lit');
        await name('hyp'); await name(ROLE(t.ask)); ok((await fig()).length === 0, tag + ': named sides are clear ' + await fig());
        ok(await page.locator('.tg-eqs .em-op').count() === 4 && await clear('.tg-eqs'), tag + ': four equations, above the footer'); await shot('2eqs');
        await pick('ok'); ok(await clear('#tg-go') && await page.locator('.tg-vals span').count() === 3, tag + ': three values and a box, above the footer'); await shot('3value');
        await put('tg-box', (t.n / t.vals[t.fn]).toFixed(1)); ok(/That divides/.test(await text('tg-note')) && !(await score())[0], tag + ': dividing for multiplying is named');
        await put('tg-box', t.answer); await page.waitForTimeout(400); st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': right on the second try scores'); await shot('4after');
        // the angle at the top, x on the bottom, wrong names and a wrong equation
        await show(seedFor('trig', t => t.at === 'top' && t.den)); t = await model(); b = await score(); ok((await fig()).length === 0, tag + ': angle at the top, clear ' + await fig()); await shot('5top');
        await name('opp', 200); ok(/touches the marked angle/.test(await text('tg-note')), tag + ': adjacent called opposite is explained'); await shot('6wrong'); await page.waitForTimeout(1700);
        await name('hyp'); await pick('flip'); ok(/upside down/.test(await text('tg-note')), tag + ': the ratio upside down is named');
        await put('tg-box', (t.n * t.vals[t.fn]).toFixed(1)); ok(/That multiplies/.test(await text('tg-note')), tag + ': multiplying when x is on the bottom is named');
        await put('tg-box', t.exact.toFixed(3)); await page.waitForTimeout(300); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': a calculator answer is right, the wrong names still count');
        // every scene, both ways round
        const seen = {}; for (let i = 0; i < 400; i++) { const x = R.trig('v' + i); if (x) { const k = x.id + x.at + x.ask + x.known + x.mirror; if (!seen[k]) seen[k] = 'v' + i; } }
        const bad = []; for (const k in seen) { const r = await page.evaluate(seed => { const t = SFEqReal.trig(seed); window._tgState = { t: t, named: { V: 1, G: 1, S: 1 }, lit: '' }; document.getElementById('tg-fig').innerHTML = tgSvg(window._tgState); return 1; }, seen[k]); const f = await fig(); if (f.length) bad.push(k + ':' + f); if (shots && code === '1280') await page.locator('#tg-fig').screenshot({ path: shots + '/scene-' + k + '.png' }); }
        ok(!bad.length && Object.keys(seen).length >= 24, tag + ': ' + Object.keys(seen).length + ' pictures, words clear on every one ' + bad.slice(0, 5));
        await show(seedFor('trig', t => t.id === 'mast'));
        await page.focus('.tg-names .em-op'); await page.keyboard.press('Enter'); await page.waitForTimeout(1800);
        ok(await page.evaluate(() => document.activeElement.closest('.tg-names') !== null && window._tgState.at === 1), tag + ': keyboard answers, and the focus follows');
      }
      if (kind === 'bar') ok((await text('feedback-box')).length > 40, tag + ': it is explained');
      const walk = await page.evaluate(k => {
        const t = SFEqReal.model({ realKind: k, realSeed: 'x4' });
        const q = { type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: 'x4', explanation: k === 'bar' ? SFEqReal.whyBar(t) : SFEqReal.whyTrig(t) };
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ BAR TRIG FAILED' : 'EQ BAR TRIG OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ BAR TRIG FAILED'); process.exit(1); });
