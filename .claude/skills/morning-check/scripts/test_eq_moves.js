// "Same to both sides" and "Write the equation" (sf-eqmoves.js + lesson.html).
// Pure rules in Node, then a real maths session answered on the card.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-eqmoves.js'));
const M = global.window.SFEqMoves;

// reading equations
const p = M.parse('3x + 5 = 20');
ok(p && M.show(p) === '3x + 5 = 20' && M.solution(p) === '5', 'reads 3x + 5 = 20, x is 5');
ok(M.solution(M.parse('5x − 7 = 2x + 8')) === '5', 'x on both sides, real minus sign');
ok(M.solution(M.parse('x/4 + 2 = 5')) === '12', 'x over a number');
ok(M.solution(M.parse('12 = 3x')) === '4', 'x on the right');
ok(M.solution(M.parse('4x = 6')) === '3/2', 'a fraction answer stays exact');
['x^2 = 4', '2(x + 3) = 10', 'x + y = 5', '3 + 4 = 7', '2x + 3', '2x + 1 = 2x + 4', 'x = 5', '3x > 4', '0.5x = 2', 'x + 1 = 2 = 3', '<b>x</b> = 1']
  .forEach(s => ok(M.parse(s) === null, 'declines ' + s));

ok(M.solution(M.parse('x + (-5) = -2')) === '3' && M.solution(M.parse('x - (-3) = 1')) === '-2', 'a negative in brackets');

// moves
let e = M.parse('3x + 5 = 20');
e = M.apply(e, '-', '5');
ok(M.show(e) === '3x = 15' && !M.solved(e), 'subtract 5 from both sides');
e = M.apply(e, '÷', '3');
ok(M.show(e) === 'x = 5' && M.solved(e), 'divide both sides by 3: solved');
ok(M.show(M.apply(M.parse('5x - 7 = 2x + 8'), '-', '2x')) === '3x − 7 = 8', 'subtract 2x from both sides');
ok(M.solved(M.apply(M.parse('12 = 3x'), '÷', '3')), '4 = x counts as solved');
['0', '', 'abc', '1/0'].forEach(a => ok(M.apply(M.parse('3x = 6'), '÷', a) === null, 'refuses ÷ ' + JSON.stringify(a)));
ok(M.apply(M.parse('3x = 6'), '×', '0') === null && M.apply(M.parse('3x = 6'), '×', 'x') === null, 'refuses × 0 and × x');
ok(M.moves(M.parse('3x + 5 = 20')) === 2 && M.moves(M.parse('5x - 7 = 2x + 8')) === 3 && M.moves(M.parse('4x = 6')) === 1, 'fewest moves');
// the hint path really solves every one
let bad = 0;
for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b += 3) for (let c = -3; c <= 3; c++) for (let d = -8; d <= 8; d += 4) {
  let q = M.parse(M.show({ a: [a, 1], b: [b, 1], c: [c, 1], d: [d, 1] }));
  if (!q) continue;
  const path_ = M.path(q);
  path_.forEach(s => { q = M.apply(q, s.op, s.amount); });
  if (!q || !M.solved(q) || path_.length > 4) bad++;
}
ok(bad === 0, 'the shown path solves every equation (' + bad + ' failures)');

// writing an equation from a situation
const s = M.story(M.parse('3x + 5 = 20'), 'k');
ok(s && s.answer === 5 && /5/.test(s.text) && /3/.test(s.text) && /20/.test(s.text), 'a situation carries all three numbers');
ok(M.story(M.parse('5x - 7 = 2x + 8'), 'k') === null && M.story(M.parse('4x = 6'), 'k') === null, 'only px + q = r with a whole answer');
const neg = M.story(M.parse('4x - 6 = 14'), 'k');
ok(neg && neg.q === -6 && neg.answer === 5, 'a take-away situation');
const g = (tiles, st) => M.judge(tiles, st || s);
[['3','×','x','+','5','=','20'], ['3','x','+','5','=','20'], ['20','=','5','+','x','×','3'], ['20','−','5','=','3','x']]
  .forEach(t => ok(g(t), 'accepts ' + t.join(' ')));
[['x','=','5'], ['3','+','x','×','5','=','20'], ['3','x','−','5','=','20'], ['5','x','+','3','=','20'], ['3','5','+','x','=','20'], ['3','x','+','5'], ['3','x','+','5','=','20','=','x'], ['20','−','3','x','=','5','+','x']]
  .forEach(t => ok(!g(t), 'rejects ' + t.join(' ')));
for (let i = 0; i < 60; i++) {
  const st = M.story(M.parse((2 + i % 7) + 'x ' + (i % 2 ? '+ ' : '− ') + (3 + i % 5) + ' = ' + ((2 + i % 7) * (4 + i % 6) + (i % 2 ? 1 : -1) * (3 + i % 5))), 'k' + i);
  if (!st) continue; /* two of the numbers coincide: declined on purpose */
  if (!M.judge(M.key(st), st) || /\$-|NaN|undefined/.test(st.text)) { ok(false, 'story ' + i + ' has a sound key: ' + (st && st.text)); break; }
}

// a real model day (claude-haiku-4-5, Dec 4): only every other position used to be looked at
const real = ['x + 3 = 7|4','x - 2 = 5|7','2x = 8|4','x/3 = 2|6','2x + 1 = 9|4','3x - 2 = 10|4','5x + 3 = 23|4','x/2 - 1 = 3|8','4x - 7 = 25|8','2x + 5 = -3|-4','3x/2 + 1 = 7|4','-2x + 9 = 1|4']
  .map(x => ({ type: 'bigequation', q: { question: 'Solve for x', equation: x.split('|')[0], answer: x.split('|')[1] } }));
const got = M.assign(real, {});
ok(got.moves === 2 && got.write === 2, 'a real day gets two of each ' + JSON.stringify(got));
ok(real.every((c, i) => !(c.mode && (i < 3 || (real[i - 1] && real[i - 1].mode)))), 'never in the first three, never two in a row');

// on a real session
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const plan = JSON.parse(JSON.stringify(fx.plan));
  plan.id = 'eqm'; plan.subject = 'Algebra: two-step equations'; plan.subjectType = 'math';
  plan.days[0].title = 'Two-step equations'; plan.days[0].microTopic = '';
  plan.days[0].questions = Array.from({ length: 12 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x',
    equation: (i + 2) + 'x + ' + (i + 3) + ' = ' + (3 * (i + 2) + i + 3), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  for (const width of [320, 1280]) {
    const { page, browser, errors } = await h.open({ plan, day: 0, width, mock: NONE });
    const info = await page.evaluate(() => {
      const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest);
      return { n: eq.length, modes: eq.map(c => c.mode || '-') };
    });
    ok(info.modes.filter(m => m === 'moves').length === 2 && info.modes.filter(m => m === 'write').length === 2, width + ': two of each in a maths day (' + info.modes.join(' ') + ')');
    ok(info.n >= 18 && info.modes.slice(0, 3).every(m => m === '-'), width + ': still 18 equations, and the day opens with plain ones');
    const show = mode => page.evaluate(mode => { const i = sessionCards.findIndex(c => c.mode === mode); cardIndex = i; showNextCard(); }, mode);
    // moves
    await show('moves'); await page.waitForTimeout(500);
    const path_ = await page.evaluate(() => SFEqMoves.path(SFEqMoves.parse(currentCard.q.equation)));
    const before = await page.evaluate(() => correctCount);
    for (const st of path_) {
      await page.click('.em-op[data-op="' + st.op + '"]'); await page.fill('#em-amt', st.amount); await page.press('#em-amt', 'Enter');
      await page.waitForTimeout(150);
    }
    ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, before), width + ': solving by moves scores');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(over <= 0, width + ': no sideways scroll (moves)');
    // write
    await show('write'); await page.waitForTimeout(500);
    const st = await page.evaluate(() => { const s = window._ewState.s; return { key: SFEqMoves.key(s), answer: s.answer }; });
    ok(!(await page.evaluate(() => document.querySelector('#session-card').textContent.includes(window._ewState.s.p + 'x '))), width + ': the equation is not printed before it is built');
    for (const t of st.key) await page.click('.ew-tile[data-t="' + t + '"]:not([disabled])');
    await page.click('#ew-check');
    await page.waitForSelector('#ew-x');
    const b2 = await page.evaluate(() => correctCount);
    await page.fill('#ew-x', String(st.answer)); await page.press('#ew-x', 'Enter');
    ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b2), width + ': build, then solve, scores');
    const wide = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, who: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 0.5).slice(0, 8).map(e => e.tagName + '.' + e.getAttribute('class') + ' ' + Math.round(e.getBoundingClientRect().right)) }));
    ok(wide.over <= 0, width + ': no sideways scroll (write) ' + JSON.stringify(wide));
    // misses
    await show('moves'); await page.waitForTimeout(400);
    const w0 = await page.evaluate(() => wrongItems.length);
    const want = await page.evaluate(() => 'x = ' + SFEqMoves.solution(SFEqMoves.parse(currentCard.q.equation)));
    await page.click('#em-giveup');
    ok(await page.evaluate(([w, want]) => wrongItems.length === w + 1 && document.getElementById('feedback-box').textContent.includes(want), [w0, want]), width + ': showing the steps counts as a miss and shows ' + want);
    // a miss comes back as a plain equation, and the tutor sees the story, not the equation
    await show('write'); await page.waitForTimeout(400);
    const seen = await page.evaluate(() => ({ q: chatScene().question, story: _ewState.s.text, eq: currentCard.q.equation, html: document.querySelector('#session-card').textContent }));
    ok(seen.q.includes(seen.story) && !seen.q.includes(seen.eq) && !seen.html.includes(seen.eq), width + ': tutor gets the story, the equation stays hidden');
    for (const mode of ['moves', 'write']) {
      const r = await page.evaluate(async mode => {
        const c = sessionCards.find(c => c.mode === mode && !c.isSpacedRepeat); const copy = { type: c.type, q: c.q, mode: mode };
        cardIndex = sessionCards.indexOf(c); showNextCard();
        await new Promise(r => setTimeout(r, 400));
        if (mode === 'moves') emGiveUp(); else { _ewState.placed = [0, 1, 2]; ewCheck(); ewCheck(); }
        await new Promise(r => setTimeout(r, 200));
        showNextCard();
        const again = sessionCards.filter(x => x.isSpacedRepeat && x.q === c.q);
        return { n: again.length, modes: again.map(x => x.mode || '-') };
      }, mode);
      ok(r.n >= 1 && r.modes.every(m => m === '-'), width + ': a missed ' + mode + ' card comes back plain ' + JSON.stringify(r));
    }
    // keyboard: tiles and move keys are reachable and pressable
    await show('write'); await page.waitForTimeout(400);
    await page.focus('.ew-bank .ew-tile'); await page.keyboard.press('Enter');
    ok(await page.evaluate(() => _ewState.placed.length === 1 && currentCard.mode === 'write'), width + ': Enter places a tile and does not leave the card');
    await show('moves'); await page.waitForTimeout(400);
    await page.focus('.em-op[data-op="-"]'); await page.keyboard.press('Enter');
    ok(await page.evaluate(() => _emState.op === '-' && currentCard.mode === 'moves'), width + ': Enter picks a move');
    ok(errors.length === 0, width + ': no page errors ' + errors.join(' | '));
    await browser.close();
  }
  console.log(fails ? '\n' + fails + ' FAILED' : '\nEQ MOVES OK');
})();
