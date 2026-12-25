// "What goes first?" and "Wrap the box" (sf-eqreal.js + lesson.html), Dec 25.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal, K = R.kindsFor, topic = global.window.SFMathGen.topicFor;

// titles that used to get the wrong card, or the wrong family of equations
for (const [t, no] of [['Geometric sequences', 'units'], ['Trigonometric ratios', 'units'], ['Symmetric figures', 'units'], ['Quadratic formula', 'alone'],
  ['Arc length and sector area', 'alone'], ['Parallel lines and transversals', 'rule'], ['Transformations on the coordinate plane', 'rule'], ['Distance formula', 'rule'],
  ['Midpoint formula', 'rule'], ['Mean absolute deviation', 'avg'], ['Surface area of prisms', 'box'], ['Surface area', 'alone']]) ok(!K(t).includes(no), t + ': no ' + no + ' card (' + K(t) + ')');
for (const [t, yes] of [['The metric system', 'units'], ['Metric units', 'units'], ['Rearranging formulas', 'alone'], ['Mean and average', 'avg'], ['Linear functions', 'rule'], ['Distance, rate and time', 'alone'], ['Area and perimeter formulas', 'alone'], ['Surface area and volume', 'box']]) ok(K(t).includes(yes), t + ': still gets ' + yes + ' (' + K(t) + ')');
ok(topic('Arithmetic sequences') !== 'arithmetic' && topic('Parallel lines and transversals') !== 'lines' && topic('Transformations on the coordinate plane') !== 'lines', 'sequences, transversals and transformations are not told to be order of operations or slope');
ok(topic('Transformations of quadratic functions') === 'quadratics' && topic('Exponential functions and geometric sequences') === 'exponents', 'a sequence or transformation title keeps a family that fits');
ok(topic('Order of operations') === 'arithmetic' && topic('Graphing lines') === 'lines' && topic('Coordinate plane') === 'lines' && topic('Midpoint formula') === 'lines', 'the families that were right stay');

ok(!!(R && R.order && R.wrap), 'sf-eqreal.js has order and wrap');
if (!(R && R.order && R.wrap)) { console.log('EQ ORDER WRAP FAILED'); process.exit(1); }

// ── order of operations: every road through the problem, against JavaScript's own arithmetic
const js = s => Function('return ' + s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '**2'))();
let bad = [], ids = {}, traps = {};
for (let i = 0; i < 2000; i++) {
  const t = R.order('o' + i); if (!t) { bad.push('null ' + i); continue; }
  ids[t.id] = 1;
  const right = t.opts.filter(o => o.ok);
  if (right.length !== 1 || t.opts.length !== 3 || right[0].txt !== t.expr) bad.push('options ' + i);
  if (js(t.expr) !== t.answer || !Number.isInteger(t.answer) || t.answer <= 0) bad.push('answer ' + i + ' ' + t.expr);
  if (t.opts.some(o => !o.ok && (js(o.txt) === t.answer || !o.why))) bad.push('a wrong option is worth the answer ' + i);
  if (new Set(t.opts.map(o => o.txt)).size < 3) bad.push('twin options ' + i);
  // walk every state the learner can reach
  const seen = new Set();
  const go = tree => {
    const toks = R.orderShow(tree), key = toks.map(x => x.t).join(' ');
    if (seen.has(key)) return; seen.add(key);
    const ops = toks.filter(x => x.op);
    if (!ops.length) { if (tree.v !== t.answer) bad.push('ends on ' + tree.v + ' ' + i); return; }
    if (!ops.some(o => o.ready)) bad.push('stuck ' + key);
    ops.forEach(o => {
      if (o.ready) {
        const p = R.orderPart(tree, o.id);
        if (js(p.txt) !== p.value || !Number.isInteger(p.value) || p.value < 0) bad.push('part ' + p.txt);
        if (R.orderSlip(tree, o.id)) bad.push('a right tap is named a slip ' + key);
        const next = R.orderDo(tree, o.id);
        if (js(R.orderShow(next).map(x => x.t).join(' ')) !== t.answer) bad.push('a legal step changes the value ' + key);
        go(next);
      } else {
        const s = R.orderSlip(tree, o.id); traps[s] = 1; if (!s) bad.push('unnamed ' + key);
        // doing it anyway with the numbers either side must give a different value
        const j = toks.indexOf(o), a = toks[j - 1], b = toks[j + 1];
        if (a && b && /^\d+²?$/.test(a.t) && /^\d+²?$/.test(b.t)) {
          const v = js(toks.map((x, k) => k === j - 1 ? '((' + x.t : k === j + 1 ? x.t.replace('²', '') + ')' + (/²/.test(x.t) ? '**2' : '') + ')' : x.t).join(' '));
          if (v === t.answer) bad.push('a wrong tap still works ' + key + ' at ' + o.t);
        }
      }
    });
  };
  go(R.orderTree(t.expr));
  if (new RegExp('(^|\\D)' + t.answer + '(\\D|$)').test(t.text)) bad.push('answer in the story ' + i + ' ' + t.text);
  if (/undefined|NaN|pemdas|bodmas/i.test(t.text + R.whyOrder(t))) bad.push('text ' + i);
}
ok(!bad.length, '2000 stories: every road ends on the answer, every wrong tap is named and would change it ' + bad.slice(0, 5));
ok(Object.keys(ids).length >= 7 && ['bracket', 'times', 'left', 'power'].every(k => traps[k]), 'seven stories and all four traps (' + Object.keys(ids) + ' / ' + Object.keys(traps) + ')');
const two = R.orderTree('3 × 4 + 10 ÷ 2');
ok(R.orderShow(two).filter(x => x.op && x.ready).length === 2, 'two right first moves both count');

// ── surface area: rebuilt face by face
bad = []; ids = {}; const covers = {};
for (let i = 0; i < 3000; i++) {
  const t = R.wrap('w' + i); if (!t) { bad.push('null ' + i); continue; }
  ids[t.id] = 1; covers[t.cover.length] = 1;
  const size = { front: t.l * t.h, back: t.l * t.h, left: t.w * t.h, right: t.w * t.h, top: t.l * t.w, bottom: t.l * t.w };
  const sum = t.cover.reduce((s, f) => s + size[f], 0), all = 2 * (t.l * t.h + t.w * t.h + t.l * t.w), vol = t.l * t.w * t.h;
  if (sum !== t.answer) bad.push('total ' + i);
  if (t.ask.some(f => t.area[f] !== size[f] || !t.cover.includes(f)) || new Set(t.ask.map(f => size[f])).size !== t.ask.length) bad.push('asked faces ' + i);
  const once = t.ask.reduce((s, f) => s + size[f], 0);
  if ([vol, once].includes(t.answer) || (t.cover.length < 6 && all === t.answer) || new Set([t.l, t.w, t.h]).size < 3) bad.push('a slip equals the answer ' + i);
  if (R.wrapSlip(String(once), t) !== 'once') bad.push('once ' + i);
  if (vol !== once && R.wrapSlip(String(vol), t) !== 'vol') bad.push('vol ' + i);
  if (t.cover.length < 6 && ![vol, once].includes(all) && R.wrapSlip(String(all), t) !== 'all') bad.push('all ' + i);
  if (R.wrapSlip(String(t.l + t.w + t.h), t) !== 'edges' || R.wrapSlip(String(t.l * t.w), t) !== 'one') bad.push('edges or one face ' + i);
  if (R.wrapSlip(String(t.answer), t)) bad.push('right named a slip ' + i);
  const nums = (t.text.match(/\d+/g) || []).map(Number);
  if (![t.l, t.w, t.h].every(n => nums.includes(n)) || nums.includes(t.answer)) bad.push('story numbers ' + i);
  if (Math.min(t.l, t.w, t.h) < 0.3 * (t.l + t.w) || 2 * t.w + t.h > 1.7 * (t.l + t.w)) bad.push('a face too small to tap ' + i);
  if (/undefined|NaN/.test(t.text + t.q + R.whyWrap(t))) bad.push('text ' + i);
}
ok(!bad.length, '3000 boxes: totals added up again face by face, slips never right ' + bad.slice(0, 5));
ok(Object.keys(ids).length >= 6 && covers[4] && covers[5] && covers[6], 'six or more stories covering 4, 5 and 6 faces (' + Object.keys(ids) + ')');

for (const t of ['Order of operations', 'PEMDAS', 'Using the order of operations', 'Numerical expressions', 'Evaluating numerical expressions', 'Order of Operations with Exponents']) ok(K(t).includes('order'), 'gets What goes first?: ' + t + ' (' + K(t) + ')');
for (const t of ['Arithmetic sequences', 'Multi-step equations', 'Order of operations with fractions', 'Order of operations with integers', 'Algebraic expressions', 'Rational expressions', 'Orders of magnitude']) ok(!K(t).includes('order'), 'no What goes first?: ' + t + ' (' + K(t) + ')');
for (const t of ['Surface area', 'Surface area of prisms', 'Surface Area of Rectangular Prisms Using Nets', 'Nets of 3D shapes', 'Surface area and volume']) ok(K(t).includes('wrap'), 'gets Wrap the box: ' + t + ' (' + K(t) + ')');
for (const t of ['Surface area of cylinders', 'Surface area of cones and spheres', 'Surface area of pyramids', 'Volume of prisms', 'Internet safety', 'Area of triangles', 'Magnets', 'Surface area to volume ratio', 'Net force', 'Surface area of triangular prisms']) ok(!K(t).includes('wrap'), 'no Wrap the box: ' + t + ' (' + K(t) + ')');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Order of operations', 'order'], ['Surface area of prisms', 'wrap']]) for (const method of [false, true]) {
  const d = day(); R.assign(d, { title, dayIndex: 1, method });
  const c = d.filter(x => x.q.realKind === kind).length, want = !method || kind === 'order';
  ok(want ? c >= 1 && c <= 2 : c === 0, kind + ': ' + c + ' on its day' + (method ? " with the teacher's method" : '') + ', still ' + d.length + ' equations');
}
if (process.env.SF_RULES) { console.log(fails ? 'EQ ORDER WRAP FAILED' : 'rules ok'); process.exit(fails ? 1 : 0); }
const seedFor = (kind, pred) => { for (let i = 0; i < 2000; i++) { const s = 'ts' + i, t = R[kind](s); if (t && pred(t)) return s; } throw new Error('no seed'); };
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS, only = process.env.SF_ONLY;
  for (const [title, kind] of [['Order of operations', 'order'], ['Surface area of prisms', 'wrap']]) {
    if (only && only !== kind) continue;
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqo' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, height, dark, touch, reduced] of [[320, 640, false, true], [375, 812, true, true], [1280, 800, false, false], [375, 812, false, true, true]]) {
      if (process.env.SF_SIZE && process.env.SF_SIZE !== width + (dark ? 'd' : reduced ? 'r' : '')) continue;   // one size at a time, so they can run side by side
      const { page, errors, browser } = await h.open({ plan, day: 0, width, height, dark, touch, mock: NONE });
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      const tag = width + (dark ? ' dark ' : reduced ? ' reduced ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = async seed => { await page.evaluate(([k, seed]) => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); sessionCards[i].q.realSeed = seed; cardIndex = i; showNextCard(); }, [kind, seed]); await page.waitForTimeout(500); };
      const shot = async n => { if (shots && !reduced) { await page.waitForTimeout(800); await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-' + n + '.png' }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const clear = id => page.evaluate(id => { const b = document.getElementById(id).getBoundingClientRect(), f = document.querySelector('#session-card .card-footer').getBoundingClientRect(); return b.bottom <= f.top + 1; }, id);
      const over = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const score = () => page.evaluate(() => [currentAnswered, correctCount, wrongItems.length]);
      const put = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(120); };
      let b;
      if (kind === 'order') {
        const model = () => page.evaluate(() => { const t = SFEqReal.model(currentCard.q); return { ...t, right: t.opts.findIndex(o => o.ok) }; });
        const part = () => page.evaluate(() => { const st = window._ooState, r = SFEqReal.orderShow(st.tree).filter(x => x.op && x.ready); return r.length ? { id: r[0].id, ...SFEqReal.orderPart(st.tree, r[0].id) } : null; });
        const begin = async i => { await page.click('#oo-in .em-op[data-i="' + i + '"]'); await page.waitForTimeout(1800); ok(!(await page.locator('#oo-in').isVisible()) && !(await page.evaluate(() => document.activeElement.classList.contains('oo-op'))), tag + ': the choices are put away and no operation is ringed as a clue'); };
        const tap = async id => { await page.click('#oo-line [data-id="' + id + '"]'); await page.waitForTimeout(120); };
        // a clean run
        await show(seedFor('order', t => t.id === 'pizza')); let t = await model(); b = await score();
        ok(!(await text('session-card')).includes('$' + t.answer + ' '), tag + ': the answer is not on the card'); await shot('1pick');
        await begin(t.right); ok(await page.locator('#oo-line .oo-op').count() === 3 && await clear('oo-line'), tag + ': three operations to tap, above the footer');
        ok(await page.evaluate(() => { const r = [...document.querySelectorAll('#oo-line > *')].map(x => x.getBoundingClientRect()); return r.every(x => Math.abs(x.top + x.height / 2 - r[0].top - r[0].height / 2) < 3) && [...document.querySelectorAll('.oo-op')].every(x => x.getBoundingClientRect().width >= 44 && x.getBoundingClientRect().height >= 44); }), tag + ': the line fits on one row, buttons 44px or more'); await shot('2line');
        const wrong = await page.evaluate(() => SFEqReal.orderShow(window._ooState.tree).find(x => x.op && !x.ready && SFEqReal.orderSlip(window._ooState.tree, x.id) === 'bracket').id);
        await tap(wrong); ok(/brackets comes first/.test(await text('oo-note')) && !(await page.locator('#oo-box').count()), tag + ': an early tap is named, nothing is worked out yet'); await shot('3early');
        let p = await part(); await tap(p.id); ok(await page.locator('#oo-box').count() === 1 && await clear('oo-go'), tag + ': the right one opens its box, Check above the footer'); await shot('4box');
        await put('oo-box', p.value + 1); ok(/again/.test(await text('oo-note')), tag + ': one more try at the sum');
        await put('oo-box', p.value); ok(await page.locator('.oo-past').count() === 1 && await page.locator('.oo-n.is-new').textContent() === String(p.value), tag + ': the line gets shorter, the old one stays above'); await shot('5next');
        for (let k = 0; k < 5 && (p = await part()); k++) { await tap(p.id); await put('oo-box', p.value); }
        await page.waitForTimeout(300);
        let st = await score(); ok(st[0] && st[1] === b[1] + 1 && (await text('oo-line')) === '= ' + t.pre + t.answer, tag + ': slips fixed on their retry still score, and it ends on the answer'); await shot('6after');
        // the wrong line, then two early taps
        await show(seedFor('order', t => t.id === 'garden')); t = await model(); b = await score();
        await begin((t.right + 1) % 3); ok((await text('oo-note')).length > 15, tag + ': a wrong line says why');
        const times = await page.evaluate(() => SFEqReal.orderShow(window._ooState.tree).find(x => x.op === '×').id);
        await tap(times); ok(/small ²/.test(await text('oo-note')), tag + ': multiplying before squaring is named'); await tap(times);
        ok(await page.locator('#oo-box').count() === 1 && /²/.test(await page.getAttribute('#oo-box', 'aria-label')), tag + ': a second early tap shows the right one');
        p = await page.evaluate(() => SFEqReal.orderPart(window._ooState.tree, window._ooState.on)); await put('oo-box', 2 * Math.sqrt(p.value)); ok(/doubles/.test(await text('oo-note')), tag + ': doubling instead of squaring is named');
        await put('oo-box', p.value); for (let k = 0; k < 5 && (p = await part()); k++) { await tap(p.id); await put('oo-box', p.value); }
        await page.waitForTimeout(300); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': that is a miss'); await shot('7miss');
        // two right first moves, by keyboard only
        await show(seedFor('order', t => t.id === 'job')); t = await model(); b = await score(); await begin(t.right);
        const last = await page.evaluate(() => { const r = SFEqReal.orderShow(window._ooState.tree).filter(x => x.op && x.ready); const l = r[r.length - 1]; return { n: r.length, id: l.id, ...SFEqReal.orderPart(window._ooState.tree, l.id) }; });
        await page.focus('#oo-line [data-id="' + last.id + '"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(120);
        ok(last.n === 2 && await page.evaluate(() => document.activeElement.id) === 'oo-box', tag + ': either of two right moves counts, Enter picks it and the box has focus');
        await put('oo-box', last.value); for (let k = 0; k < 5 && (p = await part()); k++) { await tap(p.id); await put('oo-box', p.value); }
        await page.waitForTimeout(300); st = await score(); ok(st[1] === b[1] + 1, tag + ': all right scores');
      }
      if (kind === 'wrap') {
        const model = () => page.evaluate(() => SFEqReal.model(currentCard.q));
        const flat = async () => { await page.waitForTimeout(reduced ? 500 : 1100); await page.evaluate(() => document.getElementById('wb-plane').scrollIntoView({ block: 'center' })); await page.waitForTimeout(100); };
        const face = async f => { await page.click('.wb-face[data-f="' + f + '"]'); };
        await show(seedFor('wrap', t => t.id === 'gift')); let t = await model(); b = await score();
        await shot('1open'); await flat();
        const g = await page.evaluate(() => { const o = {}; document.querySelectorAll('.wb-face').forEach(x => { const r = x.parentNode.getBoundingClientRect(); o[x.dataset.f] = [r.left, r.top, r.width, r.height]; }); const fig = document.querySelector('.wb-fig').getBoundingClientRect(); const d = [...document.querySelectorAll('.wb-dim')].map(x => x.getBoundingClientRect()); return { o, out: d.filter(r => r.left < fig.left || r.right > fig.right || r.top < fig.top || r.bottom > fig.bottom).length, hit: d.filter(r => Object.values(o).some(f => r.left < f[0] + f[2] - 2 && r.right > f[0] + 2 && r.top < f[1] + f[3] - 2 && r.bottom > f[1] + 2)).length, spill: [...document.querySelectorAll('.wb-face span')].filter(s => s.textContent && s.getBoundingClientRect().width > s.parentNode.getBoundingClientRect().width - 2).length }; });
        const u = g.o.front[2] / t.l, near = (a, c) => Math.abs(a - c) < 1.2;
        ok(near(g.o.front[3], t.h * u) && near(g.o.top[3], t.w * u) && near(g.o.left[2], t.w * u) && near(g.o.back[2], t.l * u) && near(g.o.bottom[1], g.o.front[1] + g.o.front[3]) && near(g.o.back[0], g.o.right[0] + g.o.right[2]), tag + ': the net is to scale and joined up');
        ok(!g.out && !g.hit && !g.spill, tag + ': side lengths are clear of the faces, names fit (' + [g.out, g.hit, g.spill] + ')');
        ok(Object.values(g.o).every(r => r[2] >= 32 && r[3] >= 32), tag + ': every face is big enough to tap ' + JSON.stringify(Object.values(g.o).map(r => [Math.round(r[2]), Math.round(r[3])])));
        await shot('2net');
        for (const f of ['front', 'right', 'top']) await face(f);
        await page.click('#wb-check'); ok(/round the back/.test(await text('wb-note')) && !(await score())[0], tag + ': only the three you can see is named'); await shot('3three');
        await page.click('#wb-fold'); await page.waitForTimeout(reduced ? 60 : 900); ok(await page.locator('.wb-plane.is-folded').count() === 1, tag + ': it folds up again'); await shot('4folded');
        await page.click('#wb-fold'); await flat();
        for (const f of ['back', 'left', 'bottom']) await face(f);
        await page.click('#wb-check'); await page.waitForTimeout(150);
        ok(await page.locator('#wb-box').count() === 1 && await page.locator('.wb-face.is-asked[data-f="front"]').count() === 1 && await clear('wb-go'), tag + ': then the front, Check above the footer');
        await put('wb-box', t.l + t.h); ok(/adds the sides/.test(await text('wb-note')), tag + ': adding the sides is named'); await shot('5area');
        for (const f of t.ask) await put('wb-box', t.area[f]);
        ok(/Add up every blue face/.test(await text('wb-let')) && await page.locator('.wb-a:not(:empty)').count() === 3, tag + ': the twins are left blank');
        await put('wb-box', t.once); ok(/still blank/.test(await text('wb-note')) && !(await score())[0], tag + ': one of each size is named'); await shot('6once');
        await put('wb-box', t.answer); await page.waitForTimeout(300);
        let st = await score(); ok(st[0] && st[1] === b[1] + 1 && await page.locator('.wb-a:not(:empty)').count() === 6, tag + ': slips fixed on their retry still score'); await shot('7after');
        // a tank has no lid
        await show(seedFor('wrap', t => t.id === 'tank')); t = await model(); b = await score(); await flat();
        for (const f of R.FACES) await face(f);
        await page.click('#wb-check'); ok(/the top is not covered/.test(await text('wb-note')), tag + ': the lid that is not there is named');
        await page.click('#wb-check'); await page.waitForTimeout(150); ok(await page.locator('.wb-face.is-off[data-f="top"]').count() === 1 && await page.locator('.wb-face.is-on').count() === 5, tag + ': the second miss shows the five');
        for (const f of t.ask) await put('wb-box', t.area[f]);
        await put('wb-box', t.vol); ok(/space inside/.test(await text('wb-note')), tag + ': the volume is named');
        await put('wb-box', t.vol); await page.waitForTimeout(300); st = await score(); ok(st[0] && st[2] === b[2] + 1, tag + ': that is a miss'); await shot('8miss');
        // keyboard
        await show(seedFor('wrap', t => t.id === 'walls')); t = await model(); b = await score(); await flat();
        for (const f of t.cover) { await page.focus('.wb-face[data-f="' + f + '"]'); await page.keyboard.press('Space'); }
        await page.focus('#wb-check'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
        ok(t.ask.length === 2 && await page.evaluate(() => document.activeElement.id) === 'wb-box', tag + ': four walls by keyboard, two sizes to find');
        for (const f of t.ask) await put('wb-box', t.area[f]); await put('wb-box', t.answer); await page.waitForTimeout(300);
        st = await score(); ok(st[1] === b[1] + 1, tag + ': all right scores');
      }
      ok((await text('feedback-box')).length > 40, tag + ': it is explained');
      const walk = await page.evaluate(k => {
        const t = SFEqReal.model({ realKind: k, realSeed: 'x4' });
        const q = { type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: 'x4', explanation: k === 'order' ? SFEqReal.whyOrder(t) : SFEqReal.whyWrap(t) };
        const spec = SFWhiteboard.fromWrongAnswer(q, {});
        return { type: spec && spec.type, text: JSON.stringify(spec), right: correctAnswerText(q), shadow: correctAnswerText({ type: 'bigequation', realKind: 'shadow', realSeed: 'x4', answer: '1' }) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text + walk.right) && walk.right.length > 8, tag + ': walkthrough and results line (' + walk.right + ')');
      ok(!/×|times/.test(walk.shadow), 'Shadow height names no way of working on the results list (' + walk.shadow + ')');
      ok(await over() <= 1, tag + ': no sideways scroll');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ ORDER WRAP FAILED' : 'EQ ORDER WRAP OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ ORDER WRAP FAILED'); process.exit(1); });
