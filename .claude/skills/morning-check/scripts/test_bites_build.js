// The plan builder writing lessons in bites: a lesson, a second look, one
// repair at most, then the questions. api/generate is faked with real replies.
const { chromium } = require('./pw'), fs = require('fs'), fx = require('./fixture');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'ok   ' : 'FAIL ') + m); };
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
const real = k => JSON.parse(fs.readFileSync(__dirname + '/bites/' + k + '.json', 'utf8'));
const kind = p => /THIS CALL WRITES THE LESSON ONLY/.test(p) ? 'lesson' : /THIS CALL CHECKS A LESSON/.test(p) ? 'look' : /THIS CALL REPAIRS A LESSON/.test(p) ? 'fix' : /THIS CALL WRITES THE QUESTIONS ONLY/.test(p) ? 'qs' : /THIS CALL CHECKS QUESTIONS/.test(p) ? 'qlook' : /THIS CALL REPAIRS QUESTIONS/.test(p) ? 'qfix' : 'other';
const NOTES = { photo: ['Biology: photosynthesis', 'Plants use light, water and carbon dioxide to make glucose and oxygen in the chloroplasts of a leaf cell.'], twostep: ['Two-step equations', 'To solve a two-step equation undo the addition first, then the multiplication. Example: 2x + 3 = 11.'], revolution: ['History: the American Revolution', 'In 1765 Parliament passed the Stamp Act. In 1770 soldiers shot five colonists in Boston. In 1773 colonists dumped tea in the harbor. War began in 1775.'],
  spanish: ['Spanish: present tense', 'Spanish verbs ending in -ar: hablo, hablas, habla, hablamos, hablan.'], comma: ['English grammar: comma splices', 'A comma splice joins two complete sentences with only a comma.'] };
async function run(topic, days, answer, more, onFail) {
  const b = await chromium.launch(), ctx = await b.newContext({ ignoreHTTPSErrors: true }); await require('./fontroute')(ctx);
  if (process.env.SF_DISK) { const p = require('path'), root = p.resolve(process.env.SF_DISK), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
    await ctx.route('http://sf.disk/**', r => { const f = p.join(root, new URL(r.request().url()).pathname); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ contentType: T[p.extname(f)] || 'text/plain', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); }); }
  const page = await ctx.newPage(), calls = [], n = {}, errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/api/generate', async r => {
    const p = JSON.parse(r.request().postData()).prompt, k = kind(p); n[k] = (n[k] || 0) + 1; calls.push({ k, p });
    let o = await answer(k, n[k], p); if (o === undefined) o = k === 'qs' ? { questions: fx.plan.days[0].questions } : k === 'look' ? { work: [], problems: [] } : {};
    if (o === 'hang') return; if (typeof o === 'number') return r.fulfill({ status: o, contentType: 'application/json', body: '{"error":"x"}' });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: typeof o === 'string' ? o : JSON.stringify(o) }) });
  });
  if (run.photos) await page.route('**/api/photos*', run.photos);   // test_photos_page.js
  await page.goto(BASE + 'favicon.png');
  await page.evaluate(u => { localStorage.clear(); localStorage.setItem('studyflow_user', JSON.stringify(u)); localStorage.setItem('studyflow_onboarded', '1'); }, fx.user);
  await page.goto(BASE + 'app.html?cb=' + Date.now(), { waitUntil: 'load' }); await page.waitForTimeout(700);
  await page.evaluate(([subject, notes, days, more]) => {
    Object.assign(window, { SF_SIDE_MS: 1500 }, more || {}); selectedGoal = 'exam'; selectedDifficulty = 'Medium';
    document.getElementById('notes-input').value = notes; const s = document.getElementById('subject-input'); if (s) s.value = subject;
    startGeneration(notes, days, new Date(Date.now() + days * 86400000).toISOString().slice(0, 10), 'vip');
  }, [NOTES[topic][0], NOTES[topic][1], days, more]);
  for (let i = 0; i < 320 && !/dashboard/.test(page.url()); i++) { await page.waitForTimeout(250); if (onFail && await page.evaluate(() => { const b = document.querySelector('#gen-error.active button'); return !!b; }).catch(() => false)) { onFail(); onFail = null; await page.click('#gen-error.active button'); } }
  const plan = await page.evaluate(() => { const u = JSON.parse(localStorage.getItem('studyflow_user')); return JSON.parse(localStorage.getItem('sfu:' + u.email + '|studyflow_plan') || 'null'); });
  await b.close(); return { calls, n, plan, d: plan && plan.days[0], errors, of: k => calls.filter(c => c.k === k).map(c => c.p) };
}
module.exports = { run, real };
if (require.main === module) (async () => {
  let r = await run('photo', 1, k => k === 'lesson' ? real('photo') : undefined);
  ok(r.n.lesson === 1 && r.n.look === 1 && !r.n.fix && r.n.qs === 1, 'a good lesson is three calls: write, second look, questions ' + JSON.stringify(r.n));
  ok(r.d && r.d.bites.length === 6 && r.d.myth && r.d.recap.length === 3 && r.d.questions.length >= 3, 'the saved day has its bites, myth, recap and questions');
  ok(r.d.keyTerms.length >= 3 && r.d.content.length > 40 && r.d.steps.length === 6, 'and the old fields the rest of the app reads');
  ok(/HOW SOMETHING WORKS/.test(r.of('lesson')[0]) && r.of('lesson')[0].length < 16000, 'the lesson prompt is the short one, in this subject\'s order (' + r.of('lesson')[0].length + ')');
  ok(/Do not ask them again/.test(r.of('qs')[0]) && r.of('qs')[0].includes(real('photo').bites[1].check.ask) && r.of('qs')[0].length < 60000, 'the questions call is told what the lesson already asked');
  ok(!r.errors.length, 'no page errors ' + r.errors.join('|'));

  for (const [t, want] of [['revolution', /A STORY WITH CAUSES/], ['spanish', /USING A LANGUAGE|FACTS TO REMEMBER/], ['comma', /HOW SENTENCES WORK/], ['twostep', /A METHOD/]]) {
    r = await run(t, 1, k => k === 'lesson' ? real(t) : undefined); ok(want.test(r.of('lesson')[0]) && r.d && r.d.bites.length >= 4, t + ' is taught in its own order');
  }

  /* a problem is repaired once */
  const bad = real('photo'); bad.bites[1].say = 'We know that 7 + 5 = 13 leaves.'; const good = Object.assign({ n: 2 }, real('photo').bites[1]);
  r = await run('photo', 1, k => k === 'lesson' ? bad : k === 'fix' ? { bites: [good] } : undefined);
  ok(r.n.fix === 1 && r.n.lesson === 1 && /this sum is wrong/.test(r.of('fix')[0]) && r.d.bites.length === 6 && !/13 leaves/.test(JSON.stringify(r.d.bites)), 'a wrong sum is sent back and rewritten');
  r = await run('photo', 1, k => k === 'lesson' ? bad : k === 'fix' ? 500 : undefined);
  ok(r.d && !/13 leaves/.test(JSON.stringify(r.d)), 'and is never shown when the repair fails'); ok(r.n.lesson >= 2 && r.d.content.length > 5 && r.d.questions.length >= 3, 'the plan still saves');
  r = await run('photo', 1, k => k === 'lesson' ? real('photo') : k === 'look' ? { problems: [{ n: 6, kind: 'false', why: 'not true' }, { n: 0, kind: 'false', why: 'the myth is true' }] } : k === 'fix' ? {} : undefined);
  ok(r.n.fix === 1 && r.d.bites.length === 5 && !r.d.myth && r.d.recap.length, 'what the second look calls false is left out, the myth too');

  /* the second look may never cost a plan */
  for (const [name, a] of [['fails', 500], ['hits the limit', 429], ['talks', 'I think this lesson is lovely.'], ['never answers', 'hang']]) {
    r = await run('photo', 1, k => k === 'lesson' ? real('photo') : k === 'look' ? a : undefined);
    ok(r.n.lesson === 1 && !r.n.fix && r.n.qs === 1 && r.d && r.d.bites.length === 6, 'the second look ' + name + ': the plan is the same');
  }
  /* the old shape, and a timeout */
  r = await run('photo', 1, k => k === 'lesson' ? fx.plan.days[0] : undefined);
  ok(r.n.lesson === 1 && !r.n.look && r.d && !r.d.bites && r.d.concepts.length, 'a reply in the old shape is an ordinary lesson');
  r = await run('photo', 1, (k, i) => k === 'lesson' ? (i === 1 ? 504 : real('photo')) : undefined);
  ok(/^LENGTH LIMIT[^]*4 bites/.test(r.of('lesson')[1]) && r.d.bites, 'after a timeout it is asked for shorter');

  /* the next days, and what the lesson used up */
  const qs = JSON.parse(JSON.stringify(fx.plan.days[0].questions));
  r = await run('twostep', 3, (k, i) => k === 'lesson' ? real(i === 2 ? 'fractions' : 'twostep') : k === 'qs' ? { questions: [0, 1, 2, 3, 4].map(j => ({ type: 'bigequation', question: 'Solve for x', equation: (j + 2) + 'x + 1 = ' + ((j + 2) * 4 + 1), answer: '4', explanation: 'x = 4', difficulty: 'Easy' })).concat([{ type: 'bigequation', question: 'Solve for x', equation: '2x+3=11', answer: '4', explanation: 'x = 4', difficulty: 'Easy' }]) } : undefined);
  const L = r.of('lesson');
  ok(!/ALREADY TAUGHT ON/.test(L[0]) && /ALREADY TAUGHT ON[^]*2x \+ 3 = 11/.test(L[1]) && /WHICH METHOD FITS/.test(L[2]), 'day 2 is told what day 1 taught, and the last maths day is about choosing');
  ok(r.plan.days.length === 3 && !JSON.stringify(r.plan.days[0].questions).includes('2x+3=11') && r.plan.days[0].questions.length >= 5, 'an equation the lesson worked is not asked again');
  ok(!r.errors.length, 'no page errors ' + r.errors.join('|'));
  console.log(fails ? fails + ' FAILED' : 'BITES BUILD OK');
})().catch(e => { console.log('FAIL ' + e.stack); process.exitCode = 1; });
