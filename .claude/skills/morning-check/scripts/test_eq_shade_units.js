// "Shade the answer" and "Convert the units" (sf-eqreal.js + lesson.html), Dec 11.
// Pure rules in Node (every story plugged back in), then real maths sessions
// answered on the card at 320 and 1280.
const path = require('path');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.shade && R.convert), 'sf-eqreal.js has shade and convert');
if (!(R && R.shade && R.convert)) { console.log('EQ SHADE UNITS FAILED'); process.exit(1); }

// ── Shade the answer: the words decide the sign, the answer satisfies the story ──
let bad = 0, seen = {}, flips = 0, strict = 0;
const WORD = { 'at most': '≤', 'less than': '<', 'at least': '≥', 'more than': '>' };
for (let i = 0; i < 2000; i++) {
  const t = R.shade('s' + i);
  if (!t) { bad++; continue; }
  seen[t.unit + ' ' + t.sign] = 1;
  const w = Object.keys(WORD).find(k => t.text.includes(' ' + k + ' '));
  if (!w || WORD[w] !== t.sign) { bad++; console.log('word/sign', t.text, t.sign); }
  /* the answer works in the story, the next whole number past it does not */
  if (!R.shadeHolds(t, t.answer)) { bad++; console.log('answer fails', t.text, t.answer); }
  const past = t.ask === 'most' ? t.answer + 1 : t.answer - 1;
  if (past >= 0 && R.shadeHolds(t, past)) { bad++; console.log('not the extreme', t.text, t.answer); }
  if (t.ask === 'most' && t.right) bad++;
  if (t.ask === 'fewest' && !t.right) bad++;
  /* the boundary is on a tick, not at an end */
  const at = t.ticks.indexOf(t.b);
  if (at < 1 || at > 5 || t.ticks.length !== 7) bad++;
  if (t.r <= 0 || t.answer < 1 || t.answer > 20) bad++;
  if (t.p < 0) { flips++; if (t.sol !== { '≤': '≥', '≥': '≤', '<': '>', '>': '<' }[t.sign]) bad++; }
  if (t.sign === '<' || t.sign === '>') strict++;
  /* the right line has no slips; the classic ones are named */
  if (R.shadeSlips({ at: t.b, closed: t.closed, right: t.right }, t).length) bad++;
  const wrongWay = R.shadeSlips({ at: t.b, closed: t.closed, right: !t.right }, t);
  if (wrongWay.join() !== (t.p < 0 ? 'flip' : 'way')) bad++;
  if (R.shadeSlips({ at: t.b, closed: !t.closed, right: t.right }, t).join() !== 'dot') bad++;
  if (!R.whyShade(t).includes(String(t.answer))) bad++;
}
ok(bad === 0, '2000 inequality stories: sign from the words, answer plugs back in, next one does not (' + bad + ' bad)');
ok(Object.keys(seen).length === 10, 'five situations x two words each: ' + Object.keys(seen).sort().join(', '));
ok(flips > 400 && strict > 600, 'many draining stories (sign flips: ' + flips + ') and strict signs (' + strict + ')');

// ── Convert the units: every value gives a whole answer equal to the chain ──
bad = 0; seen = {};
const H = { mift: 5280 };
for (let i = 0; i < 2000; i++) {
  const t = R.convert('c' + i);
  seen[t.path.join('+')] = 1;
  if (t.answer !== Math.round(t.answer) || t.answer <= 0) bad++;
  if (!R.judgeChain(t.right, t)) bad++;
  if (Math.abs(R.chainValue(t, t.right) - t.answer) > 1e-9) bad++;
  if (t.bank.length !== t.path.length + 1 || !t.bank.some(b => b.f === t.odd)) bad++;
  /* any tile turned the wrong way, or the odd one in, is not the chain */
  t.right.forEach((tl, j) => { const w = t.right.slice(); w[j] = { f: tl.f, up: !tl.up }; if (R.judgeChain(w, t)) bad++; if (!R.chainLeft(w, t).length) bad++; });
  const odd = t.right.slice(); odd[0] = { f: t.odd, up: true }; if (R.judgeChain(odd, t)) bad++;
  odd[0] = { f: t.odd, up: false }; if (R.judgeChain(odd, t)) bad++;
  if (R.judgeChain(t.right.slice(0, -1).concat([null]), t)) bad++;
  if (!R.whyConvert(t).includes(String(t.answer))) bad++;
  if (t.answer > 20000) bad++;
}
ok(bad === 0, '2000 conversions: whole answers, one right chain, flips and the odd fraction refused (' + bad + ' bad)');
ok(Object.keys(seen).length === 9, 'nine conversions incl. two rates: ' + Object.keys(seen).join(', '));
const cm = R.convert('c1');
ok(R.chainLeft([{ f: cm.right[0].f, up: !cm.right[0].up }].concat(cm.right.slice(1)), cm).some(s => /still on (top|the bottom)/.test(s)), 'a flipped fraction is named by the unit left over');

// ── which days ──
const K = t => R.kindsFor(t).join();
ok(K('Solving inequalities') === 'shade' && K('One-step inequalities') === 'shade' && K('Writing and solving inequalities') === 'shade', 'inequality days: shade');
ok(K('Systems of inequalities') === '' && K('Compound inequalities') === '' && K('Absolute value inequalities') === '' && K('Quadratic inequalities') === '' && K('Linear inequalities in two variables') === '', 'harder inequality days get no shade card');
ok(K('Converting units') === 'units' && K('Dimensional analysis') === 'units' && K('Customary units of measurement') === 'units' && K('The metric system') === 'units', 'unit-conversion days: units');
ok(K('Unit rates') === 'ratio' && K('Ratios and unit rates') === 'ratio', '"unit rates" stays with the proportion card');
ok(K('Measurement: area and perimeter') === 'alone' && K('Two-step equations') === '' && K('Completing the square') === '', 'area, two-step and quadratic days get neither');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
let d = day();
ok(R.assign(d, { title: 'Solving inequalities', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'shade').length === 2, 'two shade cards on an inequalities day');
d = day();
ok(R.assign(d, { title: 'Converting units', dayIndex: 1 }) === 2 && d.filter(c => c.q.realKind === 'units').length === 2, 'two conversion cards on a units day');
d = day();
ok(R.assign(d, { title: 'Solving inequalities', method: true }) === 0 && R.assign(day(), { title: 'Converting units', method: true }) === 0, 'the teacher\'s method: neither card');

// ── on a real session ──
(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  for (const [title, kind] of [['Solving inequalities', 'shade'], ['Converting units', 'units']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqsu' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x',
      equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const width of [320, 1280]) {
      const { page, browser, errors } = await h.open({ plan, day: 0, width, mock: NONE });
      const info = await page.evaluate(() => {
        const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest);
        return { n: eq.length, real: eq.map(c => c.q.realKind || '-') };
      });
      ok(info.real.filter(k => k === kind).length >= 1, width + ' ' + kind + ': on a ' + title + ' day (' + info.real.join(' ') + ')');
      ok(info.n >= 18, width + ' ' + kind + ': still at least 18 equations (' + info.n + ')');
      const show = () => page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind);
      await show(); await page.waitForTimeout(500);
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const txt = await page.evaluate(() => document.querySelector('#session-card').textContent);
      let b = await page.evaluate(() => correctCount);
      if (kind === 'shade') {
        ok(await page.evaluate(() => !!document.querySelector('.sh-card')), width + ': the shade card itself renders (not a plain equation)');
        ok(txt.includes(m.text) && txt.includes(m.lhs.replace('x', '')), width + ': story and the left side show');
        ok(!txt.includes('x ' + m.sol + ' ' + m.b), width + ': the solution is not on the card');
        ok(await page.evaluate(() => document.querySelectorAll('.sh-sign').length === 4), width + ': four signs to pick from');
        await page.click('.sh-sign[data-s="' + m.sign + '"]');
        await page.waitForSelector('#sh-line:not([hidden]) .sh-tick');
        const ticks = await page.evaluate(() => Array.from(document.querySelectorAll('.sh-tick')).map(t => { const r = t.getBoundingClientRect(); return [r.width, r.height]; }));
        ok(ticks.length === 7 && ticks.every(([w, hh]) => w >= 36 && hh >= 44), width + ': seven ticks, each a big enough tap (' + ticks.map(t => t.map(Math.round).join('x')).join(' ') + ')');
        await page.click('.sh-tick[data-v="' + m.b + '"]');
        await page.click(m.closed ? '#sh-closed' : '#sh-open');
        await page.click(m.right ? '#sh-right' : '#sh-left');
        ok(await page.evaluate(() => document.querySelector('#sh-right').getAttribute('aria-pressed') !== null), width + ': direction buttons say if they are pressed');
        await page.click('#sh-check');
        await page.waitForSelector('#sh-count:not([disabled])');
        await page.fill('#sh-count', String(m.answer)); await page.press('#sh-count', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), width + ': right sign, line and count scores');
        /* the line marked the other way on a draining story names the flip */
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        await page.click('.sh-sign[data-s="' + m.sign + '"]');
        await page.waitForSelector('#sh-line:not([hidden]) .sh-tick');
        await page.click('.sh-tick[data-v="' + m.b + '"]');
        await page.click(m.closed ? '#sh-closed' : '#sh-open');
        await page.click(m.right ? '#sh-left' : '#sh-right');
        await page.click('#sh-check');
        const note = await page.evaluate(() => document.getElementById('sh-note').textContent);
        ok(m.p < 0 ? /flip/i.test(note) : /smaller|bigger|left|right/i.test(note), width + ': the wrong way is named: ' + note.slice(0, 100));
        await page.waitForSelector('#sh-count:not([disabled])');
        await page.fill('#sh-count', String(m.answer)); await page.press('#sh-count', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), width + ': a wrong line is a miss even with the right count');
        /* a strict sign: typing the boundary is the named slip */
        const strictSeed = await page.evaluate(() => { for (let i = 0; i < 400; i++) { const t = SFEqReal.shade('z' + i); if (t.sol === '<' || t.sol === '>') return 'z' + i; } });
        await page.evaluate(s => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === 'shade' && !c.isSpacedRepeat); sessionCards[i].q = Object.assign({}, sessionCards[i].q, { realSeed: s }); cardIndex = i; showNextCard(); }, strictSeed);
        await page.waitForTimeout(400);
        const ms = await page.evaluate(() => SFEqReal.model(currentCard.q));
        await page.click('.sh-sign[data-s="' + ms.sign + '"]');
        await page.waitForSelector('#sh-line:not([hidden]) .sh-tick');
        await page.click('.sh-tick[data-v="' + ms.b + '"]'); await page.click('#sh-open'); await page.click(ms.right ? '#sh-right' : '#sh-left');
        await page.click('#sh-check');
        await page.waitForSelector('#sh-count:not([disabled])');
        await page.fill('#sh-count', String(ms.b)); await page.press('#sh-count', 'Enter');
        ok(await page.evaluate(() => /does not count|itself/i.test(document.getElementById('feedback-box').textContent)), width + ': typing the boundary on a strict sign is named');
      } else {
        ok(await page.evaluate(() => !!document.querySelector('.cu-card')), width + ': the conversion card itself renders');
        ok(txt.includes(m.text), width + ': the story shows');
        ok(await page.evaluate(n => document.querySelectorAll('.cu-tile').length === n + 1 && document.querySelectorAll('.cu-slot').length === n, m.path.length), width + ': a tile per fact plus one odd one, a slot per step');
        for (const tl of m.right) {
          const bankUp = m.bank.find(x => x.f === tl.f).up;
          await page.click('.cu-tile[data-f="' + tl.f + '"]');
          if (bankUp !== tl.up) await page.click('.cu-slot.is-full[data-f="' + tl.f + '"]');
        }
        ok(await page.evaluate(() => document.querySelectorAll('#cu-chain .cu-u.is-gone').length >= 2), width + ': cancelled units are struck through');
        ok(await page.evaluate(() => /flip|turn/i.test(document.querySelector('.cu-slot.is-full').getAttribute('aria-label') || '')), width + ': a placed fraction says it can be turned');
        await page.click('#cu-check');
        await page.waitForSelector('#cu-solve:not([hidden]) input');
        await page.fill('#cu-num', String(m.answer)); await page.press('#cu-num', 'Enter');
        ok(await page.evaluate(b => correctCount === b + 1 && currentAnswered, b), width + ': right chain and number scores');
        await show(); await page.waitForTimeout(400);
        const w = await page.evaluate(() => wrongItems.length);
        /* the first fraction left the wrong way round: the leftover unit is named */
        const tl0 = m.right[0], up0 = m.bank.find(x => x.f === tl0.f).up;
        await page.click('.cu-tile[data-f="' + tl0.f + '"]');
        if (up0 === tl0.up) await page.click('.cu-slot.is-full[data-f="' + tl0.f + '"]');
        for (const tl of m.right.slice(1)) { const u = m.bank.find(x => x.f === tl.f).up; await page.click('.cu-tile[data-f="' + tl.f + '"]'); if (u !== tl.up) await page.click('.cu-slot.is-full[data-f="' + tl.f + '"]'); }
        await page.click('#cu-check');
        const note = await page.evaluate(() => document.getElementById('cu-note').textContent);
        ok(/still on (top|the bottom)/.test(note), width + ': the unit that did not cancel is named: ' + note.slice(0, 90));
        await page.click('#cu-clear');
        ok(await page.evaluate(() => !document.querySelector('.cu-slot.is-full')), width + ': Start over empties the chain');
        for (const tl of m.right) { const u = m.bank.find(x => x.f === tl.f).up; await page.click('.cu-tile[data-f="' + tl.f + '"]'); if (u !== tl.up) await page.click('.cu-slot.is-full[data-f="' + tl.f + '"]'); }
        await page.click('#cu-check');
        await page.waitForSelector('#cu-solve:not([hidden]) input');
        await page.fill('#cu-num', String(m.answer)); await page.press('#cu-num', 'Enter');
        ok(await page.evaluate(w => wrongItems.length === w + 1, w), width + ': right on the second try is still a miss');
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 0, width + ' ' + kind + ': no sideways scroll (' + over + ')');
      await show(); await page.waitForTimeout(400);
      const tutor = await page.evaluate(() => chatScene().question);
      ok(tutor.length > 30 && !/^Solve for x$/.test(tutor), width + ' ' + kind + ': the tutor sees the story');
      const mm = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const corr = await page.evaluate(() => correctAnswerText(currentCard.q));
      ok(corr.includes(String(mm.answer)), width + ' ' + kind + ': the results list says the answer: ' + corr);
      ok(errors.length === 0, width + ' ' + kind + ': no page errors ' + errors.join(' | '));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ SHADE UNITS FAILED (' + fails + ')' : 'EQ SHADE UNITS OK');
})().catch(e => { console.log('FAIL ' + e.stack); console.log('EQ SHADE UNITS FAILED'); process.exit(1); });
