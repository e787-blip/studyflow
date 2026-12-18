// The plan builder's screens (Dec 2026 redesign): the one box on screen 1, and
// the build screen where a big blue ball bounces over the days being written. A real
// build runs against a mocked api/generate, so the rows, titles and ball are
// checked on the events the page really gets - not on a timer.
const { chromium } = require('./pw');
const fx = require('./fixture');
const fontroute = require('./fontroute');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + m); };
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
const NOTES = 'Cell division. Mitosis has four phases. Cytokinesis splits the cytoplasm. Meiosis makes four gametes.';
const HOSTILE = '<img src=x onerror="window.__pwned=1">';

function lessonBody(title) {
  return JSON.stringify({ result: JSON.stringify({ title: title, content: 'Cells divide. This lesson explains how.', keyTerms: [{ term: 'mitosis', definition: 'division' }], steps: ['one', 'two'], concepts: [{ name: 'Mitosis', definition: 'd' }] }) });
}
const QUESTIONS = JSON.stringify({ result: JSON.stringify({ questions: [1, 2, 3, 4].map(i => ({ type: 'mcq', question: 'Question ' + i + ' about dividing cells?', options: ['One', 'Two', 'Three', 'Four'], correctIndex: 0, explanation: 'Because.' })) }) });

async function open(browser, size, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: size, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  await fontroute(ctx);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  let hold = null;
  await page.route('**/api/**', async r => {
    const url = r.request().url();
    if (url.indexOf('api/generate') < 0) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    const body = r.request().postData() || '';
    const day = +((body.match(/Day (\d+) of/) || [])[1] || 1);
    await new Promise(done => setTimeout(done, opts.delay || 400));
    if (/THIS CALL WRITES THE LESSON ONLY/.test(body)) {
      if (opts.breakDay === day) return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"no"}' });
      if (opts.holdDay === day) await new Promise(done => { hold = done; });
      return r.fulfill({ status: 200, contentType: 'application/json', body: lessonBody(day === 2 ? 'Day 2: ' + HOSTILE : 'Part ' + day + ' of cell division') });
    }
    if (/THIS CALL WRITES THE QUESTIONS ONLY/.test(body)) return r.fulfill({ status: 200, contentType: 'application/json', body: QUESTIONS });
    return r.fulfill({ status: 200, contentType: 'application/json', body: '{"result":"no"}' });
  });
  await page.goto(BASE + 'favicon.png');
  await page.evaluate((u) => { localStorage.clear(); localStorage.setItem('studyflow_user', JSON.stringify(u)); localStorage.setItem('studyflow_onboarded', '1'); },
    Object.assign({}, fx.user, { tier: 'vip', grade: '7' }));
  await page.goto(BASE + 'app.html?cb=' + Date.now(), { waitUntil: 'load' }); await page.waitForTimeout(800);
  return { ctx, page, errors, release: () => hold && hold() };
}

const startBuild = (page, days) => page.evaluate(([notes, days]) => {
  document.getElementById('notes-input').value = notes; notesChanged();
  startGeneration(notes, days, '', 'vip');
}, [NOTES, days]);

const rows = (page) => page.evaluate(() => [...document.querySelectorAll('#build-days .build-day')].map(r => ({
  day: +r.getAttribute('data-day'), state: r.getAttribute('data-state'), title: r.querySelector('.bd-title').textContent,
  says: r.querySelector('.bd-state').textContent, shown: !r.hidden, images: r.querySelectorAll('img').length
})));
// The progress bar, as a fraction: days really finished (a day with its lesson written counts half).
const barNow = (page) => page.evaluate(() => { const m = /scaleX\(([\d.]+)\)/.exec(document.getElementById('bb-fill').style.transform); return m ? +m[1] : -1; });
const ballMoves = (page) => page.evaluate(() => document.querySelector('#bd-ball .bb').getAnimations().length > 0);
const until = (page, fn, arg) => page.waitForFunction(fn, arg, { timeout: 120000 });
const state = ([day, want]) => { const r = document.querySelector('#build-days [data-day="' + day + '"]'); return !!r && r.getAttribute('data-state') === want; };

(async () => {
  const browser = await chromium.launch();

  // ── Screen 1 ──
  for (const size of [{ width: 1280, height: 800 }, { width: 375, height: 812 }, { width: 320, height: 640 }]) {
    const { ctx, page, errors } = await open(browser, size);
    const m = await page.evaluate(() => {
      const go = document.getElementById('notes-next').getBoundingClientRect(), box = document.getElementById('notes-input').getBoundingClientRect();
      return { bottom: go.bottom, goTop: go.top, boxBottom: box.bottom, vh: innerHeight, wide: document.documentElement.scrollWidth, vw: innerWidth,
        inBox: go.right <= document.getElementById('upload-zone').getBoundingClientRect().right,
        font: getComputedStyle(document.getElementById('h-notes')).fontFamily };
    });
    ok(m.bottom <= m.vh, size.width + ': Continue is on screen without scrolling (' + Math.round(m.bottom) + ' of ' + m.vh + ')');
    ok(m.goTop >= m.boxBottom - 1, size.width + ': Continue does not cover the notes box');
    ok(m.wide <= m.vw, size.width + ': no sideways scroll on screen 1');
    ok(m.inBox, size.width + ': Continue stays inside the box');
    ok(!/Instrument/.test(m.font), size.width + ': the heading is not Instrument Serif');
    ok(errors.length === 0, size.width + ': screen 1 ran cleanly ' + errors.slice(0, 2).join(' | '));
    await ctx.close();
  }

  // ── A 3-day build: rows, titles, ball ──
  {
    const { ctx, page, errors, release } = await open(browser, { width: 375, height: 812 }, { holdDay: 3 });
    await startBuild(page, 3);
    await until(page, state, [3, 'working']);
    await page.waitForTimeout(900);
    const r = await rows(page);
    ok(r.length === 3, 'one row per day (' + r.length + ')');
    ok(r[0].state === 'done' && r[1].state === 'done' && r[2].state === 'working', 'the rows say what really happened');
    ok(r[0].title === 'Day 1: Part 1 of cell division', 'a finished day shows its real title (' + r[0].title + ')');
    ok(r[2].title === 'Day 3' && /Writing the lesson/.test(r[2].says), 'a day still being written claims no title (' + r[2].title + ', ' + r[2].says + ')');
    ok(r[1].images === 0 && r[1].title.indexOf('<img') > -1 && await page.evaluate(() => !window.__pwned), 'a hostile title is shown as words, never as markup');
    ok(r[2].state === 'working' && await page.evaluate(() => document.querySelectorAll('#build-days .build-day[data-state="working"]').length === 1), 'one day at a time is marked as being written');
    ok(await ballMoves(page), 'the ball bounces while it waits');
    const bar = await barNow(page);
    ok(Math.abs(bar - 2 / 3) < 0.02, 'the bar shows days really finished: 2 of 3 (' + bar.toFixed(2) + ')');
    ok(/left|Almost/.test(await page.textContent('#build-eta')), 'it says how long is left');
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll on the build screen at 375');
    ok(await page.evaluate(() => getComputedStyle(document.querySelector('#bd-ball .bb')).backgroundColor) === 'rgb(40, 81, 200)', 'the ball is the site blue');
    release();
    await page.waitForURL(/dashboard/, { timeout: 60000 }).catch(() => {});
    ok(/dashboard/.test(page.url()), 'the build still ends on the dashboard');
    ok(errors.length === 0, 'the build ran cleanly ' + errors.slice(0, 2).join(' | '));
    await ctx.close();
  }

  // ── Reduced motion, and a day that never arrives ──
  {
    const { ctx, page, release } = await open(browser, { width: 1280, height: 800 }, { reduce: true, breakDay: 2, holdDay: 3 });
    await startBuild(page, 3);
    await until(page, state, [3, 'working']);
    await page.waitForTimeout(500);
    const r = await rows(page);
    ok(r[1].state === 'skipped' && r[1].says === 'Skipped', 'a day that could not be made says Skipped');
    ok(!(await ballMoves(page)) && await page.evaluate(() => document.querySelector('.bb-shadow').getAnimations().length === 0), 'reduce motion: the ball and its shadow are still');
    ok(Math.abs((await barNow(page)) - 2 / 3) < 0.02, 'reduce motion: the bar still shows the days done (a skipped day counts as passed)');
    release();
    await ctx.close();
  }

  // ── Long plans, very long names, the pop-up ──
  {
    const { ctx, page, errors } = await open(browser, { width: 320, height: 640 });
    const long = await page.evaluate(() => {
      document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
      document.getElementById('loading').classList.add('active');
      showBuildScreen(999);
      for (let i = 1; i <= 40; i++) markBuildDay(i, 'done');
      markBuildDay(41, 'working');
      buildDayTitle(41, 'Supercalifragilisticexpialidociousphotophosphorylationandchemiosmosisinthethylakoid');
      document.getElementById('build-kicker').textContent = 'Z'.repeat(80);
      return { shown: document.querySelectorAll('#build-days .build-day:not([hidden])').length,
        before: document.querySelector('[data-more="before"]').textContent, after: document.querySelector('[data-more="after"]').textContent,
        wide: document.documentElement.scrollWidth, vw: innerWidth };
    });
    ok(long.shown === 7, 'a 999-day plan shows 7 rows (' + long.shown + ')');
    ok(/38 earlier days, 38 ready/.test(long.before) && /954 more days/.test(long.after), 'the hidden days are counted (' + long.before + ' / ' + long.after + ')');
    ok(long.wide <= long.vw, '320: very long names wrap (' + long.wide + ' of ' + long.vw + ')');
    ok(Math.abs((await barNow(page)) - 40 / 999) < 0.002, 'the bar follows a long plan: 40 of 999 (' + (await barNow(page)).toFixed(3) + ')');

    await page.evaluate(() => { window.__built = 0; const s = window.startGeneration; window.startGeneration = function () { window.__built++; }; goToStep('notes');
      showUpgradeModal('Your test is 30 days away.', '30 days until your test', 'days'); });
    await page.keyboard.press('Escape');
    ok(await page.evaluate(() => document.getElementById('upgrade-modal').style.display === 'none' && window.__built === 0), 'Escape closes the pop-up and starts no build');

    await page.evaluate(() => { for (let i = 0; i < 12; i++) { const s = newSource('a-really-long-chapter-file-name-number-' + i + '-final-FINAL-v2.txt', 'text', null); srcDone(s, 'Cells divide by mitosis.', 'Text file'); } });
    await page.waitForTimeout(500);
    const many = await page.evaluate(() => ({ list: document.getElementById('sources').offsetHeight, wide: document.documentElement.scrollWidth, vw: innerWidth }));
    ok(many.list <= 332, '12 files stay in a short scrolling list (' + many.list + ')');
    ok(many.wide <= many.vw, '320: long file names do not push the page sideways');
    ok(errors.length === 0, 'the stress screens ran cleanly ' + errors.slice(0, 2).join(' | '));
    await ctx.close();
  }

  await browser.close();
  if (!bad) console.log('BUILD SCREEN OK');
})();
