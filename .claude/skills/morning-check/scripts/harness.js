// Real page load of lesson.html with seeded storage and a mocked api/generate.
// usage: const h = require('./harness'); const {page, browser, calls} = await h.open({ mock });
const { chromium } = require('./pw');
const fx = require('./fixture');
async function open(opts) {
  opts = opts || {};
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: opts.width || 390, height: opts.height || 844 }, deviceScaleFactor: 2, isMobile: !!opts.touch, hasTouch: !!opts.touch });
  await require('./fontroute')(ctx);
  /* SF_DISK=<folder> with SF_BASE=http://sf.disk/ : the browser is answered
     from that folder inside the test, with no server running - for a
     worktree when another checkout's server holds the port. */
  if (process.env.SF_DISK) {
    const fs = require('fs'), p = require('path'), root = p.resolve(process.env.SF_DISK);
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
    await ctx.route('http://sf.disk/**', route => {
      const u = new URL(route.request().url()), f = p.resolve(root, '.' + decodeURIComponent(u.pathname));
      if (!f.startsWith(root + p.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ status: 200, contentType: TYPES[p.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
    });
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_CERT|favicon|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  const calls = [];
  await page.route('**/api/generate', async route => {
    const body = JSON.parse(route.request().postData() || '{}');
    calls.push(body.prompt || '');
    const r = opts.mock ? await opts.mock(body.prompt || '', calls.length) : { status: 500, json: { error: 'no mock' } };
    if (r.delay) await new Promise(res => setTimeout(res, r.delay));
    if (r.abort) return route.abort();
    await route.fulfill({ status: r.status || 200, contentType: 'application/json', body: JSON.stringify(r.json) });
  });
  /* opts.routes: [[pattern, handler], ...] - more endpoints answered before the page loads. */
  for (const r of (opts.routes || [])) await page.route(r[0], r[1]);
  await page.goto((process.env.SF_BASE || 'http://localhost:8765/') + 'favicon.png');
  const plan = opts.plan || fx.plan;
  // opts.day: the day to open (default 0); opts.seed: extra namespaced keys, {key: value}.
  await page.evaluate(({ plan, user, dark, day, seed, modelArt }) => {
    localStorage.clear();
    localStorage.setItem('studyflow_user', JSON.stringify(user));
    if (dark) localStorage.setItem('studyflow_dark', '1');
    const ns = 'sfu:' + user.email + '|';
    localStorage.setItem(ns + 'studyflow_plan', JSON.stringify(plan));
    localStorage.setItem(ns + 'studyflow_plans', JSON.stringify([plan]));
    localStorage.setItem(ns + 'studyflow_current_day', String(day || 0));
    Object.keys(seed || {}).forEach(k => localStorage.setItem(ns + k, typeof seed[k] === 'string' ? seed[k] : JSON.stringify(seed[k])));
    localStorage.setItem(ns + 'studyflow_minutes', '30');
    /* The model's lesson drawing is off in production (lesson.html modelArtOn);
       the tests written for that path turn it back on. opts.modelArt:false is
       the app as learners get it - test_library.js. */
    if (modelArt) localStorage.setItem(ns + 'studyflow_model_art', '1');
    localStorage.setItem('studyflow_onboarded', '1');
  }, { plan, user: fx.user, dark: !!opts.dark, day: opts.day || 0, seed: opts.seed || null, modelArt: opts.modelArt !== false });
  await page.goto((process.env.SF_BASE || 'http://localhost:8765/') + 'lesson.html?cb=' + Date.now(), { waitUntil: 'load' });
  await page.waitForTimeout(opts.settle || 1200);
  /* A wrong fill-in asks the model whether it means the same thing (lesson.html
     fzJudge). Tests that answer fill-ins wrong expect an answer at once, so the
     call is off unless a test asks for it: opts.judge. */
  if (!opts.judge) await page.evaluate(() => { window.SF_JUDGE_OFF = true; });
  return { browser, page, calls, errors };
}
module.exports = { open };
