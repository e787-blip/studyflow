// "Set up a fair test" (fairtest) and "Compare two cases" (twocases): the
// validators, the queue, each card answered right and wrong, the keyboard,
// escaping, phone width, and the answers the rest of the app reads back.
// Prints "FAIRTWO OK" when everything holds.
const h = require('./harness');
const fx = require('./fixture');
let fails = 0;
const assert = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + m); };
const clone = (o) => JSON.parse(JSON.stringify(o));

const FAIR = { type: 'fairtest', question: 'Does the amount of light change how tall a bean plant grows?',
  variables: [{ name: 'Light each day', a: '4 hours', b: '12 hours' }, { name: 'Water each day', a: '50 mL', b: '100 mL' },
              { name: 'Soil', a: 'sand', b: 'potting soil' }],
  test: 0, measure: 'plant height after two weeks', explanation: 'Only the light may differ.', difficulty: 'medium' };
const TWO = { type: 'twocases', question: 'Compare these two cases.',
  caseA: { title: 'The chores', text: 'Maya does the dishes and gets extra screen time, so she does them more often.' },
  caseB: { title: 'The seat belt', text: 'A car beeps until you buckle up. The beeping stops, so you buckle sooner next time.' },
  features: [{ text: 'A behaviour happens more often afterwards', where: 'both' },
             { text: 'Something pleasant is added', where: 'a' },
             { text: 'Something unpleasant is taken away', where: 'b' },
             { text: 'What follows the behaviour changes it', where: 'both' }],
  principle: 'Reinforcement makes a behaviour more likely, whether something good arrives or something bad stops.',
  explanation: 'Both are reinforcement.', difficulty: 'medium' };

function planWith(qs) {
  const p = clone(fx.plan);
  p.id = 'ft' + Math.random();
  p.days[0].questions = p.days[0].questions.slice(0, 3).concat(clone(qs));
  p.days[0].allowedTypes = ['mcq', 'truefalse', 'fill', 'write', 'fairtest', 'twocases'];
  return p;
}
async function toCard(page, type) {
  const ok = await page.evaluate((t) => {
    const i = sessionCards.findIndex(c => c.type === t && !c.isPretest);
    if (i < 0) return false;
    cardIndex = i; showNextCard();
    return !!(window.currentCard && window.currentCard.type === t);
  }, type);
  await page.waitForTimeout(450);
  return ok;
}
const mock = async () => ({ json: { result: '{"type":"none"}' } });
const setCells = (page, first, second) => page.evaluate(([a, b]) => {
  [a, b].forEach((side, s) => side.forEach((v, r) => { fairFlip(s, r); if (v === 1) fairFlip(s, r); }));
}, [first, second]);

(async () => {
  // 1. Validators and prompt shapes (sf-questions.js, in the page).
  {
    const env = await h.open({ plan: planWith([FAIR, TWO]), mock });
    const r = await env.page.evaluate(async ([F, T]) => {
      if (!window.SFQuestions) await new Promise((res) => { const s = document.createElement('script'); s.src = '/sf-questions.js'; s.onload = res; document.head.appendChild(s); });
      const Q = window.SFQuestions, run = (q) => { const d = { questions: [JSON.parse(JSON.stringify(q))] }; Q.sanitizeDayQuestions(d); return d.questions[0] || null; };
      const mod = (base, f) => { const q = JSON.parse(JSON.stringify(base)); f(q); return q; };
      return {
        schema: [Q.buildQuestionSchema(['fairtest'], 'Medium'), Q.buildQuestionSchema(['twocases'], 'Medium')],
        tally: Q.tallyFor(['fairtest', 'twocases']),
        good: [!!run(F), !!run(T)],
        wrongIndex: (run(mod(F, q => { q.test = 2; })) || {}).test,
        noIndex: run(mod(F, q => { delete q.test; q.question = 'What happens to the plant?'; q.measure = 'height'; })),
        same: run(mod(F, q => { q.variables[0].b = '4 hours'; })),
        held: (run(mod(F, q => { q.variables[1].b = '50 mL'; q.variables[2].b = 'sand'; })) || {}).variables,
        which: run(mod(F, q => { q.question = 'Which other factor could change how tall the plant grows?'; })),
        outcome: run(mod(F, q => { q.measure = 'light each day'; })),
        asAsked: (run(mod(F, q => { q.variables = q.variables.map(v => ({ name: v.name, setting: v.a, opposite: v.b })); })) || {}).variables,
        sameWord: run(mod(F, q => { q.variables[2] = { name: 'Pots', a: 'same pot', b: 'different pots' }; })),
        noBoth: run(mod(T, q => { q.features.forEach((f, i) => { f.where = i % 2 ? 'a' : 'b'; }); })),
        allBoth: run(mod(T, q => { q.features.forEach(f => { f.where = 'both'; }); })),
        badWhere: (run(mod(T, q => { q.features[1].where = 'A only'; q.features[2].where = 'Case B'; })) || {}).features,
        noPrinciple: run(mod(T, q => { q.principle = ''; })),
        oneCase: run(mod(T, q => { q.caseB = { title: '', text: '' }; }))
      };
    }, [FAIR, TWO]);
    assert(/"type":"fairtest".*"variables".*"test":/.test(r.schema[0]) && /"type":"twocases".*"caseA".*"features".*"principle"/.test(r.schema[1]), 'both types have a JSON shape');
    assert(/Fair test/.test(r.tally) && /Compare two cases/.test(r.tally), 'the quota line names them: ' + r.tally);
    assert(r.good[0] && r.good[1], 'good cards pass');
    assert(r.asAsked && r.asAsked[0].a === '4 hours' && r.asAsked[0].b === '12 hours' && r.sameWord === null, 'the shape the model is asked for is read; "same"/"different" as a setting is refused');
    assert(r.wrongIndex === 0, 'a "test" pointing at a factor the question never names is re-pointed to the one it does (' + r.wrongIndex + ')');
    assert(r.noIndex === null && r.same === null && r.outcome === null, 'refused: no tested factor, the tested factor with one setting, the measurement listed as a factor');
    assert(r.held && r.held[1].b === 'Not 50 mL' && r.held[2].b === 'Not sand' && r.which === null, 'a held factor with one value gets "Not <value>"; a "which factor" question is refused: ' + JSON.stringify(r.held));
    assert(r.noBoth === null && r.allBoth === null && r.noPrinciple === null && r.oneCase === null, 'refused: nothing shared, nothing different, no principle, one case');
    assert(r.badWhere && r.badWhere[1].where === 'a' && r.badWhere[2].where === 'b', '"A only" and "Case B" are read as a and b');
    await env.browser.close();
  }

  // 2. The queue.
  {
    const env = await h.open({ plan: planWith([FAIR, TWO]), mock });
    const r = await env.page.evaluate(() => {
      const n = {}, pre = {};
      sessionCards.forEach(c => { if (!c.q) return; const o = c.isPretest ? pre : n; if (!c.isSpacedRepeat) o[c.q.type] = (o[c.q.type] || 0) + 1; });
      return { n, pre };
    });
    assert(r.n.fairtest === 1 && r.n.twocases === 1 && !r.pre.fairtest && !r.pre.twocases, 'each queued exactly once, never in the pre-test: ' + JSON.stringify(r));
    await env.browser.close();
  }

  // 3. Fair test: right, then wrong with the reason under each row.
  {
    const env = await h.open({ plan: planWith([FAIR]), mock, width: 375 });
    const page = env.page;
    assert(await toCard(page, 'fairtest'), 'reached the fair test');
    let s = await page.evaluate(() => ({ cells: document.querySelectorAll('.fair-cell').length, off: document.getElementById('fair-check-btn').disabled,
      leak: /only the light|must differ/i.test(document.getElementById('session-card').innerText) }));
    assert(s.cells === 6 && s.off && !s.leak, 'six empty boxes, Check waits, nothing says which factor to change');
    await page.click('#fair-s0-r0');
    const one = await page.evaluate(() => document.getElementById('fair-s0-r0').innerText);
    await page.click('#fair-s0-r0');
    const two = await page.evaluate(() => document.getElementById('fair-s0-r0').innerText);
    await page.focus('#fair-s0-r0'); await page.keyboard.press('Enter');
    const three = await page.evaluate(() => ({ t: document.getElementById('fair-s0-r0').innerText, done: currentAnswered }));
    assert(/4 hours/.test(one) && /12 hours/.test(two) && /4 hours/.test(three.t) && !three.done, 'a box switches between its two settings, by tap and by Enter');
    await page.evaluate(() => { _fairState.pick = [[null, null, null], [null, null, null]]; });
    await setCells(page, [0, 0, 1], [1, 0, 1]);
    await page.evaluate(() => fairCheck());
    s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, c: correctCount, t: totalAnswered,
      dis: Array.from(document.querySelectorAll('.fair-cell')).every(b => b.disabled), next: document.getElementById('btn-next').disabled }));
    assert(/correct-fb/.test(s.fb) && s.c === 1 && s.t === 1 && s.dis && !s.next, 'only the light differs: right, locked, Next opens');
    assert(env.errors.length === 0, 'fair right: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  {
    const env = await h.open({ plan: planWith([FAIR]), mock });
    const page = env.page;
    await toCard(page, 'fairtest');
    await setCells(page, [0, 0, 0], [0, 1, 0]);
    await page.evaluate(() => fairCheck());
    const s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, rows: [0, 1, 2].map(i => document.getElementById('fair-why-' + i).textContent),
      bad: document.querySelectorAll('.fair-row.is-bad').length, ans: wrongItems[wrongItems.length - 1].userAns, key: correctAnswerText(currentCard.q) }));
    assert(/wrong-fb/.test(s.fb) && s.bad === 2, 'light unchanged and water changed: two rows are wrong');
    assert(/same in both/i.test(s.rows[0]) && /differs, so/i.test(s.rows[1]) && !s.rows[2], 'each wrong row says why: ' + JSON.stringify(s.rows));
    assert(/Test 1/.test(s.ans) && /Test 2/.test(s.ans) && /Only light each day differs/i.test(s.key), 'the results screen has what was set up and the key: ' + s.ans + ' / ' + s.key);
    assert(env.errors.length === 0, 'fair wrong: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }

  // 4. Two cases: the principle is held back, then every row is marked.
  for (const right of [true, false]) {
    const env = await h.open({ plan: planWith([TWO]), mock, width: 375 });
    const page = env.page;
    assert(await toCard(page, 'twocases'), 'reached compare two cases');
    let s = await page.evaluate(() => ({ rows: document.querySelectorAll('.tcs-row').length, off: document.getElementById('tcs-check-btn').disabled,
      shown: /whether something good arrives/i.test(document.getElementById('session-card').innerText), over: document.documentElement.scrollWidth > window.innerWidth }));
    assert(s.rows === 4 && s.off && !s.shown && !s.over, 'four statements, Check waits, the principle is not shown yet, nothing overflows at 375');
    const picks = right ? ['both', 'a', 'b', 'both'] : ['both', 'b', 'b', 'a'];
    for (let i = 0; i < 4; i++) await page.click('#tcs-' + i + '-' + picks[i]);
    await page.evaluate(() => tcsCheck());
    s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, good: document.querySelectorAll('.tcs-row.is-good').length,
      bad: document.querySelectorAll('.tcs-row.is-bad').length, principle: document.getElementById('tcs-principle').innerText,
      pressed: document.querySelectorAll('.tcs-seg button[aria-pressed="true"]').length, ans: wrongItems.length ? wrongItems[wrongItems.length - 1].userAns : '',
      key: correctAnswerText(currentCard.q) }));
    assert(right ? (/correct-fb/.test(s.fb) && s.good === 4) : (/wrong-fb/.test(s.fb) && s.good === 2 && s.bad === 2), (right ? 'all four right' : 'two wrong: a miss') + ' (' + s.good + '/' + s.bad + ')');
    assert(/whether something good arrives/.test(s.principle) && s.pressed === 4, 'the shared principle arrives after the check; the picks stay shown');
    assert(right || (/Both/.test(s.ans) && /Both: /.test(s.key)), 'answers read back as words: ' + s.ans + ' / ' + s.key);
    assert(env.errors.length === 0, 'two cases: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }

  // 5. The rest of the app: teach-it-back, walkthroughs, hostile text, broken cards.
  {
    const evil = '<img src=x onerror="window.__pwned=1">';
    const bad = [
      Object.assign(clone(FAIR), { question: FAIR.question + evil, measure: evil, variables: FAIR.variables.map(v => ({ name: v.name + evil, a: v.a + evil, b: v.b })) }),
      Object.assign(clone(TWO), { caseA: { title: evil, text: TWO.caseA.text + evil }, principle: evil, features: TWO.features.map(f => ({ text: f.text + evil, where: f.where })) }),
      { type: 'fairtest', question: 'Broken', variables: [], test: 0 },
      { type: 'twocases', question: 'Broken two', features: [] }
    ];
    const env = await h.open({ plan: planWith(bad), mock });
    const page = env.page;
    const seen = await page.evaluate(() => {
      const out = [];
      for (let i = 0; i < 40; i++) {
        const c = window.currentCard;
        if (c && c.q && /fairtest|twocases/.test(c.type)) {
          out.push(c.type + ':' + c.q.question.slice(0, 6));
          if (c.type === 'fairtest' && c.q.variables.length) { c.q.variables.forEach((v, r) => { fairFlip(0, r); fairFlip(1, r); }); fairCheck(); }
          if (c.type === 'twocases' && c.q.features.length) { c.q.features.forEach((f, r) => tcsPick(r, 'both')); tcsCheck(); }
        }
        showNextCard();
      }
      return { out, pwned: !!window.__pwned, imgs: document.querySelectorAll('#session-card img').length };
    });
    assert(!seen.pwned && seen.imgs === 0, 'model markup is text on both cards');
    assert(!seen.out.some(x => /Broke/.test(x)) && seen.out.length >= 2, 'broken cards are skipped: ' + seen.out.join(', '));
    assert(env.errors.length === 0, 'hostile: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  {
    const env = await h.open({ plan: planWith([FAIR, TWO]), mock });
    const r = await env.page.evaluate((qs) => qs.map(q => {
      const mount = document.createElement('div'); document.body.appendChild(mount);
      let ok = false;
      try { ok = !!SFWhiteboard.render(mount, SFWhiteboard.fromWrongAnswer(q, day), function () {}); } catch (e) { ok = e.message; }
      mount.remove();
      const walk = sfPicWalkFor(q);
      return { feyn: feynmanConcept(q), ok, labels: walk ? walk.rows.map(x => x.label) : [], type: cardTypeFor(q) };
    }), [FAIR, TWO]);
    assert(r[0].type === 'fairtest' && r[1].type === 'twocases', 'cardTypeFor knows both');
    assert(/fair test/i.test(r[0].feyn) && !/^Does/.test(r[0].feyn) && /chores/i.test(r[1].feyn), 'teach-it-back asks for the idea: ' + r.map(x => x.feyn).join(' | '));
    assert(r.every(x => x.ok === true && x.labels.some(l => /answer/i.test(l))), 'both walkthroughs render and give the answer: ' + JSON.stringify(r.map(x => x.labels)));
    assert(env.errors.length === 0, 'helpers: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'FAIRTWO OK');
})();
