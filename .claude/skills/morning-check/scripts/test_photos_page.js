// A step's real photo on the lesson page (SFBites.askPhotos, bitePhotos) and in
// the plan builder. It counts what is on screen.
const h = require('./harness'), D = require('./bites_day'), zlib = require('zlib');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'ok   ' : 'FAIL ') + m); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const PIC = '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#3a8"/></svg>';
const pic = (n, o) => Object.assign({ n, file: 'File:Stoma ' + n + '.jpg', sig: 'a'.repeat(24), w: 640, h: 480, caption: 'One stoma', credit: 'James St. John, CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Stoma.jpg' }, o);
const keep = (b, p) => { const o = Object.assign({ head: b.head }, p); delete o.n; return o; };
function srv(o) { const s = { posts: [], gets: 0 }; s.route = ['**/api/photos*', async r => { const q = r.request(); if (q.method() === 'GET') { s.gets++; return o.bad ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: 'image/svg+xml', body: PIC }); } s.posts.push(JSON.parse(q.postData())); if (o.delay) await wait(o.delay); return r.fulfill({ status: o.status || 200, contentType: 'application/json', body: JSON.stringify({ photos: o.photos || [] }) }); }]; return s; }
async function open(plan, s, o) {
  const e = await h.open(Object.assign({ plan, modelArt: false, routes: [s.route], mock: () => ({ json: { result: '{"type":"none"}' } }) }, o));
  e.lesson = () => e.page.evaluate(async () => { cardIndex = sessionCards.findIndex(c => c.type === 'lesson'); showNextCard(); await new Promise(r => setTimeout(r, 600)); });
  e.see = () => e.page.evaluate(() => { const f = document.querySelectorAll('#bt-box .bt-photo'), i = f[0] && f[0].querySelector('img'), a = f[0] && f[0].querySelector('a'); return { n: f.length, drawn: i ? i.naturalWidth > 0 && i.offsetHeight > 60 : false, tall: i ? i.offsetHeight / innerHeight : 0, ratio: i ? i.offsetWidth / i.offsetHeight : 0, cap: f[0] ? f[0].innerText : '', link: a ? a.href : '', live: document.querySelectorAll('#bt-box script, #bt-box .bt-photo b, #bt-box img[src="x"]').length, wide: document.documentElement.scrollWidth - innerWidth, at: sfLesson.at, head: !!document.querySelector('#bt-box .bt-head'), box: document.getElementById('bt-box').offsetHeight, hid: (x => x ? Math.round(x.getBoundingClientRect().bottom - document.querySelector('#session-card .card-footer').getBoundingClientRect().top) : 0)(document.querySelector('#bt-box .bt-say')) }; });
  e.next = async () => { await e.page.click('#session-card .card-footer .btn-next'); await wait(650); return e.see(); };
  e.right = async () => { const i = await e.page.evaluate(() => sfLesson.panes[sfLesson.at].bite.check.right); await e.page.click('#bt-box .bt-opt:nth-child(' + (i + 1) + ')'); await wait(150); return e.see(); };
  e.saved = () => e.page.evaluate(() => { const u = JSON.parse(localStorage.getItem('studyflow_user')); return JSON.parse(localStorage.getItem('sfu:' + u.email + '|studyflow_plan')).days.map(d => d.stepPhotos); });
  return e;
}
const parts = [
  async () => { for (const [w, dark] of [[375, 0], [320, 1]]) {
    const plan = D.plan('photo'), B = plan.days[0].bites; plan.days[0].stepPhotos = [keep(B[0], pic(1)), keep(B[1], pic(2, { source: 'javascript:alert(1)', caption: '<b>x</b><img src=x onerror=boom()>' }))];
    const s = srv({}), e = await open(plan, s, { width: w, dark: !!dark }); await e.lesson(); let v = await e.see();
    ok(v.n === 1 && v.drawn && v.head && v.wide <= 0 && v.tall <= 0.26 && Math.abs(v.ratio - 4 / 3) < 0.03, w + 'px: the photo shows whole beside its step, a quarter of the screen at most ' + JSON.stringify([v.tall, v.ratio]));
    if (w === 375) ok(v.hid <= 0, '  and the whole explanation is above the button without scrolling (' + v.hid + ')');
    ok(/One stoma/.test(v.cap) && /James St\. John, CC BY 2\.0/.test(v.cap) && /^https:\/\/commons\.wikimedia/.test(v.link), '  with its caption, its maker and a link');
    v = await e.next(); ok(v.n === 0 && !v.head, '  gone while the step asks'); v = await e.right(); ok(v.n === 0, '  and after the answer');
    v = await e.next(); ok(v.at === 1 && v.n === 1 && !v.live && !v.link && v.cap.includes('<b>x</b>'), '  a hostile caption is only text and a bad link is no link');
    ok(!s.posts.length && !e.errors.length, '  photos already on the day are not asked for again ' + e.errors.join()); await e.browser.close(); } },
  async () => { const plan = D.plan('photo'), s = srv({ photos: [pic(1), pic(2)], delay: 2600 }), e = await open(plan, s, { settle: 300 }); await e.lesson(); const a = await e.see(); await wait(3000); const b = await e.see();
    ok(a.n === 0 && b.n === 0 && a.box === b.box, 'a photo that lands late never pushes the step being read'); let v = await e.next(); ok(v.n === 0, '  nor its question'); await e.right(); v = await e.next(); ok(v.n === 1 && v.drawn, '  and the next step has its own');
    const q = s.posts[0], d = await e.saved(); ok(s.posts.length === 1 && q.subject === 'science' && q.steps.length === plan.days[0].bites.length && q.steps[0].head && !/options|answer/.test(JSON.stringify(Object.keys(q.steps[0]))), '  asked once, with the steps and no answers'); ok(d[0].length === 2 && d[0][0].head === plan.days[0].bites[0].head, '  and saved by the step\'s own sentence'); await e.browser.close(); },
  async () => { let s = srv({ photos: [] }), e = await open(D.plan('bones'), s); await e.lesson(); ok((await e.see()).n === 0 && JSON.stringify((await e.saved())[0]) === '[]', '"nothing fits" is remembered'); await e.browser.close();
    s = srv({ status: 503 }); e = await open(D.plan('bones'), s); await e.lesson(); ok((await e.see()).n === 0 && s.posts.length === 1 && (await e.saved())[0] === null || (await e.saved())[0] === undefined, 'a failed call is not, so the next visit asks again'); await e.browser.close(); },
  async () => { const plan = D.plan('photo'); plan.days[0].stepPhotos = [keep(plan.days[0].bites[0], pic(1))]; const s = srv({ bad: 1 }), e = await open(plan, s); await e.lesson(); await wait(500); const v = await e.see();
    ok(v.n === 0 && v.head && (await e.saved())[0] == null && !e.errors.length, 'a picture that will not load leaves the step whole, and is picked again next time'); await e.browser.close(); },
  async () => { for (const k of ['twostep', 'spanish', 'loops', 'mainidea']) { const s = srv({ photos: [pic(1)] }), e = await open(D.plan(k), s); ok(!s.posts.length, k + ': nothing to photograph, nobody asked'); await e.browser.close(); } },
  async () => { const plan = D.plan('photo'), two = D.plan('bones').days[0]; two.day = 2; plan.days.push(two); plan.days[0].stepPhotos = []; const s = srv({ photos: [pic(2)] }), e = await open(plan, s, { settle: 2500 }); const d = await e.saved();
    ok(s.posts.length === 1 && d[1] && d[1].length === 1 && d[1][0].head === two.bites[1].head, 'tomorrow\'s photos are picked during today\'s lesson'); await e.browser.close(); },
  async () => { const T = require('./test_bites_build'), s = srv({ photos: [pic(2)] }); T.run.photos = s.route[1]; const r = await T.run('photo', 1, k => k === 'lesson' ? T.real('photo') : undefined); const d = r.plan && r.plan.days[0];
    ok(d && d.questions.length > 2 && s.posts.length === 1 && d.stepPhotos && d.stepPhotos.length === 1, 'the plan builder picks the first lesson\'s photos ' + JSON.stringify(d && d.stepPhotos)); }
];
(async () => { const q = parts.slice(); await Promise.all([0, 1, 2].map(async () => { while (q.length) { const f = q.shift(); await f().catch(e => ok(false, 'threw: ' + e.message.slice(0, 300))); } })); console.log(fails ? fails + ' FAILED' : 'PHOTOS PAGE OK'); process.exit(); })();
