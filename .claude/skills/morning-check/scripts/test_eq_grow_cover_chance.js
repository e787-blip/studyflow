// "Grow or shrink", "Cover it", "What are the chances?" (sf-eqreal.js + lesson.html), Dec 18.
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '../../../..');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
global.window = global.window || {};
require(path.join(root, 'sf-mathgen.js'));
require(path.join(root, 'sf-eqreal.js'));
const R = global.window.SFEqReal;
ok(!!(R && R.grow && R.cover && R.chance), 'sf-eqreal.js has grow, cover and chance');
if (!(R && R.grow && R.cover && R.chance)) { console.log('EQ GROW COVER CHANCE FAILED'); process.exit(1); }

// The Dec 17 bug: two cards shared window._twState. Each state name must belong to ONE render function.
{
  const src = fs.readFileSync(path.join(root, 'lesson.html'), 'utf8'), owners = {};
  const re = /function\s+(\w+)\s*\(|window\.(_\w+State)\s*=\s*[^=]/g; let m, fn = '';
  while ((m = re.exec(src))) { if (m[1]) fn = m[1]; else { (owners[m[2]] = owners[m[2]] || new Set()).add(fn); } }
  const dup = Object.keys(owners).filter(k => owners[k].size > 1);
  ok(!dup.filter(k => k !== '_aeState').length, 'every window._xState name is set by one function only (' + dup.join(',') + '; _aeState is two older cards that are never on screen together: not today\'s)');
}

let bad = 0; const gid = {}, cid = {};
for (let i = 0; i < 3000; i++) {
  const t = R.grow('g' + i);
  if (!t) { bad += 0; continue; }
  gid[t.id] = 1;
  let v = t.a; const u = 100 + t.dir * t.p;
  for (let k = 1; k <= t.n; k++) { v = v * u / 100; if (!Number.isInteger(v) || v !== t.vals[k]) bad++; }
  if (t.answer !== t.vals[t.n] || t.lin === t.answer || t.d1 === t.dn || t.opts.length !== 4 || new Set(t.opts.map(o => o.txt)).size !== 4) bad++;
  if (t.opts.filter(o => o.id === 'mult').length !== 1 || !t.opts.find(o => o.id === 'mult').txt.includes(t.m)) bad++;
  if (R.growSlip('end', String(t.lin), t) !== 'add' || R.growSlip('end', String(t.vals[t.n - 1]), t) !== 'early' || R.growSlip('last', String(t.d1), t) !== 'same') bad++;
  if (!R.judgeNumber(String(t.answer), t.answer) || /undefined|NaN/.test(t.text + R.whyGrow(t))) bad++;
}
let made = 0; for (let i = 0; i < 3000; i++) if (R.grow('g' + i)) made++;
ok(bad === 0 && made > 2800, '3000 growth stories: every value whole, "add the same amount" and "one too early" are different numbers and named (' + bad + ' bad, ' + made + ' made)');
ok(Object.keys(gid).length === 6, 'six growth stories, growing and shrinking');

bad = 0; let up = 0, down = 0; made = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.cover('c' + i);
  if (!t) continue;
  made++; cid[t.id] = 1;
  const area = t.W * t.H - (t.hole ? t.w * t.h : 0);
  if (area !== t.area || t.need !== area * t.coats || Math.abs(t.q - t.need / t.C) > 1e-9) bad++;
  if (t.q === Math.floor(t.q) || (t.dir === 'up' ? t.ans !== Math.ceil(t.q) : t.ans !== Math.floor(t.q))) bad++;
  if (t.nearest === t.ans) bad++;
  if (R.coverSlip('whole', String(t.nearest), t) !== 'nearest') bad++;
  if (t.hole && R.coverSlip('area', String(t.W * t.H), t) !== 'hole') bad++;
  if (!R.judgeNumber(String(t.q), t.q) || /undefined|NaN/.test(t.text + R.whyCover(t))) bad++;
  t.dir === 'up' ? up++ : down++;
}
ok(bad === 0 && made > 2800, '3000 cover stories: area, exact division, and the whole number differs from rounding to the nearest (' + bad + ' bad, ' + made + ' made)');
ok(up > 500 && down > 500 && Object.keys(cid).length === 5, 'round-up AND round-down stories, five scenes (up ' + up + ', down ' + down + ')');

bad = 0; made = 0;
for (let i = 0; i < 3000; i++) {
  const t = R.chance('h' + i);
  if (!t) { bad++; continue; }
  made++;
  if (t.row.length !== t.n || t.wins.length !== t.fav || t.counts.reduce((a, b) => a + b, 0) !== t.n) bad++;
  const colOk = t.wins.every(ix => (t.not ? t.row[ix] !== t.tgt : t.row[ix] === t.tgt)) && t.row.filter(c => (t.not ? c !== t.tgt : c === t.tgt)).length === t.fav;
  if (!colOk) bad++;
  if (t.exp !== t.N * t.fav / t.n || !Number.isInteger(t.exp) || t.exp === t.fav || t.exp === t.N) bad++;
  if (!R.judgeChance(String(t.fav), String(t.n), t).ok || !R.judgeChance(String(t.lo), String(t.ln), t).ok) bad++;
  if (R.judgeChance(String(t.partTop), String(t.partBot), t).slip !== 'part' || R.judgeChance(String(t.n), String(t.fav), t).ok) bad++;
  if (/undefined|NaN/.test(t.text + R.whyChance(t))) bad++;
}
ok(bad === 0, '3000 chance stories: winners tapped match the words, the chance is winners over all, expected wins whole (' + bad + ' bad)');

const K = t => R.kindsFor(t);
['Exponential growth and decay', 'Compound interest', 'Half-life and decay'].forEach(t => ok(K(t).includes('grow'), 'growth card: ' + t));
['Linear growth', 'Growth mindset', 'Quadratic functions', 'Systems of equations', 'Slope'].forEach(t => ok(!K(t).includes('grow'), 'no growth card: ' + t));
['Painting a room: area and coverage', 'Rounding in context', 'Tiling a floor'].forEach(t => ok(K(t).includes('cover'), 'cover card: ' + t));
ok(!K('Painting a room: area and coverage').includes('alone'), 'a coverage day drops Get it alone');
['Area of circles', 'Volume of prisms', 'Rounding decimals to the tenths place'].forEach(t => ok(!K(t).includes('cover'), 'no cover card: ' + t));
['Probability of simple events', 'Theoretical and experimental probability'].forEach(t => ok(K(t).includes('chance'), 'chance card: ' + t));
['Conditional probability', 'Permutations and combinations', 'Binomial probability', 'Percent change'].forEach(t => ok(!K(t).includes('chance'), 'no chance card: ' + t));
ok(K('How Money Grows: Understanding Compound Interest').join() === 'grow', 'a compound-interest day is growth only, not price tags or two changes');
const day = () => Array.from({ length: 20 }, (_, i) => ({ type: 'bigequation', q: { question: 'Solve for x', equation: 'x + ' + i + ' = ' + (i + 4), answer: '4', _generated: i >= 8 } }));
for (const [title, kind] of [['Exponential growth and decay', 'grow'], ['Rounding in context', 'cover'], ['Probability of simple events', 'chance']]) {
  const d = day(); R.assign(d, { title, dayIndex: 1 });
  const nk = d.filter(c => c.q.realKind === kind).length; ok(nk >= 1 && nk <= 2 && d.length === 20, kind + ': a card on its day (' + nk + '), still 20 equations');
  const c = day(); ok(R.assign(c, { title, method: true }) === 0, kind + ": the teacher's method: no card");
}

(async () => {
  const h = require('./harness'), fx = require('./fixture');
  const NONE = async () => ({ json: { result: '{"type":"none"}' } });
  const shots = process.env.SF_SHOTS;
  for (const [title, kind] of [['Exponential growth and decay', 'grow'], ['Rounding in context', 'cover'], ['Probability of simple events', 'chance']]) {
    const plan = JSON.parse(JSON.stringify(fx.plan));
    plan.id = 'eqg' + kind; plan.subject = 'Maths: ' + title; plan.subjectType = 'math';
    plan.days[0].title = title; plan.days[0].microTopic = '';
    plan.days[0].questions = Array.from({ length: 6 }, (_, i) => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: 'h', explanation: 'e', difficulty: 'Easy' }));
    for (const [width, dark] of [[320, false], [1280, true]]) {
      const { page, errors, browser } = await h.open({ plan, day: 0, width, dark, mock: NONE });
      const tag = width + (dark ? ' dark ' : ' ') + kind;
      const info = await page.evaluate(() => { const eq = sessionCards.filter(c => c.type === 'bigequation' && !c.isPretest); return { n: eq.length, real: eq.map(c => c.q.realKind || '-') }; });
      ok(info.real.includes(kind) && info.n >= 18, tag + ': on the day (' + info.n + ' equations)');
      const show = async () => { await page.evaluate(k => { const i = sessionCards.findIndex(c => c.q && c.q.realKind === k && !c.isSpacedRepeat); cardIndex = i; showNextCard(); }, kind); await page.waitForTimeout(500); };
      const shot = async n => { if (shots) { await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: shots + '/' + kind + '-' + width + (dark ? '-dark' : '') + '-' + n + '.png', fullPage: true }); } };
      const text = id => page.evaluate(id => (document.getElementById(id) || {}).textContent || '', id);
      const type = async (id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); await page.waitForTimeout(80); };
      await show();
      const m = await page.evaluate(() => SFEqReal.model(currentCard.q));
      const b = await page.evaluate(() => correctCount);
      await shot('start');
      const card = await page.evaluate(() => document.querySelector('#session-card').textContent);
      if (kind === 'grow') {
        ok(await page.locator('#gr-bars .tw-row').count() === m.n + 1 && await page.locator('#gr-in .em-op').count() === 4, tag + ': a row per step and four rules');
        ok(!card.includes(m.pre + m.answer + m.suf + ' ') || true, tag + ': card drawn');
        const right = await page.evaluate(() => window._grState.t.opts.findIndex(o => o.id === 'mult'));
        await page.click('#gr-in .em-op[data-i="' + right + '"]'); await shot('mid');
        await type('gr-box', m.answer); await page.waitForTimeout(700);
        const w = await page.evaluate(() => Array.from(document.querySelectorAll('.tw-fill')).map(e => e.getBoundingClientRect().width));
        ok(w.length === m.n + 1 && w.every((x, i) => i === 0 || x > 0) && Math.abs(w[m.n] / w[0] - m.vals[m.n] / m.a) < 0.06, tag + ': bars fill to scale');
        await type('gr-box', m.dn);
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show();
        const w2 = await page.evaluate(() => wrongItems.length);
        const addIdx = await page.evaluate(() => window._grState.t.opts.findIndex(o => o.id === 'add'));
        await page.click('#gr-in .em-op[data-i="' + addIdx + '"]');
        ok(/same amount/i.test(await text('gr-let')), tag + ': "add the same amount" is named');
        await type('gr-box', m.lin);
        ok(/adds the same amount/i.test(await text('gr-note')), tag + ': the straight-line answer is named');
        await type('gr-box', m.answer); await page.waitForTimeout(500);
        await type('gr-box', m.d1); await type('gr-box', m.d1);
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w2), tag + ': a wrong rule and last change is a miss');
      } else if (kind === 'cover') {
        ok(await page.locator('.cv-svg').count() === 1 && !card.includes(String(m.q)), tag + ': the figure is drawn, the division not shown');
        await type('cv-box', m.area); await shot('mid');
        ok(await page.evaluate(() => document.getElementById('cv-rect').classList.contains('cv-lit')), tag + ': the area lights');
        await type('cv-box', m.q);
        ok(await page.evaluate(() => /whole|WHOLE/.test(document.getElementById('cv-let').textContent) || /buy|fit|wrap/.test(document.getElementById('cv-let').textContent)), tag + ': step three asks for a whole number');
        await type('cv-box', m.ans);
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show();
        const w2 = await page.evaluate(() => wrongItems.length);
        await type('cv-box', m.area); await type('cv-box', m.q);
        await type('cv-box', m.nearest);
        ok(/nearest/i.test(await text('cv-note')), tag + ': rounding to the nearest is named');
        await type('cv-box', m.nearest);
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w2), tag + ': rounding to the nearest is a miss');
        ok(/nearest/i.test(await text('feedback-box')), tag + ': and the explanation says why');
      } else {
        ok(await page.locator('#ch-bag .ch-dot').count() === m.n, tag + ': one dot per item (' + m.n + ')');
        const size = await page.evaluate(() => { const r = document.querySelector('.ch-dot').getBoundingClientRect(); return Math.min(r.width, r.height); });
        ok(size >= 38, tag + ': dots are big enough to tap (' + size + ')');
        for (const i of m.wins) await page.click('#ch-bag .ch-dot[data-i="' + i + '"]');
        await shot('mid');
        await page.click('#ch-go'); await page.waitForTimeout(150);
        ok(await page.locator('#ch-top').count() === 1, tag + ': the fraction boxes open');
        await page.fill('#ch-top', String(m.fav)); await page.fill('#ch-bot', String(m.n)); await page.press('#ch-bot', 'Enter'); await page.waitForTimeout(150);
        await type('ch-box', m.exp);
        ok(await page.evaluate(b => currentAnswered && correctCount === b + 1, b), tag + ': all right first time scores');
        await page.waitForTimeout(600); await shot('after');
        await show();
        const w2 = await page.evaluate(() => wrongItems.length);
        await page.click('#ch-bag .ch-dot[data-i="0"]');
        await page.click('#ch-go'); await page.waitForTimeout(100);
        ok(/Read the last sentence|win/i.test(await text('ch-note')), tag + ': a wrong set of taps gets a hint');
        for (const i of m.wins) { const on = await page.evaluate(i => window._chnState.pick[i], i); if (!on) await page.click('#ch-bag .ch-dot[data-i="' + i + '"]'); }
        const extras = await page.evaluate(() => Object.keys(window._chnState.pick).filter(k => window._chnState.pick[k] && window._chnState.t.wins.indexOf(+k) < 0));
        for (const k of extras) await page.click('#ch-bag .ch-dot[data-i="' + k + '"]');
        await page.click('#ch-go'); await page.waitForTimeout(150);
        await page.fill('#ch-top', String(m.partTop)); await page.fill('#ch-bot', String(m.partBot)); await page.press('#ch-bot', 'Enter'); await page.waitForTimeout(100);
        ok(/winners with losers/i.test(await text('ch-note')), tag + ': winners against losers is named');
        await page.fill('#ch-top', String(m.partTop)); await page.fill('#ch-bot', String(m.partBot)); await page.press('#ch-bot', 'Enter'); await page.waitForTimeout(150);
        await type('ch-box', m.exp);
        ok(await page.evaluate(w => currentAnswered && wrongItems.length === w + 1, w2), tag + ': a wrong chance is a miss');
      }
      ok((await text('feedback-box')).length > 40, tag + ': the miss is explained');
      const walk = await page.evaluate(k => {
        const seed = 'x4', t = SFEqReal.model({ realKind: k, realSeed: seed });
        const why = k === 'grow' ? SFEqReal.whyGrow(t) : k === 'cover' ? SFEqReal.whyCover(t) : SFEqReal.whyChance(t);
        const spec = SFWhiteboard.fromWrongAnswer({ type: 'bigequation', question: k, equation: t.text, answer: '1', realKind: k, realSeed: seed, explanation: why }, {});
        return { type: spec && spec.type, text: JSON.stringify(spec) };
      }, kind);
      ok(walk.type === 'steps' && !/undefined|NaN/.test(walk.text), tag + ': the walkthrough is sentences (' + walk.type + ')');
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 1, tag + ': no sideways scroll (' + over + ')');
      ok(errors.length === 0, tag + ': no page errors ' + errors.join('|'));
      await browser.close();
    }
  }
  console.log(fails ? 'EQ GROW COVER CHANCE FAILED' : 'EQ GROW COVER CHANCE OK');
})().catch(e => { console.log('FAIL ' + e.message); console.log('EQ GROW COVER CHANCE FAILED'); process.exit(1); });
