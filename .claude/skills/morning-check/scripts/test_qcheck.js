// The second look at practice questions (sf-qcheck.js, Dec 31). bites_bad/
// questions.json is real replies with real faults. Counts what reached the
// saved plan, never "nothing threw".
const fs = require('fs'), path = require('path'), { run, real } = require('./test_bites_build');
const R = path.resolve(__dirname, '../../../../') + '/'; global.window = global;
global.SFBites = require(R + 'sf-bites.js'); eval(fs.readFileSync(R + 'sf-questions.js', 'utf8')); const C = require(R + 'sf-qcheck.js'), S = global.SFQuestions;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'ok   ' : 'FAIL ') + m); };
const copy = x => JSON.parse(JSON.stringify(x)), BAD = JSON.parse(fs.readFileSync(__dirname + '/bites_bad/questions.json', 'utf8'));
const by = f => BAD.find(f), seq = BAD.find(q => /program work/.test(q.question)), trace = by(q => q.type === 'tracetable');
const c = { subject: 'Biology', notes: 'Plants use light, water and carbon dioxide.', lesson: '- Plants make food.' };
(async () => {
  /* what the checker is told */
  let v = C.view(seq, 3); ok(v.theAppsRightOrder[0] === 'print(total)' && !v.items, 'it sees which order the app calls right');
  v = C.view(trace, 1); ok(v.hiddenColumnTheLearnerFillsIn === trace.columns[trace.blankCol], 'and which column is hidden');
  const mc = BAD.find(q => q.type === 'mcq'); v = C.view(mc, 2); ok(v.marked === mc.options[mc.correctIndex] && v.correctIndex === undefined, 'and the marked answer in words, not a number');
  v = C.view({ type: 'dictation', text: 'Yo trabajo aquí.', blank: 'trabajo' }, 1); ok(v.onScreen === 'Yo ____ aquí.' && !v.text, 'and that a dictation shows a gap');
  v = C.view({ type: 'wordproblem', steps: [{ prompt: 'a', answer: '8' }, { prompt: 'Now use {1}', answer: '9' }] }, 1); ok(v.steps[1].prompt === 'Now use 8', 'and {1} filled in');
  const list = BAD.map((q, i) => ({ q, n: i + 1 })), p = C.lookPrompt(c, list);
  ok(/it can be wrong/.test(p) && p.length < 30000, 'the lesson is not taken as true (' + p.length + ')');
  /* reading the reply */
  ok(C.readLook('{"work":[],"problems":[{"n":1,"kind":"key","why":"x"},{"n":1,"kind":"key","why":"y"},{"n":99,"kind":"key","why":"z"},{"n":2,"kind":"style","why":"z"}]}', list).length === 1, 'repeats, made-up numbers and other kinds are ignored');
  ok(C.readLook('{"work":["a" "b"],"problems":[{"n":2,"kind":"false","why":"no"}]}', list).length === 1, 'a broken bracket does not lose the report');
  ok(!C.readLook('All good!', list).length && !C.readLook(null, list).length && !C.readLook('{"problems":"none"}', list).length, 'talk is nothing found');
  /* repairs */
  const o = { sanitize: d => S.sanitizeDayQuestions(d), parse: S.repairJSON }, one = [{ q: mc, n: 1 }], pr = [{ n: 1, kind: 'key', why: 'x' }];
  const good = { n: 1, type: 'mcq', question: 'Which pair is joined by only a comma?', options: ['I ran, I fell.', 'I ran. I fell.', 'I ran; I fell.', 'I ran and I fell.'], correctIndex: 0, explanation: 'Two sentences with only a comma.' };
  let f = C.readFix({ questions: [copy(good)] }, one, pr, o); ok(f[1] && f[1].options[f[1].correctIndex] === 'I ran, I fell.', 'a repair is taken, its key with it');
  ok(!C.readFix({ questions: [Object.assign(copy(good), { type: 'fill' })] }, one, pr, o)[1], 'not one of another type');
  ok(!C.readFix({ questions: [Object.assign(copy(mc), { n: 1 })] }, one, pr, o)[1], 'not the same question again');
  ok(!C.readFix({ questions: [Object.assign(copy(good), { correctIndex: 9 })] }, one, pr, o)[1], 'not one with no key');
  const five = [1, 2, 3, 4, 5].map(k => ({ k })); ok(C.settle(five, [{ n: 1, kind: 'key' }, { n: 2, kind: 'given' }], {}).length === 3, 'what cannot be repaired goes');
  const left = C.settle(five.slice(0, 4), [{ n: 1, kind: 'key' }, { n: 2, kind: 'given' }, { n: 3, kind: 'false' }], {}); ok(left.some(x => x.k === 2) && !left.some(x => x.k === 1 || x.k === 3), 'a short day keeps the harmless one, never a wrong key');
  /* maths the code has solved is not sent */
  let sent = ''; await C.run(c, [{ type: 'bigequation', question: 'Solve for x', equation: '2x + 1 = 7', answer: '3' }, mc], Object.assign({ ask: t => { sent = sent || t; return Promise.resolve(null); } }, o));
  ok(!/2x \+ 1 = 7/.test(sent) && sent.includes(mc.question), 'an equation the code solved is not sent');

  /* in the plan builder */
  const day = copy([BAD[2], BAD[3], BAD[4]]).concat(copy(BAD.slice(5, 8))), FIX = 'Which gas comes out when light splits water?';
  const base = k => k === 'lesson' ? real('photo') : k === 'qs' ? { questions: day } : undefined;
  const two = k => ({ problems: [{ n: 1, kind: 'outside', why: 'speed is not in the notes' }, { n: 2, kind: 'key', why: 'ATP fits too' }] });
  const rep = { questions: [Object.assign(copy(BAD[2]), { n: 1, question: FIX, options: ['Oxygen', 'Glucose', 'Starch', 'Nitrogen'], correctIndex: 0 })] };
  let looks = 0, r = await run('photo', 1, k => base(k) || (k === 'qlook' ? (++looks < 3 ? two() : { problems: [] }) : k === 'qfix' ? rep : undefined));
  const text = d => JSON.stringify(d.questions);
  ok(r.n.qlook === 3 && r.n.qfix === 1 && r.n.qs === 1, 'two looks, one repair, a look at the repair ' + JSON.stringify(r.n));
  ok(text(r.d).includes(FIX) && !/which happens faster/.test(text(r.d)), 'the question nobody could answer is replaced');
  ok(!/The energy packet ________/.test(text(r.d)) && r.d.questions.length === 5, 'the blank two words fit is gone ' + r.d.questions.length);
  looks = 0; r = await run('photo', 1, k => base(k) || (k === 'qlook' ? (++looks < 3 ? two() : { problems: [{ n: 1, kind: 'false', why: 'still wrong' }] }) : k === 'qfix' ? rep : undefined));
  ok(!text(r.d).includes(FIX) && !/which happens faster/.test(text(r.d)) && r.d.questions.length === 4, 'a repair that is wrong too is dropped');
  for (const [name, a] of [['fails', 500], ['hits the limit', 429], ['talks', 'Lovely questions.'], ['never answers', 'hang']]) {
    r = await run('photo', 1, k => base(k) || (k === 'qlook' ? a : undefined));
    ok(r.d && r.d.questions.length === 6 && r.n.qs === 1 && r.n.lesson === 1 && !r.n.qfix, 'the look ' + name + ': the plan is the same');
  }
  r = await run('photo', 2, k => base(k) || (k === 'qlook' ? 'hang' : undefined), { SF_SIDE_MS: 60000, SF_LOOK_MS: 2500 });
  ok(r.plan && r.plan.days.length === 2 && r.plan.days[1].questions.length === 6, 'a look still out does not hold the plan');
  /* every day fails, then Try again: the first build's timer must not end the second */
  let down = true;
  r = await run('photo', 2, async k => { if (down) return 500; if (k === 'lesson') await new Promise(x => setTimeout(x, 3500)); return base(k); }, { SF_LOOK_MS: 5000 }, () => { down = false; });
  ok(r.plan && r.plan.days.length === 2, 'a retry after a failed build saves every day ' + (r.plan && r.plan.days.length));
  ok(!r.errors.length, 'no page errors ' + r.errors.join('|'));
  console.log(fails ? fails + ' FAILED' : 'QCHECK OK');
})().catch(e => { console.log('FAIL ' + e.stack); process.exitCode = 1; });
