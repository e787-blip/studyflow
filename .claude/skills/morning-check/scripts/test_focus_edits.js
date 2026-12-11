// The AI reads what the learner typed into the focus box and edits the lesson
// (Nov 2026, the owner: "make it so that the ai actually analyzes the requests
// and just edits the lesson"). One call turns the request into edits - question
// counts, instructions for the writer, difficulty, a maths topic - the code
// checks them, and the plan builder and the lesson both apply them.
// api/generate is mocked: this proves the request is sent for reading and that
// whatever comes back is checked and applied, not how well a real model reads.
const { chromium } = require('./pw');
const fx = require('./fixture');
const h = require('./harness');
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
let fails = 0;
const assert = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
const READ = /READ A LEARNER'S REQUEST/;

const MATH = ['Algebra: two-step equations', 'To solve 2x + 3 = 11, subtract 3 from both sides, then divide by 2. Check by substituting.'];
const SCI = ['Biology: photosynthesis', 'Plants use light, water and carbon dioxide to make glucose and oxygen in the chloroplast.'];

// What the model sends: each part of the request, labelled.
const kind = (words, type, direction, count, instruction) => ({ words, about: 'question_kind', type, direction, count, instruction });
const SOCCER = { reply: 'You will get more word problems, all about soccer.',
                 asks: [kind('story ones', 'wordproblem', 'more', 8, 'Make every word problem about soccer.')] };

async function appPage(analysis) {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await require('./fontroute')(ctx);
  const page = await ctx.newPage(); const calls = []; const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/api/generate', r => {
    const p = JSON.parse(r.request().postData()).prompt; calls.push(p);
    if (READ.test(p)) {
      if (analysis === 'down') return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' });
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: JSON.stringify(analysis) }) });
    }
    const day = JSON.parse(JSON.stringify(fx.plan.days[0])); delete day.completed;
    r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: JSON.stringify(day) }) });
  });
  await page.goto(BASE + 'favicon.png');
  await page.evaluate(u => { localStorage.clear(); localStorage.setItem('studyflow_user', JSON.stringify(u)); localStorage.setItem('studyflow_onboarded', '1'); }, fx.user);
  await page.goto(BASE + 'app.html?cb=' + Date.now(), { waitUntil: 'load' });
  await page.waitForTimeout(700);
  return { b, page, calls, errors };
}
// One-day plan: what was asked of the model, the review row, the saved plan.
async function build(topic, focus, analysis) {
  const { b, page, calls, errors } = await appPage(analysis);
  await page.evaluate(([subject, notes, focus]) => {
    selectedGoal = 'Pass the exam'; selectedDifficulty = 'Medium';
    document.getElementById('notes-input').value = notes;
    document.getElementById('subject-input').value = subject;
    const f = document.getElementById('focus-input'); f.value = focus; f.dispatchEvent(new Event('input'));
    renderReview();
  }, [topic[0], topic[1], focus]);
  await page.waitForTimeout(700);
  const review = await page.evaluate(() => [...document.querySelectorAll('#review-list li')].filter(l => /Focus/.test(l.querySelector('.rv-k').textContent))[0].textContent);
  await page.evaluate(() => startGeneration(document.getElementById('notes-input').value, 1, new Date(Date.now() + 86400000).toISOString().slice(0, 10), 'vip'));
  for (let i = 0; i < 160 && !/dashboard/.test(page.url()); i++) await page.waitForTimeout(250);
  const saved = await page.evaluate(() => { const u = JSON.parse(localStorage.getItem('studyflow_user')); return JSON.parse(localStorage.getItem('sfu:' + u.email + '|studyflow_plan') || 'null'); });
  await b.close();
  const q = calls.filter(p => /THIS CALL WRITES THE QUESTIONS ONLY/.test(p))[0] || '';
  const lesson = calls.filter(p => /THIS CALL WRITES THE LESSON ONLY/.test(p))[0] || '';
  const schema = q.slice(q.lastIndexOf('{"questions":['));
  const n = t => (schema.match(new RegExp('\\{"type":"' + t + '"', 'g')) || []).length;
  return { q, lesson, schema, n, total: (schema.match(/\{"type":/g) || []).length, reads: calls.filter(p => READ.test(p)), review, saved, errors };
}

function wp(i) {
  return { type: 'wordproblem', scenario: 'Sam buys ' + (i + 2) + ' packs of ' + (i + 6) + ' pens each.', question: 'What is the answer?',
           steps: [{ prompt: 'Multiply ' + (i + 2) + ' by ' + (i + 6) + '.', answer: String((i + 2) * (i + 6)), unit: 'pens', hint: '' }],
           answer: String((i + 2) * (i + 6)), hint: '', explanation: 'Multiply.', difficulty: 'Medium' };
}
function eq(i) {
  return { type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x = ' + (3 * (i + 2)), answer: '3', hint: '', explanation: 'Divide.', difficulty: 'Medium' };
}
const ES = { type: 'errorspot', question: 'Find the mistake:', steps: [{ text: '2x + 3 = 11', hasError: false }, { text: '2x = 14', hasError: true }, { text: 'x = 7', hasError: false }], hint: '', explanation: '2x = 8.', difficulty: 'Medium' };

async function session(edits, opts) {
  opts = opts || {};
  const p = JSON.parse(JSON.stringify(opts.science ? fx.plan : fx.plan));
  p.id = 'ff' + JSON.stringify(edits || {}).length + (opts.nEq || 0) + (opts.science ? 's' : 'm');
  if (edits) p.edits = edits;
  const d = p.days[0];
  if (!opts.science) {
    p.subject = MATH[0]; p.subjectType = 'math'; d.title = 'Two-step equations'; d.microTopic = ''; delete d.allowedTypes;
    const qs = []; for (let i = 0; i < opts.nEq; i++) qs.push(eq(i)); for (let i = 0; i < opts.nWp; i++) qs.push(wp(i)); qs.push(ES);
    d.questions = qs;
  }
  const topup = [eq(40), eq(41), wp(40), wp(41)];
  const { page, browser, calls, errors } = await h.open({ plan: p, day: 0,
    mock: async pr => ({ json: { result: /Generate 10 completely NEW/.test(pr) ? JSON.stringify(topup) : '{"type":"none"}' } }) });
  const r = await page.evaluate(async () => {
    const qc = sessionCards.filter(c => c.q && !c.isPretest && !c.isReview && c.type !== 'write');
    const count = {}; qc.forEach(c => { count[c.type] = (count[c.type] || 0) + 1; });
    const order = qc.map(c => c.type === 'wordproblem' ? 'W' : 'e').join('');
    const writes = sessionCards.filter(c => c.type === 'write').length;
    const eqs = qc.filter(c => c.type === 'bigequation' && c.q._generated).map(c => c.q.equation);
    questionBuffer.length = 0; generatingNew = false; generateMoreQuestions();
    await new Promise(res => setTimeout(res, 700));
    return { count, order, writes, eqs, buffered: questionBuffer.map(q => q.type) };
  });
  const top = calls.filter(x => /Generate 10 completely NEW/.test(x)).pop() || '';
  await browser.close();
  return { r, top, errors };
}

(async () => {
  // 1. The checker: only what the lesson can really do gets through.
  const a = await appPage(SOCCER);
  const j = await a.page.evaluate(() => {
    if (!window.SFRequest) return null;
    const facts = { maths: false, types: ['mcq', 'fill', 'write', 'truefalse'], mathTopics: [], usualCounts: { mcq: 1, fill: 2, write: 1 } };
    const maths = { maths: true, types: ['bigequation', 'wordproblem', 'errorspot'], mathTopics: ['fractions', 'systems'], usualCounts: { wordproblem: 1, errorspot: 1 } };
    const k = (words, type, direction, count, instruction) => ({ words, about: 'question_kind', type, direction, count, instruction });
    const read = (o, f) => SFRequest.judge(JSON.stringify(o), f);
    return {
      good: read({ reply: 'More <b>MCQ</b>.', difficulty: 'impossible', mathTopic: 'fractions',
        asks: [k('x', 'mcq', 'more', 99, 'Use "soccer" <script>y</script>\nexamples.'), k('x', 'wordproblem', 'more', 5), k('x', 'fill', 'fewer', -3)] }, facts),
      maths: SFRequest.judge('```json\n{"mathTopic":"fractions","difficulty":"harder","asks":[{"about":"question_kind","type":"wordproblem","direction":"more","count":40}]}\n```', maths),
      // the code, not the model, decides what "more", "fewer" and "none" come to
      numbers: [read({ asks: [k('x', 'mcq', 'more', 1)] }, facts).counts.mcq, read({ asks: [k('x', 'write', 'fewer', 1)] }, facts).counts.write,
                read({ asks: [k('x', 'fill', 'none', 9)] }, facts).counts.fill, read({ asks: [k('x', 'wordproblem', 'more', 2)] }, maths).counts.wordproblem,
                read({ asks: [k('x', 'errorspot', 'more', 1)] }, maths).counts.errorspot],
      // a topic, a mix-up or "easier" never changes a count, whatever the model attaches to it
      topic: read({ asks: [{ words: 'fractions', about: 'topic', type: 'wordproblem', direction: 'more', count: 10, instruction: 'Practise fractions.' },
                           { words: 'x', about: 'difficulty', type: 'errorspot', direction: 'none', count: 0 },
                           { words: 'x', about: 'impossible', instruction: 'Make it 30 days.' }] }, maths),
      said: read({ reply: 'I made it a 30 day plan with 2 word problems.', difficulty: 'easier', asks: [k('x', 'mcq', 'more', 4, 'Increase mcq to 2 per day'),
        k('x', 'write', 'none', 0, 'Remove writing'), { words: 'x', about: 'theme_or_wording', instruction: 'Use soccer examples.' },
        { words: 'make it 30 days', about: 'impossible' }] }, facts),
      nothing: read({ reply: 'I will add scenario questions instead.', asks: [] }, facts).reply,
      only: read({ asks: [k('x', 'errorspot', 'only', 1)] }, maths).counts.errorspot,
      orders: read({ asks: [k('x', 'errorspot', 'more', 3, 'Include only errorspot questions, remove wordproblem questions'),
        k('x', 'wordproblem', 'more', 6, 'Use soccer as the theme for word problems')] }, maths).instructions.join('|'),
      quoted: read({ asks: [k('More Multiple  Choice', 'mcq', 'more', 4), k('', 'write', 'none', 0), k('quadratics', 'fill', 'none', 0)] },
        Object.assign({ request: 'can i have more multiple choice, please' }, facts)).counts,
      junk: [SFRequest.judge('sorry, no', facts), SFRequest.judge('{"title":"A lesson","questions":[]}', facts), SFRequest.judge('', facts)],
      counts: [null, { counts: { wordproblem: 8 } }, { counts: { wordproblem: 0, errorspot: 0 } }, { counts: { bigequation: 10 } }].map(e => SFRequest.mathCounts(e)),
      mix: SFRequest.applyMix(['twopart', 'fill', 'fill', 'sequence', 'classify', 'recall', 'mcq', 'whosright', 'write'], { mcq: 4, write: 0 }, ['mcq', 'write', 'fill'])
    };
  });
  await a.b.close();
  assert(!!j, 'there is a request reader');
  if (j) {
    const g = j.good;
    assert(g.counts.mcq === 6 && g.counts.fill === 0 && !('wordproblem' in g.counts), 'counts are clamped and a kind the subject lacks is dropped ' + JSON.stringify(g.counts));
    assert(j.numbers.join(',') === '3,0,0,6,3', 'more is clearly more, fewer is less than usual, none is 0: ' + j.numbers.join(','));
    assert(JSON.stringify(j.topic.counts) === '{}' && j.topic.instructions.join('|') === 'Practise fractions.', 'only a kind of question changes a count; the impossible is not passed on ' + JSON.stringify(j.topic));
    assert(g.instructions.length === 1 && !/[<>"\n]/.test(g.instructions[0]), 'text is one line with no markup: ' + g.instructions[0]);
    assert(g.difficulty === '' && g.mathTopic === '', 'unknown difficulty, and a maths topic outside maths, are dropped');
    assert(j.maths.counts.wordproblem === 10 && j.maths.mathTopic === 'fractions' && j.maths.difficulty === 'harder', 'a fenced maths reply is read ' + JSON.stringify(j.maths));
    assert(j.said.reply === 'Each day: 4 multiple choice, no written answers. Easier than usual. Your lesson will: use soccer examples. Can\u2019t be changed: \u201cmake it 30 days\u201d.',
      'the line shown says what the edits do, not what the model claims: ' + j.said.reply);
    assert(j.said.instructions.join('|') === 'Use soccer examples.', 'a writer is never given a second, different count: ' + j.said.instructions.join('|'));
    assert(/usual lesson/.test(j.nothing) && !/scenario/.test(j.nothing), 'no edits says so: ' + j.nothing);
    assert(j.orders === 'Use soccer as the theme for word problems', 'a theme is passed on, an order about how many is not: ' + j.orders);
    assert(j.only === 3, 'only that kind means as many as a day can hold: ' + j.only);
    assert(JSON.stringify(j.quoted) === '{"mcq":4}', 'a count needs the learner\'s own words behind it, others are dropped: ' + JSON.stringify(j.quoted));
    assert(j.junk.every(x => x === null), 'prose, another shape or nothing gives no edits');
    const c = j.counts.map(m => [m.eq, m.wp, m.es, m.eqAsk, m.wpAsk].join('/'));
    assert(c[0] === '18/1/1/12/1' && c[1] === '11/8/1/5/8' && c[2] === '20/0/0/12/0' && c[3] === '10/9/1/5/8', 'a maths day is always 20: ' + c.join('  '));
    assert(j.mix.length === 9 && j.mix.filter(t => t === 'mcq').length === 4 && j.mix.indexOf('write') === -1, 'a mix keeps its length and obeys 4 and 0: ' + j.mix.join(','));
  }

  // 2. The plan builder.
  const none = await build(MATH, '', SOCCER);
  assert(none.reads.length === 0 && none.n('bigequation') === 12 && none.n('wordproblem') === 1 && !none.saved.edits, 'nothing typed: no extra call, the lesson as before');

  const m = await build(MATH, 'i keep messing up story ones, can they be about soccer', SOCCER);
  assert(m.reads.length === 1, 'the request is read by the AI, once, for the review screen and the build (' + m.reads.length + ')');
  assert((m.reads[0] || '').includes('i keep messing up story ones, can they be about soccer') && /wordproblem/.test(m.reads[0] || ''), 'it is sent the words and what can be changed');
  assert(/8 word problems/.test(m.review) && /about soccer/.test(m.review), 'the review screen shows what will change: ' + m.review);
  assert(m.n('bigequation') === 5 && m.n('wordproblem') === 8, 'counts edited: ' + m.n('bigequation') + ' equations, ' + m.n('wordproblem') + ' word problems');
  assert(/Make every word problem about soccer/.test(m.q) && /Make every word problem about soccer/.test(m.lesson), 'the instruction reaches the lesson writer and the question writer');
  assert(!/12 bigequation|Aim for 12|Aim for 1\./.test(m.q), 'no line still asks for the old counts');
  assert(m.saved && m.saved.edits && m.saved.edits.counts.wordproblem === 8, 'the edits are saved on the plan');

  const f = await build(MATH, 'help me with fractions', { reply: 'We will practise fractions.', asks: [{ words: 'fractions', about: 'topic' }], mathTopic: 'fractions', difficulty: 'easier' });
  assert(/MATH \(a lesson on fractions\)/.test(f.q), 'a maths topic switches the question set');
  assert(/noticeably EASIER/.test(f.lesson) && /noticeably EASIER/.test(f.q), 'easier is asked for');

  const s0 = await build(SCI, '', SOCCER);
  const s = await build(SCI, 'give me multiple choice, i hate writing', { reply: 'More multiple choice and no writing.', asks: [kind('multiple choice', 'mcq', 'more', 4), kind('writing', 'write', 'none', 0)] });
  assert(s.n('mcq') === 4 && s.n('write') === 0 && s.total === s0.total, 'science: 4 multiple choice, no writing, same length (' + s.n('mcq') + ', ' + s.n('write') + ', ' + s.total + ' of ' + s0.total + ')');
  assert(/4 MCQ/.test(s.q), 'and the quota line agrees');
  assert(s.q.length < 60000, 'prompt under the cap');

  const down = await build(MATH, 'more word problems', 'down');
  assert(down.saved && down.saved.days.length === 1 && down.n('wordproblem') === 1 && !down.saved.edits, 'the reader being down never blocks a plan');
  assert(/couldn.t/i.test(down.review) && /more word problems/.test(down.q), 'the review says so and the words are still passed on');
  assert([none, m, f, s0, s, down].every(x => !x.errors.length), 'no page errors in the plan builder ' + [none, m, f, s0, s, down].map(x => x.errors.join('|')).join(''));

  // 3. The lesson.
  const plain = await session(null, { nEq: 12, nWp: 1 });
  assert(plain.r.count.bigequation >= 18 && plain.r.count.wordproblem === 1, 'no edits: unchanged ' + JSON.stringify(plain.r.count));
  assert(/9 MUST be "bigequation"/.test(plain.top), 'and so is the top-up');

  const more = await session({ counts: { wordproblem: 8 }, instructions: ['Make every word problem about soccer.'], difficulty: '', mathTopic: '' }, { nEq: 5, nWp: 8 });
  assert(more.r.count.wordproblem === 8 && more.r.count.bigequation === 11, 'edited: 11 equations, 8 word problems ' + JSON.stringify(more.r.count));
  assert(!/WWW/.test(more.r.order) && more.r.order.indexOf('W') <= 2, 'spread through the day (' + more.r.order + ')');
  assert(/6 MUST be "bigequation"/.test(more.top) && /4 MUST be "wordproblem"/.test(more.top), 'the top-up follows the counts');
  assert(/Make every word problem about soccer/.test(more.top), 'and carries the instruction');
  assert(more.r.buffered.indexOf('wordproblem') > -1 && more.r.buffered.indexOf('bigequation') > -1, 'new maths top-ups are kept (' + more.r.buffered.join(',') + ')');

  const no = await session({ counts: { wordproblem: 0 }, instructions: [], difficulty: '', mathTopic: '' }, { nEq: 12, nWp: 2 });
  assert(!no.r.count.wordproblem && no.r.count.bigequation === 19 && no.r.buffered.indexOf('wordproblem') === -1, 'no word problems means none, even if sent ' + JSON.stringify(no.r.count));

  const fr = await session({ counts: {}, instructions: [], difficulty: '', mathTopic: 'fractions' }, { nEq: 3, nWp: 1 });
  assert(fr.r.eqs.length > 5 && fr.r.eqs.filter(e => /\//.test(e)).length / fr.r.eqs.length > 0.7, 'the app\'s own filler equations are fractions: ' + fr.r.eqs.slice(0, 4).join(' ; '));

  const w0 = await session(null, { science: true });
  const w = await session({ counts: { write: 0 }, instructions: [], difficulty: '', mathTopic: '' }, { science: true });
  assert(w0.r.writes > 0 && w.r.writes === 0, 'no writing means no writing cards (' + w0.r.writes + ' -> ' + w.r.writes + ')');
  assert([plain, more, no, fr, w0, w].every(x => !x.errors.length), 'no page errors in the lesson ' + [plain, more, no, fr, w0, w].map(x => x.errors.join('|')).join(''));

  console.log(fails ? fails + ' FAILED' : 'FOCUS EDITS OK');
})();
