// "Pass or fail?" (percent error, 7.RP.A.3) and "Cut into triangles" (the angles
// of a polygon), sf-eqreal.js + lesson.html, Jan 1. Every key is worked out
// again here. SF_RULES=1 stops before the page; SF_ONLY=limit|cuts,
// SF_SIZE=320|375d|1280|375r run parts.
const path = require('path'), root = path.join(__dirname, '../../../..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {}; require(path.join(root, 'sf-mathgen.js')); require(path.join(root, 'sf-eqreal.js'));
const R = window.SFEqReal, K = R.kindsFor, M = window.SFMathGen;

let bad = [], seen = {};
for (let i = 0; i < 5000 && bad.length < 6; i++) {
  const t = R.limit && R.limit('s' + i); if (!t) { bad.push('none'); break; }
  seen[t.id] = 1; seen[t.pass ? 'pass' : 'fail'] = 1; seen[t.got > t.T ? 'over' : 'under'] = 1;
  const allow = t.T * t.p / 100, d = Math.abs(t.got - t.T), e = d * 100 / t.T;
  if (!Number.isInteger(allow) || t.allow !== allow || t.lo !== t.T - allow || t.hi !== t.T + allow) bad.push('band ' + JSON.stringify(t));
  if (!Number.isInteger(e * 2) || t.pct !== e || t.pass !== (e < t.p) || e === t.p || d === 0) bad.push('bag ' + JSON.stringify(t));
  if (d === e || Math.abs(d * 100 / t.got - e) < 0.15 || allow === t.p) bad.push('a slip would be right ' + JSON.stringify(t));
  for (const [st, v] of [['allow', String(t.p)], ['allow', String(t.lo)], ['lo', String(t.T - t.p)], ['lo', String(t.hi)], ['hi', String(t.lo)], ['pct', String(d)], ['pct', String(Math.round(d * 1000 / t.got) / 10)], ['pct', '-' + e], ['pct', String(100 + e)]]) {
    const n = R.limitSlip(st, v, t); if (/undefined|NaN/.test(n) || !n) bad.push('no note ' + st + ' ' + v + ' ' + JSON.stringify(t));
  }
  for (const [st, v] of [['allow', t.allow], ['lo', t.lo], ['hi', t.hi], ['pct', t.pct]]) if (!R.judgeLimit(st, String(v), t) || R.judgeLimit(st, String(v + 1), t)) bad.push('judge ' + st);
  if (!R.judgeLimit('pct', e + '%', t) || !R.judgeLimit('lo', t.lo + ' ' + t.unit, t)) bad.push('unit or sign refused');
  if (/undefined|NaN/.test(JSON.stringify(t) + R.whyLimit(t) + R.whyLimit(t, true))) bad.push('words');
  if (/×|÷|divid|multipl/i.test(R.whyLimit(t, true) + ['allow', 'lo', 'hi', 'pct'].map(s => R.limitSlip(s, String(d), t, true)).join())) bad.push('plain words teach a way');
}
ok(!bad.length, 'limit: 5000 worked out again ' + bad.slice(0, 3).join(' | '));
ok(['rice', 'juice', 'rope', 'bolt', 'flour', 'chips', 'pass', 'fail', 'over', 'under'].every(k => seen[k]), 'limit: every story, both verdicts, both sides ' + Object.keys(seen));

bad = []; seen = {};
for (let i = 0; i < 4000 && bad.length < 6; i++) {
  const t = R.cuts && R.cuts('s' + i); if (!t) { bad.push('none'); break; } seen[t.n] = 1; seen['m' + (t.miss === 0 ? 0 : 1)] = 1;
  if (/\bA octagon/.test(t.text)) bad.push('article ' + t.text);
  if (t.sum !== (t.n - 2) * 180 || t.angles.length !== t.n || t.angles.reduce((a, b) => a + b, 0) !== t.sum || t.x !== t.angles[t.miss] || t.pts.length !== t.n) bad.push('angles ' + t.n + ' ' + t.angles);
  if (t.angles.some(a => !Number.isInteger(a) || a >= 170 || a < 70)) bad.push('angle out of range ' + t.angles);
  // the drawing has those angles, is convex, and no side is a sliver
  const L = [];
  for (let k = 0; k < t.n; k++) {
    const p = t.pts[(k + t.n - 1) % t.n], q = t.pts[k], r = t.pts[(k + 1) % t.n];
    const a = [p[0] - q[0], p[1] - q[1]], b = [r[0] - q[0], r[1] - q[1]], la = Math.hypot(...a), lb = Math.hypot(...b);
    L.push(lb);
    const deg = Math.acos((a[0] * b[0] + a[1] * b[1]) / la / lb) * 180 / Math.PI;
    if (Math.abs(deg - t.angles[k]) > 0.5) bad.push('drawn ' + deg.toFixed(1) + ' labelled ' + t.angles[k]);
    if (p[0] < -1e-6 || p[0] > 100.001 || p[1] < -1e-6 || p[1] > 100.001) bad.push('off the drawing');
  }
  if (Math.min(...L) < Math.max(...L) * 0.35) bad.push('sliver side ' + L.map(x => x.toFixed(0)));
  for (const [st, v] of [['sum', String(t.n * 180)], ['sum', '360'], ['sum', String((t.n - 1) * 180)], ['x', String(t.sum - t.x)], ['x', String(t.n * 180 - (t.sum - t.x))]]) {
    if (+v === (st === 'sum' ? t.sum : t.x)) continue;
    const n = R.cutsSlip(st, v, t); if (!n || /undefined|NaN/.test(n)) bad.push('no note ' + st + ' ' + v);
  }
  if (!R.judgeCuts('sum', t.sum + '°', t) || !R.judgeCuts('x', ' ' + t.x, t) || R.judgeCuts('x', String(t.x + 1), t) || R.judgeCuts('sum', String(t.sum + 180), t)) bad.push('judge');
  if (/undefined|NaN/.test(R.whyCuts(t) + R.whyCuts(t, true)) || /triangle|× 180|− 2/i.test(R.whyCuts(t, true))) bad.push('why');
}
ok(!bad.length, 'cuts: 4000 polygons measured again ' + bad.slice(0, 3).join(' | '));
ok([5, 6, 7, 8].every(k => seen[k]), 'cuts: pentagons to octagons ' + Object.keys(seen));
ok(R.cuts && R.cuts('a|6').n === 6 && R.cuts('b|8').n === 8, 'cuts: a lesson that names a shape pins it');

// ── which lessons get which card ──
for (const t of ['Percent error', 'Percent error in measurement', 'Calculating percentage error']) ok(K(t).join() === 'limit', 'limit card: ' + t + ' (' + K(t) + ')');
{ const mixed = K('Percent of Change, Percent Error, Markup, and Discount'); ok(mixed.includes('change') && mixed.includes('limit') && mixed.indexOf('limit') > mixed.indexOf('change'), 'a mixed percent unit keeps its own cards and adds this one last: ' + mixed); }
for (const t of ['Percent change', 'Percent increase and decrease', 'Margin of error in surveys', 'Find the error', 'Measurement error and accuracy', 'Discounts and sales tax']) ok(!K(t).includes('limit'), 'no limit card: ' + t + ' (' + K(t) + ')');
for (const t of ['Polygon angles', 'Interior angles of polygons', 'Angle sum of a polygon', 'Angles in polygons', 'Interior and exterior angles of polygons', 'Exterior and interior angles of polygons']) ok(K(t).join() === 'cuts', 'cuts card: ' + t + ' (' + K(t) + ')');
for (const t of ['Exterior angles of polygons', 'Area of regular polygons', 'Similar polygons', 'Angle relationships', 'Polygons on the coordinate plane', 'Triangle angle sum']) ok(!K(t).includes('cuts'), 'no cuts card: ' + t + ' (' + K(t) + ')');
for (const t of ['Polygon angles', 'Interior angles of polygons', 'Interior and exterior angles of polygons']) {
  const eqs = M.equations(M.topicFor(t), t), out = eqs.map(g => g());
  ok(eqs.length >= 3 && out.every(c => !/area|perimeter|triangle has|supplement/i.test(c.eq)), 'polygon filler is about polygons: ' + out.map(c => c.eq).slice(0, 3).join(' / '));
}
// the rest of a percent-error day practises percent error, every key worked again
let peBad = [];
const peGens = M.equations(M.topicFor('Percent error'), 'Percent error');
for (let i = 0; i < 600 && peBad.length < 4; i++) {
  const c = peGens[i % peGens.length](), n = (c.eq.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  const want = /may be off by/.test(c.eq) ? n[0] * n[1] / 100 : Math.abs(n[0] - n[1]) * 100 / n[1];
  if (!/percent error|may be off/i.test(c.q + ' ' + c.eq) || Math.abs(want - parseFloat(c.ans)) > 1e-9) peBad.push(c.eq + ' = ' + c.ans);
}
ok(peGens.length >= 2 && !peBad.length, 'percent-error filler: ' + peBad.join(' | '));
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = 9', answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Percent error', 'limit'], ['Polygon angles', 'cuts'], ['Interior angles of a hexagon (polygons)', 'cuts']]) for (const method of [false, true]) {
  let off = '';
  for (let di = 0; di < 20; di++) {
    const d = day(); R.assign(d, { title, dayIndex: di, method }); const c = d.filter(x => x.q.realKind === kind), m = c.map(x => R.model(x.q));
    if (c.length !== 2 || c.some(x => !!x.q.realPlain !== method || /undefined|NaN/.test(JSON.stringify(x.q)))) off = 'day ' + di + ' ' + c.length;
    else if (kind === 'limit' && (m[0].id === m[1].id || m[0].pass === m[1].pass)) off = 'same story or same verdict twice ' + di;
    else if (kind === 'cuts' && (/hexagon/.test(title) ? m.some(x => x.n !== 6) : m[0].n === m[1].n)) off = 'shapes ' + m.map(x => x.n);
    if (method && c.some(x => /triangle|× 180|÷|multipl|divid/i.test(x.q.hint + x.q.explanation))) off = 'method taught ' + c.map(x => x.q.hint + x.q.explanation);
  }
  ok(!off, title + (method ? ', with a method' : '') + ': two different cards, 20 days ' + off);
}
const DONE = () => { console.log(fails ? 'EQ LIMIT CUTS FAILED' : 'EQ LIMIT CUTS OK'); process.exit(fails ? 1 : 0); };
if (process.env.SF_RULES) DONE();
const seedFor = (kind, pred) => { for (let i = 0; i < 6000; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
const one = async (title, kind, [width, height, dark, touch, reduced]) => {
  const h = require('./harness'), fx = require('./fixture'), shots = process.env.SF_SHOTS, code = width + (dark ? 'd' : reduced ? 'r' : ''), tag = code + ' ' + kind;
  const plan = JSON.parse(JSON.stringify(fx.plan)); plan.id = 'eqj' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math'; plan.days[0].title = title; plan.days[0].microTopic = '';
  plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
  const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  ok(await page.evaluate(k => sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest && c.q.realKind === k).length, kind) === 2, tag + ': two on the day');
  const show = async (seed, plain) => { await page.evaluate(([k, seed, plain]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; sessionCards[i].q.realPlain = plain; cardIndex = i; showNextCard(); }, [kind, seed, !!plain]); await page.waitForTimeout(450); };
  const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(700); await page.screenshot({ path: shots + '/' + kind + '-' + code + '-' + n + '.png' }); } };
  const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
  const clear = sel => page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1 && b.top >= 0; }, sel);
  const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
  const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
  const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
  const wide = () => page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.sp-card .em-op, .sp-card .em-row, .sp-card svg')].filter(e => e.offsetParent || e.ownerSVGElement === null).map(e => e.getBoundingClientRect().right - innerWidth)));
  let t, b, st;
  if (kind === 'limit') {
    for (const id of ['rice', 'bolt', 'rope']) { await show(seedFor('limit', t => t.id === id)); ok(await clear('#lm-a') && await wide() <= 1, tag + ' ' + id + ': story, line and first box above the footer'); await shot('0' + id); }
    await show(seedFor('limit', t => t.id === 'rice' && !t.pass && t.got < t.T)); t = await model(); b = await score();
    const inside = () => page.evaluate(() => { const c = document.querySelector('.sp-card').getBoundingClientRect(); return [...document.querySelectorAll('#kx-in input, #kx-in button')].every(e => e.getBoundingClientRect().right <= c.right + 1); });
    ok(await inside(), tag + ': the first box and Check fit inside the card');
    await put('lm-a', t.p); ok(/percent/.test(await text('kx-note')) && !(await text('kx-note')).includes(' ' + t.allow + ' '), tag + ': the percent typed as grams is named: ' + await text('kx-note'));
    await put('lm-a', t.allow); ok(await inside() && await page.locator('#lm-lo').count() === 1 && await page.locator('.lm-band').count() === 0, tag + ': then the two edges, not drawn yet');
    await put('lm-lo', t.lo); ok((await page.evaluate(() => document.activeElement.id)) === 'lm-hi', tag + ': Enter moves to the other edge');
    await put('lm-hi', t.hi); ok(await page.locator('.lm-band').count() === 1 && await page.locator('.lm-dot').count() === 1 && await clear('#lm-b0'), tag + ': the band draws and the bag lands on it'); await shot('1band');
    await page.click('#lm-b1'); ok(await wide() <= 1 && await page.evaluate(() => { const r = document.getElementById('lm-pc').getBoundingClientRect(), g = document.getElementById('lm-go').getBoundingClientRect(), c = document.querySelector('.sp-card').getBoundingClientRect(); return g.right <= c.right + 1 && r.width >= 56; }), tag + ': the percent box and Check fit inside the card'); ok(await clear('#lm-go') && /Not that one/.test(await text('kx-let')), tag + ': measuring against the wrong number is corrected'); await shot('2base');
    await put('lm-pc', t.d); ok(/how many/.test(await text('kx-note')), tag + ': grams typed as a percent: ' + await text('kx-note'));
    await put('lm-pc', t.pct + '%'); ok(await clear('#lm-n'), tag + ': then pass or fail'); await shot('3say');
    await page.click('#lm-n'); await page.waitForTimeout(250); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': the wrong base makes it a miss'); await shot('4after');
    await show(seedFor('limit', t => t.pass && t.got > t.T)); t = await model(); b = await score();
    await page.focus('#lm-a'); await page.keyboard.type(String(t.allow)); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    await page.keyboard.type(String(t.lo)); await page.keyboard.press('Enter'); await page.keyboard.type(String(t.hi)); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    await page.focus('#lm-b0'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); await page.keyboard.type(String(t.pct)); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    await page.focus('#lm-y'); await page.keyboard.press('Space'); await page.waitForTimeout(250); st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': all by keyboard, scores');
    await show(seedFor('limit', t => t.id === 'flour'), true); t = await model(); b = await score();
    ok(await page.locator('#lm-a').count() === 0 && await page.locator('#lm-lo').count() === 1, tag + ': with a method, no first step');
    await put('lm-lo', t.hi); await put('lm-hi', t.hi); await put('lm-lo', t.lo);
    ok(await page.locator('.lm-two').count() === 0 && await page.locator('#lm-pc').count() === 1, tag + ': with a method, no question about the base'); await shot('5plain');
    await put('lm-pc', t.pct); await page.click(t.pass ? '#lm-y' : '#lm-n'); await page.waitForTimeout(250);
    ok((await score())[0] && !/÷|×|divid|multipl/.test(await text('feedback-box')), tag + ': no way of working is shown');
  } else {
    for (const n of [5, 6, 8]) { await show(seedFor('cuts', t => t.n === n)); ok(await clear('#ct-fig') && await wide() <= 1, tag + ' ' + n + ': the figure fits'); await shot('0n' + n); }
    await show(seedFor('cuts', t => t.n === 8)); t = await model(); b = await score();
    ok(await page.locator('.ct-pt').count() === 7 && !(await page.evaluate(() => document.querySelector('.sp-card').textContent)).includes(String(t.sum)), tag + ': seven corners to tap, no total shown');
    const small = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.ct-hit')].map(c => c.getBoundingClientRect().width)));
    ok(small >= 38, tag + ': corners are big enough to tap (' + small.toFixed(0) + 'px)');
    await page.click('.ct-pt[data-j="1"]'); ok(/side/.test(await text('kx-note')) && await page.locator('.ct-cut').count() === 0, tag + ': the next-door corner is explained');
    for (let j = 2; j <= t.n - 2; j++) await page.click('.ct-pt[data-j="' + j + '"]');
    await page.waitForTimeout(350); ok(await page.locator('.ct-tri').count() === t.n - 2 && await clear('#ct-go'), tag + ': the triangles are coloured'); await shot('1cut');
    await put('ct-s', t.n * 180); ok(/triangle/.test(await text('kx-note')), tag + ': n × 180 is named'); await put('ct-s', t.sum); ok(await clear('#ct-go'), tag + ': then x'); await shot('2x');
    await put('ct-x', t.sum - t.x); ok(/left/.test(await text('kx-note')), tag + ': the sum of the others is named'); await put('ct-x', t.x + '°'); await page.waitForTimeout(250);
    st = await score(); ok(st[0] && st[1] === b[1] + 1 && (await text('ct-fig')).includes(t.x + '°'), tag + ': scores, and x is written on the shape'); await shot('3after');
    await show(seedFor('cuts', t => t.n === 6)); t = await model(); b = await score();
    for (let i = 0; i < t.n - 3; i++) { await page.focus('.ct-pt[data-j="' + (i + 2) + '"]'); await page.keyboard.press(i % 2 ? 'Space' : 'Enter'); await page.waitForTimeout(60); }
    await page.keyboard.type('1'); await page.keyboard.press('Enter'); await page.keyboard.type('2'); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    await page.keyboard.type(String(t.x)); await page.keyboard.press('Enter'); await page.waitForTimeout(250);
    st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': by keyboard; a total wrong twice is a miss');
    await show(seedFor('cuts', t => t.n === 7), true); t = await model(); b = await score();
    ok(await page.locator('.ct-pt').count() === 0 && await clear('#ct-go'), tag + ': with a method, nothing is cut'); await shot('4plain');
    await put('ct-x', t.x); await page.waitForTimeout(250); ok((await score())[1] === b[1] + 1 && !/triangle|× 180/.test(await text('feedback-box')), tag + ': with a method, no way of working');
  }
  ok((await text('feedback-box')).length > 40 && await wide() <= 1, tag + ': explained, no sideways scroll');
  const walk = await page.evaluate(k => { const q = { type: 'bigequation', question: k, equation: 'x', answer: '1', realKind: k, realSeed: 'x4' }, t = SFEqReal.model(q); q.explanation = k === 'limit' ? SFEqReal.whyLimit(t) : SFEqReal.whyCuts(t); const s = SFWhiteboard.fromWrongAnswer(q, {}); return { type: s && s.type, text: JSON.stringify(s), right: correctAnswerText(q), sc: JSON.stringify(chatScene()) }; }, kind);
  ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right + walk.sc), tag + ': walkthrough, tutor and results line (' + walk.right + ')');
  ok(!errors.length, tag + ': no page errors ' + errors.join('|')); await browser.close();
};
(async () => {
  const jobs = [];
  for (const [title, kind] of [['Percent error', 'limit'], ['Polygon angles', 'cuts']]) { if (process.env.SF_ONLY && process.env.SF_ONLY !== kind) continue;
    for (const s of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) { const code = s[0] + (s[2] ? 'd' : s[4] ? 'r' : ''); if (!process.env.SF_SIZE || process.env.SF_SIZE === code) jobs.push([title, kind, s]); } }
  if (!jobs.length) ok(false, 'no size or kind matched: nothing was tested');
  for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(j => one(...j).catch(e => ok(false, j[1] + ' ' + j[2][0] + ' ' + e.message.slice(0, 300)))));
  DONE();
})();
