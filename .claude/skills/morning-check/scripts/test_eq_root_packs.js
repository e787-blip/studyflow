// "Square it up" (square and cube roots) and "Make them match" (packs that match,
// bags that are equal), sf-eqreal.js + lesson.html, Dec 27, and the titles that
// got a card about something else. SF_RULES=1 stops before the page checks.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
const gcd = (a, b) => b ? gcd(b, a % b) : a;
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, G = global.window.SFMathGen, K = R.kindsFor;

/* A card about something else is worse than none. */
for (const [t, not] of [['Irrational numbers', 'net'], ['Rational and irrational numbers', 'net'], ['Percent error', 'price'], ['Percent error', 'twice'],
  ['Compound probability', 'chance'], ['Work rate problems', 'ratio'], ['Midpoint and distance', 'alone'], ['Scatter plots and line of best fit', 'rule'], ['Parallel and perpendicular lines', 'rule']]) {
  ok(!K(t).includes(not), 'no ' + not + ' card on ' + t + ' (' + K(t) + ')');
}
ok(K('Rational numbers').includes('net') && K('Probability').includes('chance') && K('Unit rates').includes('ratio') && K('Speed distance time').includes('alone') && K('Linear functions').includes('rule'), 'the cards those rules belong to still come up');

ok(!!(R.root && R.packs), 'sf-eqreal.js has root and packs');
if (!(R.root && R.packs)) { console.log('EQ ROOT PACKS FAILED'); process.exit(1); }

let bad = [], vs = {}, ids = {};
for (let i = 0; i < 4000; i++) {
  const t = R.root('r' + i + '|b' + (i % 2)); if (!t) { bad.push('null ' + i); continue; }
  vs[t.v] = (vs[t.v] || 0) + 1; ids[t.id] = 1;
  const nums = (t.text.replace(/,/g, '').match(/\d+/g) || []).map(Number);
  if (nums.length !== 1 || nums[0] !== t.A) bad.push('story ' + i + ' ' + t.text);
  const deg = t.v === 'cube' ? 3 : 2, x = Math.pow(t.A, 1 / deg);
  const want = t.v === 'est' ? Math.round(x * 10) / 10 : Math.round(x), on = t.v === 'est' ? x : want;
  if (Math.abs(want - t.answer) > 1e-9) bad.push('answer ' + i + ' ' + t.A + ' ' + t.answer);
  if (t.v !== 'est' && Math.pow(t.answer, deg) !== t.A) bad.push('not exact ' + i);
  if (t.v === 'est') {
    if (Number.isInteger(x) || Number.isInteger(x * 10)) bad.push('not irrational ' + i + ' ' + t.A);
    if (t.gap !== Math.floor(x) || t.tenth !== Math.floor(x * 10 - t.gap * 10)) bad.push('gaps ' + i);
    /* the two ends the card compares must agree with the rounding */
    const a = t.gap + t.tenth / 10, b = a + .1, closer = t.A - a * a < b * b - t.A ? a : b;
    if (Math.abs(closer - t.answer) > 1e-9) bad.push('closer end disagrees ' + i + ' ' + t.A);
  }
  if (t.ticks.length !== 8 || t.ticks.some((n, j) => n !== t.ticks[0] + j) || t.ticks[0] < 1 || !(t.ticks[0] <= on && on <= t.ticks[7])) bad.push('line ' + i + ' ' + t.ticks);
  const good = t.opts.filter(o => o.id === 'ok');
  if (t.opts.length !== 3 || good.length !== 1 || new Set(t.opts.map(o => o.txt)).size !== 3 || good[0].txt.indexOf('= ' + t.A) < 0) bad.push('equations ' + i);
  if (/undefined|NaN/.test(t.text + R.whyRoot(t))) bad.push('text ' + i);
  if (new RegExp('(^|\\D)' + t.answer + '(\\D|$)').test(t.text)) bad.push('answer printed ' + i + ' ' + t.text);
}
ok(!bad.length, '4000 roots: answers worked out again, one true equation, the line holds the root ' + bad.slice(0, 4));
ok(['sq', 'est', 'cube'].every(v => vs[v] > 700) && Object.keys(ids).length >= 8, 'squares, estimates and cubes, eight or more stories ' + JSON.stringify(vs));
ok([...Array(300)].every((_, i) => R.root('q' + i + '|b0').v !== R.root('q' + i + '|b1').v), 'two on one day are never the same kind');
ok([...Array(400)].every((_, i) => R.root('e' + i + '|est').v === 'est' && R.root('c' + i + '|cube').v === 'cube'), 'a seed can ask for its kind');

bad = []; vs = {}; ids = {};
for (let i = 0; i < 4000; i++) {
  const t = R.packs('p' + i + '|b' + (i % 2)); if (!t) { bad.push('null ' + i); continue; }
  vs[t.v] = (vs[t.v] || 0) + 1; ids[t.id] = 1;
  const n = (t.text.replace(/,/g, '').match(/\d+/g) || []).map(Number);
  if (n.length !== 2 || !n.includes(t.a) || !n.includes(t.b)) bad.push('story ' + i + ' ' + t.text);
  if (t.v === 'lcm') {
    const l = t.a * t.b / gcd(t.a, t.b);
    if (l !== t.match) bad.push('lcm ' + i);
    if (l === t.a || l === t.b || l > 96) bad.push('lcm too easy or too long ' + i + ' ' + t.a + ',' + t.b);
    const m = (t.ask.match(/\d+/g) || []).map(Number);
    const want = t.pa ? l / t.a * t.pa + l / t.b * t.pb : l / t.a + l / t.b;
    if (want !== t.answer || (t.pa && (!m.includes(t.pa) || !m.includes(t.pb)))) bad.push('lcm answer ' + i + ' ' + t.ask);
  } else {
    const g = gcd(t.a, t.b);
    if (g !== t.match || g < 4 || t.a === t.b) bad.push('gcf ' + i + ' ' + t.a + ',' + t.b);
    if (t.each[0] !== t.a / g || t.each[1] !== t.b / g) bad.push('each ' + i);
    for (const [bags, x, y] of [[g, t.each[0], t.each[1]]]) if (!R.judgeBags(String(x), String(y), t) || R.judgeBags(String(x + 1), String(y), t) || R.judgeBags(String(y), String(x), t) !== (x === y)) bad.push('judge ' + i);
    const s = R.bagTry(g + 1, t); if (!(s.left[0] || s.left[1]) && (t.a % (g + 1) || t.b % (g + 1))) bad.push('try ' + i);
    for (let k = g + 1; k <= Math.min(t.a, t.b); k++) { const r = R.bagTry(k, t); if (!r.left[0] && !r.left[1]) bad.push('a bigger number of bags works ' + i); }
    const low = R.bagTry(2, t); if (low.per[0] * 2 + low.left[0] !== t.a || low.per[1] * 2 + low.left[1] !== t.b) bad.push('bag sums ' + i);
  }
  if (/undefined|NaN/.test(t.text + t.ask + R.whyPacks(t))) bad.push('text ' + i);
}
ok(!bad.length, '4000 packs and bags: worked out again from the story ' + bad.slice(0, 4));
ok(vs.lcm > 1500 && vs.gcf > 1500 && Object.keys(ids).length >= 8, 'both kinds, eight or more stories ' + JSON.stringify(vs));
ok([...Array(300)].every((_, i) => R.packs('q' + i + '|b0').v !== R.packs('q' + i + '|b1').v), 'two on one day are one of each');
ok([...Array(300)].every((_, i) => R.packs('l' + i + '|lcm').v === 'lcm' && R.packs('g' + i + '|gcf').v === 'gcf'), 'a seed can ask for its kind');

for (const t of ['Square roots', 'Square roots and cube roots', 'Cube roots', 'Estimating square roots', 'Irrational numbers', 'Rational and irrational numbers', 'Perfect squares', 'Approximating square roots']) ok(K(t).join() === 'root', 'Square it up: ' + t + ' (' + K(t) + ')');
for (const t of ['Simplifying square roots', 'Radical equations', 'Adding and subtracting radicals', 'Solving quadratics with square roots', 'Perfect square trinomials', 'Rational exponents', 'Least squares regression', 'Rationalizing denominators', 'Multiplying square roots']) ok(!K(t).includes('root'), 'no Square it up: ' + t + ' (' + K(t) + ')');
for (const t of ['Greatest common factor', 'Least common multiple', 'GCF and LCM', 'Factors and multiples', 'Math: GCF and LCM', 'Common multiples', 'Common factors']) ok(K(t).join() === 'packs', 'Make them match: ' + t + ' (' + K(t) + ')');
for (const t of ['Factoring out the GCF', 'Factoring polynomials by greatest common factor', 'Least common denominator', 'Prime factorization', 'GCF of monomials']) ok(!K(t).includes('packs'), 'no Make them match: ' + t + ' (' + K(t) + ')');
for (const t of ['Square roots', 'Cube roots', 'Perfect squares', 'Irrational numbers']) ok(G.topicFor(t) === 'radicals', 'the roots family: ' + t + ' (' + G.topicFor(t) + ')');
for (const [t, w] of [['Perfect square trinomials', 'quadratics'], ['GCF and LCM', 'numbers'], ['Rational numbers', '']]) ok(G.topicFor(t) === w, 'family of ' + t + ' stays ' + (w || 'none') + ' (' + G.topicFor(t) + ')');

const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind, v] of [['Square roots', 'root', ['sq', 'est']], ['Cube roots', 'root', ['cube']], ['Estimating square roots', 'root', ['est']], ['Least common multiple', 'packs', ['lcm']], ['Greatest common factor', 'packs', ['gcf']], ['GCF and LCM', 'packs', ['lcm', 'gcf']]]) for (const method of [false, true]) {
  const d = day(); R.assign(d, { title, dayIndex: 1, method });
  const got = d.filter(x => x.q.realKind === kind).map(x => R.model(x.q).v);
  /* A teacher's method: packs and the tenths squeeze teach their own way, so they stay off. */
  const want = !method ? v : kind === 'packs' ? [] : v.filter(x => x !== 'est');
  ok(want.length ? got.length >= 1 && got.length <= 2 && got.every(g => want.includes(g)) && (method || v.length < 2 || got.length < 2 || got[0] !== got[1]) : got.length === 0, title + (method ? ' with a method' : '') + ': ' + (got.join() || 'none'));
  /* The saved card must make sense alone: its answer worked out from its own question. */
  for (const c of d.filter(x => x.q.realKind === 'packs')) {
    const t = R.model(c.q), e = c.q.equation, n = (e.replace(/,/g, '').match(/\d+/g) || []).map(Number), [a, b] = n;
    const g = gcd(a, b), l = a * b / g;
    const want = t.v === 'gcf' ? g : t.pa ? l / a * n[2] + l / b * n[3] : l / a + l / b;
    ok(String(want) === c.q.answer, title + ': the saved question gives its own answer (' + want + ' / ' + c.q.answer + ') ' + e);
    ok(t.v !== 'lcm' || !/when do they/i.test(e), title + ': does not ask "when" and answer with a count: ' + e);
  }
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ ROOT PACKS FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }

const seedFor = (kind, pred) => { for (let i = 0; i < 1500; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY, size = process.env.SF_SIZE;
  for (const [title, kind] of [['Square roots', 'root'], ['GCF and LCM', 'packs']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqr' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, height, dark, touch, reduced] of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) {
      const code = width + (dark ? 'd' : reduced ? 'r' : ''); if (size && size !== code) continue;
      const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: NONE });
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      const tag = code + ' ' + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations, ' + info.real.filter(k => k === kind).length + ' cards)');
      const show = async seed => { await page.evaluate(([k, seed]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; cardIndex = i; showNextCard(); }, [kind, seed]); await page.waitForTimeout(500); };
      const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(700); await page.screenshot({ path: shots + '/' + kind + '-' + code + '-' + n + '.png' }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const clear = sel => page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1; }, sel);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(150); };
      const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
      const tap = async (sel, ms) => { await page.click(sel); await page.waitForTimeout(ms || 250); };
      /* nothing spills out of its button, and no two buttons touch */
      const fit = sel => page.evaluate(sel => { const B = [...document.querySelectorAll(sel)].filter(b => b.offsetParent), bad = []; B.forEach((b, i) => { const r = document.createRange(); r.selectNodeContents(b); if (r.getBoundingClientRect().width > b.clientWidth - 1) bad.push('spill ' + b.textContent); const a = b.getBoundingClientRect(); B.slice(i + 1).forEach(c => { const q = c.getBoundingClientRect(); if (a.left < q.right - .5 && q.left < a.right - .5 && a.top < q.bottom - .5 && q.top < a.bottom - .5) bad.push(b.textContent + '|' + c.textContent); }); }); return bad; }, sel);
      let t, b, st;
      if (kind === 'root') {
        const eq = async id => { const i = await page.evaluate(id => window._rtState.t.opts.findIndex(o => o.id === id), id); await tap('.rt-eqs [data-i="' + i + '"]', 500); };
        const tick = (n, ms) => tap('.rt-line [data-n="' + n + '"]', ms);
        // 1. a perfect square
        await show(seedFor('root', t => t.v === 'sq')); t = await model(); b = await score();
        ok(await page.locator('.rt-eqs .em-op').count() === 3 && await clear('.rt-eqs'), tag + ': three equations above the footer'); await shot('1start');
        ok(!new RegExp('(^|\\D)' + t.answer + '(\\D|$)').test(await page.evaluate(() => document.querySelector('.sp-card').innerText)), tag + ': the side length is nowhere on the card');
        await eq('per'); ok(/distance around/.test(await text('rt-note')) && !(await score())[0], tag + ': four times the side is named');
        await page.waitForTimeout(2000); ok(/distance around/.test(await text('rt-note')), tag + ': and the reason is still there to read');
        ok((await fit('.rt-line .rt-b')).length === 0 && await clear('.rt-line'), tag + ': the numbers fit, above the footer ' + await fit('.rt-line .rt-b'));
        const miss = t.ticks.find(n => n !== t.answer && n > t.answer) || t.ticks.find(n => n !== t.answer);
        await tick(miss); ok(new RegExp(miss + ' × ' + miss + ' = ' + miss * miss).test(await text('rt-note')), tag + ': a wrong number is squared and shown'); await shot('2miss');
        await tick(t.answer, 600); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': found, and the wrong equation still counts'); await shot('3done');
        // 2. an estimate: gap, tenth, closer end
        await show(seedFor('root', t => t.v === 'est')); t = await model(); b = await score();
        await eq('ok'); await page.waitForTimeout(500);
        ok(await page.locator('.rt-line .rt-b').count() === 7 && (await fit('.rt-line .rt-b')).length === 0, tag + ': seven gaps between whole numbers ' + await fit('.rt-line .rt-b')); await shot('4gaps');
        await tick(t.gap, 700);
        await page.waitForTimeout(1500); ok(/in between/.test(await text('rt-note')), tag + ': why that gap stays on screen');
        ok(await page.locator('.rt-line .rt-b').count() === 10 && (await fit('.rt-line .rt-b')).length === 0 && await clear('.rt-line'), tag + ': it zooms to ten tenths ' + await fit('.rt-line .rt-b')); await shot('5tenths');
        const a = +(t.gap + t.tenth / 10).toFixed(1);
        await tick(+(t.gap + (t.tenth ? 0 : 9) / 10).toFixed(1)); ok(/² = /.test(await text('rt-note')), tag + ': a wrong tenth is squared and shown');
        await tick(a, 700); ok(await page.locator('.rt-ends .em-op').count() === 2 && await clear('.rt-ends'), tag + ': which end is closer'); await shot('6ends');
        const i = await page.evaluate(v => [...document.querySelectorAll('.rt-ends .em-op')].findIndex(x => +x.getAttribute('data-n') === v), t.answer);
        await tap('.rt-ends .em-op >> nth=' + i, 600); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': a wrong tenth counts'); await shot('7after');
        // 3. a cube, all right first time, by keyboard
        await show(seedFor('root', t => t.v === 'cube')); t = await model(); b = await score();
        const gi = await page.evaluate(() => window._rtState.t.opts.findIndex(o => o.id === 'ok'));
        await page.focus('.rt-eqs [data-i="' + gi + '"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
        ok(await page.evaluate(() => !!document.activeElement.closest('.rt-line')), tag + ': the focus moves to the number line');
        await page.focus('.rt-line [data-n="' + t.answer + '"]'); await page.keyboard.press('Space'); await page.waitForTimeout(500);
        st = await score(); ok(st[0] && st[1] === b[1] + 1, tag + ': keyboard all the way, and it scores');
      }
      if (kind === 'packs') {
        const add = async (r, n) => { for (let i = 0; i < n; i++) await tap('.pk-add[data-r="' + r + '"]', 60); };
        await show(seedFor('packs', t => t.v === 'lcm' && t.pa && t.match / Math.min(t.a, t.b) >= 4)); t = await model(); b = await score();
        ok(await page.locator('#pk-check').isDisabled(), tag + ': nothing to check before a pack is added'); ok(await clear('#pk-check'), tag + ': the buttons are above the footer'); await shot('1start');
        await add(0, 1); ok(await page.locator('#pk-check').isDisabled(), tag + ': one row is not a match');
        await add(1, 1); ok(!(await page.locator('#pk-check').isDisabled()), tag + ': both rows filled');
        await tap('#pk-check'); ok(/Not level/.test(await text('pk-note')), tag + ': unequal rows are named');
        await add(0, 2 * t.match / t.a - 1); await add(1, 2 * t.match / t.b - 1); ok((await text('pk-t0')) === String(2 * t.match) && (await text('pk-t1')) === String(2 * t.match), tag + ': totals follow the packs');
        await shot('2rows');
        ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, tag + ': a long row does not push the page sideways');
        await tap('#pk-check'); ok(/sooner/.test(await text('pk-note')), tag + ': a later match is told there is a smaller one');
        for (let i = 0; i < t.match / t.a; i++) await tap('.pk-less[data-r="0"]', 60);
        for (let i = 0; i < t.match / t.b; i++) await tap('.pk-less[data-r="1"]', 60);
        await tap('#pk-check', 600); ok(await page.locator('#pk-box').count() === 1 && await clear('#pk-go'), tag + ': now the second question'); await shot('3ask');
        await put('pk-box', t.match / t.a + t.match / t.b); await put('pk-box', t.answer); await page.waitForTimeout(400);
        st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': the later match counts'); await shot('4after');
        // bags
        await show(seedFor('packs', t => t.v === 'gcf' && t.match >= 8)); t = await model(); b = await score();
        const dial = async n => { const now = +(await text('pk-n')); const sel = n > now ? '#pk-plus' : '#pk-minus'; for (let i = 0; i < Math.abs(n - now); i++) await tap(sel, 30); };
        ok(await clear('#pk-try'), tag + ': the dial is above the footer'); await shot('5bags');
        await dial(t.match + 1); await tap('#pk-try'); ok(/left over/.test(await text('pk-note')), tag + ': leftovers are shown'); await shot('6left');
        await dial(2); ok((await text('pk-note')) === '', tag + ': a new number clears the old result');
        const small = [2, 3, 4].find(k => k < t.match && !(t.a % k) && !(t.b % k));
        if (small) { await dial(small); await tap('#pk-try'); await tap('#pk-use'); ok(/but you can make more/.test(await text('pk-note')), tag + ': fewer bags than possible is named'); }
        await dial(t.match); await tap('#pk-try'); await tap('#pk-use', 600);
        ok(await page.locator('#pk-x').count() === 1 && await clear('#pk-go'), tag + ': then the brackets to fill'); await shot('7brackets');
        await page.fill('#pk-x', String(t.each[1] + 1)); await page.fill('#pk-y', String(t.each[0])); await page.press('#pk-y', 'Enter'); await page.waitForTimeout(150);
        ok(!(await score())[0] && /multiply/.test(await text('pk-note')), tag + ': wrong numbers get a second try');
        await page.fill('#pk-x', String(t.each[0])); await page.fill('#pk-y', String(t.each[1])); await page.press('#pk-x', 'Enter'); await page.waitForTimeout(400);
        st = await score(); ok(st[0] && (small ? st[2] === b[2] + 1 : st[1] === b[1] + 1), tag + ': finished'); await shot('8after');
      }
      ok((await text('feedback-box')).length > 40, tag + ': it is explained');
      const walk = await page.evaluate(k => {
        const q = { type: 'bigequation', question: k, equation: 'x', answer: '1', realKind: k, realSeed: 'x4' };
        const t = SFEqReal.model(q); q.explanation = k === 'root' ? SFEqReal.whyRoot(t) : SFEqReal.whyPacks(t);
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ ROOT PACKS FAILED' : 'EQ ROOT PACKS OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ ROOT PACKS FAILED'); process.exit(1); });
