// Circles (Nov 29, the owner: "some of the circles and stuff are misaligned").
// An empty ring wore a stray blob (a round-capped line of zero length still
// paints a dot), and the tutor's icon sat high in its round button.
const { chromium } = require('./pw');
const fx = require('./fixture');
const BASE = process.env.SF_BASE || 'http://localhost:8765/';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const browser = await chromium.launch();
  async function open(page, done) {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
    await require('./fontroute')(ctx);
    const p = await ctx.newPage();
    await p.route('**/api/**', r => r.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
    await p.goto(BASE + 'favicon.png');
    await p.evaluate(({ plan, user, done }) => {
      localStorage.clear(); localStorage.setItem('studyflow_user', JSON.stringify(Object.assign({}, user, { tier: 'vip' })));
      const ns = 'sfu:' + user.email + '|';
      const days = [0, 1, 2].map(i => Object.assign({}, plan.days[0], { day: i + 1, completed: i < done, score: i < done ? 80 : undefined }));
      const pl = Object.assign({}, plan, { days });
      localStorage.setItem(ns + 'studyflow_plan', JSON.stringify(pl));
      localStorage.setItem(ns + 'studyflow_plans', JSON.stringify([pl]));
      localStorage.setItem(ns + 'studyflow_current_day', String(done));
    }, { plan: fx.plan, user: fx.user, done: done || 0 });
    await p.goto(BASE + page, { waitUntil: 'load' }); await p.waitForTimeout(2200);
    return p;
  }
  const seen = (p, sel) => p.$$eval(sel, els => els.map(e => +getComputedStyle(e).strokeOpacity));

  let p = await open('dashboard.html', 0);
  ok((await seen(p, '#progress-ring'))[0] === 0, 'dashboard, nothing done: the ring draws nothing (no blob)');
  await p.click('.plan-switch'); await p.waitForTimeout(700);
  const mini = await seen(p, '.mini-ring .fill');
  ok(mini.length > 0 && mini.every(v => v === 0), 'plan list, nothing done: no blob on the small ring');
  p = await open('dashboard.html', 1);
  ok((await seen(p, '#progress-ring'))[0] === 1, 'dashboard, one day done: the ring is drawn');

  p = await open('index.html');
  ok((await seen(p, '.hold-ring .fill'))[0] === 0, 'landing page, before holding: no blob on the ring');
  await p.$eval('#hold-btn', e => e.style.setProperty('--h', '0.4'));
  ok((await seen(p, '.hold-ring .fill'))[0] === 1, 'and the ring shows once it is being held');

  p = await open('lesson.html');
  for (const [box, what] of [['#chat-fab', 'tutor button'], ['.chat-avatar', 'tutor header mark']]) {
    if (box !== '#chat-fab') { await p.click('#chat-fab'); await p.waitForTimeout(900); }
    const d = await p.$eval(box, el => {
      const svg = el.querySelector('svg'), s = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, g = svg.getBBox(), b = el.getBoundingClientRect(), k = s.width / vb.width;
      return [(s.left + (g.x + g.width / 2 - vb.x) * k) - (b.left + b.width / 2), (s.top + (g.y + g.height / 2 - vb.y) * k) - (b.top + b.height / 2)];
    });
    ok(Math.abs(d[0]) < 1 && Math.abs(d[1]) < 1, what + ': the icon is centred (off by ' + d.map(v => v.toFixed(1)) + 'px)');
  }
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'CIRCLES OK');
  process.exit(fails ? 1 : 0);
})();
