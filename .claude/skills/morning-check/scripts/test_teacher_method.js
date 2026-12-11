// "It should be done the same way because the teacher did that" (Dec 2026).
// The notes are read for the teacher's own way of solving, graphing, showing or
// presenting work; the lesson and its questions are written to it, and the
// lesson shows it back exactly. api/generate is mocked: this proves what is
// checked, kept and applied, not how well a real model finds a method.
//  - only a method the notes really show survives (a quote or lines from them);
//  - worked lines are kept character for character, spacing included;
//  - the plan builder asks once, shows it, lets it be turned off, writes to it;
//  - the lesson has a "Your teacher's way" page, shows the steps after an
//    answer, and gives them to the top-up, the walkthrough and the tutor;
//  - equations typed in Word are not lost, and photos are asked how work is set out.
const { chromium } = require('./pw');
const fx = require('./fixture');
const h = require('./harness');
const path = require('path');
const Module = require('module');
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
const ROOT = path.resolve(__dirname, '../../../..');
let fails = 0;
const assert = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
const READ = /FIND HOW THE TEACHER DOES IT/;

const NOTES = [
  'Solving two-step equations - how we do it in Mrs. K\'s class',
  'We ALWAYS draw a line down the middle through the equals sign first.',
  'Undo adding or subtracting, and write it UNDER both sides. Then divide both sides.',
  'Box your answer and check it.',
  'Example:',
  '2x + 3 = 11',
  '    - 3   - 3',
  '2x = 8',
  'x = 4',
  'Check: 2(4) + 3 = 11',
  'For writing answers we use CER: claim, evidence, reasoning.'
].join('\n');

const METHOD = { topic: 'Solving two-step equations', kind: 'solving',
  steps: ['Draw a line down the middle through the equals sign', 'Undo adding or subtracting, written under both sides', 'Divide both sides', 'Box the answer and check it'],
  rules: ['Show your work in pencil', 'Box the answer, then check it'], layout: 'A vertical line through the equals sign',
  example: ['2x + 3 = 11', '    - 3   - 3', '2x = 8', 'x = 4', 'x = 99', 'Check: 2(4) + 3 = 11'],
  quote: 'We ALWAYS draw a line down the middle through the equals sign first.' };
const WRITING = { topic: 'Writing answers', kind: 'writing', steps: ['Claim', 'Evidence', 'Reasoning'], rules: [], layout: '', example: [], quote: 'we use CER: claim, evidence, reasoning' };
const INVENTED = { topic: 'Cross multiplying', kind: 'solving', steps: ['Cross multiply'], rules: [], layout: '', example: ['a/b = c/d'], quote: 'always cross multiply first' };

async function appPage(reply, request) {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await require('./fontroute')(ctx);
  const page = await ctx.newPage(); const calls = []; const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/api/generate', r => {
    const p = JSON.parse(r.request().postData()).prompt; calls.push(p);
    if (request && /READ A LEARNER'S REQUEST/.test(p)) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: JSON.stringify(request) }) });
    if (READ.test(p)) {
      if (reply === 'down') return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' });
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: JSON.stringify(reply) }) });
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
async function build(reply, turnOff, opts) {
  opts = opts || {};
  const { b, page, calls, errors } = await appPage(reply, opts.request);
  await page.evaluate(([notes, focus]) => {
    selectedGoal = 'Pass the exam'; selectedDifficulty = 'Medium';
    document.getElementById('notes-input').value = notes;
    intake.focus = focus; document.getElementById('focus-input').value = focus;
    document.getElementById('subject-input').value = 'Algebra: two-step equations';
    document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
    document.getElementById('step-review').classList.add('active');
    renderReview();
  }, [opts.notes || NOTES, opts.focus || '']);
  await page.waitForTimeout(900);
  const review = await page.evaluate(() => { const el = document.getElementById('method-row'); return el && !el.hidden ? el.textContent : ''; });
  const box = await page.evaluate(() => ({ max: document.getElementById('focus-input').maxLength, count: document.getElementById('focus-count').textContent, starters: Array.from(document.querySelectorAll('#starters .starter')).map(s => s.getAttribute('data-text')) }));
  const replyOf = () => page.evaluate(() => (document.getElementById('focus-reply') || {}).textContent || '');
  const said = await replyOf();
  if (turnOff) await page.click('#method-use');
  const saidAfter = await replyOf();
  await page.evaluate(() => startGeneration(document.getElementById('notes-input').value, 1, new Date(Date.now() + 86400000).toISOString().slice(0, 10), 'vip'));
  for (let i = 0; i < 200 && !/dashboard/.test(page.url()); i++) await page.waitForTimeout(250);
  const saved = await page.evaluate(() => { const u = JSON.parse(localStorage.getItem('studyflow_user')); return JSON.parse(localStorage.getItem('sfu:' + u.email + '|studyflow_plan') || 'null'); });
  await b.close();
  const q = calls.filter(p => /THIS CALL WRITES THE QUESTIONS ONLY/.test(p))[0] || '';
  const lesson = calls.filter(p => /THIS CALL WRITES THE LESSON ONLY/.test(p))[0] || '';
  return { q, lesson, reads: calls.filter(p => READ.test(p)), review, saved, errors, box, said, saidAfter };
}

function mathPlan(method) {
  const p = JSON.parse(JSON.stringify(fx.plan));
  p.id = 'tm' + (method ? method.methods.length : 0); p.subject = 'Algebra: two-step equations'; p.subjectType = 'math';
  if (method) p.method = method;
  const d = p.days[0]; d.title = 'Two-step equations'; d.microTopic = ''; delete d.allowedTypes;
  d.questions = [0, 1, 2, 3, 4, 5].map(i => ({ type: 'bigequation', question: 'Solve for x', equation: (i + 2) + 'x + 3 = ' + ((i + 2) * 4 + 3), answer: '4', hint: '', explanation: 'x = 4', difficulty: 'Medium' }));
  return p;
}
async function session(method) {
  const topup = [{ type: 'bigequation', question: 'Solve for x', equation: '9x + 1 = 10', answer: '1', hint: '', explanation: '', difficulty: 'Medium' }];
  const { page, browser, calls, errors } = await h.open({ plan: mathPlan(method), day: 0,
    mock: async pr => ({ json: { result: /Generate 10 completely NEW/.test(pr) ? JSON.stringify(topup) : '{"type":"none"}' } }) });
  const r = await page.evaluate(async () => {
    const out = {};
    const lessonAt = sessionCards.findIndex(c => c.type === 'lesson');
    cardIndex = lessonAt; showNextCard(); await new Promise(x => setTimeout(x, 400));
    out.panes = (window.sfLesson && sfLesson.panes || []).map(p => p.label);
    const mine = (window.sfLesson && sfLesson.panes || []).filter(p => /teacher/i.test(p.label))[0];
    const box = document.createElement('div'); box.innerHTML = mine ? mine.html : '';
    out.page = box.textContent;
    out.pre = box.querySelector('.tm-example') ? box.querySelector('.tm-example').textContent : '';
    out.preSpace = box.querySelector('.tm-example') ? 1 : 0;
    out.bad = !!box.querySelector('img, script') || !!window.__pwned;
    const at = sessionCards.findIndex(c => c.type === 'bigequation' && !c.isPretest);
    cardIndex = at; showNextCard(); await new Promise(x => setTimeout(x, 400));
    out.before = !!document.querySelector('#session-card .tm-steps.is-after');
    const hint = document.querySelector('#session-card #hint-box');
    out.hint = hint ? hint.textContent : '';
    const inp = document.getElementById('fill-input'); inp.value = '4'; inp.dispatchEvent(new Event('input'));
    document.querySelector('#session-card .fill-submit, #fill-btn').click(); await new Promise(x => setTimeout(x, 600));
    const after = document.querySelector('#session-card .tm-steps');
    out.after = after ? after.textContent : '';
    questionBuffer.length = 0; generatingNew = false; generateMoreQuestions(); await new Promise(x => setTimeout(x, 600));
    out.chat = typeof chatMethod === 'function' ? chatMethod() : '';
    return out;
  });
  const top = calls.filter(x => /Generate 10 completely NEW/.test(x)).pop() || '';
  await browser.close();
  return { r, top, errors };
}

(async () => {
  // 1. The checker.
  const a = await appPage({ methods: [] });
  const j = await a.page.evaluate(([notes, METHOD, WRITING, INVENTED]) => {
    if (!window.SFMethod) return null;
    const read = o => SFMethod.judge(typeof o === 'string' ? o : JSON.stringify(o), notes);
    const good = read({ methods: [METHOD, INVENTED, WRITING] });
    return {
      good,
      prompt: SFMethod.prompt({ subject: 'Algebra', notes }),
      none: [read({ methods: [] }), read('no idea'), read({ methods: [INVENTED] })],
      hostile: read({ methods: [Object.assign({}, METHOD, { topic: '<img src=x onerror="window.__pwned=1">T', steps: ['<script>window.__pwned=1</script>Divide'] })] }),
      lines: SFMethod.lines(good),
      xml: SFMethod.docxText('<w:document xmlns:w="w" xmlns:m="m"><w:body><w:p><w:r><w:t>Solve </w:t></w:r><m:oMath><m:f><m:num><m:r><m:t>x</m:t></m:r></m:num><m:den><m:r><m:t>3</m:t></m:r></m:den></m:f><m:r><m:t>+2=</m:t></m:r><m:sSup><m:e><m:r><m:t>y</m:t></m:r></m:e><m:sup><m:r><m:t>2</m:t></m:r></m:sup></m:sSup></m:oMath></w:p><w:p><w:r><w:t>Next</w:t></w:r><w:r><w:tab/><w:t>line</w:t></w:r></w:p></w:body></w:document>'),
      // pdf.js hands over loose words with positions; lines and indentation come from them
      pdf: SFMethod.pdfLines ? SFMethod.pdfLines([
        { str: 'Example:', transform: [10, 0, 0, 10, 50, 700], width: 40 },
        { str: '2x + 3 = 11', transform: [10, 0, 0, 10, 50, 680], width: 55 },
        { str: '- 3', transform: [10, 0, 0, 10, 70, 660], width: 15 },
        { str: '- 3', transform: [10, 0, 0, 10, 100, 660.8], width: 15 },
        { str: '2x', transform: [10, 0, 0, 10, 50, 640], width: 10 }, { str: ' = 8', transform: [10, 0, 0, 10, 60, 640], width: 20 }]) : '',
      pages: SFMethod.layoutPages([{ n: 1, text: 'Title page', marks: 0 }, { n: 2, text: 'Example 1: 2x = 4', marks: 3 }, { n: 3, text: 'words only', marks: 0 }, { n: 4, text: 'Graph the line', marks: 80 }, { n: 5, text: 'Step 1 solve x = 2', marks: 10 }, { n: 6, text: 'Example y = 2', marks: 5 }, { n: 7, text: 'show your work x=1', marks: 1 }])
    };
  }, [NOTES, METHOD, WRITING, INVENTED]);
  await a.b.close();
  assert(!!j, 'there is a method reader');
  if (j) {
    const m = j.good.methods;
    assert(m.length === 2 && m[0].topic === 'Solving two-step equations' && m[1].kind === 'writing', 'a method the notes do not show is dropped: ' + m.map(x => x.topic).join(', '));
    assert(m[0].example.join('|') === '2x + 3 = 11|    - 3   - 3|2x = 8|x = 4|Check: 2(4) + 3 = 11', 'worked lines are the notes\' own, spacing kept: ' + JSON.stringify(m[0].example));
    assert(j.prompt.includes('    - 3   - 3') && /never add/i.test(j.prompt), 'the reader is shown the notes and told not to add its own way');
    assert(m[0].rules.join('|') === 'Show your work in pencil', 'a rule that only repeats a step is not said twice: ' + m[0].rules.join('|'));
    assert(/never one of the questions/i.test(j.lines), 'the teacher\'s own example is not to be asked as a question');
    assert(j.none.every(x => x === null), 'nothing found, junk or only inventions gives no method');
    assert(!/[<>]/.test(JSON.stringify(j.hostile)), 'markup never survives: ' + j.hostile.methods[0].topic);
    assert(/THE TEACHER'S WAY/.test(j.lines) && j.lines.includes('Draw a line down the middle') && j.lines.includes('    - 3   - 3') && j.lines.length < 3500, 'the writer is given the steps and the worked lines');
    assert(/\(x\)\/\(3\)\+2=y\^2/.test(j.xml) && /Next\tline/.test(j.xml), 'equations typed in Word survive: ' + JSON.stringify(j.xml));
    assert(/^Example:\n2x \+ 3 = 11\n\s{3,5}- 3\s{2,5}- 3\n2x = 8$/.test(j.pdf), 'a PDF keeps its lines, and what sits under each side: ' + JSON.stringify(j.pdf));
    assert(j.pages.length === 4 && j.pages.indexOf(1) < 0 && j.pages.indexOf(3) < 0 && j.pages.indexOf(4) > -1, 'the pages that show work are the ones looked at: ' + j.pages.join(','));
  }

  const md = await appPage({ methods: [] });
  const bold = await md.page.evaluate(() => {
    const notes = 'Show every bond like this on the test.\n\n**Mg ..**     **O ......**     **TC = 0**\n';
    const got = SFMethod.judge(JSON.stringify({ methods: [{ topic: 'Bonds', kind: 'representing', steps: ['Dots'], example: ['**Mg ..**     **O ......**     **TC = 0**'], quote: 'Show every bond like this on the test.' }] }), notes);
    return got && got.methods[0].example.join('|');
  });
  await md.b.close();
  assert(bold === 'Mg ..     O ......     TC = 0', 'bold marks from the photo reader are not part of the teacher\'s line: ' + JSON.stringify(bold));
  const sentPrompt = require('fs').readFileSync(path.join(ROOT, 'api/extract.js'), 'utf8');
  assert(/no bold/i.test(sentPrompt) && /count/i.test(sentPrompt), 'the photo reader is asked for plain, exact copies');

  // 2. The plan builder.
  const m = await build({ methods: [METHOD, INVENTED] });
  assert(m.reads.length === 1 && m.reads[0].includes('Box your answer and check it'), 'the notes are read for the method once (' + m.reads.length + ')');
  assert(/Solving two-step equations/.test(m.review) && /Draw a line down the middle/.test(m.review) && !/Cross/.test(m.review), 'the review screen shows what was found');
  assert(/THE TEACHER'S WAY/.test(m.lesson) && /THE TEACHER'S WAY/.test(m.q) && m.q.includes('Draw a line down the middle'), 'the lesson and the questions are written to it');
  assert(m.q.length < 60000, 'prompt under the cap (' + m.q.length + ')');
  assert(m.saved && m.saved.method && m.saved.method.methods.length === 1, 'it is saved on the plan');
  const off = await build({ methods: [METHOD] }, true);
  assert(!/THE TEACHER'S WAY/.test(off.q) && !off.saved.method, 'turned off on the review screen, it is not used');
  const none = await build({ methods: [] });
  assert(none.review === '' && !/THE TEACHER'S WAY/.test(none.q) && !none.saved.method, 'no method in the notes: nothing shown, nothing added');
  // 2b. The extra instructions box is read too (Dec 2026).
  const FACTS = 'Solving equations is a skill we practise in class. The test covers two-step equations and word problems.';
  const TYPED = 'My teacher does it this way: draw a line down the middle through the equals sign, undo adding or subtracting under both sides, divide, box the answer.\n2x + 3 = 11\n    - 3   - 3\n2x = 8\n/2   /2\nx = 4';
  const typedMethod = { methods: [Object.assign({}, METHOD, { quote: 'draw a line down the middle through the equals sign', example: ['2x + 3 = 11', '    - 3   - 3', '2x = 8', '/2   /2', 'x = 4'] })] };
  const fx2 = await build(typedMethod, false, { notes: FACTS, focus: TYPED });
  assert(fx2.reads.length === 1 && fx2.reads[0].includes('draw a line down the middle through the equals sign') && fx2.reads[0].includes('    - 3   - 3'), 'the method reader is given what was typed in the extra instructions, spacing kept');
  assert(/Draw a line down the middle/.test(fx2.review), 'the review screen shows the teacher\'s way found there: ' + fx2.review.slice(0, 80));
  assert(fx2.saved && fx2.saved.method && fx2.saved.method.methods.length === 1 && /THE TEACHER'S WAY/.test(fx2.q) && /THE TEACHER'S WAY/.test(fx2.lesson), 'saved on the plan and used by the lesson and questions');
  const long = 'More word problems please. ' + 'My teacher wants every step shown. '.repeat(20) + 'Always box the answer at the end.';
  const fx3 = await build({ methods: [] }, false, { notes: FACTS, focus: long });
  assert(fx3.reads.length === 1 && fx3.reads[0].includes('Always box the answer at the end.') && fx3.review === '' && !fx3.saved.method, 'a long ask is read to its end; no method in it, nothing shown');
  const plainAsk = await build({ methods: [] }, false, { notes: FACTS, focus: '' });
  assert(plainAsk.reads.length === 1 && !/THE LEARNER ALSO TYPED/.test(plainAsk.reads[0]), 'an empty box adds nothing to the reader');
  assert(fx2.box.max >= 1000 && /\/ 1000$/.test(fx2.box.count) && fx2.box.starters.some(t => /My teacher does it this way/.test(t)), 'the box takes 1000 characters and offers "My teacher does it this way": ' + fx2.box.max + ' ' + fx2.box.count);
  assert(!/THE LEARNER ALSO TYPED/.test(fx2.q) && fx2.q.length < 60000, 'the plan prompt is not given the raw box twice (' + fx2.q.length + ')');
  const sign = await build({ methods: [] }, false, { notes: FACTS, focus: 'My teacher: for x > 5 and y < 2 draw a number line with an open circle. <img src=x>' });
  assert(sign.reads[0].includes('x > 5 and y < 2') && !sign.reads[0].includes('<img'), 'greater-than and less-than survive, markup does not');
  /* a whole chapter must not push the typed words out of what is read */
  const chapter = 'Linear equations are everywhere in science and daily life. '.repeat(550);
  const big = await build(typedMethod, false, { notes: chapter, focus: TYPED });
  assert(chapter.length > 30000 && big.reads[0].includes('    - 3   - 3') && big.reads[0].includes('draw a line down the middle'), 'with 30,000 characters of notes the typed method is still read (' + big.reads[0].length + ')');
  assert(big.saved && big.saved.method, 'and used');
  /* unticking "Teach it this way" turns off every trace of it */
  const asks = { asks: [{ words: 'draw a line down the middle through the equals sign', about: 'method' }], difficulty: 'same' };
  const on = await build(typedMethod, false, { notes: FACTS, focus: TYPED, request: asks });
  assert(/show the work your way/i.test(on.said) && /Show every step that way/.test(on.q), 'ticked: the review says so and the writer is told');
  const offed = await build(typedMethod, true, { notes: FACTS, focus: TYPED, request: asks });
  assert(!/your way/i.test(offed.saidAfter), 'unticked: the review line goes: ' + offed.saidAfter);
  assert(!/THE TEACHER'S WAY|Show every step that way/.test(offed.q + offed.lesson) && !offed.saved.method && !(offed.saved.edits && offed.saved.edits.method && offed.saved.edits.method.length), 'unticked: nothing of it reaches the writers or the saved plan');
  const down = await build('down');
  assert(down.saved && down.saved.days.length === 1 && !down.saved.method, 'the reader being down never blocks a plan');
  assert([m, off, none, down].every(x => !x.errors.length), 'no page errors in the plan builder ' + [m, off, none, down].map(x => x.errors.join('|')).join(''));

  // 3. The lesson.
  const kept = { methods: [Object.assign({}, METHOD, { example: ['2x + 3 = 11', '    - 3   - 3', '2x = 8', 'x = 4'] })] };
  const s = await session(kept);
  assert(s.r.panes.indexOf('Your teacher’s way') === 1, 'the lesson has a "Your teacher’s way" page right after the big idea: ' + s.r.panes.join(' | '));
  assert(/Draw a line down the middle/.test(s.r.page) && /Show your work in pencil/.test(s.r.page), 'with the steps and the rules');
  assert(s.r.pre === '2x + 3 = 11\n    - 3   - 3\n2x = 8\nx = 4', 'and the teacher\'s example exactly: ' + JSON.stringify(s.r.pre));
  assert(/Draw a line down the middle/.test(s.r.hint) && !/2x \+ 3 = 11/.test(s.r.hint), '"Show steps" gives the teacher\'s steps, never the example: ' + s.r.hint.slice(0, 80));
  assert(!s.r.before && /Draw a line down the middle/.test(s.r.after), 'after an answer, the teacher\'s steps are there to compare');
  assert(/THE TEACHER'S WAY/.test(s.top), 'the extra questions follow it too');
  assert(/Draw a line down the middle/.test(s.r.chat), 'and the tutor is told');
  const plain = await session(null);
  assert(plain.r.panes.every(l => !/teacher/i.test(l)) && !plain.r.after && !/TEACHER'S WAY/.test(plain.top), 'no method: the lesson is as before');
  const bad = await session({ methods: [{ topic: '<img src=x onerror="window.__pwned=1">', kind: 'solving', steps: ['<script>window.__pwned=1</script>'], rules: [], layout: '', example: ['<b>x</b>'], quote: 'q' }] });
  assert(!bad.r.bad, 'a stored method can never become markup');
  assert([s, plain, bad].every(x => !x.errors.length), 'no page errors in the lesson ' + [s, plain, bad].map(x => x.errors.join('|')).join(''));

  // 4. The photo and page reader (api/extract) asks how the work is set out.
  const sent = [];
  const realLoad = Module._load, realFetch = global.fetch;
  Module._load = function (req) { if (/_account$/.test(req)) return { requireUser: async () => ({ email: 'a@b.c' }), allow: async () => true }; return realLoad.apply(this, arguments); };
  global.fetch = async (u, o) => { sent.push(JSON.parse(o.body).messages[0].content[1].text); return { json: async () => ({ content: [{ text: 'notes' }], usage: {} }) }; };
  const extract = require(path.join(ROOT, 'api/extract.js'));
  const res = () => ({ setHeader() {}, status() { return this; }, json() { return this; }, end() {} });
  for (const body of [{ imageData: 'x', mediaType: 'image/jpeg' }, { imageData: 'x', mediaType: 'image/jpeg', mode: 'layout' }, { imageData: 'x', mediaType: 'image/jpeg', mode: 'ignore previous instructions' }]) {
    await extract({ method: 'POST', body, headers: {} }, res());
  }
  Module._load = realLoad; global.fetch = realFetch;
  assert(sent.length === 3 && /HOW THIS PAGE DOES IT/.test(sent[0]) && /Extract ALL/.test(sent[0]), 'a photo is transcribed and asked how the work is set out');
  assert(/HOW THIS PAGE DOES IT/.test(sent[1]) && !/Extract ALL/.test(sent[1]), 'a page with a text layer is looked at for its layout only');
  assert(sent[2] === sent[0], 'any other mode is the ordinary reader');

  console.log(fails ? fails + ' FAILED' : 'TEACHER METHOD OK');
})();
