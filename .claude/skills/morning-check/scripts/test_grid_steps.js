// "Fill the grid" (grid) and "Why this step?" (whystep): the validators,
// the queue, each card answered right and wrong, the keyboard, escaping,
// phone width, and the answers the rest of the app reads back.
// Prints "GRIDSTEPS OK" when everything holds.
const h = require('./harness');
const fx = require('./fixture');
let fails = 0;
const assert = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + m); };
const clone = (o) => JSON.parse(JSON.stringify(o));

const GRID = { type: 'grid', question: 'Fill in the grid.', rows: ['Mitosis', 'Meiosis'],
  cols: ['Divisions', 'Cells made', 'Same as the parent?'],
  cells: [['One', 'Two', 'Yes'], ['Two', 'Four', 'No']], decoys: ['Three'],
  takeaway: 'Meiosis divides twice and makes cells that differ from the parent.',
  explanation: 'Mitosis copies a cell; meiosis makes sex cells.', difficulty: 'medium' };
const WHY = { type: 'whystep', question: 'Why does each step work?',
  problem: 'A 2 kg ball is dropped from 5 m. How much kinetic energy does it have just before it lands?',
  steps: [{ line: 'Energy at the top: 2 x 10 x 5 = 100 J', reason: 'Gravitational potential energy is mass x g x height.',
            wrong: ['Kinetic energy is always mass x speed x height.', 'Heavier things fall faster, so they store more.'] },
          { line: 'Kinetic energy at the bottom = 100 J', reason: 'Energy is conserved, so the stored energy becomes movement energy.',
            wrong: ['Energy is used up as the ball falls, so some of it is gone.', 'Kinetic energy is always half of the stored energy it had.'] }],
  explanation: 'Energy changes form but the total stays the same.', difficulty: 'medium' };

function planWith(qs) {
  const p = clone(fx.plan);
  p.id = 'gs' + Math.random();
  p.days[0].questions = p.days[0].questions.slice(0, 3).concat(clone(qs));
  p.days[0].allowedTypes = ['mcq', 'truefalse', 'fill', 'write', 'grid', 'whystep'];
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

(async () => {
  // 1. Validators and prompt shapes.
  {
    const env = await h.open({ plan: planWith([GRID, WHY]), mock });
    const r = await env.page.evaluate(async ([G, W]) => {
      if (!window.SFQuestions) await new Promise((res) => { const s = document.createElement('script'); s.src = '/sf-questions.js'; s.onload = res; document.head.appendChild(s); });
      const Q = window.SFQuestions, run = (q) => { const d = { questions: [JSON.parse(JSON.stringify(q))] }; Q.sanitizeDayQuestions(d); return d.questions[0] || null; };
      const mod = (base, f) => { const q = JSON.parse(JSON.stringify(base)); f(q); return q; };
      return {
        schema: [Q.buildQuestionSchema(['grid'], 'Medium'), Q.buildQuestionSchema(['whystep'], 'Medium')],
        tally: Q.tallyFor(['grid', 'whystep']),
        good: [!!run(G), !!run(W)],
        ragged: run(mod(G, q => { q.cells[1] = ['Two']; })),
        oneRow: run(mod(G, q => { q.rows = ['Mitosis']; q.cells = [q.cells[0]]; })),
        dupRow: run(mod(G, q => { q.rows = ['Mitosis', 'mitosis']; })),
        sameCol: (run(mod(G, q => { q.cells[1][2] = 'Yes'; })) || {}).cols,
        allSame: run(mod(G, q => { q.cells = [['Yes', 'Yes', 'Yes'], ['Yes', 'Yes', 'Yes']]; })),
        decoyIsCell: (run(mod(G, q => { q.decoys = ['four', 'Three']; })) || {}).decoys,
        noDecoy: run(mod(G, q => { q.decoys = ['Two']; })),
        long: (run(mod(G, q => { q.cells[0][0] = 'x'.repeat(60); })) || {}).cols,
        longAll: run(mod(G, q => { q.cells[0][0] = 'x'.repeat(60); q.cells[1][1] = 'y'.repeat(50); })),
        wLongLine: run(mod(W, q => { q.steps[0].line = 'z '.repeat(70); })),
        wGiveaway: run(mod(W, q => { q.steps.forEach(st => { st.wrong = ['No.', 'Not it.']; }); })),
        wideCols: (run(mod(G, q => { q.cols.push('Where'); q.cells[0].push('Body'); q.cells[1].push('Sex organs'); })) || {}).cols,
        empty: run(mod(G, q => { q.cells[0][1] = ''; })),
        wOne: run(mod(W, q => { q.steps = q.steps.slice(0, 1); })),
        wDupWrong: run(mod(W, q => { q.steps[0].wrong = ['Gravitational potential energy is mass x g x height.', 'Heavier things fall faster, so they store more.']; })),
        wOneWrong: (run(mod(W, q => { q.steps[0].wrong = ['Heavier things fall faster, so they store more.']; })) || null),
        wNoProblem: run(mod(W, q => { q.problem = ''; })),
        wFlat: (run(mod(W, q => { q.steps.forEach(st => { st.wrong1 = st.wrong[0]; st.wrong2 = st.wrong[1]; delete st.wrong; }); })) || {}).steps,
        wWordy: (run(mod(W, q => { q.steps[1].wrong = ['Wrong.', 'No.']; })) || {})._lint
      };
    }, [GRID, WHY]);
    assert(/"type":"grid".*"rows".*"cols".*"cells".*"decoys"/.test(r.schema[0]) && /"type":"whystep".*"problem".*"steps".*"reason".*"wrong1".*"wrong2"/.test(r.schema[1]), 'both types have a JSON shape');
    assert(/Fill the grid/.test(r.tally) && /Why this step/.test(r.tally), 'the quota line names them: ' + r.tally);
    assert(r.good[0] && r.good[1], 'good cards pass');
    assert(r.ragged === null && r.oneRow === null && r.dupRow === null && r.allSame === null && r.empty === null, 'refused: ragged rows, one row, repeated row names, every cell the same, an empty cell');
    assert(r.sameCol && r.sameCol.length === 2, 'a column where every row says the same thing is dropped: ' + JSON.stringify(r.sameCol));
    assert(r.decoyIsCell && r.decoyIsCell.join() === 'Three', 'a decoy that is a real cell is removed');
    assert(r.noDecoy === null, 'refused: no decoy left');
    assert(r.long && r.long.length === 2 && r.longAll === null, 'a cell too long for a phone drops its column, and the card when under two are left');
    assert(r.wLongLine === null, 'refused: working too long to show whole (never cut mid-word)');
    assert(r.wGiveaway === null, 'refused: the right reason is plainly the longest on most steps');
    assert(r.wideCols && r.wideCols.length === 3, 'at most three columns');
    assert(r.wOne === null && r.wDupWrong === null && r.wNoProblem === null, 'refused: one step, a wrong reason that is the right one, no problem');
    assert(r.wFlat && r.wFlat[0].wrong.length === 2, 'the flat shape (wrong1, wrong2) the prompt asks for is read');
    assert(r.wOneWrong === null, 'refused: a step with only one wrong reason');
    assert(r.wWordy && /answer-longest/.test(r.wWordy.join()), 'a right reason far longer than its decoys is flagged');
    await env.browser.close();
  }

  // 2. The queue.
  {
    const env = await h.open({ plan: planWith([GRID, WHY]), mock });
    const r = await env.page.evaluate(() => {
      const n = {}, pre = {};
      sessionCards.forEach(c => { if (!c.q) return; const o = c.isPretest ? pre : n; if (!c.isSpacedRepeat) o[c.q.type] = (o[c.q.type] || 0) + 1; });
      return { n, pre };
    });
    assert(r.n.grid === 1 && r.n.whystep === 1 && !r.pre.grid && !r.pre.whystep, 'each queued exactly once, never in the pre-test: ' + JSON.stringify(r));
    await env.browser.close();
  }

  // 3. Fill the grid: right, then wrong, at 320px.
  for (const right of [true, false]) {
    const env = await h.open({ plan: planWith([GRID]), mock, width: 320 });
    const page = env.page;
    assert(await toCard(page, 'grid'), 'reached fill the grid');
    let s = await page.evaluate(() => {
      const m = gdModel(currentCard.q);
      return { blanks: document.querySelectorAll('.gd-slot').length, n: m.blanks.length, off: document.getElementById('gd-check-btn').disabled,
        chips: document.querySelectorAll('.gd-chip').length, over: document.documentElement.scrollWidth > window.innerWidth,
        takeaway: /twice and makes/.test(document.getElementById('session-card').innerText),
        rowsWithBlank: m.blanks.map(b => b[0]).filter((v, i, a) => a.indexOf(v) === i).length,
        rowShown: m.cells.every((row, r) => row.some((c, k) => !m.blanks.some(b => b[0] === r && b[1] === k))) };
    });
    assert(s.blanks === s.n && s.n >= 2 && s.chips === s.n + 1 && s.off && !s.over && !s.takeaway, 'blanks, one chip per blank plus a decoy, Check waits, nothing overflows at 320, no takeaway yet');
    assert(s.rowsWithBlank === 2 && s.rowShown, 'every row has a blank and keeps a shown cell');
    await page.evaluate((ok) => {
      const m = gdModel(currentCard.q);
      m.blanks.forEach((b, k) => {
        const want = ok || k > 0 ? m.cells[b[0]][b[1]] : 'Three';
        gdSlot(k);
        const j = _gdState.bank.findIndex((t, i) => t === want && _gdState.fill.indexOf(i) === -1);
        gdChip(j);
      });
    }, right);
    s = await page.evaluate(() => ({ off: document.getElementById('gd-check-btn').disabled }));
    assert(!s.off, 'Check opens when every blank is filled');
    await page.focus('#gd-check-btn'); await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, bad: document.querySelectorAll('.gd-slot.sel-wrong').length,
      c: correctCount, t: totalAnswered, take: document.getElementById('gd-take').hidden,
      ans: wrongItems.length ? wrongItems[wrongItems.length - 1].userAns : '', key: correctAnswerText(currentCard.q),
      fixed: (document.querySelector('.gd-slot.sel-wrong') || {}).innerText || '' }));
    assert(right ? (/correct-fb/.test(s.fb) && s.c === 1 && s.bad === 0) : (/wrong-fb/.test(s.fb) && s.c === 0 && s.bad === 1), (right ? 'all right' : 'one wrong cell: a miss') + ' (' + s.fb + ')');
    assert(s.t === 1 && !s.take, 'graded once, the takeaway shows after the check');
    assert(right || (/Three/.test(s.ans) && /Mitosis/.test(s.key) && s.fixed.length > 5), 'a wrong cell is corrected in place, answers read back as words: ' + s.ans + ' / ' + s.key);
    assert(env.errors.length === 0, 'grid: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  // Tapping a filled cell twice empties it; a used chip moves.
  {
    const env = await h.open({ plan: planWith([GRID]), mock });
    const page = env.page;
    await toCard(page, 'grid');
    const s = await page.evaluate(() => {
      gdSlot(0); gdChip(0);
      const a = _gdState.fill[0];
      gdSlot(0); gdSlot(0);
      const b = _gdState.fill[0];
      gdSlot(1); gdChip(0); gdChip(0);
      return { a, b, f1: _gdState.fill[1] };
    });
    assert(s.a === 0 && s.b === null, 'tapping a filled blank twice empties it');
    await env.browser.close();
  }

  // 4. Why this step: one step at a time, right then wrong.
  for (const right of [true, false]) {
    const env = await h.open({ plan: planWith([WHY]), mock, width: 375 });
    const page = env.page;
    assert(await toCard(page, 'whystep'), 'reached why this step');
    let s = await page.evaluate(() => ({ shown: Array.from(document.querySelectorAll('.ws-step')).filter(e => !e.hidden).length,
      opts: document.querySelectorAll('#ws-step-0 .ws-opt').length, over: document.documentElement.scrollWidth > window.innerWidth,
      later: /Kinetic energy at the bottom/.test(document.getElementById('session-card').innerText) }));
    assert(s.shown === 1 && s.opts === 3 && !s.over && !s.later, 'only the first step shows, with three reasons, nothing overflows at 375');
    const pick = async (k, good) => {
      const id = await page.evaluate(([k, good]) => {
        const m = wsModel(currentCard.q), st = m.steps[k];
        const want = good ? st.reason : st.wrong[0];
        return Array.from(document.querySelectorAll('#ws-step-' + k + ' .ws-opt')).find(b => b.innerText.trim() === want).id;
      }, [k, good]);
      await page.focus('#' + id); await page.keyboard.press('Enter');
      await page.waitForTimeout(500);
    };
    await pick(0, true);
    s = await page.evaluate(() => ({ shown: Array.from(document.querySelectorAll('.ws-step')).filter(e => !e.hidden).length, done: currentAnswered,
      dis: document.querySelectorAll('#ws-step-0 .ws-opt:disabled').length, right: document.querySelectorAll('#ws-step-0 .sel-right').length,
      focus: document.activeElement && document.activeElement.classList.contains('ws-opt') && document.activeElement.closest('#ws-step-1') !== null }));
    assert(s.shown === 2 && !s.done && s.dis === 3 && s.right === 1 && s.focus, 'a pick marks the step, locks it, and the next step arrives with focus on it');
    await pick(1, right);
    s = await page.evaluate(() => ({ fb: document.getElementById('feedback-box').className, c: correctCount, t: totalAnswered,
      wrongShown: document.querySelectorAll('.ws-opt.sel-wrong').length, rightShown: document.querySelectorAll('#ws-step-1 .sel-right').length,
      ans: wrongItems.length ? wrongItems[wrongItems.length - 1].userAns : '', key: correctAnswerText(currentCard.q) }));
    assert(right ? (/correct-fb/.test(s.fb) && s.c === 1) : (/wrong-fb/.test(s.fb) && s.c === 0 && s.wrongShown === 1 && s.rightShown === 1), (right ? 'both right' : 'one wrong reason: a miss, the right one shown') + ' (' + s.fb + ')');
    assert(s.t === 1, 'graded once at the last step');
    assert(right || (/used up/.test(s.ans) && /conserved/.test(s.key)), 'answers read back as words: ' + s.ans + ' / ' + s.key);
    assert(env.errors.length === 0, 'whystep: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }

  // 5. Hostile text, broken cards, and the rest of the app.
  {
    const evil = '<img src=x onerror="window.__pwned=1">';
    const bad = [
      Object.assign(clone(GRID), { rows: GRID.rows.map(r => r + evil), cols: GRID.cols.map(c => c.slice(0, 8) + evil.slice(0, 10)), takeaway: evil, decoys: [evil.slice(0, 20)] }),
      Object.assign(clone(WHY), { problem: WHY.problem + evil, steps: WHY.steps.map(s => ({ line: s.line + evil, reason: s.reason + evil, wrong: s.wrong.map(w => w + evil) })) }),
      { type: 'grid', question: 'Broken', rows: ['a'], cols: [], cells: [] },
      { type: 'whystep', question: 'Broken two', problem: 'x', steps: [] }
    ];
    const env = await h.open({ plan: planWith(bad), mock });
    const page = env.page;
    const seen = await page.evaluate(() => {
      const out = [];
      for (let i = 0; i < 40; i++) {
        const c = window.currentCard;
        if (c && c.q && /^(grid|whystep)$/.test(c.type)) {
          out.push(c.type + ':' + c.q.question.slice(0, 6));
          if (c.type === 'grid') { _gdState.fill.forEach((f, k) => { gdSlot(k); gdChip(k); }); gdCheck(); }
          if (c.type === 'whystep') { _wsState.m.steps.forEach((s, k) => wsPick(k, 0)); }
        }
        showNextCard();
      }
      return { out, pwned: !!window.__pwned, imgs: document.querySelectorAll('#session-card img').length };
    });
    await page.waitForTimeout(800);
    assert(!seen.pwned && seen.imgs === 0, 'model markup is text on both cards');
    assert(!seen.out.some(x => /Broke/.test(x)) && seen.out.length >= 2, 'broken cards are skipped: ' + seen.out.join(', '));
    assert(env.errors.length === 0, 'hostile: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  {
    const env = await h.open({ plan: planWith([GRID, WHY]), mock });
    const r = await env.page.evaluate((qs) => qs.map(q => {
      const mount = document.createElement('div'); document.body.appendChild(mount);
      let ok = false;
      try { ok = !!SFWhiteboard.render(mount, SFWhiteboard.fromWrongAnswer(q, day), function () {}); } catch (e) { ok = e.message; }
      mount.remove();
      const walk = sfPicWalkFor(q);
      return { feyn: feynmanConcept(q), ok, labels: walk ? walk.rows.map(x => x.label) : [], type: cardTypeFor(q) };
    }), [GRID, WHY]);
    assert(r[0].type === 'grid' && r[1].type === 'whystep', 'cardTypeFor knows both');
    assert(/Mitosis/.test(r[0].feyn) && !/Four/.test(r[0].feyn) && /dropped/.test(r[1].feyn) && !/conserved/.test(r[1].feyn), 'teach-it-back asks for the idea, never the answer: ' + r.map(x => x.feyn).join(' | '));
    assert(r.every(x => x.ok === true && x.labels.some(l => /answer/i.test(l))), 'both walkthroughs render and give the answer: ' + JSON.stringify(r.map(x => x.labels)));
    assert(env.errors.length === 0, 'helpers: no page errors ' + env.errors.join('|'));
    await env.browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'GRIDSTEPS OK');
})();
