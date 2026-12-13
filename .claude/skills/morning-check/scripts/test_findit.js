// The pictures to watch, learn and find (sf-explore.js), on real page loads of
// lesson.html: a paid plan gets "See how it works" on the lesson card and a
// Find it card; a miss comes back on another day; a free plan, a maths day and
// a lesson no picture is named by get exactly what they got before.
const h = require('./harness');
const fx = require('./fixture');
let fails = 0;
const assert = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
const NONE = async () => ({ json: { result: '{"type":"none"}' } });

function planFor(title, subjectType) {
  const p = JSON.parse(JSON.stringify(fx.plan));
  p.subjectType = subjectType || 'science';
  p.subject = title;
  p.days[0].title = title;
  p.days[0].microTopic = title;
  return p;
}
async function open(tier, title, subjectType, extra) {
  fx.user.tier = tier;
  return h.open(Object.assign({ plan: planFor(title, subjectType), mock: NONE, settle: 1800 }, extra || {}));
}
const queue = page => page.evaluate(() => sessionCards.map(c => c.type));
const goTo = (page, type) => page.evaluate(t => {
  for (let k = 0; k < 80; k++) { const c = window.currentCard; if (c && (c.type === t || (t === 'findit' && c.lessonLabel))) return window.currentCard.type; showNextCard(); }
  return '';
}, type);
const wait = (page, ms) => page.waitForTimeout(ms);
// answer the Find it card: miss the first `miss` questions on purpose
async function play(page, miss) {
  let n = 0, wrong = 0;
  for (; n < 20; n++) {
    const r = await page.evaluate(doMiss => {
      window.SFX_FAST = 1;
      const host = document.getElementById('sfx-find');
      const got = [].slice.call(host.querySelectorAll('.sfx-acts button')).filter(b => b.textContent === 'Got it')[0];
      if (got) { got.click(); return 'next'; }
      const t = host.getAttribute('data-sfx-target');
      if (!t) return 'done';
      const all = [].slice.call(host.querySelectorAll('.sfx-parts [data-part]'));
      const g = doMiss ? all.filter(x => x.getAttribute('data-part') !== t && x.getAttribute('data-part') !== 'vocal')[0]
                       : all.filter(x => x.getAttribute('data-part') === t)[0];
      g.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: -5, clientY: -5 }));
      return doMiss ? 'missed:' + t : 'hit';
    }, wrong < miss);
    if (r === 'done') break;
    if (/^missed/.test(r)) wrong++;
    await wait(page, 120);
  }
  return n;
}

(async () => {
  // 1. which lessons get a picture
  {
    const { page, browser, errors } = await open('pro', 'The animal cell and its organelles');
    console.log('\n## matching');
    const m = await page.evaluate(() => {
      const t = (title, s) => { const x = SFExplore.match({ title: title }, s || 'science'); return x ? x.id : ''; };
      return {
        water: t('The water cycle', 'geography'), solar: t('The Solar System'), hole: t('How black holes form'),
        volcano: t('Volcanoes and magma', 'geography'), neck: t('Swallowing and the voice box', 'health'),
        cell: t('Parts of a cell'), plant: t('Plant and animal cells'), battery: t('Cells in a battery'),
        swallow: t('How barn swallows migrate'), history: t('The volcano that buried Pompeii', 'history'),
        prose: SFExplore.match({ title: 'Energy', content: 'the water cycle and a volcano' }, 'science')
      };
    });
    assert(m.water === 'water' && m.solar === 'solar' && m.hole === 'hole' && m.volcano === 'volcano' && m.neck === 'neck' && m.cell === 'cell', 'six lesson titles each name their picture ' + JSON.stringify(m));
    assert(!m.plant && !m.battery && !m.swallow && !m.history && !m.prose, 'plant cells, batteries, birds, history and prose get none');

    // 2. the lesson card
    console.log('\n## paid plan: the lesson');
    const q = await queue(page);
    await goTo(page, 'lesson');
    await wait(page, 900);
    const les = await page.evaluate(() => ({
      first: sfLesson.panes[0].label, parts: document.querySelectorAll('#session-card .sfx-parts [data-part]').length,
      watch: !!document.querySelector('#session-card [data-sfx-view="watch"]'), still: !!document.querySelector('#session-card #lesson-art'),
      moving: document.querySelectorAll('#session-card .sfx-flow *').length
    }));
    assert(les.first === 'See how it works', 'the lesson opens on "See how it works" (' + les.first + ')');
    assert(les.parts >= 12 && les.watch, 'the picture is there with its parts, in Watch (' + les.parts + ')');
    assert(!les.still, 'it replaces the still diagram, never both');
    assert(les.moving > 1, 'it moves (' + les.moving + ' moving things)');
    const learn = await page.evaluate(() => {
      const host = document.querySelector('#session-card .sfx');
      host.querySelectorAll('.sfx-seg button')[1].click();
      host.querySelector('.sfx-parts [data-part="nucleus"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return { q: host.querySelector('.sfx-q').textContent, say: host.querySelector('.sfx-say').textContent, idle: host.querySelectorAll('.sfx-flow *').length, card: window.currentCard.type };
    });
    assert(/nucleus/i.test(learn.q) && /control center/i.test(learn.say) && learn.idle === 0, 'Learn: tapping a part says what it does, and nothing moves');
    await page.evaluate(() => sfLessonJump(1));
    await wait(page, 900);
    await page.evaluate(() => sfLessonJump(0));
    await wait(page, 900);
    assert(await page.evaluate(() => document.querySelectorAll('#session-card .sfx svg').length === 1), 'turning the page away and back brings one picture back');
    const enter = await page.evaluate(() => {
      const g = document.querySelector('#session-card .sfx-parts [data-part]');
      return g.getAttribute('data-sf-enter');
    });
    assert(enter === 'self', 'Enter on a part answers the picture, not the card');

    // 3. Find it, all right
    console.log('\n## paid plan: Find it');
    assert(q.filter(t => t === 'labeldiagram').length <= 1, 'no second labelling card');
    const type = await goTo(page, 'findit');
    assert(type === 'findit', 'the labelling card is now Find it');
    await wait(page, 900);
    const before = await page.evaluate(() => ({ t: totalAnswered, c: correctCount, next: document.getElementById('btn-next').disabled }));
    assert(before.next, 'Next waits until the game is finished');
    await play(page, 0);
    await wait(page, 300);
    const after = await page.evaluate(() => ({
      t: totalAnswered, c: correctCount, next: document.getElementById('btn-next').disabled,
      walk: document.querySelectorAll('#session-card .sfwb-explain').length, fb: document.getElementById('feedback-box').textContent
    }));
    assert(after.t === before.t + 1 && after.c === before.c + 1, 'a clean game counts as one right answer');
    assert(!after.next && /every part/i.test(after.fb), 'then Next opens and it says so');
    assert(after.walk === 0, 'the walkthrough button is left off: the picture just showed the answers');
    assert(!errors.length, 'no page errors ' + errors.join(' | '));
    await browser.close();
  }

  // 4. a miss
  {
    const { page, browser, errors } = await open('vip', 'The water cycle', 'geography');
    console.log('\n## a miss');
    await goTo(page, 'findit');
    await wait(page, 900);
    const before = await page.evaluate(() => ({ t: totalAnswered, c: correctCount, n: sessionCards.length }));
    await play(page, 1);
    await wait(page, 300);
    const r = await page.evaluate(() => {
      const ns = 'sfu:harness@example.com|';
      const due = JSON.parse(localStorage.getItem(ns + 'studyflow_findit') || '{}');
      const w = wrongItems[wrongItems.length - 1];
      return { t: totalAnswered, c: correctCount, n: sessionCards.length, due: Object.keys(due),
               today: Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000),
               at: Object.keys(due).map(k => due[k].at), said: w && w.userAns, right: correctAnswerText(w && w.q),
               saved: localStorage.getItem(ns + 'studyflow_missed_day_0') || '' };
    });
    assert(r.t === before.t + 1 && r.c === before.c, 'a game with a miss counts as one wrong answer');
    assert(r.n === before.n, 'the whole picture is not queued again');
    assert(r.due.length === 1 && /^water:/.test(r.due[0]) && r.at[0] === r.today + 1, 'the missed part is due tomorrow (' + r.due + ')');
    assert(r.said && r.right && r.right !== '—', 'the results list has what was tapped and what was asked (' + r.said + ' / ' + r.right + ')');
    assert(!/findit/.test(r.saved), 'and it is not saved as a whole question for tomorrow');
    assert(!errors.length, 'no page errors ' + errors.join(' | '));
    await browser.close();
  }

  // 5. it comes back on a later day, on a lesson about something else
  {
    const { page, browser, errors } = await open('pro', 'The heart and blood vessels', 'science', { seed: { studyflow_findit: { 'volcano:vent': { box: 0, at: 1 } } } });
    console.log('\n## review on another day');
    const q = await queue(page);
    assert(q.filter(t => t === 'findit').length === 1, 'one review card is queued');
    await goTo(page, 'findit');
    await wait(page, 900);
    const r = await page.evaluate(() => ({ q: document.querySelector('#sfx-find .sfx-q').textContent, s: document.querySelector('#sfx-find .sfx-step').textContent,
                                           target: document.getElementById('sfx-find').getAttribute('data-sfx-target') }));
    assert(r.target === 'vent' && /0 of 1/.test(r.s), 'it asks only the part that was missed (' + r.q + ')');
    await play(page, 0);
    await wait(page, 300);
    const due = await page.evaluate(() => JSON.parse(localStorage.getItem('sfu:harness@example.com|studyflow_findit')));
    assert(due['volcano:vent'] && due['volcano:vent'].box === 1, 'right on a review day: it waits longer next time');
    assert(!errors.length, 'no page errors ' + errors.join(' | '));
    await browser.close();
  }

  // 6. free plan: as before
  {
    const { page, browser, errors } = await open('free', 'The animal cell and its organelles', 'science', { seed: { studyflow_findit: { 'volcano:vent': { box: 0, at: 1 } } } });
    console.log('\n## free plan');
    await goTo(page, 'lesson');
    await wait(page, 900);
    const les = await page.evaluate(() => ({ first: sfLesson.panes[0].label, sfx: document.querySelectorAll('.sfx').length }));
    assert(les.first === 'The big idea' && les.sfx === 0, 'free: the lesson is unchanged');
    const seen = await page.evaluate(() => {
      const out = [];
      for (let k = 0; k < 80; k++) { const c = window.currentCard; if (c) out.push(c.type); if (document.querySelector('.sfx')) out.push('PICTURE'); if (!sessionActive) break; showNextCard(); }
      return out;
    });
    assert(seen.indexOf('PICTURE') < 0, 'free: no picture game anywhere, not even a due review');
    assert(!errors.length, 'no page errors ' + errors.join(' | '));
    await browser.close();
  }

  // 7. maths never
  {
    const { page, browser, errors } = await open('vip', 'Volcano heights: the water cycle of numbers', 'math');
    console.log('\n## maths');
    const q = await queue(page);
    assert(!q.includes('findit'), 'maths: no Find it card');
    await goTo(page, 'lesson');
    await wait(page, 600);
    assert(await page.evaluate(() => !document.querySelector('.sfx')), 'maths: no picture on the lesson');
    assert(!errors.length, 'no page errors ' + errors.join(' | '));
    await browser.close();
  }

  fx.user.tier = 'free';
  console.log(fails ? '\nFINDIT FAILED ' + fails : '\nFINDIT OK');
})();
