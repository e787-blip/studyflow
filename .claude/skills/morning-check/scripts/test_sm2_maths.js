// Dec 29. Every "Solve for x" shared ONE memory record (the key was the heading), so its
// next date grew 2.6 times with every right answer and after about 18 of them was past the
// last date there is: updateSM2 threw, and from about the 16th right answer on the card lost
// its walkthrough button and the streak and the score stopped moving. Also only one missed "Solve for x" a day was kept for tomorrow.
const h = require('./harness'), fx = require('./fixture');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
(async () => {
  const plan = JSON.parse(JSON.stringify(fx.plan)); plan.id = 'sm2m'; plan.subject = 'Maths: algebra'; plan.subjectType = 'math'; plan.days[0].title = 'Algebra'; plan.days[0].microTopic = '';
  plan.days[0].questions = [];
  const { page, errors, browser } = await h.open({ plan, day: 0, mock: async () => ({ json: { result: '{"type":"none"}' } }) });
  const go = (n, right) => page.evaluate(async ([n, right]) => {
    let quiet = 0; const keys = {}, before = correctCount;
    for (let i = 0; i < n; i++) {
      const at = sessionCards.findIndex(c => c.type === 'bigequation' && !c.isPretest);
      const q = { type: 'bigequation', question: 'Solve for x', equation: 'x + ' + (i + 2) + ' = ' + (i + 9), answer: '7', hint: 'h', explanation: 'Take ' + (i + 2) + ' from both sides.' };
      sessionCards[at] = { type: 'bigequation', q }; cardIndex = at; showNextCard(); await new Promise(r => setTimeout(r, 60));
      const b = document.getElementById('fill-input'); b.value = right ? '7' : '8'; b.dispatchEvent(new Event('input'));
      for (let k = 0; k < (right ? 1 : 3); k++) { b.value = right ? '7' : String(8 + k); document.querySelector('.fill-submit').click(); await new Promise(r => setTimeout(r, 40)); }
      keys[getQuestionHash(q)] = 1;
      if (!/Walk me through/.test((document.getElementById('feedback-box') || {}).innerText)) quiet++;
      await new Promise(r => setTimeout(r, 30));
    }
    return { quiet, keys: Object.keys(keys).length, got: correctCount - before, missed: JSON.parse(SFStore.getItem('studyflow_missed_day_' + dayIndex) || '[]').map(m => m.equation) };
  }, [n, right]);
  const r = await go(30, true); if (process.env.SF_SEE) console.log(r);
  ok(r.quiet === 0, 'thirty right "Solve for x" answers all get their whole feedback (' + r.quiet + ' did not)');
  ok(r.keys === 30, 'thirty equations are thirty records (' + r.keys + ')');
  /* a learner's own record, already spoiled by the old key */
  const old = await page.evaluate(() => { const q = { question: 'Which part pumps blood?' }; SFStore.setItem('studyflow_sm2_' + getQuestionHash(q), '{"easiness":4,"interval":1e12,"repetitions":40}'); try { const d = updateSM2(q, true); return d.interval; } catch (e) { return 'threw ' + e.message; } });
  ok(typeof old === 'number' && old <= 365, 'a spoiled record is mended, never thrown on (' + old + ')');
  await go(4, false);
  const kept = await page.evaluate(() => JSON.parse(SFStore.getItem('studyflow_missed_day_' + dayIndex) || '[]').length);
  ok(kept === 4, 'four different missed equations are four to look at tomorrow (' + kept + ')');
  const same = await page.evaluate(() => getQuestionHash({ question: 'What does the heart do?' }));
  ok(same === 'q_' + (() => { let x = 0; for (const c of 'What does the heart do?') { x = ((x << 5) - x) + c.charCodeAt(0); x = x & x; } return Math.abs(x); })(), 'a question in words keeps the record it had');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 2).join('|')); await browser.close();
  /* the dashboard reads the same records */
  const src = require('fs').readFileSync(require('path').join(__dirname, '../../../../dashboard.html'), 'utf8'), m = /function qHash\(q\) \{[\s\S]*?\n  \}/.exec(src)[0], les = require('fs').readFileSync(require('path').join(__dirname, '../../../../lesson.html'), 'utf8'), g = /function getQuestionHash\(q\) \{[\s\S]*?\n  \}/.exec(les)[0];
  const D = Function('return ' + m)(), L = Function('return ' + g)();
  ok([{ question: 'Solve for x', equation: 'x + 2 = 9' }, { question: 'What is a cell?' }, { question: 'Find the mistake:', steps: [{ text: '2x = 4' }] }, { question: 'How much?', scenario: 'A taxi costs $4.' }, {}].every(q => D(q) === L(q)), 'the dashboard finds the same records');
  console.log(fails ? 'SM2 MATHS FAILED' : 'SM2 MATHS OK');
})().catch(e => { console.log('FAIL ' + e.message + '\nSM2 MATHS FAILED'); process.exit(1); });
