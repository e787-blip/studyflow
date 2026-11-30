// Browser zoom (Nov 29, the owner: "all the design things are messed up" at
// 150%). Zoom Z on a W x H window is a W/Z x H/Z page: wide enough to look like
// a desktop, far too short for one. Each check here failed on the code before.
const { chromium } = require('./pw');
const fx = require('./fixture');
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const browser = await chromium.launch();
  async function open(page, w, h) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'no-preference' });
    await require('./fontroute')(ctx);
    const p = await ctx.newPage();
    await p.route('**/api/**', r => r.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
    await p.goto(BASE + 'favicon.png');
    await p.evaluate(({ plan, user }) => {
      localStorage.clear(); localStorage.setItem('studyflow_user', JSON.stringify(Object.assign({}, user, { tier: 'vip' })));
      const ns = 'sfu:' + user.email + '|';
      localStorage.setItem(ns + 'studyflow_plan', JSON.stringify(plan));
      localStorage.setItem(ns + 'studyflow_plans', JSON.stringify([plan]));
      localStorage.setItem(ns + 'studyflow_current_day', '0');
    }, { plan: fx.plan, user: fx.user });
    await p.goto(BASE + page, { waitUntil: 'load' }); await p.waitForTimeout(1500);
    return p;
  }
  const inView = (p, sel) => p.$$eval(sel, els => els.filter(e => e.offsetParent).every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }));
  const oneRow = (p, sel) => p.$$eval(sel, els => new Set(els.slice(0, 3).map(e => e.offsetTop)).size === 1);

  // 1280x650 at 150%
  let p = await open('pricing.html', 853, 433);
  ok(await oneRow(p, '.pgrid > *'), 'plans page: three plans side by side at 150%');
  p = await open('index.html', 853, 433);
  ok(await oneRow(p, '#pgrid .pcard'), 'landing page: three plans side by side at 150%');
  await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await p.evaluate(() => { const o = document.getElementById('fx-outer'); scrollTo(0, o.getBoundingClientRect().top + scrollY + 0.02 * (o.offsetHeight - innerHeight)); });
  await p.waitForTimeout(1200);
  const f = await p.evaluate(() => {
    const face = document.querySelector('#fx-body .fx-face'), v = face.querySelector('.fx-vis').getBoundingClientRect(),
      t = face.querySelector('.fx-text').getBoundingClientRect(), s = face.querySelector('.pad-sheet').getBoundingClientRect(),
      st = document.getElementById('fx-steps').getBoundingClientRect();
    const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    return { overlap: hit(v, t), steps: hit(v, st), cut: s.bottom > v.bottom + 1, wide: s.width, bottom: t.bottom <= innerHeight };
  });
  ok(!f.overlap && !f.steps && !f.cut && f.bottom, 'features: picture, words and step buttons clear of each other ' + JSON.stringify(f));
  ok(f.wide >= 150, 'features: the picture is readable, not a stamp (' + Math.round(f.wide) + 'px)');

  // 200%
  p = await open('index.html', 640, 325);
  await p.waitForTimeout(1500);
  ok(await inView(p, '.band-1 .hero-ctas .btn'), 'landing page: opening buttons on screen at 200%');
  p = await open('index.html', 731, 371);
  ok(await inView(p, '.band-1 .hero-ctas .btn'), 'landing page: opening buttons on screen at 175%');

  // dashboard account menu
  p = await open('dashboard.html', 853, 433);
  await p.click('#user-avatar'); await p.waitForTimeout(900);
  const m = await p.evaluate(() => { const e = document.getElementById('user-menu'), r = e.getBoundingClientRect();
    return { bottom: r.bottom, h: innerHeight, scrolls: e.scrollHeight <= e.clientHeight + 1 || getComputedStyle(e).overflowY === 'auto' }; });
  ok(m.bottom <= m.h && m.scrolls, 'dashboard: account menu fits the window and can reach Sign out ' + JSON.stringify(m));

  // tutor panel
  p = await open('lesson.html', 853, 433);
  await p.click('.chat-fab, .chat-btn, #chat-btn'); await p.waitForTimeout(900);
  const c = await p.evaluate(() => { const box = document.querySelector('.chat-messages'), r = document.querySelector('.chat-panel').getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, h: innerHeight, room: box.clientHeight }; });
  ok(c.top >= 0 && c.bottom <= c.h && c.room >= 90, 'tutor: panel on screen with room to read ' + JSON.stringify(c));

  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ZOOM OK');
  process.exit(fails ? 1 : 0);
})();
