// Practice in the teacher's own way (Dec 2026), on real pages with api/generate
// mocked. Ionic bonding is written by the app from a real notebook page (its
// three readings are in fixtures_ionic_reads.json); equations and the box
// method are written by the model and proved. The session asks the learner to
// fill them in, grades them, and never prints an answer before it is given.
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const h = require('./harness');
const fx = require('./fixture');
const { chromium } = require('./pw');
const READS = require('./fixtures_ionic_reads.json');
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
const box0 = { window: {} };
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../../../../sf-teacherway.js'), 'utf8'), box0);
const W = box0.window.SFWay;
let fails = 0;
const assert = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };

const IONS = JSON.parse(JSON.stringify(W.compound(READS[0])));
const ION_PROBLEMS = JSON.parse(JSON.stringify(W.generate(W.compound(READS[0]))));
const WRONG = { lines: ['Mg ..... N', 'Mg²    N⁵', 'Mg²⁺    N³⁻', 'Mg₂N₃', 'Magnesium Nitride', '5 atoms'] };

function plan(method, problems) {
  const p = JSON.parse(JSON.stringify(fx.plan));
  p.id = 'tw' + Math.random().toString(36).slice(2, 7); p.subject = 'Science: ionic bonding'; p.subjectType = 'science';
  p.method = { methods: [Object.assign({}, method || IONS, { problems: problems === null ? undefined : (problems || ION_PROBLEMS.concat(WRONG)) })] };
  return p;
}
const mock = async () => ({ json: { result: '{"type":"none"}' } });
const positions = page => page.evaluate(() => {
  const real = sessionCards.filter(c => c.q && !c.isPretest);
  const at = []; real.forEach((c, i) => { if (c.type === 'teacherway') at.push(i + 1); });
  const mine = sessionCards.filter(c => c.type === 'teacherway');
  return { at, pre: mine.filter(c => c.isPretest).length, qs: mine.map(c => c.q.question), lines: mine.map(c => c.q.lines) };
});
/* nth teacher-way card of the session */
const show = async (page, nth) => {
  await page.waitForFunction(() => typeof sessionCards !== 'undefined' && sessionCards.some(c => c.type === 'teacherway'), null, { timeout: 15000 });
  await page.evaluate(n => { const all = sessionCards.map((c, i) => c.type === 'teacherway' ? i : -1).filter(i => i >= 0); cardIndex = all[n]; showNextCard(); }, nth || 0);
  await page.waitForSelector('#session-card .tw-card', { timeout: 15000 });
  await page.waitForTimeout(500);
};
const fill = (page, values) => page.evaluate(v => {
  document.querySelectorAll('#session-card .tw-in').forEach((el, i) => { el.value = v[i]; el.dispatchEvent(new Event('input', { bubbles: true })); });
}, values);
const score = page => page.evaluate(() => ({ c: correctCount, t: totalAnswered, miss: wrongItems.length,
  right: (wrongItems.length ? correctAnswerText(wrongItems[wrongItems.length - 1].q) : ''), mine: (wrongItems.length ? wrongItems[wrongItems.length - 1].userAns : ''),
  bad: document.querySelectorAll('#session-card .sel-wrong').length, good: document.querySelectorAll('#session-card .sel-right').length,
  fix: Array.from(document.querySelectorAll('#session-card .tw-fix')).map(e => e.textContent),
  links: document.querySelectorAll('#session-card .sfwb-explain').length,
  after: document.querySelectorAll('#session-card .tm-steps').length }));
const look = page => page.evaluate(() => {
  const sc = document.getElementById('session-card'), card = sc.querySelector('.tw-card');
  const ins = Array.from(sc.querySelectorAll('.tw-in')), boxes = card.querySelectorAll('.tw-box');
  const copy = card.cloneNode(true);
  const sym = card.querySelector('.tw-line:nth-child(2) .tw-text'), upIn = card.querySelector('.tw-in.tw-up');
  return { work: copy.textContent, html: copy.innerHTML, kinds: ins.map(i => i.getAttribute('data-kind')).join(','), values: ins.map(i => i.value).join(''),
    up: ins.filter(i => i.classList.contains('tw-up')).length,
    raised: !!(sym && upIn) && upIn.getBoundingClientRect().top + upIn.getBoundingClientRect().height / 2 < sym.getBoundingClientRect().top + sym.getBoundingClientRect().height / 2 - 4,
    boxes: boxes.length, inBox: boxes.length ? Array.from(boxes[0].querySelectorAll('.tw-in')).map(i => i.getAttribute('data-kind')).join(',') : '',
    border: boxes.length ? parseFloat(getComputedStyle(boxes[0]).borderTopWidth) : 0,
    small: ins.concat(Array.from(sc.querySelectorAll('.tw-choice'))).filter(i => i.type !== 'hidden' && i.offsetHeight < 44).length,
    choices: Array.from(sc.querySelectorAll('.tw-choice')).map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')),
    stem: (sc.querySelector('.q-text') || {}).textContent || '', steps: (sc.querySelector('.tm-steps') || {}).textContent || '',
    check: !!document.getElementById('tw-check-btn') && document.getElementById('tw-check-btn').disabled,
    wide: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});
const answers = lines => JSON.parse(JSON.stringify(W.blanks({ lines }))).map(b => b.answer);

(async () => {
  // ── ionic bonding, the teacher's way ─────────────────────────────────
  let e = await h.open({ plan: plan(), day: 0, mock });
  let page = e.page;
  const p = await positions(page);
  assert(p.at.join(',') === '2,5,9' && p.pre === 0, 'teacher-way cards at the 2nd, 5th and 9th practice questions, never the pre-test: ' + p.at.join(','));
  assert(p.lines.length === 3 && p.lines[0].length === 6 && p.lines[1].length === 6 && p.lines[2].length === 2, 'two full problems, then a can-they-bond');
  assert(p.qs.every((q, i) => p.lines[i].slice(1).every(l => q.indexOf(l) < 0)), 'the stored question text gives no answer away: ' + p.qs[0]);
  assert(p.lines.every(l => l.join() !== WRONG.lines.join()), 'a stored wrong problem is never shown');

  await show(page, 0);
  let r = await look(page);
  const pair = p.lines[0][0];
  assert(r.work.indexOf(pair.split(' ')[0]) > -1 && r.work.indexOf('.....') > -1, 'the elements and the dots are given: ' + pair);
  assert(r.kinds === 'number,number,charge,charge,formula,name,number', 'blanks in the teacher\'s order: ' + r.kinds);
  assert(r.values === '' && p.lines[0].slice(3, 5).every(l => r.html.indexOf(l) < 0), 'no answer anywhere before answering');
  assert(r.up === 4 && r.raised, 'valence electrons and charges are written up high, beside the symbol');
  assert(r.boxes === 1 && r.inBox === 'formula,name,number' && r.border >= 2, 'one box round the formula, name and atom count: ' + r.inBox);
  assert(/Swap the charge numbers/.test(r.steps) && /Do not shorten/.test(r.steps) && /cannot bond/.test(r.steps), 'the teacher\'s steps and rules are beside it');
  assert(r.check === true && r.small === 0 && r.wide <= 0, 'Check waits, every box is 44px tall, nothing sideways: ' + r.small + '/' + r.wide);
  await page.click('#tw-in-4'); await page.keyboard.type('Mg2O2');
  assert(await page.inputValue('#tw-in-4') === 'Mg₂O₂', 'typed numbers sit low, as in a formula: ' + await page.inputValue('#tw-in-4'));
  await page.click('#tw-in-2'); await page.click('#session-card .mx-key[data-v="+"]');
  assert(await page.inputValue('#tw-in-2') === '+', 'the plus key types into the blank');
  await page.keyboard.press('Enter');
  assert(await page.evaluate(() => /^tw-in-/.test(document.activeElement.id) && document.activeElement.id !== 'tw-in-2'), 'Enter moves to the next blank');
  const before = await score(page);
  await fill(page, answers(p.lines[0]));
  await page.click('#tw-check-btn'); await page.waitForTimeout(700);
  let s = await score(page);
  assert(s.c === before.c + 1 && s.t === before.t + 1 && s.good === 7 && s.bad === 0, 'right answers are graded right: ' + JSON.stringify(s));
  assert(s.after === 1 && s.links === 0, 'the steps are not repeated and no other method is offered');

  await show(page, 1);
  const second = p.lines[1], wrong = answers(second);
  wrong[4] = 'XyZ'; wrong[6] = '99';
  await fill(page, wrong);
  await page.click('#tw-check-btn'); await page.waitForTimeout(700);
  s = await score(page);
  assert(s.bad === 2 && s.good === 5 && s.miss === 1, 'wrong blanks are marked: ' + s.good + '/' + s.bad);
  assert(s.fix.join('|') === answers(second)[4] + '|' + answers(second)[6], 'the right answer sits beside each wrong blank: ' + s.fix.join('|'));
  assert(s.right.indexOf(second[3]) > -1 && s.mine.indexOf('99') > -1, 'results show the teacher\'s lines and what was typed: ' + s.right);

  await show(page, 2);
  r = await look(page);
  assert(/Can these two make an ionic bond\?/.test(r.stem) && r.choices.join() === 'Can bond:false,Cannot bond:false' && r.check === true, 'can-they-bond is two buttons: ' + r.choices.join());
  assert(r.small === 0 && r.boxes === 0, 'big enough to tap, no box');
  const right = p.lines[2][1], other = right === 'Can bond' ? 'Cannot bond' : 'Can bond';
  await page.focus('#session-card .tw-choice[data-v="' + other + '"]'); await page.keyboard.press('Enter');
  r = await look(page);
  assert(r.choices.indexOf(other + ':true') > -1 && r.check === false && r.values === other, 'a button picks by keyboard, and does not move on: ' + r.choices.join());
  await page.click('#tw-check-btn'); await page.waitForTimeout(700);
  s = await score(page);
  assert(await page.textContent('#tw-check-btn') === 'Not that one', 'a single pick is not counted out of one');
  assert(s.miss === 2 && s.mine === other && s.right.indexOf(right) > -1, 'a wrong pick is recorded with what was chosen: ' + s.mine);
  assert(await page.evaluate(([a, b]) => document.querySelector('.tw-choice[data-v="' + a + '"]').classList.contains('sel-right') && document.querySelector('.tw-choice[data-v="' + b + '"]').classList.contains('sel-wrong'), [right, other]), 'the right button is shown');
  assert(e.errors.length === 0, 'no page errors ' + e.errors.join('|'));
  await e.browser.close();

  // small phone, dark
  e = await h.open({ plan: plan(), day: 0, mock, width: 320, dark: true });
  await show(e.page, 0);
  r = await look(e.page);
  assert(r.wide <= 0 && r.boxes === 1 && r.raised, 'fits a 320px phone in dark mode: ' + r.wide);
  assert(e.errors.length === 0, 'no page errors ' + e.errors.join('|'));
  await e.browser.close();

  // a teacher who boxed nothing gets no box
  e = await h.open({ plan: plan(Object.assign({}, IONS, { rules: IONS.rules.filter(x => !/Box/.test(x)) })), day: 0, mock });
  await show(e.page, 0);
  assert((await look(e.page)).boxes === 0, 'no box unless the teacher draws one');
  await e.browser.close();

  // a method only described: nothing on the card claims to be the teacher's own
  const SAID = JSON.parse(JSON.stringify(W.compound('Ionic compounds form from ions.', 'ionic bonds: my teacher does the criss cross method')));
  e = await h.open({ plan: plan(SAID, JSON.parse(JSON.stringify(W.generate(SAID)))), day: 0, mock });
  await show(e.page, 0);
  const said = await e.page.evaluate(() => ({ stem: document.querySelector('#session-card .q-text').textContent, all: document.querySelector('#session-card .card-body').textContent }));
  assert(said.stem === 'Fill in the blanks.' && /An example/.test(said.all) && !/teacher’s example|teacher’s steps|your teacher does/.test(said.all), 'our own example is never called the teacher\'s: ' + said.stem);
  await e.browser.close();

  // ── equations and the box method, written by the model ───────────────
  const BOX = ['23 x 15', '        20     3', '  10   200    30', '   5   100    15', '200 + 30 + 100 + 15 = 345'];
  const MINE = ['24 x 12', '        20     4', '  10   200    40', '   2    40     8', '200 + 40 + 40 + 8 = 288'];
  const boxy = { topic: 'Box method', kind: 'representing', steps: ['Split', 'Add'], rules: [], layout: '', example: BOX };
  e = await h.open({ plan: plan(boxy, [{ lines: MINE }]), day: 0, mock, width: 320 });
  await show(e.page);
  const grid = await e.page.evaluate(() => {
    const t = document.querySelector('#session-card table.tw-grid'); if (!t) return null;
    const rows = Array.from(t.rows).map(r => Array.from(r.cells).map(c => { const i = c.querySelector('input'); return i ? Math.round(i.getBoundingClientRect().left) : null; }));
    return { rows, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  assert(grid && grid.rows.length === 3 && grid.rows.every(x => x.length === 3) && grid.rows[0][0] === null, 'a 2 by 2 box with its labels on top and at the side');
  assert(grid && grid.rows[0][1] === grid.rows[1][1] && grid.rows[1][1] === grid.rows[2][1] && grid.rows[0][2] === grid.rows[2][2] && grid.wide <= 0, 'columns line up and fit 320px');
  const ex = await e.page.evaluate(() => { const d = document.querySelector('#session-card .tm-steps'); const x = d && d.querySelector('details.tw-ex'); return d && { open: d.open, ex: !!x, exOpen: x && x.open }; });
  assert(ex && ex.open && ex.ex && !ex.exOpen, 'steps open; the teacher\'s example one tap away');
  await e.browser.close();

  const LINE = ['2x + 3 = 11', '    - 3   - 3', '2x = 8', '/2   /2', 'x = 4', 'Check: 2(4) + 3 = 11'];
  const EQ = ['3x + 5 = 20', '    - 5   - 5', '3x = 15', '/3   /3', 'x = 5', 'Check: 3(5) + 5 = 20'];
  for (const [steps, rules, want] of [[['Draw a line down the middle through the equals sign', 'Divide both sides'], ['Box your answer'], true], [['Subtract', 'Divide'], [], false]]) {
    e = await h.open({ plan: plan({ topic: 'Two-step equations', kind: 'solving', steps, rules, layout: '', example: LINE }, [{ lines: EQ }]), day: 0, mock, width: 320 });
    await show(e.page);
    const m = await e.page.evaluate(() => {
      const t = document.querySelector('#session-card table.tw-sides'), card = document.querySelector('#session-card .tw-card');
      const eq = t ? Array.from(t.querySelectorAll('td.tw-mid')).filter(c => c.textContent.trim() === '=').map(c => Math.round(c.getBoundingClientRect().left)) : [];
      const bx = card.querySelector('.tw-answer');
      return { sides: !!t, eq, box: bx ? bx.textContent.replace(/\s+/g, '') : null, inputs: card.querySelectorAll('input').length,
        wide: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    if (want) assert(m.sides && m.eq.length === 3 && new Set(m.eq).size === 1 && m.box === 'x=' && m.inputs === 7 && m.wide <= 0, 'a line through the equals signs and a boxed answer: ' + JSON.stringify(m));
    else assert(!m.sides && m.box === null && m.inputs === 7, 'a teacher who did not ask for them gets neither: ' + JSON.stringify(m));
    await e.browser.close();
  }

  // ── with the day's other cards ───────────────────────────────────────
  const both = plan(); both.days[0].data = { title: 'Pen prices', chart: 'bars', cols: [{ name: 'Pens' }, { name: 'Total', unit: '$' }, { name: 'Per pen', unit: '$' }],
    rows: [['2', '3.00', '1.50'], ['4', '5.60', '1.40'], ['5', '6.50', '1.30'], ['10', '12.00', '1.20']], takeaway: 'More pens, less each.', notice: '', rule: { col: 2, op: 'divide', a: 1, b: 0 } };
  e = await h.open({ plan: both, day: 0, mock });
  const order = await e.page.evaluate(() => sessionCards.filter(c => c.q && !c.isPretest).map(c => c.type));
  const dataAt = order.map((t, i) => /^(readtable|filltable|badgraph)$/.test(t) ? i + 1 : 0).filter(Boolean);
  assert(dataAt.join(',') === '3,6' && order[1] === 'teacherway' && order.filter(t => t === 'teacherway').length >= 2, 'data cards stay 3rd and 6th, and the teacher\'s are there too: ' + dataAt.join(','));
  await e.browser.close();

  const two = plan(); two.days = [two.days[0], JSON.parse(JSON.stringify(two.days[0]))]; delete two.days[1].completed;
  const missed = { type: 'teacherway', question: 'Ionic bonding: Rb ..... Cl …', lines: ['Rb ..... Cl', 'Rb¹    Cl⁷', 'Rb⁺    Cl⁻', 'RbCl', 'Rubidium Chloride', '2 atoms'],
    topic: 'Ionic bonding', method: IONS, explanation: 'x', difficulty: 'Medium' };
  e = await h.open({ plan: two, day: 1, mock, seed: { studyflow_missed_day_0: [missed] } });
  const back = await e.page.evaluate(async () => {
    const at = sessionCards.findIndex(c => c.q && /Rb \.\.\.\.\. Cl/.test(c.q.question));
    if (at < 0) return { at };
    cardIndex = at; showNextCard(); await new Promise(x => setTimeout(x, 400));
    return { at, type: sessionCards[at].type, inputs: document.querySelectorAll('#session-card .tw-in').length };
  });
  assert(back.type === 'teacherway' && back.inputs === 7 && e.errors.length === 0, 'a missed one is replayed the next day: ' + JSON.stringify(back) + e.errors.join('|'));
  await e.browser.close();

  // ── hostile and old plans ────────────────────────────────────────────
  e = await h.open({ plan: plan(Object.assign({}, IONS, { topic: '<img src=x onerror="window.__pwned=1">', steps: ['<script>window.__pwned=1</script>'] })), day: 0, mock });
  await show(e.page);
  assert(await e.page.evaluate(() => !window.__pwned && !document.querySelector('#session-card img, #session-card script')), 'a stored method can never become markup');
  await e.browser.close();
  e = await h.open({ plan: plan(IONS, [WRONG, { lines: ['<b>x</b>'] }, 'junk']), day: 0, mock });
  assert((await positions(e.page)).at.length === 0 && e.errors.length === 0, 'nothing provable: no card, no error');
  await e.browser.close();
  e = await h.open({ plan: plan(IONS, null), day: 0, mock });
  assert((await positions(e.page)).at.length === 0, 'a plan without problems is unchanged');
  await e.browser.close();

  // ── the plan builder ─────────────────────────────────────────────────
  const LINE_NOTES = 'Two-step equations. Draw a line, then undo and divide. Box your answer.\nExample:\n' + LINE.join('\n');
  const build = async (notes, practiceReply, methodReply, focus) => {
    const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await require('./fontroute')(ctx);
    const page = await ctx.newPage(); const asks = [], day = [], errors = [];
    page.on('pageerror', x => errors.push(x.message));
    await page.route('**/api/generate', route => {
      const q = JSON.parse(route.request().postData()).prompt;
      const send = o => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: JSON.stringify(o) }) });
      const down = () => route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' });
      if (/FIND HOW THE TEACHER DOES IT/.test(q)) return methodReply ? send(methodReply) : down();
      if (/PRACTICE PROBLEMS EXACTLY THE TEACHER/.test(q)) { asks.push(q); return practiceReply ? send(practiceReply) : down(); }
      if (/WRITES THE (LESSON|QUESTIONS) ONLY/.test(q)) day.push(q);
      const d = JSON.parse(JSON.stringify(fx.plan.days[0])); delete d.completed;
      send(d);
    });
    await page.goto(BASE + 'favicon.png');
    await page.evaluate(u => { localStorage.clear(); localStorage.setItem('studyflow_user', JSON.stringify(u)); localStorage.setItem('studyflow_onboarded', '1'); }, fx.user);
    await page.goto(BASE + 'app.html?cb=' + Date.now(), { waitUntil: 'load' }); await page.waitForTimeout(700);
    await page.evaluate(([notes, focus]) => {
      selectedGoal = 'Pass the exam'; selectedDifficulty = 'Medium';
      intake.focus = focus || ''; document.getElementById('focus-input').value = focus || '';
      document.getElementById('notes-input').value = notes; document.getElementById('subject-input').value = 'Science: ionic bonding';
      document.querySelectorAll('.card').forEach(c => c.classList.remove('active')); document.getElementById('step-review').classList.add('active'); renderReview();
    }, [notes, focus]);
    await page.waitForTimeout(900);
    const review = await page.evaluate(() => (document.getElementById('method-row') || {}).textContent || '');
    await page.evaluate(() => startGeneration(document.getElementById('notes-input').value, 1, new Date(Date.now() + 86400000).toISOString().slice(0, 10), 'vip'));
    for (let i = 0; i < 200 && !/dashboard/.test(page.url()); i++) await page.waitForTimeout(250);
    const saved = await page.evaluate(() => { const u = JSON.parse(localStorage.getItem('studyflow_user')); return JSON.parse(localStorage.getItem('sfu:' + u.email + '|studyflow_plan') || 'null'); });
    await b.close();
    const m = saved && saved.method && saved.method.methods[0];
    return { asks, day, errors, saved, m, review };
  };
  const GARBLED = { methods: [{ topic: 'Formulas', kind: 'showing_work', steps: ['List both formulas', 'Simplify if possible'], rules: [], example: [], quote: 'Silicon Phosphide 7 atoms' }] };
  for (const [name, reply] of [['a loose reading by the model', GARBLED], ['the model reader down', null]]) {
    const x = await build(READS[0], null, reply);
    assert(x.m && x.m.topic === 'Ionic bonding' && x.asks.length === 0, name + ': the app writes the ionic problems itself, no model call (' + x.asks.length + ')');
    assert(x.m && x.m.problems && x.m.problems.length >= 30 && x.m.example[3] === 'Si₃P₄', name + ': many problems saved, with a correct example: ' + (x.m && x.m.problems && x.m.problems.length));
    assert(/Swap the charge numbers/.test(x.review) && !/Simplify if possible/.test(x.review), name + ': the review screen shows the real steps');
    assert(x.day.length >= 2 && x.day.every(q => /Do not shorten the formula: write Mg₂O₂, not MgO/.test(q)), name + ': the lesson and questions are told not to shorten');
    assert(x.errors.length === 0, 'no page errors in the builder ' + x.errors.join('|'));
  }
  /* typed in the extra instructions box instead of the notes */
  const TYPED_IONIC = 'Our way: Al . . . Te, then Al+3 Te-2, then Al2Te3, then Aluminum Telluride. Box the answer.';
  const ionX = await build('Ionic compounds are made of positive and negative ions that attract each other and form a solid.', null, null, TYPED_IONIC);
  assert(ionX.m && ionX.m.topic === 'Ionic bonding' && ionX.asks.length === 0 && ionX.m.problems && ionX.m.problems.length >= 20, 'ionic bonding typed in the extra instructions: the app writes the problems itself');
  const LOOSE = { methods: [{ topic: 'writing ionic compound formulas', kind: 'writing', steps: ['Write element symbol for cation', 'Determine the charges', 'Balance charges using criss-cross'], rules: [], example: [], quote: 'al...te then al+3 te-2 then al2te3 then aluminum telluride' }] };
  const dup = await build('Ionic compounds are made of positive and negative ions that attract each other and form a solid.', null, LOOSE, 'al...te then al+3 te-2 then al2te3 then aluminum telluride');
  assert(dup.saved && dup.saved.method.methods.length === 1 && dup.saved.method.methods[0].topic === 'Ionic bonding', 'the reader\'s loose version of the ionic method is not added beside ours: ' + (dup.saved && dup.saved.method.methods.map(m => m.topic).join(' | ')));
  const found = { methods: [{ topic: 'Two-step equations', kind: 'solving', steps: ['Draw a line', 'Divide'], rules: ['Box your answer'], example: LINE, quote: 'Draw a line, then undo and divide.' }] };
  let x = await build(LINE_NOTES, { problems: [{ lines: EQ }, { lines: EQ.map(l => l === 'x = 5' ? 'x = 6' : l) }] }, found);
  assert(x.asks.length === 1 && x.m && x.m.problems && x.m.problems.length === 1, 'equations: one call, only the proved problem saved (' + x.asks.length + ')');
  x = await build(LINE_NOTES, null, found);
  assert(x.saved && x.saved.days.length === 1 && x.m && !x.m.problems && x.errors.length === 0, 'the problems call failing never blocks a plan');
  console.log(fails ? fails + ' FAILED' : 'TEACHER WAY PAGE OK');
})();
