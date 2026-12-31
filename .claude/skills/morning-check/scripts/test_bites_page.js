// Lesson in bites on the real lesson page. Every lesson here is a real reply
// from the app's model. It counts what is on screen, never "nothing threw".
const h = require('./harness'), D = require('./bites_day');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'ok   ' : 'FAIL ') + m); };
const none = () => ({ json: { result: '{"type":"none"}' } });
const wait = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.BITES_SHOTS || '';
async function open(plan, o) {
  const env = await h.open(Object.assign({ plan, modelArt: false, mock: none }, o)), p = env.page;
  env.kinds = await p.evaluate(() => sessionCards.map(c => c.type));
  env.go = t => p.evaluate(async t => { cardIndex = sessionCards.findIndex(c => c.type === t); showNextCard(); await new Promise(r => setTimeout(r, 450)); }, t);
  env.look = () => p.evaluate(() => {
    const c = document.querySelector('#session-card .session-card'), b = document.querySelector('#session-card .card-footer .btn-next'), q = s => { const e = document.querySelector('#bt-box ' + s); return e ? e.textContent.trim() : ''; };
    return { at: sfLesson && sfLesson.at, n: sfLesson ? sfLesson.panes.length : 0, bite: !!(sfLesson && sfLesson.panes[sfLesson.at].bite), right: sfLesson && sfLesson.panes[sfLesson.at].bite ? sfLesson.panes[sfLesson.at].bite.check.right : -1,
      look: q('.bt-look'), head: q('.bt-head'), ask: q('.bt-ask'), fb: q('.bt-fb'), opts: document.querySelectorAll('#bt-box .bt-opt').length, btn: b ? b.textContent.trim() : '', off: b ? b.disabled : null, cov: !!document.querySelector('#bt-box .is-cov'),
      wide: document.documentElement.scrollWidth - innerWidth, spill: [...document.querySelectorAll('#bt-box *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.right > innerWidth + 1 || r.left < -1); }).length,
      small: [...document.querySelectorAll('#bt-box *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).length,
      split: [...document.querySelectorAll('#bt-box *')].reduce((o, e) => { [...e.childNodes].forEach(n => { if (n.nodeType !== 3 || e.closest('.bt-code, .bt-sr')) return; const re = /[\p{L}\p{N}]{2,}/gu; let m; while ((m = re.exec(n.nodeValue))) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); if (new Set([...g.getClientRects()].map(r => Math.round(r.top))).size > 1) o.push(m[0]); } }); return o; }, []).join(),
      score: totalAnswered + '/' + correctCount, text: c ? c.innerText : '' };
  });
  env.next = async () => { await p.click('#session-card .card-footer .btn-next'); await wait(620); return env.look(); };
  env.pick = async i => { await p.click('#bt-box .bt-opt:nth-child(' + (i + 1) + ')'); await wait(120); return env.look(); };
  return env;
}
(async () => {
  /* 1. Every kind of lesson, start to finish, on a phone and on the smallest phone. */
  /* BITES_PART: 390, 320 or rest runs that part alone; unset runs all of it. */
  const PART = process.env.BITES_PART || '';
  for (const w of [390, 320]) if (!PART || PART === String(w)) for (const name of D.names) {
    const plan = D.plan(name), n = plan.days[0].bites.length, e = await open(plan, { width: w, dark: w === 320 }), bad = [];
    const chk = (c, m) => { if (!c) bad.push(m); };
    await e.go('lesson'); let v = await e.look(), i = 0, asked = 0, pages = 0;
    chk(v.n >= n + 1, 'pages ' + v.n);
    while (i++ < 30) {
      pages++;
      chk(v.wide <= 0 && !v.spill, 'spills on page ' + v.at); chk(!v.small, 'tiny text on page ' + v.at); chk(!v.split, 'a word is cut in two: ' + v.split);
      if (shots && w === 390) await e.page.screenshot({ path: shots + '/' + name + '-' + v.at + 'a.png' });
      if (v.bite) {
        chk(v.look && v.head && !v.ask && v.btn === 'Check me', 'teaches first ' + v.at + ' ' + v.btn);
        v = await e.next(); chk(v.ask && v.opts === 3 && !v.head && v.look && v.off, 'then asks ' + v.at); asked++;
        chk(v.wide <= 0 && !v.spill && !v.small && !v.split, 'question spills ' + v.at);
        if (shots && w === 390) await e.page.screenshot({ path: shots + '/' + name + '-' + v.at + 'b.png' });
        v = await e.pick(v.right); chk(v.fb && !v.off && !v.cov && /Next|Got it/.test(v.btn), 'right answer ' + v.at + ' ' + v.btn);
        if (shots && w === 390) await e.page.screenshot({ path: shots + '/' + name + '-' + v.at + 'c.png' });
      }
      chk(v.score === '0/0', 'scored ' + v.score);
      if (v.at === v.n - 1) break;
      const was = v.at; v = await e.next(); chk(v.at === was + 1, 'stuck at ' + was);
      if (v.at === was) break;
    }
    chk(asked === n, 'asked ' + asked + ' of ' + n); chk(pages === v.n, 'pages seen ' + pages + ' of ' + v.n);
    chk(plan.days[0].recap.every(r => v.text.replace(/\u2011/g, '-').includes(r.replace(/\s+/g, ' '))), 'the recap is on the last page');
    await e.next(); const after = await e.page.evaluate(() => document.querySelector('#session-card').innerText.length);
    chk(after > 20, 'the next card is empty'); chk(!e.errors.length, e.errors.join('|'));
    ok(!bad.length, w + 'px ' + name + ': ' + asked + ' bites, ' + pages + ' pages' + (bad.length ? ' — ' + bad.join('; ') : ''));
    await e.browser.close();
  }

  if (PART && PART !== 'rest') { console.log(fails ? fails + ' FAILED' : 'BITES PAGE OK'); return; }

  /* 2. Wrong answers, going back, the keyboard. */
  let e = await open(D.plan('twostep')), p = e.page, v;
  await e.go('welcome'); let t = await p.evaluate(() => document.getElementById('session-card').innerText);
  ok(/5 short steps|6 short steps|4 short steps/.test(t) && !/By the end you can|big picture/i.test(t), 'the first card says how short it is and names nothing untaught');
  ok(!e.kinds.some(k => /pretest/.test(k)) && e.kinds.filter(k => k === 'write').length === 1, 'no quiz before the lesson, one explain card, at the end: ' + e.kinds.join(' '));
  ok(e.kinds[0] === 'welcome' && e.kinds[1] === 'lesson' && e.kinds.filter(k => k === 'bigequation').length >= 15, 'today, the lesson, then practice');
  await e.go('lesson'); v = await e.look();
  ok(!v.text.includes('Watch out'), 'no "Watch out" row');
  v = await e.next(); const wrong = [0, 1, 2].filter(i => i !== v.right);
  v = await e.pick(wrong[0]); ok(/Try again/.test(v.fb) && v.off, 'one miss: a hint, and the question stays');
  await p.click('#bt-box .bt-again'); await wait(100); v = await e.look();
  ok(v.head && !v.ask && /try again/.test(v.fb), '"Read it again" brings the teaching back');
  v = await e.next(); ok(v.ask && await p.evaluate(i => document.querySelectorAll('#bt-box .bt-opt')[i].disabled, wrong[0]), 'and the wrong one is still marked');
  v = await e.pick(wrong[1]); ok(/The answer is/.test(v.fb) && !v.off, 'two misses: the answer and why');
  v = await e.next(); await p.keyboard.press('ArrowLeft'); await wait(620); v = await e.look();
  ok(v.at === 0 && /The answer is/.test(v.fb) && v.btn === 'Next →', 'going back finds it as it was left');
  await p.keyboard.press('ArrowRight'); await wait(620); v = await e.look(); ok(v.at === 1 && v.head, 'arrow right: next');
  await p.keyboard.press('ArrowRight'); await wait(150); v = await e.look(); ok(v.at === 1 && v.ask, 'arrow right: opens the question');
  await p.keyboard.press('ArrowRight'); await p.evaluate(() => sfLessonJump(3)); await wait(620); v = await e.look();
  ok(v.at === 1, 'and never past a question not answered');
  await p.keyboard.press('Enter'); await wait(200); ok((await e.look()).at === 1, 'nor does Enter');
  await p.focus('#bt-box .bt-opt:nth-child(' + (v.right + 1) + ')'); await p.keyboard.press('Enter'); await wait(200); v = await e.look();
  ok(v.fb && !v.off && v.at === 1, 'Enter on an answer picks it'); await p.keyboard.press('Enter'); await wait(700); v = await e.look();
  ok(v.at === 2, 'Enter again moves on one page, not two: ' + v.at);
  ok(v.score === '0/0' && await p.evaluate(() => !wrongItems.length && !Object.keys(localStorage).some(k => /answer_log|sm2/.test(k))), 'misses in the lesson count nowhere');
  ok(!e.errors.length, 'no page errors ' + e.errors.join('|')); await e.browser.close();

  /* 3. "I know it pretty well": the question comes first. */
  e = await open(D.plan('photo', { known: 'Easy' })); await e.go('lesson'); v = await e.look();
  ok(v.ask && !v.head, 'someone who knows it is asked first'); v = await e.pick([0, 1, 2].find(i => i !== v.right));
  ok(v.head && !v.ask, 'a miss teaches it'); v = await e.next(); v = await e.pick(v.right); ok(!v.off, 'then they try again'); await e.browser.close();

  /* 4. Old plans, and damaged ones. */
  e = await open(); await e.go('lesson'); v = await e.look();
  ok(!v.bite && v.n >= 2 && /Part 1 of/.test(v.text) && e.kinds.some(k => /pretest/.test(k)) && e.kinds.filter(k => k === 'write').length >= 2, 'an old plan is exactly as it was'); await e.browser.close();
  const half = D.plan('photo'); half.days[0].bites[1].look = { is: 'nope' }; half.days[0].bites[2].check.right = 9;
  e = await open(half); await e.go('lesson'); v = await e.look();
  ok(v.bite && v.n >= half.days[0].bites.length - 2 + 1, 'damaged bites are left out'); await e.browser.close();
  const gone = D.plan('photo'); gone.days[0].bites = [null, 'x', { look: 1 }];
  e = await open(gone); await e.go('lesson'); v = await e.look();
  ok(!v.bite && v.text.length > 120 && !e.errors.length, 'nothing usable: the ordinary page, not a blank one'); await e.browser.close();
  const evil = D.plan('photo'), x = '"><img src=x onerror=window.PWNED=1>', b0 = evil.days[0].bites[0];
  b0.head = b0.say = b0.check.ask = b0.check.yes = b0.check.no = x + ' ok'; b0.look.text = x + ' long enough'; b0.check.options = [x + 1, x + 2, x + 3]; evil.days[0].myth = { think: x, actually: x + 2, because: x }; evil.days[0].recap = [x, x];
  e = await open(evil); await e.go('welcome'); await e.go('lesson'); await e.next(); await e.pick(0);
  ok(await e.page.evaluate(() => !window.PWNED && !document.querySelector('#session-card img')), 'nothing the model writes becomes a tag'); await e.browser.close();
  /* the triangle lesson: tall steps, so the verdict must end up above the footer */
  const tp = D.plan('twostep'), tri = require('./bites_bad/dec31.json').triangle; Object.assign(tp.days[0], { title: tri.title, microTopic: tri.microTopic, bites: tri.bites });
  e = await open(tp, { width: 375 }); await e.go('lesson'); await wait(600); const hid = [], drew = [];
  for (let i = 0; i < 4; i++) { v = await e.look(); await e.page.click('#session-card .card-footer .btn-next'); await wait(400); await e.page.click('#bt-box .bt-opt:nth-child(' + (v.right + 1) + ')'); await wait(1500);
    const r = await e.page.evaluate(() => [document.querySelector('.bt-fb').getBoundingClientRect().bottom - document.querySelector('#session-card .card-footer').getBoundingClientRect().top, !!document.querySelector('.bt-fig svg')]);
    if (r[0] > 0) hid.push(i + 1 + ':' + Math.round(r[0])); drew.push(r[1]); await e.page.click('#session-card .card-footer .btn-next'); await wait(700); }
  ok(!hid.length, 'on a phone the answer box is never left under the bottom bar ' + hid); ok(drew.slice(1).every(Boolean), 'and the triangle is on screen ' + drew); await e.browser.close();
  console.log(fails ? fails + ' FAILED' : 'BITES PAGE OK');
})().catch(err => { console.log('FAIL ' + err.stack); process.exitCode = 1; });
