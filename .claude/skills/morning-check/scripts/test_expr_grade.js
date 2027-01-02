// An equation card whose answer has letters in it ("4x - 6", "x^7") is graded as
// an expression. Until Dec 31 it was graded on its digits: 4x + 6 was right for
// 4x - 6, 9 for 9x, 7x for x^7, and 6 - 2x was wrong for -2x + 6. SF_RULES=1
// stops before the page.
const path = require('path'), root = path.join(__dirname, '../../../..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {}; require(path.join(root, 'sf-mathgen.js')); const M = window.SFMathGen, G = M.exprGrade || (() => null);
// [key, typed, right?, equation, header]
const T = [['5x + 12', '12 + 5x', 1], ['5x + 12', '5x+12', 1], ['5x + 12', '5x + 12x', 0], ['5x + 12', '3x + 2x + 12', 0], ['5x + 12', '12x + 5', 0], ['5x + 12', '17x', 0], ['5x + 12', '5x+4', 0],
  ['-2x + 6', '6 - 2x', 1], ['-2x + 6', '2x + 6', 0], ['-2x + 6', '−2x+6', 1], ['4x - 6', '4x + 6', 0], ['4x - 6', '-6 + 4x', 1], ['4x - 6', '6 - 4x', 0], ['3a + 2b', '2b + 3a', 1], ['3a + 2b', '2a + 3b', 0], ['3a + 2b', '5ab', 0],
  ['x^2 + 5x + 6', '5x + x² + 6', 1], ['x^2 + 5x + 6', 'x*x + 5x + 6', 0], ['x^2 + 5x + 6', '(x+2)(x+3)', 0, '(x+2)(x+3)', 'Expand'], ['x + 4', '1x + 4', 1], ['x/2 + 3', '0.5x + 3', 1], ['x/2 + 3', '3 + 1/2x', 1],
  ['4(x + 3)', '4(3 + x)', 1, '4x + 12', 'Factor'], ['4(x + 3)', '(x+3)4', 1, '4x + 12', 'Factor'], ['4(x + 3)', '4x + 12', 0, '4x + 12', 'Factor'], ['4(x + 3)', '2(2x + 6)', 0, '4x + 12', 'Factor'], ['4x + 12', '4(x + 3)', 0, '4(x + 3)', 'Expand'], ['3x(x + 2)', '3x(2 + x)', 1, '3x^2 + 6x', 'Factor'], ['3x(x + 2)', '3(x^2 + 2x)', 0, '3x^2 + 6x', 'Factor'],
  ['x^7', 'x⁷', 1, 'x^3 * x^4'], ['x^7', 'x^(7)', 1, 'x^3 * x^4'], ['x^7', '7x', 0, 'x^3 * x^4'], ['x^7', 'x7', 0, 'x^3 * x^4'], ['x^7', 'x^12', 0, 'x^3 * x^4'], ['x^7', 'x^3 * x^4', 0, 'x^3 * x^4'], ['x^7', 'x^3*x^4', 0, 'x^3 × x^4'], ['x^7', 'x*x*x*x*x*x*x', 0, 'x^3 * x^4'], ['6x^5', '6x⁵', 1, '2x^2 * 3x^3'], ['6x^5', '2*3x^5', 0, '2x^2 * 3x^3'], ['6x^5', '5x^6', 0, '2x^2 * 3x^3'],
  ['9x', '9', 0, '4x + 5x'], ['9x', '9X', 1, '4x + 5x'], ['9x', '4x+5x', 0, '4x + 5x'], ['9x', 'x9', 1, '4x + 5x'], ['9x', '9x', 1, 'Simplify: 4x + 5x'], ['9x', '9', 0, 'Simplify the expression 4x + 5x'], ['x', '1x', 1, '5x - 4x'],
  ['x^-3', '1/x^3', 1, 'x^2 / x^5'], ['1/x^3', 'x^-3', 1, 'x^2 / x^5'], ['1/x^3', 'x^(-3)', 1, 'x^2 / x^5'], ['1/x^3', 'x^3', 0, 'x^2 / x^5'], ['x^-3', '-3', 0, 'x^2 / x^5'], ['2^7', '27', 0, '2^3 × 2^4'], ['2^7', '128', 1, '2^3 × 2^4'], ['2^7', '2^3 × 2^4', 0, '2^3 × 2^4'], ['2^7', '4^7', 0, '2^3 × 2^4'], ['2^7', '2⁷', 1, '2^3 × 2^4'], ['2^-3', '1/8', 1, '2^2 / 2^5'],
  ['y = 2x - 3', '2x - 3', 1, '4x - 2y = 6'], ['y = 2x - 3', 'y = 2x + 3', 0, '4x - 2y = 6'], ['y = 2x - 3', '2', 0, '4x - 2y = 6'], ['y = 2x - 3', 'x = 2y - 3', 0, '4x - 2y = 6'], ['y = 2x - 3', 'y=-3+2x', 1, '4x - 2y = 6'], ['y = (x - 2)/3', 'y = x/3 - 2/3', 1, 'x = 3y + 2', 'Solve for y'], ['x = y/3', 'y/3', 1, '3x = y', 'Solve for x'], ['x = y/3', '3', 0, '3x = y', 'Solve for x'],
  ['-x + 4', '4 - x', 1], ['ab', 'ba', 1, 'a * b'], ['12ab', '12ba', 1, '3a * 4b'], ['12ab', '7ab', 0, '3a * 4b']];
const wrong = T.filter(([k, v, w, e, h]) => { const r = G(v, k, e || '2x + 3x', h || 'Simplify'); return !r || r.ok !== !!w; });
ok(!wrong.length, T.length + ' answers with letters graded as expressions' + (wrong.length ? ': WRONG ' + JSON.stringify(wrong.slice(0, 8)) : ''));
ok(G('3x + 2x + 12', '5x + 12', '3x + 2x + 12', 'Simplify') && G('3x + 2x + 12', '5x + 12', '3x + 2x + 12', 'Simplify').equal, 'equal but unfinished is known to be equal');
// not this grader's business: numbers, words, units, systems, inequalities, roots, π
for (const [k, e] of [['12', 'x + 3 = 15'], ['12 m', 'Rectangle: length 4 m, width 3 m'], ['5 m^2', 'Area of a mat 5 m by 1 m'], ['8 s', 'A lap takes 8 s'], ['mitochondria', ''], ['x = 5', '2x = 10'], ['x = 3, y = 2', 'x + y = 5; x - y = 1'], ['x > 5', '2x > 10'], ['25π', 'Circle: radius 5'], ['5√2', '√50'], ['5/6', '1/2 + 1/3'], ['x = 3 or x = -3', 'x^2 = 9'], ['$12', ''], ['3:4', '18 : 24'], ['H2O', '']]) ok(G('7', k, e, '') === null, 'left to the other graders: ' + k);
for (const [k, v, e] of [['60 in', '60', '5 ft to in'], ['3000 g', '3000', '3 kg = ? g'], ['36 cm', '36', '9 cm × 4 cm'], ['15 m²', '15', '5 m × 3 m'], ['20 ft', '20', '4 ft × 5']]) ok(G(v, k, e, 'Convert') === null, 'a unit is not a letter: ' + v + ' for ' + k);
for (const [k, v, e, w] of [['7m', '7m', '5m + 2m', true], ['7m', '7', '5m + 2m', false], ['7g', '7', '9g - 2g', false], ['7ab', '7', '5ab + 2ab', false]]) ok(G(v, k, e, 'Simplify').ok === w, 'm, g and ab are letters in an expression: ' + v + ' for ' + k);
// every generated key passes; a flipped sign, a dropped letter, and the question typed back do not
let n = 0, off = [];
for (const fam of Object.keys(M.families())) for (const g of M.equations(fam)) for (let i = 0; i < 150; i++) {
  const c = g(), r = G(c.ans, c.ans, c.eq, c.q); if (!r) continue; n++;
  if (!r.ok) off.push('key refused ' + JSON.stringify([c.eq, c.ans]));
  if (c.eq !== c.ans && G(c.eq, c.ans, c.eq, c.q).ok) off.push('question typed back ' + c.eq);
  const d = c.ans.replace(/[^0-9.\-]/g, ''); if (/[a-z]/.test(c.ans) && d && G(d, c.ans, c.eq, c.q).ok) off.push('digits alone ' + c.ans);
  if (/\d [+−-] \d|[a-z\d] [+−-] /.test(c.ans)) { const f = c.ans.replace(/ ([+−-]) /, (m, s) => s === '+' ? ' - ' : ' + '); if (G(f, c.ans, c.eq, c.q).ok) off.push('flipped sign ' + c.ans); }
}
ok(n > 500 && !off.length, n + ' generated answers: the key passes, slips do not' + (off.length ? ' ' + [...new Set(off)].slice(0, 5).join(' | ') : ''));
const DONE = () => { console.log(fails ? 'EXPR GRADE FAILED' : 'EXPR GRADE OK'); process.exit(fails ? 1 : 0); };
if (process.env.SF_RULES) DONE();
(async () => {
  const h = require('./harness'), fx = require('./fixture'), plan = JSON.parse(JSON.stringify(fx.plan));
  plan.subject = 'Maths: like terms'; plan.subjectType = 'math'; plan.days[0].title = 'Two-step equations'; plan.days[0].microTopic = '';
  plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Simplify', equation: (i + 2) + 'x + 3x', answer: (i + 5) + 'x', hint: 'h', explanation: 'e' }));
  const { page, errors, browser } = await h.open({ plan, day: 0, width: 375, height: 812, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
  const go = async (k, v, e, hd) => {
    await page.evaluate(([k, e, hd]) => { const i = sessionCards.findIndex((c, n) => n > 8 && c.type === 'bigequation' && !c.mode && !c.q.realKind && !c.isPretest); Object.assign(sessionCards[i].q, { answer: k, equation: e, question: hd }); cardIndex = i; showNextCard(); }, [k, e, hd]); await page.waitForTimeout(260);
    return page.evaluate(v => { const b = correctCount; document.getElementById('fill-input').value = v; document.getElementById('fill-btn').click(); return [correctCount - b, document.getElementById('feedback-box').textContent]; }, v);
  };
  for (const [k, v, w, e, hd] of [['4x - 6', '4x + 6', 0, '2(2x - 3)', 'Expand'], ['-2x + 6', '6 - 2x', 1, '-2(x - 3)', 'Expand'], ['9x', '9', 0, '4x + 5x', 'Simplify'], ['x^7', '7x', 0, 'x^3 × x^4', 'Simplify'], ['x^7', 'x⁷', 1, 'x^3 × x^4', 'Simplify'], ['2^7', '27', 0, '2^3 × 2^4', 'Simplify'], ['12', '12', 1, 'x + 3 = 15', 'Solve for x'], ['12', 'x = 12', 1, 'x + 3 = 15', 'Solve for x']]) { const r = await go(k, v, e, hd); ok(r[0] === w, 'on the card: ' + v + ' for ' + k + (w ? ' is right' : ' is not right')); }
  for (const [v, w] of [['(2 + x)(x + 5)', 1], ['(x+2)(x+5)', 1], ['(5+x)(2+x)', 1], ['(x - 2)(x + 5)', 0], ['(x + 2)(x + 2)', 0], ['(x + 1)(x + 10)', 0], ['x^2 + 7x + 10', 0]]) { const r = await go('(x + 5)(x + 2)', v, 'x^2 + 7x + 10', 'Factor'); ok(r[0] === w, 'on the card: ' + v + ' for (x + 5)(x + 2)' + (w ? ' is right' : ' is not right')); }
  const u = await go('9x', '4x + 5x', '4x + 5x', 'Simplify'); ok(u[0] === 0 && /equal/i.test(u[1]) && !/9x/.test(u[1]), 'the question typed back is called equal but not finished: ' + u[1].slice(0, 90));
  ok(!errors.length, 'no page errors ' + errors.join('|')); await browser.close(); DONE();
})();
