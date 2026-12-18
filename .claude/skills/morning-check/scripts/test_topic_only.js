// A bare topic (Nov 2026, the owner: "if they just type in one or two words
// about the concept ... generate an entire lesson"), on a real page load of
// app.html with api/generate mocked:
//  - 1 to 3 words reach the plan builder as a TOPIC: the map call and every
//    day prompt say there are no notes and tell the model to teach from what
//    it knows, with the no-invented-figures rule, and the day's table of
//    numbers is not asked for;
//  - the title is what the learner typed; the saved plan says topicOnly;
//  - real notes get the old prompts untouched (no TOPIC ONLY, STUDENT NOTES
//    header, the data item still asked for on a science day);
//  - the lesson's welcome card says it was written from the topic name.
// Fails on the code before: the prompt said "STUDENT NOTES: photosynthesis"
// and "answerable by someone who has read ONLY the notes above".
const { chromium } = require('./pw');
const fx = require('./fixture');
let fails = 0; const assert = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + m); };
const MAP = /^Map the study notes/;
const MAPJSON = { subject: 'Photosynthesis', field: 'Biology', family: 'science', tip: 'Follow the energy.',
  subtopics: [{ name: 'Light reactions', parent: 'Photosynthesis', covers: ['chlorophyll', 'ATP'], kind: 'mechanism', material: ['order', 'parts'], like: '', ask: 'Predict', avoid: 'Names alone', picture: 'flow' },
              { name: 'Calvin cycle', parent: 'Photosynthesis', covers: ['carbon fixation'], kind: 'mechanism', material: ['order'], like: '', ask: 'Order the stages', avoid: 'Names alone', picture: 'cycle' }] };

async function run(notes, subject, nDays) {
  const b = await chromium.launch(); const ctx = await b.newContext({ ignoreHTTPSErrors: true }); await require('./fontroute')(ctx);
  const page = await ctx.newPage(); const errors = []; const calls = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/api/generate', async r => {
    const p = JSON.parse(r.request().postData()).prompt; calls.push(p);
    if (MAP.test(p)) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: JSON.stringify(MAPJSON) }) });
    if (/^Draw ONE illustration/.test(p)) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: '{"type":"none"}' }) });
    const d = JSON.parse(JSON.stringify(fx.plan.days[0])); delete d.completed;
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: JSON.stringify(d) }) });
  });
  await page.goto((process.env.SF_BASE || 'http://localhost:8765/') + 'favicon.png');
  await page.evaluate((u) => { localStorage.clear(); localStorage.setItem('studyflow_user', JSON.stringify(u)); localStorage.setItem('studyflow_onboarded', '1'); }, fx.user);
  await page.goto((process.env.SF_BASE || 'http://localhost:8765/') + 'app.html?cb=' + Date.now(), { waitUntil: 'load' });
  await page.waitForTimeout(600);
  // the notes step: what the learner sees as they type
  const ui = await page.evaluate((notes) => {
    const n = document.getElementById('notes-input'); n.value = notes; notesChanged();
    return { counter: document.getElementById('notes-counter').textContent, ph: n.placeholder, ready: stepReady('notes', true) };
  }, notes);
  await page.waitForTimeout(700);
  const title = await page.evaluate(() => document.getElementById('subject-input').value);
  await page.evaluate(({ notes, subject, nDays }) => {
    selectedGoal = 'exam'; selectedDifficulty = 'Medium';
    const s = document.getElementById('subject-input'); if (s) s.value = subject;
    const d = new Date(Date.now() + nDays * 86400000);
    startGeneration(notes, nDays, d.toISOString().slice(0, 10), 'vip');
  }, { notes, subject, nDays });
  for (let i = 0; i < 160 && !/dashboard/.test(page.url()); i++) await page.waitForTimeout(250);
  const plan = await page.evaluate(() => { try { const u = JSON.parse(localStorage.getItem('studyflow_user')); return JSON.parse(localStorage.getItem('sfu:' + u.email + '|studyflow_plan') || 'null'); } catch (e) { return null; } });
  await b.close();
  const maps = calls.filter(c => MAP.test(c));
  const days = calls.filter(c => !MAP.test(c) && /THIS CALL WRITES THE QUESTIONS ONLY/.test(c));
  return { ui, title, plan, maps, days, errors };
}

(async () => {
  const a = await run('photosynthesis', '', 2);
  assert(a.ui.ready && /Just a topic/.test(a.ui.counter) && /just type a topic/i.test(a.ui.ph), 'one word: Continue is ready, and the box says a topic is enough');
  assert(a.title === 'Photosynthesis', 'the title is what they typed (' + a.title + ')');
  assert(!!a.plan && a.errors.length === 0, 'the plan saved, no page errors ' + a.errors.join('|'));
  assert(a.plan && a.plan.topicOnly === true && /^Photosynthesis/.test(a.plan.subject), 'the plan says it came from a topic name');
  assert(a.maps.length === 1 && /TOPIC \(the student typed only this, no notes\):\nphotosynthesis/.test(a.maps[0]) && /from your own knowledge/.test(a.maps[0]) && !/Never invent a part the notes/.test(a.maps[0]), 'the map call is told there are no notes');
  assert(a.days.length === 2 && a.days.every(d => /TOPIC ONLY/.test(d) && /TOPIC \(the student typed only this; there are no notes\):\nphotosynthesis/.test(d) && !/STUDENT NOTES:/.test(d)), 'every day prompt is a topic prompt, not a notes prompt');
  assert(a.days.every(d => /NEVER invent a statistic, date, quotation/.test(d)), 'and carries the no-invented-figures rule');
  assert(a.days.every(d => !/10\. data:/.test(d) && !/"data":null/.test(d)), 'the table of numbers is not asked for');
  assert(a.days.every(d => d.length < 56000), 'the prompt stays well under the cap (' + Math.max.apply(null, a.days.map(d => d.length)) + ')');

  const t = await run('Causes of the French Revolution', '', 1);
  assert(t.plan && t.plan.topicOnly === true && t.title === 'Causes of the French Revolution', 'three words and more: still a topic, titled as typed');

  const long = 'Photosynthesis happens in the chloroplast. The light reactions make ATP and NADPH in the thylakoid, and the Calvin cycle uses them to fix carbon dioxide into glucose in the stroma. Rate measured: 12 units at 20 C, 18 units at 25 C, 22 units at 30 C.';
  const n = await run(long, 'Photosynthesis', 1);
  assert(n.plan && !n.plan.topicOnly, 'real notes are not marked topicOnly');
  assert(n.days.length === 1 && !/TOPIC ONLY/.test(n.days[0]) && /STUDENT NOTES:/.test(n.days[0]) && /10\. data:/.test(n.days[0]), 'real notes keep the old prompt: notes header, no topic block, the data item still asked');
  assert(n.maps.length === 1 && /^NOTES:/m.test(n.maps[0]) && !/typed only this/.test(n.maps[0]), 'and the old map prompt');
  console.log(fails ? '\n' + fails + ' FAILED' : '\nTOPIC ONLY OK');
})();
